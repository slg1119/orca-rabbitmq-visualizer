import type { RawData, PeekedMessage, PublishInput } from '../client'
import type { Config } from '../model'

export type BrokerKind = 'rabbitmq' | 'sqs'

export type Capabilities = {
  topology: boolean; flow: boolean; cluster: boolean; connections: boolean; admin: boolean
  tap: boolean; stream: boolean; exchanges: boolean; definitions: boolean; consumers: boolean
  xDeath: boolean; moveTasks: boolean; fifo: boolean; cloudwatchRates: boolean
}

export const RABBIT_CAPABILITIES: Capabilities = {
  topology: true, flow: true, cluster: true, connections: true, admin: true,
  tap: true, stream: true, exchanges: true, definitions: true, consumers: true,
  xDeath: true, moveTasks: false, fifo: false, cloudwatchRates: false
}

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

// The worker supplies a provider. Existing handler callers may still pass a RabbitMQ connection alone.
export type BrokerConnection = { config: Config; password: string; readOnly: boolean; provider?: BrokerProvider }

export function unsupported(kind: BrokerKind, feature: string): Error & { code: 'invalid_params' } {
  const broker = kind === 'sqs' ? 'SQS' : 'RabbitMQ'
  return Object.assign(new Error(`${feature} is not available for ${broker} profiles.`), { code: 'invalid_params' as const })
}

export function requireCapability(provider: Pick<BrokerProvider, 'kind' | 'capabilities'>, key: keyof Capabilities, feature: string): void {
  if (!provider.capabilities[key]) throw unsupported(provider.kind, feature)
}
