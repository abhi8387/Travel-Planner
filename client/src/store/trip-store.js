import { create } from "zustand";
import { persist } from "zustand/middleware";

const initialState = {
  tripInput: null,
  itinerary: null,
  isLoading: false,
  error: null,
  activeDayIndex: 0,
  localTripId: null,
};

export const useTripStore = create(
  persist(
    (set) => ({
      ...initialState,

      setTripInput: (input) => set({ tripInput: input }),

      setItinerary: (itinerary) =>
        set({ itinerary, isLoading: false, error: null }),

      setLoading: (isLoading) => set({ isLoading }),

      setError: (error) =>
        set({ error, isLoading: false }),

      setActiveDayIndex: (activeDayIndex) =>
        set({ activeDayIndex }),

      swapToIndoorAlternate: (dayIndex, activityIndex) =>
        set((state) => {
          if (!state.itinerary) return state;

          const days = [...state.itinerary.days];
          const day = { ...days[dayIndex] };
          const activities = [...day.activities];
          const activity = activities[activityIndex];

          if (!activity.backupIndoorActivity) return state;

          // Swap: current activity becomes the backup, backup becomes current
          const backup = {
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

      replaceActivity: (dayIndex, activityIndex, newActivity) =>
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

      deleteActivity: (dayIndex, activityIndex) =>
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

      addActivity: (dayIndex, newActivity) =>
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
