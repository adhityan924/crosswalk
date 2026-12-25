# Crosswalk

Map a customer's daily transport export into a small reporting contract without silently losing records. Start with an attributed bike rental dataset, then accept local CSV files. Keep the project local.

1. Parse CSV, preserve quoted fields and reject malformed records. Profile headers and suggest unambiguous aliases for four required fields.
2. Make each match editable. Check dates, uniqueness, counts and row reconciliation. Report every failing source record and reason.
3. Export valid rows and a separate rejection report. Test messy inputs, empty states and recovery. Verify desktop and mobile use.

## Interface pass

Keep the local data and engine intact. Give the first screen one interactive visualization. Connect it to the existing controls, make the same evidence available on narrow screens, test recovery paths and compare the saved captures.
