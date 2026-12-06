import { Layout } from "../components/Layout.js";
import type { Appointment } from "../db/queries.js";

export function AppointmentPage({ appointment: a }: { appointment: Appointment }) {
  return (
    <Layout>
      <h1>Appointment confirmed</h1>
      <p>
        <a href={`/agents/${a.agent_id}`}>{a.agent_name}</a> is booked with {a.therapist_name}.
      </p>
      <dl>
        <dt>When</dt><dd>{a.scheduled_at.replace("T", " ")}</dd>
        <dt>Status</dt><dd>{a.status}</dd>
        <dt>Reference</dt><dd>#{a.id}</dd>
      </dl>
    </Layout>
  );
}
