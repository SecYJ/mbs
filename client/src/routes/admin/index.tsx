import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/admin/")({
    beforeLoad: () => {
        throw redirect({ to: "/admin/rooms" });
    },
    head: () => {
        return {
            meta: [{ title: "Admin | Meridian" }],
        };
    },
});
