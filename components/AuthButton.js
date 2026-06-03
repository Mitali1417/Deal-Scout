"use client";

import { useState } from "react";
import AuthModal from "./AuthModal";
import LogoutDialog from "@/components/auth/LogoutDialog";
import { Button } from "@/components/ui/button";
import { LogIn, LogOut } from "lucide-react";

export default function AuthButton({ user }) {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [logoutOpen, setLogoutOpen] = useState(false);

  if (user) {
    return (
      <>
        <Button
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => setLogoutOpen(true)}
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </Button>
        <LogoutDialog open={logoutOpen} onOpenChange={setLogoutOpen} />
      </>
    );
  }

  return (
    <>
      <Button
        onClick={() => setShowAuthModal(true)}
        size="sm"
        className="gap-2 font-medium"
      >
        <LogIn className="h-4 w-4" />
        Sign in
      </Button>

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </>
  );
}
