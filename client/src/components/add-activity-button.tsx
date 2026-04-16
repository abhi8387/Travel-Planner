"use client";

import { useState } from "react";
import { Plus, Sparkles, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { generateNewActivity, generateCustomActivity } from "@/lib/api";
import type { Activity } from "@/types";

interface AddActivityButtonProps {
  dayIndex: number;
  existingActivities: Activity[];
  location: string;
  date: string;
  onAdd: (dayIndex: number, newActivity: Activity) => void;
}

export function AddActivityButton({
  dayIndex,
  existingActivities,
  location,
  date,
  onAdd,
}: AddActivityButtonProps) {
  const [open, setOpen] = useState(false);
  const [customName, setCustomName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function getTimeSlot() {
    const lastActivity = existingActivities[existingActivities.length - 1];
    return lastActivity
      ? `After ${lastActivity.time} (late afternoon or evening)`
      : "Morning";
  }

  async function handleAiSuggest() {
    setLoading(true);
    setError(null);

    const result = await generateNewActivity({
      existingActivityNames: existingActivities.map((a) => a.name),
      location,
      date,
      timeSlot: getTimeSlot(),
    });

    setLoading(false);
    if (result.success) {
      onAdd(dayIndex, result.activity);
      setOpen(false);
    } else {
      setError(result.error);
      setTimeout(() => setError(null), 3000);
    }
  }

  async function handleCustomSubmit() {
    const trimmed = customName.trim();
    if (!trimmed) return;

    setLoading(true);
    setError(null);

    const result = await generateCustomActivity({
      placeName: trimmed,
      location,
      date,
      timeSlot: getTimeSlot(),
    });

    setLoading(false);
    if (result.success) {
      onAdd(dayIndex, result.activity);
      setCustomName("");
      setOpen(false);
    } else {
      setError(result.error);
      setTimeout(() => setError(null), 3000);
    }
  }

  if (!open) {
    return (
      <div className="pt-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setOpen(true)}
          className="w-full gap-1.5 text-xs text-muted-foreground hover:text-foreground border border-dashed"
        >
          <Plus className="h-3.5 w-3.5" />
          Add Activity
        </Button>
      </div>
    );
  }

  return (
    <div className="pt-1 space-y-2">
      <div className="rounded-lg border bg-muted/30 p-3 space-y-2.5">
        {/* Custom place input */}
        <div>
          <label className="text-[11px] font-medium text-muted-foreground mb-1 block">
            Add a specific place
          </label>
          <div className="flex gap-1.5">
            <input
              type="text"
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleCustomSubmit();
              }}
              placeholder='e.g. "Eiffel Tower", "Ramen Ichiran"'
              disabled={loading}
              className="flex-1 min-w-0 rounded-md border bg-background px-2.5 py-1.5 text-xs placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <Button
              variant="default"
              size="sm"
              onClick={handleCustomSubmit}
              disabled={loading || !customName.trim()}
              className="h-8 px-2.5"
            >
              <Send className={`h-3.5 w-3.5 ${loading ? "animate-pulse" : ""}`} />
            </Button>
          </div>
        </div>

        {/* Divider */}
        <div className="flex items-center gap-2">
          <div className="flex-1 border-t" />
          <span className="text-[10px] text-muted-foreground">or</span>
          <div className="flex-1 border-t" />
        </div>

        {/* AI surprise */}
        <Button
          variant="outline"
          size="sm"
          onClick={handleAiSuggest}
          disabled={loading}
          className="w-full gap-1.5 text-xs"
        >
          <Sparkles className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          {loading ? "Generating..." : "Surprise me (AI pick)"}
        </Button>

        {error && (
          <p className="text-[11px] text-destructive text-center">{error}</p>
        )}
      </div>

      {/* Cancel */}
      <Button
        variant="ghost"
        size="sm"
        onClick={() => { setOpen(false); setCustomName(""); setError(null); }}
        disabled={loading}
        className="w-full text-xs text-muted-foreground"
      >
        Cancel
      </Button>
    </div>
  );
}
