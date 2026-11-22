import { apiClient } from "@/lib/api-client";

type ResetPasswordInput = {
    newPassword: string;
    token: string;
};

export const resetPassword = async ({ newPassword, token }: ResetPasswordInput) => {
    await apiClient.post("auth/reset-password", { json: { newPassword, token } });
};
