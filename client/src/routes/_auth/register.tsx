import { createFileRoute } from "@tanstack/react-router";

import { RegisterForm } from "@/features/register/components/RegisterForm";
import { RegisterShell } from "@/features/register/components/RegisterShell";
import { redirectAuthenticatedUser } from "@/lib/session";

export const Route = createFileRoute("/_auth/register")({
    beforeLoad: redirectAuthenticatedUser,
    head: () => {
        return {
            meta: [{ title: "Register | Meridian" }],
        };
    },
    component: () => {
        return (
            <RegisterShell>
                <RegisterForm />
            </RegisterShell>
        );
    },
});
