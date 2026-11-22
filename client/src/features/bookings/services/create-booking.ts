import { bookingIdResponseSchema } from "@/features/bookings/schemas/booking-api.schema";
import { apiClient } from "@/lib/api-client";

export type BookingWriteInput = {
    title: string;
    roomId: string;
    startTime: string;
    endTime: string;
    description?: string;
    attendeeIds: string[];
};

export const createBooking = async (input: BookingWriteInput) => {
    const payload = await apiClient.post("booking", { json: input }).json();

    return bookingIdResponseSchema.parse(payload);
};
