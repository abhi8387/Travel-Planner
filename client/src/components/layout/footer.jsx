import { Link } from "react-router-dom";
import { PlaneTakeoff } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 py-8 sm:flex-row sm:justify-between md:px-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <PlaneTakeoff className="h-4 w-4" />
          <span>&copy; {new Date().getFullYear()} Smart Travel Planner</span>
        </div>
        <nav className="flex items-center gap-4 text-sm text-muted-foreground">
          <Link to="/" className="transition-colors hover:text-foreground">
            Home
          </Link>
          <Link to="/explore" className="transition-colors hover:text-foreground">
            Explore
          </Link>
          <Link to="/dashboard" className="transition-colors hover:text-foreground">
            Dashboard
          </Link>
        </nav>
      </div>
    </footer>
  );
}
