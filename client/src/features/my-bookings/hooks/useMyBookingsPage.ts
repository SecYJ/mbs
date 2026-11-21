import { useMutation } from "@tanstack/react-query";
import { useFormContext, useWatch } from "react-hook-form";

import { cancelBooking } from "@/features/bookings/services/cancel-booking";
import { rsvpBookingInvite } from "@/features/bookings/services/rsvp-booking-invite";
import { invalidateBookingAttendanceQueries, invalidateBookingQueries } from "@/features/bookings/utils/invalidation";
import type { BookingCancellationFormValues } from "@/features/my-bookings/components/MyBookingsFormProvider";

export const useMyBookingsPage = () => {
    const cancellationForm = useFormContext<BookingCancellationFormValues>();

    const activeCancellationBookingId = useWatch({
        control: cancellationForm.control,
        name: "bookingId",
    });

    const cancelMutation = useMutation({
        mutationFn: cancelBooking,
        onSuccess: (_data, variables, _onMutateResult, context) => {
            return invalidateBookingQueries(context.client, variables.bookingId);
        },
    });

    const rsvpMutation = useMutation({
        mutationFn: rsvpBookingInvite,
        onSuccess: (_data, variables, _onMutateResult, context) => {
            return invalidateBookingAttendanceQueries(context.client, variables.bookingId);
        },
    });

    const clearCancellation = (bookingId: string) => {
        if (cancellationForm.getValues("bookingId") !== bookingId) return;

        cancellationForm.reset({ bookingId: null, reason: "" });
    };

    const requestCancellation = (bookingId: string) => {
        if (cancellationForm.getValues("bookingId") === bookingId) return;

        cancellationForm.reset({ bookingId, reason: "" });
    };

    const submitCancellation = (bookingId: string) => {
        if (cancellationForm.getValues("bookingId") !== bookingId) return;

        cancellationForm.handleSubmit(({ reason }) => {
            cancelMutation.mutate(
                {
                    bookingId,
                    cancelReason: reason,
                },
                {
                    onSuccess: () => clearCancellation(bookingId),
                },
            );
        })();
    };

    return {
        activeCancellationBookingId,
        cancelMutation,
        clearCancellation,
        requestCancellation,
        rsvpMutation,
        submitCancellation,
    };
};
