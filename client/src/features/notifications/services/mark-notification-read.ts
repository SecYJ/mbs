import { apiClient } from "@/lib/api-client";

export const markNotificationRead = async (notificationId: string) => {
    await apiClient.patch(`notifications/${notificationId}`);
};
