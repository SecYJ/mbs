import { z } from "zod";

import { apiClient } from "@/lib/api-client";

const bookingRoomCatalogSchema = z.object({
    totalRoomCount: z.number(),
    allEquipment: z.string().array(),
    allLocations: z.string().array(),
});

export type BookingCalendarRoomCatalog = z.infer<typeof bookingRoomCatalogSchema>;

export const getBookingRoomCatalog = async (signal?: AbortSignal) => {
    const payload = await apiClient.get("booking/room-catalog", { signal }).json();

    return bookingRoomCatalogSchema.parse(payload);
};
