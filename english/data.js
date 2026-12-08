// GoAbroad English · 出国常用美式口语场景语料库（24个高频场景 · 192句地道美式口语）
window.ABROAD_ENGLISH_DATA = {
  categories: [
    { id: "all", label: "全部场景", icon: "🌍" },
    { id: "airport", label: "出发与机场通关", icon: "✈️" },
    { id: "transport", label: "落地交通与自驾", icon: "🚗" },
    { id: "hotel", label: "酒店与住宿", icon: "🏨" },
    { id: "dining", label: "餐饮与购物退税", icon: "🍽️" },
    { id: "travel", label: "游玩、社交与应急", icon: "📸" }
  ],
  scenarios: [
    // ==================== 1. 值机托运与选座 ====================
    {
      id: "airport-checkin",
      category: "airport",
      icon: "🛫",
      title: "值机托运与选座",
      enTitle: "Airport Check-in & Baggage",
      desc: "自然松弛地办值机、要靠窗/连座、确认行李直挂终点与登机口信息。",
      color: "linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)",
      sentences: [
        {
          id: "ac-1",
          en: "Hey, I'm checking in for the Lisbon flight.",
          zh: "嗨，我来办去里斯本这班飞机的值机。",
          blank: "checking in for",
          tip: "美式口语很少说 I would like to check in，直接用 Hey, I'm checking in for... 轻松又自然。"
        },
        {
          id: "ac-2",
          en: "Any chance I could get a window seat?",
          zh: "有机会给我排个靠窗的位子吗？",
          blank: "Any chance I could get",
          tip: "Any chance I could... 是老美最爱用的礼貌请求句型，比 Could I have ... if available 地道得多！过道位换 an aisle seat。"
        },
        {
          id: "ac-3",
          en: "We're flying together — can you seat us next to each other?",
          zh: "我们是一起飞的，能帮我们排连座吗？",
          blank: "seat us next to each other",
          tip: "动词 seat sb. 直接表示“给某人排座位”，双人出行值机超自然。"
        },
        {
          id: "ac-4",
          en: "Is my bag checked all the way through?",
          zh: "我的托运行李会一路直挂到终点吗？",
          blank: "checked all the way through",
          tip: "转机必问地道表达！checked all the way through 一句话顶教科书一整段。"
        },
        {
          id: "ac-5",
          en: "Is this bag good as a carry-on, or do I need to check it?",
          zh: "这个包可以直接带上飞机，还是得托运？",
          blank: "good as a carry-on",
          tip: "口语里常用 good as... 表示“行不行/符不符合”，check it 就是“托运它”。"
        },
        {
          id: "ac-6",
          en: "Hey, could you slap a fragile tag on this one?",
          zh: "麻烦帮这个箱子贴张易碎签好吗？",
          blank: "a fragile tag",
          tip: "口语里贴标签常说 put / slap a fragile tag on it，轻松友好，箱子里带酒或陶瓷必用。"
        },
        {
          id: "ac-7",
          en: "What gate are we leaving from, and when does boarding start?",
          zh: "我们在哪个登机口走？几点开始登机？",
          blank: "leaving from",
          tip: "美式口语很少说 depart from，日常一律用 leaving from 或 going out of。"
        },
        {
          id: "ac-8",
          en: "Do I get both boarding passes now for my connection?",
          zh: "我转机那段的登机牌现在就能一起拿吗？",
          blank: "for my connection",
          tip: "老美常直接把 connecting flight 简称 connection，利落又地道。"
        }
      ]
    },

    // ==================== 2. 安检与海关入境 ====================
    {
      id: "immigration",
      category: "airport",
      icon: "🛂",
      title: "安检与海关入境",
      enTitle: "Security & Immigration",
      desc: "从容自然回答边检提问：旅行目的、待几天、住哪儿与安检沟通。",
      color: "linear-gradient(135deg, #6366f1 0%, #3b82f6 100%)",
      sentences: [
        {
          id: "im-1",
          en: "I'm just here on vacation for about a week.",
          zh: "我就过来度假玩一周左右。",
          blank: "here on vacation",
          tip: "回答 Purpose of your visit? 加一个 just 听起来特别松弛自然，完全不僵硬。"
        },
        {
          id: "im-2",
          en: "Here's my return ticket and hotel booking.",
          zh: "这是我的返程机票和酒店订单。",
          blank: "return ticket and hotel booking",
          tip: "Here's... + booking 比 reservation 更口语，提前备好截图直接递过去。"
        },
        {
          id: "im-3",
          en: "I'm staying at a hotel downtown.",
          zh: "我就住在市中心的一家酒店。",
          blank: "at a hotel downtown",
          tip: "美式口语说“市中心”最爱用 downtown，比 near the city center 顺口很多。"
        },
        {
          id: "im-4",
          en: "Do my laptop and liquids need to come out?",
          zh: "电脑和液体需要从包里拿出来吗？",
          blank: "need to come out",
          tip: "过 TSA / 欧洲新安检口直接这样问，简短利落，安检员秒懂。"
        },
        {
          id: "im-5",
          en: "I'm just connecting here — staying airside for my next flight.",
          zh: "我只是在这儿转机，不出关直接走中转区飞下一班。",
          blank: "staying airside",
          tip: "just connecting here + staying airside，伦敦/欧洲转机官一听就懂你的行程。"
        },
        {
          id: "im-6",
          en: "Nope, nothing to declare.",
          zh: "没有，没什么要申报的。",
          blank: "nothing to declare",
          tip: "海关问 Anything to declare? 轻松回一句 Nope, nothing to declare."
        },
        {
          id: "im-7",
          en: "We're hitting Lisbon and Porto, and renting a car for a few days.",
          zh: "我们打算逛逛里斯本和波尔图，中间租几天车自驾。",
          blank: "hitting Lisbon and Porto",
          tip: "hit a place 在美式旅游口语里超高频，表示“去逛/打卡某个地方”。"
        },
        {
          id: "im-8",
          en: "Sorry, I didn't catch that — mind saying it a bit slower?",
          zh: "不好意思我没太听清，能稍微慢点再说一遍吗？",
          blank: "didn't catch that",
          tip: "比 could you please repeat that 自然十倍！听不清边检提问千万别乱点头。"
        }
      ]
    },

    // ==================== 3. 飞机机舱服务 ====================
    {
      id: "inflight",
      category: "airport",
      icon: "💺",
      title: "飞机机舱服务",
      enTitle: "In-Flight Service",
      desc: "长途航班机舱日常：要毛毯、点餐要温水、放箱子与借过上洗手间。",
      color: "linear-gradient(135deg, #0ea5e9 0%, #14b8a6 100%)",
      sentences: [
        {
          id: "if-1",
          en: "Hey, can I grab a blanket and a pillow?",
          zh: "你好，能给我拿条毛毯和枕头吗？",
          blank: "grab a blanket",
          tip: "美式口语里 Can I grab... / Can I get... 是万物通用的礼貌要东西句型。"
        },
        {
          id: "if-2",
          en: "I'll do the chicken and rice, plus some warm water, please.",
          zh: "我要鸡肉饭，再来杯温水，谢谢。",
          blank: "I'll do the chicken",
          tip: "点餐说 I'll do the... 是超级地道的美式习惯（= 我就选这个）。"
        },
        {
          id: "if-3",
          en: "Mind giving me a hand putting this up in the overhead bin?",
          zh: "能搭把手帮我把这个放进上面行李架吗？",
          blank: "giving me a hand",
          tip: "give me a hand（搭把手）比 help me lift 更有温度、更像母语者。"
        },
        {
          id: "if-4",
          en: "Hey, sorry — I think you might be in my seat.",
          zh: "嗨，不好意思，你好像坐到我的位子了。",
          blank: "might be in my seat",
          tip: "先说 Hey, sorry 缓冲语气，再用 might be，轻松礼貌不尴尬。"
        },
        {
          id: "if-5",
          en: "Can I get a pair of headphones and an arrival card?",
          zh: "能给我一副耳机和一张入境卡吗？",
          blank: "an arrival card",
          tip: "美式口语多说 headphones / earbuds，入境卡常简说 arrival card。"
        },
        {
          id: "if-6",
          en: "Sorry, gotta squeeze past you real quick.",
          zh: "不好意思，借过一下去趟洗手间。",
          blank: "squeeze past you",
          tip: "gotta = got to，real quick（很快一下）一加上，地道美剧感拉满！"
        },
        {
          id: "if-7",
          en: "Hey, you cool if I lean my seat back a bit?",
          zh: "嗨，介意我把椅背稍微往后放一点吗？",
          blank: "lean my seat back",
          tip: "You cool if I...? / Mind if I...? 是老美超常用的随和征求同意方式。"
        },
        {
          id: "if-8",
          en: "Could I get some sparkling water, no ice?",
          zh: "能给我来杯气泡水吗，不要冰？",
          blank: "sparkling water, no ice",
          tip: "直接尾缀一句 no ice 干脆利落，完全不用啰嗦 without any ice。"
        }
      ]
    },

    // ==================== 4. 转机、行李延误与退税 ====================
    {
      id: "transfer-baggage",
      category: "airport",
      icon: "🧳",
      title: "转机、行李延误与退税",
      enTitle: "Transfer, Lost Baggage & Tax Refund",
      desc: "遇到突发状况不慌张：赶转机、误机改签、行李没到与退税盖章。",
      color: "linear-gradient(135deg, #f97316 0%, #ef4444 100%)",
      sentences: [
        {
          id: "tb-1",
          en: "I've got a super tight connection — which way to Terminal 2?",
          zh: "我转机特别赶，2 号航站楼往哪边走？",
          blank: "a super tight connection",
          tip: "I've got a super tight connection 一开口，机场工作人员立马帮你指捷径。"
        },
        {
          id: "tb-2",
          en: "My first flight got delayed, so I missed my connection.",
          zh: "我前一段延误了，结果没赶上转机。",
          blank: "got delayed",
          tip: "美式口语爱用 get + 过去分词（got delayed / got canceled）代替 was delayed。"
        },
        {
          id: "tb-3",
          en: "Can you get me on the next flight out?",
          zh: "能帮我改签到下一班最早走的飞机吗？",
          blank: "the next flight out",
          tip: "the next flight out（下一班飞出去的航班）是机场柜台高频地道词。"
        },
        {
          id: "tb-4",
          en: "Hey, my bag never showed up at baggage claim.",
          zh: "你好，我的箱子一直没在行李转盘出来。",
          blank: "never showed up",
          tip: "show up（出现）比 arrive on the carousel 口语自然一百倍！"
        },
        {
          id: "tb-5",
          en: "Once it gets here, can you drop it off at my hotel?",
          zh: "等行李到了之后，能直接帮我送到酒店吗？",
          blank: "drop it off at my hotel",
          tip: "drop it off（送过去放下）超万能，留好酒店地址、姓名和电话。"
        },
        {
          id: "tb-6",
          en: "Where do I go to get my tax refund stamped?",
          zh: "退税单盖章要去哪儿办啊？",
          blank: "get my tax refund stamped",
          tip: "get sth. stamped（找人盖章）直白又地道，记得托运行李前先盖章！"
        },
        {
          id: "tb-7",
          en: "Can you just put the refund back on my card?",
          zh: "退税直接退回我信用卡就行吗？",
          blank: "back on my card",
          tip: "put it back on my card 是老美说“原路退回银行卡”最自然的说法。"
        },
        {
          id: "tb-8",
          en: "Could I grab a delay letter for my travel insurance?",
          zh: "能给我开张延误证明吗，我走旅游险理赔要用？",
          blank: "a delay letter",
          tip: "口语里说 delay letter / delay note，柜员一听就知道你要理赔凭证。"
        }
      ]
    },

    // ==================== 5. 打车与网约车 ====================
    {
      id: "taxi-uber",
      category: "transport",
      icon: "🚕",
      title: "打车与网约车",
      enTitle: "Taxi & Ride-Hailing",
      desc: "跟 Uber / Bolt / 出租车司机轻松聊路线、后备箱、空调与下车点。",
      color: "linear-gradient(135deg, #f59e0b 0%, #f97316 100%)",
      sentences: [
        {
          id: "tx-1",
          en: "Hey! We're heading to this hotel right here.",
          zh: "嗨！我们要去地图上这个酒店。",
          blank: "We're heading to",
          tip: "上车寒暄一句 Hey! We're heading to... 同时递上手机地址，自然又友好。"
        },
        {
          id: "tx-2",
          en: "Roughly how long's the ride to the airport right now?",
          zh: "现在打车去机场大概得开多久啊？",
          blank: "how long's the ride",
          tip: "Roughly（大概）+ how long's the ride 听起来完全就是美国本土乘客。"
        },
        {
          id: "tx-3",
          en: "Do you take card, or is it cash only?",
          zh: "您这儿能刷卡吗，还是只收现金？",
          blank: "Do you take card",
          tip: "老美问能不能刷卡都说 Do you take card / credit cards? 而不是 accept。"
        },
        {
          id: "tx-4",
          en: "Hey, could you pop the trunk for our bags?",
          zh: "师傅，麻烦帮开下后备箱放箱子吧。",
          blank: "pop the trunk",
          tip: "pop the trunk 是纯正美式地道表达（= 按开关弹开后备箱），必背！"
        },
        {
          id: "tx-5",
          en: "You can just let us out right on that corner.",
          zh: "前面那个街角把我们放下来就行。",
          blank: "let us out",
          tip: "let us out / drop us off 都可以，老城单行道多时特别实用。"
        },
        {
          id: "tx-6",
          en: "Mind bumping the AC up a little?",
          zh: "介意把空调稍微开大一点吗？",
          blank: "bumping the AC up",
          tip: "美式口语一律把 air conditioning 简称 AC；bump it up / crank it up 表示调大。"
        },
        {
          id: "tx-7",
          en: "Could I grab a quick receipt for this?",
          zh: "能给我打张收据吗？",
          blank: "grab a quick receipt",
          tip: "receipt 里的 p 不发音，读 /rɪˈsiːt/。"
        },
        {
          id: "tx-8",
          en: "Keep the change — appreciate it!",
          zh: "零钱不用找了，多谢啦！",
          blank: "appreciate it",
          tip: "appreciate it! 是美国人挂在嘴边的万能致谢，比 Thank you so much 更松弛。"
        }
      ]
    },

    // ==================== 6. 地铁、公交与火车购票 ====================
    {
      id: "public-transit",
      category: "transport",
      icon: "🚆",
      title: "地铁、公交与火车购票",
      enTitle: "Metro, Bus & Train",
      desc: "买票、找站台、问换乘、拍卡进站和确认是否需要提前打票。",
      color: "linear-gradient(135deg, #10b981 0%, #0ea5e9 100%)",
      sentences: [
        {
          id: "pt-1",
          en: "Hey, can I get two round-trip tickets to Sintra?",
          zh: "你好，来两张去辛特拉的往返票。",
          blank: "two round-trip tickets",
          tip: "美式说 round-trip（往返）和 one-way（单程），清晰明了。"
        },
        {
          id: "pt-2",
          en: "What platform is the next train to Cascais on?",
          zh: "下一班去卡斯凯什的火车在几号站台啊？",
          blank: "What platform is",
          tip: "比 Which platform does ... leave from 短了一半，日常车站大家都这么问。"
        },
        {
          id: "pt-3",
          en: "Does this bus go straight downtown?",
          zh: "这趟公交车是直接开去市中心的吗？",
          blank: "go straight downtown",
          tip: "straight（直接/直达）+ downtown，上车前问司机一眼防坐反。"
        },
        {
          id: "pt-4",
          en: "Where do I switch to the Green Line?",
          zh: "我得在哪一站换乘绿线呀？",
          blank: "switch to the Green Line",
          tip: "口语里换乘常说 switch to 或 transfer to，switch 更轻快。"
        },
        {
          id: "pt-5",
          en: "Do I have to tap or validate this ticket before getting on?",
          zh: "上车前这张票需要先刷卡或者打孔激活吗？",
          blank: "validate this ticket",
          tip: "欧洲火车/电车防罚款必问！没打票被查到会被当逃票。"
        },
        {
          id: "pt-6",
          en: "Do you guys sell a 24-hour day pass?",
          zh: "你们这儿有卖 24 小时通票吗？",
          blank: "24-hour day pass",
          tip: "Do you guys...? 是美式口语的灵魂！对柜员/店员说非常亲切自然。"
        },
        {
          id: "pt-7",
          en: "How many stops is it to the main station?",
          zh: "到总站大概还有几站路啊？",
          blank: "How many stops is it",
          tip: "直接问 How many stops is it to...? 简单好记又地道。"
        },
        {
          id: "pt-8",
          en: "Can I just tap my card at the turnstile?",
          zh: "我直接在闸机口刷银行卡就能进吗？",
          blank: "tap my card",
          tip: "turnstile 指旋转地铁闸机；tap my card / Apple Pay 就是拍卡过闸。"
        }
      ]
    },

    // ==================== 7. 租车取还与保险 ====================
    {
      id: "car-rental",
      category: "transport",
      icon: "🔑",
      title: "租车取还与保险",
      enTitle: "Car Rental Pick-up & Return",
      desc: "出国自驾高频沟通：自动挡、全险零免赔、高速电子扣费与还车押金。",
      color: "linear-gradient(135deg, #2563eb 0%, #7c5dfa 100%)",
      sentences: [
        {
          id: "cr-1",
          en: "Hey, I've got a car booked under my name.",
          zh: "嗨，我用我名字订了辆车。",
          blank: "booked under my name",
          tip: "I've got a car booked... 比 I have a car rental reservation 更自然顺口。"
        },
        {
          id: "cr-2",
          en: "Just double-checking — it's an automatic, right?",
          zh: "我再确认一下，这车是自动挡对吧？",
          blank: "Just double-checking",
          tip: "Just double-checking... + right? 超级地道！老美直接叫自动挡 an automatic。"
        },
        {
          id: "cr-3",
          en: "Let's go with full coverage and zero deductible.",
          zh: "保险我们选全险、零免赔额那种吧。",
          blank: "full coverage and zero deductible",
          tip: "Let's go with...（就选这个方案吧）买服务、点套餐超常用！欧洲零免赔也叫 zero excess。"
        },
        {
          id: "cr-4",
          en: "Go ahead and add the toll pass for the highways too.",
          zh: "高速电子收费器也顺便帮我加上吧。",
          blank: "add the toll pass",
          tip: "Go ahead and... 表示“直接帮我办了吧”，爽快又礼貌（葡萄牙叫 Via Verde）。"
        },
        {
          id: "cr-5",
          en: "Does this take regular gas or diesel?",
          zh: "这车加普通汽油还是柴油啊？",
          blank: "regular gas or diesel",
          tip: "美式口语一律说 gas（欧洲标识常写 Petrol / Gasolina 95），千万别加错成柴油！"
        },
        {
          id: "cr-6",
          en: "Hey, there's already a ding right here — can you mark it down?",
          zh: "嗨，这儿原本就有个小磕碰，能帮我记在单子上吗？",
          blank: "mark it down",
          tip: "ding / scratch 指小凹痕/划痕，mark it down 比 note it on the form 口语得多。"
        },
        {
          id: "cr-7",
          en: "Where do I drop the car off when I bring it back full?",
          zh: "满油还车的时候，车停到哪块区域呀？",
          blank: "bring it back full",
          tip: "bring it back full 就是“满油还回来”，简洁地道。"
        },
        {
          id: "cr-8",
          en: "How long does it usually take for the deposit hold to drop off?",
          zh: "押金预授权一般多久能从卡里退掉啊？",
          blank: "hold to drop off",
          tip: "美式说信用卡预授权解除常用 drop off my card，母语感直接拉满！"
        }
      ]
    },

    // ==================== 8. 加油、停车与问路 ====================
    {
      id: "gas-parking",
      category: "transport",
      icon: "⛽",
      title: "加油、停车与问路",
      enTitle: "Gas Station, Parking & Directions",
      desc: "报油枪号结账、看懂停车规则、找停车楼以及自然向路人问路。",
      color: "linear-gradient(135deg, #0ea57a 0%, #34d399 100%)",
      sentences: [
        {
          id: "gp-1",
          en: "Hey, I'm paying for pump four.",
          zh: "你好，我结一下 4 号油枪的油钱。",
          blank: "paying for pump four",
          tip: "进加油站便利店直接报泵号 pump four 就行，干净利落不啰嗦。"
        },
        {
          id: "gp-2",
          en: "Can you fill it up with regular, please?",
          zh: "麻烦帮我加满普通汽油。",
          blank: "fill it up with regular",
          tip: "在人工加油站老美就说 fill it up with regular，不用完整背 regular unleaded gas。"
        },
        {
          id: "gp-3",
          en: "Hey, is street parking free after six around here?",
          zh: "嗨，这附近晚上六点以后路边免费停吗？",
          blank: "free after six",
          tip: "口语里 around here（这附近）+ after six（六点后）非常自然。"
        },
        {
          id: "gp-4",
          en: "Do I pay at the machine and leave the slip on the dash?",
          zh: "是在机器上交费，然后把小票放仪表台上吗？",
          blank: "on the dash",
          tip: "老美常把 dashboard 简称 dash，小票叫 slip / ticket。"
        },
        {
          id: "gp-5",
          en: "Any idea where the closest parking garage is?",
          zh: "知道最近的室内停车楼在哪儿吗？",
          blank: "Any idea where",
          tip: "Any idea where...? 是美国人问路最爱用的随性开场白！"
        },
        {
          id: "gp-6",
          en: "Is the overlook walkable from here?",
          zh: "那个观景台从这儿能走过去吗？",
          blank: "walkable from here",
          tip: "一个 walkable 顶掉 within walking distance，地道又好记！"
        },
        {
          id: "gp-7",
          en: "Head straight two blocks and take a left at the light.",
          zh: "直走两个路口，在红绿灯那儿左转就行。",
          blank: "take a left at the light",
          tip: "美式指路高频听写：head straight / take a left / at the light（红绿灯）。"
        },
        {
          id: "gp-8",
          en: "Hey, sorry — I'm kinda lost. Am I headed the right way?",
          zh: "嗨不好意思，我有点迷路了，我这方向走对了吗？",
          blank: "headed the right way",
          tip: "kinda = kind of，headed the right way 比 heading in the right direction 更口语！"
        }
      ]
    },

    // ==================== 9. 自驾应急与路况求助 ====================
    {
      id: "road-emergency",
      category: "transport",
      icon: "🚨",
      title: "自驾应急与路况求助",
      enTitle: "Roadside Assistance & Driving Help",
      desc: "胎压报警、爆胎求助、小擦碰处理、确认限行区与拖车定位。",
      color: "linear-gradient(135deg, #ef4444 0%, #f97316 100%)",
      sentences: [
        {
          id: "re-1",
          en: "Hi, I'm driving one of your rentals and I need roadside help.",
          zh: "你好，我开着你们的租车，现在需要道路救援。",
          blank: "one of your rentals",
          tip: "one of your rentals（你们的一辆租车）比 renting a car from you 更利落自然。"
        },
        {
          id: "re-2",
          en: "My tire pressure light just popped on.",
          zh: "胎压报警灯刚突然亮了。",
          blank: "just popped on",
          tip: "仪表盘灯突然亮起，老美常说 popped on / came on。"
        },
        {
          id: "re-3",
          en: "We got a flat, and we're pulled over safely on the shoulder.",
          zh: "我们爆胎了，不过已经安全靠边停在路肩上了。",
          blank: "pulled over safely",
          tip: "got a flat（爆胎）+ pulled over（靠边停车），地道美式自驾必备词！"
        },
        {
          id: "re-4",
          en: "Someone clipped our parked car — do we need a police report?",
          zh: "有人把我们停着的车蹭到了，走保险得要报警单吗？",
          blank: "clipped our parked car",
          tip: "clip / scrape 在美式口语里常指“蹭到/刮到车”。"
        },
        {
          id: "re-5",
          en: "Can tourists drive down here, or is it locals only?",
          zh: "这条路游客车能开进去吗，还是只让本地居民走？",
          blank: "locals only",
          tip: "问欧洲 ZTL 限行区简单直接一句 locals only? 对方秒懂。"
        },
        {
          id: "re-6",
          en: "How do I pay this highway toll online?",
          zh: "这个电子高速路费在网上怎么交啊？",
          blank: "highway toll online",
          tip: "简洁实用，误入无收费亭的电子高速后问租车行或邮局。"
        },
        {
          id: "re-7",
          en: "Can you send a tow truck out to my GPS pin?",
          zh: "能派辆拖车来我这个 GPS 定位点吗？",
          blank: "to my GPS pin",
          tip: "老美常把地图定位点叫 GPS pin / dropped pin。"
        },
        {
          id: "re-8",
          en: "Everyone's fine — it's just a tiny fender bender.",
          zh: "人都没事，就是一点点小剐蹭。",
          blank: "a tiny fender bender",
          tip: "fender bender 是纯正美式词，专指轻微追尾或保险杠小刮擦。"
        }
      ]
    },

    // ==================== 10. 酒店入住与退房 ====================
    {
      id: "hotel-checkin",
      category: "hotel",
      icon: "🏨",
      title: "酒店入住与退房",
      enTitle: "Hotel Check-in & Check-out",
      desc: "自然松弛地办入住、早到寄包、问早餐停车、申请延迟退房与核账单。",
      color: "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
      sentences: [
        {
          id: "hc-1",
          en: "Hey, we're checking in — reservation's under this name.",
          zh: "嗨，我们来办入住，预订在这个名字下。",
          blank: "we're checking in",
          tip: "进酒店前台边微笑边说这句，顺手递护照，自然得像常客。"
        },
        {
          id: "hc-2",
          en: "We're a little early. Mind holding our bags till check-in?",
          zh: "我们来得早了点，入住前能先帮我们存下行李吗？",
          blank: "holding our bags",
          tip: "hold our bags / hang onto our bags 比 store our luggage 口语得多！till = until。"
        },
        {
          id: "hc-3",
          en: "Does our room come with breakfast? What time does it run?",
          zh: "我们这间含早吗？早餐是几点到几点呀？",
          blank: "come with breakfast",
          tip: "come with...（附带/包含）和 What time does it run?（几点到几点供应）超级地道！"
        },
        {
          id: "hc-4",
          en: "Do you guys have parking here, and what's the nightly rate?",
          zh: "你们酒店有停车场吗？一晚多少钱啊？",
          blank: "the nightly rate",
          tip: "nightly rate（每晚费用）简洁专业又不生硬。"
        },
        {
          id: "hc-5",
          en: "Any chance we could get a late check-out, maybe around one?",
          zh: "有机会延迟退房吗，大概下午一点左右？",
          blank: "a late check-out",
          tip: "Any chance we could... + maybe around one? 听起来毫无压迫感，前台更愿意免费给！"
        },
        {
          id: "hc-6",
          en: "Could we grab two room keys?",
          zh: "能给我们两张房卡吗？",
          blank: "two room keys",
          tip: "美式前台直接说 room keys 或 key cards 都行。"
        },
        {
          id: "hc-7",
          en: "We're checking out — mind if I take a quick look at the bill?",
          zh: "我们退房啦，我能先扫一眼账单吗？",
          blank: "take a quick look",
          tip: "take a quick look 比 review the final bill 友好松弛多了，也不像在挑刺。"
        },
        {
          id: "hc-8",
          en: "Could you call us a cab to the airport for 12:30?",
          zh: "能帮我们约辆十二点半去机场的出租车吗？",
          blank: "call us a cab",
          tip: "美国人叫出租车超爱说 cab（grab a cab / call us a cab）。"
        }
      ]
    },

    // ==================== 11. 客房需求与问题反馈 ====================
    {
      id: "hotel-room",
      category: "hotel",
      icon: "🛎️",
      title: "客房需求与问题反馈",
      enTitle: "Room Requests & Issues",
      desc: "要高楼层安静房、问 Wi-Fi、借转换头、反馈空调故障与换房。",
      color: "linear-gradient(135deg, #ec4899 0%, #8b5cf6 100%)",
      sentences: [
        {
          id: "hr-1",
          en: "If you've got one, we'd love a quiet room higher up.",
          zh: "如果还有的话，我们想要一间高一点的安静房间。",
          blank: "quiet room higher up",
          tip: "higher up（楼层高一点）+ we'd love... 礼貌又有亲和力。"
        },
        {
          id: "hr-2",
          en: "What's the Wi-Fi password here?",
          zh: "请问这儿的 Wi-Fi 密码是多少？",
          blank: "the Wi-Fi password",
          tip: "日常真不用说 Could you tell me the network name and password，直接问这句最自然！"
        },
        {
          id: "hr-3",
          en: "Hey, do you guys have an adapter I could borrow?",
          zh: "嗨，你们这儿有转换插头可以借一下吗？",
          blank: "an adapter I could borrow",
          tip: "前台通常都有一堆客人落下的万能转换头，大胆问！"
        },
        {
          id: "hr-4",
          en: "Hey, the AC in our room isn't really cooling down.",
          zh: "你好，我们房间的空调好像不太制冷。",
          blank: "isn't really cooling down",
          tip: "用 isn't really... 描述故障，委婉自然又直指问题核心。"
        },
        {
          id: "hr-5",
          en: "Could you send up a couple extra towels and some water?",
          zh: "能往房间送两条毛巾和几瓶水上来吗？",
          blank: "send up a couple extra towels",
          tip: "send up（送上楼）+ a couple extra... 是酒店客房电话高频美式表达。"
        },
        {
          id: "hr-6",
          en: "Ugh, I locked myself out of my room — can I get a new key?",
          zh: "哎呀我把自己锁门外了，能帮我重刷张房卡吗？",
          blank: "locked myself out",
          tip: "加一句小感叹自嘲一下，化解尴尬瞬间拉近距离。"
        },
        {
          id: "hr-7",
          en: "Do you happen to have an electric kettle we can use?",
          zh: "你们这儿有电热水壶可以借我们用一下吗？",
          blank: "an electric kettle",
          tip: "Do you happen to have...?（您手头刚好有……吗）超地道客气！"
        },
        {
          id: "hr-8",
          en: "This room's pretty loud — any chance we could switch?",
          zh: "这间房有点太吵了，有办法帮我们换一间吗？",
          blank: "any chance we could switch",
          tip: "pretty loud（挺吵的）+ any chance we could switch，态度温和又坚定。"
        }
      ]
    },

    // ==================== 12. 民宿沟通与设施询问 ====================
    {
      id: "airbnb-stay",
      category: "hotel",
      icon: "🏡",
      title: "民宿沟通与设施询问",
      enTitle: "Airbnb & Apartment Stay",
      desc: "给房东发消息拿密码、报到达时间、问洗衣机暖气与退房注意事项。",
      color: "linear-gradient(135deg, #14b8a6 0%, #0ea57a 100%)",
      sentences: [
        {
          id: "ab-1",
          en: "Hey! Mind sending over the check-in info before we get there?",
          zh: "嗨！我们到之前能把入住信息发一下吗？",
          blank: "sending over the check-in info",
          tip: "发 Airbnb 消息不用像写公函，send over the check-in info 轻松自然。"
        },
        {
          id: "ab-2",
          en: "Where's the lockbox, and what's the door code?",
          zh: "密码盒在哪儿呀？开门密码是多少？",
          blank: "what's the door code",
          tip: "door code / entry code 短小精准，一秒看懂。"
        },
        {
          id: "ab-3",
          en: "Just a heads-up, we're about 20 minutes out!",
          zh: "提前说一声，我们大概还有 20 分钟就到啦！",
          blank: "about 20 minutes out",
          tip: "Just a heads-up（提前打个招呼）+ 20 minutes out（还有20分钟到），美剧 100% 还原！"
        },
        {
          id: "ab-4",
          en: "Quick question — how do you work the washer and dryer?",
          zh: "顺便问一下，这个洗衣机和烘干机怎么操作呀？",
          blank: "work the washer and dryer",
          tip: "美式口语说洗衣机叫 washer，操作电器用 work / run the washer。"
        },
        {
          id: "ab-5",
          en: "How do we kick the heat on in the bedroom?",
          zh: "卧室的暖气怎么打开呀？",
          blank: "kick the heat on",
          tip: "turn the heat on / kick the heat on 都很地道，冬天住民宿必备。"
        },
        {
          id: "ab-6",
          en: "Where should we toss the trash and recycling?",
          zh: "垃圾和可回收物应该扔哪儿呢？",
          blank: "toss the trash",
          tip: "toss（随手扔）比 throw away 更轻快口语。"
        },
        {
          id: "ab-7",
          en: "Anything we need to do before we head out?",
          zh: "我们退房走之前有什么需要顺手弄一下的吗？",
          blank: "before we head out",
          tip: "head out（出门/离开）是美国人每天都要说十遍的词！"
        },
        {
          id: "ab-8",
          en: "Thanks so much for having us! Loved the place.",
          zh: "太谢谢你的招待啦！超喜欢你这房子。",
          blank: "Thanks so much for having us",
          tip: "Thanks for having us! 是美国人做客/住民宿结束时最地道的道谢。"
        }
      ]
    },

    // ==================== 13. 餐厅订位与等位 ====================
    {
      id: "restaurant-booking",
      category: "dining",
      icon: "🥂",
      title: "餐厅订位与等位",
      enTitle: "Restaurant Reservations & Seating",
      desc: "进门自然报人数、没预约碰运气、问等位、选露台位与迟到留桌。",
      color: "linear-gradient(135deg, #ff5e6c 0%, #ff8f4c 100%)",
      sentences: [
        {
          id: "rb-1",
          en: "Hey, we've got a reservation for two at 7:30.",
          zh: "嗨，我们订了七点半的两位。",
          blank: "a reservation for two",
          tip: "进门直接说 we've got a reservation for two under [你的姓]，地道干脆。"
        },
        {
          id: "rb-2",
          en: "Hi, any chance you have a table for two right now?",
          zh: "你好，现在有两人的空位吗？",
          blank: "a table for two",
          tip: "没预约直接 walk-in 进门，不用专门解释 without a reservation，这样问服务员秒懂。"
        },
        {
          id: "rb-3",
          en: "How long's the wait looking right now?",
          zh: "现在大概要等多久啊？",
          blank: "How long's the wait",
          tip: "How long's the wait (looking)? 美国热门餐厅门口超高频！"
        },
        {
          id: "rb-4",
          en: "Could we grab a spot by the window or out on the patio?",
          zh: "我们能坐窗边或者外面露台那儿吗？",
          blank: "out on the patio",
          tip: "美式口语说餐厅户外露台最爱用 patio（欧洲也常说 terrace）。"
        },
        {
          id: "rb-5",
          en: "Mind throwing our name on the waitlist?",
          zh: "能帮我们把名字排进等位名单吗？",
          blank: "on the waitlist",
          tip: "throw / put our name on the waitlist 轻松自然，不死板。"
        },
        {
          id: "rb-6",
          en: "Hey, we're running like ten minutes late — can you hold our table?",
          zh: "嗨，我们大概得晚十分钟，能帮我们留一下位子吗？",
          blank: "running like ten minutes late",
          tip: "口语里的 like 表示“大概/差不多”，加进去立马有美剧内味儿。"
        },
        {
          id: "rb-7",
          en: "Hey, is the kitchen still open?",
          zh: "你好，厨房现在还能点菜吗？",
          blank: "kitchen still open",
          tip: "晚上到得晚，进门直接问一句，省得白坐下。"
        },
        {
          id: "rb-8",
          en: "Do you guys happen to have an English menu?",
          zh: "你们这儿有英文菜单吗？",
          blank: "an English menu",
          tip: "Do you guys happen to have... 既随和又客气，非英语国家点餐必备。"
        }
      ]
    },

    // ==================== 14. 点餐、忌口与推荐 ====================
    {
      id: "ordering-food",
      category: "dining",
      icon: "🍽️",
      title: "点餐、忌口与推荐",
      enTitle: "Ordering Food & Dietary Needs",
      desc: "让服务员推荐必点菜、分食、表达过敏忌口、牛排熟度与剩菜打包。",
      color: "linear-gradient(135deg, #f97316 0%, #ffb82e 100%)",
      sentences: [
        {
          id: "of-1",
          en: "What's really good here? Any favorites you'd recommend?",
          zh: "这儿啥最好吃啊？你个人有啥推荐吗？",
          blank: "What's really good here",
          tip: "比起官方问 signature dishes，老美更爱问 What's good here? 服务员往往会说真话！"
        },
        {
          id: "of-2",
          en: "Can we have a couple more minutes? Still deciding!",
          zh: "能再给我们两分钟吗？还在纠结吃啥呢！",
          blank: "a couple more minutes",
          tip: "Still deciding! 轻松俏皮，服务员听了会笑着说 Take your time!"
        },
        {
          id: "of-3",
          en: "We're gonna split the seafood rice and the grilled octopus.",
          zh: "我们打算分着吃海鲜饭和烤章鱼。",
          blank: "gonna split",
          tip: "美式口语说“两个人分一道菜”超爱用 split（= share），记得顺便要分餐盘。"
        },
        {
          id: "of-4",
          en: "Heads-up, I'm allergic to peanuts — any nuts in this?",
          zh: "提前说一下我对花生过敏，这道菜里有坚果吗？",
          blank: "allergic to peanuts",
          tip: "过敏词替换：shellfish（贝类）、dairy（奶制品）、gluten（麸质）。"
        },
        {
          id: "of-5",
          en: "Could you go light on the salt and put the sauce on the side?",
          zh: "能稍微少放点盐，然后酱汁单独装吗？",
          blank: "go light on the salt",
          tip: "go light on...（少放点……）+ on the side（酱料单装），美式点餐王炸搭配！"
        },
        {
          id: "of-6",
          en: "I'll take my steak medium rare, please.",
          zh: "牛排我要三分熟，谢谢。",
          blank: "medium rare",
          tip: "点牛排用 I'll take it medium rare 或 Just medium rare, please."
        },
        {
          id: "of-7",
          en: "Is that big enough for the two of us to share?",
          zh: "那一份够我们俩分着吃吗？",
          blank: "the two of us",
          tip: "the two of us 比 two people 更亲切自然。"
        },
        {
          id: "of-8",
          en: "Could we grab a to-go box for the rest of this?",
          zh: "能给我们个打包盒把剩下的带走吗？",
          blank: "a to-go box",
          tip: "美国餐厅打包统一叫 to-go box（直接说 Can I get a box? 也完全 OK）。"
        }
      ]
    },

    // ==================== 15. 买单、小费与反馈 ====================
    {
      id: "paying-bill",
      category: "dining",
      icon: "💳",
      title: "买单、小费与反馈",
      enTitle: "Paying the Bill & Tipping",
      desc: "自然喊买单、问服务费、AA刷两张卡、当地货币结算与走前夸一句。",
      color: "linear-gradient(135deg, #0ea5e9 0%, #6366f1 100%)",
      sentences: [
        {
          id: "pb-1",
          en: "Whenever you get a sec, could we grab the check?",
          zh: "不着急，你有空的时候帮我们买下单哈。",
          blank: "grab the check",
          tip: "Whenever you get a sec（你得空时）+ grab the check，礼貌松弛天花板！"
        },
        {
          id: "pb-2",
          en: "Quick question — is tip already included on here?",
          zh: "顺便问下，这上面已经含小费/服务费了吗？",
          blank: "tip already included",
          tip: "美式口语直说 tip / service charge，欧洲很多店已含服务费，问清防重给。"
        },
        {
          id: "pb-3",
          en: "Can we split this down the middle on two cards?",
          zh: "我们能用两张卡一人一半平分吗？",
          blank: "split this down the middle",
          tip: "split it down the middle（对半平分）是超级地道的美式习语！"
        },
        {
          id: "pb-4",
          en: "Hey, sorry — I think this got added by mistake. We didn't order it.",
          zh: "嗨不好意思，这道菜好像多算进去了，我们没点这个。",
          blank: "added by mistake",
          tip: "核对账单语气轻松不咄咄逼人，服务员会非常爽快帮你划掉。"
        },
        {
          id: "pb-5",
          en: "Do you guys take Apple Pay?",
          zh: "你们这儿支持 Apple Pay 吗？",
          blank: "take Apple Pay",
          tip: "简单 5 个词搞定，不用背 contactless card 那么长。"
        },
        {
          id: "pb-6",
          en: "Can you run it in euros, please?",
          zh: "麻烦按当地货币（欧元）给我刷，谢谢。",
          blank: "run it in euros",
          tip: "刷卡动作老美叫 run my card；按当地币种刷避免 DCC 坑汇率（去英国换 pounds，美国换 dollars）。"
        },
        {
          id: "pb-7",
          en: "Everything was seriously so good! Thanks for taking care of us.",
          zh: "每道菜都巨好吃！谢谢你照顾我们这桌。",
          blank: "Thanks for taking care of us",
          tip: "seriously so good + taking care of us 是美国人吃完饭夸服务员的最高级赞美！"
        },
        {
          id: "pb-8",
          en: "Hey, where's your restroom?",
          zh: "嗨，请问洗手间在哪边？",
          blank: "where's your restroom",
          tip: "日常进店/餐厅直接问 Where's the restroom / bathroom? 简洁自然。"
        }
      ]
    },

    // ==================== 16. 咖啡馆与甜品店 ====================
    {
      id: "cafe-bakery",
      category: "dining",
      icon: "☕",
      title: "咖啡馆与甜品店",
      enTitle: "Cafe & Bakery",
      desc: "美式咖啡馆日常点单：冰燕麦拿铁、少冰半糖、外带加热与找插座。",
      color: "linear-gradient(135deg, #d97706 0%, #f59e0b 100%)",
      sentences: [
        {
          id: "cb-1",
          en: "Hey, can I get an iced oat latte and two egg tarts?",
          zh: "嗨，来一杯冰燕麦拿铁和两个蛋挞。",
          blank: "an iced oat latte",
          tip: "美式咖啡店直接简称 oat latte（不用总说 oat milk latte），自然地道！"
        },
        {
          id: "cb-2",
          en: "For here — actually, make the coffee to go.",
          zh: "在这儿吃——噢不，咖啡帮我打包带走吧。",
          blank: "make the coffee to go",
          tip: "For here or to go? 是美国咖啡馆必问句，临时改主意用 actually 衔接超自然。"
        },
        {
          id: "cb-3",
          en: "Could you do light ice and half sweet on that?",
          zh: "那杯能帮我做少冰、半糖吗？",
          blank: "light ice and half sweet",
          tip: "美国点饮品说“少冰”习惯叫 light ice，不是 less ice！记下这个加分细节！"
        },
        {
          id: "cb-4",
          en: "Can you make that decaf? Or do you have herbal tea?",
          zh: "那杯能做低因的吗？或者你们有花草茶吗？",
          blank: "make that decaf",
          tip: "下午怕失眠直接加一句 make it decaf，星巴克和精品店通用。"
        },
        {
          id: "cb-5",
          en: "Mind warming this up for me?",
          zh: "能帮我把这个稍微加热一下吗？",
          blank: "warming this up",
          tip: "指着柜台里的可颂或甜点说 Mind warming this up? 简单又地道。"
        },
        {
          id: "cb-6",
          en: "Are the egg tarts still warm out of the oven?",
          zh: "蛋挞还是刚出炉热乎的吗？",
          blank: "warm out of the oven",
          tip: "warm / fresh out of the oven（刚出炉热腾腾的），吃葡式蛋挞必问！"
        },
        {
          id: "cb-7",
          en: "Can I get a little cinnamon on top?",
          zh: "能在上面撒点肉桂粉吗？",
          blank: "cinnamon on top",
          tip: "配葡式蛋挞或拿铁的灵魂操作，加糖粉是 powdered sugar。"
        },
        {
          id: "cb-8",
          en: "Do you guys have any outlets around here?",
          zh: "你们店里这附近有充电插座吗？",
          blank: "any outlets around here",
          tip: "口语里电源插座简称 outlets，逛累了找咖啡馆续命神器。"
        }
      ]
    },

    // ==================== 17. 购物试穿与退税 ====================
    {
      id: "shopping-taxfree",
      category: "dining",
      icon: "🛍️",
      title: "购物试穿与退税",
      enTitle: "Shopping & Tax-Free",
      desc: "随性逛街：谢绝推销、找尺码颜色、进试衣间、问折扣与办退税单。",
      color: "linear-gradient(135deg, #ff4f7b 0%, #f43f5e 100%)",
      sentences: [
        {
          id: "sh-1",
          en: "Just looking around for now, thanks!",
          zh: "我先随便逛逛，谢谢哈！",
          blank: "Just looking around",
          tip: "进店导购问 Finding everything okay? 笑着回这句，社恐完美隐身。"
        },
        {
          id: "sh-2",
          en: "Do you have this in a medium, or maybe a size down?",
          zh: "这件有 M 码，或者再小一号的吗？",
          blank: "a size down",
          tip: "小一号叫 a size down，大一号叫 a size up，老美买衣服天天说！"
        },
        {
          id: "sh-3",
          en: "Where are your fitting rooms? Gonna try this on.",
          zh: "试衣间在哪边呀？我想试一下这件。",
          blank: "try this on",
          tip: "省略主语 I'm，直接 Gonna try this on，听起来特别放松自然。"
        },
        {
          id: "sh-4",
          en: "Does this come in any other colors?",
          zh: "这款还有别的颜色吗？",
          blank: "come in any other colors",
          tip: "come in... 是英语里说“有某某颜色/尺码”的最地道动词搭配。"
        },
        {
          id: "sh-5",
          en: "Do you guys do tax-free for tourists? I've got my passport.",
          zh: "你们店给游客办退税吗？我带着护照呢。",
          blank: "do tax-free",
          tip: "口语里直接说 do tax-free，比 offer tax-free shopping 顺口太多。"
        },
        {
          id: "sh-6",
          en: "Is this on sale, or full price?",
          zh: "这件现在打折吗，还是原价呀？",
          blank: "on sale, or full price",
          tip: "简短直接，折扣季逛街随口就能问出来。"
        },
        {
          id: "sh-7",
          en: "Mind wrapping this extra well? It's going in my suitcase.",
          zh: "能帮我包严实点吗？这要塞托运行李箱带回国的。",
          blank: "wrapping this extra well",
          tip: "extra well（特别结实/严实），买陶瓷、伴手礼、酒瓶必说！"
        },
        {
          id: "sh-8",
          en: "What's your return policy like?",
          zh: "你们家退换货一般是怎么算的呀？",
          blank: "return policy like",
          tip: "结尾加一个 like，瞬间从客服手册变成日常聊天语气。"
        }
      ]
    },

    // ==================== 18. 景点购票与博物馆参观 ====================
    {
      id: "sightseeing-tickets",
      category: "travel",
      icon: "🏛️",
      title: "景点购票与博物馆参观",
      enTitle: "Sightseeing & Museums",
      desc: "扫线上预约码、买接驳车、借中文导览、存双肩包与确认闭馆时间。",
      color: "linear-gradient(135deg, #0284c7 0%, #2563eb 100%)",
      sentences: [
        {
          id: "st-1",
          en: "Hey, we already grabbed tickets online — here's the QR code.",
          zh: "嗨，我们在网上买好票了，这是二维码。",
          blank: "grabbed tickets online",
          tip: "grabbed tickets 比 bought timed-entry tickets 自然轻松，检票口直接递码。"
        },
        {
          id: "st-2",
          en: "Two adults, please. Does that include the shuttle up the hill?",
          zh: "两张成人票。包含上山的接驳车吗？",
          blank: "the shuttle up the hill",
          tip: "售票处直接说 Two adults, please 就像本地游客一样熟练！"
        },
        {
          id: "st-3",
          en: "Do you guys have an audio guide in Mandarin?",
          zh: "你们这儿有中文普通话语音导览吗？",
          blank: "an audio guide",
          tip: "直接说 in Mandarin 或 in Chinese 都很清楚。"
        },
        {
          id: "st-4",
          en: "Are we good to take photos inside as long as flash is off?",
          zh: "只要不开闪光灯，里面可以拍照对吧？",
          blank: "as long as flash is off",
          tip: "Are we good to...?（我们可以……吗）是美式超高频礼貌确认句型！"
        },
        {
          id: "st-5",
          en: "Got any lockers where we can stash our backpacks?",
          zh: "有寄存柜能让我们先存下双肩包吗？",
          blank: "stash our backpacks",
          tip: "stash（顺手存好/放起来）超级地道，比 leave 更有生活感。"
        },
        {
          id: "st-6",
          en: "When's last entry today?",
          zh: "今天最晚几点停止入场呀？",
          blank: "last entry",
          tip: "口语说 last entry 比 the last admission 轻快很多，冬季游玩必问。"
        },
        {
          id: "st-7",
          en: "Which way to the best viewpoint around here?",
          zh: "这附近视野最棒的观景台往哪边走呀？",
          blank: "the best viewpoint",
          tip: "Which way to...? 省掉多余客套，在景区问工作人员或路人超顺口。"
        },
        {
          id: "st-8",
          en: "Can we step out for lunch and come back in on the same ticket?",
          zh: "我们能先出去吃个午饭，再用同一张票重新进来吗？",
          blank: "on the same ticket",
          tip: "step out for lunch（出去吃口饭）+ come back in，比 re-enter 生动多了！"
        }
      ]
    },

    // ==================== 19. 请路人帮忙拍照 ====================
    {
      id: "taking-photos",
      category: "travel",
      icon: "📸",
      title: "请路人帮忙拍照",
      enTitle: "Asking Strangers for Photos",
      desc: "双人出国超高频！自然请路人拍合照、沟通构图横竖屏、夸成片与互拍。",
      color: "linear-gradient(135deg, #ff5e6c 0%, #ec4899 100%)",
      sentences: [
        {
          id: "tp-1",
          en: "Hey, so sorry to bug you — mind snapping a quick pic of us?",
          zh: "嗨真不好意思打扰下，介意帮我们快速拍张合照吗？",
          blank: "snapping a quick pic",
          tip: "sorry to bug you + snap a quick pic，美式街头请路人拍照成功率 100%！"
        },
        {
          id: "tp-2",
          en: "Think you could get the bridge and sunset in the back?",
          zh: "能麻烦把后面的大桥和日落也带进画面里吗？",
          blank: "get the bridge and sunset",
          tip: "Think you could...? 语气特别随和友好，老外听了会超认真帮你构图！"
        },
        {
          id: "tp-3",
          en: "Could you grab one vertical and one horizontal?",
          zh: "麻烦帮我们竖着拍一张、横着也拍一张好吗？",
          blank: "one vertical and one horizontal",
          tip: "竖拍发小红书/朋友圈，横拍留作桌面壁纸，一次搞定。"
        },
        {
          id: "tp-4",
          en: "Just hit this button, and feel free to spam a bunch of shots!",
          zh: "就按这个按钮，随便狂按多连拍几张没事的！",
          blank: "a bunch of shots",
          tip: "feel free to take/spam a bunch of shots，直接让对方放开连拍选最好看的！"
        },
        {
          id: "tp-5",
          en: "Mind stepping back a tiny bit so we're full-body in the frame?",
          zh: "能稍微往后退一小步，把我们全身都框进去吗？",
          blank: "stepping back a tiny bit",
          tip: "a tiny bit（一点点）+ full-body in the frame，拍穿搭全身照神器！"
        },
        {
          id: "tp-6",
          en: "Oh, these turned out awesome! Thanks a ton!",
          zh: "哇，拍得也太好看了吧！太感谢你啦！",
          blank: "turned out awesome",
          tip: "turned out awesome + Thanks a ton! 真诚夸奖让对方也开心一整天。"
        },
        {
          id: "tp-7",
          en: "Want me to grab one of you guys too?",
          zh: "要不要我也顺手帮你们拍一张呀？",
          blank: "grab one of you guys",
          tip: "Want me to...? 超级自然的互拍邀约，观景台交友神句！"
        },
        {
          id: "tp-8",
          en: "Let's wait just a sec for those folks to walk by.",
          zh: "咱们稍微等一秒，等那几个人走过去再拍。",
          blank: "for those folks to walk by",
          tip: "folks（大家/那些人）+ walk by（走过），纯正美式日常口语！"
        }
      ]
    },

    // ==================== 20. 海滩、酒庄与户外体验 ====================
    {
      id: "wine-outdoor",
      category: "travel",
      icon: "🍷",
      title: "海滩、酒庄与户外体验",
      enTitle: "Coast, Winery & Outdoor Fun",
      desc: "酒庄品酒选口感、打包带酒、问日落海风、末班游船与步道鞋况。",
      color: "linear-gradient(135deg, #9333ea 0%, #f43f5e 100%)",
      sentences: [
        {
          id: "wo-1",
          en: "Hey, we're booked for the 3 o'clock winery tour and tasting.",
          zh: "嗨，我们约了下午三点的酒庄导览和品酒。",
          blank: "winery tour and tasting",
          tip: "we're booked for... 去酒庄、报一日团或约 SPA 报到都能直接用。"
        },
        {
          id: "wo-2",
          en: "I'm more into something fruity and smooth, not super dry.",
          zh: "我比较喜欢带果香、顺口一点的，别太涩。",
          blank: "fruity and smooth",
          tip: "I'm more into...（我更偏爱……）是美国人聊口味和爱好时最爱用的句型！"
        },
        {
          id: "wo-3",
          en: "Do you guys ship bottles, or pack them up safe for checked bags?",
          zh: "你们能帮忙邮寄，或者包严实了让我放托运行李吗？",
          blank: "for checked bags",
          tip: "checked bags 比 checked luggage 更美式日常，酒庄通常都有防摔酒筒。"
        },
        {
          id: "wo-4",
          en: "What time's sunset tonight, and is it crazy windy up on the cliff?",
          zh: "今晚几点日落啊？悬崖上面风是不是超大？",
          blank: "crazy windy",
          tip: "crazy windy / super windy 是老美形容“风超大”的经典口语。"
        },
        {
          id: "wo-5",
          en: "How long's the boat ride, and when's the last boat back?",
          zh: "这船要坐多久呀？最后一班返程船是几点？",
          blank: "the last boat back",
          tip: "短小精悍，出海或河谷坐游船必问。"
        },
        {
          id: "wo-6",
          en: "Will regular sneakers be okay on this trail?",
          zh: "走这条步道穿普通运动鞋行吗？",
          blank: "regular sneakers",
          tip: "Will ... be okay? 比 Is ... easy to walk in 更像母语者随口一问。"
        },
        {
          id: "wo-7",
          en: "Is it safe to watch the waves out by the lighthouse today?",
          zh: "今天去灯塔那边看大浪安全吗？",
          blank: "out by the lighthouse",
          tip: "out by...（在外面……旁边），去海崖灯塔观浪前问下当地人最稳妥。"
        },
        {
          id: "wo-8",
          en: "Can we just grab a glass of wine and watch the sunset by the river?",
          zh: "我们能端杯酒坐河边看日落吗？",
          blank: "watch the sunset",
          tip: "加个 just 瞬间多出度假松弛感，浪漫满分。"
        }
      ]
    },

    // ==================== 21. 电话卡、换汇与银行 ====================
    {
      id: "sim-money",
      category: "travel",
      icon: "📱",
      title: "电话卡、换汇与银行",
      enTitle: "SIM Card, Money & ATM",
      desc: "买欧洲流量卡/eSIM、换小钞、ATM 拒绝坑汇率以及换卡重刷。",
      color: "linear-gradient(135deg, #06b6d4 0%, #3b82f6 100%)",
      sentences: [
        {
          id: "sm-1",
          en: "I'm looking for a prepaid SIM with plenty of data for Europe.",
          zh: "我想买张在欧洲用、流量多一点的预付费电话卡。",
          blank: "a prepaid SIM",
          tip: "I'm looking for...（我想找/买……）比 I need... 客气自然得多。"
        },
        {
          id: "sm-2",
          en: "Could you help me set up the eSIM and make sure the data works?",
          zh: "能帮我装好这张 eSIM，顺便确认下流量能上网吗？",
          blank: "make sure the data works",
          tip: "set up + make sure it works，柜台当场测通网络再走！"
        },
        {
          id: "sm-3",
          en: "What's your rate today, and is there any fee on top?",
          zh: "今天汇率多少呀？另外还收手续费吗？",
          blank: "any fee on top",
          tip: "on top（额外加收），换汇点问清到手总金额最不容易被坑。"
        },
        {
          id: "sm-4",
          en: "Hey, any chance you can break a fifty into smaller bills?",
          zh: "嗨，能帮我把这张 50 的破成小面额零钱吗？",
          blank: "break a fifty",
          tip: "美式口语说“把大钞破开”必用 break a fifty / twenty，纸币叫 bills（英式叫 notes）。"
        },
        {
          id: "sm-5",
          en: "Always hit without conversion at the ATM so my own bank does the rate.",
          zh: "在 ATM 取现一定点“不转换汇率”，让我自己银行结算。",
          blank: "without conversion",
          tip: "海外取现省钱铁律！碰到转换汇率弹窗一律选 Decline / Without Conversion。"
        },
        {
          id: "sm-6",
          en: "Oops, looks like that card didn't go through — let me try another one.",
          zh: "哎呀这张卡好像没刷过去，我换张卡试试。",
          blank: "didn't go through",
          tip: "卡没刷过老美常说 didn't go through，比 was declined 听起来轻松没那么尴尬！"
        },
        {
          id: "sm-7",
          en: "Where can I find a real bank ATM around here?",
          zh: "这附近哪儿有正规银行的 ATM 机啊？",
          blank: "a real bank ATM",
          tip: "欧洲避开蓝黄色 Euronet 私人机（高手续费），找本地银行网点 ATM。"
        },
        {
          id: "sm-8",
          en: "Does this need a PIN, or do I just sign?",
          zh: "刷这张是要输密码，还是签个名就行？",
          blank: "need a PIN",
          tip: "简洁自然，刷国内无密信用卡时经常用到。"
        }
      ]
    },

    // ==================== 22. 药店买药与看病就医 ====================
    {
      id: "pharmacy-health",
      category: "travel",
      icon: "💊",
      title: "药店买药与看病就医",
      enTitle: "Pharmacy & Medical Help",
      desc: "买感冒药/布洛芬/不犯困晕车药、胃不适、创可贴与索要理赔明细。",
      color: "linear-gradient(135deg, #10b981 0%, #059669 100%)",
      sentences: [
        {
          id: "ph-1",
          en: "Hey, what do you recommend for a cold and a scratchy throat?",
          zh: "你好，感冒加喉咙发痒痛，推荐吃点啥药呀？",
          blank: "a scratchy throat",
          tip: "scratchy throat（喉咙干痒刺痛）/ sore throat（喉咙痛），老美去药店常这么说。"
        },
        {
          id: "ph-2",
          en: "I'm running a mild fever and have a headache — got any ibuprofen?",
          zh: "我有点低烧还头疼，有布洛芬吗？",
          blank: "running a mild fever",
          tip: "发烧地道动词用 run a fever！止痛退烧记住 ibuprofen（布洛芬）或 Tylenol（泰诺）。"
        },
        {
          id: "ph-3",
          en: "Do you have something for motion sickness that won't knock me out?",
          zh: "有治晕车晕船、但吃了不会让人犯困的药吗？",
          blank: "won't knock me out",
          tip: "knock me out 在口语里指“让人昏睡/困倒”，或者直接说 non-drowsy（不嗜睡）！"
        },
        {
          id: "ph-4",
          en: "My stomach's been acting up — anything over-the-counter I can take?",
          zh: "我胃有点闹腾不舒服，有什么非处方药可以吃吗？",
          blank: "over-the-counter",
          tip: "acting up（闹毛病/不舒服）超级地道！over-the-counter (OTC) 即非处方药。"
        },
        {
          id: "ph-5",
          en: "How many do I take, and should I have them with food?",
          zh: "一次吃几粒？需要随饭吃吗？",
          blank: "with food",
          tip: "老美问“饭后/随餐吃吗”都直接说 take it with food，简单好记。"
        },
        {
          id: "ph-6",
          en: "Can I grab some waterproof band-aids and antibiotic ointment?",
          zh: "能给我拿盒防水创可贴和消炎药膏吗？",
          blank: "waterproof band-aids",
          tip: "逛古城石板路磨脚还可以顺手买 blister pads（水泡贴）。"
        },
        {
          id: "ph-7",
          en: "Could you print an itemized receipt? I need it for travel insurance.",
          zh: "能帮我打张明细收据吗？我旅游险报销要用。",
          blank: "an itemized receipt",
          tip: "itemized receipt（分项明细发票）是保险理赔必备核心凭证。"
        },
        {
          id: "ph-8",
          en: "Where's the closest 24-hour pharmacy or urgent care?",
          zh: "最近的 24 小时药店或急诊诊所在哪儿啊？",
          blank: "urgent care",
          tip: "美国和欧洲小病痛找 urgent care 比去大医院急诊（ER）快很多、便宜很多。"
        }
      ]
    },

    // ==================== 23. 紧急求助、报警与失物 ====================
    {
      id: "emergency-help",
      category: "travel",
      icon: "🆘",
      title: "紧急求助、报警与失物",
      enTitle: "Emergencies & Lost Items",
      desc: "突发丢护照/钱包、报警回执、找失物招领与紧急借电话求助。",
      color: "linear-gradient(135deg, #e11d48 0%, #be123c 100%)",
      sentences: [
        {
          id: "em-1",
          en: "Hey, I really need help — can you call the police for me?",
          zh: "不好意思我真需要帮忙，能帮我报个警吗？",
          blank: "call the police",
          tip: "紧急情况直接清晰说出来！欧盟统一报警/急救 112，北美 911。"
        },
        {
          id: "em-2",
          en: "Someone pickpocketed my wallet and passport on the tram.",
          zh: "有人在电车上把我钱包和护照偷走了。",
          blank: "pickpocketed my wallet",
          tip: "pickpocket 做动词指“扒窃/偷走”，欧洲热门电车一定把包背在胸前！"
        },
        {
          id: "em-3",
          en: "I need a police report so I can get an emergency passport.",
          zh: "我需要一份报警单，好去补办紧急护照/旅行证。",
          blank: "a police report",
          tip: "先在警局拿 police report，再联系中国驻当地使领馆办旅行证。"
        },
        {
          id: "em-4",
          en: "Where's the closest police station from here?",
          zh: "离这儿最近的警察局在哪儿啊？",
          blank: "closest police station",
          tip: "里斯本、波尔图等热门城市有专门针对游客的 Tourism Police。"
        },
        {
          id: "em-5",
          en: "I left my phone in a cab — do you have a lost and found?",
          zh: "我把手机落出租车上了，你们这儿有失物招领处吗？",
          blank: "lost and found",
          tip: "坐 Uber/Bolt 落东西可以直接在 App 里点 Lost Item 联系司机，找回率高很多。"
        },
        {
          id: "em-6",
          en: "Sorry to ask, could I borrow your phone for a quick emergency call?",
          zh: "真不好意思，能借您手机打个紧急电话吗？",
          blank: "a quick emergency call",
          tip: "记牢外交部全球领事保护热线：+86-10-12308。"
        },
        {
          id: "em-7",
          en: "Call an ambulance! Somebody here needs help right now!",
          zh: "快叫救护车！这儿有人急需急救！",
          blank: "Call an ambulance",
          tip: "危急时刻句子越短越有力，同时大声报出具体位置。"
        },
        {
          id: "em-8",
          en: "I've got a photo of my passport on my phone if that helps.",
          zh: "我手机里存了护照首页照片，不知道管不管用。",
          blank: "a photo of my passport",
          tip: "出发前务必把护照首页和签证页拍照存相册 + 云端，关键时刻救大命！"
        }
      ]
    },

    // ==================== 24. 礼貌寒暄与万能社交 ====================
    {
      id: "social-smalltalk",
      category: "travel",
      icon: "💬",
      title: "礼貌寒暄与万能社交",
      enTitle: "Polite Phrases & Small Talk",
      desc: "像美国本地人一样自然聊天：开场寒暄、听不清救场、求推荐与道别。",
      color: "linear-gradient(135deg, #38bdf8 0%, #10b981 100%)",
      sentences: [
        {
          id: "ss-1",
          en: "Hey, how's it going?",
          zh: "嗨，最近/今天怎么样？",
          blank: "how's it going",
          tip: "美国人见面使用率第一的万能寒暄！回答 Good, how about you? 就完事了。"
        },
        {
          id: "ss-2",
          en: "Sorry, missed that — could you say it one more time?",
          zh: "不好意思刚没听清，能再说一遍吗？",
          blank: "one more time",
          tip: "简洁自然不卑微，比直接说 What? 礼貌太多！"
        },
        {
          id: "ss-3",
          en: "It's our first time in Portugal, and we're loving it so far!",
          zh: "这是我们头一次来葡萄牙，目前玩得超开心！",
          blank: "loving it so far",
          tip: "we're loving it so far 比 we absolutely love it 更有地道美式活力！"
        },
        {
          id: "ss-4",
          en: "Got any favorite dinner spots around here?",
          zh: "你这附近有没有私藏的晚餐好店推荐呀？",
          blank: "favorite dinner spots",
          tip: "美国人管好店/好去处都叫 spots，问本地人常常能挖到神仙小馆！"
        },
        {
          id: "ss-5",
          en: "Thanks a bunch for helping us out — really appreciate it!",
          zh: "太感谢你帮我们这么大忙了，真心感激！",
          blank: "helping us out",
          tip: "Thanks a bunch + helping us out + appreciate it，地道美式真诚三连！"
        },
        {
          id: "ss-6",
          en: "Mind jotting that down for me so I don't forget?",
          zh: "介意帮我随手写下来吗，省得我转头忘了？",
          blank: "jotting that down",
          tip: "jot down（随手记一下）比 write down 更有口语松弛感！"
        },
        {
          id: "ss-7",
          en: "No worries at all — take your time, no rush!",
          zh: "完全没事！你慢慢来，不着急！",
          blank: "no rush",
          tip: "No worries + no rush，别人致歉或让你稍等时回这句，超显大度从容。"
        },
        {
          id: "ss-8",
          en: "You have a good one! Take care!",
          zh: "祝你今天愉快！保重回头见！",
          blank: "have a good one",
          tip: "Have a good one! 是美国人告别时最高频、最自然的一句话，随时随地都能用！"
        }
      ]
    }
  ]
};
