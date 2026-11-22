import { useMutation, useSuspenseQuery } from "@tanstack/react-query";
import { useImmer } from "use-immer";

import { useBookingCalendarEventsContext } from "@/features/bookings/contexts/BookingCalendarEventsContext";
import { bookingCalendarQueries } from "@/features/bookings/services/bookings.queries";
import { cancelBooking } from "@/features/bookings/services/cancel-booking";
import type { ReservationViewState } from "@/features/bookings/types/reservation-editor.types";
import { invalidateBookingQueries } from "@/features/bookings/utils/invalidation";

type Props = {
    dialogState: ReservationViewState;
    closeReservation: () => void;
};

export const useReservationView = ({ dialogState, closeReservation }: Props) => {
    const [cancel, setCancel] = useImmer({
        visible: false,
        reason: "",
    });

    const calendarEvents = useBookingCalendarEventsContext();

    const cancelBookingMutation = useMutation({
        mutationFn: cancelBooking,
        onSuccess: async (_data, variables, _onMutateResult, context) => {
            await invalidateBookingQueries(context.client, variables.bookingId);

            closeReservation();
        },
    });

    // dialogState.event is the FullCalendar event captured when the dialog
    // opened. Prefer the same booking re-read from the latest query data; fall
    // back to the snapshot while the query catches up.
    const snapshotEvent = dialogState.event;

    const eventBookingId = snapshotEvent.id;

    const event =
        (eventBookingId ? calendarEvents.find((booking) => booking.id === eventBookingId) : null) ?? snapshotEvent;

    const startDate = new Date(event.start);
    const endDate = new Date(event.end);

    const roomId = event.resourceId;
    const reservation = event.extendedProps;

    const { data: selectedRoom } = useSuspenseQuery({
        ...bookingCalendarQueries.data(),
        select: ({ rooms }) => rooms.find((r) => r.id === roomId),
    });

    const canManage = event.extendedProps.canManage;

    const confirmCancelBooking = (cancelReason?: string) => {
        if (!eventBookingId || cancelBookingMutation.isPending) return;

        cancelBookingMutation.mutate({ bookingId: eventBookingId, cancelReason });
    };

    const organizer = reservation.organizer || "Unknown";

    const requestCancelBooking = () => {
        if (!event.id || cancelBookingMutation.isPending) return;

        setCancel((s) => {
            s.visible = true;
            s.reason = "";
        });
    };

    return {
        canManage,
        cancelError: cancelBookingMutation.error instanceof Error ? cancelBookingMutation.error.message : null,
        startDate,
        endDate,
        isCancelling: cancelBookingMutation.isPending,
        confirmCancelBooking,
        reservation,
        selectedRoom,
        organizer,
        requestCancelBooking,
        cancel,
        setCancel,
        eventTitle: event.title,
    };
};
