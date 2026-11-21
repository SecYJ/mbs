import { useMutation } from "@tanstack/react-query";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { toast } from "sonner";

import { roomsSearchDefaults } from "@/features/admin/schema/rooms-search.schema";
import { adminQueries } from "@/features/admin/services/admin.queries";
import { deleteRoom as requestDeleteRoom } from "@/features/admin/services/delete-room";
import { invalidateBookingQueries } from "@/features/bookings/utils/invalidation";

export const useDeleteRoom = ({ roomId }: { roomId: string }) => {
    const navigate = useNavigate({ from: "/admin/rooms/$roomId" });
    const router = useRouter();

    const { mutate: deleteSelectedRoom, isPending } = useMutation({
        mutationFn: requestDeleteRoom,
        onSuccess: async (_1, _2, _3, context) => {
            context.client.removeQueries(adminQueries.rooms.detail(roomId));
            await Promise.all([
                context.client.invalidateQueries({ queryKey: adminQueries.rooms.lists() }),
                invalidateBookingQueries(context.client),
            ]);

            router.invalidate();
            toast.success("Room deleted");
            navigate({ to: "/admin/rooms", search: roomsSearchDefaults });
        },
        onError: (error) => {
            toast.error(error.message || "Failed to delete room");
        },
    });

    const deleteRoom = () => {
        deleteSelectedRoom(roomId);
    };

    return { deleteRoom, isPending };
};
