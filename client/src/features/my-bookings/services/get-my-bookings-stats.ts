import { z } from "zod";

import { apiClient } from "@/lib/api-client";

const myBookingsStatsSchema = z.object({
    activeCount: z.number(),
    attendingCount: z.number(),
    ownedCount: z.number(),
});

export const getMyBookingsStats = async (signal?: AbortSignal) => {
    const payload = await apiClient.get("mybooking/stats", { signal }).json();

    return myBookingsStatsSchema.parse(payload);
};
