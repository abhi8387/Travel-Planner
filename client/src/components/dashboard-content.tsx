import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  MapPin,
  Calendar,
  Trash2,
  ArrowLeft,
  Luggage,
} from "lucide-react";
import type { SavedTrip } from "@/types";
import { deleteTrip } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface DashboardContentProps {
  trips: SavedTrip[];
  userName: string;
}

export function DashboardContent({
  trips: initialTrips,
  userName,
}: DashboardContentProps) {
  const [trips, setTrips] = useState(initialTrips);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const navigate = useNavigate();

  async function handleDelete(tripId: string) {
    setDeletingId(tripId);
    const result = await deleteTrip(tripId);
    if (result.success) {
      setTrips((prev) => prev.filter((t) => t.id !== tripId));
    }
    setDeletingId(null);
  }

  function handleOpenTrip(trip: SavedTrip) {
    navigate(`/trip/${trip.id}`);
  }

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 md:px-6">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">My Trips</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Welcome back, {userName}
          </p>
        </div>
        <Link to="/">
          <Button variant="outline" size="sm" className="gap-1.5">
            <ArrowLeft className="h-4 w-4" />
            Plan New Trip
          </Button>
        </Link>
      </div>

      {trips.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <Luggage className="h-16 w-16 text-muted-foreground/30 mb-4" />
          <h2 className="text-lg font-medium text-muted-foreground">
            No saved trips yet
          </h2>
          <p className="text-sm text-muted-foreground/70 mt-1 mb-6">
            Generate an itinerary and save it to see it here.
          </p>
          <Link to="/">
            <Button>Plan Your First Trip</Button>
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {trips.map((trip) => (
            <Card
              key={trip.id}
              className="group cursor-pointer transition-shadow hover:shadow-lg"
              onClick={() => handleOpenTrip(trip)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-base truncate">
                      {trip.resolved_location}
                    </CardTitle>
                    <CardDescription className="flex items-center gap-1 mt-1">
                      <MapPin className="h-3 w-3" />
                      {trip.destination}
                    </CardDescription>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-8 w-8 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(trip.id);
                    }}
                    disabled={deletingId === trip.id}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary" className="gap-1 text-xs">
                    <Calendar className="h-3 w-3" />
                    {trip.start_date} – {trip.end_date}
                  </Badge>
                  <Badge variant="outline" className="text-xs capitalize">
                    {trip.pacing}
                  </Badge>
                  <Badge variant="outline" className="text-xs">
                    {trip.itinerary.days.length} day
                    {trip.itinerary.days.length !== 1 ? "s" : ""}
                  </Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-3">
                  Saved{" "}
                  {new Date(trip.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
