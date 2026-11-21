import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { AdminError } from "@/features/admin/components/AdminError";
import { AdminPending } from "@/features/admin/components/AdminPending";
import { RoomDetailsPage } from "@/features/admin/pages/RoomDetailsPage";
import { adminQueries } from "@/features/admin/services/admin.queries";

export const Route = createFileRoute("/admin/rooms_/$roomId")({
    params: z.object({
        roomId: z.uuid(),
    }),
    loader: ({ context: { queryClient }, params }) =>
        queryClient.query({ ...adminQueries.rooms.detail(params.roomId), staleTime: "static" }),
    head: ({ loaderData }) => {
        return {
            meta: [{ title: `${loaderData?.name ?? "Room Details"} | Meridian` }],
        };
    },
    component: RoomDetailsPage,
    pendingComponent: AdminPending,
    errorComponent: AdminError,
});
