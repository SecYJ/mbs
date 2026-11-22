import { apiClient } from "@/lib/api-client";

export const signOut = async () => {
    await apiClient.post("auth/sign-out");
};
