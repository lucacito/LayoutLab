---
title: How to Connect Cursor (or VS Code Copilot) to Divi 5
description: Connect Cursor's agent mode or VS Code Copilot to a Divi 5 site over MCP and edit real pages from your editor, with every change validated first.
date: 2026-07-12
updated: 2026-12-14
keywords: cursor divi, divi 5 mcp, cursor agent mode wordpress, vs code copilot divi
---

Cursor and VS Code Copilot are built for editing code, but both now speak **MCP (Model Context Protocol)**, the standard that lets an AI assistant discover and call tools exposed by an external server. The [AI Editor for Divi 5](/plugins/divi-5-ai-editor) plugin exposes your WordPress site as one of those servers, so an editor you already use for everyday development can also read and edit your Divi 5 pages in plain English, with a deterministic validator standing between the AI and your database.

This guide covers both editors, since they share the same underlying idea and mostly differ in where the config file lives.

## Prerequisites

- Divi 5 (Divi 4 won't work, because the plugin targets Divi 5's module schema specifically) on WordPress 6.0+ and PHP 8.1+.
- The free [AI Editor for Divi 5](/plugins/divi-5-ai-editor) plugin (listed in WordPress as JHMG AI Editor for Divi 5) installed and active, **version 4.21.0 or newer** for the Connect screen described below. Everything in this guide works with the free plugin.
- Cursor or VS Code with the Copilot extension, whichever you use day to day.

## Step 1: Get the connection details

In WP admin, open the **AI Editor** menu and go to the **Connect** tab. Under "Which assistant do you use?" choose **Cursor, VS Code, Gemini, other**, then pick **Cursor** (or **VS Code**) from the small choice that appears. The screen shows the steps for that editor and a **setup snippet that already contains your site's MCP URL** (`https://yoursite.com/wp-json/ai-editor-divi5/v1/mcp`) **and your API key** as a Bearer token, with a **Copy** button, so you don't need to hand-assemble the JSON yourself. Because the snippet contains your key, treat it like a password. Unlike Claude on the web and ChatGPT, editors that run on your own computer connect with the key, not with a sign-in. The key itself is also on the **Settings** tab if you need to see or regenerate it.

## Step 2: Add the server in Cursor

Cursor reads MCP servers from `.cursor/mcp.json` in your project, or you can configure it through **Cursor Settings → MCP**. Add the snippet from the Connect screen there. If you already have other MCP servers configured, paste only the inner `"ai-editor-divi5": { ... }` entry into your existing list, not the whole snippet, or it will not load. Both places write to the same config.

Once saved, open Cursor's **agent mode** (as opposed to plain inline chat). This is the mode that actually calls tools rather than just suggesting text, and it's what you want here. You should see the Divi tools listed as available before you send your first prompt.

## Step 2 (alternative): Add the server in VS Code Copilot

VS Code Copilot has its own MCP configuration, managed through the Copilot settings rather than a project file. Check **Settings → Copilot → MCP Servers** (the exact location shifts between VS Code releases, so search "MCP" in settings if the path has moved). Paste the snippet from the VS Code choice on the Connect screen. Copilot's agent mode is the one that calls tools; standard chat mode won't reach the plugin.

## Step 3: Try it

Whichever editor you're in, start with something low-stakes to confirm the connection before asking for real changes. Keep the Connect screen open in WP admin while you do: it checks every few seconds and turns to **Connected** when your editor's first request arrives.

- **"List my Divi pages."** Confirms the tools are actually wired up.
- **"Show me the layout of my Home page."** A read-only check, so nothing changes yet.
- **"Change the hero heading on Home to 'Built for speed, priced for growth.'"** The real test: watch the agent propose the edit and report back what happened.

## Why agent mode matters

Both Cursor and Copilot distinguish between a chat mode that only talks and an **agent mode** that can actually invoke tools and act on their results. MCP tool calls only happen in agent mode. If you're in plain chat and ask Cursor to change your hero heading, it'll describe what it would do rather than doing it, because it has no tool access in that mode. If your first prompt gets a description instead of an action, that's almost always the fix: switch modes, not troubleshoot the connection.

## The validator is doing the real safety work

Whichever tool proposes the edit, the request lands on the same plugin backend, and every layout change passes through a **deterministic validator** before it's written to your site. If the proposed change doesn't match Divi 5's real module schema (malformed attributes, invalid nesting, a missing required field) the validator rejects it and returns the exact violation, which the assistant uses to correct itself and retry. This is the same validator that gates every layout in [our catalog](/browse) before publication (see [Divi 5 Design Tips](/guides/divi-5-design-tips) for the design rules layered on top of pure structural validity). It means an agent that's confidently wrong about Divi's schema still can't leave your page broken. The change simply doesn't save.

## What the free plugin includes

The plugin is free, and nothing in it is locked. Your agent can list and read pages, validate a layout without saving it, update a page or change one piece of text without rebuilding the rest, and create new pages. New pages are always saved as **drafts**, so you review and publish them yourself, which suits scaffolding a new section from a single agent prompt. Each page the agent changes keeps its previous version (the last 10), so you can undo an edit from the plugin's Dashboard or ask the agent to restore it.

It also includes a built-in pack of 44 original images, read-only access to your Media Library and, when WooCommerce is active, to your products (list, count and read one in detail), and the style, landing-page, site and image guides plus 17 section recipes. It doesn't set your front page, edit menus, or save custom CSS or PHP. Full list on the [plugin page](/plugins/divi-5-ai-editor).

The free plugin is complete on its own. A separate Pro add-on adds 26 more tools: whole-site build with one-step undo, Theme Builder editing, site-wide find and replace, a site audit, your global colors, variables and presets, and WooCommerce product and price tools. See the [pricing](/pricing).

## Troubleshooting

**Press Test connection first.** On the Connect screen, under "Nothing happening?", the **Test connection** button checks that your site's connection address answers and explains any problem in plain English.

**Tools aren't showing up.** Confirm you're in agent mode, not chat mode. This is the single most common cause in both editors.

**Config changes aren't taking effect.** Restart the editor fully; MCP server lists are typically read once at startup.

**Edits keep getting rejected.** Ask the agent to show the validator's violation message. It's specific enough to tell you exactly what about the proposed layout was invalid, and the agent should retry with that information.

Ready to try it? [Get the free AI Editor for Divi 5](/plugins/divi-5-ai-editor), connect your editor, and make your first validated edit.
