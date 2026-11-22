import { describe, expect, it, vi } from "vitest";
import { createActor } from "xstate";

import { preferencesMachine } from "@/stores/preferences.machine";

const startPreferencesActor = () => {
    const persistPreferences = vi.fn();
    const actor = createActor(preferencesMachine.provide({ actions: { persistPreferences } })).start();

    return { actor, persistPreferences };
};

describe("preferencesMachine", () => {
    it("renders the default preferences while hydrating", () => {
        const { actor } = startPreferencesActor();

        expect(actor.getSnapshot().matches("hydrating")).toBe(true);
        expect(actor.getSnapshot().context.soundEnabled).toBe(true);
    });

    it("applies stored preferences on hydrate without writing them back", () => {
        const { actor, persistPreferences } = startPreferencesActor();

        actor.send({ type: "HYDRATE", preferences: { soundEnabled: false } });

        expect(actor.getSnapshot().matches("ready")).toBe(true);
        expect(actor.getSnapshot().context.soundEnabled).toBe(false);
        expect(persistPreferences).not.toHaveBeenCalled();
    });

    it("toggles the sound preference and persists the new value", () => {
        const { actor, persistPreferences } = startPreferencesActor();

        actor.send({ type: "HYDRATE", preferences: { soundEnabled: true } });
        actor.send({ type: "TOGGLE_SOUND" });

        expect(actor.getSnapshot().context.soundEnabled).toBe(false);
        expect(persistPreferences).toHaveBeenCalledTimes(1);
        expect(persistPreferences.mock.calls[0]?.[0].context).toEqual({ soundEnabled: false });
    });

    it("ignores toggles until the stored preferences are loaded", () => {
        const { actor, persistPreferences } = startPreferencesActor();

        actor.send({ type: "TOGGLE_SOUND" });

        expect(actor.getSnapshot().matches("hydrating")).toBe(true);
        expect(actor.getSnapshot().context.soundEnabled).toBe(true);
        expect(persistPreferences).not.toHaveBeenCalled();
    });

    it("ignores a second hydrate once ready", () => {
        const { actor } = startPreferencesActor();

        actor.send({ type: "HYDRATE", preferences: { soundEnabled: false } });
        actor.send({ type: "TOGGLE_SOUND" });
        actor.send({ type: "HYDRATE", preferences: { soundEnabled: false } });

        expect(actor.getSnapshot().context.soundEnabled).toBe(true);
    });
});
