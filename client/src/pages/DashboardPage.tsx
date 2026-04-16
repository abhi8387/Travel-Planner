import { useEffect, useState } from "react";
import { useAuth } from "@/context/auth-context";
import { fetchUserTrips } from "@/lib/api";
import { DashboardContent } from "@/components/dashboard-content";
import type { SavedTrip } from "@/types";

export function DashboardPage() {
  const { user } = useAuth();
  const [trips, setTrips] = useState<SavedTrip[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchUserTrips()
      .then((data) => {
        if (!cancelled) setTrips(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-foreground border-t-transparent" />
      </div>
    );
  }

  return (
    <DashboardContent trips={trips} userName={user?.name ?? "Traveler"} />
  );
}
