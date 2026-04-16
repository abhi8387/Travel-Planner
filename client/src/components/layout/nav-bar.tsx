import { Link, useLocation } from "react-router-dom";
import {
  Globe,
  LayoutDashboard,
  Compass,
  LogIn,
  LogOut,
  User,
} from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useAuth } from "@/context/auth-context";

export function NavBar() {
  const { user, status, signIn, signOut } = useAuth();
  const location = useLocation();
  const isAuthenticated = status === "authenticated" && !!user;

  function isActive(href: string) {
    return location.pathname === href || location.pathname.startsWith(href + "/");
  }

  return (
    <header className="sticky top-0 z-50 bg-background/60 backdrop-blur-xl border-b border-border/30">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link to="/" className="flex items-center gap-2.5 group">
          <Globe className="h-5 w-5 text-foreground transition-transform duration-500 group-hover:rotate-45" />
          <span className="text-lg font-bold tracking-tight text-foreground">
            Voyager
          </span>
        </Link>

        <nav className="hidden items-center gap-1 sm:flex">
          {isAuthenticated && (
            <Link
              to="/dashboard"
              className={`relative px-5 py-2 text-sm font-medium transition-all duration-300 rounded-full ${
                isActive("/dashboard")
                  ? "text-foreground bg-foreground/5"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              My Trips
            </Link>
          )}
          <Link
            to="/explore"
            className={`relative px-5 py-2 text-sm font-medium transition-all duration-300 rounded-full ${
              isActive("/explore")
                ? "text-foreground bg-foreground/5"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            Explore
          </Link>
        </nav>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 sm:hidden">
            {isAuthenticated && (
              <Link
                to="/dashboard"
                className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
                  isActive("/dashboard")
                    ? "text-foreground bg-foreground/5"
                    : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
                }`}
              >
                <LayoutDashboard className="h-4 w-4" />
              </Link>
            )}
            <Link
              to="/explore"
              className={`flex h-9 w-9 items-center justify-center rounded-full transition-all duration-300 ${
                isActive("/explore")
                  ? "text-foreground bg-foreground/5"
                  : "text-muted-foreground hover:text-foreground hover:bg-foreground/5"
              }`}
            >
              <Compass className="h-4 w-4" />
            </Link>
          </div>

          {status === "loading" && (
            <div className="h-9 w-9 animate-pulse rounded-full bg-muted" />
          )}

          {isAuthenticated && (
            <Popover>
              <PopoverTrigger className="flex items-center rounded-full ring-2 ring-border/30 transition-all duration-300 hover:ring-foreground/20 hover:shadow-md active:scale-95">
                {user?.image ? (
                  <img
                    src={user.image}
                    alt=""
                    width={36}
                    height={36}
                    className="rounded-full"
                  />
                ) : (
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                )}
              </PopoverTrigger>
              <PopoverContent
                align="end"
                sideOffset={12}
                className="w-60 rounded-2xl border border-border/30 bg-card/95 p-2 shadow-2xl backdrop-blur-xl animate-scale-in"
              >
                <div className="px-3 py-3">
                  <p className="text-sm font-semibold tracking-tight text-foreground truncate">
                    {user?.name ?? "Account"}
                  </p>
                  <p className="text-xs text-muted-foreground truncate mt-0.5">
                    {user?.email}
                  </p>
                </div>
                <div className="border-t border-border/30 pt-1">
                  <button
                    type="button"
                    onClick={() => signOut()}
                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-destructive transition-all duration-200 hover:bg-destructive/8 active:scale-[0.98]"
                  >
                    <LogOut className="h-4 w-4" />
                    Sign Out
                  </button>
                </div>
              </PopoverContent>
            </Popover>
          )}

          {status !== "loading" && !isAuthenticated && (
            <button
              type="button"
              onClick={signIn}
              className="flex items-center gap-2 rounded-full bg-foreground px-5 py-2.5 text-sm font-medium text-background transition-all duration-300 hover:-translate-y-px hover:shadow-lg hover:shadow-foreground/15 active:scale-[0.97]"
            >
              <LogIn className="h-4 w-4" />
              Sign In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
