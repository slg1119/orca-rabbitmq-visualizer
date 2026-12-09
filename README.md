<a id="top"></a>

<div align="center">

**English** | [한국어](README.ko.md)

<img src="assets/cover.png" alt="Queue Visualizer: the status bar item and the broker overview of a demo broker" width="100%">

<h1><img src="assets/icon.png" alt="" width="40" align="center">&nbsp;Queue Visualizer: RabbitMQ &amp; SQS</h1>

<p><b>RabbitMQ and Amazon SQS, right inside Orca.</b><br>
A live status bar, a management console in the sidebar, DLQ redrive and an MCP server for your agents.</p>

<p>
<img alt="version 1.3.0" src="https://img.shields.io/badge/version-1.3.0-8b5cff?style=flat-square">
<img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22e1ff?style=flat-square">
<img alt="Orca 1.4.276 or newer" src="https://img.shields.io/badge/Orca-%E2%89%A5%201.4.276-6d4bff?style=flat-square">
<img alt="MCP ready" src="https://img.shields.io/badge/MCP-ready-ff4fd8?style=flat-square">
<img alt="no build step" src="https://img.shields.io/badge/build%20step-none-4ade80?style=flat-square">
<img alt="183 tests passing" src="https://img.shields.io/badge/tests-183%20passing-4ade80?style=flat-square">
</p>

<p>
<a href="#-quick-start">Quick start</a> ·
<a href="#-features">Features</a> ·
<a href="#amazon-sqs">Amazon SQS</a> ·
<a href="#-screenshots">Screenshots</a> ·
<a href="#%EF%B8%8F-configuration">Configuration</a> ·
<a href="#-mcp-for-agents">MCP</a> ·
<a href="#-troubleshooting">FAQ</a>
</p>

</div>

---

## Why

Queues back up while you are deep in code, and the RabbitMQ Management UI sits in a browser tab you forgot about.
Queue Visualizer puts the broker where you already are: a status bar item that turns yellow when a dead-letter queue fills,
and a sidebar console to inspect queues, publish test messages, read dead letters and send them back, all without leaving Orca.
Your coding agents get the same view through a local MCP server, with writes off until you allow them.

## ✨ Features

<table>
<tr>
<td width="33%" valign="top"><b>📟 Live status bar</b><br>Messages, in/out rates and dead letters in every workspace, with a detailed tooltip. Click it to toggle the panel.</td>
<td width="33%" valign="top"><b>🧭 Management console</b><br>Overview, Flow, Connections, Channels, Exchanges, Queues, Topology and Admin tabs, with sortable tables and detail views.</td>
<td width="33%" valign="top"><b>✉️ Publish, get, purge</b><br>Publish with headers and properties, peek with pretty-printed JSON, purge or delete with a two-step confirm.</td>
</tr>
<tr>
<td valign="top"><b>♻️ DLQ redrive</b><br>Finds a DLQ's source queue and moves messages back, optionally stripping <code>x-death</code> headers.</td>
<td valign="top"><b>📌 Watchlist &amp; alerts</b><br>Pin queues with their own thresholds; get desktop notifications for critical levels, new dead letters and lost consumers.</td>
<td valign="top"><b>📈 Trends</b><br>Sparklines for backlog and rates over 5 minutes, 1 hour or 24 hours, kept across restarts.</td>
</tr>
<tr>
<td valign="top"><b>🕸️ Topology &amp; DLX chains</b><br>A routing tree from exchanges to queues, and dead-letter chains that end in DLQs, with cycles and dropped letters flagged.</td>
<td valign="top"><b>🔀 Profiles &amp; .env detection</b><br>Switch between local, staging and production brokers, or pick up <code>RABBITMQ_URL</code> from the focused workspace's <code>.env</code>.</td>
<td valign="top"><b>🤖 MCP server</b><br>Six tools for overview, queues, peek, publish and redrive, served on <code>127.0.0.1</code> only.</td>
</tr>
<tr>
<td valign="top"><b>🌊 Live flow</b><br>An animated map of producers → exchanges → queues → consumers, with message rates, dead-letter paths and depth at a glance.</td>
<td valign="top"><b>📡 Live tap</b><br>Watch the messages passing through a queue, exchange or flow edge as they arrive, without consuming them.</td>
<td valign="top"><b>🐇 One panel</b><br>The console and the live flow share one sidebar panel with a single rabbit button in Orca's activity bar.</td>
</tr>
<tr>
<td valign="top" colspan="3"><b>🛡️ Read-only safety</b>: one switch hides and refuses every change. Profiles that look like production start read-only, and passwords live in Orca's encrypted secret store.</td>
</tr>
</table>

## 🆕 What's new

**1.3.0**
- **New look**: glass panels, a soft brand glow, one scrollable row of tabs and a single status line, in Orca's dark and light themes.
- **Overview**: a large backlog headline, an in/out/unacked/consumers strip, depth bars with trend arrows, "empty in ~40 min" estimates and a throughput chart scaled to the data.
- **Queue detail**: depth and in/out rate charts with peaks, payload shape and drift in fetched messages, and "Find in code".
- **Dead letters**: why messages died (from x-death), the latest dead letters, and redrive or move them to any queue; replay exported messages.
- **Exchanges and bindings**: add or delete an exchange, add a binding or unbind, each destructive step confirmed. Refused in read-only mode.
- **Cluster view**: nodes, memory and disk alarms, Erlang processes and queue placement, plus MCP tools `rabbitmq_cluster` and `rabbitmq_dlq_summary`.
- **Streams and taps**: browse stream queues from an offset, publish a message from a file, and use the firehose in Live tap (panel only, confirmed first).
- **Flow**: large brokers group queues by name prefix; expand and collapse groups yourself, long names wrap instead of being cut.

