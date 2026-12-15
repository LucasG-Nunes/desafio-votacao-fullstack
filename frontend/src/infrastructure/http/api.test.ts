import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("api", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("deve usar VITE_API_URL como base quando definida", async () => {
    vi.stubEnv("VITE_API_URL", "https://api.exemplo.com");

    const { api } = await import("@/infrastructure/http/api");

    expect(api.defaults.baseURL).toBe("https://api.exemplo.com/api/v1");
  });

  it("deve usar o backend local quando VITE_API_URL estiver vazia", async () => {
    vi.stubEnv("VITE_API_URL", "");

    const { api } = await import("@/infrastructure/http/api");

    expect(api.defaults.baseURL).toBe("http://localhost:8080/api/v1");
  });
});
