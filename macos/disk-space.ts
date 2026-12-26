// POSIX output uses a 1024-byte block with -k. Device and mount names may contain spaces.
export function parseMacSpace(output: string) {
  const line = output.trim().split(/\r?\n/).at(-1)
  const cells = line?.match(/^.+?\s+(\d+)\s+(\d+)\s+(\d+)\s+\d+%\s+\//)
  if (!cells) throw Error("Cannot verify available disk space")
  const bavail = Number(cells[3])
  if (!Number.isSafeInteger(bavail * 1024) || bavail > Number(cells[1]))
    throw Error("Invalid disk capacity")
  return { bavail, bsize: 1024 }
}

export function macDiskSpace(directory: string) {
  if (process.platform !== "darwin" || !directory.startsWith("/")) throw Error("Invalid volume")
  const result = Bun.spawnSync(["/bin/df", "-kP", directory], {
    env: { LC_ALL: "C" },
    stdin: "ignore",
    stderr: "ignore",
    stdout: "pipe",
    timeout: 5000,
  })
  if (!result.success) throw Error("Cannot read disk capacity")
  return parseMacSpace(result.stdout.toString())
}
