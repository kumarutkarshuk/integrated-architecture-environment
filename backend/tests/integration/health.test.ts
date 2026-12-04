import request from "supertest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createApp } from "../../src/app.js";
import { prisma } from "../../src/db.js";
import { testAppConfig } from "../test-config.js";

const app = createApp(testAppConfig);

describe("health API", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("returns ok without auth", async () => {
    const response = await request(app).get("/health").expect(200);

    expect(response.body).toEqual({ status: "ok" });
  });

  it("checks the database without auth", async () => {
    const response = await request(app).get("/health/db").expect(200);

    expect(response.body).toEqual({ status: "ok", db: "ok" });
  });

  it("returns 503 when the database is unreachable", async () => {
    vi.spyOn(prisma, "$queryRaw").mockRejectedValueOnce(new Error("down"));

    const response = await request(app).get("/health/db").expect(503);

    expect(response.body).toEqual({ status: "error", db: "unreachable" });
  });
});