**1.2.0**
- **One panel, one icon**: the live flow is now the **Flow** tab of the RabbitMQ panel, so the activity bar shows a single rabbit button instead of two. The **RabbitMQ: Toggle live flow** command is gone; **RabbitMQ: Toggle panel** opens everything.
- The Flow tab polls and animates only while it is open, and stops completely when you switch tabs.
- Tab bar wraps on narrow sidebars, so every tab stays reachable.

**1.1.0**
- **Live flow**: an animated graph of the broker with rates, dead-letter edges, a vhost picker, Hide idle and Pause.
- **Live tap**: a live feed of the messages on a queue, exchange or flow edge, with filter, pause and JSON export.

## 📸 Screenshots

<table>
<tr>
<td width="50%"><img src="assets/screenshots/01-status-overview.png" alt="Overview with watched queues, trends and the status bar item"><p align="center"><sub><b>Status bar and overview</b></sub></p></td>
<td width="50%"><img src="assets/screenshots/02-queues-detail.png" alt="Queues table and queue details"><p align="center"><sub><b>Queues and queue details</b></sub></p></td>
</tr>
<tr>
<td><img src="assets/screenshots/03-publish-inspect.png" alt="Publish form and fetched JSON messages"><p align="center"><sub><b>Publish and inspect messages</b></sub></p></td>
<td><img src="assets/screenshots/04-topology.png" alt="Routing tree and dead-letter chains"><p align="center"><sub><b>Topology and dead-letter chains</b></sub></p></td>
</tr>
<tr>
<td><img src="assets/screenshots/05-dlq-watchlist.png" alt="Watched queues, alerts and DLQ reasons from x-death"><p align="center"><sub><b>DLQ redrive, watchlist and alerts</b></sub></p></td>
<td><img src="assets/screenshots/06-mcp-agents.png" alt="MCP tools and an agent conversation"><p align="center"><sub><b>MCP tools for agents</b></sub></p></td>
</tr>
<tr>
<td colspan="2"><img src="assets/screenshots/07-sqs.png" alt="SQS overview with FIFO and delayed messages alongside a DLQ move task"><p align="center"><sub><b>Amazon SQS overview and DLQ redrive</b></sub></p></td>
</tr>
</table>

<sub>All screenshots use fictional fixture data.</sub>

## 🚀 Quick start

1. **Install** from the Orca plugin directory, or from a terminal:
   ```sh
   orca plugin install slg1119/orca-rabbitmq-visualizer
   ```
   Review the permissions Orca shows and approve them.
2. **No broker yet?** Start one locally:
   ```sh
   docker run -d --name rabbitmq -p 5672:5672 -p 15672:15672 rabbitmq:4-management
   ```
3. **Open the panel**: click the RabbitMQ item in the status bar, or run **RabbitMQ: Toggle panel** from the command palette (**RabbitMQ: Refresh now** polls at once).
   Out of the box it connects to `http://localhost:15672` as `guest`.
