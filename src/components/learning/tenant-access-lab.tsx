"use client";

import { useState } from "react";

type Role = "owner" | "admin" | "member" | "viewer";
type Plan = "free" | "pro";
type Action = "view" | "invite" | "manage-billing" | "export";
const permissions: Record<Action, Role[]> = {
  view: ["owner", "admin", "member", "viewer"],
  invite: ["owner", "admin"],
  "manage-billing": ["owner"],
  export: ["owner", "admin", "member", "viewer"],
};

export function TenantAccessLab() {
  const [workspace, setWorkspace] = useState("alpha");
  const [role, setRole] = useState<Role>("member");
  const [plan, setPlan] = useState<Plan>("free");
  const [action, setAction] = useState<Action>("export");
  const [resourceWorkspace, setResourceWorkspace] = useState("alpha");

  const sameTenant = workspace === resourceWorkspace;
  const roleAllowed = permissions[action].includes(role);
  const planAllowed = action !== "export" || plan === "pro";
  const allowed = sameTenant && roleAllowed && planAllowed;

  return (
    <section aria-label="Workspace access lab" className="core-panel mdx-interaction">
      <h3>Interactive lab: can this user perform the action?</h3>
      <p>
        Change the active workspace, resource owner, role, plan, and action. The decision requires
        tenant isolation, role permission, and plan entitlement to all pass.
      </p>
      <div className="grid gap-3 sm:grid-cols-2">
        <label>
          Active workspace
          <select value={workspace} onChange={(event) => setWorkspace(event.target.value)}>
            <option value="alpha">Alpha</option>
            <option value="beta">Beta</option>
          </select>
        </label>
        <label>
          Resource belongs to
          <select
            value={resourceWorkspace}
            onChange={(event) => setResourceWorkspace(event.target.value)}
          >
            <option value="alpha">Alpha</option>
            <option value="beta">Beta</option>
          </select>
        </label>
        <label>
          Membership role
          <select value={role} onChange={(event) => setRole(event.target.value as Role)}>
            <option value="owner">Owner</option>
            <option value="admin">Admin</option>
            <option value="member">Member</option>
            <option value="viewer">Viewer</option>
          </select>
        </label>
        <label>
          Workspace plan
          <select value={plan} onChange={(event) => setPlan(event.target.value as Plan)}>
            <option value="free">Free</option>
            <option value="pro">Pro</option>
          </select>
        </label>
        <label>
          Requested action
          <select value={action} onChange={(event) => setAction(event.target.value as Action)}>
            <option value="view">View resource</option>
            <option value="invite">Invite member</option>
            <option value="manage-billing">Manage billing</option>
            <option value="export">Export data</option>
          </select>
        </label>
      </div>
      <div role="status" className="rounded-lg border p-3">
        <strong>{allowed ? "Allowed in this simulation" : "Denied in this simulation"}</strong>
        <p>
          Tenant match: {sameTenant ? "yes" : "no"} · Role permits action:{" "}
          {roleAllowed ? "yes" : "no"} · Plan includes feature: {planAllowed ? "yes" : "no"}
        </p>
      </div>
      <p>
        Try an Alpha member exporting on Free, then upgrade to Pro. Next switch the resource to
        Beta: even an owner on Pro must be denied across tenant boundaries. The real server must
        repeat these checks.
      </p>
    </section>
  );
}
