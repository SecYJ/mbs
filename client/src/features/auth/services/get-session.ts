import { USER_ROLES } from "@mbs/shared/roles";
import { status } from "http-status";
import { z } from "zod";

import { apiClient } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";

const sessionSchema = z
    .object({
        session: z.object({
            id: z.string(),
            expiresAt: z.iso.datetime({ offset: true }).transform((value) => new Date(value)),
        }),
        user: z.object({
            id: z.string(),
            name: z.string(),
            email: z.email(),
            emailVerified: z.boolean(),
            image: z.string().nullable(),
            role: z.enum(USER_ROLES),
        }),
    })
    .nullable();

export const getSession = async (signal?: AbortSignal) => {
    try {
        const payload = await apiClient.get("auth/get-session", { signal }).json();

        return sessionSchema.parse(payload);
    } catch (error) {
        // Only "no session" means signed out. Network, 5xx, and parse failures must surface
        // as errors instead of silently logging the user out.
        if (error instanceof ApiError && error.statusCode === status.UNAUTHORIZED) {
            return null;
        }

        throw error;
    }
};
