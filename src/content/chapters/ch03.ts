import { pageClaim } from '../../engine/rewards';
import { currentRealm, hasWangHuEdge, weaponName } from '../../engine/rpg';
import type { Chapter } from '../../engine/types';

const chapter: Chapter = {
  id: 'ch3',
  number: 3,
  title: '第三章 · 坊市风波，断崖初试拔剑术',
  shortTitle: '第三章 · 坊市首战',
  subtitle: '百锻玄铁剑入手，断剑峡谷迎战炼气三层巅峰恶奴！',
  defaultLocation: '山下 · 青云坊市',
  startSection: 'c3_s1',
  sections: {
    c3_s1: {
      pages: [
        {
          location: '山下 · 青云坊市',
          danmaku: ['逛坊市淘兵器太有修仙那味儿了！'],
          paragraphs: [
            '三个月里，你每日天未亮便到断剑崖练剑。第一旬只能出剑半刻便停下调息，到了最后一旬，飞雪已换作崖边新草，你终于能在风声里分清三处落叶。大比前一日清晨，陪你操练的旧铁剑崩了最后一道口子，你赶在抽签前下山换剑。',
            '你径直避开金碧辉煌的赵氏兵阁，拐进坊市最角落一家烟火缭绕的铁匠铺。铺子主人是个独臂老铁匠，正懒洋洋地敲打着一截黑沉沉的铁胚。',
            '「少侠，我这儿没有花哨带灵纹的贵货，就墙角那柄【百锻玄铁剑】最实在。」老人头也不抬地指了指木架，「千锤百炼去尽杂质的精铁，三十斤重，真气灌进去绝不发虚——看你虎口老茧像个真练剑的，收你十块灵石。」',
          ],
        },
        {
          location: '山下 · 青云坊市',
          paragraphs: [
            '「买下它。」曦月忽然在识海里开口，「这剑虽然只是灵品下阶，胜在分量沉、剑脊厚实，正好拿来练你的拔剑爆发劲！可比那些只好看却一碰就卷刃的绣花剑强多了。」',
            (state) => state.rewardClaims[pageClaim('c3_s1', 1)]
              ? '你走过铁匠铺时，老铁匠还记得那柄乌沉沉的玄铁剑，冲你点了点头。'
              : state.spiritStones >= 10
                ? '你付了十块灵石，接过乌沉沉的玄铁剑。'
                : '老铁匠看出了你的窘迫：「手头有多少便给多少，不够的算我给练剑人的折价。」你这才接过剑。',
            '茶棚旁，两名外门杂役的闲谈飘入耳中：「王执事把今日抽签的木牌动了手脚，明早大比第一轮就要让姓林的对上赵天霸！赵少爷还不放心，先派了‘铁拳王虎’去半道堵人……」',
            { type: 'system', text: '百锻玄铁剑已收入行囊，可打开灵玉珠装备。' },
          ],
          entryEffects: {
            addItem: [{ id: 'spirit_iron_sword', qty: 1 }],
            exp: 25,
            spiritStones: -10,
          },
        },
      ],
      end: { type: 'goto', target: 'c3_s2' },
    },

    c3_s2: {
      pages: [
        {
          location: '后山 · 断剑峡谷',
          danmaku: ['真剑修对决来了！看怎么拆王虎的拳！'],
          paragraphs: [
            '果然不出茶棚杂役所料！傍晚你行至返宗必经的断剑峡谷时，两旁密林里骤然跳出一条虎背熊腰的壮汉，恰是赵天霸身边最心狠手辣的狗腿子——炼气三层巅峰的【铁拳王虎】！',
            '「林尘小贼，赵少爷说了，与其让你去论剑台丢人，不如今日就由我王虎把你两条胳膊卸下来当柴烧！」',
            '话音刚落，王虎脚下青石炸裂，一对戴着精铁指虎的拳头裹着呼啸劲风直砸你面门！',
          ],
        },
        {
          location: '后山 · 断剑峡谷',
          paragraphs: [
            (state) => `你横起${weaponName(state)}挡住这一拳。${currentRealm(state).name}的真气沿剑身流转，${hasWangHuEdge(state) ? '你稳稳卸开拳劲，脚下只退半步。' : '却没能完全卸开拳劲，你连退五步，虎口发麻。'}`,
            '「少慌！」识海中曦月冷冽喝道，「这蠢货空有一身蛮力，每一次右拳重击前半息，左肩必定下沉半寸、左肋灵力会漏出足足三尺空门！别跟他拼力气，听风辨位——就是现在！」',
          ],
        },
      ],
      end: {
        type: 'choice',
        choiceId: 'ch3_wanghu',
        prompt: '铁拳王虎再度狂吼扑来，拳风压面，破招仅在半息之间！',
        options: [
          {
            label: '听风辨位！趁他右拳沉肩半息，一记《拔剑术·听风》斜斩左肋空门！',
            tag: '听风破招',
            sub: '突破至炼气三层，或装备百锻玄铁剑及以上兵器，可一剑破招。修为 +95，灵石 +60',
            percent: 64,
            reqCheck: { type: 'realmOrSword', metText: '已满足 · 一剑破招', unmetText: '险中求胜' },
            effects: {
              exp: 95,
              spiritStones: 60,
              reputation: 25,
              addItem: [{ id: 'breakthrough_pill', qty: 1 }],
            },
            nextSection: 'c3_win_draw',
          },
          {
            label: '诱敌踩入碎石斜坡失衡，剑背敲腕将其生擒逼问旧案！',
            tag: '智取拷问',
            sub: '暗查真凶倾向 +2，灵石 +75，修为 +90，收集【王虎口供】',
            percent: 29,
            effects: {
              truth: 2,
              flags: { hasWangHuTestimony: true },
              exp: 90,
              spiritStones: 75,
              reputation: 20,
              addItem: [{ id: 'breakthrough_pill', qty: 1 }],
            },
            nextSection: 'c3_win_trap',
          },
          {
            label: '怒火上涌，不听曦月指点直接运足真气与他铁拳硬碰硬',
            tag: '蛮力硬拼',
            sub: '放弃闪避让拳劲顺着剑身直灌旧伤；即使境界更高，也不该在这里硬接。',
            danger: true,
            nextSection: 'c3_bad_fist',
          },
        ],
      },
    },

    c3_bad_fist: {
      pages: [
        {
          location: '后山 · 断剑峡谷',
          paragraphs: [
            '你咽不下胸口那股恶气，放弃步法闪避，竟挥剑与王虎的双拳正面硬撼！',
            '「蠢材！」曦月在识海怒骂半声，可炼气三层巅峰的狂暴拳劲已透剑而入，震得你右臂新续的经脉寸寸崩裂，整个人倒飞撞上岩壁，彻底失去了再战之力……',
          ],
        },
      ],
      end: {
        type: 'badEnd',
        title: '硬拼败北 · 经脉再损',
        desc: '剑修之道贵在以巧破拙、以锋破坚！请催动残玉逆转时光，听剑魂指点破其空门。',
      },
    },

    c3_win_draw: {
      pages: [
        {
          location: '后山 · 断剑峡谷',
          inlinePortrait: 'linchen',
          portraitCaption: '林尘 · 断剑峡谷，听风迎战',
          danmaku: ['硬核回合 BOSS 战来了！看准王虎蓄力用听风破招！！'],
          paragraphs: [
            '「找死！」铁拳王虎怒极反笑，一对精铁指虎爆出沉闷风雷声，炼气三层巅峰的霸道灵压碾碎脚下碎石，死死锁死你周身退路！',
            '识海中曦月冷冽提醒：「记住本座教你的——等他右拳沉肩【蓄力】那一息，以《拔剑术·听风》抢先手破招打断，必可一剑震碎他的蛮横拳势！」',
          ],
        },
      ],
      end: {
        type: 'battle',
        battleId: 'boss_wanghu',
        nextSection: 'c3_after_draw',
        buttonLabel: '⚔️ 听风拔剑 · 硬核对决铁拳王虎',
      },
    },

    c3_after_draw: {
      pages: [
        {
          location: '后山 · 断剑峡谷',
          danmaku: ['听风辨位太帅了！！这才是真实剑修以弱胜强的爽感！'],
          paragraphs: [
            (state) => ({ type: 'climax', text: hasWangHuEdge(state)
              ? '半息一到，你拔剑直取左肋。一剑破招，王虎护体真气应声而散，连变招的机会也没有，便被你反手拍倒。'
              : '第一剑被拳风震开，你双腕发麻，只得借碎石滑出半步。王虎以为你要逃，重拳追得太急露出左肋；你贴着风声补了一剑，喘息着用剑脊将他拍晕。' }),
            '你收剑搜身，摸出丹药、灵石和一张被汗浸透的传令纸。上头只写着「影狼，酉末，竹林石桥，拦苏」。',
            '那是苏清雪归院的必经之路！你来不及等王虎醒来，攥紧纸条便冲向竹林。',
            { type: 'system', text: '【破境聚气丹】可在灵玉珠的行囊中服用，以修为冲击下一重境界。' },
          ],
        },
      ],
      end: {
        type: 'chapterEnd',
        cliffhanger: '天色将黑，传令纸上的时辰将至。你必须赶在影狼之前抵达竹林石桥！',
      },
    },

    c3_win_trap: {
      pages: [
        {
          location: '后山 · 断剑峡谷',
          inlinePortrait: 'linchen',
          portraitCaption: '林尘 · 碎石诱敌，生擒王虎',
          danmaku: ['地形设伏 + 硬核实战！先把王虎打趴再拷问！'],
          paragraphs: [
            '你故意卖了个步法破绽退向峡谷碎石斜坡！王虎见状狂喜扑上，铁拳挟着裂石劲风轰然压顶，誓要将你生生捶死在崖底！',
            '「引他入局还不够，得真刀真枪把他的护体灵气拆散才肯吐实话！」识海中曦月冷笑一声，「抓紧剑柄，先打断他这记崩山拳！」',
          ],
        },
      ],
      end: {
        type: 'battle',
        battleId: 'boss_wanghu',
        nextSection: 'c3_after_trap',
        buttonLabel: '⚔️ 碎石借势 · 硬核擒拿铁拳王虎',
      },
    },

    c3_after_trap: {
      pages: [
        {
          location: '后山 · 断剑峡谷',
          danmaku: ['生擒拷问出断魂谷线索！剧情越铺越精彩了！'],
          paragraphs: [
            '连番拆招压制之下，王虎左脚踩中滑石重心彻底失衡，被你一记剑柄重重磕在腕骨麻筋上，精铁指虎当场脱手，整个人狼狈扑地！',
            '冰冷的剑尖抵住他咽喉，王虎吓得魂飞魄散，抖索着全招了：「别杀我！三年前断魂谷确实是赵家二爷亲自安排人埋伏你的，连王执事都收了封口费！我只知道他们今晚还派了‘影狼’去盯苏师姐……」',
            '你眼神骤寒，一剑柄震晕王虎，摸走他身上的【破境聚气丹】与灵石袋，拔腿便往苏清雪居住的外门竹林方向狂奔而去！',
            { type: 'system', text: '线索【王虎口供】已录入灵玉珠的证据簿。' },
          ],
        },
      ],
      end: {
        type: 'chapterEnd',
        cliffhanger: '坏了——王虎竟提到赵家死士同时盯上了竹林小道！今夜风雨将至，绝不能让苏清雪出半点意外！',
      },
    },
  },
};

export default chapter;
