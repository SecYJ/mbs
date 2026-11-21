import { queryOptions } from "@tanstack/react-query";

import { getBookingCalendarData } from "@/features/bookings/services/get-booking-calendar-data";
import { getBookingDetails } from "@/features/bookings/services/get-booking-details";
import { getBookingEvents } from "@/features/bookings/services/get-booking-events";
import { getBookingRoom } from "@/features/bookings/services/get-booking-room";
import { getBookingRoomCatalog } from "@/features/bookings/services/get-booking-room-catalog";
import { getBookingRooms } from "@/features/bookings/services/get-booking-rooms";
import { getBookingSummary } from "@/features/bookings/services/get-booking-summary";
import { getRoomBookingDayRange, parseRoomBookingDateKey } from "@/features/bookings/utils/date-formatter";
import type { RoomFilters } from "@/features/bookings/utils/room-filter-search-params";

export type BookingCalendarEventsScope = {
    rangeStart: string;
    rangeEnd: string;
    roomId?: string;
    filters?: RoomFilters;
};

// Sorted copies keep the query key stable regardless of the order the user
// toggled the filter options in.
const normalizeRoomFilters = ({ capacity, equipment, location }: RoomFilters) => ({
    capacity,
    equipment: equipment.toSorted(),
    location: location.toSorted(),
});

const normalizeBookingCalendarEventsScope = ({
    rangeStart,
    rangeEnd,
    roomId,
    filters,
}: BookingCalendarEventsScope) => ({
    rangeStart,
    rangeEnd,
    ...(roomId ? { roomId } : filters ? normalizeRoomFilters(filters) : {}),
});

export const bookingCalendarQueries = {
    all: () => ["bookings", "calendar"],
    data: () => {
        return queryOptions({
            queryKey: bookingCalendarQueries.all(),
            queryFn: ({ signal }) => getBookingCalendarData(signal),
        });
    },
    eventsKey: () => {
        return [...bookingCalendarQueries.all(), "events"];
    },
    events: (scope: BookingCalendarEventsScope) => {
        const data = normalizeBookingCalendarEventsScope(scope);

        return queryOptions({
            queryKey: [...bookingCalendarQueries.eventsKey(), data],
            queryFn: ({ signal }) => getBookingEvents(data, signal),
        });
    },
    rooms: (filters: RoomFilters) => {
        const data = normalizeRoomFilters(filters);

        return queryOptions({
            queryKey: [...bookingCalendarQueries.all(), "rooms", data],
            queryFn: ({ signal }) => getBookingRooms(data, signal),
        });
    },
    room: (roomId: string) => {
        return queryOptions({
            queryKey: [...bookingCalendarQueries.all(), "room", roomId],
            queryFn: ({ signal }) => getBookingRoom(roomId, signal),
        });
    },
    // Single entry point for the room day page: callers pass the raw `date`
    // search param and never touch the parse/range helpers themselves.
    roomDayEvents: ({ roomId, date }: { roomId: string; date: string | undefined }) =>
        bookingCalendarQueries.events({
            ...getRoomBookingDayRange(parseRoomBookingDateKey(date)),
            roomId,
        }),
    roomCatalog: () => {
        return queryOptions({
            queryKey: [...bookingCalendarQueries.all(), "room-catalog"],
            queryFn: ({ signal }) => getBookingRoomCatalog(signal),
        });
    },
    summary: () => {
        return queryOptions({
            queryKey: [...bookingCalendarQueries.all(), "summary"],
            queryFn: ({ signal }) => getBookingSummary(signal),
            refetchInterval: 60_000,
        });
    },
    details: () => ["bookings", "details"],
    detail: (bookingId: string) => {
        return queryOptions({
            queryKey: [...bookingCalendarQueries.details(), bookingId],
            queryFn: ({ signal }) => getBookingDetails(bookingId, signal),
        });
    },
};
