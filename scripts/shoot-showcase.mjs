// Capture Orca store media from the JetBrains sibling's fixture server and the Orca SQS fixture.
// Run with Node 22+ and JDK 21. Playwright, Chromium and esbuild come from the sibling checkout.
import { spawn } from 'node:child_process'
import { access, mkdir, mkdtemp, readdir, readFile, rm, symlink, writeFile } from 'node:fs/promises'
import { createServer } from 'node:net'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { setTimeout as delay } from 'node:timers/promises'

const jbRepo = resolve(process.env.JB_REPO || '/Users/rokong.me/Workspace/Orca/rabbitmq-jetbrains')
const shots = fileURLToPath(new URL('../.orca/shots/showcase/', import.meta.url))
const host = '127.0.0.1'
const orders = 'orders.created'
const template = {
  name: 'New checkout order',
  headers: 'source=checkout-web\nx-trace-id=9c1e77d0b2aa',
  properties: 'content_type=application/json\nmessage_id=ord_1044',
  payload: JSON.stringify({ orderId: 'ord_1044', sku: 'SKU-MUG-01', quantity: 2, total: 29.8 }, null, 2)
}

function freePort() {
  return new Promise((resolvePort, reject) => {
    const socket = createServer().once('error', reject)
    socket.listen(0, host, () => {
      const { port } = socket.address()
      socket.close(error => error ? reject(error) : resolvePort(port))
    })
  })
}

async function seedFixtureStorage(directory, seedStorage) {
  seedStorage(directory)
  const path = join(directory, 'storage.json')
  const storage = JSON.parse(await readFile(path, 'utf8'))
  storage.watchlist[1].name = 'jobs.dlq'
  storage.history.queues['/|jobs.dlq'] = storage.history.queues['/|orders.created.dlq']
  delete storage.history.queues['/|orders.created.dlq']
  await writeFile(path, JSON.stringify(storage))
}

async function startFixtureServer(runDir, port, child) {
  // Keep DevHost's relative build/devserver storage out of the sibling checkout.
  await mkdir(join(runDir, 'ui'))
  await symlink(join(jbRepo, 'ui/dist'), join(runDir, 'ui/dist'))
  const init = join(runDir, 'media.init.gradle')
  await writeFile(init, 'allprojects { tasks.withType(JavaExec).configureEach {\n' +
    '  if (name == "runDevServer") workingDir(System.getenv("ORCA_MEDIA_RUN_DIR"))\n' +
    '} }\n')
  const base = `http://${host}:${port}/`
  const server = spawn('./gradlew', [
    '--offline', '--no-daemon', '-q', '-I', init, 'runDevServer', `--args=--fixtures --port ${port}`
  ], {
    cwd: jbRepo, detached: true, stdio: ['ignore', 'pipe', 'inherit'],
    env: { ...process.env, ORCA_MEDIA_RUN_DIR: runDir }
  })
  child.current = server
  await new Promise((ready, reject) => {
    const timer = setTimeout(() => reject(new Error('Fixture DevServer did not start within 120 seconds')), 120_000)
    const fail = error => { clearTimeout(timer); reject(error) }
    server.once('error', fail)
    server.once('exit', code => fail(new Error(`Fixture DevServer exited with code ${code}`)))
    let output = ''
    server.stdout.on('data', chunk => {
      process.stdout.write(chunk)
      output = (output + chunk).slice(-1024)
      if (output.includes(`DevServer ${base}`)) {
        clearTimeout(timer)
        ready()
      }
    })
  })
  return base
}

async function fixtureSnapshot(base) {
  const response = await fetch(new URL('events', base), { signal: AbortSignal.timeout(25_000) })
  if (!response.ok) throw new Error(`Fixture event stream returned HTTP ${response.status}`)
  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader()
  try {
    let buffer = ''
    for (;;) {
      const { value, done } = await reader.read()
      if (done) throw new Error('Fixture stream closed before the first snapshot')
      const lines = (buffer + value).split('\n')
      buffer = lines.pop()
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        const event = JSON.parse(line.slice(6))
        if (event.payload?.event === 'rmq.updated') return event.payload.payload
      }
    }
  } finally {
    await reader.cancel()
  }
}

