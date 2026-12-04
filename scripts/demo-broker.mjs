#!/usr/bin/env node
// A fake RabbitMQ Management API with fictional e-commerce data, for the store screenshots only.
// The showcase-* check scenarios (src/showcase.ts) point the plugin's worker here, so every image
// shows made-up queues and never a real broker. No dependencies; Node 18+.
//
//   node scripts/demo-broker.mjs            # listens on 127.0.0.1:47672
//   DEMO_BROKER_PORT=47673 node scripts/demo-broker.mjs
import { createServer } from 'node:http'

const port = Number(process.env.DEMO_BROKER_PORT || 47672)
const rate = r => ({ rate: r })
const q = (vhost, name, messages, unacked, consumers, pub, del, args = {}) => ({
  name, vhost, messages, messages_ready: messages - unacked, messages_unacknowledged: unacked, consumers,
  state: 'running', arguments: args, message_stats: { publish_details: rate(pub), deliver_get_details: rate(del) }
})
const dl = (exchange, key) => ({ 'x-dead-letter-exchange': exchange, 'x-dead-letter-routing-key': key })

// Totals: 1,224 messages, 38/s in, 41/s out, 24 dead letters.
const queues = [
  q('/', 'orders.created', 812, 52, 6, 14, 15, dl('', 'orders.created.dlq')),
  q('/', 'orders.created.dlq', 24, 0, 0, 0, 0),
  q('/', 'inventory.reserve', 156, 16, 3, 8, 9, dl('', 'inventory.reserve.dlq')),
  q('/', 'inventory.reserve.dlq', 0, 0, 0, 0, 0),
  q('/', 'email.send', 97, 7, 2, 4.5, 5.2, dl('notifications.dlx', 'email.send.dlq')),
  q('/', 'email.send.dlq', 0, 0, 0, 0, 0),
  q('/', 'search.index', 63, 0, 1, 2.5, 3),
  q('/', 'payments.capture', 41, 8, 4, 6, 6.4, dl('payments.dlx', 'capture')),
  q('/', 'payments.capture.dlq', 0, 0, 0, 0, 0),
  q('/', 'shipping.label', 18, 3, 2, 2, 1.8),
  q('staging', 'orders.created', 9, 0, 1, 0.6, 0.3),
  q('staging', 'email.send', 4, 0, 1, 0.4, 0.3)
]
const overview = {
  cluster_name: 'rabbit@demo-shop',
  rabbitmq_version: '4.1.2',
  object_totals: { queues: queues.length, connections: 14, channels: 31, exchanges: 15 }
}
const nodes = [{
  name: 'rabbit@demo-shop-1', running: true, mem_used: 412_000_000, mem_limit: 1_600_000_000, mem_alarm: false,
  disk_free: 48_300_000_000, disk_free_limit: 50_000_000, disk_free_alarm: false
}]

const routes = {
  '/api/overview': () => overview,
  '/api/queues': () => queues,
  '/api/nodes': () => nodes
}

createServer((req, res) => {
  const path = (req.url || '').split('?')[0]
  const vhostQueues = path.match(/^\/api\/queues\/([^/]+)$/)
  const body = vhostQueues ? queues.filter(x => x.vhost === decodeURIComponent(vhostQueues[1])) : routes[path]?.()
  res.writeHead(body ? 200 : 404, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body ?? { error: 'not_found', reason: 'demo broker' }))
}).listen(port, '127.0.0.1', () => console.log(`demo broker on http://127.0.0.1:${port}`))
