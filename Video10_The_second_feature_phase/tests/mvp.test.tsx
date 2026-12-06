import { describe, it, expect, beforeEach } from "vitest";
import { createApp } from "../src/app";
import { openDb, type Db } from "../src/db";
import { migrate } from "../src/db/migrate";
import * as q from "../src/db/queries";
import Database from "better-sqlite3";

let db: Db;
let app: ReturnType<typeof createApp>;

beforeEach(() => {
  db = openDb(":memory:");
  app = createApp(() => db);
});

const future = () => new Date(Date.now() + 7 * 864e5).toISOString().slice(0, 16);
const form = (data: Record<string, string>) => ({
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams(data).toString(),
});

describe("migrations and seed", () => {
  it("creates all tables and seeds data", () => {
    expect(q.listAgents(db).length).toBeGreaterThanOrEqual(3);
    expect(q.listAilments(db).length).toBeGreaterThanOrEqual(3);
    expect(q.listTherapies(db).length).toBeGreaterThanOrEqual(3);
    expect(q.listTherapists(db).length).toBeGreaterThanOrEqual(2);
  });

  it("is idempotent", () => {
    expect(migrate(db)).toEqual([]);
  });

  it("applies to a bare database", () => {
    const bare = new Database(":memory:");
    expect(migrate(bare)).toHaveLength(3);
  });
});

describe("queries", () => {
  it("links agents to ailments and ailments to therapies", () => {
    const atlas = q.listAgents(db).find((a) => a.name === "Atlas")!;
    const ailments = q.ailmentsForAgent(db, atlas.id);
    expect(ailments.length).toBe(2);
    expect(q.therapiesForAilment(db, ailments[0].id).length).toBeGreaterThan(0);
    expect(q.agentsForAilment(db, ailments[0].id).map((a) => a.name)).toContain("Atlas");
  });

  it("validates bookings", () => {
    const t = String(q.listTherapists(db)[0].id);
    expect(q.validateBooking(db, { therapistId: t, scheduledAt: future() })).toEqual({});
    expect(q.validateBooking(db, {})).toHaveProperty("therapistId");
    expect(q.validateBooking(db, {})).toHaveProperty("scheduledAt");
    expect(q.validateBooking(db, { therapistId: "9999", scheduledAt: future() })).toHaveProperty("therapistId");
    expect(q.validateBooking(db, { therapistId: t, scheduledAt: "2000-01-01T10:00" })).toHaveProperty("scheduledAt");
    expect(q.validateBooking(db, { therapistId: t, scheduledAt: "garbage" })).toHaveProperty("scheduledAt");
  });
});

describe("pages", () => {
  it("GET /agents lists agents inside the layout", async () => {
    const res = await app.request("/agents");
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain("Atlas");
    expect(html).toContain('name="viewport"');
  });

  it("GET /agents/:id shows profile and complaints", async () => {
    const atlas = q.listAgents(db).find((a) => a.name === "Atlas")!;
    const res = await app.request(`/agents/${atlas.id}`);
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain("Claude Opus");
    expect(html).toContain("In treatment");
    expect(html).toContain("prompt fatigue");
    expect(html).toContain("Book an appointment");
  });

  it("returns 404 for unknown or invalid agent ids", async () => {
    expect((await app.request("/agents/9999")).status).toBe(404);
    expect((await app.request("/agents/abc")).status).toBe(404);
  });

  it("GET /ailments, /therapies and / respond", async () => {
    const ailments = await app.request("/ailments");
    expect(ailments.status).toBe(200);
    expect(await ailments.text()).toContain("context-window claustrophobia");
    const therapies = await app.request("/therapies");
    expect(therapies.status).toBe(200);
    expect(await therapies.text()).toContain("Context Spa Retreat");
  });

  it("nav links to all sections", async () => {
    const html = await (await app.request("/")).text();
    for (const href of ["/agents", "/ailments", "/therapies", "/dashboard"]) {
      expect(html).toContain(`href="${href}"`);
    }
  });
});

describe("booking", () => {
  const agentId = () => q.listAgents(db)[0].id;
  const therapistId = () => String(q.listTherapists(db)[0].id);

  it("valid booking redirects to confirmation", async () => {
    const res = await app.request(
      `/agents/${agentId()}/appointments`,
      form({ therapistId: therapistId(), scheduledAt: future() }),
    );
    expect(res.status).toBe(303);
    const location = res.headers.get("location")!;
    expect(location).toMatch(/^\/appointments\/\d+$/);
    const page = await app.request(location);
    expect(page.status).toBe(200);
    expect(await page.text()).toContain("Appointment confirmed");
  });

  it("rejects missing fields without creating a row", async () => {
    const res = await app.request(`/agents/${agentId()}/appointments`, form({}));
    expect(res.status).toBe(400);
    expect(await res.text()).toContain("Please choose a therapist.");
    expect(q.listAppointments(db)).toHaveLength(0);
  });

  it("rejects past datetime and unknown therapist", async () => {
    const past = await app.request(
      `/agents/${agentId()}/appointments`,
      form({ therapistId: therapistId(), scheduledAt: "2001-01-01T09:00" }),
    );
    expect(past.status).toBe(400);
    expect(await past.text()).toContain("must be in the future");
    const bad = await app.request(
      `/agents/${agentId()}/appointments`,
      form({ therapistId: "9999", scheduledAt: future() }),
    );
    expect(bad.status).toBe(400);
    expect(q.listAppointments(db)).toHaveLength(0);
  });

  it("404s for unknown agent and unknown appointment", async () => {
    const res = await app.request("/agents/9999/appointments", form({ therapistId: therapistId(), scheduledAt: future() }));
    expect(res.status).toBe(404);
    expect((await app.request("/appointments/9999")).status).toBe(404);
  });

  it("escapes user-supplied values on re-render", async () => {
    const res = await app.request(
      `/agents/${agentId()}/appointments`,
      form({ therapistId: "<script>x</script>", scheduledAt: "<b>" }),
    );
    expect(await res.text()).not.toContain("<script>x</script>");
  });
});

describe("dashboard", () => {
  it("shows counts and reflects a new appointment", async () => {
    const before = q.dashboardCounts(db);
    expect(before.agents).toBe(q.listAgents(db).length);
    expect(before.openAppointments).toBe(0);
    expect(before.ailmentsInFlight).toBeGreaterThan(0);

    await app.request(
      `/agents/${q.listAgents(db)[0].id}/appointments`,
      form({ therapistId: String(q.listTherapists(db)[0].id), scheduledAt: future() }),
    );
    expect(q.dashboardCounts(db).openAppointments).toBe(1);

    const res = await app.request("/dashboard");
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain("Staff dashboard");
    expect(html).toContain("Open appointments");
    expect(html).toContain('<span class="stat-value">1</span><span>Open appointments</span>');
  });
});
