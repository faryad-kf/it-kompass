/** Offers a generated file. Inside a Claude artifact the page has to ask its host to save it. */
export async function saveFile(name: string, data: string, type = 'application/json'): Promise<boolean> {
  const host = (window as any).claude
  if (host?.use) {
    try {
      const downloads = await Promise.race([host.use('downloads'), new Promise(r => setTimeout(() => r(null), 4000))]) as any
      if (!downloads) return false
      await downloads.save({ filename: name, data })
      return true
    } catch { return false }
  }
  const url = URL.createObjectURL(new Blob([data], { type }))
  const a = Object.assign(document.createElement('a'), { href: url, download: name })
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return true
}

/** False where the browser or a surrounding page does not allow access to the clipboard. */
export const copyText = async (text: string): Promise<boolean> => {
  try { await navigator.clipboard.writeText(text); return true } catch { return false }
}
