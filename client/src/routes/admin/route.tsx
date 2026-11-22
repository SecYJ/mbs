import { createFileRoute } from "@tanstack/react-router";

import { AppPending } from "@/components/AppPending";
import { DefaultError } from "@/components/DefaultError";
import { AdminLayout } from "@/features/admin/components/AdminLayout";
import { requireAdminUser } from "@/lib/session";

export const Route = createFileRoute("/admin")({
    beforeLoad: async ({ context }) => {
        const session = await requireAdminUser({ context });

        return { user: session.user };
    },
    head: () => {
        return {
            meta: [{ title: "Admin | Meridian" }],
        };
    },
    component: AdminLayout,
    pendingComponent: AppPending,
    errorComponent: DefaultError,
});