// Replay five minutes of history, ending on the exact fixture snapshot.
function snapshotBurst(snapshot) {
  const samples = 60
  const now = Date.now()
  const events = Array.from({ length: samples }, (_, i) => {
    const last = i === samples - 1
    const queues = last ? snapshot.queues : snapshot.queues.map((queue, j) => {
      const depth = Math.sin(i / (4.5 + j % 4) + j * 1.7)
      const incoming = Math.sin(i / 3.1 + j * 0.9)
      const messages = Math.max(queue.unacked, Math.round(queue.messages * (1 + depth * 0.16)))
      return { ...queue, messages, ready: messages - queue.unacked,
        publishRate: queue.publishRate * (1 + incoming * 0.35),
        deliverRate: queue.deliverRate * (1 + depth * 0.3) }
    })
    const payload = { ...snapshot, queues, fetchedAt: now - (samples - 1 - i) * 5000 }
    return `data: ${JSON.stringify({ channel: 'plugin', payload: { event: 'rmq.updated', payload } })}\n\n`
  })
  return 'retry: 3600000\n\n' + events.join('')
}

// Sibling fixtures have Get messages for jobs and jobs.dlq, but no get route for orders.created.
// Provide two fictional order payloads at the browser bridge for this one screenshot.
function orderMessages(snapshot, count) {
  const queue = snapshot.queues.find(q => q.vhost === '/' && q.name === orders)
  const items = [
    { orderId: 'ord_1042', sku: 'SKU-MUG-01', quantity: 2, total: 29.8 },
    { orderId: 'ord_1043', sku: 'SKU-CAP-RED', quantity: 1, total: 19.5 }
  ]
  const messages = items.slice(0, count).map((item, index) => {
    const payload = JSON.stringify(item)
    return { payload, encoding: 'string', bytes: Buffer.byteLength(payload), redelivered: index === 1,
      exchange: 'orders', routingKey: 'order.created', remaining: queue.ready - index - 1,
      properties: { content_type: 'application/json', delivery_mode: 2, message_id: item.orderId } }
  })
  return { remaining: queue.ready - messages.length, messages }
}

