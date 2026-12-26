// node macos/smoke.mjs Creator.app/Contents/MacOS/Creator
// Exercise the packaged app in a disposable library. Never print private URLs or driver errors.
import assert from "node:assert/strict"
import { spawn, spawnSync } from "node:child_process"
import { existsSync } from "node:fs"
import { mkdtemp, readFile, realpath, rm, unlink, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { basename, dirname, join, resolve } from "node:path"
import { setTimeout as delay } from "node:timers/promises"
import { webkit } from "playwright"

const title = "雨过山城"
const chapters = [
  { title: "第一章 初雨", content: "　　山城下起了雨。" },
  { title: "第二章 晴川", content: "　　天亮时，江面泛起了金光。" },
]
const continuation = "屋檐下，老人撑开了一把青伞。"
const manuscript = chapters.map((c) => `${c.title}\n${c.content}`).join("\n\n")
const button = (root, name) => root.getByRole("button", { name, exact: true })
let stage = "setup"
let entry, project, backup

async function until(check) {
  const deadline = Date.now() + 30000
  while (!(await check())) {
    assert.ok(Date.now() < deadline)
    await delay(150)
  }
}

async function exercise(page, home, api, reopen) {
  stage = reopen ? "reopen saved chapter" : "empty library"
  if (reopen) home.pathname = entry
  else assert.deepEqual((await api("projects")).items, [])
  await page.goto(home.href, { waitUntil: "domcontentloaded" })
  const editor = page.locator(".manuscript-page .cm-content")
  if (!reopen) {
    stage = "shelf import"
    await button(page, "导入书稿").click()
    const panel = page.getByRole("dialog", { name: "导入书稿" })
    await panel.locator('input[type="file"]').setInputFiles({
      name: `${title}.txt`,
      mimeType: "text/plain",
      buffer: Buffer.from(manuscript),
    })
    await panel.locator("select option").nth(1).waitFor({ state: "attached" })
    await button(panel, "确认导入").click()
    stage = "open first chapter"
    await editor.filter({ hasText: "山城下起了雨" }).waitFor()
    entry = new URL(page.url()).pathname
    const books = (await api("projects")).items
    assert.equal(books.length, 1)
    assert.equal(books[0].title, title)
    project = books[0].id
    assert.deepEqual((await api(`projects/${project}/manuscript`)).chapters, chapters)
    stage = "write and save"
    await editor.focus()
    await page.keyboard.press("Meta+ArrowDown")
    await page.keyboard.insertText(continuation)
    await page.keyboard.press("Meta+s")
    chapters[0].content += continuation
    await until(
      async () =>
        (await api(`projects/${project}/manuscript`)).chapters[0].content === chapters[0].content,
    )
    stage = "system font families"
    const { fonts } = await api("desktop/fonts")
    assert.ok(Array.isArray(fonts) && fonts.some((font) => typeof font === "string" && font.trim()))
    stage = "manual backup"
    await until(async () => !(await api("library/safety")).busy)
    const created = await api("library/safety/create", "POST")
    stage = "list manual backup"
    backup = (await api("library/safety")).items.find((item) => item.kind === "manual")?.id
    assert.ok(backup && backup === created.id)
    stage = "trial restore"
    await until(async () => !(await api("library/safety")).busy)
    const trial = await api(`library/safety/inspect/${backup}`, "POST")
    assert.equal(trial.projects, 1)
    assert.equal(trial.chapters, 2)
    assert.ok(trial.revisions >= 3)
  } else {
    await editor.filter({ hasText: continuation }).waitFor()
    stage = "read saved manuscript and backup"
    assert.deepEqual((await api(`projects/${project}/manuscript`)).chapters, chapters)
    assert.ok((await api("library/safety")).items.some((item) => item.id === backup))
  }
}

async function run(browser, executable, dir, reopen) {
  stage = reopen ? "restart" : "first launch"
  const launch = join(dir, "launch.json")
  const stop = join(dir, "stop")
  if (reopen) await unlink(stop)
  const child = spawn(executable, ["--test-library", dir], { stdio: "ignore" })
  const closed = new Promise((done) => {
    child.once("error", () => done(-1))
    child.once("exit", (code) => done(code))
  })
  let context
  let failed = false
  try {
    await until(() => {
      assert.ok(child.pid && child.exitCode === null && child.signalCode === null)
      return existsSync(launch)
    })
    const home = new URL(JSON.parse(await readFile(launch, "utf8")).home)
    await unlink(launch)
    assert.ok(home.protocol === "http:" && home.hostname === "127.0.0.1" && home.port)
    const token = new URLSearchParams(home.hash.slice(1)).get("window")
    assert.ok(token)
    const api = async (path, method = "GET") => {
      const response = await fetch(`${home.origin}/v1/${path}`, {
        method,
        headers: { "x-creator-window": token },
        redirect: "error",
        signal: AbortSignal.timeout(60000),
      })
      if (!response.ok) {
        const code = (await response.json()).error?.code
        console.error("HTTP", response.status, /^[A-Z_]+$/.test(code) ? code : "unknown")
        throw new Error()
      }
      return response.json()
    }
    context = await browser.newContext({
      serviceWorkers: "block",
      viewport: { width: 1440, height: 900 },
    })
    context.setDefaultTimeout(20000)
    await context.route("**/*", (route) => {
      if (new URL(route.request().url()).origin === home.origin) return route.continue()
      failed = true
      return route.abort()
    })
    await context.routeWebSocket("**/*", (socket) => {
      failed = true
      socket.close()
    })
    context.on("weberror", () => {
      failed = true
    })
    try {
      await exercise(await context.newPage(), home, api, reopen)
    } catch (error) {
      if (stage === "manual backup") await diagnoseBackup(executable, dir)
      throw error
    }
    stage = "unexpected browser exception or external request"
    assert.ok(!failed)
    stage = "clean shutdown"
  } finally {
    await context?.close().catch(() => {})
    await writeFile(stop, "stop", { flag: "wx" })
    const code = await Promise.race([closed, delay(30000, "timeout", { ref: false })])
    if (code === "timeout") child.kill("SIGKILL")
    assert.equal(code, 0)
  }
}

// Only used on a failed test with synthetic data. Replay the worker in
// isolation to distinguish a launcher failure from a SQLite or disk error.
async function diagnoseBackup(executable, dir) {
  const job = crypto.randomUUID()
  const task = { action: "write", token: crypto.randomUUID() }
  const options = {
    env: { ...process.env, CREATOR_BACKUP_JOB: JSON.stringify({ job, task }) },
    encoding: "utf8",
    timeout: 25000,
  }
  const native = spawnSync(executable + "-" + process.arch, ["--test-backup-task", dir], options)
  console.error("isolated worker exit", native.status)
  const result = join(dir, "Backups", "Staging", job + ".result")
  if (existsSync(result)) {
    const report = JSON.parse(await readFile(result, "utf8"))
    console.error("worker result", report.error?.code ?? "ok")
    if (!report.error) return
    await unlink(result)
  }
  const src = await readFile(
    join(dirname(executable), "../Resources/Notices/Creator.mjs.txt"),
    "utf8",
  )
  const path = join(dir, "diagnose.mjs")
  await writeFile(
    path,
    src.replace(
      /(function runSafetyWorker\(base\)[\s\S]*?catch \()(\w+)(\) \{)/,
      "$1$2$3throw $2;",
    ),
    { flag: "wx" },
  )
  const diagnostic = spawnSync("bun", [path, "--test-backup-task", dir], options)
  console.error("isolated source worker exit", diagnostic.status)
  for (const line of (diagnostic.stderr || "").split("\n")) {
    if (/^(SQLiteError|error:|\s+at \w+)/.test(line) && !line.includes("window="))
      console.error(line.slice(0, 140))
  }
}

async function main() {
  assert.equal(process.platform, "darwin")
  assert.equal(process.argv.length, 3)
  const executable = resolve(process.argv[2])
  const root = await realpath(tmpdir())
  const dir = await mkdtemp(join(root, "creator-test-mac-"))
  let browser
  try {
    stage = "WebKit"
    browser = await webkit.launch({ headless: true })
    await run(browser, executable, dir, false)
    await run(browser, executable, dir, true)
  } finally {
    await browser?.close()
    assert.equal(await realpath(dir), dir)
    assert.equal(dirname(dir), root)
    assert.match(basename(dir), /^creator-test-mac-[a-zA-Z0-9]{6}$/)
    await rm(dir, { recursive: true, maxRetries: 3 })
  }
}

try {
  await main()
  console.log("PASS macOS WebKit — import, edit, save, fonts, backup, restart")
} catch {
  console.error(`FAIL macOS smoke test at ${stage}`)
  process.exitCode = 1
}
