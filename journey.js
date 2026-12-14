const chapters = [
  "Общий журнал|Shared log|共享日志",
  "Отпечаток|Fingerprint|指纹",
  "Цепочка|Chain|区块链",
  "Майнинг|Mining|挖矿",
  "Сеть|Network|网络",
  "Подпись|Signature|签名",
]
const tasks = [
  "Измените сумму. Кто сможет заметить подмену?|Change the amount. Who can spot the edit?|修改金额。谁能发现改动？",
  "Измените одну букву. Что стало с узором справа?|Change one letter. What happens to the pattern on the right?|改一个字。右侧的图案有什么变化？",
  "Поменяйте число в первом блоке и проследите за связями.|Edit the first number and watch the links.|修改第一个数字，观察链接。",
  "Выберите число нулей и запустите поиск. Сколько попыток понадобится?|Pick a number of zeros and start. How many tries will it take?|设定零的数量并开始。需要尝试多少次？",
  "Отключите C, измените A и сверьте копии. Затем верните C.|Disconnect C, edit A and sync. Then reconnect C.|断开 C，修改 A 并同步。然后重连 C。",
  "Подпишите перевод 5 баллов. Поменяйте сумму и проверьте подпись.|Sign a transfer of 5 points. Edit it and verify the signature.|签署 5 积分的转账，修改后验证签名。",
]
const names = [
  "Кому верить?|Who do you trust?|该相信谁？",
  "У слова есть отпечаток|Words leave fingerprints|文字也有指纹",
  "Соберите свою цепочку|Build your chain|构建自己的链",
  "Гонка за нулями|Race for zeros|寻找前导零",
  "Три копии одной истории|Three copies, one story|三份副本，同一段历史",
  "Печать на документе|Seal a document|为文件盖章",
]
const checks = [
  [
    "Что выдаёт подмену?|What exposes an edit?|什么能揭示篡改？",
    "Другая копия|Another copy|另一份副本",
    "Цвет бумаги|Paper color|纸张颜色",
    0,
  ],
  [
    "Одинаковый текст всегда даёт тот же SHA-256?|Does identical text always give the same SHA-256?|相同文本的 SHA-256 总是相同吗？",
    "Да|Yes|是",
    "Нет|No|否",
    0,
  ],
  [
    "Что помнит следующий блок?|What does the next block store?|下一区块保存什么？",
    "Имя автора|Author name|作者姓名",
    "Предыдущий хеш|Previous hash|前一个哈希",
    1,
  ],
  [
    "Сложнее найти три нуля или один?|Which is harder to find?|哪个更难找到？",
    "Один|One zero|一个零",
    "Три|Three zeros|三个零",
    1,
  ],
  [
    "Сколько совпадений нужно в нашей модели?|How many matching copies in our model?|模型需要几份一致副本？",
    "Две копии|Two copies|两份",
    "Одна копия|One copy|一份",
    0,
  ],
  [
    "После изменения суммы старая подпись верна?|Does the old signature cover a new amount?|改金额后原签名还有效吗？",
    "Да|Yes|有效",
    "Нет|No|无效",
    1,
  ],
]
let completed = [],
  results = [],
  shared = false,
  entry = 5,
  original = "Nevschain",
  pos = false,
  elapsed = 0,
  startTime = 0,
  mode = 0,
  points = 5,
  copyC = 5,
  sound = false,
  audioContext
try {
  completed = JSON.parse(localStorage.getItem("chainlab-v2") || "[]").filter(
    (i) => Number.isInteger(i) && i >= 0 && i < 6,
  )
} catch {}
const current = () => (tab === 5 ? 0 : tab + 1)
const tabFor = (i) => (i + 5) % 6
const symbol = (path) =>
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' +
  path +
  '"/></svg>'