async function captureTheme(browser, base, snapshot, theme, layout, sqsFixture) {
  const context = await browser.newContext({
    viewport: { width: 640, height: 800 }, deviceScaleFactor: 2, colorScheme: theme,
    locale: 'en-US', timezoneId: 'UTC', reducedMotion: 'reduce'
  })
  try {
    let historySent = false
    let initialSnapshot
    let moveTaskStarted = false
    const moveTask = {
      sourceQueue: 'orders-dlq', taskHandle: 'demo-move-task', status: 'RUNNING', moved: 7, toMove: 12
    }
    const snapshotReady = new Promise(resolveSnapshot => { initialSnapshot = resolveSnapshot })
    await context.route(new URL('rpc', base).href, async route => {
      const { method, params } = route.request().postDataJSON()
      if (method === 'env.get') {
        return route.fulfill({ json: { ok: true, value: { locale: 'en-US', colorScheme: theme } } })
      }
      if (method === 'storage.get' && params.key === 'panel.state') {
        // Start each theme at Overview even if the previous capture changed tabs.
        return route.fulfill({ json: { ok: true, value: null } })
      }
      if (sqsFixture && method === 'plugin.request') {
        const { name, input } = params
        const handlers = {
          'rmq.snapshot': () => snapshot,
          'rmq.refresh': () => snapshot,
          'rmq.queue': () => sqsFixture.sqsQueueDetail(input.name),
          'rmq.moveTasks': () => ({ tasks: moveTaskStarted && input.queue === moveTask.sourceQueue ? [moveTask] : [] }),
          'rmq.redrive': () => {
            moveTaskStarted = true
            return { method: 'move-task', taskHandle: moveTask.taskHandle, moved: 0, failed: 0, returned: 0 }
          }
        }
        if (!Object.hasOwn(handlers, name)) {
          return route.fulfill({ json: { ok: false, error: { message: `No SQS media fixture for ${name}` } } })
        }
        return route.fulfill({ json: { ok: true, value: handlers[name]() } })
      }
      if (method === 'plugin.request' && params.name === 'rmq.peek' &&
          params.input.vhost === '/' && params.input.queue === orders && params.input.requeue) {
        return route.fulfill({ json: { ok: true, value: orderMessages(snapshot, params.input.count) } })
      }
      if (method === 'plugin.request' && ['rmq.snapshot', 'rmq.refresh'].includes(params.name)) {
        const response = await route.fetch()
        const result = await response.json()
        if (result.ok && result.value?.status === 'ok') {
          if (!historySent) result.value.fetchedAt = Date.now() - 400_000
          else result.value.fetchedAt = Date.now()
        }
        await route.fulfill({ response, json: result })
        if (result.ok && result.value?.queues?.length) initialSnapshot()
        return
      }
      return route.continue()
    })
    await context.route(new URL('events', base).href, async route => {
      if (sqsFixture) return route.fulfill({ contentType: 'text/event-stream', body: 'retry: 3600000\n\n' })
      await Promise.race([snapshotReady, delay(8000)])
      await delay(800)
      historySent = true
      await route.fulfill({ contentType: 'text/event-stream', body: snapshotBurst(snapshot) })
    })

    const page = await context.newPage()
    page.setDefaultTimeout(12_000)
    page.on('pageerror', error => console.error('Panel error:', error.message))
    const tab = name => page.getByRole('tab', { name, exact: true }).click()
    const text = label => page.getByText(label, { exact: true })
    const button = name => page.getByRole('button', { name, exact: true })
    const panel = selector => page.locator(selector)
    const shot = async (screen, anchors = {}, { contentOnly = false } = {}) => {
      const name = `showcase-${screen}.${theme}`
      await page.mouse.move(0, 0)
      await page.evaluate(async () => {
        document.activeElement?.blur()
        window.scrollTo(0, 0)
        await document.fonts.ready
      })
      // The rail and status bar are pinned to the viewport, so grow the viewport to the whole
      // page: a full-page capture would otherwise paint them where the first screen ends.
      const viewport = page.viewportSize()
      const height = await page.evaluate(() => document.documentElement.scrollHeight)
      await page.setViewportSize({ width: viewport.width, height })
      await page.waitForTimeout(150)
      // Insets start partway down the page. Keep the content column without bisecting rail icons.
      const header = panel('.d-shell-header')
      const x = contentOnly ? await header.evaluate(el => Math.round(el.getBoundingClientRect().left)) : 0
      const width = viewport.width - x
      const bounds = locator => locator.evaluate(el => {
        const rect = el.getBoundingClientRect()
        return [Math.floor(rect.top + window.scrollY), Math.ceil(rect.bottom + window.scrollY)]
      })
      const entries = await Promise.all(Object.entries(anchors).map(async ([label, locator]) => [label, await bounds(locator)]))
      layout[name] = {
        width, height,
        // The view tabs live in the left rail now; "header" cuts end at the header bar.
        tabs: await bounds(header),
        ...Object.fromEntries(entries)
      }
      await page.screenshot({ path: join(shots, name + '.png'), clip: { x, y: 0, width, height }, animations: 'disabled' })
      await page.setViewportSize(viewport)
      console.log('Captured', name)
    }
    const resize = width => page.setViewportSize({ width, height: 800 })
    const openQueue = async name => {
      await panel('.d-queues').getByText(name, { exact: true }).click()
      await panel('.d-detail-crumb').getByText(name, { exact: true }).waitFor()
    }

    await page.goto(base)
    if (sqsFixture) {
      const depth = panel('.d-overview-queues')
      await depth.getByText('FIFO', { exact: true }).waitFor()
      await depth.getByText('delayed 3', { exact: true }).waitFor()
      await depth.getByText('— consumers', { exact: false }).first().waitFor()
      await shot('sqs-overview', {
        'Overview': panel('.d-overview-hero'),
        'Queues by depth': depth
      })
      await tab('Queues')
      await openQueue(moveTask.sourceQueue)
      await page.getByLabel('Max messages per second').fill('10')
      await button('Start redrive').click()
      await button('Confirm redrive').click()
      await text('RUNNING · 7 / 12').waitFor()
      await shot('sqs-redrive', {
        'Queue': panel('.d-detail-crumb'),
        'Redrive': panel('.d-redrive-design')
      }, { contentOnly: true })
      return
    }
    await text('Throughput').waitFor()
    await page.waitForFunction(() => document.querySelector('.d-overview-throughput svg path[d]'))
    await shot('overview', {
      'Broker overview': panel('.d-overview-hero'),
      'Alerts': panel('.d-overview-attention'),
      'Watched': panel('.d-overview-watched'),
      'Queues by depth': panel('.d-overview-queues'),
      'Throughput': panel('.d-overview-throughput'),
      'Node': panel('.d-overview-nodes')
    })
    await resize(760)
    await tab('Queues')
    await text(`${snapshot.queues.length} of ${snapshot.queueCount} queues`).waitFor()
    await shot('queues', { 'Queues list': panel('.d-queues') })
    if (theme === 'light') return

    await resize(640)
    await openQueue(orders)
    const section = name => page.getByRole('tablist', { name: 'Queue sections' }).getByRole('tab', { name })
    await section(/^Bindings/).click()
    await panel('.d-binding-list').waitFor()
    await shot('queue-detail', {
      'orders.created': panel('.d-detail-crumb'),
      'Depth': panel('.d-detail-summary'),
      'Sections': page.getByRole('tablist', { name: 'Queue sections' }),
      'Bindings': panel('.d-binding-list')
    }, { contentOnly: true })
    await section('Messages').click()
    await page.getByRole('textbox', { name: 'Messages', exact: true }).fill('2')
    await button('Get message(s)').click()
    await panel('.d-message-card').nth(1).waitFor()
    await button('Queue actions').click()
    await text('Search / export').click()
    await shot('get-messages', {
      'Queue actions': panel('.d-detail-actions'),
      'Get messages': panel('.d-message-section')
    }, { contentOnly: true })
    await button('Publish').click()
    await page.getByLabel('Headers', { exact: true }).fill(template.headers)
    await page.getByLabel('Properties', { exact: true }).fill(template.properties)
    await page.getByLabel('Payload', { exact: true }).fill(template.payload)
    await page.getByLabel('Template name', { exact: true }).fill(template.name)
    await button('Save as template').click()
    await shot('publish', {
      'Publish message': panel('details').filter({ has: text('Publish message') }),
      'Publish submit': button('Publish message')
    }, { contentOnly: true })

    await panel('.d-detail-crumb').getByRole('button', { name: 'Queues' }).click()
    await openQueue('jobs.dlq')
    await text('Why they died').waitFor()
    await text('job_1188').waitFor()
    await shot('dlq', {
      'jobs.dlq': panel('.d-detail-crumb'),
      'Redrive': panel('.d-redrive-design'),
      'Why they died': panel('.f1-death-reason-panel'),
      'Latest dead letters': panel('.d-latest-deaths')
    })

    await tab('Topology')
    await panel('.d-topo-exchange').first().waitFor()
    const expandOrders = button('Expand orders')
    if (await expandOrders.isVisible()) await expandOrders.click()
    await shot('topology', {
      'Routing view': panel('.d-topology-screen'),
      'Routing tree': panel('.f1-routing'),
      'Dead-letter chains': panel('.f1-dead-chains')
    })
    await panel('.d-topology-segment').getByText('Dead letters', { exact: true }).click()
    await panel('.d-topo-chain').first().waitFor()
    await shot('topology-dlx', {
      'Dead letters view': panel('.d-topology-screen'),
      'Dead-letter chains': panel('.f1-dead-chains')
    }, { contentOnly: true })

    for (const [name, width, selector] of [
      ['Exchanges', 760, '.d-resource-row'],
      ['Connections', 960, '.d-resource-row'],
      ['Admin', 760, '.d-admin-view']
    ]) {
      await resize(width)
      await tab(name)
      await panel(selector).first().waitFor()
      await shot(name.toLowerCase())
    }
  } finally {
    await context.close()
  }
}

