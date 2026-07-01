"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Activity, GeneratedItinerary, Trip } from "./types";
import type { PlannerInput } from "./planner";
import { uid } from "./utils";

interface NewTripMeta {
  travelStyle: Trip["travelStyle"];
  pace: Trip["pace"];
  interests: string[];
  dietary: string[];
  travelers: number;
  budget: number;
  prompt?: string;
  ownerName?: string;
}

interface TripState {
  trips: Trip[];
  hydrated: boolean;
  setHydrated: () => void;
  addTripFromItinerary: (itinerary: GeneratedItinerary, input: PlannerInput, meta: Partial<NewTripMeta>) => string;
  updateTrip: (id: string, patch: Partial<Trip>) => void;
  deleteTrip: (id: string) => void;
  getTrip: (id: string) => Trip | undefined;
  reorderActivity: (tripId: string, dayId: string, from: number, to: number) => void;
  addActivity: (tripId: string, dayId: string, activity: Omit<Activity, "id">) => void;
  updateActivity: (tripId: string, dayId: string, activityId: string, patch: Partial<Activity>) => void;
  removeActivity: (tripId: string, dayId: string, activityId: string) => void;
  togglePacked: (tripId: string, itemId: string) => void;
}

function touch(trip: Trip): Trip {
  return { ...trip, updatedAt: Date.now() };
}

export const useTripStore = create<TripState>()(
  persist(
    (set, get) => ({
      trips: [],
      hydrated: false,
      setHydrated: () => set({ hydrated: true }),

      addTripFromItinerary: (itinerary, input, meta) => {
        const id = uid("trip");
        const now = Date.now();
        const trip: Trip = {
          id,
          title: itinerary.title,
          destination: itinerary.destination,
          destinationCoords: itinerary.destinationCoords,
          startDate: input.startDate,
          endDate: input.endDate,
          travelers: meta.travelers ?? input.travelers,
          budget: meta.budget ?? input.budget,
          currency: itinerary.currency,
          travelStyle: (meta.travelStyle ?? (input.travelStyle as Trip["travelStyle"])) || "balanced",
          pace: meta.pace ?? input.pace,
          interests: meta.interests ?? input.interests,
          dietary: meta.dietary ?? input.dietary,
          prompt: meta.prompt,
          days: itinerary.daysList.map((d) => ({
            id: uid("day"),
            date: d.date,
            title: d.title,
            summary: d.summary,
            weather: d.weather,
            activities: d.activities.map((a) => ({ ...a, id: uid("act") })),
          })),
          participants: [
            { id: uid("p"), name: meta.ownerName || "You", role: "owner" },
          ],
          packingList: itinerary.packingList.map((p) => ({ ...p, id: uid("pk"), packed: false })),
          createdAt: now,
          updatedAt: now,
        };
        set({ trips: [trip, ...get().trips] });
        return id;
      },

      updateTrip: (id, patch) =>
        set({ trips: get().trips.map((t) => (t.id === id ? touch({ ...t, ...patch }) : t)) }),

      deleteTrip: (id) => set({ trips: get().trips.filter((t) => t.id !== id) }),

      getTrip: (id) => get().trips.find((t) => t.id === id),

      reorderActivity: (tripId, dayId, from, to) =>
        set({
          trips: get().trips.map((t) => {
            if (t.id !== tripId) return t;
            return touch({
              ...t,
              days: t.days.map((d) => {
                if (d.id !== dayId) return d;
                const acts = [...d.activities];
                if (from < 0 || from >= acts.length || to < 0 || to >= acts.length) return d;
                const [moved] = acts.splice(from, 1);
                acts.splice(to, 0, moved);
                return { ...d, activities: acts };
              }),
            });
          }),
        }),

      addActivity: (tripId, dayId, activity) =>
        set({
          trips: get().trips.map((t) => {
            if (t.id !== tripId) return t;
            return touch({
              ...t,
              days: t.days.map((d) =>
                d.id === dayId ? { ...d, activities: [...d.activities, { ...activity, id: uid("act") }] } : d
              ),
            });
          }),
        }),

      updateActivity: (tripId, dayId, activityId, patch) =>
        set({
          trips: get().trips.map((t) => {
            if (t.id !== tripId) return t;
            return touch({
              ...t,
              days: t.days.map((d) =>
                d.id === dayId
                  ? {
                      ...d,
                      activities: d.activities.map((a) => (a.id === activityId ? { ...a, ...patch } : a)),
                    }
                  : d
              ),
            });
          }),
        }),

      removeActivity: (tripId, dayId, activityId) =>
        set({
          trips: get().trips.map((t) => {
            if (t.id !== tripId) return t;
            return touch({
              ...t,
              days: t.days.map((d) =>
                d.id === dayId ? { ...d, activities: d.activities.filter((a) => a.id !== activityId) } : d
              ),
            });
          }),
        }),

      togglePacked: (tripId, itemId) =>
        set({
          trips: get().trips.map((t) => {
            if (t.id !== tripId) return t;
            return touch({
              ...t,
              packingList: t.packingList.map((p) => (p.id === itemId ? { ...p, packed: !p.packed } : p)),
            });
          }),
        }),
    }),
    {
      name: "tripforge-store",
      onRehydrateStorage: () => (state) => state?.setHydrated(),
    }
  )
);
