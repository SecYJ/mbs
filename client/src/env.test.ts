import { afterEach, describe, expect, it, vi } from "vitest";

afterEach(() => {
    vi.unstubAllEnvs();
    vi.resetModules();
});

describe("client env", () => {
    it("uses the configured API version", async () => {
        vi.stubEnv("VITE_API_VERSION", "v2");

        const { env } = await import("./env");

        expect(env.VITE_API_VERSION).toBe("v2");
    });

    it("defaults the API version to v1 when it is missing or empty", async () => {
        vi.stubEnv("VITE_API_VERSION", "");

        const { env } = await import("./env");

        expect(env.VITE_API_VERSION).toBe("v1");
    });

    it("does not expose server-only variables", async () => {
        vi.stubEnv("DATABASE_URL", "postgresql://example");

        const { env } = await import("./env");

        expect(env).not.toHaveProperty("DATABASE_URL");
    });
});
