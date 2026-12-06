import { Layout } from "../components/Layout.js";
import { DataTable } from "../components/DataTable.js";
import { AgentsTable } from "./Agents.js";
import { capitalize, formatAppointmentTime } from "../format.js";
import type { Agent, Ailment, Appointment, DashboardCounts } from "../db/queries.js";

export interface DashboardProps {
  counts: DashboardCounts;
  agents: Agent[];
  ailments: (Ailment & { agentCount: number })[];
  appointments: Appointment[];
}

export function DashboardPage({ counts, agents, ailments, appointments }: DashboardProps) {
  return (
    <Layout title="Staff dashboard" path="/dashboard">
      <h1>Staff dashboard</h1>
      <ul class="stats" aria-label="Summary">
        <li><span class="stat-value">{counts.agents}</span><span>Agents</span></li>
        <li><span class="stat-value">{counts.openAppointments}</span><span>Open appointments</span></li>
        <li><span class="stat-value">{counts.ailmentsInFlight}</span><span>Ailments in flight</span></li>
      </ul>

      <h2>Appointments</h2>
      {appointments.length === 0 ? <p>No appointments yet.</p> : (
        <DataTable label="Appointments" headers={["Agent", "Therapist", "When", "Status"]}>
          {appointments.map((a) => (
            <tr>
              <td><a href={`/appointments/${a.id}`}>{a.agent_name}</a></td>
              <td>{a.therapist_name}</td>
              <td><time datetime={a.scheduled_at}>{formatAppointmentTime(a.scheduled_at)}</time></td>
              <td>{capitalize(a.status)}</td>
            </tr>
          ))}
        </DataTable>
      )}

      <h2>Agents</h2>
      <AgentsTable agents={agents} label="Agents" />

      <h2>Ailments</h2>
      {ailments.length === 0 ? <p>No ailments have been recorded yet.</p> : (
        <DataTable label="Ailments" headers={["Ailment", "Agents affected"]}>
          {ailments.map((a) => (<tr><td>{a.name}</td><td>{a.agentCount}</td></tr>))}
        </DataTable>
      )}
    </Layout>
  );
}
