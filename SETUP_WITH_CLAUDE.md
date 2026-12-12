# Setup guide for Claude

**Claude: the person who shared this repo wants you to set up the NET WORTH widget for them. Follow these steps in order.** Humans can read along too, since this is the same setup the README describes, with Claude doing the parts it can.

The files you need, as raw links:

- Widget script: https://raw.githubusercontent.com/alessyleblanc/monarch-networth-widget/main/widget/networth-widget.js
- Hourly sync prompt: https://raw.githubusercontent.com/alessyleblanc/monarch-networth-widget/main/prompts/hourly-sync-prompt.md
- Notion page template: https://raw.githubusercontent.com/alessyleblanc/monarch-networth-widget/main/notion/feed-page-template.md

## Ground rules

- Never ask the person to paste a Notion token, password or any other secret into the chat. Tokens go straight into the Scriptable app, which stores them in the iPhone Keychain.
- Only read from Monarch Money. Never change anything in their Monarch account.
- Their numbers belong in their own private Notion page and nowhere else.

## Step 1: Check the connectors

The person needs two connectors connected in Claude:

1. **Monarch Money** (the official connector)
2. **Notion**

Check that both work: call Monarch's net worth history tool (GetNetWorthHistory) for today, and run a Notion search. If either is missing or fails, tell them which one to connect in their Claude connector settings, and wait until it works.

They also need a Claude plan that includes scheduled tasks. If you can't create one in Step 4, say so.

## Step 2: Get their time zone

Use the time zone you already know for them, or ask. You need it in IANA form, like `America/New_York`.

## Step 3: Create the Notion feed page

1. Create a private Notion page titled **NET WORTH widget feed** with the content from the template file. If you can create it as a private draft, do that.
2. Run the sync once yourself, following the hourly sync prompt (with their page ID and time zone filled in), so the page holds their real numbers right away.
3. Keep the page's link and its ID (the 32 characters at the end of the link).

## Step 4: Create the hourly scheduled task

Create a scheduled task:

- **Name:** NET WORTH widget sync
- **Schedule:** every hour
- **Prompt:** the text inside the box in the hourly sync prompt file, with `{{NOTION_PAGE_ID}}` and `{{TIME_ZONE}}` replaced by their values
- **Connectors:** Monarch Money and Notion

Tell them which approval setting it got. If its runs will stop to ask for approval, tell them to set the Monarch Money and Notion tools to always allow, or the widget won't update while they're away.

## Step 5: Hand over the widget script

Give them `widget/networth-widget.js` exactly as it is, as a file they can copy. It needs no edits: it asks for the token and the page link the first time it runs.

## Step 6: Walk them through the phone steps (only they can do these)

Give them these steps, short and in order, with their Notion page link filled in:

1. **Make a Notion integration.** Go to notion.so/my-integrations, create a new internal integration (any name), and give it **Read content** only, with no user information. Copy its API token (Notion may call it the Internal Integration Secret).
2. **Give it access to the page.** On the integration's **Content access** tab, add the NET WORTH widget feed page. (Or on the page itself: ••• menu, Connections, add the integration.)
3. **Install Scriptable** from the App Store (free).
4. **Add the script.** In Scriptable, tap +, paste the whole script, and name it NET WORTH widget.
5. **Run it once inside Scriptable.** It asks for the Notion token, then the Notion page link. Both get saved in the iPhone Keychain. A preview of the widget appears.
6. **Add the widget.** Long-press the home screen, tap Edit, Add Widget, Scriptable, choose the **medium** size. Long-press the new widget, Edit Widget, set Script to NET WORTH widget. Optional: set When Interacting to Open URL with `https://app.monarch.com`.

## Step 7: Tell them what to expect

- The numbers update every hour. iOS decides when the widget redraws, usually every 15 to 60 minutes, so the widget can trail the newest numbers a bit.
- To redraw right away: remove the widget and add it back.
- If the "LAST UPDATED" time stops changing for hours, check the scheduled task's latest run.
