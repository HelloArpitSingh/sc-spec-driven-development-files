import { Layout } from "../components/Layout.js";
import type { Therapy } from "../db/queries.js";

export function TherapiesPage({ therapies }: { therapies: Therapy[] }) {
  return (
    <Layout title="Therapies" path="/therapies">
      <h1>Therapies</h1>
      {therapies.length === 0 ? <p>No therapies are available yet.</p> : (
        <ul class="cards">
          {therapies.map((t) => (
            <li><h2>{t.name}</h2><p>{t.description}</p></li>
          ))}
        </ul>
      )}
    </Layout>
  );
}
