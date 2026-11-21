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

export async function createBooking(input: BookingWriteInput) {
    const payload = await apiClient.post("booking", { json: input }).json();

    return bookingIdResponseSchema.parse(payload);
}
