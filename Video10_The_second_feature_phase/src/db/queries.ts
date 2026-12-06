import type { Db } from "./index";

export interface Agent { id: number; name: string; model_type: string; status: string }
export interface Ailment { id: number; name: string; description: string }
export interface Therapy { id: number; name: string; description: string }
export interface Therapist { id: number; name: string; specialty: string }
export interface Appointment {
  id: number; agent_id: number; therapist_id: number; scheduled_at: string; status: string;
  agent_name: string; therapist_name: string;
}

export const listAgents = (db: Db) =>
  db.prepare("SELECT * FROM agents ORDER BY name").all() as Agent[];

export const getAgent = (db: Db, id: number) =>
  db.prepare("SELECT * FROM agents WHERE id = ?").get(id) as Agent | undefined;

export const ailmentsForAgent = (db: Db, agentId: number) =>
  db.prepare(
    "SELECT a.* FROM ailments a JOIN agent_ailments aa ON aa.ailment_id = a.id WHERE aa.agent_id = ? ORDER BY a.name",
  ).all(agentId) as Ailment[];

export const listAilments = (db: Db) =>
  db.prepare("SELECT * FROM ailments ORDER BY name").all() as Ailment[];

export const agentsForAilment = (db: Db, ailmentId: number) =>
  db.prepare(
    "SELECT ag.* FROM agents ag JOIN agent_ailments aa ON aa.agent_id = ag.id WHERE aa.ailment_id = ? ORDER BY ag.name",
  ).all(ailmentId) as Agent[];

export const listTherapies = (db: Db) =>
  db.prepare("SELECT * FROM therapies ORDER BY name").all() as Therapy[];

export const therapiesForAilment = (db: Db, ailmentId: number) =>
  db.prepare(
    "SELECT t.* FROM therapies t JOIN ailment_therapies at ON at.therapy_id = t.id WHERE at.ailment_id = ? ORDER BY t.name",
  ).all(ailmentId) as Therapy[];

export const listTherapists = (db: Db) =>
  db.prepare("SELECT * FROM therapists ORDER BY name").all() as Therapist[];

export const getTherapist = (db: Db, id: number) =>
  db.prepare("SELECT * FROM therapists WHERE id = ?").get(id) as Therapist | undefined;

const APPT_SELECT = `SELECT ap.*, ag.name AS agent_name, th.name AS therapist_name
  FROM appointments ap JOIN agents ag ON ag.id = ap.agent_id JOIN therapists th ON th.id = ap.therapist_id`;

export const listAppointments = (db: Db) =>
  db.prepare(`${APPT_SELECT} ORDER BY ap.scheduled_at`).all() as Appointment[];

export const getAppointment = (db: Db, id: number) =>
  db.prepare(`${APPT_SELECT} WHERE ap.id = ?`).get(id) as Appointment | undefined;

export function createAppointment(db: Db, agentId: number, therapistId: number, scheduledAt: string): number {
  const info = db
    .prepare("INSERT INTO appointments (agent_id, therapist_id, scheduled_at) VALUES (?, ?, ?)")
    .run(agentId, therapistId, scheduledAt);
  return Number(info.lastInsertRowid);
}

export interface DashboardCounts { agents: number; openAppointments: number; ailmentsInFlight: number }

export function dashboardCounts(db: Db): DashboardCounts {
  const one = (sql: string) => (db.prepare(sql).get() as { n: number }).n;
  return {
    agents: one("SELECT COUNT(*) AS n FROM agents"),
    openAppointments: one("SELECT COUNT(*) AS n FROM appointments WHERE status = 'scheduled'"),
    ailmentsInFlight: one("SELECT COUNT(DISTINCT ailment_id) AS n FROM agent_ailments"),
  };
}

export interface BookingInput { therapistId?: string; scheduledAt?: string }
export interface BookingErrors { therapistId?: string; scheduledAt?: string }

/** Validate booking input. Returns errors (empty when valid). */
export function validateBooking(db: Db, input: BookingInput, now = new Date()): BookingErrors {
  const errors: BookingErrors = {};
  const tid = Number(input.therapistId);
  if (!input.therapistId || !Number.isInteger(tid) || !getTherapist(db, tid)) {
    errors.therapistId = "Please choose a therapist.";
  }
  const when = input.scheduledAt ? new Date(input.scheduledAt) : undefined;
  if (!input.scheduledAt || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(input.scheduledAt) || Number.isNaN(when?.getTime())) {
    errors.scheduledAt = "Please choose a valid date and time.";
  } else if (when!.getTime() <= now.getTime()) {
    errors.scheduledAt = "The appointment must be in the future.";
  }
  return errors;
}
