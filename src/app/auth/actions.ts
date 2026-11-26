"use server";

import { redirect } from "next/navigation";
import { parseEmail, parsePassword, parseCode, type AuthState } from "@/lib/auth-model";
import { serverAuth } from "@/lib/supabase/server";

const unavailable = {
  error:
    "Authentication is not configured or temporarily unavailable. You can continue learning as a guest.",
};

export async function authenticate(_previous: AuthState, form: FormData): Promise<AuthState> {
  const mode = form.get("mode");
  const email = parseEmail(form.get("email"));
  if (!email) return { error: "Enter a valid email address." };
  const client = await serverAuth();
  if (!client) return unavailable;
  if (mode === "login" || mode === "register") {
    const password = parsePassword(form.get("password"), mode === "register");
    if (!password)
      return {
        error:
          mode === "register" ? "Choose a password of 12–128 characters." : "Enter your password.",
      };
    if (mode === "register" && password !== form.get("confirmation"))
      return { error: "Passwords do not match." };
    if (mode === "login") {
      const { error } = await client.auth.signInWithPassword({ email, password });
      if (error)
        return { error: "Unable to sign in. Check your credentials and email confirmation." };
      redirect("/account");
    }
    const { data, error } = await client.auth.signUp({ email, password });
    if (error) return { error: "Unable to register right now. Try again later or sign in." };
    if (data.session) redirect("/account");
    return {
      mode: "confirm",
      email,
      notice: "If eligible, a verification code has been sent to your email.",
    };
  }
  if (mode === "forgot") {
    const { error } = await client.auth.resetPasswordForEmail(email);
    if (error) return { error: "Unable to request a code right now. Try again later." };
    return {
      mode: "recover",
      email,
      notice: "If the account exists, a recovery code has been sent.",
    };
  }
  if (mode === "confirm" || mode === "recover") {
    const token = parseCode(form.get("code"));
    if (!token) return { error: "Enter the six-digit code." };
    const password = mode === "recover" ? parsePassword(form.get("password"), true) : null;
    if (mode === "recover" && (!password || password !== form.get("confirmation")))
      return { error: "Use matching passwords of 12–128 characters." };
    const { data, error } = await client.auth.verifyOtp({
      email,
      token,
      type: mode === "recover" ? "recovery" : "email",
    });
    if (error || !data.session)
      return { error: "The code is invalid or expired. Request a new one." };
    if (mode === "recover" && password) {
      const { error: updateError } = await client.auth.updateUser({ password });
      if (updateError) {
        await client.auth.signOut({ scope: "local" });
        return { error: "Password update failed. Request a new recovery code." };
      }
      await client.auth.signOut({ scope: "local" });
      return { mode: "login", email, notice: "Password updated. Sign in with your new password." };
    }
    redirect("/account");
  }
  return { error: "Invalid authentication request." };
}

export async function signOut() {
  const client = await serverAuth();
  if (client) {
    const { error } = await client.auth.signOut({ scope: "local" });
    if (error) redirect("/account?signout=failed");
  }
  redirect("/auth");
}
