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
  q('/', 'orders.created', 812, 52, 6, 14, 15, {...dl('dlx', 'orders.created.dlq'), 'x-message-ttl':86400000,'x-max-length':10000}),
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
  disk_free: 48_300_000_000, disk_free_limit: 50_000_000, disk_free_alarm: false,
  uptime: 5 * 86400000 + 3 * 3600000, proc_used: 1240, proc_total: 1048576
}]

// Opt-in multi-node demonstration; default screenshots still use one node.
if (process.env.DEMO_CLUSTER === '1') {
  nodes.push(
    { ...nodes[0], name: 'rabbit@demo-shop-2', mem_used: 1_200_000_000, uptime: 2 * 86400000, proc_used: 980 },
    { ...nodes[0], name: 'rabbit@demo-shop-3', running: false, uptime: 0, disk_free: 28_000_000, disk_free_alarm: true, partitions: ['rabbit@demo-shop-1'] }
  )
}
queues.forEach((queue, i) => {
  const owner = nodes[i % Math.min(nodes.length, 2)].name
  Object.assign(queue, i % 3 === 0
    ? { type: 'quorum', node: owner, leader: owner, members: nodes.map(n => n.name), online: nodes.filter(n => n.running).map(n => n.name) }
    : { type: 'classic', node: owner })
})

const exchanges = [
  ['', 'direct', 0, 0], ['amq.topic', 'topic', 0, 0], ['orders', 'topic', 20.2, 20.1],
  ['events', 'fanout', 22, 44], ['inventory', 'direct', 8, 8], ['notify', 'topic', 4.5, 4.5],
  ['search', 'direct', 2.5, 2.5], ['dlx', 'fanout', .3, .3]
].map(([name, type, incoming, outgoing]) => ({ name, vhost: '/', type, durable: true,
  message_stats: { publish_in_details: rate(incoming), publish_out_details: rate(outgoing) } }))
const connections = [
  ['order-api', 'orders', 2, 14000, 0], ['checkout-web', 'orders', 1, 6200, 0],
  ['order-worker-1', 'orders', 1, 0, 4600], ['order-worker-2', 'orders', 1, 0, 4500],
  ['order-worker-3', 'orders', 1, 0, 4100], ['inventory-svc', 'inventory', 3, 8000, 8100],
  ['analytics-sdk', 'events', 1, 22000, 0], ['analytics-etl', 'events', 1, 0, 21600],
  ['mailer', 'notify', 2, 0, 4500], ['indexer', 'search', 1, 0, 2500], ['legacy-cron', 'guest', 0, 0, 0]
].map(([client, user, channels, incoming, outgoing], i) => ({ name: `10.0.4.${i+12}:51212 -> 10.0.1.5:5672`, user, vhost: '/',
  peer_host: `10.0.4.${i+12}`, peer_port: 51212, channels, client_properties: { connection_name: client },
  state: client === 'indexer' ? 'flow' : 'running', protocol: 'AMQP 0-9-1',
  recv_oct_details: rate(incoming), send_oct_details: rate(outgoing), idle_since: client === 'legacy-cron' ? new Date(Date.now()-7200000).toISOString() : undefined }))
