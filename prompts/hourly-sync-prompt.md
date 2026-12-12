# Hourly sync prompt (Claude scheduled task)

This is the prompt for the Claude scheduled task that keeps the widget's numbers fresh. Before using it, replace the two placeholders:

- `{{NOTION_PAGE_ID}}`: the ID of your "NET WORTH widget feed" page in Notion (the 32 characters at the end of the page's link)
- `{{TIME_ZONE}}`: your time zone in IANA format, for example `America/New_York`, `America/Los_Angeles`, `Europe/London`

Schedule: every hour. The task needs two connectors turned on: **Monarch Money** (the official one) and **Notion**.

Copy everything inside the box below.

```text
Update the Notion page that feeds my NET WORTH iPhone widget with fresh numbers from Monarch Money. Work unattended: don't ask questions, and change nothing except that one Notion page.

1. Load tools in one call: ToolSearch with query "select:mcp__Monarch_Money_Official_MCP__GetNetWorthHistory,mcp__Notion__notion-update-page". If your tool names differ, use the Monarch Money tool that returns net worth history and the Notion tool that replaces a page's content.

2. Get dates in my time zone with bash:
   export TZ={{TIME_ZONE}}
   NOW=$(date '+%Y-%m-%d %H:%M %Z')
   TODAY=$(date '+%Y-%m-%d')
   MONTH1=$(date '+%Y-%m-01')
   FROM=$(date -d "$MONTH1 -12 months" '+%Y-%m-%d')
   echo "$NOW|$TODAY|$MONTH1|$FROM"

3. Call the Monarch Money net worth history tool (GetNetWorthHistory) with intent "net_worth_tracking", start_date = FROM, interval "month". You get one snapshot per month (the 1st) plus today's snapshot last. If the answer has no snapshot dated TODAY, call it again with start_date = TODAY and no interval, and use that snapshot as today's. If either call fails or today's snapshot is missing, do NOT touch the page: report the error and stop. Never write guessed, zero or made-up values.

4. Work out, rounding every dollar amount to the nearest whole dollar:
   - VALUE = today's net_worth.
   - CHANGE = (today's net_worth minus the net_worth of the snapshot dated MONTH1) divided by that MONTH1 net_worth, times 100, rounded to one decimal, with a leading minus sign when negative and no plus sign (for example -6.0 or 2.3). If today is MONTH1, CHANGE is 0.0. If there is no MONTH1 snapshot, write CHANGE 0.0 and mention it in the report.
   - SERIES = every snapshot's net_worth in date order, oldest first, today last, separated by single spaces, digits only (no $, commas or decimals). Do not list today twice.
   Do the arithmetic in bash or python, not in your head.

5. Replace the content of Notion page {{NOTION_PAGE_ID}} (command "replace_content", allow_async false) with exactly this shape, each line its own paragraph with a blank line between them, filling in the values:

VALUE <VALUE>

CHANGE <CHANGE>

SERIES <SERIES>

FROM <FROM>

UPDATED <NOW>

This page feeds the NET WORTH iPhone widget. A Claude scheduled task rewrites the lines above from Monarch Money every hour. Don't edit them by hand. VALUE is net worth in dollars, CHANGE is the percent change since the 1st of this month, SERIES is net worth on the 1st of each month from FROM onward with today last.

6. Report in one line: VALUE, CHANGE, number of SERIES points and the time, or what failed.
```
