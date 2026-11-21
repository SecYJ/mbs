import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { apiClient } from "@/lib/api-client";
import { ApiError, SERVICE_UNAVAILABLE_MESSAGE } from "@/lib/api-error";

const fetchMock = vi.fn<(request: Request) => Promise<Response>>();
const client = apiClient.extend({ baseUrl: "http://app.test" });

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

describe("API client requests", () => {
    it("targets the versioned API on the app's own origin", async () => {
        fetchMock.mockResolvedValue(jsonResponse({}));

        await client.get("notifications");

        expect(fetchMock.mock.calls[0]?.[0].url).toBe("http://app.test/api/v1/notifications");
    });
});

describe("API client errors", () => {
    it("keeps the API message for 4xx responses", async () => {
        fetchMock.mockResolvedValue(jsonResponse({ message: "Room is unavailable." }, 409));

        await expect(client.get("booking")).rejects.toMatchObject({
            name: "ApiError",
            message: "Room is unavailable.",
            statusCode: 409,
        });
    });

    it("uses a generic message when a 4xx response has no API message", async () => {
        fetchMock.mockResolvedValue(jsonResponse({ error: "nope" }, 400));

        await expect(client.get("booking")).rejects.toMatchObject({
            message: "The request could not be completed.",
            statusCode: 400,
        });
    });

    it("replaces 5xx messages with the retryable service message", async () => {
        fetchMock.mockResolvedValue(jsonResponse({ message: "connect ECONNREFUSED 10.0.0.5:5432" }, 500));

        await expect(client.get("booking")).rejects.toMatchObject({
            message: SERVICE_UNAVAILABLE_MESSAGE,
            statusCode: 500,
        });
    });

    it("reports network failures without a status code", async () => {
        fetchMock.mockRejectedValue(new TypeError("fetch failed"));

        const error = await client.get("booking").catch((caught: unknown) => caught);

        expect(error).toBeInstanceOf(ApiError);
        expect(error).toMatchObject({ message: SERVICE_UNAVAILABLE_MESSAGE, statusCode: null });
    });

    it("leaves a cancelled request as an abort instead of a retryable service error", async () => {
        fetchMock.mockImplementation(
            (request) =>
                new Promise((_resolve, reject) => {
                    if (request.signal.aborted) {
                        reject(request.signal.reason);
                        return;
                    }
                    request.signal.addEventListener("abort", () => reject(request.signal.reason));
                }),
        );
        const controller = new AbortController();

        const pending = client.get("booking", { signal: controller.signal }).catch((caught: unknown) => caught);
        controller.abort();
        const error = await pending;

        expect(error).not.toBeInstanceOf(ApiError);
        expect(error).toMatchObject({ name: "AbortError" });
    });
});
