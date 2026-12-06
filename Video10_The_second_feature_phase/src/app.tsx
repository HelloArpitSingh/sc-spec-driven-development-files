import { Hono } from "hono";
import { serveStatic } from "@hono/node-server/serve-static";
import type { Db } from "./db";
import { getDb } from "./db";
import * as q from "./db/queries";
import { Home } from "./pages/Home";
import { AgentsPage, AgentDetailPage } from "./pages/Agents";
import { AilmentsPage } from "./pages/Ailments";
import { TherapiesPage } from "./pages/Therapies";
import { AppointmentPage } from "./pages/Appointment";
import { DashboardPage } from "./pages/Dashboard";

const parseId = (v: string): number | undefined => (/^\d+$/.test(v) ? Number(v) : undefined);

export function createApp(getDatabase: () => Db) {
  const app = new Hono();

  app.use("/static/*", serveStatic({ root: "./" }));

  app.get("/", (c) => c.html(<Home />));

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
        ailments={q.listAilments(db).map((a) => ({ ...a, agentCount: q.agentsForAilment(db, a.id).length }))}
        appointments={q.listAppointments(db)}
      />,
    );
  });

  return app;
}

const app = createApp(getDb);
export default app;
