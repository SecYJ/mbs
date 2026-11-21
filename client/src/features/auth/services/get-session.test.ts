import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { getSession } from "@/features/auth/services/get-session";
import { SERVICE_UNAVAILABLE_MESSAGE } from "@/lib/api-error";

vi.mock("@/lib/api-client", async (importOriginal) => {
    const { apiClient } = await importOriginal<typeof import("@/lib/api-client")>();

    return { apiClient: apiClient.extend({ baseUrl: "http://app.test" }) };
});

const fetchMock = vi.fn<(request: Request) => Promise<Response>>();

function jsonResponse(body: unknown, status = 200) {
    return new Response(JSON.stringify(body), { status, headers: { "content-type": "application/json" } });
}

const session = {
    session: { id: "session-1", expiresAt: "2030-01-01T00:00:00.000Z" },
    user: {
        id: "user-1",
        name: "Jane",
        email: "jane@example.com",
        emailVerified: true,
        image: null,
        role: "user",
    },
};

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

describe("getSession", () => {
    it("returns the parsed session when signed in", async () => {
        fetchMock.mockResolvedValue(jsonResponse(session));

        const result = await getSession();

        expect(result?.user.id).toBe("user-1");
        expect(result?.session.expiresAt).toEqual(new Date("2030-01-01T00:00:00.000Z"));
    });

    it("returns null when the API reports no session", async () => {
        fetchMock.mockResolvedValue(jsonResponse(null));

        expect(await getSession()).toBeNull();
    });

    it("returns null for a 401 response", async () => {
        fetchMock.mockResolvedValue(jsonResponse({ message: "Unauthorized" }, 401));

        expect(await getSession()).toBeNull();
    });

    it.each([
        ["a 5xx response", () => fetchMock.mockResolvedValue(jsonResponse({}, 503))],
        ["a network failure", () => fetchMock.mockRejectedValue(new TypeError("fetch failed"))],
    ])("rethrows %s instead of treating the user as signed out", async (_name, arrange) => {
        arrange();

        await expect(getSession()).rejects.toMatchObject({ message: SERVICE_UNAVAILABLE_MESSAGE });
    });

    it("rethrows an unexpected 4xx response", async () => {
        fetchMock.mockResolvedValue(jsonResponse({ message: "Forbidden" }, 403));

        await expect(getSession()).rejects.toMatchObject({ statusCode: 403 });
    });

    it("rethrows a response that does not match the session schema", async () => {
        fetchMock.mockResolvedValue(jsonResponse({ session: { id: "session-1" } }));

        await expect(getSession()).rejects.toThrow();
    });
});
