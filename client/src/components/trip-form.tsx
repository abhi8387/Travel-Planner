import * as React from "react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { useNavigate } from "react-router-dom";
import { MapPin, Sparkles, X } from "lucide-react";

import type { TripInput, Pacing } from "@/types";
import { useTripStore } from "@/store/trip-store";
import { generateItinerary, saveTrip } from "@/lib/api";
import { useAuth } from "@/context/auth-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { DateRangePicker } from "@/components/date-range-picker";

const PREFERENCE_OPTIONS = [
  "Museums",
  "Food & Dining",
  "Nature & Parks",
  "Shopping",
  "Nightlife",
  "History",
  "Adventure",
  "Art & Culture",
  "Architecture",
  "Local Markets",
];

const PACING_OPTIONS: { value: Pacing; label: string; description: string }[] = [
  { value: "relaxed", label: "Relaxed", description: "1–2 activities/day" },
  { value: "moderate", label: "Moderate", description: "3–4 activities/day" },
  { value: "packed", label: "Packed", description: "5+ activities/day" },
];

export function TripForm() {
  const { setTripInput, setItinerary, setLoading, setError, isLoading } =
    useTripStore();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [destination, setDestination] = React.useState("");
  const [dateRange, setDateRange] = React.useState<DateRange | undefined>();
  const [preferences, setPreferences] = React.useState<string[]>([]);
  const [pacing, setPacing] = React.useState<Pacing>("moderate");
  const [validationError, setValidationError] = React.useState<string | null>(null);
  const storeError = useTripStore((s) => s.error);

  function togglePreference(pref: string) {
    setPreferences((prev) =>
      prev.includes(pref) ? prev.filter((p) => p !== pref) : [...prev, pref]
    );
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setValidationError(null);

    if (!destination.trim()) {
      setValidationError("Please enter a destination.");
      return;
    }
    if (!dateRange?.from || !dateRange?.to) {
      setValidationError("Please select both start and end dates.");
      return;
    }
    if (preferences.length === 0) {
      setValidationError("Please select at least one preference.");
      return;
    }

    const input: TripInput = {
      destination: destination.trim(),
      startDate: format(dateRange.from, "yyyy-MM-dd"),
      endDate: format(dateRange.to, "yyyy-MM-dd"),
      preferences,
      pacing,
    };

    setTripInput(input);
    setLoading(true);
    setError(null);

    const result = await generateItinerary(input);

    if (!result.success) {
      setError(result.error);
      setLoading(false);
      return;
    }

    setItinerary(result.itinerary);
    setLoading(false);

    if (user) {
      const saveResult = await saveTrip(result.itinerary);
      if (saveResult.success) {
        navigate(`/trip/${saveResult.tripId}`);
        return;
      }
    }

    const localId = crypto.randomUUID();
    useTripStore.setState({ localTripId: localId });
    navigate(`/trip/${localId}`);
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Plan Your Trip
        </CardTitle>
        <CardDescription>
          Tell us where you want to go and we&apos;ll create a personalized
          itinerary.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="destination">Destination</Label>
            <Input
              id="destination"
              placeholder="e.g. Paris, Tokyo, New York..."
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Travel Dates</Label>
            <DateRangePicker
              dateRange={dateRange}
              onDateRangeChange={setDateRange}
            />
          </div>

          <div className="space-y-2">
            <Label>
              Preferences{" "}
              <span className="text-muted-foreground font-normal">
                (select at least one)
              </span>
            </Label>
            <div className="flex flex-wrap gap-2">
              {PREFERENCE_OPTIONS.map((pref) => (
                <Badge
                  key={pref}
                  variant={preferences.includes(pref) ? "default" : "outline"}
                  className="cursor-pointer select-none transition-colors"
                  onClick={() => togglePreference(pref)}
                >
                  {pref}
                  {preferences.includes(pref) && <X className="ml-1 h-3 w-3" />}
                </Badge>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Pacing</Label>
            <div className="grid grid-cols-3 gap-2">
              {PACING_OPTIONS.map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setPacing(option.value)}
                  className={`rounded-lg border p-3 text-left transition-colors ${
                    pacing === option.value
                      ? "border-primary bg-primary/5 ring-1 ring-primary"
                      : "border-border hover:border-primary/50"
                  }`}
                >
                  <div className="text-sm font-medium">{option.label}</div>
                  <div className="text-xs text-muted-foreground">
                    {option.description}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {(validationError || storeError) && (
            <p className="text-sm text-destructive">
              {validationError || storeError}
            </p>
          )}

          <Button type="submit" className="w-full" disabled={isLoading}>
            {isLoading ? (
              <>Generating Itinerary...</>
            ) : (
              <>
                <Sparkles className="mr-2 h-4 w-4" />
                Generate Itinerary
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
