import { apiClient } from "@/lib/api-client";

type CancelBookingInput = {
    bookingId: string;
    cancelReason?: string;
};

export async function cancelBooking({ bookingId, ...input }: CancelBookingInput) {
    await apiClient.post(`booking/${bookingId}/cancel`, { json: input });
}
