import { apiClient } from "@/lib/api-client";

type ChangePasswordInput = {
    currentPassword: string;
    newPassword: string;
};

export async function changePassword({ currentPassword, newPassword }: ChangePasswordInput) {
    await apiClient.post("auth/change-password", {
        json: { currentPassword, newPassword, revokeOtherSessions: true },
    });
}
