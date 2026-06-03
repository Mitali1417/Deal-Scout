"use client";

import { useState } from "react";
import GoogleSignInButton from "@/components/auth/GoogleSignInButton";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, Sparkles } from "lucide-react";
import { APP_NAME } from "@/lib/constants";

export default function AuthModal({ isOpen, onClose, redirectTo = "/dashboard" }) {
  const [error, setError] = useState(null);

  const handleOpenChange = (open) => {
    if (!open) {
      setError(null);
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <div className="flex items-center gap-2 mb-1">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="h-4 w-4" />
            </div>
            <span className="font-bold text-sm">{APP_NAME}</span>
          </div>
          <DialogTitle className="text-lg">Sign in to continue</DialogTitle>
          <DialogDescription className="text-sm leading-relaxed">
            Sign in with Google via Supabase to save products and get price-drop alerts.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4 pt-1">
          {error && (
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription className="text-sm">{error}</AlertDescription>
            </Alert>
          )}

          <GoogleSignInButton
            redirectTo={redirectTo}
            onError={setError}
            size="lg"
            className="w-full h-11"
          />

          <p className="text-center text-xs text-muted-foreground leading-relaxed">
            A free account is created automatically on first sign-in.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
