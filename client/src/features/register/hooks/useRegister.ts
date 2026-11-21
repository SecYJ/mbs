import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { authQueries } from "@/features/auth/services/auth.queries";
import { signUp } from "@/features/auth/services/sign-up";
import { registerSchema } from "@/features/register/schema/register.schema";

export const useRegister = () => {
    const form = useForm({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            name: "",
            email: "",
            password: "",
            confirmPassword: "",
        },
    });

    const navigate = useNavigate();

    const { mutate: submitRegister, isPending } = useMutation({
        mutationFn: signUp,
        onSuccess: async (_data, _values, _onMutateResult, context) => {
            context.client.removeQueries(authQueries.session());
            await navigate({ to: "/bookings" });
        },
        onError: (error) => {
            form.setError("root", { message: error.message });
        },
    });

    const onSubmit = form.handleSubmit((values) => {
        form.clearErrors("root");
        submitRegister({
            email: values.email,
            name: values.name,
            password: values.password,
        });
    });

    return { form, onSubmit, isPending };
};
