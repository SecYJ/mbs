import { USER_ROLES } from "@mbs/shared/roles";
import { z } from "zod";

import { bookingRoomSchema, bookingUserSchema } from "@/features/bookings/schemas/booking-api.schema";
import { apiClient } from "@/lib/api-client";

const bookingCalendarDataSchema = z.object({
    currentUserId: z.string(),
    currentUserRole: z.enum(USER_ROLES),
    rooms: bookingRoomSchema.array(),
    users: bookingUserSchema.array(),
});

export type BookingCalendarData = z.infer<typeof bookingCalendarDataSchema>;

export const getBookingCalendarData = async (signal?: AbortSignal) => {
    const payload = await apiClient.get("booking/calendar-data", { signal }).json();

    return bookingCalendarDataSchema.parse(payload);
};
