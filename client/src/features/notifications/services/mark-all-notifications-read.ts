import { apiClient } from "@/lib/api-client";

export const markAllNotificationsRead = async () => {
    await apiClient.patch("notifications");
};
