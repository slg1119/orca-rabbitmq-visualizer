#!/usr/bin/env node
// SQS_ENDPOINT=http://localhost:29324 node scripts/sqs-live-check.mjs
// Uses Node 22.15+ to load the same TypeScript sources as the Orca worker.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import * as nodeModule from 'node:module'
import { setTimeout as delay } from 'node:timers/promises'

function localEndpoint(value) {
  try {
    const url = new URL(value)
    if (['http:', 'https:'].includes(url.protocol) && ['localhost', '127.0.0.1'].includes(url.hostname) &&
        !url.username && !url.password) return url
  } catch { /* Invalid endpoint. */ }
}

const endpoint = localEndpoint(process.env.SQS_ENDPOINT)
if (!endpoint) {
  console.error('FAIL SQS_ENDPOINT must be an HTTP(S) URL on localhost or 127.0.0.1')
  process.exit(1)
}
if (!nodeModule.registerHooks || !nodeModule.stripTypeScriptTypes) {
  console.error('FAIL the live check needs Node 22.15 or later')
  process.exit(1)
}

const sourceRoot = new URL('../src/', import.meta.url).href
const hooks = nodeModule.registerHooks({
  resolve(specifier, context, nextResolve) {
    if (context.parentURL?.startsWith(sourceRoot) && /^\.{1,2}\//.test(specifier) && !specifier.endsWith('.ts')) {
      return nextResolve(specifier + '.ts', context)
    }
    return nextResolve(specifier, context)
  },
  load(url, context, nextLoad) {
    if (url.startsWith(sourceRoot) && url.endsWith('.ts')) {
      return {
        format: 'module', shortCircuit: true,
        source: nodeModule.stripTypeScriptTypes(readFileSync(new URL(url), 'utf8'), { mode: 'transform' }),
      }
    }
    return nextLoad(url, context)
  },
})

const { sqsProvider } = await import('../src/sqs/provider.ts')
const { sqsClient, SqsError } = await import('../src/sqs/client.ts')
const { DEFAULT_CONFIG, summarize } = await import('../src/model.ts')
hooks.deregister()

const region = 'us-east-1'
const orders = 'live-orders', dlq = 'live-orders-dlq', fifo = 'live-payments.fifo'
const expected = [dlq, orders, fifo]
const config = { region, endpoint: endpoint.href, queuePrefix: 'live-', cloudwatchRates: false }
const credentials = {
  get: async () => ({ accessKeyId: 'AKIDEXAMPLE', secretAccessKey: 'wJalrXUtnFEMI/K7MDENG+bPxRfiCYEXAMPLEKEY' }),
  region: async () => region,
}
const transport = {
  fetch: (url, init) => {
    if (new URL(url).origin !== endpoint.origin) throw new Error('Request left the local ElasticMQ endpoint')
    return fetch(url, { ...init, redirect: 'error', signal: AbortSignal.timeout(3_000) })
  },
}
const provider = sqsProvider(config, credentials, transport)
const client = sqsClient(config, credentials, transport)
const created = []
const publish = (queue, payload, sqs) => provider.publish({ vhost: region, exchange: '', routingKey: queue, payload, sqs })

async function existingQueueUrls() {
  for (let attempt = 0; ; attempt++) {
    try {
      const result = await client.call('ListQueues', { QueueNamePrefix: config.queuePrefix, MaxResults: 1000 })
      return result.QueueUrls ?? []
    } catch (error) {
      if (!(error instanceof SqsError) || error.status !== null || attempt >= 19) throw error
      await delay(250)
    }
  }
}

async function createQueue(queue, args = {}) {
  await provider.declareQueue(region, queue, { durable: true, auto_delete: false, arguments: args })
  created.push(queue)
}

const steps = [
  ['create Standard, dead-letter, and FIFO queues', async () => {
    const existing = await existingQueueUrls()
    assert.ok(existing.every(url => !expected.includes(url.split('/').at(-1))))
    await createQueue(dlq)
    await createQueue(orders, { deadLetterQueue: dlq, maxReceiveCount: 2 })
    await createQueue(fifo, { fifo: true })
  }],
  ['fetch all three queues and mark the linked DLQ', async () => {
    const raw = await provider.fetchRaw()
    const summary = summarize(raw, { ...DEFAULT_CONFIG, dlqPattern: '' }, [], Date.now())
    assert.ok(expected.every(name => raw.queues.some(queue => queue.name === name)))
    assert.equal(summary.queues.find(queue => queue.name === dlq)?.isDlq, true)
    assert.deepEqual(summary.queues.find(queue => queue.name === dlq)?.sqs?.sourceQueues, [orders])
  }],
  ['publish three orders', async () => {
    for (let index = 0; index < 3; index++) assert.equal((await publish(orders, `order-${index}`)).routed, true)
    assert.equal((await provider.queueDetail(region, orders)).ready, 3)
  }],
  ['refuse an unforced peek and allow a forced peek', async () => {
    await assert.rejects(() => provider.getMessages(region, orders, 1, true), { code: 'invalid_params', message: /after 2 receives/ })
    assert.equal((await provider.getMessages(region, orders, 1, true, { force: true })).length, 1)
    assert.equal((await provider.queueDetail(region, orders)).ready, 3)
  }],
  ['acknowledge and remove one order', async () => {
    assert.equal((await provider.getMessages(region, orders, 1, false)).length, 1)
    assert.equal((await provider.queueDetail(region, orders)).ready, 2)
  }],
  ['publish to FIFO with a message group', async () => {
    assert.equal((await publish(fifo, 'payment', { messageGroupId: 'payments', deduplicationId: 'payment-1' })).routed, true)
    assert.equal((await provider.queueDetail(region, fifo)).ready, 1)
  }],
  ['purge and refuse a second purge within 60 seconds', async () => {
    await provider.purgeQueue(region, orders)
    assert.equal((await provider.queueDetail(region, orders)).ready, 0)
    await assert.rejects(() => provider.purgeQueue(region, orders), { code: 'invalid_params', message: /once every 60 s/ })
  }],
]

let failed = false
for (const [label, run] of steps) {
  if (failed) {
    console.error(`FAIL ${label} (skipped after earlier failure)`)
    continue
  }
  try {
    await run()
    console.log(`ok ${label}`)
  } catch {
    failed = true
    console.error(`FAIL ${label}`)
  }
}

const cleanup = await Promise.allSettled(created.reverse().map(queue => provider.deleteQueue(region, queue, {})))
if (cleanup.some(result => result.status === 'rejected')) {
  failed = true
  console.error('FAIL delete the test queues')
} else {
  console.log(created.length === 3 ? 'ok delete the three queues' : 'ok clean up queues created before failure')
}
process.exitCode = failed ? 1 : 0
