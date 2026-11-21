import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";

import { createUserSchema } from "@/features/admin/schema/user.schema";
import { adminQueries } from "@/features/admin/services/admin.queries";
import { createUser } from "@/features/admin/services/create-user";
import { bookingCalendarQueries } from "@/features/bookings/services/bookings.queries";

export const useCreateUser = ({ onSuccess }: { onSuccess: () => void }) => {
    const form = useForm({
        resolver: zodResolver(createUserSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
            role: "user" as const,
        },
    });

    const { mutate: submitCreateUser, isPending } = useMutation({
        mutationFn: createUser,
        onSuccess: async (_1, _2, _3, context) => {
            await Promise.all([
                context.client.invalidateQueries({ queryKey: adminQueries.users.lists() }),
                context.client.invalidateQueries({ ...bookingCalendarQueries.data(), exact: true }),
            ]);

            form.reset();
            onSuccess?.();
        },
        onError: (error) => {
            form.setError("root", { message: error.message ?? "Failed to create user" });
        },
    });

    const onSubmit = form.handleSubmit((values) => {
        submitCreateUser({
            name: values.name,
            email: values.email,
            password: values.password,
            role: values.role,
        });
    });

    return { form, onSubmit, isPending };
};
