import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";

import { signOut as requestSignOut } from "@/features/auth/services/sign-out";
import { endSession } from "@/lib/session";
import { broadcastSessionSignOut } from "@/lib/session-broadcast";

export const useSignOut = () => {
    const navigate = useNavigate();

    const {
        mutate: signOut,
        error,
        isPending,
    } = useMutation({
        mutationFn: requestSignOut,
        onSuccess: async (_data, _variables, _onMutateResult, context) => {
            broadcastSessionSignOut();
            await endSession(context.client, () => navigate({ to: "/login", replace: true }));
        },
    });

    return {
        error: error ? (error instanceof Error ? error.message : "Unable to sign out.") : null,
        isPending,
        signOut,
    };
};
