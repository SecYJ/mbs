import { ApiError } from "@/lib/api-error";

const MAX_QUERY_RETRIES = 1;

function isTransientError(error: unknown) {
    if (error instanceof ApiError) {
        return error.statusCode === null || error.statusCode >= 500;
    }

    return error instanceof TypeError;
}

export function shouldRetryQuery(failureCount: number, error: unknown) {
    return failureCount < MAX_QUERY_RETRIES && isTransientError(error);
}
