import { apiClient } from "@/lib/api-client";

type CancelAdminBookingInput = {
    bookingId: string;
    cancelReason?: string;
};

export const cancelAdminBooking = async ({ bookingId, ...input }: CancelAdminBookingInput) => {
    await apiClient.post(`admin/bookings/${bookingId}/cancel`, { json: input });
};
