import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { fetchTripById } from "@/lib/api";
import { TripViewContent } from "@/components/trip-view-content";
import { useAuth } from "@/context/auth-context";
import type { SavedTrip } from "@/types";

export function TripPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [savedTrip, setSavedTrip] = useState<SavedTrip | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    let cancelled = false;
    fetchTripById(id)
      .then((res) => {
        if (cancelled) return;
        if (res) {
          setSavedTrip(res.trip);
          setIsOwner(res.isOwner);
        } else {
          setSavedTrip(null);
          setIsOwner(true);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] items-center justify-center">
        <p className="text-sm text-muted-foreground">Loading trip...</p>
      </div>
    );
  }

  return (
    <TripViewContent
      tripId={id!}
      savedTrip={savedTrip}
      isOwner={isOwner}
      isLoggedIn={!!user}
    />
  );
}
