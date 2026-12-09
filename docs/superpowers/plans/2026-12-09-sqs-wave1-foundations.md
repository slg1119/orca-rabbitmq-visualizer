# SQS Wave 1: broker providers and AWS auth — Implementation Plan

> **For agentic workers:** Each task below is one worker. Steps use checkbox (`- [ ]`) syntax. Work test-first, commit after each green step, and do not touch files outside your task's list unless a test forces it (say so in your report).

**Goal:** Lay the ground for SQS without changing what users see: a broker provider layer in the Orca worker, and hand-written AWS SigV4 + credential loading in both the Orca worker and the JetBrains plugin.

**Architecture:** The Orca worker gets a `BrokerProvider` interface. Today's RabbitMQ calls go through `rabbitProvider()`, and the snapshot gains `broker` and `capabilities`. AWS signing and credentials live in `src/sqs/` (Orca) and `io.github.slg1119.rabbitmq.aws` (JetBrains). Both are pure modules with injected I/O, checked against the same signature vectors.

**Tech Stack:**
- Orca: TypeScript run directly by Orca, `orca/testing`, Node built-ins only (`node:crypto`, `node:fs/promises`, `node:os`, `node:child_process`), declared in `src/handlers/node-fs.d.ts`-style stubs.
- JetBrains: Kotlin, kotlinx.serialization, JUnit 5, `java.net.http` through the existing `HttpTransport`, `javax.crypto`.

**Spec:** `docs/superpowers/specs/2026-12-09-sqs-support-design.md` (read it first).

## Global Constraints

- No new dependencies in either repo (no AWS SDK, no npm packages, no new Gradle artifacts).
- RabbitMQ behaviour must not change. Every existing test keeps passing. Panel ↔ worker request names keep the `rmq.*` prefix.
- AWS secrets (secret access key, session token, SSO access token, `credential_process` output) never go into logs, error messages, events, panel answers or MCP output. Error messages may name the profile, never the secret.
- Never call a real AWS endpoint in tests. Use injected fakes or local stubs only.
- Fixtures use fictional data only: account `123456789012`, key id `AKIDEXAMPLE`, secret `wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY`.
- Orca checks: `orca plugin test .`, `npx -y -p typescript tsc -p . --noEmit` (exactly 6 baseline errors allowed, no new ones), `orca plugin validate .`.
- JetBrains check: `./gradlew test`.

### Shared SigV4 vectors (both codebases must reproduce these exactly)

All three use secret `wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY` and key id `AKIDEXAMPLE`.

1. **AWS `get-vanilla`.** `GET /`, no query, headers `Host: example.amazonaws.com` and `X-Amz-Date: 20150830T123600Z`, empty body, region `us-east-1`, service `service`.
   Expected `Authorization`:
   `AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20150830/us-east-1/service/aws4_request, SignedHeaders=host;x-amz-date, Signature=5fa00fa31553b73ebf1942676e86291e8372ff2a2260956d9b8aae1d763fbf31`
2. **AWS IAM `ListUsers` docs example.** `GET /?Action=ListUsers&Version=2010-05-08`, headers `Host: iam.amazonaws.com`, `Content-Type: application/x-www-form-urlencoded; charset=utf-8`, `X-Amz-Date: 20150830T123600Z`, empty body, region `us-east-1`, service `iam`.
   - Signing key (hex): `c4afb1cc5771d871763a393e44b703571b55cc28424d1a5e86da6ed3c154a4b9`
   - Expected `Authorization`: `AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20150830/us-east-1/iam/aws4_request, SignedHeaders=content-type;host;x-amz-date, Signature=5d672d79c15b13162d9279b0855cfba6789a8edb4c82c400e06b5924a6f2b5d7`
