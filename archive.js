// Each figure measures a different outcome. None estimates averted losses.
const events = [
  [
    "1929",
    "Великая депрессия|Great Depression|大萧条",
    -74,
    41,
    "25%",
    "безработица в США к 1933 году|US unemployment by 1933|1933 年美国失业率",
    "Банковская паника и сокращение денег в обращении усилили спад. Выпуск в США упал примерно на 30%. Вкладчики не знали, каким банкам доверять.|Bank runs and monetary contraction deepened the slump. US output fell about 30%. Depositors struggled to judge banks.|银行挤兑与货币紧缩加剧衰退。美国产出下降约 30%。储户难以判断银行状况。",
    "Сверить долги банков|Reconcile bank debts|核对银行债务",
    "Если банки подписывают взаимные долги в общем реестре, надзор быстрее замечает разрыв. Но запись не даёт банку наличных. Публичный сигнал мог даже ускорить панику.|If banks co-sign debts in a shared ledger, supervisors might spot a gap earlier. Records cannot supply cash. Public alerts could even accelerate a run.|银行在共享账本上共同签署债务，监管方或能更快发现缺口。记录无法提供现金，公开预警甚至可能加速挤兑。",
    "https://www.federalreservehistory.org/essays/federal-reserve-history",
    "Federal Reserve",
  ],
  [
    "2001",
    "Крах Enron|Enron collapse|安然破产",
    -95,
    30,
    "≈ $1B",
    "убытки, объявленные в октябре 2001 года|losses announced in October 2001|2001 年 10 月公布的亏损",
    "Компания скрывала долги за сложными сделками. Тысячи людей лишились работы, инвесторы и пенсионные фонды потеряли миллиарды долларов.|Complex deals concealed debts. Thousands lost jobs and billions in investments and retirement savings were lost.|复杂交易掩盖债务。数千人失业，投资和退休储蓄损失数十亿美元。",
    "Запросить подписи контрагентов|Require counterparties to sign|要求交易对手签名",
    "Сверка подписанных гарантий со сводной отчётностью могла бы выявить пропуск. Тайные сделки вне реестра и сговор всё равно потребовали бы расследования.|Matching co-signed guarantees to accounts might expose omissions. Hidden deals and collusion would still require investigation.|将双方签署的担保与报表核对可能发现遗漏。账外交易与串通仍需调查。",
    "https://www.justice.gov/archive/dag/cftf/chargingdocs/skillingindictment.pdf#page=32",
    "DOJ",
    "https://www.justice.gov/archive/jmd/2008justification/pdf/33_fbi_se.pdf#page=137",
  ],
  [
    "2008",
    "Мировой финансовый кризис|Global financial crisis|全球金融危机",
    -74,
    41,
    "8M",
    "потерянных рабочих мест в США|US jobs lost|美国流失的工作岗位",
    "Рискованные ипотеки объединяли в сложные бумаги. Когда заёмщики перестали платить, убытки разошлись по миру. На слушаниях в США оценили потери выпуска свыше $10 трлн.|Risky mortgages were bundled into complex securities. Defaults spread losses worldwide. US hearing testimony estimated over $10 trillion in lost output.|高风险房贷被打包成复杂证券。违约让损失波及全球。美国听证证词估计产出损失超过 10 万亿美元。",
    "Проследить кредиты до источника|Trace the underlying loans|追踪底层贷款",
    "Если выдачу и просрочки фиксировали бы кредиторы, покупатели видели бы концентрацию риска. Поддельные данные о доходах и падение цен на жильё сохранили бы опасность.|If lenders logged loans and arrears, buyers might see concentrated risks. False income data and falling home prices would still matter.|若贷款方登记贷款与逾期记录，买方可能发现风险集中。虚假收入与房价下跌仍会带来风险。",
    "https://www.govinfo.gov/content/pkg/CHRG-114hhrg95065/pdf/CHRG-114hhrg95065.pdf#page=15",
    "US Congress",
  ],
  [
    "2009",
    "Скандал Satyam|Satyam scandal|萨蒂扬财务丑闻",
    78.4867,
    17.385,
    "> $1B",
    "на столько Satyam завысила финансовые показатели за пять лет, по данным SEC|in financial overstatements over five years, according to the SEC|据美国证交会，五年内虚增的财务数据金额",
    "В январе 2009 года вскрылся обман в индийской IT-компании Satyam. Фиктивные счета и поддельные банковские выписки создавали видимость высокой прибыли. Правительство Индии сменило совет директоров.|In January 2009, fraud came to light at Indian IT company Satyam. Fake invoices and forged bank statements made it look far more profitable. India’s government replaced the board.|2009 年 1 月，印度 IT 公司萨蒂扬的财务造假曝光。虚假发票和伪造的银行对账单夸大了公司利润。印度政府更换了董事会。",
    "Сверить счета с заказчиками|Check invoices with customers|向客户核实发票",
    "Если бы заказчики подтверждали счета в общем реестре, аудиторы могли бы раньше заметить вымышленные заказы. Для проверки оплаты всё равно нужен ответ банка. Блокчейн сам не узнает, выполнена ли работа.|If customers confirmed invoices on a shared ledger, auditors might spot fictitious orders sooner. Payments still need bank confirmation. A blockchain cannot tell whether the work was done.|如果客户在共享账本上确认发票，审计人员或许能更早发现虚构订单。付款仍需银行确认，区块链无法自行判断工作是否完成。",
    "https://www.sec.gov/newsroom/press-releases/2011-81-sec-charges-satyam-computer-services-financial-fraud",
    "SEC",
  ],
  [
    "2010",
    "Долговой кризис Греции|Greek debt crisis|希腊债务危机",
    24,
    38,
    "€203.7B",
    "кредиты EFSF и ESM Греции|EFSF and ESM loans to Greece|EFSF 和 ESM 向希腊提供的贷款",
    "Высокий долг и дефицит подорвали доверие кредиторов. Греции понадобилось несколько программ помощи. Размер кредитов отражает масштаб поддержки.|High debt and deficits undermined confidence. Greece needed several assistance programmes. Loan volume measures the scale of support.|高额债务和赤字削弱信心，希腊需要多轮援助。贷款金额体现援助规模。",
    "Сверить отчёты ведомств|Compare agency reports|核对部门报告",
    "Подписанные версии отчётов помогли бы быстрее увидеть пересмотры долга. Нужны единые правила учёта. Ни рост экономики, ни погашение долга реестр не обеспечивает.|Signed versions could reveal debt revisions earlier. Common accounting rules are essential. A ledger cannot deliver growth or repay debt.|签名版本可更早显示债务调整。仍需统一会计规则。账本无法促进增长或偿债。",
    "https://www.esm.europa.eu/assistance/greece",
    "ESM",
  ],
  [
    "2020",
    "Пандемия и дефицит масок|Pandemic supply shortages|疫情与物资短缺",
    7,
    46,
    "89M",
    "масок в месяц по оценке ВОЗ в марте 2020|masks per month needed, WHO estimate in March 2020|世卫组织于 2020 年 3 月估计的每月口罩需求",
    "Мировой спрос резко вырос. Запасы и поставки распределялись неравномерно, цены росли. Даже сведения о заказе не гарантировали доставку в больницу.|Demand surged worldwide. Supply was uneven and prices rose. An order record did not guarantee delivery to a hospital.|全球需求激增，供应不均，价格上涨。订单无法保证物资送达医院。",
    "Сверить отгрузку и приёмку|Match dispatch to receipt|核对发货与签收",
    "Подписи склада и больницы могли бы выявить задержки и двойной учёт. Для этого нужны общие коды партий. Реестр не создаёт маски и не останавливает эпидемию.|Warehouse and hospital signatures might reveal delays and duplicate counts. Shared batch IDs are essential. A ledger cannot produce masks or stop an epidemic.|仓库与医院签名可能揭示延误和重复统计，需要统一批次编号。账本无法生产口罩或阻止疫情。",
    "https://www.who.int/news-room/detail/03-03-2020-shortage-of-personal-protective-equipment-endangering-health-workers-worldwide/",
    "WHO",
  ],
  [
    "2021",
    "Блокировка Суэцкого канала|Suez Canal blockage|苏伊士运河堵塞",
    32.5498,
    29.9668,
    "6",
    "дней канал был перекрыт|days the canal was blocked|天的运河封堵时间",
    "23 марта контейнеровоз Ever Given сел на мель и перекрыл канал. Суда с грузами застряли в очереди. Для покупателей это означало, что обещанные даты доставки оказались под вопросом.|On 23 March, the container ship Ever Given ran aground and blocked the canal. Cargo ships queued up, leaving buyers unsure when orders would arrive.|3 月 23 日，集装箱船“长赐号”搁浅并堵塞运河。货船排队等候，买家无法确定订单何时送达。",
    "Проверить путь контейнера|Check the container’s route|核对集装箱路线",
    "Порт и перевозчик могли бы отмечать в общем реестре, когда контейнер погрузили и где он задержался. Магазин смог бы раньше предупредить покупателей. Снять судно с мели блокчейн не поможет.|The port and carrier could log when a container was loaded and where it was delayed. A shop could warn customers sooner. A blockchain cannot refloat a ship.|港口和承运人可以在共享账本上记录集装箱的装船时间和延误地点。商店可以更早通知顾客。区块链无法让搁浅的船只脱浅。",
    "https://www.imo.org/en/mediacentre/pages/whatsnew-1599.aspx",
    "IMO",
  ],
  [
    "2022",
    "Крах FTX|FTX collapse|FTX 破产",
    -77,
    25,
    "> $8B",
    "похищенных средств клиентов по данным Минюста США|customer funds stolen according to the US DOJ|据美国司法部，被盗的客户资金",
    "Средства клиентов переводили связанной компании Alameda. Пользователи видели цифры на экране, но не могли проверить, хватит ли активов на все требования.|Customer funds were diverted to Alameda. Users saw balances but could not verify that assets covered all claims.|客户资金被转移到关联公司 Alameda。用户看到余额，却无法核实资产是否覆盖全部债务。",
    "Сопоставить резервы и долги|Compare reserves and liabilities|比较储备与负债",
    "Регулярная сверка активов со всеми обязательствами могла раньше выявить дефицит. Одного снимка резервов мало. Скрытые займы и контроль доступа требуют независимого аудита.|Regular checks against all liabilities might expose a shortfall sooner. A reserve snapshot misses hidden borrowing. Access controls still need independent audits.|定期核对资产与全部负债可能更早暴露缺口。储备快照无法发现隐性借款。权限控制仍需独立审计。",
    "https://www.justice.gov/usao-sdny/pr/samuel-bankman-fried-sentenced-25-years-prison",
    "DOJ",
  ],
]
let split = 50,
  decision = -1
