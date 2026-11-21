import { apiClient } from "@/lib/api-client";

type RsvpBookingInviteInput = {
    bookingId: string;
    status: "accepted" | "declined";
};

export async function rsvpBookingInvite({ bookingId, status }: RsvpBookingInviteInput) {
    await apiClient.patch(`booking/${bookingId}/rsvp`, { json: { status } });
}
