# Spec: filling columns 2-4 of feedback.csv

## 1. Goal
Turn all 40 messages in `inputs/feedback.csv` into `output/feedback-filled.csv`, with area, type and priority, and an independent check on every row, following `inputs/rules.md` and `contracts/output.md`.

## 2. Acceptance checks
1. The file has the header `message,area,type_priority,check` and exactly 40 data rows, in input order.
2. Every message matches the input character for character, in double quotes, and no cell is empty.
3. Every area is "<Area>, <City>" from the rules list, "MG Road, city unclear", or "Unknown". Nothing else is allowed.
4. No "MG Road" row has a city unless the message has a clue (Brigade Road gives Bengaluru, Camp gives Pune).
5. Every type_priority is "<Type> · <Priority>", with the type one of four and the priority P1, P2 or P3. Ideas, Feedback and Questions are always P3.
6. Every Complaint from Yelahanka or Wakad is P1. Safety, money and missed or wrong order complaints are P1 everywhere.
7. A message with a complaint and an idea is typed Complaint.
8. Every check cell is "OK" or "FLAG: ..." in under 15 words. The check is written by an agent that did not write the classification.

## 3. Hard cases (first 10 rows)
- **Row 1** (HSR Layout, 25 minutes late and warm milk): late plus quality, with no missed order, money or safety problem. An agent may over-escalate to P1 when it should be P2.
- **Row 2** (Koramangala, "leave at door"): it sounds like a gripe, but it is an Idea · P3.
- **Row 5** (Yelahanka New Town, "do you deliver yet?"): it is a launch area, but it is a Question. The launch rule covers only complaints, so it is P3, not P1. "New Town" also has to map to Yelahanka.
- **Row 7** (MG Road next to Brigade Road): Brigade Road means "MG Road, Bengaluru". An agent that stops at "MG Road" writes "city unclear". It is also a safety complaint, so P1.
- **Row 4** (extra Rs 58 fee): money, so P1, even though it is not a refund.
- **Row 6** (someone else's order): a wrong order, so P1.
- **Row 10** (Kothrud, "store closed" at 11 pm): an app bug with no missed order or money loss, so P2, but an agent may reach for P1.
- **Row 8** (Whitefield, Prestige Shantiniketan): the apartment name must not distract from the area, and the complaint is P2.
- **Rows 3 and 9** (praise): clean Feedback · P3, but the "OK" check should still be a real check, not a rubber stamp.

## Decisions
