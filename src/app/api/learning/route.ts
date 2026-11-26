import { connection, NextResponse } from "next/server";
import { serverAuth } from "@/lib/supabase/server";
import { authSiteOrigin } from "@/lib/supabase/config";
import { isUuid, maxSyncBytes, parseSyncPatch, parseSyncSnapshot } from "@/lib/progress-model";

function reply(body: unknown, status = 200) {
  return NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "private, no-store", Vary: "Cookie" },
  });
}

function snapshot(row: Record<string, unknown>) {
  return parseSyncSnapshot({
    items: row.completed_items,
    track: row.study_track,
    revision: row.revision,
    attempts: row.attempt_count,
  });
}

async function identity() {
  const client = await serverAuth();
  if (!client) return { kind: "guest" } as const;
  const { data, error } = await client.auth.getUser();
  if (
    error &&
    error.name !== "AuthSessionMissingError" &&
    error.status !== 401 &&
    error.status !== 403
  ) {
    return { kind: "unavailable" } as const;
  }
  if (!data.user?.email_confirmed_at) return { kind: "guest" } as const;
  return { kind: "account", client, userId: data.user.id } as const;
}

export async function GET() {
  // Identity-specific responses must never be generated ahead of a request.
  await connection();
  const auth = await identity();
  if (auth.kind !== "account")
    return reply({ kind: auth.kind }, auth.kind === "unavailable" ? 503 : 200);
  const { data, error } = await auth.client
    .from("learning_profiles")
    .select("completed_items,study_track,revision,attempt_count")
    .eq("user_id", auth.userId)
    .maybeSingle();
  if (error) return reply({ kind: "unavailable" }, 503);
  const state = data ? snapshot(data) : { items: [], track: "intensive", revision: 0, attempts: 0 };
  if (!state) return reply({ kind: "unavailable" }, 503);
  return reply({ kind: "account", userId: auth.userId, snapshot: state });
}

export async function POST(request: Request) {
  const site = authSiteOrigin();
  if (
    !site ||
    request.headers.get("origin") !== site ||
    !request.headers.get("content-type")?.startsWith("application/json")
  ) {
    return reply({ kind: "unavailable" }, 403);
  }
  const auth = await identity();
  if (auth.kind !== "account") return reply({ kind: auth.kind }, auth.kind === "guest" ? 401 : 503);
  let body: unknown;
  try {
    const reader = request.body?.getReader();
    if (!reader) return reply({ kind: "unavailable" }, 400);
    const decoder = new TextDecoder("utf-8", { fatal: true });
    let size = 0;
    let raw = "";
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxSyncBytes) {
        await reader.cancel();
        return reply({ kind: "unavailable" }, 413);
      }
      raw += decoder.decode(value, { stream: true });
    }
    body = JSON.parse(raw + decoder.decode());
  } catch {
    return reply({ kind: "unavailable" }, 400);
  }
  if (!body || typeof body !== "object") return reply({ kind: "unavailable" }, 400);
  const input = body as { userId?: unknown; patch?: unknown };
  if (!isUuid(input.userId) || input.userId !== auth.userId)
    return reply({ kind: "identity-changed" }, 409);
  const patch = parseSyncPatch(input.patch);
  if (!patch) return reply({ kind: "unavailable" }, 400);
  const { data, error } = await auth.client.rpc("fem_apply_learning_patch", {
    p_operation_id: patch.id,
    p_add: patch.add,
    p_remove: patch.remove,
    p_track: patch.track ?? null,
    p_reset: patch.resetRevision !== undefined,
    p_expected_revision: patch.resetRevision ?? null,
    p_activity_id: patch.attempt?.activityId ?? null,
    p_passed: patch.attempt?.passed ?? null,
  });
  if (error || !data || !["applied", "conflict"].includes(data.status))
    return reply({ kind: "unavailable" }, 503);
  const state = snapshot(data.snapshot);
  if (!state) return reply({ kind: "unavailable" }, 503);
  return reply({
    kind: data.status === "conflict" ? "conflict" : "account",
    userId: auth.userId,
    snapshot: state,
  });
}
