import { QueryClient, QueryObserver } from "@tanstack/react-query";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { authQueries } from "@/features/auth/services/auth.queries";
import { endSession } from "@/lib/session";

vi.mock("@/lib/api-client", () => ({ apiClient: {} }));

const sessionKey = authQueries.session().queryKey;
let client: QueryClient;

beforeEach(() => {
    client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
    client.setQueryData(sessionKey, { session: { id: "session-1" } } as never);
    client.setQueryData(["bookings", "calendar"], { cached: true });
});

afterEach(() => {
    client.clear();
});

describe("endSession", () => {
    it("marks the user signed out before leaving, then drops every other cached query", async () => {
        const sessionWhenNavigating = vi.fn();
        const goToLogin = vi.fn(async () => {
            sessionWhenNavigating(client.getQueryData(sessionKey));
            expect(client.getQueryData(["bookings", "calendar"])).toEqual({ cached: true });
        });

        await endSession(client, goToLogin);

        expect(sessionWhenNavigating).toHaveBeenCalledWith(null);
        expect(client.getQueryData(sessionKey)).toBeNull();
        expect(client.getQueryData(["bookings", "calendar"])).toBeUndefined();
    });

    it("cancels in-flight queries so they cannot repopulate the cache", async () => {
        const queryFn = vi.fn(() => new Promise<never>(() => {}));
        const observer = new QueryObserver(client, { queryKey: ["slow"], queryFn });
        const unsubscribe = observer.subscribe(() => {});
        await vi.waitFor(() => expect(queryFn).toHaveBeenCalledOnce());

        await endSession(client, async () => {
            expect(client.getQueryState(["slow"])?.fetchStatus).toBe("idle");
        });

        unsubscribe();
    });

    it("navigates once when several requests fail at the same time", async () => {
        const goToLogin = vi.fn(async () => {});

        await Promise.all([endSession(client, goToLogin), endSession(client, goToLogin)]);
        await endSession(client, goToLogin);

        expect(goToLogin).toHaveBeenCalledTimes(2);
    });
});
