import ky, { isHTTPError, isNetworkError, isTimeoutError } from "ky";
import { z } from "zod";

import { env } from "@/env";
import { ApiError, SERVICE_UNAVAILABLE_MESSAGE } from "@/lib/api-error";

const apiErrorSchema = z.object({
    message: z.string().min(1),
});

export const apiClient = ky.create({
    prefix: `/api/${env.VITE_API_VERSION}`,
    retry: 0,
    hooks: {
        beforeError: [
            ({ error }) => {
                if (isHTTPError(error)) {
                    const { status } = error.response;

                    if (status >= 500) {
                        return new ApiError(SERVICE_UNAVAILABLE_MESSAGE, status, error.data);
                    }

                    const result = apiErrorSchema.safeParse(error.data);

                    return new ApiError(
                        result.success ? result.data.message : "The request could not be completed.",
                        status,
                        error.data,
                    );
                }

                if (isNetworkError(error) || isTimeoutError(error)) {
                    return new ApiError(SERVICE_UNAVAILABLE_MESSAGE, null, null);
                }

                return error;
            },
        ],
    },
});
