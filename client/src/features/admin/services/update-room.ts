import { adminRoomMutationResponseSchema } from "@/features/admin/schema/admin-room-api.schema";
import type { RoomWriteInput } from "@/features/admin/services/create-room";
import { apiClient } from "@/lib/api-client";

type UpdateRoomInput = RoomWriteInput & {
    roomId: string;
};

export const updateRoom = async ({ roomId, ...input }: UpdateRoomInput) => {
    const payload = await apiClient.patch(`admin/rooms/${roomId}`, { json: input }).json();

    return adminRoomMutationResponseSchema.parse(payload);
};
