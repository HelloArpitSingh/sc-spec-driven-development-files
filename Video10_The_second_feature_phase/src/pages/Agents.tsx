import { Layout } from "../components/Layout.js";
import type { Agent, Ailment, Therapist, Therapy } from "../db/queries.js";
import type { BookingErrors } from "../db/queries.js";
import { DataTable } from "../components/DataTable.js";

export function AgentsPage({ agents }: { agents: Agent[] }) {
  return (
    <Layout title="Agents" path="/agents">
      <h1>Agents</h1>
      <AgentsTable agents={agents} label="All agents" />
    </Layout>
  );
}

export function AgentsTable({ agents, label }: { agents: Agent[]; label: string }) {
  if (agents.length === 0) return <p>No agents are registered yet.</p>;
  return (
    <DataTable label={label} headers={["Name", "Model", "Status"]}>
      {agents.map((a) => (
        <tr><td><a href={`/agents/${a.id}`}>{a.name}</a></td><td>{a.model_type}</td><td>{a.status}</td></tr>
      ))}
    </DataTable>
  );
}

export interface AgentDetailProps {
  agent: Agent;
  ailments: (Ailment & { therapies: Therapy[] })[];
  therapists: Therapist[];
  errors?: BookingErrors;
  values?: { therapistId?: string; scheduledAt?: string };
}

export function AgentDetailPage({ agent, ailments, therapists, errors = {}, values = {} }: AgentDetailProps) {
  return (
    <Layout title={agent.name} path="/agents">
      <h1>{agent.name}</h1>
      <dl>
        <dt>Model type</dt><dd>{agent.model_type}</dd>
        <dt>Current status</dt><dd>{agent.status}</dd>
      </dl>
      <h2>Presenting complaints</h2>
      {ailments.length === 0 ? (
        <p>No complaints on file.</p>
      ) : (
        <ul>
          {ailments.map((a) => (
            <li>
              <strong>{a.name}</strong>
              {a.therapies.length > 0 && <span> — recommended: {a.therapies.map((t) => t.name).join(", ")}</span>}
            </li>
          ))}
        </ul>
      )}
      <h2>Book an appointment</h2>
      <form id="book" method="post" action={`/agents/${agent.id}/appointments#book`} novalidate>
        <div class="field">
          <label for="therapistId">Therapist</label>
          <select id="therapistId" name="therapistId" aria-invalid={errors.therapistId ? "true" : undefined}
            aria-describedby={errors.therapistId ? "therapistId-error" : undefined}>
            <option value="">Choose a therapist…</option>
            {therapists.map((t) => (
              <option value={String(t.id)} selected={values.therapistId === String(t.id)}>
                {t.name} — {t.specialty}
              </option>
            ))}
          </select>
          {errors.therapistId && <p class="error" id="therapistId-error"><strong>Error:</strong> {errors.therapistId}</p>}
        </div>
        <div class="field">
          <label for="scheduledAt">Date and time</label>
          <input id="scheduledAt" name="scheduledAt" type="datetime-local" value={values.scheduledAt ?? ""}
            aria-invalid={errors.scheduledAt ? "true" : undefined}
            aria-describedby={errors.scheduledAt ? "scheduledAt-error" : undefined} />
          {errors.scheduledAt && <p class="error" id="scheduledAt-error"><strong>Error:</strong> {errors.scheduledAt}</p>}
        </div>
        <button type="submit">Book appointment</button>
      </form>
    </Layout>
  );
}
