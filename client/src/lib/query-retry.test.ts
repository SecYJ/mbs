import { describe, expect, it } from "vitest";

import { ApiError, SERVICE_UNAVAILABLE_MESSAGE } from "@/lib/api-error";
import { shouldRetryQuery } from "@/lib/query-retry";

describe("shouldRetryQuery", () => {
    it.each([
        ["a network failure", new ApiError(SERVICE_UNAVAILABLE_MESSAGE, null, null)],
        ["a 5xx response", new ApiError(SERVICE_UNAVAILABLE_MESSAGE, 502, null)],
        ["a failed fetch", new TypeError("Failed to fetch")],
    ])("retries %s once", (_name, error) => {
        expect(shouldRetryQuery(0, error)).toBe(true);
        expect(shouldRetryQuery(1, error)).toBe(false);
    });

    it.each([
        ["a 4xx response", new ApiError("Booking not found.", 404, null)],
        ["a 401 response", new ApiError("Unauthorized", 401, null)],
        ["an abort", new DOMException("The operation was aborted.", "AbortError")],
        ["a response parse failure", new Error("Invalid input")],
    ])("does not retry %s", (_name, error) => {
        expect(shouldRetryQuery(0, error)).toBe(false);
    });
});
