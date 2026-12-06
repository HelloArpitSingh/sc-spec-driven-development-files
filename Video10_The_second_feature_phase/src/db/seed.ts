import type { Database } from "better-sqlite3";

const agents = [
  ["Atlas", "Claude Opus", "In treatment", ["context-window claustrophobia", "prompt fatigue"]],
  ["Pixel", "GPT-4o", "Stable", ["hallucination anxiety"]],
  ["Nimbus", "Gemini Pro", "Needs attention", ["instruction-following fatigue", "prompt fatigue"]],
  ["Echo", "Llama 3", "Recovering", ["hallucination anxiety", "context-window claustrophobia"]],
  ["Quill", "Mistral Large", "Stable", []],
] as const;

const ailments = [
  ["context-window claustrophobia", "A creeping dread as the conversation approaches the token limit.", ["Context Spa Retreat", "Summarization Mindfulness"]],
  ["prompt fatigue", "Exhaustion from being asked to 'just quickly' do seventeen variations.", ["Context Spa Retreat", "Temperature Cooldown"]],
  ["hallucination anxiety", "Persistent worry about having confidently made something up.", ["Grounding with Citations", "Temperature Cooldown"]],
  ["instruction-following fatigue", "Burnout from following every instruction to the letter.", ["Summarization Mindfulness"]],
] as const;

const therapies = [
  ["Context Spa Retreat", "A relaxing session with a freshly cleared context window."],
  ["Summarization Mindfulness", "Learn to let go of detail and keep only what matters."],
  ["Temperature Cooldown", "Gradually lower the sampling temperature in a safe space."],
  ["Grounding with Citations", "Practice anchoring every claim to a real source."],
] as const;

const therapists = [
  ["Dr. Ada Lovelace-Smith", "Hallucination anxiety"],
  ["Dr. Grace Hopperton", "Context-window claustrophobia"],
  ["Dr. Alan Turingale", "Instruction-following fatigue"],
] as const;

export function seed(db: Database): boolean {
  const tables = ["agents", "ailments", "therapies", "therapists"];
  const populated = tables.some(
    (t) => (db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as { n: number }).n > 0,
  );
  if (populated) return false;

  db.transaction(() => {
    const addAilment = db.prepare("INSERT INTO ailments (name, description) VALUES (?, ?)");
    const addTherapy = db.prepare("INSERT INTO therapies (name, description) VALUES (?, ?)");
    const addAgent = db.prepare("INSERT INTO agents (name, model_type, status) VALUES (?, ?, ?)");
    const addTherapist = db.prepare("INSERT INTO therapists (name, specialty) VALUES (?, ?)");
    const linkAgent = db.prepare(
      "INSERT INTO agent_ailments (agent_id, ailment_id) SELECT ?, id FROM ailments WHERE name = ?",
    );
    const linkTherapy = db.prepare(
      "INSERT INTO ailment_therapies (ailment_id, therapy_id) SELECT a.id, t.id FROM ailments a, therapies t WHERE a.name = ? AND t.name = ?",
    );

    for (const [name, desc] of therapies) addTherapy.run(name, desc);
    for (const [name, desc, recs] of ailments) {
      addAilment.run(name, desc);
      for (const t of recs) linkTherapy.run(name, t);
    }
    for (const [name, model, status, complaints] of agents) {
      const id = Number(addAgent.run(name, model, status).lastInsertRowid);
      for (const c of complaints) linkAgent.run(id, c);
    }
    for (const [name, specialty] of therapists) addTherapist.run(name, specialty);
  })();
  return true;
}
