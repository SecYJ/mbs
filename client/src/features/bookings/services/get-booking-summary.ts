import { z } from "zod";

import { apiClient } from "@/lib/api-client";

const bookingSummarySchema = z.object({
    bookingCount: z.number(),
    liveBookingCount: z.number(),
});

export type BookingSummary = z.infer<typeof bookingSummarySchema>;

export async function getBookingSummary(signal?: AbortSignal) {
    const payload = await apiClient.get("booking/summary", { signal }).json();

    return bookingSummarySchema.parse(payload);
}
