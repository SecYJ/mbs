import type { QueryClient } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { HeadContent, Outlet, createRootRouteWithContext } from "@tanstack/react-router";

import { DefaultError } from "@/components/DefaultError";
import { NotFound } from "@/components/NotFound";
import { PersistentClientStoreHydrator } from "@/stores/PersistentClientStoreHydrator";

type MyRouterContext = {
    queryClient: QueryClient;
};

function RootLayout() {
    return (
        <>
            <HeadContent />
            <PersistentClientStoreHydrator />
            <Outlet />
            <ReactQueryDevtools buttonPosition="bottom-left" />
        </>
    );
}

// react-doctor-disable-next-line react-doctor/only-export-components -- TanStack file routes must export Route.
export const Route = createRootRouteWithContext<MyRouterContext>()({
    head: () => {
        return {
            meta: [{ title: "Meridian" }],
        };
    },
    component: RootLayout,
    notFoundComponent: NotFound,
    errorComponent: DefaultError,
});
