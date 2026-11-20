import { assign, setup } from "xstate";

import type { BookingHistoryItem } from "@/features/my-bookings/my-bookings.constants";

type MyBookingsEditMachineContext = {
    booking: BookingHistoryItem | null;
};

type MyBookingsEditMachineEvent = { type: "OPEN"; booking: BookingHistoryItem } | { type: "CLOSE" };

export const myBookingsEditMachine = setup({
    types: {
        context: {} as MyBookingsEditMachineContext,
        events: {} as MyBookingsEditMachineEvent,
    },
}).createMachine({
    id: "myBookingsEdit",
    context: { booking: null },
    initial: "closed",
    on: {
        OPEN: {
            target: ".editing",
            actions: assign({ booking: ({ event }) => event.booking }),
        },
    },
    states: {
        closed: {
            entry: assign({ booking: null }),
        },
        editing: {
            on: {
                CLOSE: "closed",
            },
        },
    },
});
