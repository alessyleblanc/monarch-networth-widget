# Notion feed page template

Create a private Notion page titled **NET WORTH widget feed** and paste the lines below into it, one per paragraph. The numbers here are placeholders: the scheduled task replaces them with your real numbers on its first run.

```text
VALUE 0

CHANGE 0.0

SERIES 0 0

FROM 2025-01-01

UPDATED never

This page feeds the NET WORTH iPhone widget. A Claude scheduled task rewrites the lines above from Monarch Money every hour. Don't edit them by hand. VALUE is net worth in dollars, CHANGE is the percent change since the 1st of this month, SERIES is net worth on the 1st of each month from FROM onward with today last.
```

## What each line means

| Line | Example | Meaning |
|---|---|---|
| VALUE | `VALUE 128450` | Net worth in whole dollars, the same number Monarch shows |
| CHANGE | `CHANGE 2.4` | Percent change since the 1st of this month ("MTD", month to date) |
| SERIES | `SERIES 101200 104900 ... 128450` | Net worth on the 1st of each month for the last 12 months, with today last. Draws the dotted line |
| FROM | `FROM 2025-12-01` | Date of the first SERIES point. Shown bottom left, like "DEC 25" |
| UPDATED | `UPDATED 2026-12-12 15:56 EST` | When the task last ran. Shown bottom right as "LAST UPDATED 3:56 PM" |

Keep the page private. The widget reads it with a Notion integration that only you create, and only this page is shared with it.
