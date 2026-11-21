import { QueryCache, QueryClient } from "@tanstack/react-query";

import { ApiError } from "@/lib/api-error";
import { shouldRetryQuery } from "@/lib/query-retry";

const QUERY_STALE_TIME_MS = 30_000;

type QueryClientOptions = {
    onUnauthorized: () => void;
};

export const createQueryClient = ({ onUnauthorized }: QueryClientOptions) => {
    return new QueryClient({
        queryCache: new QueryCache({
            onError: (error) => {
                if (error instanceof ApiError && error.statusCode === 401) {
                    onUnauthorized();
                }
            },
        }),
        defaultOptions: {
            queries: {
                staleTime: QUERY_STALE_TIME_MS,
                retry: shouldRetryQuery,
            },
        },
    });
};
