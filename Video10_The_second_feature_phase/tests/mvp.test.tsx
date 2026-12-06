import { describe, it, expect, beforeEach } from "vitest";
import { createApp } from "../src/app";
import { openDb, type Db } from "../src/db";
import { migrate } from "../src/db/migrate";
import * as q from "../src/db/queries";
import Database from "better-sqlite3";
import { readdirSync } from "node:fs";
import { seed } from "../src/db/seed";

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
    const files = readdirSync("src/db/migrations").filter((f) => f.endsWith(".sql"));
    expect(migrate(bare)).toHaveLength(files.length);
  });
});

describe("seed guard", () => {
  it("does not reseed or throw when only some tables are populated", () => {
    db.exec("DELETE FROM agents");
    expect(seed(db)).toBe(false);
    expect(q.listAilments(db).length).toBeGreaterThan(0);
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
    // impossible dates and non-canonical shapes are rejected, not rolled over
    for (const bad of ["2099-02-31T10:00", "2099-13-01T10:00", "2099-01-01T25:00", "2099-01-01T10:00:00", "2099-01-01T10:00Z"]) {
      expect(q.validateBooking(db, { therapistId: t, scheduledAt: bad }), bad).toHaveProperty("scheduledAt");
    }
    expect(q.validateBooking(db, { therapistId: "1e0", scheduledAt: future() })).toHaveProperty("therapistId");
  });

  it("parses appointment times strictly", () => {
    expect(q.parseAppointmentTime("2099-02-28T10:30")?.getMinutes()).toBe(30);
    expect(q.parseAppointmentTime("2099-02-30T10:30")).toBeUndefined();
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
    expect(html).toContain("Context Spa Retreat"); // recommended therapy for a complaint
  });

  it("returns 404 for unknown or invalid agent ids", async () => {
    expect((await app.request("/agents/9999")).status).toBe(404);
    expect((await app.request("/agents/abc")).status).toBe(404);
  });

  it("GET /ailments, /therapies and / respond", async () => {
    const ailments = await app.request("/ailments");
    expect(ailments.status).toBe(200);
    const ailmentsHtml = await ailments.text();
    expect(ailmentsHtml).toContain("context-window claustrophobia");
    expect(ailmentsHtml).toContain("Recommended therapies: Context Spa Retreat, Summarization Mindfulness");
    const therapies = await app.request("/therapies");
    expect(therapies.status).toBe(200);
    expect(await therapies.text()).toContain("Context Spa Retreat");
  });

  it("home page has a single main landmark", async () => {
    const html = await (await app.request("/")).text();
    expect(html.match(/<main/g)).toHaveLength(1);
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
      form({ therapistId: "1", scheduledAt: '"><script>x</script>' }),
    );
    const html = await res.text();
    expect(res.status).toBe(400);
    expect(html).not.toContain("<script>x</script>");
    expect(html).toContain("&lt;script&gt;x&lt;/script&gt;");
  });

  it("links errors to their fields for assistive tech", async () => {
    const html = await (await app.request(`/agents/${agentId()}/appointments`, form({}))).text();
    expect(html).toContain('aria-describedby="therapistId-error"');
    expect(html).toContain('id="therapistId-error"');
    expect(html).toContain('aria-describedby="scheduledAt-error"');
  });

  it("rejects a second booking of the same therapist slot with 409", async () => {
    const when = future();
    const agents = q.listAgents(db);
    const first = await app.request(`/agents/${agents[0].id}/appointments`, form({ therapistId: therapistId(), scheduledAt: when }));
    expect(first.status).toBe(303);
    const second = await app.request(`/agents/${agents[1].id}/appointments`, form({ therapistId: therapistId(), scheduledAt: when }));
    expect(second.status).toBe(409);
    expect(await second.text()).toContain("already booked");
    expect(q.listAppointments(db)).toHaveLength(1);
  });

  it("allows the same slot again after the first booking is cancelled", async () => {
    const when = future();
    const id = q.createAppointment(db, q.listAgents(db)[0].id, Number(therapistId()), when);
    db.prepare("UPDATE appointments SET status = 'cancelled' WHERE id = ?").run(id);
    expect(q.createAppointment(db, q.listAgents(db)[1].id, Number(therapistId()), when)).toEqual(expect.any(Number));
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
    expect(html).toContain("Atlas"); // agents table
    expect(html).toContain("prompt fatigue"); // ailments table
    expect(html).toContain("/appointments/1"); // appointments table
    expect(html).toContain("Open appointments");
    expect(html).toContain('<span class="stat-value">1</span><span>Open appointments</span>');
  });
});

describe("UX polish", () => {
  const html = async (path: string) => (await app.request(path)).text();

  it("gives each page its own title", async () => {
    expect(await html("/agents")).toContain("<title>Agents – AgentClinic</title>");
    expect(await html("/dashboard")).toContain("<title>Staff dashboard – AgentClinic</title>");
    const atlas = q.listAgents(db).find((a) => a.name === "Atlas")!;
    expect(await html(`/agents/${atlas.id}`)).toContain("<title>Atlas – AgentClinic</title>");
    expect(await html("/")).toContain("<title>AgentClinic</title>");
  });

  it("marks the current page in the nav", async () => {
    const page = await html("/ailments");
    expect(page).toContain('href="/ailments" aria-current="page"');
    expect(page.match(/aria-current="page"/g)).toHaveLength(1);
    const agent = await html(`/agents/${q.listAgents(db)[0].id}`);
    expect(agent).toContain('href="/agents" aria-current="page"');
  });

  it("renders a styled 404 inside the layout", async () => {
    for (const path of ["/nope", "/agents/9999"]) {
      const res = await app.request(path);
      const body = await res.text();
      expect(res.status).toBe(404);
      expect(body).toContain("Page not found");
      expect(body).toContain("<nav");
    }
  });

  it("makes tables accessible: caption, scoped headers, focusable scroll region", async () => {
    const page = await html("/agents");
    expect(page).toContain('<caption class="visually-hidden">All agents</caption>');
    expect(page).toContain('<th scope="col">Name</th>');
    expect(page).toContain('role="region"');
    expect(page).toContain('tabindex="0"');
  });

  it("formats appointment times for people and keeps the machine value", async () => {
    const when = future();
    const id = q.createAppointment(db, q.listAgents(db)[0].id, q.listTherapists(db)[0].id, when) as number;
    const page = await html(`/appointments/${id}`);
    expect(page).toContain(`<time datetime="${when}">`);
    expect(page).not.toContain(when.replace("T", " "));
    expect(page).toContain("Scheduled");
  });

  it("shows empty states instead of empty tables", async () => {
    db.exec("DELETE FROM agent_ailments; DELETE FROM agents;");
    expect(await html("/agents")).toContain("No agents are registered yet.");
    db.exec("DELETE FROM ailment_therapies; DELETE FROM therapies;");
    expect(await html("/therapies")).toContain("No therapies are available yet.");
  });
});
