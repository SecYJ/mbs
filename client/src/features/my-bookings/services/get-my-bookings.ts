import { z } from "zod";

import { attendanceStatusSchema } from "@/features/bookings/schemas/booking-api.schema";
import type { MyBookingGroupType } from "@/features/my-bookings/my-bookings.constants";
import { apiClient } from "@/lib/api-client";

const myBookingUserSchema = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
    status: attendanceStatusSchema.optional(),
});

const myBookingsSchema = z.object({
    currentUserId: z.string(),
    history: z
        .object({
            id: z.string(),
            roomId: z.string(),
            title: z.string(),
            description: z.string(),
            start: z.string(),
            end: z.string(),
            status: z.enum(["upcoming", "in-progress", "completed", "cancelled"]),
            cancelledAt: z.string().nullable(),
            cancelReason: z.string(),
            room: z.object({
                name: z.string(),
                location: z.string(),
            }),
            organizer: myBookingUserSchema,
            cancelledBy: myBookingUserSchema.nullable(),
            attendees: myBookingUserSchema.array(),
            currentUserAttendance: z.object({ status: attendanceStatusSchema }).nullable(),
        })
        .array(),
});

export type MyBookings = z.infer<typeof myBookingsSchema>;

export type MyBookingsFilters = {
    group?: MyBookingGroupType;
    q?: string;
};

export const getMyBookings = async ({ group, q }: MyBookingsFilters, signal?: AbortSignal) => {
    const searchParams = {
        ...(group ? { group } : {}),
        ...(q ? { q } : {}),
    };

    const payload = await apiClient.get("mybooking", { searchParams, signal }).json();

    return myBookingsSchema.parse(payload);
};
