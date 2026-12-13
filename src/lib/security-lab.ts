// Local teaching models. These functions are not production authentication or authorization.
export type SessionState = "guest" | "active" | "expired" | "revoked";
export type SessionEvent = "sign-in" | "expire" | "refresh" | "sign-out" | "request";

export function sessionTransition(state: SessionState, event: SessionEvent) {
  if (event === "sign-in") {
    return { state: "active" as const, message: "Identity confirmed; a new session is issued." };
  }
  if (event === "sign-out") {
    return {
      state: "revoked" as const,
      message: "Server revokes the session; clear private client state.",
    };
  }
  if (event === "expire" && state === "active") {
    return {
      state: "expired" as const,
      message: "Session expired; protected requests need renewal or sign-in.",
    };
  }
  if (event === "refresh" && state === "expired") {
    return {
      state: "active" as const,
      message: "A valid renewal fixture issues a fresh session; retry only a safe request.",
    };
  }
  if (event === "request") {
    return {
      state,
      message:
        state === "active"
          ? "200 · Session accepted; authorization is still required."
          : "401 · No valid session; show a sign-in or renewal state.",
    };
  }
  return { state, message: "No transition. This event is not valid in the current state." };
}

export type Role = "guest" | "viewer" | "editor";
export type Workspace = "alpha" | "beta";
export type Action = "read" | "edit" | "export";
export function accessDecision(
  role: Role,
  workspace: Workspace,
  action: Action,
  entitled: boolean,
  flag: boolean,
) {
  const visible = action !== "export" || flag;
  if (role === "guest")
    return { status: 401, visible, reason: "No valid identity. Sign in first." };
  if (workspace !== "alpha")
    return {
      status: 403,
      visible,
      reason:
        "The trusted membership is Alpha only. The requested Beta record is outside its scope.",
    };
  if (action !== "read" && role !== "editor")
    return { status: 403, visible, reason: "Viewer may read, not change or export tasks." };
  if (action === "export" && !entitled)
    return {
      status: 403,
      visible,
      reason: "The workspace has no export entitlement. A visible feature is not permission.",
    };
  return {
    status: 200,
    visible,
    reason:
      "Identity, workspace and action policy match. The server permits the requested operation.",
  };
}

export type IdentityCase = "valid" | "state-mismatch" | "verifier-mismatch";
export function identityTrace(scenario: IdentityCase) {
  const steps = [
    {
      actor: "TaskSpace → Identity provider",
      value: "Authorization request · state flow-1 · challenge derived from a private verifier",
      reason: "Start a transaction with the configured provider and exact redirect address.",
    },
    {
      actor: "Identity provider → Browser callback",
      value: scenario === "state-mismatch" ? "Code C1 · state flow-2" : "Code C1 · state flow-1",
      reason:
        "The provider returns a one-time authorization code after the illustrative identity check.",
    },
    {
      actor: "TaskSpace callback",
      value: scenario === "state-mismatch" ? "Rejected · state mismatch" : "State matches flow-1",
      reason: "The client must bind the callback to the initiating transaction.",
    },
  ];
  if (scenario === "state-mismatch") return steps;
  return [
    ...steps,
    {
      actor: "TaskSpace server → Token endpoint",
      value:
        scenario === "verifier-mismatch"
          ? "Code C1 · wrong verifier"
          : "Code C1 · original verifier",
      reason:
        "The provider checks the verifier against the original challenge; this is not the user's password.",
    },
    {
      actor: "Token endpoint → TaskSpace server",
      value:
        scenario === "verifier-mismatch"
          ? "Rejected · verifier mismatch"
          : "Token response · validate identity claims",
      reason:
        scenario === "verifier-mismatch"
          ? "Do not create a session without a successful exchange."
          : "After validation of issuer, audience, signature, expiry and nonce as applicable, establish the application session.",
    },
  ];
}

