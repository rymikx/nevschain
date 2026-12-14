const lessons = [
  [
    "Хеш|Hash|哈希",
    "Отпечаток сообщения|A message fingerprint|消息的指纹",
    "У нескольких людей есть копии одного журнала. Как быстро заметить правку? Вычислите короткий отпечаток записи. SHA-256 всегда даёт 64 шестнадцатеричных знака. Измените одну букву. Шифрование можно обратить с ключом, а хеш служит для сравнения.|Several people keep copies of one log. How can they spot an edit? Compare fingerprints. SHA-256 always gives 64 hexadecimal characters. Change one letter. Encryption can be reversed with a key, while a hash is for comparison.|多人各有一本相同的日志。怎样快速发现修改？比较记录的指纹。SHA-256 总会生成 64 个十六进制字符。试着改一个字。加密内容可以用密钥解密，哈希则用于比对。",
  ],
  [
    "Цепочка|Chain|区块链",
    "Как связаны блоки|How blocks connect|区块如何连接",
    "Представьте журнал, где каждая страница хранит отпечаток предыдущей. Измените число в первой записи. Соседний блок помнит старый хеш, а вся история после разрыва требует проверки. Здесь проверяем только связи. Подмену последнего блока без внешней копии так не заметить.|Each page of a log holds the previous page’s fingerprint. Edit the first number. The next block remembers the old hash, so the history beyond that break needs review. Here we only check links. An edit to the last block needs an external reference to detect.|日志每页都保存前一页的指纹。修改第一条记录的数字。下一区块仍记着旧哈希，断点后的历史需要重新检查。这里仅检查链接，发现末块改动还需要外部副本。",
  ],
  [
    "Майнинг|Mining|挖矿",
    "Подберите число nonce|Find a nonce|寻找随机数",
    "Как в лотерее, приходится пробовать много вариантов. В нашей модели Proof of Work меняется число nonce, пока хеш не начнётся с нужного количества нулей. Один лишний ноль в среднем увеличивает работу в 16 раз. В Proof of Stake валидаторы участвуют за счёт залога.|Like a lottery, this takes repeated attempts. In this Proof of Work model, the nonce changes until the hash starts with enough zeros. Each extra zero takes 16 times more work on average. Proof of Stake validators put up a stake instead.|像抽奖一样，需要多次尝试。这个工作量证明模型不断改变随机数，直到哈希以足够多的零开头。每多一个零，平均工作量增加到原来的 16 倍。权益证明中的验证者通过质押参与。",
  ],
  [
    "Сеть|Network|网络",
    "Чья копия верна?|Which copy is valid?|哪份副本有效？",
    "Три узла ведут общий журнал. В этой модели две одинаковые копии дают большинство. Измените A или отключите C и запустите сверку. Без двух согласных узлов решение откладывается. В Bitcoin из допустимых цепочек выбирают ту, у которой больше накопленной работы.|Three nodes keep a log. In this model two matching copies form a majority. Edit A or disconnect C and compare. Without two matching nodes the decision waits. Bitcoin favors the valid chain with the most accumulated work.|三个节点各有日志。本模型要求两份相同的副本。修改 A 或断开 C 后同步。没有两份一致的副本就要等待。比特币在有效链中选择累计工作量最大的链。",
  ],
  [
    "Кошелёк|Wallet|钱包",
    "Кто подтвердил запись?|Who approved the entry?|谁确认了记录？",
    "Адрес похож на номер почтового ящика. Закрытым ключом владелец подписывает запись, открытым другие проверяют подпись. Подпишите перевод учебных баллов и измените сумму перед проверкой. Ключи существуют только в этой вкладке.|An address is like a mailbox number. A private key signs the entry and others verify it with a public key. Sign a transfer of practice points, then change the amount before checking. Keys live only in this tab.|地址像信箱号码。持有人用私钥签名，其他人用公钥验证。签署模拟积分转账，修改金额后再验证。密钥只存在于此标签页。",
  ],
]
const groups = [
  "Человек|People|个人",
  "Бизнес|Business|企业",
  "Государство|Government|政府",
]
const cases = [
  [
    [
      "Диплом|Diploma|文凭",
      "Вуз оставляет отпечаток диплома. Работодатель сверяет файл без долгой переписки. Нужен доверенный список вузов. Для одной школы хватит подписанного PDF.|A university posts a diploma fingerprint so employers can check a file quickly. They still need a trusted issuer list. A signed PDF is enough for one school.|大学登记文凭指纹，雇主可快速核对文件。仍需要可信的学校名单。单个学校使用签名 PDF 即可。",
    ],
    [
      "Помощь без повторов|Coordinating aid|协调援助",
      "Всемирная продовольственная программа ООН использует Building Blocks. Организации видят, какую помощь уже выдали. Это помогает избегать повторов, но требует ограничения доступа. При одном операторе хватило бы общей базы.|The UN World Food Programme uses Building Blocks. Agencies can check aid already delivered to avoid duplication. Access must be restricted. With one operator a shared database could suffice.|联合国世界粮食计划署使用 Building Blocks。机构可核对已发放的援助，减少重复。必须限制访问权限。单一机构可使用共享数据库。",
      "https://www.wfp.org/stories/5-innovations-transforming-how-wfp-delivers-food-assistance",
      "WFP · 2026",
    ],
    [
      "Перевод за границу|Sending money abroad|跨境转账",
      "Общий журнал может сократить сверку между банками. Для этого им нужны общие правила. Комиссии и обмен валют остаются. Внутри одного банка проще обновить его базу.|A common log could speed up reconciliation between banks if they agree on rules. Fees and currency conversion remain. One bank can update its own database.|银行采用共同规则后，共享账本可加快跨行对账。手续费和换汇仍然存在。银行内部用自己的数据库更简单。",
    ],
  ],
  [
    [
      "Путь товара|Tracing goods|商品溯源",
      "Ферма, перевозчик и магазин отмечают путь партии. По коду покупатель видит её историю. Нужны проверенные метки, ведь ложную запись тоже можно сохранить. Одной сети магазинов подойдёт складская база.|A farm, carrier and shop could log a batch for customers to trace. Labels need checking because false entries can persist. One retailer could use an inventory database.|农场、运输方和商店记录批次，消费者可以扫码追溯。标签需要核实，因为错误也会被保存。单个零售商可用库存数据库。",
    ],
    [
      "Поставка и оплата|Delivery and payment|交货与付款",
      "Смарт-контракт может отметить счёт оплаченным по подтверждению сторон. Ошибка в программе или датчике вызовет спор. Если все доверяют оператору, проще использовать его систему учёта.|A smart contract could mark an invoice paid on confirmation from both sides. Software or sensor errors can cause disputes. A trusted operator could run a simpler accounting service.|智能合约可在双方确认后标记发票已付款。代码或传感器错误会引发争议。若双方信任同一机构，普通记账系统更简单。",
    ],
  ],
  [
    [
      "Расчёты между странами|Cross-border settlement|跨境结算",
      "В 2022 году центробанки и Банк международных расчётов испытали mBridge для международных платежей. Общая платформа упростила обмен записями. Участникам нужно согласовать доступ. Альтернатива — сверка через посредника.|In 2022 central banks and the BIS piloted mBridge for international payments. One platform made records easier to share. Participants need access rules. An intermediary can also reconcile records.|2022 年，多家央行与国际清算银行试点 mBridge 跨境支付。共同平台方便交换记录。各方需要约定访问规则，也可通过中介对账。",
      "https://www.bis.org/publications/project-mbridge-connecting-economies-through-cbdc",
      "BIS · 2022",
    ],
    [
      "Аудит разрешений|Auditing permits|许可审计",
      "Ведомства могли бы сверять даты выдачи разрешений по отпечаткам документов. Для этого нужны общий формат и порядок исправления ошибок. Личные данные лучше хранить отдельно. При едином владельце достаточно подписанного журнала.|Agencies could compare issue dates using document fingerprints. This needs a shared format and a correction process. Personal data belongs off chain. A single authority can use a signed log.|部门可用文件指纹核对发证日期。需要统一格式和纠错流程。个人信息应保存在链下。单一部门可以使用签名日志。",
    ],
  ],
]
const quantum = [
  [
    "NEAR · ML-DSA",
    "Основная сеть поддерживает постквантовые подписи пользователей. Обновление других частей протокола идёт поэтапно.|Mainnet supports post-quantum user signatures. Other protocol components follow a phased roadmap.|主网支持用户的后量子签名。其他协议组件正在分阶段升级。",
    "https://near.org/blog/near-quantum-safe-roadmap",
  ],
  [
    "TON · 05.12.2026",
    "Анонсирована поддержка постквантовых ключей в кошельках и инструментах валидаторов. Полный переход сети пока не подтверждён.|Post-quantum key support was announced for wallets and validator tools. A network-wide transition is unconfirmed.|已宣布钱包和验证者工具将支持后量子密钥。尚未确认全网迁移。",
    "https://ton.app/journal/news/ton-wallets-to-add-post-quantum-keys?ruId=ton-wallets-to-add-post-quantum-keys",
  ],
  [
    "Algorand · Falcon",
    "В основной сети подписи Falcon защищают доказательства состояния. Доступны и аккаунты Falcon-1024.|Falcon signatures secure state proofs on mainnet. Falcon-1024 accounts are also available.|主网上的状态证明使用 Falcon 签名。也已提供 Falcon-1024 账户。",
    "https://algorand.co/post-quantum-track-record-algorand",
  ],
  [
    "Ethereum",
    "План перехода охватывает подписи пользователей и валидаторов. Сроки и конкретные решения могут меняться.|The transition plan covers user and validator signatures. Timing and designs can change.|迁移计划涵盖用户和验证者签名。时间和具体方案可能调整。",
    "https://pq.ethereum.org/plan/",
  ],
]