function archive() {
  const [
    year,
    title,
    x,
    y,
    metric,
    unit,
    fact,
    act,
    hypothesis,
    url,
    author,
    extra,
  ] = events[era]
  const compare = (side, text) =>
    '<div class="side ' +
    side +
    '"><b>' +
    t(
      side === "past"
        ? "Что произошло|What happened|真实历史"
        : "Гипотеза|What if|假设",
    ) +
    "</b><p>" +
    t(text) +
    "</p></div>"
  return (
    '<section id="history"><small>1929 — 2022</small><h2>' +
    t(
      "Можно ли изменить историю?|Could things have gone differently?|历史能改变吗？",
    ) +
    '</h2><div class="years">' +
    events
      .map(([yr, name], i) =>
        btn(
          "era" + i,
          yr + "<span>" + t(name) + "</span>",
          era === i ? "selected" : "",
        ),
      )
      .join("") +
    '</div><div class="archive"><div><h3>' +
    t(title) +
    '</h3><div class="metric">' +
    metric +
    "</div>" +
    t(unit) +
    "<p>" +
    link(url, author) +
    (extra ? " · " + link(extra, "FBI") : "") +
    "</p>" +
    evidenceChart() +
    '</div><div class="atlas"><div class="chartArea"><canvas id="map" width="1800" height="920" aria-label="' +
    t("Выберите место на карте|Choose a location|选择地点") +
    '"></canvas></div><div class="mapButtons"><button class="zoomIn">+</button><button class="zoomOut">−</button><button class="homeMap">↺</button></div><div class="mapInfo"></div></div></div><p class="hint">' +
    t(
      "Потяните разделитель. Слева — путь записи с пробелами в проверке. Справа — вариант с независимой сверкой.|Drag the divider. The left shows gaps in verification. The right models independent checks.|拖动分隔线。左侧是核查缺口，右侧是假设的独立核查。",
    ) +
    '</p><div id="compare" style="--split:' +
    split +
    '%">' +
    flowDiagram() +
    compare("past", fact) +
    compare("future", hypothesis) +
    '<input type="range" min="0" max="100" value="' +
    split +
    '" aria-label="' +
    t("Сравнение|Comparison|对比") +
    '"></div>' +
    row(
      btn("scenario0", t("Показать факт|Show fact|查看事实")) +
        btn("scenario1", t("Показать гипотезу|Show hypothesis|查看假设")) +
        btn("both", t("Сравнить|Compare|对比")),
    ) +
    '<article class="decision"><h3>' +
    t("Вы принимаете решение|Your decision|由你决定") +
    "</h3>" +
    tabs(
      ["Принять отчёт без сверки|Accept without checks|直接接受报告", act],
      decision,
      "decision",
    ) +
    '<p role="status">' +
    (decision === 0
      ? t(
          "У вас осталась только версия автора. Пропуски могут остаться незамеченными.|You only have the author’s version. Omissions may go unnoticed.|只看到作者的记录，可能遗漏问题。",
        )
      : decision === 1
        ? t(hypothesis)
        : "") +
    "</p></article>" +
    (era === 0
      ? "<details><summary>" +
        t(
          "Фотоархив · США, 1936|Photo archive · USA, 1936|影像档案 · 美国，1936",
        ) +
        '</summary><div class="grid">' +
        ["lange", "rothstein"]
          .map(
            (name, i) =>
              '<figure><img src="assets/' +
              name +
              '.jpg" loading="lazy" alt="' +
              t(
                i
                  ? "Сын фермера в Оклахоме|Farmer’s son in Oklahoma|俄克拉荷马州农民的儿子"
                  : "Мать с детьми в Калифорнии|Mother with children in California|加州的母亲与孩子",
              ) +
              '">' +
              link(
                "https://www.loc.gov/resource/" +
                  (i ? "fsa.8b38282" : "ppmsca.12883") +
                  "/",
                i ? "Arthur Rothstein · LOC" : "Dorothea Lange · LOC",
              ) +
              "</figure>",
          )
          .join("") +
        "</div></details>"
      : "") +
    "</section>"
  )
}
const waterLabels = [
  ["Каспийское море|Caspian Sea|里海", 51.4, 41.8],
  ["Байкал|Lake Baikal|贝加尔湖", 108, 53.5],
  ["Чёрное море|Black Sea|黑海", 34.5, 43.2],
  ["Азовское море|Sea of Azov|亚速海", 36.8, 46.1],
  ["Балхаш|Lake Balkhash|巴尔喀什湖", 75.3, 46.3],
  ["Виктория|Lake Victoria|维多利亚湖", 33, -1],
  ["Верхнее|Lake Superior|苏必利尔湖", -87.5, 47.7],
]
const locationsForEvents = [
  ["Нью-Йорк|New York|纽约", -74.006, 40.7128, [0, 2]],
  ["Хьюстон|Houston|休斯敦", -95.3698, 29.7604, [1]],
  ["Афины|Athens|雅典", 23.7275, 37.9838, [4]],
  ["Женева · ВОЗ|Geneva · WHO|日内瓦 · 世卫组织", 6.1432, 46.2044, [5]],
  ["Суэц|Suez|苏伊士", 32.5498, 29.9668, [6]],
  ["Хайдарабад|Hyderabad|海得拉巴", 78.4867, 17.385, [3]],
  ["Нассау|Nassau|拿骚", -77.3554, 25.0443, [7]],
]
let worldPaths
const mapView = { zoom: 1, x: 0, y: 0 }
function drawMap() {
  const map = $("#map"),
    ctx = map.getContext("2d")
  const width = 900,
    height = 460
  const chart = map.parentElement
  const atlas = chart.parentElement
  const project = (lon, lat) => {
    const m = Math.sqrt(3) / 2,
      a = Math.asin(m * Math.sin((lat * Math.PI) / 180))
    const b = a * a,
      c = b * b * b
    const x =
      (((lon * Math.PI) / 180) * Math.cos(a)) /
      (m * (1.340264 - 0.243318 * b + c * (0.007144 + 0.034164 * b)))
    return [
      450 + 156 * x,
      230 - 156 * a * (1.340264 - 0.081106 * b + c * (0.000893 + 0.003796 * b)),
    ]
  }
  if (!worldPaths) {
    worldPaths = [coastlines, lakes].map((rings) => {
      const path = new Path2D()
      for (const ring of rings) {
        ring.forEach(([lon, lat], i) => {
          const p = project(lon, lat)
          if (!i) path.moveTo(...p)
          else path.lineTo(...p)
        })
        path.closePath()
      }
      return path
    })
  }
  const places = locationsForEvents.map(([city, lon, lat, ids]) => {
    const dot = document.createElement("button")
    dot.className = "spot" + (ids.includes(era) ? " featured" : "")
    dot.ariaLabel = t(city)
    dot.title = t(city) + " · " + ids.map((i) => t(events[i][1])).join(", ")
    chart.append(dot)
    function tooltip() {
      const info = atlas.querySelector(".mapInfo")
      info.innerHTML =
        "<b>" +
        t(city) +
        "</b>" +
        ids
          .map((i) =>
            btn(
              "era" + i,
              events[i][0] + " · " + t(events[i][1]),
              i === era ? "selected" : "",
            ),
          )
          .join("")
    }
    dot.onfocus = tooltip
    dot.onclick = (e) => {
      // Pointer selection is handled once on release, including overlapping dots.
      if (e.detail) return
      tooltip()
      if (ids.length === 1) chooseEvent(ids[0])
    }
    if (ids.includes(era)) tooltip()
    return { dot, tooltip, p: project(lon, lat) }
  })
  let { zoom, x, y } = mapView
  let frame = 0
  function paint() {
    if (!map.isConnected) return
    zoom += (mapView.zoom - zoom) * (reduced.matches ? 1 : 0.32)
    x += (mapView.x - x) * (reduced.matches ? 1 : 0.32)
    y += (mapView.y - y) * (reduced.matches ? 1 : 0.32)
    ctx.resetTransform()
    ctx.clearRect(0, 0, map.width, map.height)
    ctx.scale(map.width / width, map.height / height)
    ctx.translate(x, y)
    ctx.scale(zoom, zoom)
    const gradient = ctx.createLinearGradient(0, 0, 0, 460)
    gradient.addColorStop(0, "#527a8e")
    gradient.addColorStop(0.58, "#265662")
    gradient.addColorStop(1, "#7898ab")
    ctx.fillStyle = gradient
    ctx.fill(worldPaths[0], "evenodd")
    ctx.strokeStyle = "#87dbd4a0"
    ctx.lineWidth = 0.6 / zoom
    ctx.stroke(worldPaths[0])
    ctx.fillStyle = "#061521"
    ctx.fill(worldPaths[1], "evenodd")
    ctx.strokeStyle = "#0a1e2c"
    ctx.lineWidth = 0.9 / zoom
    ctx.stroke(worldPaths[1])
    if (zoom >= 3) {
      ctx.font =
        "600 " +
        Math.min(27, 12000 / map.clientWidth) / zoom +
        "px Manrope, sans-serif"
      ctx.textAlign = "center"
      ctx.fillStyle = "#caf7fc"
      ctx.lineWidth = 3 / zoom
      for (const [name, lon, lat] of waterLabels) {
        if (zoom < 6 && lon === 36.8) continue
        const [u, v] = project(lon, lat)
        ctx.strokeText(t(name), u, v - 6 / zoom)
        ctx.fillText(t(name), u, v - 6 / zoom)
      }
    }
    for (const { dot, p } of places) {
      dot.style.left = ((p[0] * zoom + x) / width) * 100 + "%"
      dot.style.top = ((p[1] * zoom + y) / height) * 100 + "%"
    }
    if (
      Math.abs(x - mapView.x) +
        Math.abs(y - mapView.y) +
        Math.abs(zoom - mapView.zoom) >
      0.002
    )
      frame = requestAnimationFrame(paint)
  }
  function update(z, left, top) {
    mapView.zoom = z
    mapView.x = Math.min(0, Math.max(width * (1 - z), left))
    mapView.y = Math.min(0, Math.max(height * (1 - z), top))
    cancelAnimationFrame(frame)
    frame = requestAnimationFrame(paint)
  }
  function scale(factor, px = 450, py = 230) {
    const target = Math.min(15, Math.max(1, mapView.zoom * factor))
    const ratio = target / mapView.zoom
    update(target, px - (px - mapView.x) * ratio, py - (py - mapView.y) * ratio)
  }
  atlas.querySelector(".zoomIn").onclick = () => scale(1.6)
  atlas.querySelector(".zoomOut").onclick = () => scale(1 / 1.6)
  atlas.querySelector(".homeMap").onclick = () => update(1, 0, 0)
  function point(e) {
    const rect = map.getBoundingClientRect()
    return {
      x: (e.clientX - rect.left) * width / rect.width,
      y: (e.clientY - rect.top) * height / rect.height,
    }
  }
  chart.onwheel = (e) => {
    e.preventDefault()
    const { x, y } = point(e)
    scale(Math.exp(-e.deltaY * 0.0017), x, y)
  }
  // Resolve overlapping targets by distance to their real geographic positions.
  function nearby(pos) {
    const radius = 17 * width / map.clientWidth
    return places.map((place) => ({
      place,
      distance: Math.hypot(
        place.p[0] * zoom + x - pos.x,
        place.p[1] * zoom + y - pos.y,
      ),
    })).filter(({ distance }) => distance <= radius)
      .sort((a, b) => a.distance - b.distance)
  }
  const fingers = new Map()
  let tap = null, hovered = null
  chart.onpointerdown = (e) => {
    if (e.button !== 0 || fingers.size >= 2) return
    e.preventDefault()
    chart.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, point(e))
    tap = fingers.size === 1 ? e : null
    hovered = null
  }
  chart.onpointermove = (e) => {
    const next = point(e)
    const prev = fingers.get(e.pointerId)
    if (!prev) {
      if (fingers.size || e.pointerType !== "mouse") return
      const closest = nearby(next)[0]?.place
      if (closest && closest !== hovered) closest.tooltip()
      hovered = closest
      chart.style.cursor = closest ? "pointer" : "grab"
      return
    }
    if (tap && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) < 5) return
    tap = null
    fingers.set(e.pointerId, next)
    if (fingers.size === 2) {
      const other = fingers.get([...fingers.keys()].find(id => id !== e.pointerId))
      const gap = p => Math.max(1, Math.hypot(p.x - other.x, p.y - other.y))
      scale(gap(next) / gap(prev), other.x, other.y)
    } else {
      update(mapView.zoom, mapView.x + next.x - prev.x, mapView.y + next.y - prev.y)
    }
  }
  chart.onlostpointercapture = chart.onpointercancel = (e) => {
    if (fingers.delete(e.pointerId)) tap = null
  }
  chart.onpointerup = (e) => {
    if (!fingers.delete(e.pointerId) || !tap) return
    tap = null
    const hits = nearby(point(e))
    if (hits.length > 1 && e.pointerType !== "mouse") {
      const info = atlas.querySelector(".mapInfo")
      info.replaceChildren()
      for (const { place } of hits) {
        const button = document.createElement("button")
        button.textContent = place.dot.ariaLabel
        button.onclick = () => place.dot.click()
        info.append(button)
      }
    } else hits[0]?.place.dot.click()
  }
  paint()

  $("#compare input").oninput = (e) => {
    split = +e.target.value
    $("#compare").style.setProperty("--split", split + "%")
  }
}
function chooseEvent(i) {
  era = i
  decision = -1
  split = 50
  $("#history").outerHTML = archive()
  drawMap()
}

