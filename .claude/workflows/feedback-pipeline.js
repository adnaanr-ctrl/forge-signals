export const meta = {
  name: 'feedback-pipeline',
  description: 'Fill area, type_priority and check for every row of a feedback CSV, in parallel batches',
  phases: [
    { title: 'Count', detail: 'how many rows' },
    { title: 'Tag', detail: 'area-tagger per batch' },
    { title: 'Triage', detail: 'triager per batch' },
    { title: 'Check', detail: 'row-checker per batch' },
    { title: 'Merge', detail: 'write output/feedback-filled.csv' },
  ],
}

const input = (typeof args === 'string' && args.trim()) ? args.trim() : 'inputs/feedback.csv'
const BATCH = 10

// 1. Count the data rows (the script itself can't read files)
phase('Count')
const info = await agent(`Read ${input}. How many data rows does it have, not counting the header?`, {
  label: 'count rows',
  schema: { type: 'object', required: ['rows'], properties: { rows: { type: 'integer' } } },
})
const batches = []
for (let start = 1; start <= info.rows; start += BATCH) {
  batches.push({ n: batches.length + 1, from: start, to: Math.min(start + BATCH - 1, info.rows) })
}
log(`${info.rows} rows in ${batches.length} batches`)

// 2. Each batch runs on its own: tag -> triage -> check
const VERDICTS = {
  type: 'object', required: ['rows'],
  properties: { rows: { type: 'array', items: {
    type: 'object', required: ['row', 'verdict'],
    properties: { row: { type: 'integer' }, verdict: { type: 'string' } },
  } } },
}
const done = await pipeline(
  batches,
  b => agent(`Input CSV: ${input}. Do rows ${b.from} to ${b.to}. Save work/batch-${b.n}-area.csv`,
    { agentType: 'area-tagger', phase: 'Tag', label: `tag ${b.n}` }),
  (_, b) => agent(`Batch file: work/batch-${b.n}-area.csv. Save work/batch-${b.n}-triaged.csv`,
    { agentType: 'triager', phase: 'Triage', label: `triage ${b.n}` }),
  (_, b) => agent(`Batch file: work/batch-${b.n}-triaged.csv`,
    { agentType: 'row-checker', phase: 'Check', label: `check ${b.n}`, schema: VERDICTS }),
)

// 3. Merge: one agent writes the finished CSV with the checker's verdicts
phase('Merge')
const verdicts = done.filter(Boolean).flatMap(v => v.rows)
const have = new Set(verdicts.map(v => v.row))
for (let r = 1; r <= info.rows; r++) {
  if (!have.has(r)) verdicts.push({ row: r, verdict: 'FLAG: not checked (a checker failed)' })
}
verdicts.sort((a, b) => a.row - b.row)
const files = batches.map(b => `work/batch-${b.n}-triaged.csv`).join(', ')
const flagged = verdicts.filter(v => v.verdict !== 'OK').length
const lines = verdicts.map(v => `${v.row}: ${v.verdict}`).join('\n')
await agent(
  `Read contracts/output.md. Combine these files in row order (ignore any other batch files): ${files}. Add the check column from these verdicts:\n${lines}\n` +
  `Write output/feedback-filled.csv directly with the Write tool, exactly as the contract says. Don't write or run any scripts. Reply with the number of rows written.`,
  { label: 'merge', phase: 'Merge' },
)

return { input, rows: info.rows, batches: batches.length, flagged }
