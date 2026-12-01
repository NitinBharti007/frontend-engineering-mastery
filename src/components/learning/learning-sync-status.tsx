"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { learningSync, useLearningSync } from "@/lib/learning-sync";
import { learningProgress } from "@/lib/learning-progress";
import { signOut } from "@/app/auth/actions";
import { Button } from "@/components/ui/button";

export function LearningSyncController() {
  const pathname = usePathname();
  useEffect(() => {
    void learningSync.retry();
  }, [pathname]);
  useEffect(() => {
    const refresh = () => void learningSync.retry();
    const poll = () => {
      if (document.visibilityState === "visible" && learningSync.get().mode !== "guest") refresh();
    };
    const identityChange = (event: StorageEvent) => {
      if (event.key !== "fem-auth-change") return;
      // A cross-tab signal is not proof of an identity change. Preserve queued writes
      // until the server verifies the current account; recheck after any active request.
      void learningSync.retry(true);
    };
    const visibility = () => {
      if (document.visibilityState === "visible") refresh();
      else if (!learningSync.get().pending) learningSync.forget();
    };
    const beforeUnload = (event: BeforeUnloadEvent) => {
      if (learningSync.get().pending) {
        event.preventDefault();
        event.returnValue = "";
      }
    };
    window.addEventListener("storage", identityChange);
    window.addEventListener("focus", refresh);
    window.addEventListener("online", refresh);
    window.addEventListener("beforeunload", beforeUnload);
    document.addEventListener("visibilitychange", visibility);
    const timer = window.setInterval(poll, 30000);
    return () => {
      window.removeEventListener("storage", identityChange);
      window.removeEventListener("focus", refresh);
      window.removeEventListener("online", refresh);
      window.removeEventListener("beforeunload", beforeUnload);
      document.removeEventListener("visibilitychange", visibility);
      window.clearInterval(timer);
    };
  }, []);
  return null;
}

export function SyncStatus({ compact = false }: { compact?: boolean }) {
  const sync = useLearningSync();
  const labels = {
    checking: "Checking account",
    local: "Guest · this device",
    saving: "Saving progress",
    synced: "Synced to account",
    offline: "Offline · unsaved changes",
    error: "Sync unavailable",
    conflict: "Reset conflict · review progress",
  };
  return (
    <section
      className={compact ? "learning-sync-status" : "core-panel learning-sync-status"}
      aria-label="Progress synchronization"
    >
      <div className="core-row core-wrap core-between">
        <span
          role="status"
          className={"learning-sync-label " + (sync.status === "synced" ? "text-success" : "")}
        >
          {labels[sync.status]}
        </span>
        {!compact && (
          <button
            className="fem-action core-smallbtn"
            type="button"
            onClick={() => void learningSync.retry()}
          >
            Sync now
          </button>
        )}
      </div>
      {!compact && (
        <>
          <p className="core-small core-muted">
            {sync.mode === "guest"
              ? "Guest progress stays on this device. Sign in to sync account progress."
              : sync.mode === "checking"
                ? "Progress changes are paused until identity is verified."
                : sync.pending
                  ? sync.pending + " change(s) waiting to save. Keep this tab open."
                  : "Account progress is refreshed on navigation, focus and every 30 seconds."}
          </p>
          {sync.status === "conflict" && (
            <p className="core-small">
              Another device changed your progress. Reset was not applied. Review and confirm a new
              reset if needed.
            </p>
          )}
          {sync.mode === "checking" && sync.status === "error" && (
            <button
              type="button"
              className="fem-action core-smallbtn"
              onClick={() => learningSync.guest()}
            >
              Continue with guest progress
            </button>
          )}
          {sync.mode === "guest" && (
            <Link href="/auth" className="text-primary text-sm">
              Sign in →
            </Link>
          )}
          {sync.mode === "account" && (
            <p className="core-small core-muted">
              Recorded practice submissions: {sync.snapshot?.attempts ?? 0}
            </p>
          )}
        </>
      )}
    </section>
  );
}

export function AccountSyncPanel() {
  const sync = useLearningSync();
  return (
    <>
      <section className="auth-account-section" aria-labelledby="account-learning-title">
        <h2 id="account-learning-title">Learning progress</h2>
        <SyncStatus />
        <div className="auth-account-row">
          <div>
            <h3>Import from this device</h3>
            <p>
              Import combines completed items without deleting guest history or changing your
              account study track. Unsaved account changes are held in memory only.
            </p>
          </div>
          <button
            type="button"
            className="fem-action"
            disabled={sync.mode !== "account"}
            onClick={() => {
              if (
                window.confirm(
                  "Import guest completions from this browser into your account? Only do this if they belong to you.",
                )
              )
                learningProgress.importGuest();
            }}
          >
            Import guest progress
          </button>
        </div>
        <Link href="/dashboard" className="auth-text-link">
          Open learning progress →
        </Link>
      </section>
      <section className="auth-account-section" aria-labelledby="account-session-title">
        <h2 id="account-session-title">Session</h2>
        <div className="auth-account-row">
          <div>
            <h3>Sign out of this device</h3>
            <p>Your saved account progress will remain available when you sign in again.</p>
          </div>
          <form
            action={signOut}
            onSubmit={(event) => {
              if (
                learningSync.get().pending &&
                !window.confirm("Some account changes are unsaved. Sign out and discard them?")
              ) {
                event.preventDefault();
                return;
              }
              learningSync.forget();
            }}
          >
            <Button type="submit" variant="secondary">
              Sign out
            </Button>
          </form>
        </div>
      </section>
    </>
  );
}
