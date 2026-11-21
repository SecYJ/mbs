import { afterEach, beforeEach, expect, it, vi } from "vitest";

import { markNotificationRead } from "@/features/notifications/services/mark-notification-read";

vi.mock("@/lib/api-client", async (importOriginal) => {
    const { apiClient } = await importOriginal<typeof import("@/lib/api-client")>();

    return { apiClient: apiClient.extend({ baseUrl: "http://app.test" }) };
});

const fetchMock = vi.fn<(request: Request) => Promise<Response>>();

beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
    vi.unstubAllGlobals();
});

it("accepts the API's empty 204 response", async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await expect(markNotificationRead("notification-1")).resolves.toBeUndefined();
    expect(fetchMock.mock.calls[0]?.[0]).toMatchObject({
        method: "PATCH",
        url: "http://app.test/api/v1/notifications/notification-1",
    });
});
