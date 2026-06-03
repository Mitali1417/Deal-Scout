/**
 * Supabase Google OAuth helpers (shared between client components).
 */

export function getAuthCallbackUrl(origin, nextPath = "/dashboard") {
  const safePath = nextPath.startsWith("/") ? nextPath : "/dashboard";
  return `${origin}/auth/callback?next=${encodeURIComponent(safePath)}`;
}

export const GOOGLE_OAUTH_SCOPES = "email profile";

export function getGoogleOAuthOptions(origin, redirectPath = "/dashboard") {
  return {
    redirectTo: getAuthCallbackUrl(origin, redirectPath),
    queryParams: {
      access_type: "offline",
      prompt: "select_account",
    },
    scopes: GOOGLE_OAUTH_SCOPES,
  };
}

export function getAuthErrorMessage(error) {
  const msg = error?.message || "";
  if (
    msg.toLowerCase().includes("not enabled") ||
    msg.toLowerCase().includes("unsupported provider")
  ) {
    return "Google sign-in is not enabled. In Supabase: Authentication → Providers → enable Google and add OAuth credentials.";
  }
  return msg || "Could not sign in. Please try again.";
}