4. **Set the password** in the panel's **Connection** section. It is kept in Orca's encrypted secret store; **Clear** restores the default password behavior.
5. Point it at another broker in **Settings → Plugins → Queue Visualizer**, or add [broker profiles](#-broker-profiles-and-env-detection).

> A desktop plugin for Orca **1.4.276** or newer. No npm install and no build step.

## 🧭 Using the panel

- **Tabs**: Overview, Flow, Connections, Channels, Exchanges, Queues, Topology and Admin. Sort the tables; select a queue or exchange to inspect its properties, rates, consumers and bindings. **Open Management UI** links to the configured management URL.
- **Auto refresh**: Off, 2, 5, 10, 30 or 60 seconds (default 5) refreshes the active view while the panel is visible. The status bar continues its background polling independently. The selected tab and refresh interval persist across panel sessions.
- **Header**: the overall level badge, refresh, the broker profile switcher, and the cluster, version and host.
- **Icons**: everything lives in one panel, so the plugin adds a single button to Orca's right-sidebar activity bar, a custom rabbit glyph. The status bar item uses an icon from Orca's built-in icon set (`layers`), because status bar items don't support custom icons.

<details>
<summary><b>Management actions</b>: publish, get, search, templates, purge, delete, add queue, exchanges and bindings, close connection, redrive</summary>

<br>The panel manages queues like the RabbitMQ Management web console.

- **Queue detail → Publish message**: sends through the default exchange (routing key = queue name). Supports delivery mode (persistent), headers (`key=value`, one per line; numbers and `true`/`false` are converted), properties (`content_type`, `correlation_id`, `message_id`, `reply_to`, `expiration`, `priority`, `type`, `app_id`), payload, encoding (string/base64) and repeat (1–100). A JSON `content_type` with a non-JSON payload only warns; payloads over 60 KiB are blocked (Orca's request limit is 64 KiB). Drafts are kept per queue in a memory atom, so auto refresh and hot reload never wipe what you typed.
- **Queue detail → Get messages**: "Nack message requeue true" (default; messages go back to the queue) or "Ack message requeue false" (removes them; destructive). Each message shows exchange, routing key, redelivered, properties, size and payload (pretty-printed when it is JSON). Auto refresh never calls Get.
- **Get messages → search and export**: "Filter messages" takes plain text (case-insensitive) or `/regex/i` and matches payloads, headers, properties and routing keys (and the decoded text of base64 payloads), showing "N of M match". An invalid regex only shows an error and filters nothing. "Fetch for search (up to 500)" (requeue mode only) fetches up to 500 at once; requeue sets the redelivered flag and may reorder the queue, and long payloads are cut to fit the 1 MiB answer limit. At most 100 cards are drawn; **Export JSON** saves every matching message with `files.saveAs` (`<queue>-messages.json`).
- **Publish form → Templates and Recent**: save the current form (headers, properties, payload, encoding, persistent, and for exchanges the routing key) under a name, per target (`queue:<vhost>/<name>`, `exchange:<vhost>/<name>`) or **Global**; picking a template fills the form. The last 20 successful publishes per target are kept (payloads up to 8 KiB): **Load** puts one back in the form, **Resend** sends it again (entries cut at 8 KiB cannot be resent). Both are `persist: 'plugin'` atoms, so they survive reopening the panel.
- **Queue detail → Danger zone**: Purge messages, Delete queue (if-empty / if-unused). Two-step confirm: the first press only shows a "Confirm …" button, which disarms after 10 seconds or when you navigate away. After a delete the panel returns to the list.
- **Exchange detail**: the same Publish form, with a routing key field. The **···** menu has **Delete exchange** (two-step confirm, "Only if unused" on by default); the default exchange and `amq.*` exchanges cannot be deleted.
- **Exchanges tab → Add exchange**: vhost, name, type (direct, fanout, topic, headers), durable, auto delete and internal. Names starting with `amq.` are refused.
- **Bindings** (queue detail and exchange detail): **Add binding** takes the other end, a routing key and arguments (`key=value`); **Unbind** appears on a binding row on hover and needs a second, confirming press.
- **Queue detail → Rates**: a chart of the publish and deliver rates over the samples the panel has collected, with the current and peak values.
- **Queues tab → Add queue**: vhost, name, durable, auto-delete and arguments (`key=value`).
- **Connections tab**: select a row to get a two-step **Close connection** button.
- **Queue detail → Redrive messages** (DLQ reprocessing): moves messages from this queue (usually a DLQ) back to its source. When expanded it picks the queue in the same vhost whose `arguments['x-dead-letter-routing-key']` names this queue, else the name without the DLQ suffix (`.dlq`, `-dlq`, `.dead`, `.dlx` …); the select lets you change it. Count is `all` (until empty, at most 10,000 per run) or 1–10,000. **Remove x-death headers** (on by default) strips `x-death`, `x-first-death-*` and `x-last-death-*`. Runs after a two-step confirm ("Confirm move N messages to &lt;target&gt;").
  - With the shovel plugin enabled (`GET /api/shovels` answers 200) and x-death removal off, a temporary dynamic shovel (`src-delete-after` = the count or `queue-length`, `ack-mode: on-confirm`) moves the messages inside the broker, and its parameter is removed afterwards. The moved count comes from queue statistics, which may lag slightly. A shovel cannot change headers, so with x-death removal on the method below is used.
  - Otherwise: `get` in batches of 50 (ack, payload not truncated), then republish to the target through the default exchange, keeping properties, headers and payload encoding. If a publish fails or is unroutable, the rest of the fetched messages go back to the source queue (at its tail), and the run stops and reports the counts.

**Read-only mode** (`readOnly`) hides every control above, and the worker also refuses `rmq.publish`, `rmq.peek`, `rmq.purge`, `rmq.deleteQueue`, `rmq.declareQueue`, `rmq.declareExchange`, `rmq.deleteExchange`, `rmq.bind`, `rmq.unbind`, `rmq.closeConnection`, `rmq.redrive` and `rmq.searchFetch` with `not_permitted`. API errors map to `invalid_params` (400/404), `not_permitted` (401/403) and `action_failed` (anything else), shown next to the control.
</details>

<details>
<summary><b>Watchlist, notifications and trends</b></summary>

<br>Only read requests go to the broker. The watchlist and trend history live in the plugin's own storage (`storage:own`).

- **Watched queues** (top of Overview): pick a queue in "Watch a queue" and press **Watch**. Each row shows ready / unacked / consumers, a level badge, a one-hour mini sparkline and a remove button; **Thresholds** sets per-queue Warn at / Critical at values (on the Threshold metric setting; empty or 0 is off). Per-queue thresholds and "queue not found" feed the overall level and Alerts. Queues outside the top 300 or the queue regex are still found; queues outside the Virtual host setting show "outside vhost".
- **Status bar**: with watched queues it shows them first, like `orders 120 · payments 3 · DLQ 1.5k` (`+N more` past 48 characters), and the tooltip starts with R (ready) / U (unacked) / C (consumers) for each. An empty list restores the default text.
- **Desktop notifications** (`notifications:show`), each switchable in settings: `notifyLevel` when the overall level rises to Critical and when it later recovers to OK, `notifyDlq` when the total of dead-lettered messages grows, `notifyWatch` when a watched queue loses all consumers or crosses its own threshold. A condition must hold for 2 consecutive polls, at most one notification per (kind, queue) every 5 minutes, and the first poll after start only records a baseline.
- **Trends** (Overview): over 5 minutes, 1 hour or 24 hours (the choice persists), sparklines (up to 60 cells) for messages, ready, unacked, publish rate and deliver rate, with the current value, min/max and the change since the start of the range (▲/▼; a growing backlog is shown in the warning color). The worker stores history under the `history` key, so it survives restarts: the last hour at 5 s resolution (up to 720 points), then one point per minute up to 24 hours (up to 1,380), 2,100 points in total. Watched queues keep 30 s resolution for the last hour, then 1 minute, up to 1,500 points per queue. History is saved at most once a minute.
</details>

<details>
<summary><b>Topology and Admin</b> (read only)</summary>

<br>Both tabs only read (GET) from the broker. Create, edit and delete in the RabbitMQ Management UI.

- **Topology** (`rmq.topology`, from `/api/exchanges`, `/api/bindings` and `/api/queues?columns=name,vhost,arguments,messages,consumers`; only the configured vhost when one is set). Pick a view with the radio buttons; the choice persists.
  - **Routing tree**: exchange → routing key → destination queue or exchange, with message and consumer counts on queues. The default exchange shows as "(AMQP default)"; its implicit per-queue bindings expand only with **Show default exchange**.
  - **Dead-letter chains**: only queues with a DLX. Queue → `x-dead-letter-exchange` (`''` is the default exchange) + `x-dead-letter-routing-key` (else the original routing key) → the DLQ that actually receives, and the next hop when that DLQ dead-letters again. Direct, fanout and topic routing are resolved from bindings; cases that cannot be decided (headers exchanges and others) show "if the key matches". A chain back to the same queue ends with "cycle", and one into a missing exchange or queue warns "dead letters are dropped". DLQs holding messages get a ⚠ icon and a warning callout at the top with name and count badges.
  - **Filter** narrows by exchange, routing key or queue name and expands everything left. The tree draws at most 1,500 items.
  - Press Enter on a queue or exchange (or select it and press "Open …") to go to its detail view.
- **Admin** (`rmq.admin { section }`): Vhosts (messages, ready, unacked, tracing, default queue type), Users (name and tags only: password hashes are excluded in the request with `columns=name,tags` and the worker copies only chosen fields, so they never leave), Permissions (configure/write/read regexes), Policies (pattern, apply-to, priority, compact JSON definition), Feature flags (state, stability) and Node info (RabbitMQ/Erlang versions, uptime, enabled plugins). When a 401/403 comes back because the user lacks the `administrator` tag (`policymaker` for policies), an explanatory callout replaces the error.
</details>

<details>
<summary><b>Live tap</b>: watch messages as they arrive</summary>

<br>Copies messages through a temporary queue `orca.tap.*` — consumers are not affected. Not available for messages sent straight to a queue via the default exchange.

- **Where**: a **Live tap** section at the bottom of every queue and exchange detail. Press **Start**; while the section is open the panel polls once a second and shows the newest 200 messages on top (time, exchange → routing key, size, redelivered). Select a row to see its properties and the pretty-printed JSON payload. **Filter feed** takes the same text or `/regex/i` as message search; **Pause** keeps the tap running but holds new messages until **Resume**; **Clear** empties the feed; **Export JSON** saves the shown messages. The badge reads `live · N msgs · dropped M`.
- **How it works**: the worker declares `orca.tap.<8 hex>` in the target's vhost (classic, non-durable, `x-expires: 60000`, `x-max-length: 1000`, `x-overflow: drop-head`) and binds it like the target, then drains it with the Management API get (`ack_requeue_false`), which only removes the tap's own copies. A **queue** is copied through every binding except the default exchange's (a queue bound only to the default exchange is refused: enable firehose tracing for that). An **exchange** takes the routing key you type, else `#` for topic, everything for fanout, the existing binding keys for direct, and for headers the existing binding arguments or a JSON match such as `{"x-match":"any","type":"order"}`.
- **Cleanup**: closing the section, leaving the detail or switching tabs stops the tap and deletes its queue; so do switching broker profile and disabling the plugin. The worker stops a tap after 10 minutes without a poll, and the broker deletes the queue 60 seconds after the last read if everything else fails. At most 3 taps run at once. Messages beyond 1,000 waiting in the tap queue are dropped oldest first and counted as "dropped".
- **Permissions**: it declares, binds, reads and deletes a queue, so it needs configure, write and read on the vhost, and **read-only mode** disables it (the worker refuses `rmq.tap.start` with `not_permitted`).
- **Agents**: the MCP tool `rabbitmq_tap` `{ vhost?, exchange? | queue?, routing_key?, seconds? (1–30, default 10), max_messages? (1–200, default 50) }` taps for a few seconds, deletes the tap queue and returns what it saw (payloads up to 4 KiB). It counts as a write: refused when read-only or `mcpAllowWrites` is off.
</details>

<details>
<summary><b>Live flow</b>: messages moving through the broker</summary>

<br>The **Flow** tab draws the broker left to right: producers (connections that publish, grouped by app) → exchanges → queues → consumers (grouped by app). Dots travel along every edge at a constant speed with a density that grows with log(msg/s), so busy paths stream and idle ones stand still. Edges are labelled with their rate; dead-letter edges (queue → `x-dead-letter-exchange` → DLQ) are dashed red; queues grow and glow with depth, take the warning/danger colours of your thresholds, and DLQs holding messages pulse.

- **Controls**: vhost picker, **Hide idle**, **Pause** (stops polling and animation), a legend, hover tooltips (name, msg/s in/out, depth, consumers) and a selection strip: click a node or an edge for its details. **Tap messages** on a selected exchange, queue or edge opens the Live tap feed for that path below the graph (closing it stops the tap).
- **Data** (`rmq.flow { vhost?, maxNodes? }`, read only, GET only): per tick six column-filtered lists (queues, exchanges, bindings, channels, connections, consumers), `/api/overview` rates mode at most every 30 s, and `GET /api/exchanges/{vhost}/{name}` for at most the 30 busiest exchanges, whose `incoming`/`outgoing` give exact per-channel and per-queue rates. RabbitMQ fills those only with `management.rates_mode = detailed`; otherwise (the default `basic`) the edges are estimated from bindings and per-object rates, marked as such, and the detail requests stop after the first empty answer. With `rates_mode = none` the graph shows bindings with no rates and says so.
- **Big brokers**: the busiest 40 nodes stay (DLQs holding messages always do), the rest of each column folds into a "+N more" node. Node ids and order stay stable between ticks, so nothing jumps; new nodes slot in next to their neighbours and positions ease into place.
- **Cost**: the tab polls every `flowSeconds` (default 2, minimum 1) only while it is open and the panel is visible, one request at a time, separately from the status bar poll. At most 600 particles are drawn, with `requestAnimationFrame`; the animation stops while the panel is hidden and everything stops when you leave the tab.
- **Try it without a broker**: `node scripts/flow-demo.mjs` serves the flow view on a fictional shop broker at `http://127.0.0.1:47680/src/flow/index.html?demo`.
</details>

## 🔀 Broker profiles and .env detection

Save several brokers (local, staging, production …) as profiles and switch with the **Broker profile** select at the top of the panel.

- **Storage**: profiles live in plugin storage under `profiles` (`{ id, name, url, username, vhost, readOnly, tone? }[]`), the chosen one under `activeProfile`, passwords in secrets as `password:<id>`. With no profiles, the settings and the `password` secret are the implicit "Default" profile, exactly as before (no migration).
- **Scope**: the active profile's url, username, vhost and readOnly override the settings. The status bar, panel, management actions and MCP server share one connection function (`loadConnection`), so they all switch together, and switching polls at once.
- **Per-profile data**: trend history and watchlist are kept per profile (`history:<id>`, `watchlist:<id>`; Default keeps the original `history` and `watchlist` keys). Deleting a profile also deletes its password and history.
- **Status bar**: for a profile other than Default the text gets a prefix like `[Local copy] 11.3k msgs`, and the tooltip's first line shows the profile name and URL. Color and icon are unchanged.
- **Profiles section** (collapsible, bottom of the panel): list, Add / Edit / Delete (two-step confirm) and Test connection (`GET /api/overview` → cluster name and version, or the error). New profiles whose name or URL contains the word `prod`, `production`, `prd` or `live` start **read-only**; you can turn it off, but a warning stays. Leaving the password empty while editing keeps the stored one. Passwords never appear in panel answers or logs (only `hasPassword`).
- **Workspace .env detection** (`autoDetectEnv`, on by default, `workspace:read`): on `workspace.changed` and at start, the focused workspace is looked up with `workspace.list`. Only when its `hostId` is `local`/null and it is not a WSL path (`\\wsl.localhost\` …) are the root `.env`, `.env.local` and `.env.development` read (for each variable the first file wins; up to 256 KiB per file). Recognized variables: `RABBITMQ_MANAGEMENT_URL`, `RABBITMQ_URL`, `AMQP_URL`, `CLOUDAMQP_URL`, and `RABBITMQ_HOST` / `RABBITMQ_PORT` / `RABBITMQ_USER` (`_USERNAME`) / `RABBITMQ_PASS` (`_PASSWORD`) / `RABBITMQ_VHOST`. `amqp://user:pass@host:5672/vhost` becomes the management URL `http://host:15672`, and `amqps` or port 5671 becomes `https://host:15671`; `RABBITMQ_MANAGEMENT_URL` wins when present. URL-encoded user, password and vhost (`%2F` = `/`) are decoded.
  - A match becomes an unsaved profile `Workspace: <workspace name>`, active automatically while that workspace is focused, with its password in worker memory only. The header shows a **Detected from .env** badge and a **Save as profile** button (which stores the password in secrets too).
  - Turning on **Pin profile** (storage `pinnedProfile`), or choosing a saved profile or Default in the select, makes your choice win over detection. Choosing the detected profile in the select unpins.

## Amazon SQS

In the panel, open **Profiles → Add profile → Amazon SQS**. Enter a region such as `us-east-1`. Choose **Access keys** (with an optional session token) or **AWS profile** and enter a profile name from `~/.aws`. The plugin keeps secret keys and session tokens in Orca’s encrypted secret store.

AWS profiles support AssumeRole, MFA prompts, cached IAM Identity Center (SSO) sessions and `credential_process`. If your SSO session has expired, run `aws sso login --profile <name>` to refresh it. Set an optional endpoint for LocalStack or ElasticMQ and a queue name prefix to limit discovery. Test the connection, save the profile and select it.

- **Queues and alerts** — View the overview, queue details and DLQs. Watch queues, set thresholds and track depth over time. Publish, get, purge, create and delete queues, or redrive a DLQ. Read-only mode and confirmations apply. RabbitMQ alone has Topology, Flow, Cluster, Connections, Channels, Admin, exchanges, bindings, live tap, stream browsing, definitions diff and `x-death` details. SQS shows consumer counts as **—**.
- **Polling** — The SQS default is 30 seconds. Each poll lists queues and reads attributes once per queue. The profile form estimates requests per day from the interval and queue count. Four queues take about 14,400 requests per day at the default interval.
- **CloudWatch rates** — Off by default. Turn them on to fetch sent and deleted message rates and the age of the oldest message every five minutes. The plugin estimates about $0.17 per queue per month. With the option off, depth trends still work and rates show **—**.
- **Peek** — SQS increments the receive count even when a message becomes visible again immediately. If a queue has a redrive policy, the panel shows its receive limit and asks for a two-step confirmation before peeking. The same guard applies to search fetch. MCP peek refuses those queues.
- **FIFO publish** — For a queue such as `payments.fifo`, enter a message group ID and a deduplication ID if content-based deduplication is off. Standard queues also support a per-message delay. Headers become SQS message attributes.
- **Purge** — SQS allows one purge per queue every 60 seconds. The panel shows the remaining wait.
- **DLQ redrive** — A move task sends all messages from a DLQ such as `orders-dlq` back to their source queues or to a destination you choose. You can set a rate limit and track or cancel the task in the panel.

## ⚙️ Configuration

Open **Settings → Plugins → Queue Visualizer**. Zero disables a threshold. The default is the local development broker; use HTTPS for remote connections. The password is set in the panel's Connection section (or per profile), never in settings.

| Key | Setting | Default | Description |
| --- | --- | --- | --- |
| `url` | Management URL | `http://localhost:15672` | RabbitMQ Management API base URL. |
| `username` | Username | `guest` | Management API username. |
| `vhost` | Virtual host | *(empty)* | Empty monitors all virtual hosts. |
| `queueFilter` | Queue regex | *(empty)* | Optional queue name regular expression. |
| `dlqPattern` | Dead-letter regex | `(\.dlq\|\.dead\|[-_.]dlx\|[-_]dlq)$` | Regular expression identifying dead-letter queues. |
| `pollSeconds` | Poll interval (seconds) | `5` | Seconds between refreshes, 2–300. |
| `metric` | Threshold metric | `messages` | Message count used for alerts: `messages`, `ready` or `unacked`. |
| `warnAt` | Warning threshold | `1000` | Warning count; zero disables. |
| `dangerAt` | Danger threshold | `10000` | Danger count; zero disables. |
| `warnOnDlq` | Warn on dead letters | `true` | Warn when a dead-letter queue has messages. |
| `warnOnStalled` | Warn on stalled queues | `false` | Warn when a nonempty queue has no consumers. |
| `readOnly` | Read-only mode | `false` | Hide and refuse publish, get, purge, delete and close actions. |
| `autoDetectEnv` | Detect broker from workspace .env | `true` | Read `RABBITMQ_URL`, `AMQP_URL` and similar from the focused local workspace's `.env`, `.env.local` and `.env.development`, and use that broker while the workspace is focused (unless a profile is pinned). |
| `notifyLevel` | Notify on critical / recovery | `true` | Desktop notification when the overall level rises to critical, and when it recovers to OK afterwards. |
| `notifyDlq` | Notify on new dead letters | `true` | Desktop notification when the total number of dead-lettered messages grows. |
| `notifyWatch` | Notify on watched queues | `true` | Desktop notification when a watched queue loses all consumers or crosses its own threshold. |
| `mcpAllowWrites` | Let agents publish and redrive through the MCP server | `false` | When off, the rabbitmq MCP server refuses `rabbitmq_publish` and `rabbitmq_redrive_dlq`. Read-only mode refuses them too. |

## 🤖 MCP for agents

While the plugin is enabled, its worker serves an MCP server (Streamable HTTP, JSON responses only) at **`http://127.0.0.1:15690/mcp`** and registers it with Orca as `rabbitmq` through the manifest's `contributes.mcpServers`. Agents Orca starts can use the tools with the active RabbitMQ or SQS profile.

**Enable it**: Settings → MCP servers → **From plugins** → `rabbitmq`, then choose the agents and workspaces (new workspaces have it on by default). `orca mcp list` shows whether it is registered.

| Tool | Access | What it does |
| --- | --- | --- |
| `queue_overview` | Read | Broker status, totals, DLQs and watched queues. |
| `queue_list` | Read | Queues by depth. Includes FIFO and delayed counts on SQS. |
| `queue_get` | Read | Details for one queue. |
| `queue_peek` | Read | Peek and requeue. On SQS, refuses queues with a redrive policy. |
| `queue_publish` | Write · opt-in | Publish to a queue. Supports SQS FIFO fields and delay. |
| `queue_redrive` | Write · opt-in | Redrive a DLQ. On SQS, starts a move task and returns its handle. |

Existing `rabbitmq_*` names still work. The tools below keep their RabbitMQ inputs. RabbitMQ-only operations remain available on RabbitMQ profiles.

| Tool | Access | What it does |
| --- | --- | --- |
| `rabbitmq_overview` | read | Status summary: level and reasons, totals and rates, node alarms, DLQs holding messages, queues without consumers, the 10 largest queues and watched queues. Follows the vhost and queue-regex settings. |
| `rabbitmq_list_queues` | read | `{ filter?, vhost?, nonEmptyOnly?, limit? (1–500, default 50) }`: queues, largest first. |
| `rabbitmq_get_queue` | read | `{ vhost?, name }`: details, consumers and bindings. |
| `rabbitmq_peek_messages` | read | `{ vhost?, queue, count? (1–50, default 5) }`: requeue mode only (nothing is removed, but messages are marked redelivered and may be reordered); payloads shown up to 4 KiB. |
| `rabbitmq_publish` | **write** · opt-in | `{ vhost?, queue? \| exchange? + routing_key?, payload, content_type?, headers?, properties?, persistent? }` |
| `rabbitmq_redrive_dlq` | **write** · opt-in | `{ vhost?, from, to?, count? (number or "all", default "all"), strip_x_death? (default true) }`: without `to` it finds the source queue like the panel does, and uses the panel's redrive logic. |

Omitting `vhost` uses the vhost setting, or `/` when that is empty (`list_queues` covers every vhost).

- **Writes are opt-in**: while **Let agents publish and redrive through the MCP server** (`mcpAllowWrites`) is off, the default, publish and redrive are refused. **Read-only mode** refuses publish, redrive and peek. Refusals and errors come back as readable `isError: true` tool results, not JSON-RPC errors.
- **Security**: binds to `127.0.0.1` only. A `Host` other than `127.0.0.1:15690` / `localhost:15690`, or an `Origin` header other than `http://127.0.0.1:15690` / `http://localhost:15690`, gets 403 (DNS-rebinding protection). Request bodies are capped at 1 MiB. **There is no authentication**, so any other local process on this machine can call it.
- **Port**: the manifest URL must be fixed, so it is `15690`. If the port is busy the worker retries for a few seconds and then logs it; the status bar and panel keep working, only the agent tools are missing.

```sh
curl -s http://127.0.0.1:15690/mcp -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"queue_list","arguments":{"nonEmptyOnly":true,"limit":5}}}'
```

## 🛡️ Safety and permissions

| Orca permission | Used for |
| --- | --- |
| `trusted-worker` (execution) | A Node.js worker on the Orca host polls the Management API and serves the MCP server on loopback. |
| `settings:own` | Reading the plugin's own settings (URL, user, thresholds, switches). |
| `secrets:own` | Broker passwords (`password`, `password:<id>`) in Orca's encrypted secret file. |
| `storage:own` | Watchlists, trend history, saved profiles and the active profile. |
| `notifications:show` | Desktop alerts for critical levels, new dead letters and watched queues. |
| `workspace:read` | Finding the focused local workspace so its `.env` can be read for broker detection. |

- **Read-only mode** hides every change control, and the worker refuses those requests too, so a hidden button is never the only guard.
- **Production-looking profiles** (`prod`, `production`, `prd`, `live`) start read-only.
- **Passwords** are stored in Orca's encrypted secrets and are never shown in the panel, returned by requests or logged. Passwords detected in `.env` stay in worker memory unless you save the profile.
- **Changes only happen when you act**: auto refresh never calls Get, and every destructive action needs a two-step confirm.

## 🧩 How it works

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="assets/diagrams/architecture.en.dark.png">
  <img src="assets/diagrams/architecture.en.light.png" alt="Orca status bar, panel and agents talk to the plugin worker (poller, request handlers, MCP server on 127.0.0.1:15690), which reads RabbitMQ over HTTP and AMQP and keeps history, profiles and secrets in Orca storage">
</picture>

The worker polls the Management API, builds one snapshot (levels, DLQs, watched queues, trends), updates the status bar and posts the snapshot to the panel. The panel asks the worker for details, lists, topology, admin data and actions with `plugin.request`. The MCP server runs in the same worker and shares its connection and safety checks.

## 🛠️ Development

No npm dependencies and no build step: Orca loads the TypeScript sources directly.

```sh
orca plugin dev watch .                   # load this folder with hot reload
orca plugin types .                       # refresh the API type stubs
npx -y -p typescript tsc -p . --noEmit    # type-check
orca plugin validate .                    # manifest and store media
orca plugin test .                        # unit and panel tests
```

**How the panel runs**: the panel is an html panel (`src/frame/index.html`) so it can draw the Flow canvas, yet its UI is still written with Orca's components API (`src/panel.tsx`, `src/ui/`). An import map points `orca` at `src/frame/orca.ts`, a small implementation of that API (atoms, the component catalog, the worker bridge) that renders to the DOM. The same components still run under `orca/testing` in the tests. `orca plugin check` renders components panels only, so it no longer renders this one.

**Store media**: run `node scripts/shoot-showcase.mjs` with Node 22+, JDK 21, and a sibling RabbitMQ JetBrains checkout whose vendored UI matches this plugin. Set `JB_REPO` to that checkout if it lives outside the default path in the script. The script uses that checkout’s Playwright and Chromium to capture its fixture-only dev server into `.orca/shots/showcase/`. Then run `scripts/render-media.sh` to compose `assets/icon.png`, `assets/cover.png`, and `assets/screenshots/*.png` from the HTML in `assets/src` with headless Chrome.

<details>
<summary><b>Calling worker requests from the CLI</b> (use test queues only)</summary>

```sh
orca plugin dev request . rmq.declareQueue --data '{"vhost":"/","name":"orca-plugin-smoke-test","durable":false,"autoDelete":false}'
orca plugin dev request . rmq.publish --data '{"vhost":"/","exchange":"","routingKey":"orca-plugin-smoke-test","payload":"{\"hello\":1}","contentType":"application/json","repeat":3}'
orca plugin dev request . rmq.peek --data '{"vhost":"/","queue":"orca-plugin-smoke-test","count":3,"requeue":true}'
orca plugin dev request . rmq.purge --data '{"vhost":"/","queue":"orca-plugin-smoke-test"}'
orca plugin dev request . rmq.deleteQueue --data '{"vhost":"/","queue":"orca-plugin-smoke-test"}'
orca plugin dev request . rmq.redriveTargets --data '{"vhost":"/","queue":"orca-smoke-dlq"}'
orca plugin dev request . rmq.redrive --data '{"vhost":"/","from":"orca-smoke-dlq","to":"orca-smoke-src","count":3,"stripXDeath":true}'

# Watchlist (changes plugin storage only, never the broker)
orca plugin dev request . rmq.watchlist
orca plugin dev request . rmq.watchlist --data '{"entries":[{"vhost":"/","name":"orders","warnAt":1000,"dangerAt":5000}]}'
orca plugin dev request . rmq.refresh --json   # check watched and trends in the answer
orca plugin dev request . rmq.watchlist --data '{"entries":[]}'

# Profiles
orca plugin dev request . rmq.profiles.save --data '{"name":"Local copy","url":"http://localhost:15672","username":"guest","vhost":"","readOnly":false,"password":"guest"}'
orca plugin dev request . rmq.testProfile --data '{"id":"local-copy"}'
orca plugin dev request . rmq.profiles.activate --data '{"id":"local-copy"}'
orca plugin dev request . rmq.profiles.list
orca plugin dev request . rmq.profiles.delete --data '{"id":"local-copy"}'   # falls back to Default if it was active
```
</details>

<details>
<summary><b>Project layout</b></summary>

```text
orca-plugin.json       manifest: panel, commands, status bar, settings, MCP server, store media
src/worker.ts          polling, status bar, notifications, request routing
src/handlers/          management actions, redrive, topology, admin, profiles
src/panel.tsx          the sidebar panel; src/ui/ holds its sections
src/frame/             the html panel page and its `orca` module (components API on DOM)
src/flow/              the Flow tab's canvas view; src/flow-model.ts  its graph
src/model.ts           snapshot, levels and status bar text (shared by worker and panel)
src/client.ts          Management API client
src/mcp/               MCP server, router and tools
src/profiles.ts        broker profiles; src/env-detect.ts  .env detection
src/topology-model.ts  routing tree and dead-letter chains
src/panel.check.ts     check scenarios
scripts/               flow demo, capture and render scripts
assets/                icon, cover, screenshots; assets/src/ holds their sources
```
</details>

## 🩺 Troubleshooting

<details>
<summary><b>"Authentication failed (401)"</b></summary>

The username or password is wrong. Set the password in the panel's **Connection** section (or edit the profile) and check the username in settings. RabbitMQ's stock `guest` user can only log in from localhost.
</details>

<details>
<summary><b>403, or Admin shows "Not available for this user"</b></summary>

The user is missing a RabbitMQ tag. Monitoring data needs `monitoring` (or `administrator`); the Admin sections need `administrator`, and Policies also accepts `policymaker`. Add the tag in the Management UI or use another user.
</details>

<details>
<summary><b>The status bar says "RabbitMQ down"</b></summary>

The Management API did not answer. Hover the item for the error. Check that the URL points at the management port (`15672`, not AMQP's `5672`), that the `rabbitmq_management` plugin is enabled, and that the host is reachable. Requests time out after 4 seconds.
</details>

<details>
<summary><b>Agents have no rabbitmq tools / port 15690 is busy</b></summary>

Enable the server under Settings → MCP servers → From plugins and check `orca mcp list`. If another process holds `15690`, the worker logs it after a few retries (`orca plugin logs`); free the port and reload the plugin. The status bar and panel work either way.
</details>

<details>
<summary><b>.env detection does nothing (WSL, SSH, remote workspaces)</b></summary>

Detection only reads local workspaces: not WSL paths (`\\wsl.localhost\…`) and not SSH or other remote hosts. Save a profile by hand for those. Also check that `autoDetectEnv` is on and no profile is pinned.
</details>

## 🗺️ Roadmap

- Shovel and federation status
- Per-queue rate charts in queue details
- Stream queue offsets and consumers
- Localized panel text

Ideas and bug reports are welcome in [issues](https://github.com/slg1119/orca-rabbitmq-visualizer/issues).

## 📄 License

[MIT](LICENSE) © 2026 slg1119. Not affiliated with or endorsed by the RabbitMQ project or Broadcom.

<div align="right"><a href="#top">↑ Back to top</a></div>
