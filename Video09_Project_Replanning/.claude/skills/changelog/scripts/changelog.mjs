#!/usr/bin/env node
// Maintain CHANGELOG.md (in the current directory) from git commits that touch this directory.
// Creates the file from the full history, or adds commits on/after the newest recorded date.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const FILE = "CHANGELOG.md";
const DATE_HEADING = /^## (\d{4}-\d{2}-\d{2})\s*$/;

/** Commits touching the current directory, newest first, as Map<date, subject[]>. */
function gitLog() {
  const out = execFileSync(
    "git",
    ["log", "--no-merges", "--date=short", "--format=%ad%x09%s", "--", "."],
    { encoding: "utf8" },
  );
  const byDate = new Map();
  for (const line of out.split(/\r?\n/)) {
    const [date, ...rest] = line.split("\t");
    const subject = rest.join("\t").trim();
    if (!date || !subject) continue;
    if (!byDate.has(date)) byDate.set(date, []);
    byDate.get(date).push(subject);
  }
  return byDate;
}

const section = (date, subjects) => [`## ${date}`, "", ...subjects.map((s) => `- ${s}`), ""];

function create(byDate) {
  const lines = ["# Changelog", ""];
  for (const [date, subjects] of byDate) lines.push(...section(date, subjects));
  writeFileSync(FILE, lines.join("\n"));
  const total = [...byDate.values()].reduce((n, s) => n + s.length, 0);
  console.log(`Created ${FILE}: ${total} entries across ${byDate.size} date(s).`);
}

function update(byDate) {
  const lines = readFileSync(FILE, "utf8").split(/\r?\n/);
  const headings = lines
    .map((text, index) => ({ index, date: DATE_HEADING.exec(text)?.[1] }))
    .filter((h) => h.date);
  const newest = headings.map((h) => h.date).sort().at(-1);

  const added = [];
  // Oldest first, so each insertion lands correctly relative to those already placed.
  const dates = [...byDate.keys()].filter((d) => !newest || d >= newest).sort();
  for (const date of dates) {
    const subjects = byDate.get(date);
    const current = lines
      .map((text, index) => ({ index, date: DATE_HEADING.exec(text)?.[1] }))
      .filter((h) => h.date);
    const existing = current.find((h) => h.date === date);

    if (existing) {
      let end = lines.findIndex((l, i) => i > existing.index && l.startsWith("## "));
      if (end === -1) end = lines.length;
      const present = new Set(
        lines.slice(existing.index, end).filter((l) => l.startsWith("- ")).map((l) => l.slice(2).trim()),
      );
      const fresh = subjects.filter((s) => !present.has(s));
      if (fresh.length) {
        lines.splice(existing.index + 2, 0, ...fresh.map((s) => `- ${s}`));
        added.push(...fresh);
      }
    } else {
      // Insert before the first section that is older; otherwise append.
      const older = current.find((h) => h.date < date);
      const at = older ? older.index : lines.length;
      lines.splice(at, 0, ...section(date, subjects));
      added.push(...subjects);
    }
  }

  if (!added.length) {
    console.log(`No new commits since ${newest ?? "the start"} — ${FILE} is up to date.`);
    return;
  }
  writeFileSync(FILE, lines.join("\n").replace(/\n{3,}/g, "\n\n").replace(/\n*$/, "\n"));
  console.log(`Added ${added.length} entr${added.length === 1 ? "y" : "ies"} to ${FILE}:`);
  for (const s of added) console.log(`  - ${s}`);
}

const byDate = gitLog();
if (byDate.size === 0) {
  console.log("No commits found for this directory — nothing to write.");
} else if (existsSync(FILE)) {
  update(byDate);
} else {
  create(byDate);
}
