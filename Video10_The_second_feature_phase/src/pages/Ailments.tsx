import { Layout } from "../components/Layout";
import type { Ailment, Therapy } from "../db/queries";

export function AilmentsPage({ ailments }: { ailments: (Ailment & { therapies: Therapy[] })[] }) {
  return (
    <Layout>
      <h1>Ailments</h1>
      <ul class="cards">
        {ailments.map((a) => (
          <li>
            <h2>{a.name}</h2>
            <p>{a.description}</p>
            <p class="subtle">
              Recommended therapies: {a.therapies.length ? a.therapies.map((t) => t.name).join(", ") : "none yet"}
            </p>
          </li>
        ))}
      </ul>
    </Layout>
  );
}
