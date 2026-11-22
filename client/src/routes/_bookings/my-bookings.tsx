import { createFileRoute, stripSearchParams } from "@tanstack/react-router";
import { z } from "zod";

import { MY_BOOKING_GROUPS, myBookingsSearchDefaults } from "@/features/my-bookings/my-bookings.constants";
import { MyBookingsPage } from "@/features/my-bookings/pages/MyBookingsPage";
import { myBookingsQueries } from "@/features/my-bookings/services/my-bookings.queries";

export const Route = createFileRoute("/_bookings/my-bookings")({
    validateSearch: z.object({
        group: z.enum(MY_BOOKING_GROUPS).catch("upcoming").optional(),
        q: z.string().catch(myBookingsSearchDefaults.q).prefault(myBookingsSearchDefaults.q),
    }),
    search: {
        middlewares: [stripSearchParams(myBookingsSearchDefaults)],
    },
    loaderDeps: ({ search }) => {
        return {
            group: search.group ?? myBookingsSearchDefaults.group,
            q: search.q,
        };
    },
    context: ({ deps }) => {
        return {
            myBookingsListQueryOptions: myBookingsQueries.list({ group: deps.group, q: deps.q }),
            myBookingsStatsQueryOptions: myBookingsQueries.stats(),
        };
    },
    loader: ({ context }) => {
        context.queryClient.query({ ...context.myBookingsListQueryOptions, staleTime: "static" });
        context.queryClient.query({ ...context.myBookingsStatsQueryOptions, staleTime: "static" });
    },

    head: () => {
        return {
            meta: [{ title: "My Bookings | Meridian" }],
        };
    },
    component: MyBookingsPage,
});
