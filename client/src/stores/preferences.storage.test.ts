import { afterEach, describe, expect, it, vi } from "vitest";

import {
    defaultUserPreferences,
    parseStoredPreferences,
    readStoredPreferences,
    serializeStoredPreferences,
    writeStoredPreferences,
} from "@/stores/preferences.storage";

const legacyZustandValue = '{"state":{"userPreferences":{"soundEnabled":false}},"version":0}';

const createMemoryStorage = (entries: Record<string, string> = {}) => {
    const values = new Map(Object.entries(entries));

    return {
        getItem: (key: string) => values.get(key) ?? null,
        setItem: (key: string, value: string) => {
            values.set(key, value);
        },
    };
};

const createBlockedStorage = () => ({
    getItem: () => {
        throw new DOMException("Storage is disabled", "SecurityError");
    },
    setItem: () => {
        throw new DOMException("Storage is full", "QuotaExceededError");
    },
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("parseStoredPreferences", () => {
    it("reads the value written by the zustand persist middleware", () => {
        expect(parseStoredPreferences(legacyZustandValue)).toEqual({ soundEnabled: false });
    });

    it("writes the same envelope the zustand persist middleware wrote", () => {
        expect(serializeStoredPreferences({ soundEnabled: false })).toBe(legacyZustandValue);
    });

    it("round-trips serialized preferences", () => {
        expect(parseStoredPreferences(serializeStoredPreferences({ soundEnabled: false }))).toEqual({
            soundEnabled: false,
        });
    });

    it("falls back to defaults when nothing is stored", () => {
        expect(parseStoredPreferences(null)).toEqual(defaultUserPreferences);
    });

    it("falls back to defaults for corrupt JSON", () => {
        expect(parseStoredPreferences("{not json")).toEqual(defaultUserPreferences);
    });

    it("falls back to defaults for an unexpected shape", () => {
        expect(parseStoredPreferences('"soundEnabled"')).toEqual(defaultUserPreferences);
        expect(parseStoredPreferences('{"state":null}')).toEqual(defaultUserPreferences);
        expect(parseStoredPreferences('{"state":{"userPreferences":[]}}')).toEqual(defaultUserPreferences);
    });

    it("falls back per field when a stored field is invalid", () => {
        expect(parseStoredPreferences('{"state":{"userPreferences":{"soundEnabled":"no"}},"version":0}')).toEqual(
            defaultUserPreferences,
        );
        expect(parseStoredPreferences('{"state":{"userPreferences":{}},"version":0}')).toEqual(defaultUserPreferences);
    });
});

describe("stored preferences", () => {
    it("reads and writes preferences under the legacy key", () => {
        const storage = createMemoryStorage();
        vi.stubGlobal("localStorage", storage);

        expect(writeStoredPreferences({ soundEnabled: false })).toBe(true);
        expect(storage.getItem("mts:client-store")).toBe(legacyZustandValue);
        expect(readStoredPreferences()).toEqual({ soundEnabled: false });
    });

    it("falls back to defaults when storage cannot be read", () => {
        vi.stubGlobal("localStorage", createBlockedStorage());

        expect(readStoredPreferences()).toEqual(defaultUserPreferences);
    });

    it("does not throw when storage cannot be written", () => {
        vi.stubGlobal("localStorage", createBlockedStorage());

        expect(writeStoredPreferences({ soundEnabled: false })).toBe(false);
    });
});
