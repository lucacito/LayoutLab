---
title: How to Connect Claude to Divi 5 (AI Page Editing via MCP)
description: Connect Claude (web or desktop app) to your Divi 5 site from the AI Editor plugin's Connect screen, then edit pages in plain English, with every change validated.
date: 2026-07-12
updated: 2026-12-14
keywords: claude divi, divi 5 ai editor, claude mcp wordpress, edit divi with ai
---

If you've used Claude for coding or research, you've probably seen it reach for a tool mid-conversation: searching the web, reading a file, running a command. **MCP (Model Context Protocol)** is the open standard that makes that possible: it's a small, structured way for an AI assistant to discover a set of tools a server exposes, call them, and read back the results. The [AI Editor for Divi 5](/plugins/divi-5-ai-editor) plugin turns your WordPress site into exactly that kind of MCP server, so Claude can list your pages, read their layouts, change them, create new pages as drafts, and undo its own edits, all without you touching the Divi builder.

This guide walks through connecting Claude to a Divi 5 site in about five minutes. On a normal public website you do not need to install anything on your computer and you do not copy an API key: you turn on a sign-in in WordPress, paste one address into Claude, and press Allow. If your site only lives on your own computer, jump to the section "Local site or no https: Claude Desktop with Node.js" near the end.

## What you need first

