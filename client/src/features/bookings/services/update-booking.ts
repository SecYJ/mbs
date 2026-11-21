import { bookingIdResponseSchema } from "@/features/bookings/schemas/booking-api.schema";
import type { BookingWriteInput } from "@/features/bookings/services/create-booking";
import { apiClient } from "@/lib/api-client";

type UpdateBookingInput = BookingWriteInput & {
    bookingId: string;
};

export const updateBooking = async ({ bookingId, ...input }: UpdateBookingInput) => {
    const payload = await apiClient.patch(`booking/${bookingId}`, { json: input }).json();

    return bookingIdResponseSchema.parse(payload);
};
