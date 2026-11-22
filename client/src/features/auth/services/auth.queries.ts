import { queryOptions } from "@tanstack/react-query";

import { getSession } from "@/features/auth/services/get-session";

export const authQueries = {
    all: () => ["auth"],
    session: () => {
        return queryOptions({
            queryKey: [...authQueries.all(), "session"],
            queryFn: ({ signal }) => getSession(signal),
        });
    },
};
