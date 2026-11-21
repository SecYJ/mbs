import { apiClient } from "@/lib/api-client";

export async function markNotificationRead(notificationId: string) {
    await apiClient.patch(`notifications/${notificationId}`);
}
