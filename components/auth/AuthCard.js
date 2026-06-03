"use client";

import { useState } from "react";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";

export default function AuthCard({ redirectTo = "/dashboard" }) {
  const [error, setError] = useState(null);

  return (
    <div className="w-full max-w-sm space-y-6">
      <div className="space-y-1.5">
        <h1 className="text-2xl font-bold text-foreground">Welcome back</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Sign in with Google to access your price tracker. Your saved products and
          alerts will be right here.
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-sm">{error}</AlertDescription>
        </Alert>
      )}

      <GoogleSignInButton
        redirectTo={redirectTo}
        onError={setError}
        className="w-full h-11 border-border bg-foreground text-background hover:bg-foreground/90 hover:text-background"
      />

      {/* <div className="relative">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-background px-3 text-xs text-muted-foreground">
            Secured by Supabase Auth + Google
          </span>
        </div>
      </div> */}

      <p className="text-center text-xs text-muted-foreground leading-relaxed">
        First time here? An account is created automatically on first sign-in.
        No password needed.
      </p>
    </div>
  );
}