const streams = [
  ["Вкладчик|Depositor|储户", "Банк|Bank|银行", "Резервы|Reserves|储备"],
  ["Enron", "Гарантии|Guarantees|担保", "Долг|Debt|债务"],
  ["Ипотека|Mortgage|房贷", "Пакет|Bundle|组合", "Инвестор|Investor|投资者"],
  ["Satyam", "Заказчик|Customer|客户", "Аудитор|Auditor|审计"],
  ["Ведомство|Agency|部门", "Бюджет|Budget|预算", "Кредитор|Lender|债权人"],
  ["Склад|Warehouse|仓库", "Доставка|Shipment|物流", "Клиника|Clinic|医院"],
  ["Порт|Port|港口", "Перевозчик|Carrier|承运人", "Магазин|Shop|商店"],
  ["Клиент|Client|客户", "FTX", "Alameda"],
]
function flowDiagram() {
  const nodes = streams[era]
  const track = (verified) =>
    '<div class="track ' +
    (verified ? "verified" : "before") +
    '">' +
    nodes
      .map(
        (label, i) =>
          "<span>" +
          t(label) +
          "</span>" +
          (i < 2 ? "<i><b>" + (verified ? "✓" : "?") + "</b></i>" : ""),
      )
      .join("") +
    "</div>"
  return (
    '<div class="pathways" aria-hidden="true">' +
    track(false) +
    track(true) +
    '<div class="divider"></div></div>'
  )
}

