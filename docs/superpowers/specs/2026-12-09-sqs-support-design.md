# Amazon SQS support and rename to "Queue Visualizer: RabbitMQ & SQS"

Status: approved in chat on 2026-12-09. Applies to the Orca plugin (this repo) and the JetBrains plugin (`slg1119/jetbrains-rabbitmq-visualizer`), which vendors this repo's `src/` UI.

## Goal

Watch and operate Amazon SQS queues from the same plugin, with almost the same features as RabbitMQ: status bar, overview, queue list and detail, dead-letter queues and redrive, publish and get messages, watchlist and alerts, read-only mode and MCP tools. Rename the plugin to **Queue Visualizer: RabbitMQ & SQS** and release both plugins as **2.0.0**.

## Decisions

| Topic | Decision |
|---|---|
| Packaging | Same plugin. A profile chooses its broker. |
| Name | Display name "Queue Visualizer: RabbitMQ & SQS". Plugin IDs, repository URLs and the MCP server name `rabbitmq` stay the same, so installs update in place and agent configs keep working. |
| AWS auth | Access keys typed in the profile, `~/.aws` static profiles with session tokens, AssumeRole, IAM Identity Center (SSO) cached tokens, `credential_process`. |
| Dependencies | None added. SigV4 and credential loading are written by hand with Node `crypto` (Orca) and `java.net.http` + `javax.crypto` (JetBrains). |
| Version | 2.0.0 for both plugins. Existing RabbitMQ profiles and settings carry over unchanged. |

## Architecture

### Broker providers (Orca worker)

- New interface `BrokerProvider`. Today's `client.ts` and the RabbitMQ code built on it become `RabbitProvider` with no behaviour change. New code for SQS lives in `src/sqs/`: `sigv4.ts`, `credentials.ts` (keys, profiles, AssumeRole, SSO, `credential_process`), `client.ts` (SQS JSON protocol, STS, CloudWatch), `provider.ts` (maps SQS to the snapshot and requests).
- The worker picks the provider from the active profile's `kind`. Poller, history, alerts, watchlist and status bar code stay broker-neutral and talk only to `BrokerProvider`.
- The snapshot keeps its shape. SQS mapping:
  - ready ← `ApproximateNumberOfMessages`
  - unacked ← `ApproximateNumberOfMessagesNotVisible`
  - new optional `delayed` ← `ApproximateNumberOfMessagesDelayed`
  - consumers: `null`, shown as "—"
  - vhost slot ← region and account (`us-east-1 · 123456789012`)
  - DLQ links come from `RedrivePolicy.deadLetterTargetArn` (exact), not from name heuristics.
- The snapshot gains `capabilities`, a set of flags the UI reads to hide what a broker lacks: `topology`, `flow`, `cluster`, `connections`, `admin`, `tap`, `stream`, `exchanges`, `definitions`, `consumers`, `xDeath`, `moveTasks`, `fifo`, `cloudwatchRates`.
- Panel ↔ worker request names keep the `rmq.*` prefix. They are internal, and renaming them would break the JetBrains bridge. New SQS-only requests also use `rmq.*` (for example `rmq.moveTask.start`).

### Profiles

- Profiles gain `kind: 'rabbitmq' | 'sqs'`. A missing `kind` means `rabbitmq`.
- SQS profile fields: `region`, `auth` (`keys` | `profile`), `awsProfile` (name in `~/.aws`), optional `endpoint` (LocalStack or ElasticMQ), optional `queuePrefix`, optional `cloudwatchRates` (default off).
- Secret access keys and session tokens are stored like RabbitMQ passwords: Orca secrets or the IDE Password Safe only. They never appear in logs, events, panel responses or MCP answers.
- Profiles are read-only at start when the profile name or the AWS profile name looks like production (`prod`, `production`, `prd`, `live`).

### AWS credentials

- Static keys from the profile or `~/.aws/credentials`, including `aws_session_token`.
- AssumeRole: `role_arn` with `source_profile` or `credential_source`, `external_id`, `duration_seconds`, `role_session_name`. `mfa_serial` makes the panel ask for an MFA code. Temporary credentials stay in memory until they expire.
- SSO: both `sso_session` and the legacy `sso_start_url` profile forms. Reads the token from `~/.aws/sso/cache/<sha1>.json` and calls the SSO portal `GetRoleCredentials`. When the token is missing or expired, the panel tells the user to run `aws sso login --profile <name>`. The plugin does not run the device login itself.
- `credential_process`: runs only for the profile the user selected, with a timeout. Its output is parsed and never logged.
- Region and endpoint come from the profile, then `~/.aws/config`.

