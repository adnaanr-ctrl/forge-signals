# Contract: output/feedback-filled.csv

Written by the merge step of the workflow. Read by people and by /make-board.

Columns, in this order:
message,area,type_priority,check

- message: copied exactly from the input, in double quotes
- area: "<Area>, <City>", "MG Road, city unclear" or "Unknown" (see inputs/rules.md)
- type_priority: "<Type> · <Priority>" (see inputs/rules.md)
- check: "OK", or "FLAG: <what is wrong>" in under 15 words

One row per input row, same order. No empty cells.
