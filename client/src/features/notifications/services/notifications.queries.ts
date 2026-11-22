import { queryOptions } from "@tanstack/react-query";

import { type NotificationFilter } from "@/features/notifications/schemas/notificationSchema";
import { getNotifications } from "@/features/notifications/services/get-notifications";

export const notificationQueries = {
    all: () => ["notifications"],
    list: (filter?: NotificationFilter) => {
        return queryOptions({
            queryKey: [...notificationQueries.all(), filter ?? "all"],
            queryFn: ({ signal }) => getNotifications(filter, signal),
        });
    },
};
