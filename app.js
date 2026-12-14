const encoder = new TextEncoder()
async function sha(text) {
  const buffer = await crypto.subtle.digest("SHA-256", encoder.encode(text))
  return Array.from(new Uint8Array(buffer), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("")
}
let blocks = [],
  sentence = "Nevschain",
  difficulty = 2,
  attempts = 0,
  mining = false,
  job = 0,
  mined = "",
  mineStatus = ""
let modified = false,
  offline = false,
  synced = "",
  amount = "5",
  signature,
  verification = ""
const keys = crypto.subtle.generateKey(
  { name: "ECDSA", namedCurve: "P-256" },
  false,
  ["sign", "verify"],
)
const algorithm = { name: "ECDSA", hash: "SHA-256" }
const message = () => encoder.encode("A01>B02:" + amount)
const digest = (b) => sha(JSON.stringify([b.data, b.prev, b.nonce]))
async function appendBlock(chain = blocks) {
  const b = {
    data: "A → B  +" + (chain.length + 1) * 5,
    prev: chain.at(-1)?.hash || "0".repeat(64),
    nonce: 0,
  }
  chain.push(b)
  b.hash = await digest(b)
}
async function fresh() {
  const chain = []
  for (let i = 0; i < 3; i++) await appendBlock(chain)
  blocks = chain
}
function check() {
  const broken = []
  blocks.forEach((b, i) => {
    const mismatch = i > 0 && b.prev !== blocks[i - 1].hash
    if (mismatch || (i === 0 && b.prev !== "0".repeat(64))) broken.push(i)
    const card = $("#card" + i)
    if (!card) return
    card.classList.toggle("bad", !!broken.length)
    card.querySelector(".current").textContent = b.hash
    card.querySelector(".brief").textContent =
      t("Отпечаток|Fingerprint|指纹") + " · " + b.hash.slice(0, 8) + "…"
    card.querySelector("small").textContent = mismatch
      ? t("× Разрыв|× Broken link|× 链接断开")
      : broken.length
        ? t("! После разрыва|! Beyond break|! 断点之后")
        : t("✓ Связь верна|✓ Linked|✓ 链接有效")
  })
  if (blocks[0].prev !== "0".repeat(64) && $("#card0")) {
    $("#card0").classList.add("bad")
    $("#card0 small").textContent = t(
      "× Начало неверно|× Invalid start|× 起点错误",
    )
  }
}
function experiment() {
  let html = ""
  if (tab === 0)
    html +=
      "<label>" +
      t("Текст|Text|文本") +
      '<input id="sentence" maxlength="500"></label>SHA-256<code id="digest"></code>' +
      reset()
  if (tab === 1)
    html +=
      grid(
        blocks
          .map(
            (b, i) =>
              '<article id="card' +
              i +
              '"><b>' +
              blockName(i) +
              '</b> · <small></small><input maxlength="90" aria-label="' +
              blockName(i) +
              '" data-index="' +
              i +
              '">' +
              '<span class="brief"></span><details><summary>' +
              t("Заглянуть внутрь|Look inside|查看详情") +
              "</summary>" +
              t("Предыдущий хеш|Previous hash|前一哈希") +
              '<div title="' +
              b.prev +
              '">' +
              b.prev.slice(0, 10) +
              "… · nonce " +
              b.nonce +
              '</div>SHA-256<code class="current"></code></details></article>',
          )
          .join(""),
      ) +
      row(
        (blocks.length < 6
          ? btn("add", t("+ Добавить блок|+ Add block|+ 添加区块"), "primary")
          : "") +
          btn("check", t("Проверить|Check|检查")) +
          reset(),
      ) +
      '<p id="verdict" role="status"></p>'
  if (tab === 2)
    html +=
      row(
        "<label>" +
          t("Начальных нулей|Leading zeros|前导零") +
          ' <select class="control" id="level" ' +
          (mining ? "disabled" : "") +
          ">" +
          [1, 2, 3, 4, 5]
            .map(
              (n) =>
                "<option " +
                (difficulty === n ? "selected" : "") +
                ">" +
                n +
                "</option>",
            )
            .join("") +
          "</select></label>" +
          btn(
            "mine",
            mining
              ? t("Стоп|Stop|停止")
              : t("Начать поиск|Start search|开始搜索"),
            "primary",
          ) +
          reset(),
      ) + '<p id="count"></p><code id="mined"></code>'
  if (tab === 3)
    html +=
      grid(
        ["A", "B", "C"]
          .map(
            (name, i) =>
              '<article class="' +
              (i === 0 && modified ? "bad" : "") +
              '">' +
              t("Узел|Node|节点") +
              " " +
              name +
              "<code>" +
              (i === 2 && offline
                ? t("Отключён|Offline|离线")
                : i === 0 && modified
                  ? "A → B +" + (points + 45)
                  : "A → B +" + (i === 2 ? copyC : points)) +
              "</code></article>",
          )
          .join(""),
      ) +
      row(
        btn("modify", t("Изменить A|Edit A|修改 A")) +
          btn(
            "disconnect",
            offline
              ? t("Вернуть C|Reconnect C|重连 C")
              : t("Отключить C|Disconnect C|断开 C"),
          ) +
          btn("sync", t("Сверить|Sync|同步"), "primary") +
          reset(),
      ) +
      '<p role="status">' +
      t(synced) +
      "</p>"
  if (tab === 4)
    html +=
      "<label>A01 → B02 · " +
      t("Баллы|Points|积分") +
      '<input type="number" min="1" max="100" id="amount"></label>' +
      row(
        btn("sign", t("Подписать|Sign|签名"), "primary") +
          btn("verify", t("Проверить|Verify|验证")) +
          reset(),
      ) +
      '<p role="status">' +
      t(verification) +
      "</p>"
  const previousGlobe = tab === 3 ? $("#network") : null
  $("#experiment").innerHTML = html
  if (previousGlobe) $("#experiment").prepend(previousGlobe)
  extra()
  document
    .querySelectorAll("[data-index]")
    .forEach((el, i) => (el.value = blocks[i].data))
  if (tab === 0) {
    $("#sentence").value = sentence
    updateHash()
  }
  if (tab === 4) $("#amount").value = amount
  updateMine()
  check()
}
async function updateHash() {
  const value = sentence,
    result = await sha(value)
  if (tab === 0 && value === sentence) {
    $("#digest").textContent = result
    fingerprint("#print1", result)
  }
}
function updateMine() {
  if (tab !== 2) return
  meter()
  $("#count").textContent =
    t("Попыток|Attempts|尝试次数") + " · " + attempts + "  " + t(mineStatus)
  $("#mined").textContent = attempts
    ? "Nevschain · nonce " + (attempts - 1) + " → " + mined
    : ""
}
async function mine() {
  if (mining) {
    mining = false
    job++
    mineStatus = "Пауза|Paused|已暂停"
    experiment()
    return
  }
  startTime = performance.now()
  elapsed = 0
  const id = ++job
  attempts = 0
  mining = true
  mineStatus = ""
  experiment()
  while (id === job) {
    const value = await sha("Nevschain:" + attempts)
    if (id !== job) return
    mined = value
    attempts++
    elapsed = performance.now() - startTime
    if (value.startsWith("0".repeat(difficulty))) {
      mining = false
      mineStatus = "✓ Найдено|✓ Found|✓ 已找到"
      if (tab === 2) experiment()
      return
    }
    if (attempts % 32 === 0) {
      updateMine()
      await new Promise((resolve) => setTimeout(resolve, 1))
    }
  }
}

function reading() {
  const h = (s) => "<h2>" + t(s) + "</h2>"

  const terms = [
    [
      "Хеш|Hash|哈希",
      "Отпечаток данных фиксированной длины.|A fixed-length fingerprint of data.|固定长度的数据指纹。",
    ],
    [
      "Блок|Block|区块",
      "Группа записей со ссылкой на предыдущий блок.|A batch of records linking to the preceding block.|包含前一区块链接的一组记录。",
    ],
    [
      "Узел|Node|节点",
      "Компьютер, участвующий в работе сети.|A computer participating in the network.|参与网络运行的计算机。",
    ],
    [
      "Консенсус|Consensus|共识",
      "Правила согласования общей истории.|Rules for agreeing on a shared history.|就共同历史达成一致的规则。",
    ],
    [
      "Nonce",
      "Число, которое меняют при поиске хеша.|A number varied during a hash search.|搜索哈希时调整的数字。",
    ],
    [
      "Подпись|Signature|签名",
      "Проверяемое подтверждение записи владельцем ключа.|Verifiable approval of a record by a key holder.|可验证的密钥持有人授权。",
    ],
    [
      "Смарт-контракт|Smart contract|智能合约",
      "Программа, которую сеть выполняет по заданным правилам.|Code the network executes according to set rules.|网络按照既定规则执行的程序。",
    ],
  ]
  $("#reading").innerHTML =
    '<section id="uses">' +
    h("Где это пригодится?|Where does it help?|有什么用？") +
    tabs(groups, group, "group") +
    grid(
      cases[group]
        .map(
          ([title, body, url, name]) =>
            "<article><small>" +
            (!url
              ? t("Возможный сценарий|Possible use|未来场景")
              : group === 2
                ? t("Пилот|Pilot|试点")
                : t("Работает сегодня|In use|已投入使用")) +
            "</small><h3>" +
            t(title) +
            "</h3><p>" +
            t(body) +
            "</p>" +
            (url ? link(url, name) : "") +
            "</article>",
        )
        .join(""),
    ) +
    "<p>" +
    t(
      "Общую историю удобно проверять. За это приходится платить хранением копий, временем согласования и иногда комиссиями. При большой нагрузке очередь растёт, а майнинг Proof of Work расходует электричество.|Shared history makes audits easier. Copies cost storage, agreement takes time and fees may apply. Heavy traffic can create queues, and Proof of Work mining uses electricity.|共同历史便于审计，但副本占用存储，达成一致需要时间，还可能产生费用。高负载会引起排队，工作量证明挖矿也消耗电力。",
    ) +
    "</p><article><h3>" +
    t(
      "Нужен ли блокчейн для личного списка дел?|Does a personal to-do list need blockchain?|个人待办清单需要区块链吗？",
    ) +
    "</h3><br>" +
    tabs(["Да|Yes|需要", "Нет|No|不需要"], choice, "choice") +
    (choice < 0
      ? ""
      : "<p>" +
        t(
          choice
            ? "Верно. Один владелец, достаточно заметки.|Right. One owner only needs a note.|正确。只有一个用户，普通笔记就够了。"
            : "Подумайте, кто ещё должен согласовывать изменения. Здесь хватит заметки.|Who else needs to agree on edits? A note is enough here.|还有谁需要同意修改？普通笔记就足够了。",
        ) +
        "</p>") +
    "</article></section>" +
    archive() +
    '<section id="security">' +
    h(
      "Безопасность и квантовые компьютеры|Security and quantum computers|安全与量子计算机",
    ) +
    "<p>" +
    t(
      "Хеш помогает заметить правку, подпись подтверждает доступ к ключу, а сеть проверяет правила. Украденный ключ позволяет выдать себя за владельца. Потеря единственной копии ключа может лишить доступа. Публичные записи могут раскрыть связи между людьми.|Hashes reveal edits, signatures show key access and nodes check rules. A stolen key allows impersonation. Losing the only key can lock the owner out. Public records can reveal relationships.|哈希帮助发现改动，签名证明密钥控制权，节点检查规则。密钥被盗可能导致冒用，丢失唯一密钥可能失去访问权。公开记录可能暴露人际关系。",
    ) +
    "</p><article><h3>" +
    t(
      "Что изменится для подписи?|What changes for signatures?|签名会怎样变化？",
    ) +
    "</h3><p>" +
    t(
      "Достаточно мощный квантовый компьютер мог бы вычислить закрытый ключ по открытому для ряда современных схем. Тогда можно было бы подделать подпись. Постквантовые схемы опираются на другие математические задачи. ML-DSA подписывает записи, а ML-KEM помогает установить общий секрет для шифрования канала.|A sufficiently powerful quantum computer could derive private keys from public ones in several current schemes and forge signatures. Post-quantum designs rely on different mathematical problems. ML-DSA signs records. ML-KEM helps establish a shared secret for channel encryption.|足够强大的量子计算机可能从某些现有方案的公钥推导出私钥并伪造签名。后量子方案依赖其他数学难题。ML-DSA 用于签名，ML-KEM 为加密通信建立共享秘密。",
    ) +
    "</p>" +
    link(
      "https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards",
      "NIST · 2024",
    ) +
    "</article><br><small>" +
    t("Проверено|Checked|核查日期") +
    " · 13.12.2026</small>" +
    grid(
      quantum
        .map(
          ([name, body, url], i) =>
            "<article><h3>" +
            name +
            "</h3><p>" +
            t(body) +
            "</p>" +
            link(url, source()) +
            (i === 1
              ? " · " +
                link("https://t.me/s/toncore", "TON Core") +
                " · " +
                link("https://github.com/ton-blockchain/ton/releases", "GitHub")
              : "") +
            "</article>",
        )
        .join(""),
    ) +
    "</section>" +
    '<section id="terms">' +
    h("Словарь|Glossary|术语表") +
    terms
      .map(
        ([name, body]) =>
          "<details><summary>" +
          t(name) +
          "</summary><p>" +
          t(body) +
          "</p></details>",
      )
      .join("") +
    "</section>"
  enrich()
}
const questions = [
  [
    "Что сравнить, чтобы заметить правку?|What can reveal an edit?|如何发现改动？",
    "Хеши|Hashes|哈希",
    "Имена файлов|File names|文件名",
  ],
  [
    "Что связывает соседние блоки?|What links adjacent blocks?|相邻区块如何连接？",
    "Один автор|The same author|相同作者",
    "Хеш предыдущего блока|Previous block hash|前一区块的哈希",
  ],
  [
    "Что перебирает майнер в модели?|What does our miner vary?|模型中的矿工调整什么？",
    "Nonce",
    "Адрес|Address|地址",
  ],
  [
    "Какая цепочка предпочтительна в Bitcoin?|Which chain does Bitcoin prefer?|比特币优先选择哪条链？",
    "С большим числом копий|Most copies|副本最多的链",
    "Допустимая с наибольшей работой|Valid with most work|累计工作量最大的有效链",
  ],
  [
    "Чем подписывают запись?|What signs a record?|用什么签名？",
    "Открытым ключом|Public key|公钥",
    "Закрытым ключом|Private key|私钥",
  ],
  [
    "Доказывает ли запись о товаре его подлинность сама по себе?|Does a record alone prove an item is genuine?|仅凭记录能证明商品真伪吗？",
    "Нет|No|不能",
    "Да|Yes|能",
  ],
]
const correct = [0, 1, 0, 1, 1, 0]
let answers = [[], []],
  phase = 0
const score = (n) => answers[n].filter((v, i) => v === correct[i]).length
function quiz() {
  const done = phase === 2
  const before = phase === 0
  let html =
    "<h2>" + t("Проверка знаний|Knowledge check|知识测试") + "</h2><article>"
  if (!before)
    html +=
      "<h3>" + t("До курса|Before|学习前") + " · " + score(0) + "/6</h3><br>"
  if (done) {
    html +=
      "<h3>" +
      t("После курса|After|学习后") +
      " · " +
      score(1) +
      "/6</h3><p>" +
      t("Изменение|Change|变化") +
      " · " +
      (score(1) - score(0)) +
      "</p>" +
      row(
        btn("save", t("Скачать CSV|Download CSV|下载 CSV"), "primary") +
          btn("again", t("Новый участник|New participant|新参与者")),
      )
    questions.forEach(
      (q, i) =>
        (html +=
          "<p>" +
          (answers[1][i] === correct[i] ? "✓ " : "× ") +
          t(q[0]) +
          " — " +
          t(q[correct[i] + 1]) +
          "</p>"),
    )
  } else {
    const i = answers[phase].length
    const index = before ? i : 5 - i
    const q = questions[index]
    html +=
      "<small>" +
      t(before ? "До курса|Before|学习前" : "После курса|After|学习后") +
      " · " +
      (i + 1) +
      "/6</small><h3>" +
      t(q[0]) +
      "</h3><br>" +
      row(
        (before ? [0, 1] : [1, 0])
          .map((n) => btn("answer" + n, t(q[n + 1])))
          .join(""),
      )
    if (!before && !i)
      html +=
        '<p><a href="#lab" data-action="jump0">' +
        t("Сначала пройти курс|Take the course first|先学习课程") +
        " →</a></p>"
  }
  $("#quiz").innerHTML = html + "</article>"
}
document.addEventListener("input", async (e) => {
  const el = e.target
  if (el.id === "sentence") {
    sentence = el.value
    updateHash()
  }
  if (el.id === "amount") {
    $(".seal").classList.remove("bad")
    amount = el.value
    $("#experiment p[role]").textContent = verification = ""
  }
  if (el.dataset.index !== undefined) {
    const b = blocks[+el.dataset.index]
    b.data = el.value
    const current = b.data
    const hash = await digest(b)
    if (current === b.data && blocks.includes(b)) {
      b.hash = hash
      check()
      if ($("#verdict")) $("#verdict").textContent = ""
    }
  }
})
$("header select").onchange = (e) => {
  const anchor = [...document.querySelectorAll("section")]
    .filter((s) => s.getBoundingClientRect().top < 160)
    .at(-1)
  const offset = anchor?.getBoundingClientRect().top
  const open = [...document.querySelectorAll("details")].map((d) => d.open)
  lang = +e.target.value
  render()
  document.querySelectorAll("details").forEach((d, i) => (d.open = open[i]))
  if (anchor)
    window.scrollBy(0, $("#" + anchor.id).getBoundingClientRect().top - offset)
}
document.addEventListener("change", (e) => {
  if (e.target.id === "level") {
    elapsed = 0
    difficulty = +e.target.value
    attempts = 0
    mineStatus = ""
    updateMine()
  }
})
document.addEventListener("click", async (e) => {
  const action = e.target.closest("[data-action]")?.dataset.action
  if (
    !action ||
    !/^(group|choice|answer|again|save|tab|reset|add|check|mine|modify|disconnect|sync|sign|verify)\d*$/.test(
      action,
    )
  )
    return
  const n = Number(action.at(-1))
  const key = action.replace(/\d+$/, "")
  if (["group", "choice"].includes(key)) {
    if (key === "group") group = n
    if (key === "choice") choice = n
    const open = [...document.querySelectorAll("details")].map((d) => d.open)
    reading()
    document.querySelectorAll("details").forEach((d, i) => (d.open = open[i]))
    return
  }
  if (key === "answer") {
    answers[phase].push(n)
    if (answers[phase].length === 6) {
      if (phase === 1) answers[1].reverse()
      phase++
    }
    quiz()
    return
  }
  if (key === "again") {
    completed = []
    results = []
    progress()
    try {
      localStorage.removeItem("chainlab-v2")
    } catch {}
    phase = 0
    answers = [[], []]
    quiz()
    return
  }
  if (key === "save") {
    const csv =
      "before,after,change\r\n" +
      [score(0), score(1), score(1) - score(0)].join(",")
    const a = document.createElement("a")
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
    a.download = "nevschain.csv"
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    return
  }
  if (key === "tab") return openLesson((n + 1) % 6)
  if (key === "reset") {
    if (tab === 5) {
      entry = 5
      shared = false
    }
    if (tab === 2) {
      elapsed = 0
      pos = false
    }
    if (tab === 3) {
      points = copyC = 5
      transmitting = 0
    }
    if (tab === 0) sentence = "Nevschain"
    if (tab === 1) {
      e.target.disabled = true
      await fresh()
    }
    if (tab === 2) {
      job++
      mining = false
      attempts = 0
      difficulty = 2
      mineStatus = ""
    }
    if (tab === 3) {
      modified = offline = false
      synced = ""
    }
    if (tab === 4) {
      amount = "5"
      signature = null
      verification = ""
    }
  }
  if (key === "add" && blocks.length < 6) {
    e.target.disabled = true
    await appendBlock()
  }
  if (key === "check") {
    check()
    $("#verdict").textContent = $("#experiment .bad")
      ? t("Есть разрыв связи|Broken link found|发现断开的链接")
      : t("Все ссылки совпадают|All links match|所有链接一致")
    return
  }
  if (key === "mine") return mine()
  if (key === "modify") {
    modified = !modified
    synced = ""
  }
  if (key === "disconnect") {
    offline = !offline
    synced = ""
  }
  if (key === "sync") {
    transmitting = performance.now() + 1400
    if ((offline && modified) || (!offline && modified && copyC !== points))
      synced = "Нет большинства|No majority|未达成多数"
    else {
      modified = false
      if (!offline) copyC = points
      synced = "✓ Копии в сети совпадают|✓ Online copies match|✓ 在线副本一致"
    }
  }
  if (key === "sign" || key === "verify") {
    const requestedAmount = amount
    if (!Number.isInteger(+amount) || +amount < 1 || +amount > 100)
      verification =
        "Введите целое число от 1 до 100|Enter an integer from 1 to 100|请输入 1 至 100 的整数"
    else if (key === "sign") {
      const newSignature = await crypto.subtle.sign(
        algorithm,
        (await keys).privateKey,
        message(),
      )
      if (requestedAmount !== amount || tab !== 4) return
      signature = newSignature
      verification = "✓ Подписано|✓ Signed|✓ 已签名"
    } else if (!signature)
      verification = "Сначала подпишите|Sign first|请先签名"
    else {
      const valid = await crypto.subtle.verify(
        algorithm,
        (await keys).publicKey,
        signature,
        message(),
      )
      if (requestedAmount !== amount || tab !== 4) return
      verification = valid
        ? "✓ Подпись верна|✓ Valid signature|✓ 签名有效"
        : "× Подпись не совпала|× Signature mismatch|× 签名不匹配"
    }
  }
  experiment()
})
fresh().then(render)
