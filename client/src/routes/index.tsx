import { createFileRoute, redirect } from "@tanstack/react-router";

import { authQueries } from "@/features/auth/services/auth.queries";

export const Route = createFileRoute("/")({
    beforeLoad: async ({ context: { queryClient } }) => {
        const userSession = await queryClient.query({ ...authQueries.session(), staleTime: "static" });

        throw redirect({ to: userSession ? "/bookings" : "/login" });
    },
    head: () => {
        return {
            meta: [{ title: "Meridian" }],
        };
    },
});