export type CookieContext = "same-site" | "cross-site-post" | "cross-site-navigation" | "http";
export type CookiePolicy = "strict" | "lax" | "none";
export function cookieDecision(
  context: CookieContext,
  policy: CookiePolicy,
  secure: boolean,
  httpOnly: boolean,
) {
  // A deliberately limited model of a first-party cookie with matching host/path and explicit attributes.
  const accepted = policy !== "none" || secure;
  const sent =
    accepted &&
    !(secure && context === "http") &&
    (context === "same-site" ||
      context === "http" ||
      policy === "none" ||
      (policy === "lax" && context === "cross-site-navigation"));
  return {
    accepted,
    sent,
    readable: accepted && !httpOnly,
    reason: !accepted
      ? "SameSite=None requires Secure."
      : !sent
        ? "The selected request context does not satisfy the cookie attributes."
        : "The selected context allows the cookie under this simplified model. Browser privacy controls may impose other restrictions.",
  };
}

export type RequestOrigin = "same-origin" | "other-origin";
export function requestDecision(origin: RequestOrigin, tokenValid: boolean, corsAllowed: boolean) {
  // A simple state-changing POST that already reached the service with a cookie.
  const accepted = origin === "same-origin" && tokenValid;
  const readable = origin === "same-origin" || corsAllowed;
  return {
    status: accepted ? 200 : 403,
    readable,
    reason: accepted
      ? "Expected origin and valid anti-forgery token; the example server accepts the action."
      : "The example server rejects the origin or missing/invalid anti-forgery token. Reading the response is a separate browser decision.",
  };
}

export type BrowserProtection = "scripts" | "html" | "integrity" | "frames" | "camera";
export const protectionExamples = {
  scripts: {
    label: "Script source",
    request: "Unapproved script source",
    control: "Content Security Policy (CSP)",
    blocked: "Script blocked by the example script policy.",
    open: "No script-source policy blocks this illustrative load.",
  },
  html: {
    label: "HTML sink",
    request: "Untrusted string offered to a protected HTML sink",
    control: "Trusted Types enforcement (supporting browser)",
    blocked: "String rejected at the protected sink; no HTML inserted.",
    open: "No Trusted Types requirement rejects the string. Never insert it as HTML in this demo.",
  },
  integrity: {
    label: "Changed asset",
    request: "Fetched asset hash differs from pinned hash",
    control: "Subresource Integrity (SRI)",
    blocked: "Browser rejects the mismatched resource.",
    open: "No integrity metadata checks the resource bytes.",
  },
  frames: {
    label: "Embedding",
    request: "Unapproved origin tries to frame the page",
    control: "CSP frame-ancestors",
    blocked: "Embedding blocked by the example ancestor policy.",
    open: "No ancestor policy blocks this illustrative embed.",
  },
  camera: {
    label: "Camera",
    request: "Embedded frame requests camera access",
    control: "Permissions Policy",
    blocked: "Camera feature disallowed by policy.",
    open: "Policy does not prohibit the feature; user permission and other requirements still apply.",
  },
} as const;
export function protectionDecision(kind: BrowserProtection, enabled: boolean) {
  const example = protectionExamples[kind];
  return { ...example, result: enabled ? example.blocked : example.open };
}

export type Destination = "approved" | "unapproved" | "redirect";
export function outboundDecision(destination: Destination, guard: boolean) {
  if (!guard)
    return {
      allowed: true,
      reason:
        "Unsafe design simulation: no destination or redirect policy was checked. No network request is made.",
    };
  if (destination === "approved")
    return {
      allowed: true,
      reason: "Configured HTTPS service is approved by the fixed teaching policy.",
    };
  return {
    allowed: false,
    reason:
      destination === "redirect"
        ? "A redirect changes the destination; the next hop is not approved."
        : "The destination is outside the fixed approved service list.",
  };
}

export function privacyDecision(analytics: boolean, minimized: boolean) {
  const functional = ["taskId: t-1", "status: done"];
  const optional = analytics ? ["event: task_completed"] : [];
  const unnecessary = minimized
    ? []
    : ["fictional email", "full task text", "fictional session value"];
  return {
    functional,
    optional,
    unnecessary,
    total: functional.length + optional.length + unnecessary.length,
  };
}
