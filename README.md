# Kiranakart signals desk

Kiranakart delivers groceries in 10 minutes in Bengaluru and Pune. Customer messages arrive every week as one CSV column.
This agent fills three more columns for every message: **area**, **type · priority**, and an independent **check**, so the support team sees the urgent problems first.

## What it produces
`output/feedback-filled.csv` with the columns `message, area, type_priority, check`.

Example row:

| message | area | type_priority | check |
|---|---|---|---|
| Rider was on his phone while driving and nearly hit my car. Viman Nagar. | Viman Nagar, Pune | Complaint · P1 | OK |

## How it works
Count rows → split into batches of 10 → for each batch, in parallel: **area-tagger** → **triager** → **row-checker** → merge into one CSV.

- `inputs/rules.md`: the business rules (served areas, launch areas, how priority is decided)
- `contracts/output.md`: the exact output format
- `SPEC.md`: acceptance checks and hard cases
- `.claude/agents/`: the three LLM agents (the checker is read-only and did not write the answers it checks)
- `.claude/workflows/feedback-pipeline.js`: the pipeline that runs them
- `.claude/hooks/protect-inputs.sh`: keeps `inputs/` read-only

The LLM reads free-text messages (including Hinglish) and applies the written rules. The pipeline code, not the LLM, handles counting, batching and merging.

## Run it
Open this folder in Claude Code and ask:

`Run the feedback-pipeline workflow on inputs/week2.csv`

`demo/fresh-test.csv` is a second 10-message test set.

## Known weaknesses
1. The rule "any complaint from a launch area is P1" over-escalates trivial messages (for example, "3 minutes late, no other issue" becomes P1).
2. The checker enforces `rules.md` but cannot question it, so a mistake that lives in the rules passes through. In a test with 8 planted errors it caught all 8, but those errors were obvious, so subtle ones are untested.
