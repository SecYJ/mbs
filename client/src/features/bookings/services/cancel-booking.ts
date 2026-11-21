import { apiClient } from "@/lib/api-client";

type CancelBookingInput = {
    bookingId: string;
    cancelReason?: string;
};

export const cancelBooking = async ({ bookingId, ...input }: CancelBookingInput) => {
    await apiClient.post(`booking/${bookingId}/cancel`, { json: input });
};
