# NET WORTH: a dot-matrix iPhone widget for Monarch Money

A home screen widget that shows your net worth from [Monarch Money](https://www.monarchmoney.com), how much it moved this month, and a 12-month trend line, all in amber LED-style dots.

![The NET WORTH widget, shown with sample numbers](assets/preview.png)

*Sample numbers shown.*

Built with three tools: **Claude** (pulls the numbers from Monarch every hour), **Notion** (a private page that holds them) and **Scriptable** (draws the widget on your iPhone). No coding needed.

## The fastest way: let Claude set it up

1. Open a chat with Claude.
2. Paste this:

   > Set up this widget for me: https://github.com/alessyleblanc/monarch-networth-widget. Follow SETUP_WITH_CLAUDE.md.

3. Claude checks your connections, creates your Notion page, fills it with your real numbers, sets up the hourly update and hands you the widget script. Then it walks you through the few steps only you can do on your phone (about 5 minutes).

## What you need

- **Monarch Money** account
- **Claude** with the official **Monarch Money** and **Notion** connectors connected, on a plan that includes scheduled tasks
- **Notion** account (free works)
- **iPhone** with **Scriptable** from the App Store (free)

## How it works

```
Monarch Money  ->  Claude (every hour)  ->  private Notion page  ->  Scriptable widget
```

1. **Every hour, a Claude scheduled task** asks Monarch for your net worth history, works out this month's change and the last 12 months, and writes them to a Notion page.
2. **The Notion page** holds just five lines of numbers. Only you can see it.
3. **The Scriptable widget** reads that page with a read-only Notion key and draws the dots. It never talks to Monarch, and it never sees your login.

Why the Notion page in the middle? Monarch has no public API, so a phone widget can't pull from it directly. Claude's Monarch connector can, so Claude does the fetching and Notion passes the numbers to your phone.

## Setting it up by hand

Prefer to do it yourself? Same steps Claude follows:

1. **Connect Monarch Money and Notion in Claude.** Use the official Monarch Money connector.
2. **Create the Notion page.** Make a private page called *NET WORTH widget feed* and paste in the lines from [`notion/feed-page-template.md`](notion/feed-page-template.md).
3. **Create the hourly task.** In Claude, make a scheduled task that runs every hour, with the Monarch Money and Notion connectors on. Use the prompt in [`prompts/hourly-sync-prompt.md`](prompts/hourly-sync-prompt.md), filling in your Notion page ID and time zone. Run it once to fill the page with your real numbers.
4. **Make a Notion integration.** At [notion.so/my-integrations](https://www.notion.so/my-integrations), create an internal integration with **Read content** only and no user information. Copy its API token.
5. **Give the integration access to the page.** On the integration's *Content access* tab, add your *NET WORTH widget feed* page.
6. **Add the script to Scriptable.** Tap +, paste all of [`widget/networth-widget.js`](widget/networth-widget.js) and name it *NET WORTH widget*.
7. **Run it once inside Scriptable.** It asks for your Notion token and your page link, and saves both in your iPhone's Keychain (not in the code). You'll see a preview.
8. **Add the widget.** Long-press your home screen, tap Edit, Add Widget, Scriptable, **medium** size. Long-press it, Edit Widget, set Script to *NET WORTH widget*. Optional: set *When Interacting* to *Open URL* with `https://app.monarch.com`, so a tap opens Monarch.

## What's on the widget

| Spot | Shows |
|---|---|
| Top left | NET WORTH |
| Top right pill | Change this month, like ▲ 2.4% MTD (MTD = month to date: today vs. the 1st) |
| Middle | Your net worth, the same number Monarch shows |
| Dotted line | Net worth on the 1st of each month for the past year, with today as the white dot |
| Bottom | Where the line starts (like DEC 25), 12M, and when the numbers last updated |

## Good to know

- **Refresh timing.** The numbers update every hour. iOS decides when the widget itself redraws, usually every 15 to 60 minutes, so it can trail the newest numbers a bit. To redraw right away, remove the widget and add it back.
- **Refresh log.** Each time iOS redraws the widget, the script writes a line to *Files › iCloud Drive › Scriptable › networth-widget-log.txt*, so you can see how often it really refreshes.
- **Privacy.** Your numbers live in your own private Notion page. The Notion key can only read pages you share with it, and it's stored in the iPhone Keychain, never in the script. Nothing is sent anywhere else.
- **Starting over.** New Notion token or new page? Set `RESET_SETUP` at the top of the script to `true`, run it once in Scriptable, then set it back to `false`.
- **Tapping the widget** always opens an app (Scriptable, or a link you choose). That's an iOS rule for Scriptable widgets.

## Troubleshooting

| You see | Try |
|---|---|
| "Open Scriptable to set up" | Run the script once inside the Scriptable app and enter your token and page link |
| ERR UNAUTHORIZED in the pill | The Notion token is wrong or was revoked. The script forgets it, so run it in Scriptable again and paste a fresh one |
| ERR OBJECT NOT FOUND in the pill | The integration can't see the page. Add the page on the integration's Content access tab, then run the script in Scriptable again and paste the page link |
| LAST UPDATED stops changing for hours | Open the scheduled task in Claude and check its latest run. If it's waiting for approval, set the Monarch Money and Notion tools to always allow |
| The number looks old | iOS hasn't redrawn the widget yet. Wait, or remove and re-add it |

## Files

```
README.md                      this page
SETUP_WITH_CLAUDE.md           step-by-step instructions written for Claude
widget/networth-widget.js      the Scriptable widget
prompts/hourly-sync-prompt.md  the prompt for the hourly Claude task
notion/feed-page-template.md   what goes on the Notion page
assets/preview.png             the preview above
```

## License

MIT. Not affiliated with Monarch Money, Notion, Scriptable or Anthropic.
