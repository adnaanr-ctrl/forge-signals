# Kiranakart signals desk

## What this is
Kiranakart delivers groceries in 10 minutes in Bengaluru and Pune. Every week, customer messages come in as one CSV column. This folder fills three more columns: where it happened, what kind of message it is and how urgent, and an independent check.

## Folder map
- inputs/ - feedback.csv, week2.csv and rules.md. Read-only: a hook blocks every edit.
- contracts/output.md - the exact format of the finished CSV
- work/ - batch files the agents write while they run
- output/ - the finished CSV

## Rules
1. Areas come only from the list in inputs/rules.md. Never guess a city.
2. Never change a customer's words.
3. Every row gets all four columns. An empty cell is a bug.
4. Never edit inputs/.
