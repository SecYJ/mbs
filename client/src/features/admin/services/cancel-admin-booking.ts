import { apiClient } from "@/lib/api-client";

type CancelAdminBookingInput = {
    bookingId: string;
    cancelReason?: string;
};

export async function cancelAdminBooking({ bookingId, ...input }: CancelAdminBookingInput) {
    await apiClient.post(`admin/bookings/${bookingId}/cancel`, { json: input });
}
