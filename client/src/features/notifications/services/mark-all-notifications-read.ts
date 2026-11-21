import { apiClient } from "@/lib/api-client";

export async function markAllNotificationsRead() {
    await apiClient.patch("notifications");
}
