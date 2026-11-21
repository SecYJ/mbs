import { adminRoomMutationResponseSchema } from "@/features/admin/schema/admin-room-api.schema";
import { apiClient } from "@/lib/api-client";

export async function deleteRoom(roomId: string) {
    const payload = await apiClient.delete(`admin/rooms/${roomId}`).json();

    return adminRoomMutationResponseSchema.parse(payload);
}
