import { queryOptions } from "@tanstack/react-query";

import { getAdminBookingStatsFn, getAdminBookingsFn } from "@/features/admin/services/bookings/fns";

type AdminBookingStatus = "upcoming" | "in-progress" | "completed" | "cancelled";

export type AdminBookingFilters = {
    q: string;
    room: string;
    status: AdminBookingStatus | "all";
};

export type AdminBookingsQueryData = Awaited<ReturnType<typeof getAdminBookingsFn>>;

export const adminBookingQueries = {
    all: () => ["admin", "bookings"],
    lists: () => [...adminBookingQueries.all(), "list"],
    list: (filters: AdminBookingFilters) => {
        return queryOptions({
            queryKey: [...adminBookingQueries.lists(), filters],
            queryFn: () => getAdminBookingsFn({ data: filters }),
        });
    },
    stats: () => {
        return queryOptions({
            queryKey: [...adminBookingQueries.all(), "stats"],
            queryFn: getAdminBookingStatsFn,
        });
    },
};