const chapterIcons = [
  symbol("M4 3h16v18H4zM8 3v18m4-13h4m-4 4h4"),
  symbol(
    "M4 12a8 8 0 0 1 16 0M3 16l1-2m4 6c2-3 2-5 2-8a2 2 0 0 1 4 0q0 7-2 10M6 17c1-3 0-5 1-7a5.5 5.5 0 0 1 10.5 2q0 4-1.5 8M20 15l-.5 2",
  ),
  icon(1),
  icon(2),
  icon(3),
  symbol(
    "M14 5l5 5M3 21l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16zM12 21h9",
  ),
]
function toolbar() {
  $("#sound").innerHTML = symbol(
    "M3 9h4l5-5v16l-5-5H3z" +
      (sound ? "M16 8q4 4 0 8m3-11q7 7 0 14" : "M16 10l5 5m0-5-5 5"),
  )
  $("#projector").innerHTML = symbol("M9 3H3v6m12-6h6v6M3 15v6h6m12-6v6h-6")
  for (const [id, label, active] of [
    ["sound", "Звук|Sound|声音", sound],
    [
      "projector",
      "Режим проектора|Projector mode|投影模式",
      document.body.classList.contains("large"),
    ],
    ["menu", "Меню|Menu|菜单", $("nav").classList.contains("open")],
  ]) {
    const el = $("#" + id)
    el.title = t(label)
    el.setAttribute("aria-label", el.title)
    el.setAttribute("aria-pressed", active)
  }
  $("#explode").innerHTML =
    symbol("M3 12l4-4m-4 4 4 4m14-4-4-4m4 4-4 4M3 12h18") +
    t(
      expanded
        ? "Собрать куб|Assemble cube|合并方块"
        : "Разобрать куб|Explode cube|拆开方块",
    )
}
function render() {
  document.documentElement.lang = ["ru", "en", "zh-Hans"][lang]
  document.title =
    "Nevschain · " + t("Блокчейн изнутри|Inside blockchain|探索区块链")
  $("#globe").innerHTML = icon(7)
  $("nav").innerHTML = [
    "Как работает|How it works|原理",
    "Город|City|城市",
    "История|History|历史",
    "Будущее|Future|未来",
    "Словарь|Glossary|术语",
  ]
    .map(
      (s, i) =>
        '<a href="#' +
        ["lab", "uses", "history", "security", "terms"][i] +
        '">' +
        t(s) +
        "</a>",
    )
    .join("")
  $("#intro").innerHTML =
    '<div class="eyebrow">' +
    t("Интерактивное путешествие|Interactive journey|互动之旅") +
    "</div><h1>" +
    t("Блокчейн|Inside|探索") +
    "<span>" +
    t("изнутри|blockchain|区块链") +
    "</span></h1><p>" +
    t(
      "А что, если никто не сможет незаметно изменить прошлое?|What if no one could quietly rewrite the past?|如果没有人能悄悄改写过去呢？",
    ) +
    "</p>" +
    row(
      btn(
        "begin",
        t("Начать путешествие|Start exploring|开始探索") + icon(5),
        "primary",
      ) +
        '<a href="#quiz">' +
        icon(6) +
        t("Пройти тест|Take the quiz|开始测试") +
        "</a>",
    )
  toolbar()
  renderView($("#model"), "hero")
  experiment()
  reading()
  quiz()
}
function progress() {
  $("#route").innerHTML =
    '<div class="routeTitle">' +
    t("Главы курса|Chapters|课程章节") +
    "<span>" +
    completed.length +
    ' / 6</span></div><div class="dock">' +
    chapters
      .map((s, i) =>
        btn(
          "jump" + i,
          chapterIcons[i] +
            "<span>" +
            t(s) +
            "</span><em>" +
            (completed.includes(i) ? "✓" : "0" + (i + 1)) +
            "</em>",
          completed.includes(i) ? "done" : "",
        ),
      )
      .join("") +
    "</div>"
  const i = current(),
    q = checks[i]
  $("#mission").innerHTML =
    "<div><small>" +
    t("Проверьте себя|Quick check|小测验") +
    "</small><h3>" +
    t(q[0]) +
    "</h3>" +
    tabs(q.slice(1, 3), results[i], "challenge") +
    '<p role="status">' +
    (results[i] === undefined
      ? ""
      : results[i] === q[3]
        ? t("✓ Верно|✓ Correct|✓ 正确")
        : t("Попробуйте ещё раз|Try again|再试一次")) +
    "</p></div>" +
    btn(
      "next",
      t(
        i === 5
          ? "Перейти в город|Explore the city|探索城市"
          : "Следующая глава|Next chapter|下一章",
      ) + icon(5),
      "primary",
    )
}
function logBook() {
  const values = shared ? [entry, 5, 5] : [entry]
  return (
    row(
      tabs(
        ["Один журнал|One log|一本日志", "Три копии|Three copies|三份副本"],
        +shared,
        "copies",
      ),
    ) +
    grid(
      values
        .map(
          (v, i) =>
            '<article class="paper ' +
            (shared && v !== 5 ? "bad" : "") +
            '"><small>' +
            t(
              shared
                ? ["Анна|Anna|安娜", "Борис|Boris|鲍里斯", "Ли|Li|李"][i]
                : "Общая запись|Shared record|共同记录",
            ) +
            "</small><h3>A → B</h3><strong>" +
            v +
            "</strong>" +
            t("баллов|points|积分") +
            "</article>",
        )
        .join(""),
    ) +
    row(
      btn(
        "editlog",
        t(
          entry === 5
            ? "Изменить 5 на 50|Change 5 to 50|将 5 改成 50"
            : "Вернуть 5|Restore 5|恢复 5",
        ),
        "primary",
      ) + reset(),
    ) +
    '<p role="status">' +
    t(
      entry === 5
        ? "Анна передала Борису пять баллов. В журнале всё верно.|Anna sent Boris five points. The log matches.|安娜给鲍里斯五积分。记录正确。"
        : shared
          ? "Две копии всё ещё показывают 5. Вы нашли расхождение!|Two copies still show 5. You found the mismatch!|两份副本仍为 5。你发现了差异！"
          : "Старая сумма исчезла. Включите три копии, чтобы сравнить.|The old amount is gone. Switch to three copies to compare.|原金额消失了。切换至三份副本进行对比。",
    ) +
    "</p>"
  )
}
function fingerprint(id, hash) {
  const canvas = $(id)
  if (!canvas) return
  const c = canvas.getContext("2d")
  c.clearRect(0, 0, 500, 240)
  const numbers = Array.from(hash, (s) => parseInt(s, 16))
  for (let i = 0; i < 64; i++) {
    const a = (i / 64) * Math.PI * 2
    for (let j = 0; j < 20; j++) {
      const r = 16 + j * (2.5 + numbers[i] / 6)
      c.fillStyle = "hsl(" + (157 + numbers[(i + j) % 64] * 7) + " 98% 70%)"
      c.beginPath()
      c.arc(
        250 + r * Math.cos(a + j * 0.06),
        120 + r * Math.sin(a + j * 0.06),
        0.65 + j * 0.04,
        0,
        7,
      )
      c.fill()
    }
  }
}
function extra() {
  const i = current()
  $("#heading").innerHTML =
    "<small>" +
    t("Глава|Chapter|章节") +
    " 0" +
    (i + 1) +
    " / 06</small><h2>" +
    t(names[i]) +
    "</h2><p>" +
    t(tasks[i]) +
    "</p>"
  $("#tabs").innerHTML = chapters
    .map((s, j) =>
      btn("tab" + tabFor(j), chapterIcons[j] + t(s), i === j ? "selected" : ""),
    )
    .join("")
  const host = $("#experiment")
  if (!reduced.matches)
    host.animate(
      [
        { opacity: 0.55, transform: "translateY(12px)" },
        { opacity: 1, transform: "none" },
      ],
      { duration: 320 },
    )
  if (tab === 5)
    host.innerHTML =
      logBook() +
      "<details><summary>" +
      t("Зачем это нужно?|Why does this matter?|为什么重要？") +
      "</summary><p>" +
      t(
        "Блокчейн — общий журнал. Компьютеры хранят его копии и проверяют новые записи по одним правилам. Чтобы заметить правку, страницы связывают отпечатками. Попробуем сделать такой отпечаток.|A blockchain is a shared log. Computers keep copies and apply common rules to new entries. Pages are linked by fingerprints to reveal edits. Let’s make one.|区块链是共享日志。计算机保存副本，按共同规则检查新记录。页面用指纹相连以发现改动。来制作一个指纹吧。",
      ) +
      "</p></details>"
  else {
    const explanation = t(lessons[tab][2])
    host.insertAdjacentHTML(
      "beforeend",
      "<details><summary>" +
        t("Хочу разобраться глубже|Take a closer look|深入了解") +
        "</summary><p></p></details>",
    )
    host.querySelector("details p").textContent = explanation
  }
  if (tab === 0) {
    host.insertAdjacentHTML(
      "afterbegin",
      '<div class="prints">' +
        ["Исходный|Original|原始", "Сейчас|Now|当前"]
          .map(
            (s, i) =>
              "<div>" +
              t(s) +
              '<canvas id="print' +
              i +
              '" width="500" height="240"></canvas></div>',
          )
          .join("") +
        "</div>",
    )
    sha(original).then((hash) => fingerprint("#print0", hash))
  }
  if (tab === 1) {
    host.querySelectorAll("article").forEach((card, j) => {
      card.draggable = true
      card.ondragstart = (e) =>
        e.dataTransfer.setData("application/x-chainlab", String(j))
      card.ondragover = (e) => e.preventDefault()
      card.ondrop = (e) => {
        e.preventDefault()
        const from = parseInt(
          e.dataTransfer.getData("application/x-chainlab"),
          10,
        )
        if (Number.isInteger(from) && blocks[from]) moveBlock(from, j)
      }
      card.insertAdjacentHTML(
        "beforeend",
        row(
          (j ? btn("left" + j, "←") : "") +
            (j < blocks.length - 1 ? btn("right" + j, "→") : ""),
        ),
      )
    })
    host
      .querySelector(".grid")
      .insertAdjacentHTML(
        "afterend",
        '<div class="dragHint">' +
          t(
            "Перетащите блок или используйте стрелки.|Drag a block or use the arrows.|拖动区块或使用箭头。",
          ) +
          "</div>" +
          btn("repair", t("Пересчитать связи|Rebuild links|重建链接")),
      )
  }
  if (tab === 2) {
    host.insertAdjacentHTML(
      "afterbegin",
      '<div class="machine"><div class="rotor"></div><div id="power"></div></div>',
    )
    host.insertAdjacentHTML(
      "beforeend",
      tabs(["Proof of Work", "Proof of Stake"], +pos, "method") +
        "<p>" +
        t(
          pos
            ? "Участники блокируют залог. Протокол выбирает автора блока, остальные проверяют. За часть нарушений можно потерять залог.|Participants lock a stake. The protocol selects a proposer and others verify. Some violations can cost a stake.|参与者锁定质押。协议选择提议者，其他人验证。部分违规会损失质押。"
            : "Один расчёт хеша — одна условная единица работы. В этой модели проверяющему достаточно повторить удачную попытку.|One hash counts as one unit of work. Verification only needs to repeat the successful attempt.|一次哈希算一个工作单位。验证时只需重复成功的那次。",
        ) +
        "</p>",
    )
    if (pos) {
      host.querySelector(".machine").outerHTML =
        '<div class="stakes"><b>A · 50%</b><b>B · 30%</b><b>C · 20%</b></div><p>' +
        t(
          "Модель выбора по доле залога. Запустите жеребьёвку несколько раз.|A simplified stake-weighted draw. Try several rounds.|简化的质押权重抽签。请尝试几轮。",
        ) +
        "</p>" +
        btn(
          "draw",
          t("Выбрать автора блока|Draw a proposer|抽取提议者"),
          "primary",
        ) +
        '<p id="proposed" role="status"></p>'
      host.querySelector("#level").closest(".row").hidden = true
      host.querySelector("#count").hidden = true
      host.querySelector("#mined").hidden = true
    }
    meter()
  }
  if (tab === 3) {
    if (!$("#network"))
      host.insertAdjacentHTML(
        "afterbegin",
        '<div class="viewport" id="network"></div>',
      )
    host
      .querySelector(".row")
      .insertAdjacentHTML(
        "beforeend",
        btn("broadcast", t("Отправить балл|Send a point|发送积分")),
      )
    renderView($("#network"), "globe")
  }
  if (tab === 4) {
    host.insertAdjacentHTML(
      "afterbegin",
      '<div class="seal">' +
        chapterIcons[5] +
        "<b>A01 → B02</b><span></span></div>",
    )
    updateSeal()
  }
  progress()
  clearViews()
}
function updateSeal() {
  const seal = $(".seal")
  if (!seal) return
  seal.querySelector("span").textContent = signature
    ? t("Подпись поставлена|Signed|已签名")
    : "…"
  seal.classList.toggle("bad", verification.startsWith("×"))
}
function meter() {
  if (!$("#power")) return
  const success = mineStatus.startsWith("✓")
  $(".machine").className =
    "machine " + (mining ? "spinning" : success ? "found" : "")
  $("#power").innerHTML =
    "<b>" +
    attempts +
    "</b> " +
    t("ед. работы|work units|工作单位") +
    " · " +
    (elapsed / 1000).toFixed(2) +
    " " +
    t("сек.|sec|秒") +
    (success ? '<div class="joined">▣ ── ▣ ── <strong>▣</strong></div>' : "")
}
function moveBlock(from, to) {
  const [item] = blocks.splice(from, 1)
  blocks.splice(to, 0, item)
  experiment()
}
function openLesson(n) {
  if (mining) {
    mining = false
    job++
    mineStatus = "Пауза|Paused|已暂停"
  }
  tab = tabFor(n)
  experiment()
  $("#lab").scrollIntoView()
}
function beep() {
  if (!sound) return
  audioContext ??= new AudioContext()
  const osc = audioContext.createOscillator(),
    gain = audioContext.createGain()
  gain.gain.value = 0.04
  gain.gain.exponentialRampToValueAtTime(
    0.0001,
    audioContext.currentTime + 0.14,
  )
  osc.frequency.value = 530
  osc.connect(gain)
  gain.connect(audioContext.destination)
  osc.start()
  osc.stop(audioContext.currentTime + 0.15)
}
$("#sound").onclick = () => {
  sound = !sound
  toolbar()
}
$("#projector").onclick = () => {
  document.body.classList.toggle("large")
  toolbar()
}
$("#menu").onclick = () => {
  $("nav").classList.toggle("open")
  toolbar()
}
$("nav").onclick = () => {
  $("nav").classList.remove("open")
  toolbar()
}
$("#explode").onclick = () => {
  expanded = !expanded
  $("#model").classList.toggle("expanded", expanded)
  toolbar()
}
document.addEventListener("click", async (e) => {
  if (e.target.closest("button,a")) beep()
  if (e.target.closest('a[data-action="jump0"]')) openLesson(0)
  const action = e.target.closest("button")?.dataset.action
  if (!action) return
  const n = +action.at(-1),
    key = action.replace(/\d+$/, "")
  switch (key) {
    case "begin":
      if (!reduced.matches)
        await $("#model").animate(
          [{ transform: "scale(1)" }, { transform: "scale(2.4)", opacity: 0 }],
          { duration: 520, easing: "ease-in" },
        ).finished
      openLesson(0)
      break
    case "jump":
      openLesson(n)
      break
    case "next":
      if (current() === 5) $("#uses").scrollIntoView()
      else openLesson(current() + 1)
      break
    case "challenge":
      results[current()] = n
      if (n === checks[current()][3] && !completed.includes(current())) {
        completed.push(current())
        try {
          localStorage.setItem("chainlab-v2", JSON.stringify(completed))
        } catch {}
      }
      progress()
      break
    case "editlog":
      entry = entry === 5 ? 50 : 5
      experiment()
      break
    case "copies":
      shared = !!n
      experiment()
      break
    case "draw": {
      const rand = Math.random()
      const winner = rand < 0.5 ? 0 : rand < 0.8 ? 1 : 2
      document
        .querySelectorAll(".stakes b")
        .forEach((el, i) => el.classList.toggle("selected", winner === i))
      $("#proposed").textContent =
        t("Блок предлагает узел|Proposed by node|提议节点") +
        " " +
        ["A", "B", "C"][winner]
      break
    }
    case "method":
      if (mining) {
        mining = false
        job++
        mineStatus = "Пауза|Paused|已暂停"
      }
      pos = !!n
      experiment()
      break
    case "left":
      moveBlock(n, n - 1)
      break
    case "right":
      moveBlock(n, n + 1)
      break
    case "repair": {
      const originalChain = blocks
      const snapshot = JSON.stringify(blocks)
      const repaired = []
      for (const block of blocks) {
        const copy = { ...block, prev: repaired.at(-1)?.hash || "0".repeat(64) }
        copy.hash = await digest(copy)
        repaired.push(copy)
      }
      if (blocks === originalChain && snapshot === JSON.stringify(blocks)) {
        blocks = repaired
        experiment()
        $("#verdict").textContent = t(
          "Ссылки обновлены только в вашей копии. Другие узлы могут её отклонить.|Links changed on your copy only. Other nodes may reject it.|只更新了本地链接。其他节点可能拒绝这份副本。",
        )
      }
      break
    }
    case "broadcast":
      transmitting = performance.now() + 2400
      if (!modified && (offline || copyC === points)) {
        points++
        if (!offline) copyC = points
        synced = offline
          ? "A и B приняли запись. C ждёт сверки.|A and B accepted. C awaits sync.|A 和 B 已接受。C 等待同步。"
          : "✓ Все приняли запись|✓ All accepted|✓ 全部接受"
      } else synced = "Сначала сверьте копии|Sync first|请先同步"
      experiment()
      break
    case "era":
      chooseEvent(n)
      break
    case "scenario":
    case "both":
      split = key === "both" ? 50 : n ? 0 : 100
      $("#compare input").value = split
      $("#compare").style.setProperty("--split", split + "%")
      break
    case "decision":
      decision = n
      $("#history").outerHTML = archive()
      drawMap()
      break
    case "building":
      selectBuilding(n)
      break
    case "system":
      mode = n
      selectBuilding(activeBuilding)
      break
    case "quantum":
      quantumMode = n
      showQuantum()
      break
  }
})

