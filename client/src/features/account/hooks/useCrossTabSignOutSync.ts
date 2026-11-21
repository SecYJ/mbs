import { useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

import { endSession } from "@/lib/session";
import { subscribeToSessionSignOut } from "@/lib/session-broadcast";

export const useCrossTabSignOutSync = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();

    useEffect(() => {
        const clearSessionAndRedirect = () => {
            void endSession(queryClient, () => navigate({ to: "/login", replace: true }));
        };

        return subscribeToSessionSignOut(clearSessionAndRedirect);
    }, []);
};
