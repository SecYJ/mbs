import { apiClient } from "@/lib/api-client";

export async function signOut() {
    await apiClient.post("auth/sign-out");
}