const cityData = [
  [
    "Банк|Bank|银行",
    "Банки сверяют перевод через посредника.|Banks reconcile a transfer through an intermediary.|银行通过中介对账。",
    "Оба банка видят статус перевода. Нужны общие правила, обмен валют остаётся.|Both banks see the same payment status. They need shared rules and currency conversion.|双方看到同一状态。仍需共同规则和换汇。",
  ],
  [
    "Больница|Hospital|医院",
    "Врач запрашивает оригинал выписки из другой клиники.|A doctor requests an original report from another clinic.|医生向另一家医院索取原始报告。",
    "Сверка отпечатка выявляет правку. Сама выписка остаётся в закрытой системе. Врач отвечает за точность диагноза.|A fingerprint reveals edits. Reports stay private. The clinician still determines accuracy.|比对指纹可发现修改。报告保密，诊断准确性由医生负责。",
  ],
  [
    "Университет|University|大学",
    "Работодатель ждёт ответа архива вуза.|An employer waits for the university archive.|雇主等待大学档案室回复。",
    "Подписанный отпечаток позволяет проверить файл. Нужно ещё убедиться, что вуз признан.|A signed fingerprint verifies a file. The issuer still needs accreditation.|签名指纹可以验证文件。学校资质仍需核查。",
  ],
  [
    "Магазин|Shop|商店",
    "Покупателю доступна только этикетка.|A shopper sees only the label.|顾客只能看到标签。",
    "Можно увидеть путь партии от фермы. Подмену самой этикетки обнаружит только физическая проверка.|A batch can be traced to a farm. Swapped labels still need physical checks.|可追溯至农场。标签调换仍需实物核验。",
  ],
  [
    "Ведомство|Public office|政府部门",
    "Аудитор собирает версии разрешения из писем.|An auditor collects permit versions from emails.|审计员从邮件收集许可版本。",
    "Подписанные версии позволяют проверить даты. Для исправления ошибки нужна новая запись.|Signed versions reveal dates. A correction requires a new entry.|签名版本显示日期。纠错需要新增记录。",
  ],
  [
    "Склад|Warehouse|仓库",
    "Отправитель и получатель ищут разные накладные.|Sender and recipient search separate receipts.|收发双方查找各自单据。",
    "Можно сверить две отметки одной поставки. Общие коды и честное сканирование обязательны.|Compare both handoffs for one shipment. Shared codes and accurate scans are essential.|可比对同一批货的交接记录。需要统一编码和准确扫码。",
  ],
  [
    "Фонд|Charity|公益机构",
    "Организации ведут разные списки выданной помощи.|Agencies use separate distribution lists.|各机构使用独立发放名单。",
    "Общая история помогает избежать повторов. Требуется строгий контроль доступа к данным.|A common log reduces duplication. Strict access control is essential.|共享记录可减少重复发放。必须严格控制访问。",
  ],
]
function selectBuilding(i) {
  activeBuilding = i
  const data = cityData[i]
  $("#cityText").innerHTML =
    "<small>" +
    t("Учебный сценарий|Example scenario|教学场景") +
    "</small><h3>" +
    t(data[0]) +
    "</h3>" +
    tabs(
      ["Обычно|Standard|常规", "С блокчейном|With blockchain|区块链"],
      mode,
      "system",
    ) +
    "<p>" +
    t(data[mode + 1]) +
    '</p><div class="flow">' +
    (mode ? "◉ ─── ▣ ─── ◉" : "◉ ··· ? ··· ◉") +
    "</div>"
  $("#locations").innerHTML = cityData
    .map(([s], j) =>
      btn("building" + j, j + 1 + " · " + t(s), i === j ? "selected" : ""),
    )
    .join("")
}
function showQuantum() {
  $("#quantum")?.classList.toggle("lattice", !!quantumMode)
  $("#quantumText").innerHTML =
    "<h3>" +
    t(
      "Какая подпись надёжнее в будущем?|Which signature could hold up?|未来哪种签名更安全？",
    ) +
    "</h3>" +
    tabs(["ECDSA", "ML-DSA"], quantumMode, "quantum") +
    "<p>" +
    t(
      quantumMode
        ? "ML-DSA и Falcon используют сложные задачи на математических решётках. Для этих задач пока неизвестно эффективное квантовое решение. Цена перехода — более крупные ключи или подписи.|ML-DSA and Falcon rely on hard lattice problems with no known efficient quantum solution. The trade-off includes larger keys or signatures.|ML-DSA 和 Falcon 依赖困难的格问题。目前没有已知的高效量子解法，代价包括更大的密钥或签名。"
        : "Квантовый компьютер работает с кубитами. Для некоторых задач он может использовать интерференцию, усиливая вероятность нужного ответа. Достаточно мощная машина могла бы восстановить ключ ECDSA.|Quantum computers use qubits. For some problems, interference can amplify the chance of a desired answer. A powerful enough machine could recover an ECDSA private key.|量子计算机使用量子比特。对于某些问题，干涉能提高得到目标答案的概率。足够强大的设备可能恢复 ECDSA 私钥。",
    ) +
    "</p>"
}
function enrich() {
  clearViews()
  $("#uses h2").insertAdjacentHTML(
    "afterend",
    '<div class="duo"><div class="viewport" id="city"></div><article id="cityText"></article></div><div id="locations" class="row"></div>',
  )
  $("#security h2").insertAdjacentHTML(
    "afterend",
    '<div class="duo"><div class="viewport" id="quantum"></div><article id="quantumText"></article></div>',
  )
  selectBuilding(activeBuilding)
  showQuantum()
  renderView($("#city"), "city")
  const demo = document.createElement("button")
  demo.className = "trafficDemo"
  demo.textContent = t("▶ Показать эффект|▶ Show effect|▶ 查看效果")
  $("#city").append(demo)
  demo.onclick = () => {
    const dialog = document.createElement("dialog")
    dialog.className = "trafficPreview"
    const close = document.createElement("button")
    close.textContent = t("Закрыть|Close|关闭")
    close.onclick = () => dialog.close()
    const video = document.createElement("video")
    video.src = "assets/traffic.webm"
    video.muted = video.loop = video.controls = video.playsInline = true
    dialog.append(close, video)
    document.body.append(dialog)
    dialog.onclose = () => {
      video.pause()
      dialog.remove()
    }
    dialog.showModal()
    video.play().catch(() => video.controls = true)
  }
  renderView($("#quantum"), "quantum")
  drawMap()
  document
    .querySelectorAll("#terms summary")
    .forEach((el, i) =>
      el.insertAdjacentHTML(
        "afterbegin",
        chapterIcons[[1, 2, 4, 0, 3, 5, 2][i]],
      ),
    )
}
