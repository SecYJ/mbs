import { createFileRoute, notFound, redirect, stripSearchParams } from "@tanstack/react-router";
import { z } from "zod";

import { RoomNotFound } from "@/features/bookings/components/room-day/RoomNotFound";
import { RoomBookingDayPage } from "@/features/bookings/pages/RoomBookingDayPage";
import { bookingCalendarQueries } from "@/features/bookings/services/bookings.queries";

export const Route = createFileRoute("/_bookings/rooms/$roomId")({
    validateSearch: z.object({
        date: z.iso.date().optional().catch(undefined),
        bookingId: z.uuid().optional().catch(undefined),
    }),
    search: {
        middlewares: [stripSearchParams({ bookingId: undefined, date: undefined })],
    },
    loaderDeps: (deps) => deps.search,
    beforeLoad: async ({ context: { queryClient }, params: { roomId } }) => {
        const room = await queryClient.query({ ...bookingCalendarQueries.room(roomId), staleTime: "static" });

        if (!room) {
            throw notFound();
        }

        if (!room.available) {
            throw redirect({ to: "/bookings" });
        }
    },
    loader: ({ context: { queryClient }, params: { roomId }, deps: { date } }) => {
        // Warms the reservation editor dialog (room switcher + attendee users).
        queryClient.query({ ...bookingCalendarQueries.data(), staleTime: "static" });
        queryClient.query({ ...bookingCalendarQueries.roomDayEvents({ roomId, date }), staleTime: "static" });
        return queryClient.query({ ...bookingCalendarQueries.room(roomId), staleTime: "static" });
    },
    head: ({ loaderData }) => {
        return {
            meta: [{ title: `${loaderData?.title ?? "Room Schedule"} | Meridian` }],
        };
    },
    component: RoomBookingDayPage,
    notFoundComponent: RoomNotFound,
});
