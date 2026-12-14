const $ = (selector) => document.querySelector(selector)
let lang = 0,
  tab = 5,
  group = 0,
  era = 0,
  choice = -1
const t = (s) => s.split("|")[lang] ?? s
const icons = [
  "M9 3 5 21M19 3l-4 18M3 9h18M2 15h18",
  "M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10",
  "M14 2 4 14h7l-1 8 10-13h-7z",
  "M9 3h6v6H9zM2 15h6v6H2zM16 15h6v6h-6zM12 9v3M5 15v-3h14v3",
  "M21 9V6H5a2 2 0 0 1 0-4h13v4M3 4v15q0 2 2 2h16v-6M22 10h-6q-4 3 0 6h6z",
  "M3 12h18m-7-7 7 7-7 7",
  "M4 4h16v18H4zM8 2v4m8-4v4M8 13l3 3 5-6",
  "M2 12a10 10 0 1 0 20 0 10 10 0 1 0-20 0M2 12h20M12 2q-9 10 0 20 9-10 0-20",
]
const icon = (i) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="' +
  icons[i] +
  '"/></svg>'
const btn = (action, label, cls = "") =>
  '<button data-action="' +
  action +
  '" class="' +
  cls +
  '">' +
  label +
  "</button>"
const link = (url, label) =>
  '<a target="_blank" rel="noopener noreferrer" href="' +
  url +
  '">' +
  label +
  " ↗</a>"
const row = (html) => '<div class="row">' + html + "</div>"
const grid = (html) => '<div class="grid">' + html + "</div>"
const source = () => t("Источник|Source|来源")
const reset = () => btn("reset", "↺ " + t("Сбросить|Reset|重置"))
const tabs = (list, index, key) =>
  row(
    list
      .map((s, i) => btn(key + i, t(s), i === index ? "selected" : ""))
      .join(""),
  )
const blockName = (i) => t("Блок|Block|区块") + " 0" + (i + 1)
