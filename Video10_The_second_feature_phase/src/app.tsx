import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";
import type { Db } from "./db/index.js";
import { getDb } from "./db/index.js";
import * as q from "./db/queries.js";
import { Home } from "./pages/Home.js";
import { AgentsPage, AgentDetailPage } from "./pages/Agents.js";
import { AilmentsPage } from "./pages/Ailments.js";
import { TherapiesPage } from "./pages/Therapies.js";
import { AppointmentPage } from "./pages/Appointment.js";
import { DashboardPage } from "./pages/Dashboard.js";
import { NotFoundPage } from "./pages/NotFound.js";

const parseId = (v: string): number | undefined => (/^\d+$/.test(v) ? Number(v) : undefined);

export function createApp(getDatabase: () => Db) {
  const app = new Hono();

  app.use("/static/*", serveStatic({ root: "./" }));

  app.get("/", (c) => c.html(<Home />));

  app.notFound((c) => c.html(<NotFoundPage />, 404));

  const detailProps = (db: Db, agent: q.Agent) => ({
    agent,
    ailments: q.ailmentsForAgent(db, agent.id).map((a) => ({ ...a, therapies: q.therapiesForAilment(db, a.id) })),
    therapists: q.listTherapists(db),
  });

  app.get("/agents", (c) => c.html(<AgentsPage agents={q.listAgents(getDatabase())} />));

  app.get("/agents/:id", (c) => {
    const db = getDatabase();
    const id = parseId(c.req.param("id"));
    const agent = id === undefined ? undefined : q.getAgent(db, id);
    if (!agent) return c.notFound();
    return c.html(<AgentDetailPage {...detailProps(db, agent)} />);
  });

  app.post("/agents/:id/appointments", async (c) => {
    const db = getDatabase();
    const id = parseId(c.req.param("id"));
    const agent = id === undefined ? undefined : q.getAgent(db, id);
    if (!agent) return c.notFound();
    const body = await c.req.parseBody();
    const values = {
      therapistId: typeof body.therapistId === "string" ? body.therapistId : undefined,
      scheduledAt: typeof body.scheduledAt === "string" ? body.scheduledAt : undefined,
    };
    const errors = q.validateBooking(db, values);
    if (Object.keys(errors).length > 0) {
      return c.html(<AgentDetailPage {...detailProps(db, agent)} errors={errors} values={values} />, 400);
    }
    const apptId = q.createAppointment(db, agent.id, Number(values.therapistId), values.scheduledAt!);
    if (apptId === "conflict") {
      const conflict = { scheduledAt: "That therapist is already booked at this time. Please choose another." };
      return c.html(<AgentDetailPage {...detailProps(db, agent)} errors={conflict} values={values} />, 409);
    }
    return c.redirect(`/appointments/${apptId}`, 303);
  });

  app.get("/appointments/:id", (c) => {
    const id = parseId(c.req.param("id"));
    const appointment = id === undefined ? undefined : q.getAppointment(getDatabase(), id);
    if (!appointment) return c.notFound();
    return c.html(<AppointmentPage appointment={appointment} />);
  });

  app.get("/ailments", (c) => {
    const db = getDatabase();
    const ailments = q.listAilments(db).map((a) => ({ ...a, therapies: q.therapiesForAilment(db, a.id) }));
    return c.html(<AilmentsPage ailments={ailments} />);
  });

  app.get("/therapies", (c) => c.html(<TherapiesPage therapies={q.listTherapies(getDatabase())} />));

  app.get("/dashboard", (c) => {
    const db = getDatabase();
    return c.html(
      <DashboardPage
        counts={q.dashboardCounts(db)}
        agents={q.listAgents(db)}
        ailments={q.listAilmentsWithAgentCount(db)}
        appointments={q.listAppointments(db)}
      />,
    );
  });

  return app;
}

const app = createApp(getDb);
export default app;
