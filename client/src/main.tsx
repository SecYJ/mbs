import "@/styles.css";
import { QueryClientProvider } from "@tanstack/react-query";
import { createRouter, parseSearchWith, RouterProvider, stringifySearchWith } from "@tanstack/react-router";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import invariant from "tiny-invariant";

import { AppPending } from "@/components/AppPending";
import { RouteError } from "@/components/RouteError";
import { createQueryClient } from "@/lib/query-client";
import { endSession } from "@/lib/session";
import { routeTree } from "@/routeTree.gen";

const queryClient = createQueryClient({
    onUnauthorized: () => {
        void endSession(queryClient, () => router.navigate({ to: "/login", replace: true }));
    },
});

const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    defaultPendingComponent: AppPending,
    defaultErrorComponent: RouteError,
    parseSearch: parseSearchWith((value) => {
        const trimmed = value.trim();
        const looksLikeJson = trimmed.startsWith("{") || trimmed.startsWith("[") || trimmed.startsWith('"');
        if (!looksLikeJson) return value;
        try {
            return JSON.parse(value);
        } catch {
            return value;
        }
    }),
    stringifySearch: stringifySearchWith((value) => JSON.stringify(value)),
});

declare module "@tanstack/react-router" {
    interface Register {
        router: typeof router;
    }
}

const rootElement = document.getElementById("app");

invariant(rootElement, "Missing #app root element");

createRoot(rootElement).render(
    <StrictMode>
        <QueryClientProvider client={queryClient}>
            <RouterProvider router={router} />
        </QueryClientProvider>
    </StrictMode>,
);
