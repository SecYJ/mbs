import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";

import { authQueries } from "@/features/auth/services/auth.queries";
import { signIn } from "@/features/auth/services/sign-in";
import { loginSchema } from "@/features/login/schema/login.schema";

export const useLogin = () => {
    const form = useForm({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            email: "",
            password: "",
        },
    });

    const navigate = useNavigate();

    const { mutate: submitLogin, isPending } = useMutation({
        mutationFn: signIn,
        onSuccess: async (_data, _values, _onMutateResult, context) => {
            context.client.removeQueries(authQueries.session());
            await navigate({ to: "/bookings" });
        },
        onError: (error) => {
            form.setError("root", {
                message: error.message,
            });
        },
    });

    const onSubmit = form.handleSubmit((values) => {
        form.clearErrors("root");
        submitLogin(values);
    });

    return { form, onSubmit, isPending };
};
