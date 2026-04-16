import * as React from "react";
import { Link } from "react-router-dom";
import {
  Map,
  List,
  RotateCcw,
  Save,
  Share2,
  Eye,
  CalendarPlus,
  FileDown,
} from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useTripStore } from "@/store/trip-store";
import { saveTrip } from "@/lib/api";
import { TripMapPanel } from "@/components/trip-map-panel";
import { TripTimelinePanel } from "@/components/trip-timeline-panel";
import { TripSimulator } from "@/components/trip-simulator";
import { downloadICS } from "@/lib/generate-ics";
import { downloadPDF } from "@/lib/generate-pdf";
import { useWeather } from "@/hooks/use-weather";
import type { Activity, Itinerary, SavedTrip } from "@/types";

interface TripViewContentProps {
  tripId: string;
  savedTrip: SavedTrip | null;
  isOwner: boolean;
  isLoggedIn: boolean;
}

export function TripViewContent({
  tripId,
  savedTrip,
  isOwner,
  isLoggedIn,
}: TripViewContentProps) {
  const storeItinerary = useTripStore((s) => s.itinerary);
  const localTripId = useTripStore((s) => s.localTripId);
  const activeDayIndex = useTripStore((s) => s.activeDayIndex);
  const setActiveDayIndex = useTripStore((s) => s.setActiveDayIndex);
  const setItinerary = useTripStore((s) => s.setItinerary);
  const swapToIndoorAlternate = useTripStore((s) => s.swapToIndoorAlternate);
  const replaceActivity = useTripStore((s) => s.replaceActivity);
  const deleteActivity = useTripStore((s) => s.deleteActivity);
  const addActivity = useTripStore((s) => s.addActivity);
  const reset = useTripStore((s) => s.reset);
  const [seeded, setSeeded] = React.useState(false);

  const [saving, setSaving] = React.useState(false);
  const [saveMessage, setSaveMessage] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);
  const [highlightedDayIndex, setHighlightedDayIndex] = React.useState<number>(-1);
  const [highlightedActivityIndex, setHighlightedActivityIndex] = React.useState<
    number | null
  >(null);

  const handleSimHighlight = React.useCallback(
    (dayIndex: number, activityIndex: number | null) => {
      setHighlightedDayIndex(dayIndex);
      setHighlightedActivityIndex(activityIndex);
    },
    []
  );

  React.useEffect(() => {
    if (savedTrip && !seeded) {
      setItinerary(savedTrip.itinerary);
      setSeeded(true);
    }
  }, [savedTrip, seeded, setItinerary]);

  let itinerary: Itinerary | null = null;
  if (savedTrip && seeded && storeItinerary) {
    itinerary = storeItinerary;
  } else if (savedTrip) {
    itinerary = savedTrip.itinerary;
  } else if (localTripId === tripId && storeItinerary) {
    itinerary = storeItinerary;
  }

  const readOnly = !isOwner;

  const firstActivity = itinerary?.days[0]?.activities[0];
  const weatherLat = firstActivity?.latitude ?? 0;
  const weatherLng = firstActivity?.longitude ?? 0;
  const weatherMap = useWeather(weatherLat, weatherLng);

  async function handleSave() {
    if (!itinerary || !isLoggedIn) return;
    setSaving(true);
    setSaveMessage(null);

    const result = await saveTrip(itinerary);
    setSaving(false);

    if (result.success) {
      setSaveMessage("Trip saved!");
      setTimeout(() => setSaveMessage(null), 3000);
    } else {
      setSaveMessage(result.error);
    }
  }

  async function handleShare() {
    const url = window.location.href;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function handleNewTrip() {
    reset();
    window.location.href = "/";
  }

  function handleCalendarExport() {
    if (itinerary) downloadICS(itinerary);
  }

  function handlePdfExport() {
    if (itinerary) downloadPDF(itinerary);
  }

  function handleReplace(
    dayIndex: number,
    activityIndex: number,
    newActivity: Activity
  ) {
    replaceActivity(dayIndex, activityIndex, newActivity);
  }

  if (!itinerary) {
    return (
      <div className="flex h-[calc(100vh-3.5rem)] flex-col items-center justify-center gap-4">
        <p className="text-muted-foreground">Trip not found.</p>
        <Link to="/">
          <Button>Plan a New Trip</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-3.5rem)] flex-col overflow-hidden">
      <div className="shrink-0 border-b bg-background px-4 md:px-6">
        <div className="flex h-10 items-center justify-between">
          <div className="flex items-center gap-2">
            {readOnly && (
              <span className="flex items-center gap-1 text-xs text-muted-foreground">
                <Eye className="h-3.5 w-3.5" />
                View only
              </span>
            )}
            {saveMessage && (
              <span className="text-xs text-muted-foreground">
                {saveMessage}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            {itinerary && (
              <TripSimulator
                itinerary={itinerary}
                onDayChange={setActiveDayIndex}
                onHighlight={handleSimHighlight}
              />
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={handlePdfExport}
              className="gap-1.5 h-8"
            >
              <FileDown className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export PDF</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCalendarExport}
              className="gap-1.5 h-8"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Calendar</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleShare}
              className="gap-1.5 h-8"
            >
              <Share2 className="h-3.5 w-3.5" />
              {copied ? "Copied!" : "Share"}
            </Button>
            {!readOnly && isLoggedIn && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSave}
                disabled={saving}
                className="gap-1.5 h-8"
              >
                <Save className="h-3.5 w-3.5" />
                {saving ? "Saving..." : "Save Trip"}
              </Button>
            )}
            {!readOnly && (
              <Button
                variant="ghost"
                size="sm"
                onClick={handleNewTrip}
                className="gap-1.5 h-8"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">New Trip</span>
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="hidden flex-1 overflow-hidden md:grid md:grid-cols-2">
        <div className="border-r overflow-hidden">
          <TripMapPanel
            itinerary={itinerary}
            activeDayIndex={activeDayIndex}
            highlightedActivityIndex={
              highlightedDayIndex === activeDayIndex
                ? highlightedActivityIndex
                : null
            }
          />
        </div>
        <div className="overflow-y-auto" data-timeline-scroll>
          <TripTimelinePanel
            itinerary={itinerary}
            activeDayIndex={activeDayIndex}
            onDayChange={setActiveDayIndex}
            onSwap={readOnly ? undefined : swapToIndoorAlternate}
            onReplace={readOnly ? undefined : handleReplace}
            onDelete={readOnly ? undefined : deleteActivity}
            onAdd={readOnly ? undefined : addActivity}
            readOnly={readOnly}
            weatherMap={weatherMap}
            highlightedDayIndex={highlightedDayIndex}
            highlightedActivityIndex={highlightedActivityIndex}
          />
        </div>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden md:hidden">
        <Tabs defaultValue="map">
          <div className="shrink-0 border-b px-4 pt-2">
            <TabsList className="w-full">
              <TabsTrigger value="map" className="flex-1 gap-1.5">
                <Map className="h-4 w-4" />
                Map
              </TabsTrigger>
              <TabsTrigger value="itinerary" className="flex-1 gap-1.5">
                <List className="h-4 w-4" />
                Itinerary
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="map" className="flex-1 overflow-hidden">
            <div className="h-full">
              <TripMapPanel
                itinerary={itinerary}
                activeDayIndex={activeDayIndex}
                highlightedActivityIndex={
                  highlightedDayIndex === activeDayIndex
                    ? highlightedActivityIndex
                    : null
                }
              />
            </div>
          </TabsContent>
          <TabsContent
            value="itinerary"
            className="flex-1 overflow-y-auto"
            data-timeline-scroll
          >
            <TripTimelinePanel
              itinerary={itinerary}
              activeDayIndex={activeDayIndex}
              onDayChange={setActiveDayIndex}
              onSwap={readOnly ? undefined : swapToIndoorAlternate}
              onReplace={readOnly ? undefined : handleReplace}
              onDelete={readOnly ? undefined : deleteActivity}
              onAdd={readOnly ? undefined : addActivity}
              readOnly={readOnly}
              weatherMap={weatherMap}
              highlightedDayIndex={highlightedDayIndex}
              highlightedActivityIndex={highlightedActivityIndex}
            />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
