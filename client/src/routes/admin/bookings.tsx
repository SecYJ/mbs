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
    head: () => ({
        meta: [{ title: "Admin Bookings | Meridian" }],
    }),
    validateSearch: adminBookingsSearchSchema,
    search: {
        middlewares: [stripSearchParams(ADMIN_BOOKING_SEARCH_DEFAULTS)],
    },
    loaderDeps: (loaderDeps) => loaderDeps.search,
    loader: ({ context: { queryClient }, deps }) => {
        queryClient.ensureQueryData(adminQueries.bookings.list(deps));
        queryClient.ensureQueryData(adminQueries.bookings.stats());
    },
    component: BookingsPage,
    pendingComponent: AdminPending,
    errorComponent: AdminError,
});
