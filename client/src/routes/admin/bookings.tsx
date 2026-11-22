import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import { AdminError } from "@/features/admin/components/AdminError";
import { AdminPending } from "@/features/admin/components/AdminPending";
import { BookingsPage } from "@/features/admin/pages/BookingsPage";
import {
    ADMIN_BOOKING_SEARCH_DEFAULTS,
    adminBookingsSearchSchema,
} from "@/features/admin/schema/bookings-search.schema";
import { adminQueries } from "@/features/admin/services/admin.queries";

export const Route = createFileRoute("/admin/bookings")({
    validateSearch: adminBookingsSearchSchema,
    search: {
        middlewares: [stripSearchParams(ADMIN_BOOKING_SEARCH_DEFAULTS)],
    },
    loaderDeps: (loaderDeps) => loaderDeps.search,
    loader: ({ context: { queryClient }, deps }) => {
        queryClient.query({ ...adminQueries.bookings.list(deps), staleTime: "static" });
        queryClient.query({ ...adminQueries.bookings.stats(), staleTime: "static" });
    },
    head: () => {
        return {
            meta: [{ title: "Admin Bookings | Meridian" }],
        };
    },
    component: BookingsPage,
    pendingComponent: AdminPending,
    errorComponent: AdminError,
});