## SQS features

- **Polling**: `ListQueues` (paginated, optional prefix) plus `GetQueueAttributes All` per queue, with limited concurrency. The default interval for SQS profiles is 30 s. Settings show the estimated requests per day for the current interval and queue count.
- **Rates**: queue attributes cannot separate in and out. A `cloudwatchRates` toggle (default off) reads `NumberOfMessagesSent`, `NumberOfMessagesDeleted` and `ApproximateAgeOfOldestMessage` with `GetMetricData` every 5 minutes. Settings note the cost (about $17 a month for 100 queues). With it off, trends show depth only and rates show "—".
- **Peek and Get messages**:
  - `ReceiveMessage` with `VisibilityTimeout=0`, so messages become visible again at once. This still raises `ApproximateReceiveCount`.
  - For queues with a `RedrivePolicy`, peek is blocked by default. The panel shows "messages move to the DLQ after N receives" and allows a two-step confirmed peek.
  - Ack mode receives, then calls `DeleteMessage`.
  - Search fetch follows the same rules.
- **Publish**:
  - `SendMessage`. Headers map to message attributes. Delay seconds are supported.
  - FIFO queues (`.fifo`) show `MessageGroupId` and `MessageDeduplicationId` fields.
  - Templates, publish from file and replay keep working.
- **DLQ and redrive**:
  - Uses `StartMessageMoveTask`, either to the source queues or to a chosen queue, with an optional max messages per second.
  - `ListMessageMoveTasks` shows progress. `CancelMessageMoveTask` stops a task.
  - "Why they died" shows the receive count, `DeadLetterQueueSourceArn` and sent time instead of x-death.
- **Queue management**:
  - Purge (`PurgeQueue`). The button shows the 60 s cooldown.
  - Create a queue: Standard or FIFO, visibility timeout, retention and DLQ wiring through `RedrivePolicy`.
  - Delete a queue.
- **Same as RabbitMQ**: watchlist and thresholds, alerts, status bar, read-only mode with the worker refusing writes, two-step confirms on destructive actions, auto refresh that never receives messages.
- **Hidden for SQS**: Topology, Flow, Cluster, Connections and Channels, Admin, taps, streams, definitions diff, exchanges and bindings.

## MCP

- New broker-neutral tools: `queue_overview`, `queue_list`, `queue_get`, `queue_peek`, `queue_publish`, `queue_redrive`. They work for both brokers through the active provider.
- Existing `rabbitmq_*` tools remain as aliases with unchanged behaviour.
- `queue_peek` refuses queues with a `RedrivePolicy` on SQS.
- `queue_publish` and `queue_redrive` stay behind the existing "let agents publish and redrive" setting and read-only mode.
- AWS credentials never appear in tool output.

## JetBrains

- The Kotlin backend gets the same provider split and an `SqsProvider` that answers the same `rmq.*` requests with the same JSON shapes.
- SigV4 and credential loading are written by hand, with no AWS SDK, so the plugin stays small and its behaviour matches the Orca worker.
- UI is vendored with `scripts/sync-ui.sh` as today. The DevServer gains SQS fixtures.

## Testing

- Never against a real AWS account.
- SigV4: AWS's published SigV4 test vectors run in both codebases and must give identical signatures.
- SQS API: an ElasticMQ container on a port that does not clash with the existing test ports (25672/35672).
- AssumeRole and message move tasks: a LocalStack container.
- SSO and `credential_process`: unit tests with fake cache files, a local HTTP stub and a stub command.
- Fixtures and store images use fictional account IDs (`123456789012`) and queue names only.
- Existing suites keep passing. The RabbitMQ behaviour of the provider refactor is checked against today's tests before any SQS code lands.

## Delivery order

1. Wave 1, in parallel:
   - Orca `BrokerProvider` refactor with no behaviour change.
   - Orca AWS SigV4 and credentials module.
   - JetBrains AWS SigV4 and credentials module.
2. Wave 2:
   - Orca `SqsProvider`, `capabilities` and SQS profile form.
   - Then UI work: capability hiding, FIFO fields, purge cooldown, move tasks, peek guard.
   - MCP `queue_*` tools.
3. Wave 3: JetBrains `SqsProvider`, then vendor the UI.
4. Wave 4:
   - Rename: manifests, plugin.xml, READMEs (en/ko, both repos), architecture diagrams.
   - SQS store media.
   - Release Orca 2.0.0 and JetBrains 2.0.0.

## Out of scope

- Running the SSO device login inside the plugin.
- Kafka or other brokers.
- SNS topics and subscriptions.
- Editing queue attributes other than at creation and the DLQ wiring.
