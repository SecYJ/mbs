import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { updateRoomSchema } from "@/features/admin/schema/room.schema";
import { adminQueries } from "@/features/admin/services/admin.queries";
import { updateRoom } from "@/features/admin/services/update-room";
import { invalidateBookingQueries } from "@/features/bookings/utils/invalidation";

type Props = {
    roomId: string;
    name: string;
    location: string;
    capacity: number;
    maxBookingDurationHours: number;
    available: boolean;
};

export const useUpdateRoom = (defaults: Props) => {
    const router = useRouter();
    const form = useForm({
        resolver: zodResolver(updateRoomSchema),
        values: defaults,
    });

    const { mutate: submit, isPending } = useMutation({
        mutationFn: updateRoom,
        onSuccess: async (_1, _2, _3, context) => {
            await Promise.all([
                context.client.invalidateQueries({ queryKey: adminQueries.rooms.all() }),
                invalidateBookingQueries(context.client),
            ]);

            router.invalidate();

            toast.success("Room updated");
        },
        onError: (error) => {
            const message = error.message || "Failed to update room";
            form.setError("root", { message });
            toast.error(message);
        },
    });

    const onSubmit = form.handleSubmit((values) => submit(values));

    return { form, onSubmit, isPending };
};
