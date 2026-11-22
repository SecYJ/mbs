import { adminRoomMutationResponseSchema } from "@/features/admin/schema/admin-room-api.schema";
import { apiClient } from "@/lib/api-client";

export type RoomWriteInput = {
    name: string;
    location: string;
    capacity: number;
    maxBookingDurationHours: number;
    available: boolean;
};

export const createRoom = async (input: RoomWriteInput) => {
    const payload = await apiClient.post("admin/rooms", { json: input }).json();

    return adminRoomMutationResponseSchema.parse(payload);
};
