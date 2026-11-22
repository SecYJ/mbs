import { ApiError } from "@/lib/api-error";

const MAX_QUERY_RETRIES = 1;

const isTransientError = (error: unknown) => {
    if (error instanceof ApiError) {
        return error.statusCode === null || error.statusCode >= 500;
    }

    return error instanceof TypeError;
};

export const shouldRetryQuery = (failureCount: number, error: unknown) => {
    return failureCount < MAX_QUERY_RETRIES && isTransientError(error);
};
