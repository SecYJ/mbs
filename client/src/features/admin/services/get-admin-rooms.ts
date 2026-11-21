import { z } from "zod";

import { adminRoomDetailsSchema } from "@/features/admin/schema/admin-room-api.schema";
import type { RoomsSearch } from "@/features/admin/schema/rooms-search.schema";
import { apiClient } from "@/lib/api-client";

const adminRoomsSchema = adminRoomDetailsSchema.array();

export type AdminRooms = z.infer<typeof adminRoomsSchema>;

export const getAdminRooms = async ({ q, status, sort }: RoomsSearch, signal?: AbortSignal) => {
    const searchParams = {
        ...(q ? { q } : {}),
        ...(status ? { status } : {}),
        ...(sort ? { sort } : {}),
    };

    const payload = await apiClient.get("admin/rooms", { searchParams, signal }).json();

    return adminRoomsSchema.parse(payload);
};
