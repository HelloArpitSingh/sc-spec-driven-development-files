import { Layout } from "../components/Layout.js";
import type { Appointment } from "../db/queries.js";
import { capitalize, formatAppointmentTime } from "../format.js";

export function AppointmentPage({ appointment: a }: { appointment: Appointment }) {
  return (
    <Layout title={`Appointment #${a.id}`} path="/dashboard">
      <h1>Appointment confirmed</h1>
      <p>
        <a href={`/agents/${a.agent_id}`}>{a.agent_name}</a> is booked with {a.therapist_name}.
      </p>
      <dl>
        <dt>When</dt><dd><time datetime={a.scheduled_at}>{formatAppointmentTime(a.scheduled_at)}</time></dd>
        <dt>Status</dt><dd>{capitalize(a.status)}</dd>
        <dt>Reference</dt><dd>#{a.id}</dd>
      </dl>
    </Layout>
  );
}
