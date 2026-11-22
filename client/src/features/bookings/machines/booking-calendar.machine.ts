import type { ViewApi } from "@fullcalendar/core";
import type FullCalendar from "@fullcalendar/react";
import { assign, setup, type SnapshotFrom } from "xstate";

import type { BookingCalendarEvent } from "@/features/bookings/services/get-booking-events";
import type { ReservationInitialDetails } from "@/features/bookings/types/reservation-editor.types";

type BookingCalendarVisibleRange = Pick<ViewApi, "activeStart" | "activeEnd" | "title">;

type BookingCalendarMachineContext = {
    calendar: FullCalendar | null;
    visibleRange: BookingCalendarVisibleRange | null;
    event: BookingCalendarEvent | null;
    initialDetails: ReservationInitialDetails | undefined;
};

type BookingCalendarMachineEvent =
    | { type: "CALENDAR_SET"; calendar: FullCalendar | null }
    | { type: "DATES_SET"; view: BookingCalendarVisibleRange }
    | { type: "OPEN_NEW"; initialDetails?: ReservationInitialDetails }
    | { type: "OPEN_EXISTING"; event: BookingCalendarEvent }
    | { type: "CLOSE" }
    | { type: "START_EDIT" }
    | { type: "CANCEL_EDIT" };

const isSameVisibleRange = (current: BookingCalendarVisibleRange | null, next: BookingCalendarVisibleRange) =>
    current !== null &&
    current.activeStart.getTime() === next.activeStart.getTime() &&
    current.activeEnd.getTime() === next.activeEnd.getTime() &&
    current.title === next.title;

export const bookingCalendarMachine = setup({
    types: {
        context: {} as BookingCalendarMachineContext,
        events: {} as BookingCalendarMachineEvent,
    },
}).createMachine({
    id: "bookingCalendar",
    context: {
        calendar: null,
        visibleRange: null,
        event: null,
        initialDetails: undefined,
    },
    initial: "closed",
    on: {
        CALENDAR_SET: {
            guard: ({ context, event }) => event.calendar !== context.calendar,
            actions: assign({ calendar: ({ event }) => event.calendar }),
        },
        DATES_SET: {
            guard: ({ context, event }) => !isSameVisibleRange(context.visibleRange, event.view),
            actions: assign({
                visibleRange: ({ event }) => {
                    return {
                        activeStart: event.view.activeStart,
                        activeEnd: event.view.activeEnd,
                        title: event.view.title,
                    };
                },
            }),
        },
        OPEN_NEW: {
            target: ".create",
            actions: assign({
                event: null,
                initialDetails: ({ event }) => event.initialDetails,
            }),
        },
        OPEN_EXISTING: {
            target: ".view",
            reenter: true,
            actions: assign({
                event: ({ event }) => event.event,
                initialDetails: undefined,
            }),
        },
    },
    states: {
        closed: {
            entry: assign({ event: null, initialDetails: undefined }),
        },
        create: {
            on: {
                CLOSE: "closed",
            },
        },
        view: {
            initial: "viewing",
            on: {
                CLOSE: "closed",
            },
            states: {
                viewing: {
                    on: {
                        START_EDIT: "editing",
                    },
                },
                editing: {
                    on: {
                        CANCEL_EDIT: "viewing",
                    },
                },
            },
        },
    },
});

type BookingCalendarSnapshot = SnapshotFrom<typeof bookingCalendarMachine>;

export const selectIsEditingReservation = (snapshot: BookingCalendarSnapshot) => snapshot.matches({ view: "editing" });