function evidenceChart() {
  const charts = {
    0: [
      "Выпуск в США, индекс при 1929 = 100|US output index, 1929 = 100|美国产出指数，1929 年为 100",
      [
        ["1929", 100],
        ["1933", 70],
      ],
    ],
    4: [
      "Выданные кредиты, млрд евро|Loans disbursed, billion euros|发放贷款，十亿欧元",
      [
        ["EFSF", 141.8],
        ["ESM", 61.9],
      ],
    ],
    5: [
      "Оценка потребности за месяц, млн штук|Estimated monthly need, millions|预计每月需求，百万件",
      [
        ["Маски|Masks|口罩", 89],
        ["Перчатки|Gloves|手套", 76],
        ["Защитные очки|Goggles|护目镜", 1.6],
      ],
    ],
  }
  if (!charts[era]) return ""
  const [caption, rows] = charts[era]
  const peak = Math.max(...rows.map(([, v]) => v))
  return (
    '<div class="chart">' +
    t(caption) +
    rows
      .map(
        ([name, value]) =>
          "<div>" +
          t(name) +
          " · " +
          (era === 0 && value === 70 ? "≈ " : "") +
          value +
          '<span style="width:' +
          (value / peak) * 100 +
          '%"></span></div>',
      )
      .join("") +
    "</div>"
  )
}
