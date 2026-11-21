import { apiClient } from "@/lib/api-client";

type ResetPasswordInput = {
    newPassword: string;
    token: string;
};

export async function resetPassword({ newPassword, token }: ResetPasswordInput) {
    await apiClient.post("auth/reset-password", { json: { newPassword, token } });
}
