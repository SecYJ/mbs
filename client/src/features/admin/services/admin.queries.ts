import { queryOptions } from "@tanstack/react-query";

import type { RoomsSearch } from "@/features/admin/schema/rooms-search.schema";
import type { UsersSearch } from "@/features/admin/schema/users-search.schema";
import { getAdminBookingStats } from "@/features/admin/services/get-admin-booking-stats";
import { type AdminBookingFilters, getAdminBookings } from "@/features/admin/services/get-admin-bookings";
import { getAdminRoom } from "@/features/admin/services/get-admin-room";
import { getAdminRooms } from "@/features/admin/services/get-admin-rooms";
import { getAdminUsers } from "@/features/admin/services/get-admin-users";

const adminRoomQueries = {
    all: () => ["admin", "rooms"],
    lists: () => [...adminRoomQueries.all(), "list"],
    list: (filters?: RoomsSearch) => {
        return queryOptions({
            queryKey: [...adminRoomQueries.lists(), filters],
            queryFn: ({ signal }) => getAdminRooms(filters ?? {}, signal),
        });
    },
    details: () => [...adminRoomQueries.all(), "detail"],
    detail: (roomId: string) => {
        return queryOptions({
            queryKey: [...adminRoomQueries.details(), roomId],
            queryFn: ({ signal }) => getAdminRoom(roomId, signal),
        });
    },
};

const adminUserQueries = {
    all: () => ["admin", "users"],
    lists: () => [...adminUserQueries.all(), "list"],
    list: (filters: UsersSearch) => {
        return queryOptions({
            queryKey: [...adminUserQueries.lists(), filters],
            queryFn: ({ signal }) => getAdminUsers(filters, signal),
        });
    },
};

const adminBookingQueries = {
    all: () => ["admin", "bookings"],
    lists: () => [...adminBookingQueries.all(), "list"],
    list: (filters: AdminBookingFilters) => {
        return queryOptions({
            queryKey: [...adminBookingQueries.lists(), filters],
            queryFn: ({ signal }) => getAdminBookings(filters, signal),
        });
    },
    stats: () => {
        return queryOptions({
            queryKey: [...adminBookingQueries.all(), "stats"],
            queryFn: ({ signal }) => getAdminBookingStats(signal),
        });
    },
};

export const adminQueries = {
    rooms: adminRoomQueries,
    users: adminUserQueries,
    bookings: adminBookingQueries,
};
