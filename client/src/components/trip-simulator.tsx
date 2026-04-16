"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Play, Pause, SkipForward, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Itinerary } from "@/types";

interface TripSimulatorProps {
  itinerary: Itinerary;
  onDayChange: (dayIndex: number) => void;
  onHighlight: (dayIndex: number, activityIndex: number | null) => void;
}

const STEP_DURATION_MS = 2500;

interface Step {
  dayIndex: number;
  activityIndex: number;
}

export function TripSimulator({
  itinerary,
  onDayChange,
  onHighlight,
}: TripSimulatorProps) {
  const [playing, setPlaying] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // Flatten all activities across all days into a linear sequence
  const steps = useMemo<Step[]>(() => {
    const result: Step[] = [];
    for (let d = 0; d < itinerary.days.length; d++) {
      for (let a = 0; a < itinerary.days[d].activities.length; a++) {
        result.push({ dayIndex: d, activityIndex: a });
      }
    }
    return result;
  }, [itinerary]);

  const totalSteps = steps.length;

  const stop = useCallback(() => {
    setPlaying(false);
    setCurrentStep(0);
    onHighlight(-1, null);
  }, [onHighlight]);

  // Auto-advance timer
  useEffect(() => {
    if (!playing || totalSteps === 0) return;

    const step = steps[currentStep];
    onDayChange(step.dayIndex);
    onHighlight(step.dayIndex, step.activityIndex);

    // Scroll the highlighted activity card into view within its scroll container
    const el = document.querySelector(
      `[data-activity-id="d${step.dayIndex}-a${step.activityIndex}"]`
    );
    if (el) {
      const container = el.closest("[data-timeline-scroll]");
      if (container) {
        const containerRect = container.getBoundingClientRect();
        const elRect = el.getBoundingClientRect();
        const offset = elRect.top - containerRect.top - containerRect.height / 2 + elRect.height / 2;
        container.scrollBy({ top: offset, behavior: "smooth" });
      }
    }

    if (currentStep >= totalSteps - 1) {
      const timer = setTimeout(stop, STEP_DURATION_MS);
      return () => clearTimeout(timer);
    }

    const timer = setTimeout(() => {
      setCurrentStep((s) => s + 1);
    }, STEP_DURATION_MS);

    return () => clearTimeout(timer);
  }, [playing, currentStep, totalSteps, steps, onDayChange, onHighlight, stop]);

  function handlePlayPause() {
    if (playing) {
      // Pause: just stop the timer, keep highlight in place
      setPlaying(false);
    } else {
      // Resume or start from beginning
      if (currentStep >= totalSteps - 1) setCurrentStep(0);
      setPlaying(true);
    }
  }

  function handleSkip() {
    if (currentStep < totalSteps - 1) {
      setCurrentStep((s) => s + 1);
    }
  }

  if (totalSteps < 2) return null;

  const isActive = playing || currentStep > 0;
  const currentLabel = isActive && steps[currentStep]
    ? `Day ${steps[currentStep].dayIndex + 1}, Stop ${steps[currentStep].activityIndex + 1}`
    : null;

  return (
    <div className="flex items-center gap-1.5">
      <Button
        variant="outline"
        size="sm"
        onClick={handlePlayPause}
        className="gap-1.5 h-8 text-xs"
        title={playing ? "Pause simulation" : "Preview entire trip"}
      >
        {playing ? (
          <Pause className="h-3.5 w-3.5" />
        ) : (
          <Play className="h-3.5 w-3.5" />
        )}
        {playing ? "Pause" : "Preview"}
      </Button>
      {isActive && (
        <>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSkip}
            className="h-8 w-8 p-0"
            title="Skip to next"
            disabled={currentStep >= totalSteps - 1}
          >
            <SkipForward className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={stop}
            className="h-8 w-8 p-0"
            title="Stop"
          >
            <Square className="h-3.5 w-3.5" />
          </Button>
          <span className="text-xs text-muted-foreground tabular-nums hidden sm:inline">
            {currentLabel} ({currentStep + 1}/{totalSteps})
          </span>
          <span className="text-xs text-muted-foreground tabular-nums sm:hidden">
            {currentStep + 1}/{totalSteps}
          </span>
        </>
      )}
    </div>
  );
}
