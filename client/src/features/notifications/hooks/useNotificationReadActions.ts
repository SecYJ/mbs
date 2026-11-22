import { useMutation } from "@tanstack/react-query";
import { produce } from "immer";

import { type NotificationFilter } from "@/features/notifications/schemas/notificationSchema";
import type { NotificationsData } from "@/features/notifications/services/get-notifications";
import { markAllNotificationsRead } from "@/features/notifications/services/mark-all-notifications-read";
import { markNotificationRead } from "@/features/notifications/services/mark-notification-read";
import { notificationQueries } from "@/features/notifications/services/notifications.queries";

export const useNotificationReadActions = (filter: NotificationFilter) => {
    const markNotificationReadMutation = useMutation({
        mutationFn: markNotificationRead,
        onMutate: async (notificationId, context) => {
            await context.client.cancelQueries(notificationQueries.list(filter));

            const previousNotifications = context.client.getQueryData(notificationQueries.list(filter).queryKey);

            if (previousNotifications) {
                context.client.setQueryData(
                    notificationQueries.list(filter).queryKey,
                    produce(previousNotifications, (draft) => {
                        draft.unreadCount -= 1;

                        const notification = draft.items.find((item) => {
                            return item.id === notificationId;
                        });

                        if (notification) {
                            notification.status = "read";
                        }
                    }),
                );
            }

            return { previousNotifications };
        },
        onSettled: (_data, error, _variables, onMutateResult, context) => {
            if (error && onMutateResult?.previousNotifications) {
                context.client.setQueryData<NotificationsData>(
                    notificationQueries.list(filter).queryKey,
                    onMutateResult.previousNotifications,
                );
            }

            return context.client.invalidateQueries({ queryKey: notificationQueries.all() });
        },
    });

    const markAllNotificationsReadMutation = useMutation({
        mutationFn: markAllNotificationsRead,
        onMutate: async (_variables, context) => {
            await context.client.cancelQueries({ queryKey: notificationQueries.all() });

            const previousNotifications = context.client.getQueriesData<NotificationsData>({
                queryKey: notificationQueries.all(),
            });

            context.client.setQueriesData<NotificationsData>({ queryKey: notificationQueries.all() }, (data) =>
                data
                    ? produce(data, (draft) => {
                          draft.unreadCount = 0;

                          draft.items.forEach((notification) => {
                              notification.status = "read";
                          });
                      })
                    : data,
            );

            return { previousNotifications };
        },
        onSettled: (_data, error, _variables, onMutateResult, context) => {
            if (error && onMutateResult?.previousNotifications) {
                onMutateResult.previousNotifications.forEach(([queryKey, data]) => {
                    context.client.setQueryData(queryKey, data);
                });
            }

            return context.client.invalidateQueries({ queryKey: notificationQueries.all() });
        },
    });

    const markAsRead = (notificationId: string) => {
        markNotificationReadMutation.mutate(notificationId);
    };

    const markAllAsRead = () => markAllNotificationsReadMutation.mutate();

    return {
        markAsRead,
        markAllAsRead,
        isMarkingRead: markNotificationReadMutation.isPending,
        isMarkingAllRead: markAllNotificationsReadMutation.isPending,
    };
};
