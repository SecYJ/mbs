import { apiClient } from "@/lib/api-client";

type RequestPasswordResetInput = {
    email: string;
};

export async function requestPasswordReset({ email }: RequestPasswordResetInput) {
    await apiClient.post("auth/request-password-reset", {
        credentials: "omit",
        json: { email },
    });

    return { dispatched: true };
}
