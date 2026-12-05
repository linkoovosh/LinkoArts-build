// The F1 menu writes in capitals for the game's screen; the launcher's window writes sentences.

/** Words kept in capitals: names of techniques, cards, units and keys. (The pad's A, B, X and Y
 * only in a text in Cyrillic, where they cannot be English words.) */
const KEEP = new Set(
  "DLSS DLAA RTX GTX HDR SDR FPS VRAM GPU CPU RAM NVIDIA AMD FSR XESS TAA FXAA SSAO SSR RTGI BVH PSO UI HUD LOD AO MFG DXGI API PCIE ID PS LB RB LT RT MB GB KB MS ГБ МБ КБ ОЗУ ЦП ГП"
    .split(" "),
)

/**
 * `text` as a sentence: lower case but for words in [`KEEP`], words with digits (F1, 4K, 2X) and
 * the first letter of the text and of each sentence in it.
 */
export function menuText(text: string): string {
  const cyrillic = /\p{Script=Cyrillic}/u.test(text)
  let start = true
  return text
    .split(/(\s+|\/)/)
    .map((word) => {
      if (/^\s*$/.test(word) || word === "/") return word
      const core = word.replace(/^[«"'(\[]+|[»"'.,:;!?)\]*]+$/g, "")
      const kept = (KEEP.has(core) || (cyrillic && /^[ABXY]$/.test(core))) && core === core.toLocaleUpperCase()
      let out = kept || /\d/.test(core) ? word : word.toLocaleLowerCase()
      if (start) {
        const at = out.search(/\p{L}/u)
        if (at >= 0) out = out.slice(0, at) + out.charAt(at).toLocaleUpperCase() + out.slice(at + 1)
      }
      start = /[.!?]["»)]?$/.test(word)
      return out
    })
    .join("")
}

/** The menu's help lines (each at most 60 columns, split mid-sentence) as one text. */
export function menuHelp(lines: readonly string[]): string {
  return menuText(lines.map((line) => line.trim()).filter(Boolean).join(" "))
}
