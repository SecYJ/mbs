import { z } from "zod";

const PREFERENCES_STORAGE_KEY = "mts:client-store";
const PREFERENCES_STORAGE_VERSION = 0;

export type UserPreferences = {
    soundEnabled: boolean;
};

export const defaultUserPreferences: UserPreferences = {
    soundEnabled: true,
};

const storedPreferencesSchema = z
    .object({
        state: z
            .object({
                userPreferences: z
                    .object({
                        soundEnabled: z.boolean().catch(defaultUserPreferences.soundEnabled),
                    })
                    .catch(defaultUserPreferences),
            })
            .catch({ userPreferences: defaultUserPreferences }),
    })
    .catch({ state: { userPreferences: defaultUserPreferences } });

const parseJson = (value: string) => {
    try {
        return JSON.parse(value) as unknown;
    } catch {
        return null;
    }
};

export const parseStoredPreferences = (value: string | null) => {
    if (value === null) return defaultUserPreferences;

    return storedPreferencesSchema.parse(parseJson(value)).state.userPreferences;
};

export const serializeStoredPreferences = (preferences: UserPreferences) =>
    JSON.stringify({
        state: { userPreferences: preferences },
        version: PREFERENCES_STORAGE_VERSION,
    });

export const readStoredPreferences = () => {
    try {
        return parseStoredPreferences(localStorage.getItem(PREFERENCES_STORAGE_KEY));
    } catch {
        return defaultUserPreferences;
    }
};

export const writeStoredPreferences = (preferences: UserPreferences) => {
    try {
        localStorage.setItem(PREFERENCES_STORAGE_KEY, serializeStoredPreferences(preferences));
        return true;
    } catch {
        return false;
    }
};
