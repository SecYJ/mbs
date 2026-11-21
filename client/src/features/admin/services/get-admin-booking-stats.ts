import { z } from "zod";

import { apiClient } from "@/lib/api-client";

const adminBookingStatsSchema = z.object({
    popularRoom: z.string().nullable(),
    todayCount: z.number(),
    weekCount: z.number(),
});

export async function getAdminBookingStats(signal?: AbortSignal) {
    const payload = await apiClient.get("admin/bookings/stats", { signal }).json();

    return adminBookingStatsSchema.parse(payload);
}
