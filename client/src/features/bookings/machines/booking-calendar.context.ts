import { createActorContext } from "@xstate/react";

import { bookingCalendarMachine } from "@/features/bookings/machines/booking-calendar.machine";

export const BookingCalendarContext = createActorContext(bookingCalendarMachine);
