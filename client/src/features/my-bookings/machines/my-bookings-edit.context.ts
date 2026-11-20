import { createActorContext } from "@xstate/react";

import { myBookingsEditMachine } from "@/features/my-bookings/machines/my-bookings-edit.machine";

export const MyBookingsEditContext = createActorContext(myBookingsEditMachine);
