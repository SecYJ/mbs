import type FullCalendar from "@fullcalendar/react";
import { describe, expect, it } from "vitest";
import { createActor } from "xstate";

import {
    bookingCalendarMachine,
    selectIsEditingReservation,
} from "@/features/bookings/machines/booking-calendar.machine";
import type { BookingCalendarEvent } from "@/features/bookings/services/get-booking-events";

const createCalendarEvent = (id: string) => {
    return {
        id,
        resourceId: "room-a",
        title: `Booking ${id}`,
        start: "2040-06-12T09:00:00.000Z",
        end: "2040-06-12T10:00:00.000Z",
        extendedProps: {
            resourceId: "room-a",
            organizer: "Owner",
            attendees: [],
            attendeeIds: [],
            description: "",
            canManage: true,
        },
    } satisfies BookingCalendarEvent;
};

const createCalendar = () => ({}) as FullCalendar;

const createView = (activeStart: string, activeEnd: string, title: string) => ({
    activeStart: new Date(activeStart),
    activeEnd: new Date(activeEnd),
    title,
});

const initialDetails = {
    roomId: "room-a",
    start: new Date("2040-06-12T09:00:00.000Z"),
    end: new Date("2040-06-12T09:30:00.000Z"),
};

const startCalendarActor = () => createActor(bookingCalendarMachine).start();