const channels = [
  ['order-worker-1', 50, 9, 1, 4.6], ['order-worker-2', 50, 8, 1, 4.5], ['order-worker-3', 50, 1, 1, 4.1],
  ['analytics-etl', 15, 13, 1, 21.6], ['inventory-svc', 10, 8, 1, 8.1], ['indexer', 10, 7, 1, 2.5],
  ['mailer', 5, 2, 2, 4.5], ['order-api', 0, 0, 0, 14], ['checkout-web', 0, 0, 0, 6.2], ['analytics-sdk', 0, 0, 0, 22]
].map(([client, prefetch, unacked, consumers, r]) => {
  const connection = connections.find(c => c.client_properties.connection_name === client)
  return { name: `${client} (1)`, user: connection.user, vhost: '/', connection_details: { name: connection.name },
    state: 'running', prefetch_count: prefetch, messages_unacknowledged: unacked, consumer_count: consumers,
    message_stats: prefetch ? { ack_details: rate(r) } : { publish_details: rate(r) } }
})
const vhosts = ['/', 'staging'].map(name => {
  const rows = queues.filter(q => q.vhost === name)
  return { name, messages: rows.reduce((n,q)=>n+q.messages,0), messages_ready: rows.reduce((n,q)=>n+q.messages_ready,0), messages_unacknowledged: rows.reduce((n,q)=>n+q.messages_unacknowledged,0), default_queue_type: 'classic' }
})
const users = [{ name: 'admin', tags: ['administrator'] }, { name: 'monitoring', tags: ['monitoring'] }, { name: 'app-orders', tags: [] }, { name: 'app-events', tags: [] }, { name: 'guest', tags: ['administrator'] }]
const permissions = [
  ...vhosts.map(v => ({ user: 'admin', vhost: v.name, configure: '.*', write: '.*', read: '.*' })),
  { user: 'monitoring', vhost: '/', configure: '', write: '', read: '' },
  { user: 'app-orders', vhost: '/', configure: '^orders', write: '^orders', read: '^orders' },
  { user: 'app-events', vhost: '/', configure: '', write: '^events', read: '^events' }
]
const policies = [{ name: 'orders-dlx', vhost: '/', pattern: '^orders\\.', 'apply-to': 'queues', priority: 0, definition: { 'dead-letter-exchange': 'dlx', 'max-length': 10000 } }, { name: 'dlq-ttl', vhost: '/', pattern: '\\.dlq$', 'apply-to': 'queues', priority: 0, definition: { 'message-ttl': 604800000 } }]
const orders = queues.find(q=>q.name==='orders.created'&&q.vhost==='/')
Object.assign(orders,{durable:true,type:'classic'})
const deadQueue=queues.find(q=>q.name==='orders.created.dlq')
const orderPayload=(id,i)=>JSON.stringify({orderId:id,customer:'cus_'+(1042+i),items:i%2?[{sku:'KTL-STL-1L',qty:1}]:[{sku:'MUG-BLU-12',qty:2},{sku:'TEA-GRN-50',qty:1}],total:38.5+i,currency:'EUR',...(i%2?{coupon:null}:{giftWrap:false})})
const demoMessages=(dead=false)=>Array.from({length:dead?24:2},(_,i)=>{
  const id='ord_8F'+(200+i), reason=i===2?'expired':i<18?'rejected':i<23?'expired':'maxlen', timestamp=Math.floor((Date.now()-(dead?(4+i*8)*60000:i*3000))/1000)
  const payload=orderPayload(id,i)
  return {payload,payload_bytes:Buffer.byteLength(payload),payload_encoding:'string',exchange:dead?'dlx':'orders',routing_key:'order.created',redelivered:i>0,message_count:dead?23-i:759-i,properties:{content_type:'application/json',message_id:id,delivery_mode:2,timestamp,headers:dead?{'x-death':[{queue:'orders.created',exchange:'orders',reason,count:1,time:timestamp}]}:{'x-trace-id':'7c1e9a04'}}}
})
const routes = {
  '/api/overview': () => overview,
  '/api/queues': () => queues,
  '/api/nodes': () => nodes,
  '/api/exchanges': () => exchanges,
  '/api/connections': () => connections,
  '/api/channels': () => channels,
  '/api/vhosts': () => vhosts,
  '/api/users': () => users,
  '/api/permissions': () => permissions,
  '/api/policies': () => policies
}

createServer((req, res) => {
  const path = (req.url || '').split('?')[0]
  const vhostQueues = path.match(/^\/api\/queues\/([^/]+)$/)
  const detail=path.match(/^\/api\/queues\/([^/]+)\/([^/]+)(?:\/(bindings|get))?$/)
  if(detail){
    const q=queues.find(q=>q.name===decodeURIComponent(detail[2])&&q.vhost===decodeURIComponent(detail[1]))
    if(q){
      const bindings=[{source:'',destination:q.name,routing_key:q.name,destination_type:'queue',arguments:{}}]
      if(q===orders)bindings.unshift(...['order.created','order.*.retry'].map(routing_key=>({source:'orders',destination:q.name,routing_key,destination_type:'queue',arguments:{}})))
      const data=detail[3]==='bindings'?bindings:detail[3]==='get'?demoMessages(q===deadQueue):q
      res.writeHead(200,{'content-type':'application/json'});res.end(JSON.stringify(data));return
    }
  }
  const body = vhostQueues ? queues.filter(x => x.vhost === decodeURIComponent(vhostQueues[1])) : routes[path]?.()
  res.writeHead(body ? 200 : 404, { 'content-type': 'application/json' })
  res.end(JSON.stringify(body ?? { error: 'not_found', reason: 'demo broker' }))
}).listen(port, '127.0.0.1', () => console.log(`demo broker on http://127.0.0.1:${port}`))
