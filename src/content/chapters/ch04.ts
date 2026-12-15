import { currentRealm, hasItem } from '../../engine/rpg';
import type { Chapter } from '../../engine/types';

const chapter: Chapter = {
  id: 'ch4',
  number: 4,
  title: '第四章 · 暗夜竹林生死劫，临阵悟剑护青梅',
  shortTitle: '第四章 · 竹林护青梅',
  subtitle: '大比前夜，竹林杀机四伏；一念之间，以剑护人。',
  defaultLocation: '外门 · 暗夜竹林',
  startSection: 'c4_s1',
  sections: {
    c4_s1: {
      pages: [
        {
          location: '外门 · 暗夜竹林',
          inlinePortrait: 'suqingxue_lantern',
          unlockCharacter: 'suqingxue',
          portraitCaption: '苏清雪 · 雨夜竹林',
          danmaku: ['大雨竹林夜战！氛围感拉满了！', '青梅真的永远站在男主身边'],
          paragraphs: [
            '乌云压顶，山雨说来就来。你顶着寒雨一路狂奔冲进外门竹林时，远远便看见石亭下晃动着一抹熟悉而焦急的素白身影。',
            '苏清雪根本不顾冰冷雨水打湿裙角，正提剑守在你小院必经的石桥口。一见你浑身带伤却安然跑回，她悬着的心才落下一半，急忙迎上来替你遮雨：',
            '「林尘哥哥，快跟我退回宗门巡山卫那头！我方才在半山亭看见两名陌生黑衣人朝你小院摸过来了，领头那个叫影狼，是赵家从外头重金请来的炼气四层巅峰死士！」',
          ],
        },
        {
          location: '外门 · 暗夜竹林',
          paragraphs: [
            '话音未落，四周雨幕之中骤然传来三声尖锐破风！七枚淬着幽蓝毒光的细针如毒蛇吐信般穿雨而来，封死了你与苏清雪往山门退去的石桥！',
            '「苏大小姐倒真是个多管闲事的美人胚子。」竹冠上缓缓落下一名蒙面黑衣剑客，双眸阴冷如狼，正是炼气四层巅峰的【影狼】，「可惜赵少爷有令——今夜谁挡路，便连谁一起做对苦命鸳鸯！」',
            '苏清雪冷哼一声，挥剑震飞左侧两枚毒针，刚欲运起冰灵根替你挡下影狼正面压迫，却听对面暗处忽然传出一声冷笑——另一名隐藏的暗桩竟抛出一枚专门克制冰灵力的【蚀灵寒烟弹】，逼得苏清雪一时真气凝滞、连退三步！',
          ],
        },
        {
          location: '外门 · 暗夜竹林',
          paragraphs: [
            (state) => state.skills.cloud_step
              ? '你抢在第三声破空前踏出早已练熟的《流云步》，挽住清雪退入桥墩背风处；追来的毒针尽钉在石上。'
              : null,
            (state) => hasItem(state, 'qingxue_pendant')
              ? '怀中雪莲玉佩暖意骤起，稳住被寒烟冲乱的真气。你借这口气撑剑拨开一枚近身毒针，护着清雪站稳。'
              : null,
            (state) => `「清雪中了禁灵烟，得先缓三息。你现在是${currentRealm(state).name}，也犯不着跟毒针硬碰！」曦月在识海中喝道，「看右前方那根竹根。影狼每次扑杀都要踩它借力，等他把重心交出去。」`,
            '雨水顺着眉骨淌落。影狼收起暗器，拔剑逼近。清雪就在半步之外，仍强撑着举剑。',
          ],
        },
      ],
      end: {
        type: 'choice',
        choiceId: 'ch4_ambush',
        prompt: '风雨竹林杀机锁喉，青梅真气滞涩在侧，生死一念：',
        options: [
          {
            label: '一步踏前护住苏清雪！等影狼重心落下，将剑气凝于一点，临阵悟出《青霜破气刺》！',
            tag: '护青梅悟剑',
            sub: '共赴内门倾向 +3，苏清雪心动 +25，领悟《青霜破气刺》《流云步》，获【青霜灵剑】，修为 +135',
            percent: 62,
            effects: {
              qingmei: 3,
              affinity: { suqingxue: 25 },
              unlockSkill: ['frost_pierce', 'cloud_step'],
              addItem: [{ id: 'qingshuang_sword', qty: 1 }],
              exp: 135,
              reputation: 30,
            },
            nextSection: 'c4_win_guard',
          },
          {
            label: '依曦月所言踏《流云步》借雨幕绕后先斩暗桩！夺【墨玉护心镜】震散毒针再反杀影狼！',
            tag: '智破杀阵',
            sub: '暗查真凶倾向 +3，曦月赏识 +20，额外获灵品【墨玉护心镜】+【青霜灵剑】，修为 +135',
            percent: 31,
            effects: {
              truth: 3,
              affinity: { xiyue: 20 },
              unlockSkill: ['frost_pierce', 'cloud_step'],
              addItem: [
                { id: 'jade_mirror', qty: 1 },
                { id: 'qingshuang_sword', qty: 1 },
              ],
              exp: 135,
              reputation: 25,
            },
            nextSection: 'c4_win_intel',
          },
          {
            label: '见影狼袖中又露针光，放弃掩护，转身用后背替苏清雪硬扛毒针',
            tag: '鲁莽硬扛',
            sub: '炼气四层死士剧毒穿骨，硬扛非但护不住人，反会双双绝境……',
            danger: true,
            nextSection: 'c4_bad_poison',
          },
        ],
      },
    },

    c4_bad_poison: {
      pages: [
        {
          location: '外门 · 暗夜竹林',
          paragraphs: [
            '你咬牙反身扑过去想用血肉之躯替她挡针，可七步蚀骨针岂是凡铁？三枚毒针透背而入，墨黑毒血瞬间顺着经脉蔓延全身，长剑脱手砸进泥泞！',
            '「林尘哥哥——！」苏清雪撕心裂肺的呼喊在暴雨中渐渐远去，你只觉得眼前一黑……',
          ],
        },
      ],
      end: {
        type: 'badEnd',
        title: '毒针透骨 · 雨夜饮恨',
        desc: '真正的守护不是白白送死，而是以剑开路！请催动残玉逆转时光。',
      },
    },

    c4_win_guard: {
      pages: [
        {
          location: '外门 · 暗夜竹林',
          danmaku: ['生死关头领悟青霜破气刺！！硬核血战影狼来了！'],
          paragraphs: [
            { type: 'climax', text: '「退到我身后！」你反手将苏清雪护在身后三寸，暗暗运转练了三个月的吐纳法，把散乱真气一缕一缕送到剑尖——《青霜破气刺》与《流云步》豁然贯通！' },
            '影狼森然一笑，周身泛起青霜护罡与蚀骨毒雾扑杀而来：「区区炼气残脉也敢护美？我倒要看看你能撑几招！」（提示：影狼擅长施毒与灵罡护盾，建议用《青霜破气刺》穿盾破罡、《拔剑术·听风》打断蓄力！）',
          ],
        },
      ],
      end: {
        type: 'battle',
        battleId: 'boss_shadowwolf',
        nextSection: 'c4_after_guard',
        buttonLabel: '⚔️ 雨夜护青梅 · 硬核血战死士影狼',
      },
    },

    c4_after_guard: {
      pages: [
        {
          location: '外门 · 暗夜竹林',
          danmaku: ['一剑穿盾破罡斩翻影狼！！太燃了！！'],
          paragraphs: [
            '雨帘被你周身骤然爆发的剑势震得四散飞溅！在影狼错愕失神的半息间，你借《流云步》踏碎竹根疾进，把凝起的灵力汇作一线，如寒霜破冰般刺出绝杀一式——《青霜破气刺》！',
            '「咔嚓！」影狼手中那柄泛着青芒的玄品【青霜灵剑】竟被你硬生生震偏半寸，凛冽剑气顺势透甲而入，将这名炼气四层巅峰死士震飞撞断三竿翠竹，口吐黑血再难起身！',
          ],
        },
      ],
      end: { type: 'goto', target: 'c4_s2_pavilion' },
    },

    c4_win_intel: {
      pages: [
        {
          location: '外门 · 暗夜竹林',
          danmaku: ['先切后排暗桩夺护心镜，再正面硬刚影狼！'],
          paragraphs: [
            '面对正面扑杀而来的影狼，你竟不退反斜，脚踏《流云步》在暴雨竹影间鬼魅般三折横移！暗处那名抛掷寒烟弹的黑衣暗桩还没来得及收手，已被你一剑划断咽喉，腰间【墨玉护心镜】应声落入你掌心！',
            '影狼见暗桩毙命，双眸血红暴怒反扑，淬毒长剑掀起滔天杀机：「小畜生，拿命来！」',
          ],
        },
      ],
      end: {
        type: 'battle',
        battleId: 'boss_shadowwolf',
        nextSection: 'c4_after_intel',
        buttonLabel: '⚔️ 破阵反杀 · 硬核血战死士影狼',
      },
    },

    c4_after_intel: {
      pages: [
        {
          location: '外门 · 暗夜竹林',
          danmaku: ['先切后排暗桩再反杀主C，这战术太秀了！', '墨玉护心镜到手！'],
          paragraphs: [
            '你举起【墨玉护心镜】「叮叮叮」震飞影狼紧随而至的毒针！随后借对方旧力已尽的空档，长剑如霜虹般贯入其护体灵罡——《青霜破气刺》！',
            '影狼闷哼一声喷血跪地，那柄本属于他的玄品【青霜灵剑】当啷掉落在积水青石上。',
          ],
        },
      ],
      end: { type: 'goto', target: 'c4_s2_pavilion' },
    },

    c4_s2_pavilion: {
      pages: [
        {
          location: '外门 · 雨夜竹亭',
          danmaku: ['青霜灵剑入手！没想到影狼身上还有密信！'],
          paragraphs: [
            '暴雨渐歇，竹林重归寂静。你拾起影狼遗落的玄品【青霜灵剑】，又从他怀里摸出一封被油布裹得严严实实的火漆密信与一袋灵石。',
            '展开信纸一看，哪怕镇定如你，指尖也不由微颤——信末不仅盖着赵家私印与王执事的暗记，更隐约提到了「三年前断魂谷废其剑脉之事，绝不可让剑峰那位老不死察觉半点风声」！',
            { type: 'system', text: '收录证物【赵王密信】。可在灵玉珠中换装或突破，为大比备战。' },
          ],
          entryEffects: {
            spiritStones: 80,
            materials: { xuantie: 2, beast_core: 1, spirit_herb: 2 },
            flags: { hasEvidenceLetter: true },
          },
        },
        {
          location: '外门 · 雨夜竹亭',
          paragraphs: [
            '石亭之下寒雨未歇，衣裙湿透的苏清雪紧贴着玲珑身段，却顾不得自己瑟瑟发抖，悄悄从袖中取出帕子替你擦去脸颊溅上的泥水与血迹。你反手握住她冰凉发颤的素手，将她整个人拉入怀中以真气烘暖湿衣。',
            '心跳隔着单薄湿衫彼此相撞，苏清雪脸颊绯红如霞，却反手死死环住你的腰身，将湿润的眉眼埋进你颈窝，声音轻柔得让人心颤：「林尘哥哥，明天就是论剑台大比了……不管那赵天霸有多厉害，清雪都在台下看着你。你一定要平平安安走下来，别丢下我一个人。」',
            '残玉微微发烫，识海里传来曦月一声意味深长的轻啧。清雪这才红着耳尖从袖中取出替你领的对阵木牌，灯下一照，果然是你对赵天霸。距晨钟尚有几个时辰，你收好密信，先回房调息。',
          ],
        },
      ],
      end: {
        type: 'chapterEnd',
        cliffhanger: '晨钟一响，青云外门千人聚首。第一场，赵天霸已在论剑台上等你。',
      },
    },
  },
};

export default chapter;
