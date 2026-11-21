import { z } from "zod";

export const bookingRoomSchema = z.object({
    id: z.string(),
    title: z.string(),
    location: z.string(),
    capacity: z.number(),
    maxBookingDurationHours: z.number(),
    available: z.boolean(),
    equipment: z.string().array(),
});

export type BookingRoom = z.infer<typeof bookingRoomSchema>;

export const bookingUserSchema = z.object({
    id: z.string(),
    name: z.string(),
    email: z.string(),
});

export const attendanceStatusSchema = z.enum(["pending", "accepted", "declined"]);

export const bookingIdResponseSchema = z.object({
    id: z.string(),
});