describe("bookingCalendarMachine", () => {
    it("starts closed with no calendar, range, or reservation", () => {
        const snapshot = startCalendarActor().getSnapshot();

        expect(snapshot.matches("closed")).toBe(true);
        expect(snapshot.context).toEqual({
            calendar: null,
            visibleRange: null,
            event: null,
            initialDetails: undefined,
        });
    });

    it("opens a new reservation with its initial details", () => {
        const actor = startCalendarActor();

        actor.send({ type: "OPEN_NEW", initialDetails });

        expect(actor.getSnapshot().matches("create")).toBe(true);
        expect(actor.getSnapshot().context.initialDetails).toBe(initialDetails);
        expect(actor.getSnapshot().context.event).toBeNull();
    });

    it("opens a new reservation without initial details", () => {
        const actor = startCalendarActor();

        actor.send({ type: "OPEN_NEW" });

        expect(actor.getSnapshot().matches("create")).toBe(true);
        expect(actor.getSnapshot().context.initialDetails).toBeUndefined();
    });

    it("opens an existing reservation in the viewing state", () => {
        const actor = startCalendarActor();
        const event = createCalendarEvent("a");

        actor.send({ type: "OPEN_EXISTING", event });

        expect(actor.getSnapshot().matches({ view: "viewing" })).toBe(true);
        expect(actor.getSnapshot().context.event).toBe(event);
        expect(selectIsEditingReservation(actor.getSnapshot())).toBe(false);
    });

    it("moves between viewing and editing an existing reservation", () => {
        const actor = startCalendarActor();

        actor.send({ type: "OPEN_EXISTING", event: createCalendarEvent("a") });
        actor.send({ type: "START_EDIT" });

        expect(actor.getSnapshot().matches({ view: "editing" })).toBe(true);
        expect(selectIsEditingReservation(actor.getSnapshot())).toBe(true);

        actor.send({ type: "CANCEL_EDIT" });

        expect(actor.getSnapshot().matches({ view: "viewing" })).toBe(true);
    });

    it("ignores edit events outside an existing reservation", () => {
        const actor = startCalendarActor();

        actor.send({ type: "START_EDIT" });
        expect(actor.getSnapshot().matches("closed")).toBe(true);

        actor.send({ type: "OPEN_NEW" });
        actor.send({ type: "START_EDIT" });
        expect(actor.getSnapshot().matches("create")).toBe(true);
    });

    it.each([
        ["creating", { type: "OPEN_NEW", initialDetails } as const],
        ["viewing", { type: "OPEN_EXISTING", event: createCalendarEvent("a") } as const],
    ])("clears the reservation when closed while %s", (_label, openEvent) => {
        const actor = startCalendarActor();

        actor.send(openEvent);
        actor.send({ type: "CLOSE" });

        expect(actor.getSnapshot().matches("closed")).toBe(true);
        expect(actor.getSnapshot().context.event).toBeNull();
        expect(actor.getSnapshot().context.initialDetails).toBeUndefined();
    });

    it("closes from editing an existing reservation", () => {
        const actor = startCalendarActor();

        actor.send({ type: "OPEN_EXISTING", event: createCalendarEvent("a") });
        actor.send({ type: "START_EDIT" });
        actor.send({ type: "CLOSE" });

        expect(actor.getSnapshot().matches("closed")).toBe(true);
        expect(actor.getSnapshot().context.event).toBeNull();
    });

    it("drops stale initial details when an existing reservation opens", () => {
        const actor = startCalendarActor();

        actor.send({ type: "OPEN_NEW", initialDetails });
        actor.send({ type: "OPEN_EXISTING", event: createCalendarEvent("a") });

        expect(actor.getSnapshot().matches({ view: "viewing" })).toBe(true);
        expect(actor.getSnapshot().context.initialDetails).toBeUndefined();
    });

    it("drops the stale event when a new reservation opens", () => {
        const actor = startCalendarActor();

        actor.send({ type: "OPEN_EXISTING", event: createCalendarEvent("a") });
        actor.send({ type: "OPEN_NEW", initialDetails });

        expect(actor.getSnapshot().matches("create")).toBe(true);
        expect(actor.getSnapshot().context.event).toBeNull();
        expect(actor.getSnapshot().context.initialDetails).toBe(initialDetails);
    });

    it("switches to another reservation and resets editing to viewing", () => {
        const actor = startCalendarActor();
        const nextEvent = createCalendarEvent("b");

        actor.send({ type: "OPEN_EXISTING", event: createCalendarEvent("a") });
        actor.send({ type: "START_EDIT" });
        actor.send({ type: "OPEN_EXISTING", event: nextEvent });

        expect(actor.getSnapshot().matches({ view: "viewing" })).toBe(true);
        expect(actor.getSnapshot().context.event).toBe(nextEvent);
    });

    it("stores the calendar instance and keeps the snapshot for the same instance", () => {
        const actor = startCalendarActor();
        const calendar = createCalendar();

        actor.send({ type: "CALENDAR_SET", calendar });
        const snapshot = actor.getSnapshot();
        actor.send({ type: "CALENDAR_SET", calendar });

        expect(snapshot.context.calendar).toBe(calendar);
        expect(actor.getSnapshot()).toBe(snapshot);

        actor.send({ type: "CALENDAR_SET", calendar: null });

        expect(actor.getSnapshot().context.calendar).toBeNull();
    });

    it("stores the visible range and keeps the snapshot for the same range", () => {
        const actor = startCalendarActor();

        actor.send({ type: "DATES_SET", view: createView("2040-06-11", "2040-06-18", "June 2040") });
        const snapshot = actor.getSnapshot();
        actor.send({ type: "DATES_SET", view: createView("2040-06-11", "2040-06-18", "June 2040") });

        expect(snapshot.context.visibleRange).toEqual(createView("2040-06-11", "2040-06-18", "June 2040"));
        expect(actor.getSnapshot()).toBe(snapshot);

        actor.send({ type: "DATES_SET", view: createView("2040-06-18", "2040-06-25", "June 2040") });

        expect(actor.getSnapshot().context.visibleRange?.activeStart).toEqual(new Date("2040-06-18"));
    });

    it("keeps the calendar and visible range while reservations open and close", () => {
        const actor = startCalendarActor();
        const calendar = createCalendar();

        actor.send({ type: "CALENDAR_SET", calendar });
        actor.send({ type: "DATES_SET", view: createView("2040-06-11", "2040-06-18", "June 2040") });
        actor.send({ type: "OPEN_EXISTING", event: createCalendarEvent("a") });
        actor.send({ type: "CLOSE" });

        expect(actor.getSnapshot().context.calendar).toBe(calendar);
        expect(actor.getSnapshot().context.visibleRange?.title).toBe("June 2040");
    });

    it("processes events sent before the actor starts", () => {
        const actor = createActor(bookingCalendarMachine);
        const calendar = createCalendar();

        actor.send({ type: "CALENDAR_SET", calendar });
        actor.send({ type: "DATES_SET", view: createView("2040-06-11", "2040-06-18", "June 2040") });

        expect(actor.getSnapshot().context.calendar).toBeNull();

        actor.start();

        expect(actor.getSnapshot().context.calendar).toBe(calendar);
        expect(actor.getSnapshot().context.visibleRange?.title).toBe("June 2040");
    });
});
