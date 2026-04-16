"use client";

import { useState } from "react";
import {
  Clock,
  Footprints,
  CloudSun,
  ArrowRightLeft,
  TreesIcon,
  Building2,
  RefreshCw,
  Lightbulb,
  Users,
  UtensilsCrossed,
  X,
} from "lucide-react";
import type { Activity } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { regenerateActivity } from "@/lib/api";

interface ActivityCardProps {
  activity: Activity;
  dayIndex: number;
  activityIndex: number;
  dayDate: string;
  location: string;
  onSwap?: (dayIndex: number, activityIndex: number) => void;
  onReplace?: (dayIndex: number, activityIndex: number, newActivity: Activity) => void;
  onDelete?: (dayIndex: number, activityIndex: number) => void;
  readOnly?: boolean;
  highlightSwap?: boolean;
  isLastActivity?: boolean;
  isSimHighlighted?: boolean;
}

const CROWD_STYLES: Record<string, { className: string; label: string }> = {
  Low: { className: "text-green-700 border-green-300", label: "Low crowds" },
  Medium: { className: "text-amber-700 border-amber-300", label: "Moderate crowds" },
  High: { className: "text-red-700 border-red-300", label: "High crowds" },
};

export function ActivityCard({
  activity,
  dayIndex,
  activityIndex,
  dayDate,
  location,
  onSwap,
  onReplace,
  onDelete,
  readOnly = false,
  highlightSwap = false,
  isLastActivity = false,
  isSimHighlighted = false,
}: ActivityCardProps) {
  const [regenerating, setRegenerating] = useState(false);
  const [regenError, setRegenError] = useState<string | null>(null);

  const hasBackup = activity.backupIndoorActivity !== null && !readOnly && onSwap;
  const canRegenerate = !readOnly && onReplace;
  const canDelete = !readOnly && onDelete && !isLastActivity;
  const shouldHighlightSwap = highlightSwap && activity.isOutdoor;

  const crowd = activity.crowdPrediction
    ? CROWD_STYLES[activity.crowdPrediction] ?? null
    : null;

  const nearbyRestaurants = activity.nearbyRestaurants;
  const hasNearby = nearbyRestaurants && nearbyRestaurants.length > 0;

  async function handleRegenerate() {
    if (!onReplace) return;
    setRegenerating(true);
    setRegenError(null);

    const result = await regenerateActivity({
      currentActivity: activity,
      location,
      date: dayDate,
    });

    setRegenerating(false);
    if (result.success) {
      onReplace(dayIndex, activityIndex, result.activity);
    } else {
      setRegenError(result.error);
      setTimeout(() => setRegenError(null), 3000);
    }
  }

  return (
    <Card
      className={`transition-all hover:shadow-md ${
        isSimHighlighted
          ? "ring-2 ring-primary shadow-md scale-[1.02]"
          : ""
      }`}
      data-activity-id={`d${dayIndex}-a${activityIndex}`}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 min-w-0 space-y-2">
            {/* Activity Name + Delete */}
            <div className="flex items-start justify-between gap-2">
              <h4 className="text-sm font-semibold leading-tight">
                {activity.name}
              </h4>
              {canDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(dayIndex, activityIndex)}
                  className="shrink-0 rounded p-0.5 text-muted-foreground/50 hover:text-destructive hover:bg-destructive/10 transition-colors"
                  title="Remove activity"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Description */}
            <p className="text-xs text-muted-foreground leading-relaxed">
              {activity.description}
            </p>

            {/* Why this place — V3 */}
            {activity.whyThisPlace && (
              <div className="flex gap-1.5 rounded-md bg-primary/5 p-2">
                <Lightbulb className="h-3.5 w-3.5 shrink-0 text-primary mt-0.5" />
                <p className="text-xs text-foreground/80 leading-relaxed">
                  {activity.whyThisPlace}
                </p>
              </div>
            )}

            {/* Meta row: time, category, cost, indoor/outdoor, crowd */}
            <div className="flex flex-wrap items-center gap-1.5">
              <Badge variant="secondary" className="gap-1 text-xs">
                <Clock className="h-3 w-3" />
                {activity.time}
              </Badge>
              <Badge variant="outline" className="text-xs">
                {activity.category}
              </Badge>
              {activity.costEstimate && (
                <Badge variant="outline" className="text-xs">
                  {activity.costEstimate}
                </Badge>
              )}
              {activity.isOutdoor ? (
                <Badge
                  variant="outline"
                  className="gap-1 text-xs text-green-700 border-green-300"
                >
                  <TreesIcon className="h-3 w-3" />
                  Outdoor
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="gap-1 text-xs text-blue-700 border-blue-300"
                >
                  <Building2 className="h-3 w-3" />
                  Indoor
                </Badge>
              )}
              {/* Crowd prediction — V3 */}
              {crowd && (
                <Badge
                  variant="outline"
                  className={`gap-1 text-xs ${crowd.className}`}
                >
                  <Users className="h-3 w-3" />
                  {crowd.label}
                </Badge>
              )}
            </div>
          </div>
        </div>

        {/* Travel time to next activity */}
        {activity.travelTimeToNext && (
          <div className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Footprints className="h-3 w-3" />
            <span>{activity.travelTimeToNext} to next</span>
          </div>
        )}

        {/* Nearby restaurants — V3 */}
        {hasNearby && (
          <div className="mt-2.5 rounded-md border bg-muted/30 p-2.5">
            <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground mb-1.5">
              <UtensilsCrossed className="h-3 w-3" />
              Nearby food
            </div>
            <div className="space-y-1">
              {nearbyRestaurants.map((r, i) => (
                <p key={i} className="text-xs truncate">
                  {r.name}
                  <span className="text-muted-foreground">
                    {" "}· {r.cuisine} · {r.costEstimate}
                  </span>
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Action buttons (edit mode only) */}
        {(hasBackup || canRegenerate) && (
          <div className="mt-3 pt-3 border-t space-y-2">
            {/* Swap to Indoor Alternate */}
            {hasBackup && onSwap && (
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  className={`w-full gap-2 text-xs ${
                    shouldHighlightSwap
                      ? "border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100"
                      : ""
                  }`}
                  onClick={() => onSwap(dayIndex, activityIndex)}
                >
                  <CloudSun className="h-3.5 w-3.5" />
                  <ArrowRightLeft className="h-3 w-3" />
                  {shouldHighlightSwap ? "Rain expected — Swap to Indoor" : "Swap to Indoor Alternate"}
                </Button>
                <p className="text-[11px] text-muted-foreground mt-1.5 text-center">
                  {activity.backupIndoorActivity!.name}
                </p>
              </div>
            )}

            {/* Regenerate */}
            {canRegenerate && (
              <div>
                <Button
                  variant="outline"
                  size="sm"
                  className={`w-full gap-2 text-xs ${
                    shouldHighlightSwap && !hasBackup
                      ? "border-amber-400 bg-amber-50 text-amber-800 hover:bg-amber-100"
                      : ""
                  }`}
                  onClick={handleRegenerate}
                  disabled={regenerating}
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${regenerating ? "animate-spin" : ""}`} />
                  {regenerating ? "Regenerating..." : "Regenerate Activity"}
                </Button>
                {regenError && (
                  <p className="text-[11px] text-destructive mt-1 text-center">
                    {regenError}
                  </p>
                )}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