- A WordPress site running **Divi 5** (not Divi 4, because the plugin talks to Divi 5's module schema specifically) on **WordPress 6.0+** and **PHP 8.1+**.
- The free [AI Editor for Divi 5](/plugins/divi-5-ai-editor) plugin (listed in WordPress as JHMG AI Editor for Divi 5) installed and activated, **version 4.21.0 or newer**, which is the version that has the Connect screen. Everything in this guide works with the free plugin.
- A site reachable over **public https** (a real domain with a valid SSL certificate). Claude on the web connects from Anthropic's servers, not from your computer, so `localhost`, a local development tool or an http-only staging site will not work with these steps.
- A **Claude account**. Claude plans differ in how many custom connectors they allow; at the time of writing the Free plan allows one, which is all you need here.

## Step 1: Open the Connect screen and choose Claude

In your WP admin sidebar, open the **AI Editor** menu and go to the **Connect** tab. (Until your assistant has made its first request, the plugin opens on this tab by itself.) The screen asks "Which assistant do you use?". Choose **Claude**.

## Step 2: Turn on sign-in and copy the address

Under "Add this site to Claude", press **Turn on sign-in**. Sign-in is off until you press it, and while it is off the plugin adds nothing to your site for it. Once it is on, the screen shows the address of your site's connector, something like `https://yoursite.com/wp-json/ai-editor-divi5/v1/mcp`, with a **Copy** button. Copy it.

You are signing in as yourself, so Claude can only do what your WordPress user is allowed to do. If you can edit a page, it can edit that page, and nothing more. You can turn the sign-in off again at any time.

## Step 3: Add the connector in Claude

In Claude, open **Customize → Connectors**, press **"+ Add"**, then **"Add custom connector"**. Give it any name (for example "My Divi site"), paste the address, and leave the advanced settings empty. Press **Continue**, then **Add**.

Shortcut: once sign-in is on, the Connect screen has an **Open Claude's connector settings** button that opens that same "Add custom connector" window with the name and address already filled in. Check both before you add it. If the window opens empty, paste the address yourself.

If you use a **Team or Enterprise** plan, an owner of your organisation adds the connector under **Organization settings → Connectors**. Claude changes its menu names from time to time; if one of these is not there, look for **Connectors** in Claude's settings.

## Step 4: Press Connect, then Allow

Back in Claude, press **Connect** next to your new connector. Your site opens in a browser window. Sign in to WordPress if asked, check that the page names Claude, and press **Allow**.

## Step 5: Ask Claude to list your pages

Start a chat with the connector switched on and ask: **"List my Divi pages."**

Keep the Connect screen open in WP admin while you do. It checks every few seconds and tells you what it sees: first "Waiting for your assistant's first request…", then, once you have pressed Allow, "Claude has signed in. Now ask it to list your Divi pages.", and finally **Connected**, with a line such as "Claude ran list_divi_pages a few seconds ago." Once it says Connected, the screen offers a first edit to try and a link to the Dashboard.

## Try your first prompts

Start small so you can see the tools in action before trusting Claude with anything real:

- **"List my Divi pages."** Claude calls the plugin's page-listing tool and shows you what it can see, which is a good sanity check that the connection actually works.
- **"Show me the layout of my Home page."** Claude reads the page's structure without changing anything.
- **"Change the hero heading on Home to 'Built for speed, priced for growth.'"** This is the real test: Claude proposes a change, and you watch what happens next.
- **"Undo that last change."** Claude restores the previous version of the page. You can do the same yourself from the plugin's Dashboard.

## Why validation matters here

That last prompt is where the plugin earns its keep. Every change Claude proposes, no matter how it's phrased or how the model interpreted your instruction, passes through a **deterministic validator** before anything is written to your database. If the proposed layout violates Divi 5's actual module schema (a malformed attribute, an impossible nesting, a missing required field), the validator rejects it and hands back the exact violation, and Claude uses that message to self-correct and try again. You never end up with a half-broken page because the AI "thought" something was valid Divi markup when it wasn't. This is the same validator used to gate every layout in [our catalog](/browse) before it's published. See [Divi 5 Design Tips](/guides/divi-5-design-tips) for the design rules it enforces alongside structural validity.

Practically, this means you can let Claude make real edits without babysitting the builder afterward to check for breakage. Worst case, an edit gets rejected and Claude tries a different approach; it can't silently corrupt the page.

## What the free plugin includes

The plugin is free, and nothing in it is locked. Claude can list and read your Divi 5 pages, validate a layout without saving it, update a page or change a single piece of text (a phone number, a price, a sentence) without rebuilding the rest, and create new pages. New pages are always saved as **drafts**, so you review and publish them yourself. Every page Claude changes keeps its previous version (the last 10), so you can undo an edit from the plugin's Dashboard or just ask Claude to undo it.

It also includes a built-in pack of 44 original images, read-only access to your Media Library (Claude looks at your own images first) and, when WooCommerce is active, to your products (list, count and read one in detail), and the style, landing-page, site and image guides plus 17 proven section recipes that steer Claude toward good-looking pages. What it does not do: it doesn't set your front page, edit your menus, or save custom CSS or PHP. See the full list on the [plugin page](/plugins/divi-5-ai-editor).

The free plugin is complete on its own. A separate Pro add-on adds 26 more tools: whole-site build with one-step undo, Theme Builder editing, site-wide find and replace, a site audit, your global colors, variables and presets, and WooCommerce product and price tools. See the [pricing](/pricing).

## Local site or no https: Claude Desktop with Node.js

Claude on the web cannot reach a site that lives on your own computer or has no https address. The **Claude desktop app** can, through a small helper called `mcp-remote` that runs on your computer, and that route uses an API key instead of the sign-in. On the Connect screen, choose **Claude** and open **"My site is on my own computer, or has no https address"** (it is already open when your site's address does not start with https). It shows the setup snippet with your site's address and API key already filled in, with a **Copy** button.

You need **Node.js** on your computer (free, from nodejs.org: choose the LTS version), because `mcp-remote` runs on it.

**Find your Claude Desktop config file.** Claude Desktop reads its MCP server list from a JSON file:

- **macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows:** `%APPDATA%\Claude\claude_desktop_config.json`

If the file doesn't exist yet, create it. If you already have other MCP servers configured (a filesystem server, a GitHub server, whatever), you're adding one more entry to the existing `mcpServers` object, not replacing the file.

**Paste the snippet and restart.** The snippet is a **full config file**, not a fragment. It looks like `{"mcpServers":{"ai-editor-divi5":{...}}}`, complete with the outer braces. How you use it depends on what's already in your config file:

- **No config file yet (or it's empty):** paste the snippet exactly as given, the whole thing with outer braces included, as the entire contents of `claude_desktop_config.json`. Save.
- **You already have a config file with other MCP servers in it:** don't paste the whole snippet, or you'll end up with an `mcpServers` object nested inside your existing `mcpServers` object, which Claude Desktop won't read correctly. Instead, copy just the inner entry, the `"ai-editor-divi5": { ... }` part, and add it as a new sibling key inside your existing `mcpServers` object, alongside your other servers, separated by a comma. Save.

Either way, the result should have exactly one top-level `mcpServers` key in the file, with `ai-editor-divi5` as one of its entries.

Quit Claude Desktop fully and relaunch it (not just close the window; on a Mac that means Cmd+Q). On a successful connection, you'll see the Divi tools available when you start a new chat, and the Connect screen turns to Connected after Claude's first request. The API key is also on the **Settings** tab if you need it again; treat it like a password.

If you see "spawn npx ENOENT", "npx: command not found" or the server will not start, Node.js is missing or Claude cannot find it. Install the LTS version from nodejs.org, quit Claude Desktop fully and open it again. If it still cannot find `npx`, run `which npx` (Mac) or `where npx` (Windows) in a terminal and put that full path in place of `npx` in the snippet.

If your site is local (`localhost`, `.local`, `.test`), use the exact `http://` address your local site shows, and make sure **Settings → Permalinks** in WordPress is not set to "Plain". If Claude Desktop refuses a plain `http://` address, add `"--allow-http"` to the `args` list in the snippet.

## Troubleshooting

**Press Test connection first.** On the Connect screen, under "Nothing happening?", the **Test connection** button checks that your site's connection address answers and explains any problem in plain English. Start there before changing anything.

**The Connect screen still says "Waiting".** Nothing has reached your site yet. Check that the connector is switched on in the Claude chat you are using, and that you pressed Connect and then Allow. If Claude says it cannot reach the site, your site is probably not public over https, or the address was pasted wrong. Open the address from a browser you are not logged into on another device: you should get an answer, not a timeout.

**The sign-in window does not open, or Claude says it cannot register.** Check that you turned on the sign-in in Step 2. If your host or a security plugin blocks requests to `/.well-known/` or to `wp-json`, allow them; Claude reads two small files there to find out how to sign in.

**It says "Claude has signed in" but never turns to Connected.** Sign-in worked, but Claude has not yet made a request. Ask it to list your Divi pages in a chat where the connector is switched on.

**Claude Desktop shows no tools after restart (the local route).** Double-check the JSON is valid (a missing comma anywhere in the file breaks the whole config) and confirm you fully quit Claude Desktop rather than just closing the window.

**"Unauthorized" or "Invalid API key" on the local route.** The API key was likely mistyped or regenerated. Copy the snippet fresh from the Connect screen.

**Claude can see pages but every edit is rejected.** That's the validator doing its job, not a bug. Ask Claude to show you the violation message, which explains exactly what's wrong so it can adjust.

Ready to try it? [Get the free AI Editor for Divi 5](/plugins/divi-5-ai-editor), connect Claude, and make your first validated edit.
