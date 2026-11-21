import { queryOptions } from "@tanstack/react-query";

import { getMyBookings, type MyBookingsFilters } from "@/features/my-bookings/services/get-my-bookings";
import { getMyBookingsStats } from "@/features/my-bookings/services/get-my-bookings-stats";

export const myBookingsQueries = {
    all: () => ["bookings", "my-bookings"],
    lists: () => [...myBookingsQueries.all(), "list"],
    list: (filters: MyBookingsFilters = {}) => {
        return queryOptions({
            queryKey: [...myBookingsQueries.lists(), filters],
            queryFn: ({ signal }) => getMyBookings(filters, signal),
        });
    },
    stats: () => {
        return queryOptions({
            queryKey: [...myBookingsQueries.all(), "stats"],
            queryFn: ({ signal }) => getMyBookingsStats(signal),
        });
    },
};