3. **SQS JSON request.** `POST /`, headers:
   - `Host: sqs.us-east-1.amazonaws.com`
   - `Content-Type: application/x-amz-json-1.0`
   - `X-Amz-Date: 20261209T010203Z`
   - `X-Amz-Target: AmazonSQS.ListQueues`
   - `X-Amz-Security-Token: FQoGZXIvYXdzEXAMPLETOKEN`

   Body `{"QueueNamePrefix":"orders"}`, region `us-east-1`, service `sqs`.
   Expected `Authorization`:
   `AWS4-HMAC-SHA256 Credential=AKIDEXAMPLE/20261209/us-east-1/sqs/aws4_request, SignedHeaders=content-type;host;x-amz-date;x-amz-security-token;x-amz-target, Signature=0bae48b534380db0a7d22c12dc8bca0809e14408eefd844b277498965df74d40`

SigV4 rules these vectors encode:
- Sign every header passed in, lowercase names, sorted. Trim values and collapse inner spaces.
- Canonical query: parameters sorted by name, RFC 3986 encoded.
- Canonical path: each segment RFC 3986 encoded, `/` for empty.
- Payload hash: SHA-256 hex of the body.
- Do **not** add `x-amz-content-sha256` (SQS, STS and the vectors don't use it).

---

### Task 1 (Orca): BrokerProvider layer, no behaviour change

**Files:**
- Create: `src/broker/provider.ts`, `src/broker/rabbit.ts`, `src/broker/provider.test.ts`
- Modify:
  - `src/worker.ts`: the poll loop and the `rmq.queue`, `rmq.publish`, `rmq.peek`, `rmq.purge`, `rmq.deleteQueue`, `rmq.declareQueue` handlers.
  - `src/model.ts`: add `broker?` and `capabilities?` to `Snapshot`.
  - `src/protocol.ts`: if the snapshot type is re-exported there.
  - RabbitMQ-only handlers get a capability guard: `rmq.list`, `rmq.exchange`, exchange/binding/connection writes in `src/worker.ts`, and `src/handlers/{topology,flow,admin,cluster,tap,stream}.ts`.

**Interfaces (produced, later waves rely on these names):**

```ts
// src/broker/provider.ts
import type { RawData, PeekedMessage, PublishInput } from '../client'
export type BrokerKind = 'rabbitmq' | 'sqs'
export type Capabilities = {
  topology: boolean; flow: boolean; cluster: boolean; connections: boolean; admin: boolean
  tap: boolean; stream: boolean; exchanges: boolean; definitions: boolean; consumers: boolean
  xDeath: boolean; moveTasks: boolean; fifo: boolean; cloudwatchRates: boolean
}
export const RABBIT_CAPABILITIES: Capabilities  // all true except moveTasks, fifo, cloudwatchRates = false
export type QueueOptions = { durable: boolean; auto_delete: boolean; arguments: Record<string, unknown> }
export interface BrokerProvider {
  readonly kind: BrokerKind
  readonly capabilities: Capabilities
  fetchRaw(): Promise<RawData>
  /** Same answer shape rmq.queue returns today: queueDetail(row, bindings) plus sourceTypes. */
  queueDetail(vhost: string, name: string): Promise<unknown>
  publish(input: PublishInput): Promise<{ routed: boolean }>
  getMessages(vhost: string, queue: string, count: number, requeue: boolean): Promise<PeekedMessage[]>
  purgeQueue(vhost: string, queue: string): Promise<void>
  deleteQueue(vhost: string, queue: string, opts: { ifEmpty: boolean; ifUnused: boolean }): Promise<void>
  declareQueue(vhost: string, name: string, opts: QueueOptions): Promise<void>
}
/** invalid_params error: "<feature> is not available for <SQS|RabbitMQ> profiles." */
export function unsupported(kind: BrokerKind, feature: string): Error & { code: 'invalid_params' }
/** Throws unsupported() when the capability is off. */
export function requireCapability(provider: Pick<BrokerProvider, 'kind' | 'capabilities'>, key: keyof Capabilities, feature: string): void
```

```ts
// src/broker/rabbit.ts
export function rabbitProvider(config: Config, password: string): BrokerProvider
```

- `loadConnection()` and `loadProfileConnection()` in `src/worker.ts` also return `provider: BrokerProvider`. Their existing fields stay, because the MCP server and handlers read `config` and `password`.
- The snapshot posted with `rmq.updated` carries `broker: 'rabbitmq'` and `capabilities: RABBIT_CAPABILITIES`. This is set in `run()` next to `profile`, including on error snapshots.

- [ ] **Step 1: Write failing tests** in `src/broker/provider.test.ts`:
  - `requireCapability` throws `invalid_params` with the message `Topology is not available for SQS profiles.` for an SQS-like `{ kind: 'sqs', capabilities: { ...RABBIT_CAPABILITIES, topology: false } }`. It does not throw when the capability is on.
  - `rabbitProvider(config, 'pw').fetchRaw()` calls the same URLs as `fetchRaw(config, 'pw')`. Stub `globalThis.fetch` the way existing client tests do (look in `src/*.test.ts` for the pattern), record the requested paths and compare.
  - `RABBIT_CAPABILITIES` has `moveTasks`, `fifo` and `cloudwatchRates` false and every other key true.
- [ ] **Step 2: Run** `orca plugin test .` and confirm the new tests fail (module missing).
- [ ] **Step 3: Implement** `provider.ts` and `rabbit.ts`. `rabbit.ts` is a thin wrapper over the existing `client.ts` functions. Move the `rmq.queue` body (`getQueue` + `listQueueBindings` + `queueDetail` + `sourceTypes`) into `queueDetail` unchanged.
- [ ] **Step 4: Route the worker through the provider:**
  - `run()` uses `provider.fetchRaw()`.
  - The six handlers listed above call the provider. Inside `mutate`, the callback receives `(config, password)` as today. Get the provider from `loadConnection()` before calling `mutate`, or extend `mutate` to pass it as a third argument, keeping old callers working.
  - Add `requireCapability(...)` calls to the RabbitMQ-only handlers. With only RabbitMQ providers they never throw. Feature names: `Topology`, `Flow`, `Cluster`, `Connections`, `Admin`, `Taps`, `Streams`, `Exchanges`.
- [ ] **Step 5: Run** `orca plugin test .`, tsc (6 baseline errors only) and `orca plugin validate .`. All green.
- [ ] **Step 6: Commit** `refactor: route the worker through a broker provider`.

### Task 2 (Orca): AWS SigV4 and credentials

**Files:**
- Create:
  - `src/sqs/sigv4.ts`, `src/sqs/sigv4.test.ts`
  - `src/sqs/ini.ts`, `src/sqs/ini.test.ts`
  - `src/sqs/credentials.ts`, `src/sqs/credentials.test.ts`
  - `src/sqs/aws-env.ts` (real Node I/O)
- Modify: `src/handlers/node-fs.d.ts`, adding stub declarations only for the Node APIs you use (`node:crypto` createHash/createHmac, `node:child_process` execFile or spawn, `node:os` homedir).

**Interfaces (produced):**

```ts
// src/sqs/sigv4.ts
export type AwsCredentials = { accessKeyId: string; secretAccessKey: string; sessionToken?: string; expiration?: number /* epoch ms */ }
export type SignInput = {
  method: string; url: string; headers: Record<string, string>; body: string
  region: string; service: string; credentials: AwsCredentials; now: Date
}
/** Returns a new header map: the input headers plus host, x-amz-date, x-amz-security-token (if any) and authorization. */
export function signRequest(input: SignInput): Record<string, string>
export function signingKey(secret: string, yyyymmdd: string, region: string, service: string): Uint8Array
```

```ts
// src/sqs/ini.ts — AWS config/credentials INI: [name] and [profile name] sections, key = value, # and ; comments, indented continuation lines for nested keys (s3 = ...) may be skipped.
export function parseIni(text: string): Record<string, Record<string, string>>
```

```ts
// src/sqs/credentials.ts
export type CredentialSource =
  | { kind: 'keys'; accessKeyId: string; secretAccessKey: string; sessionToken?: string }
  | { kind: 'profile'; profile: string }
export type AwsEnv = {
  home: string
  env: Record<string, string | undefined>
  now(): number
  readFile(path: string): Promise<string | null>          // null when missing
  fetch(url: string, init: { method: string; headers: Record<string, string>; body?: string }): Promise<{ status: number; text(): Promise<string> }>
  runProcess(command: string, timeoutMs: number): Promise<string>   // stdout; throws on non-zero exit or timeout
  askMfa?(serial: string, profile: string): Promise<string>
}
export type CredentialErrorCode = 'sso_login_required' | 'mfa_required' | 'not_supported' | 'invalid_config' | 'sts_failed' | 'process_failed' | 'not_found'
export class CredentialError extends Error { readonly code: CredentialErrorCode; readonly profile?: string }
export type CredentialProvider = { get(): Promise<AwsCredentials>; region(): Promise<string | undefined> }
export function createCredentialProvider(source: CredentialSource, env: AwsEnv): CredentialProvider
```

```ts
// src/sqs/aws-env.ts
export function nodeAwsEnv(opts?: { askMfa?: AwsEnv['askMfa'] }): AwsEnv
```

Behaviour of `createCredentialProvider`:
- **Files:** `~/.aws/credentials` and `~/.aws/config` (honour `AWS_SHARED_CREDENTIALS_FILE` and `AWS_CONFIG_FILE`). In config the section is `[profile name]`, except `[default]`. In credentials it's `[name]`.
- **Resolution order for a profile:**
  1. `role_arn` → AssumeRole
  2. `sso_session` or `sso_start_url` → SSO
  3. `credential_process` → run it
  4. static `aws_access_key_id` and `aws_secret_access_key` (+ `aws_session_token`) from credentials, then config
  5. otherwise `not_found`
- **AssumeRole:**
  - Base credentials come from `source_profile` (resolved recursively; a cycle gives `invalid_config`) or `credential_source = Environment` (`AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY`, `AWS_SESSION_TOKEN`). Any other `credential_source` gives `not_supported`.
  - Call `POST https://sts.<region>.amazonaws.com/`, form body `Action=AssumeRole&Version=2011-06-15&RoleArn=…&RoleSessionName=…`. Add `DurationSeconds`, `ExternalId`, and `SerialNumber` + `TokenCode` when set. Sign with service `sts`.
  - Region: profile `region`, then `sts_regional_endpoints` ignored, else `us-east-1`.
  - Parse `AccessKeyId`, `SecretAccessKey`, `SessionToken`, `Expiration` from the XML.
  - `role_session_name` defaults to `queue-visualizer-<now>`.
  - With `mfa_serial` and no `askMfa`, throw `mfa_required`.
  - Non-2xx gives `sts_failed`, with the AWS error `Code` in the message but no request body.
- **SSO:**
  - With `sso_session = X`, read `[sso-session X]` from config (`sso_start_url`, `sso_region`). Otherwise use the profile's own `sso_start_url` / `sso_region`.
  - Token file: `~/.aws/sso/cache/<sha1hex(X or start url)>.json`. The fields are `accessToken` and `expiresAt` (ISO).
  - A missing or expired token throws `sso_login_required` with the message `Run: aws sso login --profile <name>`.
  - Then call `GET https://portal.sso.<sso_region>.amazonaws.com/federation/credentials?account_id=<sso_account_id>&role_name=<sso_role_name>` with header `x-amz-sso_bearer_token: <token>`. Read `roleCredentials.{accessKeyId,secretAccessKey,sessionToken,expiration}`; expiration is epoch ms.
- **`credential_process`:** run with a 30 s timeout and parse JSON `{ Version: 1, AccessKeyId, SecretAccessKey, SessionToken?, Expiration? }`. Bad output or a failure gives `process_failed`, without echoing stdout.
- **Caching:** cache resolved credentials in memory and refresh when `expiration - now < 5 min`.
- **`region()`:** the profile `region` from config, else `AWS_REGION`, else `AWS_DEFAULT_REGION`, else undefined.

- [ ] **Step 1: Failing SigV4 tests.** Encode the three shared vectors in `src/sqs/sigv4.test.ts`:
  - Vector 1: expect exact `authorization`.
  - Vector 2: expect the signing key hex and `authorization`.
  - Vector 3: expect `authorization` and that `x-amz-security-token` is present.
  - Also test that a query `b=2&a=1&a=0` canonicalizes sorted (`a=0&a=1&b=2`), and that a path `/foo bar/` encodes as `/foo%20bar/`.
- [ ] **Step 2:** Run and confirm the tests fail. **Step 3:** Implement `sigv4.ts` with `node:crypto`. **Step 4:** Green. **Commit** `feat(sqs): SigV4 signing`.
- [ ] **Step 5: Failing INI tests.** `[default]`, `[profile dev]`, `[sso-session corp]`, comments, `key=value` without spaces and blank lines.
- [ ] **Step 6:** Implement, go green, **commit** `feat(sqs): AWS INI parser`.
- [ ] **Step 7: Failing credential tests.** Use a fake `AwsEnv`: an in-memory file map, a recorded `fetch` that answers per URL, a fake `runProcess` and a fixed `now`. One test each for:
  - keys source, returned as is
  - static profile from credentials, plus session token
  - AssumeRole with `source_profile`: the STS request is signed with the source keys; the body contains `RoleArn` and `ExternalId`; the result comes from the XML; a second `get()` within expiry makes no second request
  - `source_profile` cycle → `invalid_config`
  - `credential_source = Ec2InstanceMetadata` → `not_supported`
  - `mfa_serial` without `askMfa` → `mfa_required`; with it, `SerialNumber` and `TokenCode` are in the body
  - SSO `sso_session` form: the cache path uses sha1 of the session name, and the bearer header is sent
  - SSO legacy form: sha1 of the start URL
  - expired SSO token → `sso_login_required`, with a message containing `aws sso login --profile dev`
  - `credential_process` happy path; bad JSON → `process_failed`, and the message does not contain the stdout text
  - no secret ever appears in any thrown message: assert `!message.includes(secret)` across the error cases
  - refresh when within 5 minutes of expiration
- [ ] **Step 8:** Implement `credentials.ts` and `aws-env.ts`. `aws-env.ts` is real I/O: `readFile` from `node:fs/promises` returning null on ENOENT, global `fetch`, `execFile('/bin/sh', ['-c', cmd])` with a timeout (on Windows `cmd.exe /c`), and `homedir()`.
- [ ] **Step 9:** Run all checks (test, tsc, validate). **Commit** `feat(sqs): AWS credential providers (keys, profiles, AssumeRole, SSO, credential_process)`.

### Task 3 (JetBrains): AWS SigV4 and credentials in Kotlin

**Repo:** `rabbitmq-jetbrains`. Package `io.github.slg1119.rabbitmq.aws`.

**Files:**
- Create in `src/main/kotlin/io/github/slg1119/rabbitmq/aws/`: `SigV4.kt`, `AwsIni.kt`, `AwsCredentials.kt`, `AwsEnv.kt`
- Create in `src/test/kotlin/io/github/slg1119/rabbitmq/aws/`: `SigV4Test.kt`, `AwsIniTest.kt`, `AwsCredentialsTest.kt`

**Interfaces (produced), mirroring Task 2 so the providers behave the same:**

```kotlin
data class AwsCredentials(val accessKeyId: String, val secretAccessKey: String, val sessionToken: String? = null, val expiration: Long? = null) {
    override fun toString() = "AwsCredentials(accessKeyId=$accessKeyId, secret=***)"   // never print secrets
}
data class SignInput(val method: String, val url: String, val headers: Map<String, String>, val body: String,
                     val region: String, val service: String, val credentials: AwsCredentials, val now: java.time.Instant)
object SigV4 {
    fun sign(input: SignInput): Map<String, String>      // input headers + host, x-amz-date, x-amz-security-token?, authorization
    fun signingKey(secret: String, yyyymmdd: String, region: String, service: String): ByteArray
}
object AwsIni { fun parse(text: String): Map<String, Map<String, String>> }
sealed interface CredentialSource {
    data class Keys(val accessKeyId: String, val secretAccessKey: String, val sessionToken: String? = null) : CredentialSource {
        override fun toString() = "Keys(accessKeyId=$accessKeyId, secret=***)"
    }
    data class Profile(val profile: String) : CredentialSource
}
enum class CredentialErrorCode { SSO_LOGIN_REQUIRED, MFA_REQUIRED, NOT_SUPPORTED, INVALID_CONFIG, STS_FAILED, PROCESS_FAILED, NOT_FOUND }
class CredentialException(val code: CredentialErrorCode, message: String, val profile: String? = null) : Exception(message)
interface AwsEnv {
    val home: String
    val env: Map<String, String>
    fun now(): Long
    fun readFile(path: String): String?
    suspend fun http(method: String, url: String, headers: Map<String, String>, body: String?): Pair<Int, String>
    fun runProcess(command: String, timeoutMs: Long): String
    suspend fun askMfa(serial: String, profile: String): String? = null
}
class CredentialProvider(source: CredentialSource, env: AwsEnv) {
    suspend fun get(): AwsCredentials
    fun region(): String?
}
fun systemAwsEnv(transport: io.github.slg1119.rabbitmq.client.HttpTransport): AwsEnv
```

The behaviour is identical to Task 2's "Behaviour of `createCredentialProvider`": same files and env vars, resolution order, STS form body, SSO cache path (sha1 hex), portal URL and header, `credential_process` JSON, 5-minute refresh, error codes and messages (for example `Run: aws sso login --profile <name>`), and secrets never in messages.

- `systemAwsEnv` uses the existing `HttpTransport` (see `client/HttpTransport.kt` for `HttpRequestSpec`/`HttpResponseSpec`), `ProcessBuilder` with a timeout (`/bin/sh -c` or `cmd.exe /c`), and `System.getProperty("user.home")`.

- [ ] **Step 1:** `SigV4Test` with the three shared vectors (exact strings) plus the query-sorting and path-encoding cases. Run `./gradlew test --tests '*SigV4Test'` and see it fail. Implement with `javax.crypto.Mac` HmacSHA256 and `MessageDigest` SHA-256. Green. **Commit** `feat(aws): SigV4 signing`.
- [ ] **Step 2:** `AwsIniTest` with the same cases as Task 2 Step 5. Implement, go green, **commit** `feat(aws): AWS INI parser`.
- [ ] **Step 3:** `AwsCredentialsTest` with the same cases as Task 2 Step 7, using a fake `AwsEnv` and `kotlinx-coroutines-test` `runTest`. Implement `AwsCredentials.kt` and `AwsEnv.kt`. Green.
- [ ] **Step 4:** Run `./gradlew test` (the whole suite stays green). **Commit** `feat(aws): AWS credential providers (keys, profiles, AssumeRole, SSO, credential_process)`.

---

## Later waves (separate plans, written after Wave 1 lands)

- **Wave 2 (Orca):**
  - `src/sqs/client.ts` (SQS JSON protocol, STS, CloudWatch) and `src/sqs/provider.ts`. It maps SQS to `RawData`. A source queue's `RedrivePolicy` sets `arguments['x-dead-letter-routing-key']` to the DLQ name and `x-dead-letter-exchange` to `''`, so `summarize()` links DLQs exactly.
  - Profile `kind` and the SQS form.
  - UI capability hiding and the SQS-specific controls.
  - MCP `queue_*` tools.
  - Tests against ElasticMQ and LocalStack containers.
- **Wave 3 (JetBrains):** the provider split in the Kotlin backend and `SqsProvider`, then vendor the UI.
- **Wave 4:** rename, READMEs and diagrams, SQS store media, 2.0.0 releases.
