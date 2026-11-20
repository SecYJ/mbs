import { assign, setup } from "xstate";

import { defaultUserPreferences, writeStoredPreferences, type UserPreferences } from "@/stores/preferences.storage";

type PreferencesMachineEvent = { type: "HYDRATE"; preferences: UserPreferences } | { type: "TOGGLE_SOUND" };

export const preferencesMachine = setup({
    types: {
        context: {} as UserPreferences,
        events: {} as PreferencesMachineEvent,
    },
    actions: {
        persistPreferences: ({ context }) => {
            writeStoredPreferences(context);
        },
    },
}).createMachine({
    id: "preferences",
    context: { ...defaultUserPreferences },
    initial: "hydrating",
    states: {
        hydrating: {
            on: {
                HYDRATE: {
                    target: "ready",
                    actions: assign(({ event }) => ({ soundEnabled: event.preferences.soundEnabled })),
                },
            },
        },
        ready: {
            on: {
                TOGGLE_SOUND: {
                    actions: [assign({ soundEnabled: ({ context }) => !context.soundEnabled }), "persistPreferences"],
                },
            },
        },
    },
});