// Chrome's --screenshot succeeds even if media.js throws halfway through composing a panel.
async function checkCompositions(browser) {
  const sources = new URL('../assets/src/', import.meta.url)
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 } })
  const errors = []
  page.on('pageerror', error => errors.push(error.message))
  try {
    for (const file of await readdir(sources)) {
      if (!file.endsWith('.html') || file === 'icon.html') continue
      await page.goto(new URL(file, sources).href)
      if (errors.length) throw new Error(`${file}: ${errors.join(', ')}`)
      const invalid = await page.evaluate(() => Array.from(document.querySelectorAll('.shot'))
        .filter(shot => !shot.offsetHeight || [...shot.querySelectorAll('img')].some(img => !img.naturalWidth))
        .map(shot => shot.dataset.src))
      if (invalid.length) throw new Error(`${file}: empty or missing captures: ${invalid.join(', ')}`)
    }
  } finally {
    await page.close()
  }
}

async function loadSqsFixture(runDir) {
  const { build } = await import(pathToFileURL(join(jbRepo, 'ui/node_modules/esbuild/lib/main.js')))
  const { outputFiles: [bundle] } = await build({
    entryPoints: [fileURLToPath(new URL('../src/fixtures.ts', import.meta.url))],
    tsconfigRaw: {}, // Bundling fixture data does not need generated Orca typings.
    bundle: true, format: 'esm', write: false
  })
  const path = join(runDir, 'sqs-fixture.mjs')
  await writeFile(path, bundle.contents)
  return import(pathToFileURL(path))
}

