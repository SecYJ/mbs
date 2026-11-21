import { createFileRoute, redirect } from "@tanstack/react-router";

import { authQueries } from "@/features/auth/services/auth.queries";

export const Route = createFileRoute("/")({
    head: () => ({
        meta: [{ title: "Meridian" }],
    }),
    beforeLoad: async ({ context: { queryClient } }) => {
        const userSession = await queryClient.ensureQueryData(authQueries.session());

        throw redirect({ to: userSession ? "/bookings" : "/login" });
    },
});
