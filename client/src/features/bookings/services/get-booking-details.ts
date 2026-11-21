import { z } from "zod";

import { attendanceStatusSchema, bookingUserSchema } from "@/features/bookings/schemas/booking-api.schema";
import { apiClient } from "@/lib/api-client";

const bookingDetailsSchema = z.object({
    booking: z.object({
        id: z.string(),
        title: z.string(),
        description: z.string(),
        start: z.string(),
        end: z.string(),
        status: z.enum(["active", "cancelled"]),
        cancelledAt: z.string().nullable(),
        cancelReason: z.string(),
        createdAt: z.string().nullable(),
        updatedAt: z.string().nullable(),
    }),
    room: z.object({
        id: z.string(),
        name: z.string(),
        location: z.string(),
        capacity: z.number(),
        maxBookingDurationHours: z.number(),
        available: z.boolean(),
    }),
    equipment: z.object({ name: z.string(), brand: z.string(), model: z.string() }).array(),
    organizer: bookingUserSchema,
    cancelledBy: bookingUserSchema.nullable(),
    attendees: bookingUserSchema.extend({ status: attendanceStatusSchema }).array(),
    currentUserAttendance: z.object({ status: attendanceStatusSchema }).nullable(),
    isOrganizer: z.boolean(),
    canRespond: z.boolean(),
});

export const getBookingDetails = async (bookingId: string, signal?: AbortSignal) => {
    const payload = await apiClient.get(`booking/${bookingId}`, { signal }).json();

    return bookingDetailsSchema.parse(payload);
};
