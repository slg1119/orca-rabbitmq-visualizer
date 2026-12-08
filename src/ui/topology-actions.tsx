import { atom, read, set, update, plugin, Button, Checkbox, Input, Select, Switch, Textarea, Stack, Row, Text } from 'orca'
import { EXCHANGE_TYPES, exchangeNameProblem, parseKeyValues, type DeclareExchangeRequest, type BindingTarget } from '../actions'
import type { QueueDetail } from '../console-model'
import { readOnly } from './actions'
import { arm, disarm, run, StatusLine, Problems, TwoStep, isBusy } from './common'
import { KitBox } from './kit'

const exchangeOpen = atom(false)
const exchangeDraft = atom<DeclareExchangeRequest>({ vhost: '/', name: '', type: 'direct', durable: true, autoDelete: false, internal: false })
export function AddExchange({ onDone }: { onDone: () => void }) {
  if (read(readOnly)) return null
  const d = read(exchangeDraft)
  const edit = (patch: Partial<DeclareExchangeRequest>) => update(exchangeDraft, old => ({ ...old, ...patch }))
  const id = 'declare-exchange'
  const problem = exchangeNameProblem(d.name)
  const errors = [...(!d.vhost.trim() ? ['Vhost must be a non-empty string.'] : []), ...(problem ? [problem] : [])]
  if (!read(exchangeOpen)) return <Row><Button variant="ghost" icon="add" onPress={() => set(exchangeOpen, true)}>Add exchange</Button></Row>
  const add = () => {
    if (errors.length) return
    return run(id, () => plugin.request('rmq.declareExchange', d), () => ({ tone: 'success', text: 'Exchange added.' })).then(changed => {
      if (changed) { edit({ name: '' }); onDone() }
    })
  }
  return <Stack gap="sm">
    <Row align="center"><Text weight="semibold">Add exchange</Text><KitBox grow/><Button variant="ghost" onPress={() => set(exchangeOpen, false)}>Cancel</Button></Row>
    <Input label="Virtual host" value={d.vhost} onChange={v => edit({ vhost: v })}/>
    <Input label="Name" value={d.name} invalid={!!problem} onChange={v => edit({ name: v })}/>
    <Select label="Type" value={d.type} options={EXCHANGE_TYPES.map(value => ({ value, label: value }))} onChange={v => edit({ type: v as DeclareExchangeRequest['type'] })}/>
    <Switch label="Durable" checked={d.durable} onChange={v => edit({ durable: v })}/>
    <Switch label="Auto delete" checked={d.autoDelete} onChange={v => edit({ autoDelete: v })}/>
    <Switch label="Internal" checked={d.internal} onChange={v => edit({ internal: v })}/>
    <Problems items={errors}/>
    <Button icon="add" disabled={isBusy(id) || !!errors.length} onPress={add}>Add exchange</Button>
    <StatusLine id={id}/>
  </Stack>
}

const deleting = atom<string | null>(null)
const unused = atom<Record<string, boolean>>({})
const deleteId = (vhost: string, name: string) => 'delete-exchange:' + JSON.stringify([vhost, name])
export function openDeleteExchange(vhost: string, name: string) {
  disarm()
  update(unused, all => ({ ...all, [deleteId(vhost, name)]: true }))
  set(deleting, deleteId(vhost, name))
  arm(deleteId(vhost, name))
}
export function DeleteExchange({ vhost, name, onDone }: { vhost: string; name: string; onDone: () => void }) {
  const id = deleteId(vhost, name)
  if (read(readOnly) || exchangeNameProblem(name) || read(deleting) !== id) return null
  const ifUnused = read(unused)[id] !== false
  const remove = () => run(id, () => plugin.request('rmq.deleteExchange', { vhost, name, ifUnused }), () => ({ tone: 'success', text: 'Exchange deleted.' })).then(changed => {
    if (changed) { set(deleting, null); onDone() }
  })
  return <Stack gap="sm">
    <Checkbox label="Only if unused" checked={ifUnused} onChange={v => update(unused, all => ({ ...all, [id]: v }))}/>
    <TwoStep id={id} label="Delete exchange" confirm={`Confirm delete ${name}`} icon="delete" onConfirm={remove} busy={isBusy(id)}/>
    <Button variant="ghost" onPress={() => { disarm(); set(deleting, null) }}>Close</Button>
    <StatusLine id={id}/>
  </Stack>
}

