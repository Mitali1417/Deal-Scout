import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { APP_NAME, ROUTES, AUTH_NAV, NAV_LINKS } from "@/lib/constants";
import UserMenu from "./UserMenu";
import { cn } from "@/lib/utils";

export default function Navbar({ user, activePage }) {
  return (
    <header className="sticky top-4 z-50 w-full border-b border-border/60 bg-background backdrop-blur-md shadow-2xl border max-w-7xl mx-auto rounded-full">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <Link
          href={user ? ROUTES.DASHBOARD : ROUTES.HOME}
          className="flex items-center gap-2 font-semibold text-foreground hover:opacity-80 transition-opacity shrink-0"
        >
          <span className="text-base font-bold">{APP_NAME}</span>
        </Link>

        {!user && (
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map(({ label, href }) => (
              <Link
                key={href}
                href={href}
                className="px-3 py-1.5 text-sm text-muted-foreground hover:text-foreground rounded-md transition-colors"
              >
                {label}
              </Link>
            ))}
          </nav>
        )}

        {user && (
          <nav className="hidden md:flex items-center gap-1" aria-label="App navigation">
            {AUTH_NAV.map(({ label, href }) => {
              const pageKey = href === ROUTES.COMPARE ? "compare" : "dashboard";
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "px-3 py-1.5 text-sm rounded-md transition-colors",
                    activePage === pageKey
                      ? "text-foreground font-medium bg-muted"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2">
          <ThemeToggle />

          {user ? (
            <UserMenu user={user} />
          ) : (
            <Button asChild size="sm" className="font-medium">
              <Link href={ROUTES.AUTH}>Sign in</Link>
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
