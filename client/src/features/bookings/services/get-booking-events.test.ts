import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getBookingEvents } from "@/features/bookings/services/get-booking-events";

vi.mock("@/lib/api-client", async (importOriginal) => {
    const { apiClient } = await importOriginal<typeof import("@/lib/api-client")>();

    return { apiClient: apiClient.extend({ baseUrl: "http://app.test" }) };
});

const fetchMock = vi.fn<(request: Request) => Promise<Response>>();
const range = { rangeStart: "2099-01-02T09:00:00.000Z", rangeEnd: "2099-01-02T18:00:00.000Z" };

function requestedSearchParams() {
    const request = fetchMock.mock.calls[0]?.[0];

    return new URL(request?.url ?? "").searchParams;
}

beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockResolvedValue(new Response("[]", { status: 200, headers: { "content-type": "application/json" } }));
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("getBookingEvents", () => {
    it("sends the range and every room filter value", async () => {
        await getBookingEvents({ ...range, capacity: 4, equipment: ["TV", "Projector"], location: ["East"] });

        const searchParams = requestedSearchParams();
        expect(searchParams.get("rangeStart")).toBe(range.rangeStart);
        expect(searchParams.get("rangeEnd")).toBe(range.rangeEnd);
        expect(searchParams.get("capacity")).toBe("4");
        expect(searchParams.getAll("equipment")).toEqual(["TV", "Projector"]);
        expect(searchParams.getAll("location")).toEqual(["East"]);
        expect(searchParams.has("roomId")).toBe(false);
    });

    it("defaults the room filters for a single-room day view", async () => {
        await getBookingEvents({ ...range, roomId: "room-1" });

        const searchParams = requestedSearchParams();
        expect(searchParams.get("roomId")).toBe("room-1");
        expect(searchParams.get("capacity")).toBe("0");
        expect(searchParams.getAll("equipment")).toEqual([]);
        expect(searchParams.getAll("location")).toEqual([]);
    });

    it("rejects events that do not match the expected shape", async () => {
        fetchMock.mockResolvedValue(
            new Response(JSON.stringify([{ id: "event-1" }]), {
                status: 200,
                headers: { "content-type": "application/json" },
            }),
        );

        await expect(getBookingEvents(range)).rejects.toThrow();
    });
});
