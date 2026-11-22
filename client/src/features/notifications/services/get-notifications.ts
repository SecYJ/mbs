import { z } from "zod";

import type { NotificationFilter } from "@/features/notifications/schemas/notificationSchema";
import { apiClient } from "@/lib/api-client";

const notificationsSchema = z.object({
    items: z
        .object({
            id: z.string(),
            bookingId: z.string().nullable(),
            message: z.string(),
            status: z.enum(["read", "unread", "pending"]),
            createdAt: z.string(),
            booking: z
                .object({
                    id: z.string(),
                    title: z.string(),
                    startTime: z.string(),
                    endTime: z.string(),
                })
                .nullable(),
            room: z
                .object({
                    name: z.string(),
                    location: z.string(),
                })
                .nullable(),
        })
        .array(),
    totalCount: z.number(),
    unreadCount: z.number(),
});

export type NotificationsData = z.infer<typeof notificationsSchema>;
export type NotificationItem = NotificationsData["items"][number];

export const getNotifications = async (filter: NotificationFilter | undefined, signal?: AbortSignal) => {
    const searchParams = filter === "unread" ? { filter } : undefined;

    const payload = await apiClient.get("notifications", { searchParams, signal }).json();

    return notificationsSchema.parse(payload);
};
