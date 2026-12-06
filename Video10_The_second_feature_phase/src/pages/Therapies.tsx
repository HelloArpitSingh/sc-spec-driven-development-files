import { Layout } from "../components/Layout";
import type { Therapy } from "../db/queries";

export function TherapiesPage({ therapies }: { therapies: Therapy[] }) {
  return (
    <Layout>
      <h1>Therapies</h1>
      <ul class="cards">
        {therapies.map((t) => (
          <li><h2>{t.name}</h2><p>{t.description}</p></li>
        ))}
      </ul>
    </Layout>
  );
}
