import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import { AdminError } from "@/features/admin/components/AdminError";
import { AdminPending } from "@/features/admin/components/AdminPending";
import { UsersPage } from "@/features/admin/pages/UsersPage";
import { usersSearchDefaults, usersSearchSchema } from "@/features/admin/schema/users-search.schema";
import { adminQueries } from "@/features/admin/services/admin.queries";

export const Route = createFileRoute("/admin/users")({
    head: () => ({
        meta: [{ title: "Admin Users | Meridian" }],
    }),
    validateSearch: usersSearchSchema,
    search: {
        middlewares: [stripSearchParams(usersSearchDefaults)],
    },
    loaderDeps: (loaderDeps) => loaderDeps.search,
    loader: ({ context: { queryClient }, deps }) => {
        queryClient.ensureQueryData(adminQueries.users.list(deps));
    },
    component: UsersPage,
    pendingComponent: AdminPending,
    errorComponent: AdminError,
});
