import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getBookingRoom } from "@/features/bookings/services/get-booking-room";

vi.mock("@/lib/api-client", async (importOriginal) => {
    const { apiClient } = await importOriginal<typeof import("@/lib/api-client")>();

    return { apiClient: apiClient.extend({ baseUrl: "http://app.test" }) };
});

const fetchMock = vi.fn<(request: Request) => Promise<Response>>();

function jsonResponse(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("getBookingRoom", () => {
    it("returns the parsed room", async () => {
        const room = {
            id: "room-1",
            title: "Meeting Room",
            location: "East Wing",
            capacity: 8,
            maxBookingDurationHours: 4,
            available: true,
            equipment: ["Projector"],
        };
        fetchMock.mockResolvedValue(jsonResponse(room));

        expect(await getBookingRoom("room-1")).toEqual(room);
    });

    it("returns null when the API reports the room as not found", async () => {
        fetchMock.mockResolvedValue(jsonResponse({ message: "Room not found" }, 404));

        expect(await getBookingRoom("missing")).toBeNull();
    });

    it("surfaces a 404 that is not an API error body", async () => {
        fetchMock.mockResolvedValue(new Response("Cannot GET", { status: 404 }));

        await expect(getBookingRoom("room-1")).rejects.toMatchObject({ statusCode: 404 });
    });
});
