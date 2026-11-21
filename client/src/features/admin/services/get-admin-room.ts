import type { z } from "zod";

import { adminRoomDetailsSchema } from "@/features/admin/schema/admin-room-api.schema";
import { apiClient } from "@/lib/api-client";
import { nullIfNotFound } from "@/lib/api-error";

export type AdminRoomDetails = z.infer<typeof adminRoomDetailsSchema>;

export const getAdminRoom = async (roomId: string, signal?: AbortSignal) => {
    const payload = await nullIfNotFound(apiClient.get(`admin/rooms/${roomId}`, { signal }).json());

    return payload === null ? null : adminRoomDetailsSchema.parse(payload);
};
