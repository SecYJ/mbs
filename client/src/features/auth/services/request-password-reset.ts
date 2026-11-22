import { apiClient } from "@/lib/api-client";

type RequestPasswordResetInput = {
    email: string;
};

export const requestPasswordReset = async ({ email }: RequestPasswordResetInput) => {
    await apiClient.post("auth/request-password-reset", {
        credentials: "omit",
        json: { email },
    });

    return { dispatched: true };
};
