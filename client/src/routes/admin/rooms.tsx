import { createFileRoute, stripSearchParams } from "@tanstack/react-router";

import { AdminError } from "@/features/admin/components/AdminError";
import { AdminPending } from "@/features/admin/components/AdminPending";
import { RoomsPage } from "@/features/admin/pages/RoomsPage";
import { roomsSearchDefaults, roomsSearchSchema } from "@/features/admin/schema/rooms-search.schema";
import { adminQueries } from "@/features/admin/services/admin.queries";

export const Route = createFileRoute("/admin/rooms")({
    validateSearch: roomsSearchSchema,
    search: {
        middlewares: [stripSearchParams(roomsSearchDefaults)],
    },
    loaderDeps: (deps) => {
        const { q, sort, status } = deps.search;

        return { status, sort, q };
    },
    loader: ({ context: { queryClient }, deps }) => {
        queryClient.query({ ...adminQueries.rooms.list(deps), staleTime: "static" });
    },
    head: () => {
        return {
            meta: [{ title: "Admin Rooms | Meridian" }],
        };
    },
    component: RoomsPage,
    pendingComponent: AdminPending,
    errorComponent: AdminError,
});
