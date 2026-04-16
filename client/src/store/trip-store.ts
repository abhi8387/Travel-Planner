import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  TripStore,
  TripInput,
  Itinerary,
  Activity,
} from "@/types";

const initialState = {
  tripInput: null as TripInput | null,
  itinerary: null as Itinerary | null,
  isLoading: false,
  error: null as string | null,
  activeDayIndex: 0,
  localTripId: null as string | null,
};

export const useTripStore = create<TripStore>()(
  persist(
    (set) => ({
      ...initialState,

      setTripInput: (input: TripInput) => set({ tripInput: input }),

      setItinerary: (itinerary: Itinerary) =>
        set({ itinerary, isLoading: false, error: null }),

      setLoading: (isLoading: boolean) => set({ isLoading }),

      setError: (error: string | null) =>
        set({ error, isLoading: false }),

      setActiveDayIndex: (activeDayIndex: number) =>
        set({ activeDayIndex }),

      swapToIndoorAlternate: (dayIndex: number, activityIndex: number) =>
        set((state) => {
          if (!state.itinerary) return state;

          const days = [...state.itinerary.days];
          const day = { ...days[dayIndex] };
          const activities = [...day.activities];
          const activity = activities[activityIndex];

          if (!activity.backupIndoorActivity) return state;

          // Swap: current activity becomes the backup, backup becomes current
          const backup: Activity = {
            ...activity.backupIndoorActivity,
            backupIndoorActivity: {
              ...activity,
              backupIndoorActivity: null,
            },
          };

          activities[activityIndex] = backup;
          day.activities = activities;
          days[dayIndex] = day;

          return {
            itinerary: { ...state.itinerary, days },
          };
        }),

      replaceActivity: (dayIndex: number, activityIndex: number, newActivity: Activity) =>
        set((state) => {
          if (!state.itinerary) return state;

          const days = [...state.itinerary.days];
          const day = { ...days[dayIndex] };
          const activities = [...day.activities];
          activities[activityIndex] = newActivity;
          day.activities = activities;
          days[dayIndex] = day;

          return { itinerary: { ...state.itinerary, days } };
        }),

      deleteActivity: (dayIndex: number, activityIndex: number) =>
        set((state) => {
          if (!state.itinerary) return state;

          const days = [...state.itinerary.days];
          const day = { ...days[dayIndex] };
          const activities = [...day.activities];

          // Don't allow deleting the last activity in a day
          if (activities.length <= 1) return state;

          activities.splice(activityIndex, 1);

          // Fix travelTimeToNext: clear it on the new last activity
          if (activities.length > 0) {
            const last = activities[activities.length - 1];
            activities[activities.length - 1] = { ...last, travelTimeToNext: null };
          }

          day.activities = activities;
          days[dayIndex] = day;

          return { itinerary: { ...state.itinerary, days } };
        }),

      addActivity: (dayIndex: number, newActivity: Activity) =>
        set((state) => {
          if (!state.itinerary) return state;

          const days = [...state.itinerary.days];
          const day = { ...days[dayIndex] };
          const activities = [...day.activities];

          // Clear travelTimeToNext on the current last activity before appending
          if (activities.length > 0) {
            const last = activities[activities.length - 1];
            activities[activities.length - 1] = {
              ...last,
              travelTimeToNext: last.travelTimeToNext ?? "~15 min",
            };
          }

          activities.push({ ...newActivity, travelTimeToNext: null });
          day.activities = activities;
          days[dayIndex] = day;

          return { itinerary: { ...state.itinerary, days } };
        }),

      reset: () => set(initialState),
    }),
    {
      name: "smart-travel-planner-store",
      partialize: (state) => ({
        tripInput: state.tripInput,
        itinerary: state.itinerary,
        activeDayIndex: state.activeDayIndex,
        localTripId: state.localTripId,
      }),
    }
  )
);
