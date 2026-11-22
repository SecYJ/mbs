import type { QueryClient } from "@tanstack/react-query";

import { adminQueries } from "@/features/admin/services/admin.queries";
import { bookingCalendarQueries } from "@/features/bookings/services/bookings.queries";
import { myBookingsQueries } from "@/features/my-bookings/services/my-bookings.queries";
import { notificationQueries } from "@/features/notifications/services/notifications.queries";

// Room changes can affect many bookings, so omit bookingId to refresh every detail.
export const invalidateBookingQueries = async (client: QueryClient, bookingId?: string) => {
    await Promise.all([
        client.invalidateQueries({ queryKey: bookingCalendarQueries.all() }),
        client.invalidateQueries(
            bookingId ? bookingCalendarQueries.detail(bookingId) : { queryKey: bookingCalendarQueries.details() },
        ),
        client.invalidateQueries({ queryKey: myBookingsQueries.all() }),
        client.invalidateQueries({ queryKey: adminQueries.bookings.all() }),
        client.invalidateQueries({ queryKey: notificationQueries.all() }),
    ]);
};

export const invalidateBookingAttendanceQueries = async (client: QueryClient, bookingId: string) => {
    await Promise.all([
        client.invalidateQueries(bookingCalendarQueries.detail(bookingId)),
        client.invalidateQueries({ queryKey: myBookingsQueries.lists() }),
        client.invalidateQueries({ queryKey: notificationQueries.all() }),
    ]);
};
