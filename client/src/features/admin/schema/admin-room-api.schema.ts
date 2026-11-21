import { z } from "zod";

const adminRoomSchema = z.object({
    roomId: z.string(),
    name: z.string(),
    location: z.string(),
    available: z.boolean(),
    capacity: z.number(),
    maxBookingDurationHours: z.number(),
    createdAt: z.string().nullable(),
    updatedAt: z.string().nullable(),
});

export const adminRoomDetailsSchema = adminRoomSchema.extend({
    equipment: z
        .object({
            id: z.string(),
            name: z.string(),
            brand: z.string(),
            model: z.string(),
            quantity: z.number(),
        })
        .array(),
});

export const adminRoomMutationResponseSchema = z.object({
    room: adminRoomSchema,
});
