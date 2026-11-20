import { describe, expect, it } from "vitest";
import { createActor } from "xstate";

import { myBookingsEditMachine } from "@/features/my-bookings/machines/my-bookings-edit.machine";
import type { BookingHistoryItem } from "@/features/my-bookings/my-bookings.constants";

const organizer = { id: "user-a", name: "Owner", email: "owner@example.com" };

const createBooking = (id: string) => {
    return {
        id,
        roomId: "room-a",
        title: `Booking ${id}`,
        description: "",
        start: "2040-06-12T09:00:00.000Z",
        end: "2040-06-12T10:00:00.000Z",
        status: "upcoming",
        cancelledAt: null,
        cancelReason: "",
        room: { name: "Meeting Room", location: "East Wing" },
        organizer,
        cancelledBy: null,
        attendees: [],
        currentUserAttendance: null,
    } satisfies BookingHistoryItem;
};

const startEditActor = () => createActor(myBookingsEditMachine).start();

describe("myBookingsEditMachine", () => {
    it("starts closed without a booking", () => {
        const snapshot = startEditActor().getSnapshot();

        expect(snapshot.matches("closed")).toBe(true);
        expect(snapshot.context.booking).toBeNull();
    });

    it("opens the editor with the requested booking", () => {
        const actor = startEditActor();
        const booking = createBooking("a");

        actor.send({ type: "OPEN", booking });

        expect(actor.getSnapshot().matches("editing")).toBe(true);
        expect(actor.getSnapshot().context.booking).toBe(booking);
    });

    it("clears the booking when the editor closes", () => {
        const actor = startEditActor();

        actor.send({ type: "OPEN", booking: createBooking("a") });
        actor.send({ type: "CLOSE" });

        expect(actor.getSnapshot().matches("closed")).toBe(true);
        expect(actor.getSnapshot().context.booking).toBeNull();
    });

    it("replaces the booking when another booking opens while editing", () => {
        const actor = startEditActor();
        const nextBooking = createBooking("b");

        actor.send({ type: "OPEN", booking: createBooking("a") });
        actor.send({ type: "OPEN", booking: nextBooking });

        expect(actor.getSnapshot().matches("editing")).toBe(true);
        expect(actor.getSnapshot().context.booking).toBe(nextBooking);
    });
});
