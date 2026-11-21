import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import { BookingCalendarPage } from "@/features/bookings/pages/BookingCalendarPage";
import {
    bookingCalendarSearchDefaults,
    bookingCalendarSearchSchema,
} from "@/features/bookings/schemas/booking-calendar-search.schema";
import { bookingCalendarQueries } from "@/features/bookings/services/bookings.queries";
import { getBookingCalendarSearchRange } from "@/features/bookings/utils/date-formatter";

export const Route = createFileRoute("/_bookings/bookings")({
    validateSearch: bookingCalendarSearchSchema,
    search: {
        middlewares: [
            stripSearchParams({
                view: bookingCalendarSearchDefaults.view,
                capacity: bookingCalendarSearchDefaults.capacity,
                equipment: [],
                location: [],
            }),
        ],
    },
    loaderDeps: (deps) => deps.search,
    loader: ({ context: { queryClient }, deps: { view, capacity, equipment, location } }) => {
        const filters = { capacity, equipment, location };

        queryClient.query({ ...bookingCalendarQueries.data(), staleTime: "static" });
        queryClient.query({ ...bookingCalendarQueries.roomCatalog(), staleTime: "static" });
        queryClient.query({ ...bookingCalendarQueries.rooms(filters), staleTime: "static" });
        queryClient.query({
            ...bookingCalendarQueries.events({ ...getBookingCalendarSearchRange({ view }), filters }),
            staleTime: "static",
        });
        queryClient.query({ ...bookingCalendarQueries.summary(), staleTime: "static" });
    },
    head: () => {
        return {
            meta: [{ title: "Bookings | Meridian" }],
        };
    },
    component: BookingCalendarPage,
});
