import { z } from "zod";

import { bookingRoomSchema } from "@/features/bookings/schemas/booking-api.schema";
import { type RoomFilters, toRoomFilterSearchParams } from "@/features/bookings/utils/room-filter-search-params";
import { apiClient } from "@/lib/api-client";

const bookingRoomsSchema = z.object({
    rooms: bookingRoomSchema.array(),
});

export type BookingCalendarRooms = z.infer<typeof bookingRoomsSchema>;

export const getBookingRooms = async (filters: RoomFilters, signal?: AbortSignal) => {
    const payload = await apiClient
        .get("booking/rooms", { searchParams: toRoomFilterSearchParams(filters), signal })
        .json();

    return bookingRoomsSchema.parse(payload);
};
