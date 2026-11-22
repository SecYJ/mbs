import { z } from "zod";

import { type RoomFilters, toRoomFilterSearchParams } from "@/features/bookings/utils/room-filter-search-params";
import { apiClient } from "@/lib/api-client";

const bookingEventsSchema = z
    .object({
        id: z.string(),
        resourceId: z.string(),
        title: z.string(),
        start: z.string(),
        end: z.string(),
        extendedProps: z.object({
            resourceId: z.string(),
            organizer: z.string(),
            attendees: z.string().array(),
            attendeeIds: z.string().array(),
            description: z.string(),
            canManage: z.boolean(),
        }),
    })
    .array();

export type BookingCalendarEvents = z.infer<typeof bookingEventsSchema>;
export type BookingCalendarEvent = BookingCalendarEvents[number];

type GetBookingEventsInput = Partial<RoomFilters> & {
    rangeStart: string;
    rangeEnd: string;
    roomId?: string;
};

export const getBookingEvents = async (
    { rangeStart, rangeEnd, roomId, capacity = 0, equipment = [], location = [] }: GetBookingEventsInput,
    signal?: AbortSignal,
) => {
    const searchParams = toRoomFilterSearchParams({ capacity, equipment, location });
    searchParams.set("rangeStart", rangeStart);
    searchParams.set("rangeEnd", rangeEnd);
    if (roomId) {
        searchParams.set("roomId", roomId);
    }

    const payload = await apiClient.get("booking/events", { searchParams, signal }).json();

    return bookingEventsSchema.parse(payload);
};
