import { isAdminRole } from "@mbs/shared/roles";
import { hashKey, type QueryClient } from "@tanstack/react-query";
import { redirect } from "@tanstack/react-router";

import { authQueries } from "@/features/auth/services/auth.queries";

type GuardOptions = {
    context: { queryClient: QueryClient };
};

function getSession(queryClient: QueryClient) {
    return queryClient.ensureQueryData(authQueries.session());
}

export async function redirectAuthenticatedUser({ context }: GuardOptions) {
    const session = await getSession(context.queryClient);

    if (session) {
        throw redirect({ to: "/bookings" });
    }
}

export async function requireAuthenticatedUser({ context }: GuardOptions) {
    const session = await getSession(context.queryClient);

    if (!session) {
        throw redirect({ to: "/login" });
    }

    return session;
}

export async function requireAdminUser({ context }: GuardOptions) {
    const session = await requireAuthenticatedUser({ context });

    if (!isAdminRole(session.user.role)) {
        throw redirect({ to: "/bookings" });
    }

    return session;
}

let pendingSessionEnd: Promise<void> | null = null;

export function endSession(queryClient: QueryClient, goToLogin: () => Promise<unknown>) {
    pendingSessionEnd ??= (async () => {
        const sessionKey = authQueries.session().queryKey;
        const sessionHash = hashKey(sessionKey);

        await queryClient.cancelQueries();
        queryClient.setQueryData(sessionKey, null);
        await goToLogin();
        queryClient.removeQueries({ predicate: (query) => query.queryHash !== sessionHash });
    })().finally(() => {
        pendingSessionEnd = null;
    });

    return pendingSessionEnd;
}
