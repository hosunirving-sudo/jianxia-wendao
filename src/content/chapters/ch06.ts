import type { Chapter } from '../../engine/types';
import { arrival, chase, hold, oldEvidence, qingxueSignal, sever, xiyueMemory } from './ch06Beats';

const gate = '剑峰 · 内门问剑亭';
const valley = '内门秘境 · 断魂禁谷';
const altar = '断魂禁谷 · 回澜石梁';

const chapter: Chapter = {
  id: 'ch6',
  number: 6,
  title: '第六章 · 禁谷照影，一剑定回澜',
  shortTitle: '第六章 · 禁谷照影',
  subtitle: '内门第一剑，不为争一席亲传。断魂谷的旧账，今日得见天光。',
  defaultLocation: gate,
  startSection: 'c6_gate',
  sections: {
    c6_gate: {
      pages: [
        {
          paragraphs: [
            arrival,
            '内门晨钟只敲了一下。剑峰与冰心阁分列石道两侧，没有一个人敲第二下。昨夜从剑冢带出来的不是王执事，只是一块烫弯了的铜值牌；持牌的两个外门杂役也一并不见了。',
            '「他们认得王执事的字，又替他送过灯油。」陆苍穹以指节抵住那块铜牌，不让前来接管此案的冰心阁弟子收走，「再过一炷香，断魂禁谷就要换潮。剑冢祭坛既通着那里，老夫要先见到人。」',
          ],
        },
        {
          paragraphs: [
            oldEvidence,
            '陆苍穹将一页薄得透光的剑谱推给你：「这是剑峰的《回澜定脉剑》。回气时不要同水争力，拿剑脊给它让条路。老夫留在此处盯着闸，免得有人先落封谷令。内门不缺赢过一场比试的人。今日就凭你自己的剑，把活人带回来。」',
            '苏清雪将冰心阁的腰牌往案上一放：「我在禁谷管过一旬灯，认得回水的路。不必替我向阁里告假，有人问，就说清雪自己去的。」',
            { type: 'system', text: '习得内门剑诀《回澜定脉剑》；研至第 2 重，可独守一次禁谷返潮。' },
          ],
          entryEffects: { unlockSkill: ['valley_guard'] },
        },
      ],
      end: {
        type: 'choice',
        choiceId: 'ch6_entry',
        prompt: '入谷前只够查一处。让清雪当众索簿，还是沿运灯暗渠截取铜牌印痕？',
        options: [
          {
            label: '陪清雪叩冰心阁的门，当着两峰弟子取下值簿副本，让值夜人有处作证。',
            tag: '明查值簿',
            sub: '证据【内门值簿副本】；苏清雪心动 +10，修为 +50，灵石 +45，声望 +30。',
            percent: 56,
            effects: { exp: 50, spiritStones: 45, reputation: 30, affinity: { suqingxue: 10 }, flags: { hasValleyLedger: true } },
            nextSection: 'c6_ledger',
          },
          {
            label: '循王执事值牌留下的气味钻进暗渠，在洗槽前拓下发令人的掌印。',
            tag: '暗渠截印',
            sub: '有《流云步》可避开悬铃，未习也能借物过关。证据【禁谷掌印拓泥】；曦月赏识 +10，修为 +50，灵石 +60，声望 +20。',
            percent: 44,
            reqCheck: { type: 'cloudStep', metText: '流云步 · 无声截印', unmetText: '可借剑鞘取证' },
            effects: { exp: 50, spiritStones: 60, reputation: 20, affinity: { xiyue: 10 }, flags: { hasValleyCast: true } },
            nextSection: 'c6_cast',
          },
        ],
      },
    },
    c6_ledger: {
      pages: [{
        location: '冰心阁 · 值灯房',
        paragraphs: [
          '冰心阁的值夜弟子起初咬死不肯开门。清雪也不高声，只举剑照亮门上空着的两个灯钩：「你每晚同他们交班。今日不留一笔，明日送进去的是谁？」',
          '门闩一寸寸抽开。值夜弟子不肯交出原簿，却当着围来的两峰同门抄下最后一栏：外门王执事奉冰心阁副掌印令，送赤玉一匣、看灯人两名，取道旧祭坛。那枚亲签被浓墨涂过，只辨得半个「沈」字。',
          '清雪让他在副本末尾签了见证，自己也落了名。出了门，她将纸折起递给你：「这回他们没法说，是两个杂役自己走失的。」',
        ],
      }],
      end: { type: 'goto', target: 'c6_valley' },
    },
    c6_cast: {
      pages: [{
        location: '内门 · 剑冢暗渠',
        paragraphs: [
          '你循着铜牌上甜腥的焦气跳下暗渠。水轮将转，照明的青灯一盏接一盏垂下去；唯有号令闸门的泥槽还亮着，槽底那枚催人放水的掌印正一点点浮软。',
          chase,
          '湿泥上有四道指纹。右手小指的位子没有指痕，只有一线方正的戒痕，旁边歪歪斜斜押着王执事的铜牌暗记。曦月轻哼：「要洗干净自己的掌印，还让姓王的押名收尾。这人连退路都叫旁人替他铺。」',
        ],
      }],
      end: { type: 'goto', target: 'c6_valley' },
    },
    c6_valley: {
      pages: [
        {
          location: valley,
          inlinePortrait: 'suqingxue_lantern',
          unlockCharacter: 'suqingxue',
          portraitCaption: '苏清雪 · 照灯入禁谷',
          paragraphs: [
            (state) => state.choiceLog.ch6_entry === 0
              ? '你与清雪循值簿所记的渡灯道入谷。才走过第一道石梁，她便抬手熄掉风灯：「你听。里头有人敲灯罩，三长两短，是外门杂役报平安的暗号。」'
              : '你顺暗渠摸到禁谷石梁，苏清雪提着遮了半面的灯等在那里。灯光擦过石隙，底下便有人用指节三长两短地敲灯罩——外门杂役还活着。',
            '石梁下一片漆黑，青火竟自水底往上烧。清雪指了指对岸山腹：「地下这段是禁谷。三年前你遇伏的断魂谷，就在那片山背后，两边原是同一条灵脉。」',
            '墙上一枚留影石亮起，水纹浮出你的名字。你俯下身，头一回从高处看见那晚的伏击。原来那夜的妖兽不是朝你扑来的，它们在拼命逃出谷口。',
          ],
        },
        {
          location: altar,
          paragraphs: [
            '留影中，赵家二爷站在谷口放人进来，王执事提灯引路。真正按下阵眼的，却是冰心阁副掌印沈无咎。那人右手小指齐根而断，一枚方戒抵在掌下。你在年末点灯礼上见过那枚戒指，他当时还夸你是青云难得的剑才。',
            { type: 'climax', text: '「留他一口气。」三年前的沈无咎把蚀灵玉摁进阵槽，淡淡道，「我要的是他剑脉里头那一缕开匣的气。脉碎不妨，人死了，印就不活了。」' },
            '影中你跪在碎石里连剑也握不住。此刻你刚伸手，留影石外便传来另一个声音：「林尘？沈掌印说过，你迟早会来取。」王执事倚在对岸，袖管烧失半截，腕上缠着与两名杂役一模一样的引灵绳。',
          ],
        },
        {
          location: '断魂禁谷 · 旧阵凝身',
          paragraphs: [
            '你五指一拢，恰要把蚀灵玉从石槽里掀出去，身侧突然多了一只手，按得腕骨微凉。不是识海里的喝斥。是当真有个人站在青火旁，银发扫过你的手背，黑金裙摆一点点压住了石上的水纹。',
            xiyueMemory,
            '曦月借一谷旧阵的剑气第一次凝出真身。她把你的手从赤玉上移开，指向水槽底下：「看清楚。那是饵。你敢把真气往里灌，它就敢顺着旧脉把你整个人拖进阵眼。修为越深，拖得越快。」',
          ],
        },
        {
          location: '断魂禁谷 · 曦月凝身',
          pageType: 'splash',
          characterId: 'mystery_xiyue',
          portraitKey: 'mystery_xiyue',
          portraitCaption: '太古剑魂 · 禁谷凝身',
          unlockCharacter: 'mystery_xiyue',
          paragraphs: [],
          danmaku: ['这次按住手腕的不是幻影！', '剑魂师尊真身首秀！'],
        },
        {
          location: altar,
          paragraphs: [
            '清雪以冰索吊住两名杂役，霜花从索尖向上倒爬。石梁上本有一条蜥蜴，误撞亮起的赤玉光晕，竟连叫都没叫一声，被抽得只剩一张薄皮。你腕上一阵刺痛，正是三年前剑脉碎裂时的位置。',
            qingxueSignal,
            '阵口两侧各亮起一盏灯。撑过返潮，冰索便能先送人上岸；若循熄灯的间隙断掉底下引线，就能连王执事一起捞出来。可那枚赤玉仍在阵眼上转着，一下比一下快。',
          ],
        },
      ],
      end: {
        type: 'choice',
        choiceId: 'ch6_tide',
        prompt: '返潮将至。守梁先救两名杂役，还是断引线，连王执事一并活捉？',
        options: [
          {
            label: '以《回澜定脉剑》守住石梁，让清雪先把两名杂役送上岸。',
            tag: '定脉守梁',
            sub: '剑诀第 2 重可独守返潮，否则与清雪合力。王执事仍须追缉。修为 +85，声望 +35，苏清雪心动 +8。',
            percent: 55,
            reqCheck: { type: 'valleyGuard', metText: '剑诀二重 · 独守返潮', unmetText: '可同清雪合力' },
            effects: { exp: 85, reputation: 35, affinity: { suqingxue: 8 } },
            nextSection: 'c6_hold',
          },
          {
            label: '听曦月报灯息，循铜槽挑断引线，连王执事一并押回剑峰。',
            tag: '截阵擒人',
            sub: '炼气四层及以上，或装备玄品法剑且习得《青霜破气刺》，可稳断引线；否则可借灯息破阵。修为 +85，声望 +25，曦月赏识 +8。',
            percent: 45,
            reqCheck: { type: 'valleyEdge', metText: '锋芒足 · 稳断引线', unmetText: '可借熄灯空隙' },
            effects: { exp: 85, reputation: 25, affinity: { xiyue: 8 } },
            nextSection: 'c6_sever',
          },
          {
            label: '不顾劝阻，纵身抓住蚀灵玉，以全身真气强夺阵眼。',
            tag: '强夺蚀灵玉',
            sub: '死局警告：赤玉会借灌入的真气反噬旧脉，境界再高也无法硬夺。',
            danger: true,
            nextSection: 'c6_bad_tide',
          },
        ],
      },
    },
    c6_hold: {
      pages: [{
        location: altar,
        paragraphs: [
          hold,
          '你先按住年轻杂役的肩，再托住年长那人的脚。待清雪把二人送过最后一阶，你倒转剑锋，将阵力引回空槽。炸裂的只有赤玉的外壳；留影石在你剑背走过半寸，正落进清雪铺开的灯衣里。',
          '对岸的王执事趁引灵绳断开，跌跌撞撞钻进水门。你只望了一眼便收剑回身：「清雪，先数人。」石梁上传来两声微弱却真切的应答。',
        ],
      }],
      end: { type: 'goto', target: 'c6_return' },
    },
    c6_sever: {
      pages: [{
        location: altar,
        paragraphs: [
          sever,
          '两岸青火齐灭。冰索一松，清雪立刻提着两个杂役跃上石梁。王执事腕上的引灵绳甫一脱落，抬腿便要往水门逃，被你反手用剑鞘勾住脚踝，拖回岸上。',
          '你将他的双腕缚好，没取他性命。曦月从将倾的石壁下踏出，将留影石抛给你：「别先问他。回去拿这个问，人证才有胆子开口。」',
        ],
      }],
      end: { type: 'goto', target: 'c6_return' },
    },
    c6_bad_tide: {
      pages: [{
        location: altar,
        paragraphs: [
          '你抢在第三声灯响之前握住赤玉。玉入掌中，果然一丝抵抗也无。你灌入的第一缕真气顺从地游进阵槽，第二缕便已连着你的旧脉一同被拽了回去。',
          '你听见石梁另一头清雪唤你，也听见曦月的剑斩在阵壁。可你再也不能松手。留影石上，沈无咎伸出缺了一指的右手，越过三年的光阴，按熄了最后一盏灯。',
        ],
      }],
      end: {
        type: 'badEnd',
        title: '蚀玉夺脉 · 灯尽谷沉',
        desc: '蚀灵玉只等你送入真气。催动剑匣，回到返潮前改守石梁或断阵引线。',
      },
    },
    c6_return: {
      pages: [
        {
          location: gate,
          inlinePortrait: 'linchen',
          portraitCaption: '林尘 · 出谷呈证',
          paragraphs: [
            '你最后一个走出禁谷。晨雾将散，冰心阁那边正要宣读封谷令。清雪把两个活着的杂役扶上石阶，你才把留影石放到了陆苍穹面前。',
            (state) => state.choiceLog.ch6_entry === 0
              ? '值簿副本摊在留影旁：涂墨的人能抹掉半个名字，抹不掉亲签那一捺的笔锋。那名抄簿弟子从人群里走出来，再次按下见证的手印。'
              : '你翻出暗渠拓下的封泥。那道方戒印与留影挨在一起，连戒角磨掉的一小块都能对上。原本要来收泥的冰心阁弟子悄悄放下了手。',
            (state) => state.choiceLog.ch6_tide === 0
              ? '陆苍穹令两名杂役先去治伤，另遣人守住谷底水门：「王执事逃不出宗门。留影拓成三份，两峰各持一份，第三份交执法堂。」'
              : '王执事跌跪在石阶上，终于认了那句「留他一口气」是谁下的令。陆苍穹却不许旁人靠近他：「好好活着。去了执法堂，你还得当面再说一遍。」',
            '封谷令没有人再念。你转过身，才发觉晨光中曦月的黑金裙摆正像燃尽的星火般寸寸消散。她强撑着最后一丝凝实之躯贴近你耳畔，冰冷唇瓣轻掠你眉心渡入一缕太古剑元，声音轻得发颤：「守得还行。下一回，手别抖。」石阶旁，刚安顿好杂役回头的苏清雪将这一幕尽收眼底，握着灯柄的指尖蓦然收紧到发白。',
          ],
          entryEffects: { flags: { hasValleyEcho: true } },
        },
        {
          location: '剑峰 · 问心阶前',
          paragraphs: [
            { type: 'climax', text: '陆苍穹拔剑割断封谷令，把自己的门下名册翻到新页：「今日诸位都看见了。我收林尘，不为论剑台那三剑。为这一剑出谷，剑在，人也在。剑峰亲传，记名！」' },
            '他将守谷旧剑【照阙剑】交给你，剑鞘里却夹着一张墨迹未干的名帖。沈无咎不在冰心阁。就在你入谷之时，他持宗门旧榜进了剑峰问心殿，请掌门重开三年前的问心试。',
            '名帖上只写着两行字。第一行是「林尘，明日来问心」。第二行，是你父母当年留在残玉背面、从未让外人看过的落款。',
            { type: 'system', text: '【照阙剑】已收入行囊，获修为 +90、灵石 +60、声望 +35；炼气五层圆满后，可在太古剑匣突破至炼气六层·凝罡。' },
          ],
          entryEffects: {
            addItem: [{ id: 'valley_sword', qty: 1 }, { id: 'love_gift', qty: 1 }],
            materials: { xuantie: 3, beast_core: 2, flame_shard: 1 },
            exp: 90, spiritStones: 60, reputation: 35, affinity: { elderlu: 12 },
          },
        },
      ],
      end: {
        type: 'chapterEnd',
        cliffhanger: '禁谷的留影可以作证。可问心殿认的是剑心——明日沈无咎要当众问的，偏是你父母留下的那把锁。丹阁、剑峰与魔渊的目光，也已悄然齐聚在你身上。',
      },
    },
  },
};

export default chapter;