async function main() {
  const playwrightPath = join(jbRepo, 'ui/node_modules/playwright/index.mjs')
  try {
    await access(join(jbRepo, 'gradlew'))
    await access(playwrightPath)
  } catch {
    throw new Error(`Set JB_REPO to the RabbitMQ JetBrains checkout with Playwright installed: ${jbRepo}`)
  }
  const { chromium } = await import(pathToFileURL(playwrightPath))
  const { seedStorage } = await import(pathToFileURL(join(jbRepo, 'scripts/media-seed.mjs')))
  const runDir = await mkdtemp(join(tmpdir(), 'orca-media-'))
  const child = {}
  let browser
  try {
    await mkdir(shots, { recursive: true })
    await seedFixtureStorage(join(runDir, 'build/devserver'), seedStorage)
    const base = await startFixtureServer(runDir, await freePort(), child)
    const snapshot = await fixtureSnapshot(base)
    console.log('Fixture totals:', JSON.stringify({
      cluster: snapshot.cluster, version: snapshot.version, totals: snapshot.totals,
      queues: snapshot.queueCount, dlq: snapshot.dlq, objects: snapshot.objects,
      top: snapshot.queues.slice(0, 3)
    }))
    browser = await chromium.launch()
    const layout = {}
    for (const theme of ['dark', 'light']) await captureTheme(browser, base, snapshot, theme, layout)
    const sqsFixture = await loadSqsFixture(runDir)
    await captureTheme(browser, base, sqsFixture.sqsSnapshot, 'dark', layout, sqsFixture)
    await writeFile(join(shots, 'layout.js'), `window.LAYOUT = ${JSON.stringify(layout, null, 2)};\n`)
    await checkCompositions(browser)
  } finally {
    try {
      await browser?.close()
    } finally {
      if (child.current?.pid) {
        try { process.kill(-child.current.pid) } catch (error) { if (error.code !== 'ESRCH') throw error }
      }
      await rm(runDir, { force: true, recursive: true })
    }
  }
}

await main().catch(error => {
  console.error(error.message)
  process.exitCode = 1
})
