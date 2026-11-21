import { bookingRoomSchema } from "@/features/bookings/schemas/booking-api.schema";
import { apiClient } from "@/lib/api-client";
import { nullIfNotFound } from "@/lib/api-error";

export async function getBookingRoom(roomId: string, signal?: AbortSignal) {
    const payload = await nullIfNotFound(apiClient.get(`booking/rooms/${roomId}`, { signal }).json());

    return payload === null ? null : bookingRoomSchema.parse(payload);
}
