import { USER_ROLES } from "@mbs/shared/roles";
import { z } from "zod";

import { apiClient } from "@/lib/api-client";

const adminBookingsSchema = z.object({
    currentUserId: z.string(),
    currentUserRole: z.enum(USER_ROLES),
    bookings: z
        .object({
            id: z.string(),
            title: z.string(),
            startTime: z.string(),
            endTime: z.string(),
            status: z.enum(["active", "cancelled"]),
            room: z.string(),
            bookedBy: z.string(),
            userId: z.string(),
            attendees: z.number(),
        })
        .array(),
    rooms: z.string().array(),
});

export type AdminBookings = z.infer<typeof adminBookingsSchema>;

export type AdminBookingFilters = {
    q: string;
    room: string;
    status: "upcoming" | "in-progress" | "completed" | "cancelled" | "all";
};

export const getAdminBookings = async (filters: AdminBookingFilters, signal?: AbortSignal) => {
    const payload = await apiClient.get("admin/bookings", { searchParams: filters, signal }).json();

    return adminBookingsSchema.parse(payload);
};
