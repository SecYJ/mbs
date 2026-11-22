import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { getRouteApi } from "@tanstack/react-router";

import { BookingCalendarContext } from "@/features/bookings/machines/booking-calendar.context";
import { bookingCalendarQueries } from "@/features/bookings/services/bookings.queries";
import { getBookingCalendarSearchRange } from "@/features/bookings/utils/date-formatter";

const Route = getRouteApi("/_bookings/bookings");

export const useBookingCalendarEvents = () => {
    const search = Route.useSearch();
    const visibleRange = BookingCalendarContext.useSelector((snapshot) => snapshot.context.visibleRange);
    const filters = {
        capacity: search.capacity,
        equipment: search.equipment,
        location: search.location,
    };
    const range = visibleRange
        ? {
              rangeStart: visibleRange.activeStart.toISOString(),
              rangeEnd: visibleRange.activeEnd.toISOString(),
          }
        : getBookingCalendarSearchRange({ view: search.view });

    const { data } = useQuery({
        ...bookingCalendarQueries.events({
            ...range,
            filters,
        }),
        placeholderData: keepPreviousData,
    });

    return {
        events: data ?? [],
    };
};
