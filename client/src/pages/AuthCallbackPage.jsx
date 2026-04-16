import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/context/auth-context";

export function AuthCallbackPage() {
  const { refresh, status } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      await refresh();
      if (cancelled) return;
      navigate("/dashboard", { replace: true });
    })();
    return () => {
      cancelled = true;
    };
  }, [refresh, navigate]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="flex flex-col items-center gap-3 text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
        <p className="text-sm text-muted-foreground">
          {status === "loading" ? "Finishing sign-in..." : "Redirecting..."}
        </p>
      </div>
    </div>
  );
}
