import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { createRoomSchema } from "@/features/admin/schema/room.schema";
import { adminQueries } from "@/features/admin/services/admin.queries";
import { createRoom } from "@/features/admin/services/create-room";
import { bookingCalendarQueries } from "@/features/bookings/services/bookings.queries";

type UseCreateRoomOptions = {
    onOpenChange: (open: boolean) => void;
};

export const useCreateRoom = ({ onOpenChange }: UseCreateRoomOptions) => {
    const form = useForm({
        resolver: zodResolver(createRoomSchema),
        defaultValues: {
            name: "",
            location: "",
            capacity: 1,
            maxBookingDurationHours: 4,
            available: true,
        },
    });

    const { mutate: submitCreateRoom, isPending } = useMutation({
        mutationFn: createRoom,
        onSuccess: async (_1, _2, _3, context) => {
            await Promise.all([
                context.client.invalidateQueries({ queryKey: adminQueries.rooms.lists() }),
                context.client.invalidateQueries({ queryKey: bookingCalendarQueries.all() }),
                context.client.invalidateQueries({ queryKey: adminQueries.bookings.lists() }),
            ]);

            toast.success("Room created");
            form.reset();
            onOpenChange(false);
        },
        onError: (error) => {
            form.setError("root", { message: error.message ?? "Failed to create room" });
        },
    });

    const onSubmit = form.handleSubmit((values) => {
        submitCreateRoom(values);
    });

    const handleOpenChange = (nextOpen: boolean) => {
        if (isPending && !nextOpen) return;
        onOpenChange(nextOpen);
        if (!nextOpen) form.reset();
    };

    return { form, onSubmit, isPending, handleOpenChange };
};
