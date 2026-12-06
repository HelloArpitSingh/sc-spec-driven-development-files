import { Layout } from "../components/Layout.js";
import type { Agent, Ailment, Appointment, DashboardCounts } from "../db/queries.js";

export interface DashboardProps {
  counts: DashboardCounts;
  agents: Agent[];
  ailments: (Ailment & { agentCount: number })[];
  appointments: Appointment[];
}

export function DashboardPage({ counts, agents, ailments, appointments }: DashboardProps) {
  return (
    <Layout>
      <h1>Staff dashboard</h1>
      <ul class="stats" aria-label="Summary">
        <li><span class="stat-value">{counts.agents}</span><span>Agents</span></li>
        <li><span class="stat-value">{counts.openAppointments}</span><span>Open appointments</span></li>
        <li><span class="stat-value">{counts.ailmentsInFlight}</span><span>Ailments in flight</span></li>
      </ul>

      <h2>Appointments</h2>
      {appointments.length === 0 ? <p>No appointments yet.</p> : (
        <div class="table-wrap"><table>
          <thead><tr><th>Agent</th><th>Therapist</th><th>When</th><th>Status</th></tr></thead>
          <tbody>
            {appointments.map((a) => (
              <tr><td><a href={`/appointments/${a.id}`}>{a.agent_name}</a></td><td>{a.therapist_name}</td>
                <td>{a.scheduled_at.replace("T", " ")}</td><td>{a.status}</td></tr>
            ))}
          </tbody>
        </table></div>
      )}

      <h2>Agents</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Name</th><th>Model</th><th>Status</th></tr></thead>
        <tbody>
          {agents.map((a) => (
            <tr><td><a href={`/agents/${a.id}`}>{a.name}</a></td><td>{a.model_type}</td><td>{a.status}</td></tr>
          ))}
        </tbody>
      </table></div>

      <h2>Ailments</h2>
      <div class="table-wrap"><table>
        <thead><tr><th>Ailment</th><th>Agents affected</th></tr></thead>
        <tbody>
          {ailments.map((a) => (<tr><td>{a.name}</td><td>{a.agentCount}</td></tr>))}
        </tbody>
      </table></div>
    </Layout>
  );
}