type BindingDraft = { other: string; destinationType: BindingTarget['destinationType']; routingKey: string; args: string }
const blankBinding: BindingDraft = { other: '', destinationType: 'queue', routingKey: '', args: '' }
const openBinding = atom<string | null>(null)
const bindingDrafts = atom<Record<string, BindingDraft>>({})
export function AddBinding({ vhost, name, kind, onDone }: { vhost: string; name: string; kind: 'queue' | 'exchange'; onDone: () => void }) {
  if (read(readOnly) || (kind === 'exchange' && (!name || name === 'amq.default'))) return null
  const id = 'bind:' + JSON.stringify([kind, vhost, name])
  const d = read(bindingDrafts)[id] ?? blankBinding
  const edit = (patch: Partial<BindingDraft>) => update(bindingDrafts, all => ({ ...all, [id]: { ...d, ...patch } }))
  if (read(openBinding) !== id) return <Row><Button variant="ghost" icon="add" onPress={() => set(openBinding, id)}>Add binding</Button></Row>
  const source = kind === 'queue' ? d.other : name
  const destination = kind === 'queue' ? name : d.other
  const args = parseKeyValues(d.args)
  const errors = [...(!vhost.trim() ? ['Vhost must be a non-empty string.'] : []), ...(!source.trim() || source === 'amq.default' ? ['Source exchange must be non-empty and not the default exchange.'] : []), ...(!destination.trim() ? ['Destination must be non-empty.'] : []), ...args.errors]
  const add = () => {
    if (errors.length) return
    return run(id, () => plugin.request('rmq.bind', { vhost, source, destination, destinationType: kind === 'queue' ? 'queue' : d.destinationType, routingKey: d.routingKey, arguments: args.values }), () => ({ tone: 'success', text: 'Binding added.' })).then(changed => {
      if (changed) { edit(blankBinding); onDone() }
    })
  }
  return <Stack gap="sm">
    <Row align="center"><Text weight="semibold">Add binding</Text><KitBox grow/><Button variant="ghost" onPress={() => set(openBinding, null)}>Cancel</Button></Row>
    {kind === 'exchange' && <Select label="Destination type" value={d.destinationType} options={[{ value: 'queue', label: 'Queue' }, { value: 'exchange', label: 'Exchange' }]} onChange={v => edit({ destinationType: v === 'exchange' ? 'exchange' : 'queue' })}/>}
    <Input label={kind === 'queue' ? 'Source exchange' : 'Destination name'} value={d.other} onChange={v => edit({ other: v })}/>
    <Input label="Routing key" value={d.routingKey} onChange={v => edit({ routingKey: v })}/>
    <Textarea label="Arguments" rows={3} value={d.args} placeholder="key=value per line" onChange={v => edit({ args: v })}/>
    <Problems items={errors}/>
    <Button icon="add" disabled={!!errors.length || isBusy(id)} onPress={add}>Add binding</Button>
    <StatusLine id={id}/>
  </Stack>
}
export function Unbind({ vhost, binding: b, onDone }: { vhost: string; binding: QueueDetail['bindings'][number]; onDone: () => void }) {
  if (read(readOnly) || !b.source || b.source === 'amq.default' || !b.propertiesKey || (b.destinationType !== 'queue' && b.destinationType !== 'exchange')) return null
  const input = { vhost, source: b.source, destination: b.destination, destinationType: b.destinationType, propertiesKey: b.propertiesKey } as const
  const id = 'unbind:' + JSON.stringify(input)
  const remove = () => run(id, () => plugin.request('rmq.unbind', { ...input, destinationType: input.destinationType as BindingTarget['destinationType'] }), () => ({ tone: 'success', text: 'Binding removed.' })).then(changed => { if (changed) onDone() })
  return <KitBox className="d-binding-action" gap="xs"><TwoStep id={id} label="Unbind" confirm="Confirm unbind" onConfirm={remove} busy={isBusy(id)}/><StatusLine id={id}/></KitBox>
}
