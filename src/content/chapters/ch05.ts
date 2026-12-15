import { currentRealm, weaponName } from '../../engine/rpg';
import type { Chapter } from '../../engine/types';
import { confrontation, qingxuePromise, sectVerdict, xiyuePromise } from './ch05Beats';

const chapter: Chapter = {
  id: 'ch5',
  number: 5,
  title: '第五章 · 论剑台三剑败天骄，双途分晓',
  shortTitle: '第五章 · 论剑双途',
  subtitle: '三剑破招胜炼气五层！踏入内门，还是独探碎脉真凶？',
  defaultLocation: '外门演武场 · 论剑台',
  startSection: 'c5_s1',
  sections: {
    c5_s1: {
      pages: [
        {
          location: '外门演武场 · 论剑台',
          danmaku: ['大决战来了！！全书最爽的论剑台名场面！', '看林尘怎么用练熟的剑法拆刀'],
          paragraphs: [
            '大比当日，九声晨钟刚落，青云外门演武场便已人声鼎沸，千余名弟子围立白玉论剑台四周，连高踞青石观礼台正中的剑峰大长老陆苍穹，也微微睁开微阖的双目投来一缕审视目光。',
            '高台之上，炼气五层的赵天霸单手拎着那柄赤焰重刀傲然而立。台边不远处，柳如烟一袭素锦仙裙巧笑嫣然，望着拾阶而上的你，眼底仍满是毫不掩饰的轻蔑：',
            '「林尘，事到如今何必自取其辱？赵师兄已是货真价实的炼气五层，你若现在跪下给赵师兄磕头认错，我还能求王执事撕了那纸生死状！」',
          ],
        },
        {
          location: '外门演武场 · 论剑台',
          paragraphs: [
            '你压根未曾朝柳如烟多看一眼，只回头朝台下人群最前排望去。苏清雪今日换了一袭青白内门预备服饰，正站在春风里冲你轻轻握拳，嘴唇微动无声吐出四个字：「林尘哥哥，必胜。」',
            (state) => `你转过身，右手稳稳按上腰间的${weaponName(state)}，望向等你画押的王执事与赵天霸。身为执事，他本该只监比；可那纸生死状，偏偏是他亲自送来的。`,
            '「废话够多了。」你指尖真气吐出，一指血印干脆利落落在朱红生死状上，',
            { type: 'climax', text: '「赵天霸——今日全宗同门与陆大长老在此见证，你可敢接我林尘三剑？！」' },
          ],
        },
      ],
      end: {
        type: 'choice',
        choiceId: 'ch5_duel',
        prompt: '全宗瞩目，生死状已落印！开战这一瞬，你决定如何出剑？',
        options: [
          {
            label: '不靠任何外物攻心，堂堂正正拔剑起手：以《流云步》《拔剑术》《青霜破气刺》三剑连环破招！',
            tag: '正道三剑',
            sub: '共赴内门倾向 +2，声望 +50，修为 +80，最得陆苍穹大长老与苏清雪青睐',
            percent: 61,
            effects: {
              qingmei: 2,
              reputation: 50,
              exp: 80,
              affinity: { elderlu: 25, suqingxue: 15 },
            },
            nextSection: 'c5_duel_orthodox',
          },
          {
            label: '当众追问断魂谷旧案，有证便呈证；趁他心神动摇，抢先出剑！',
            tag: '诛心破防',
            sub: '暗查真凶倾向 +2，声望 +45，修为 +80，逼出赵天霸与王执事急眼露馅！',
            percent: 39,
            effects: {
              truth: 2,
              reputation: 45,
              exp: 80,
              affinity: { elderlu: 15, xiyue: 15 },
            },
            nextSection: 'c5_duel_expose',
          },
        ],
      },
    },

    c5_duel_orthodox: {
      pages: [
        {
          location: '外门演武场 · 论剑台',
          inlinePortrait: 'linchen',
          portraitCaption: '林尘 · 论剑台三剑惊宗',
          danmaku: ['太燃了！全宗瞩目硬核生死战赵天霸！', '看准他嗑药开盾用青霜破气刺穿盾！！'],
          paragraphs: [
            '「狂妄至极！」赵天霸怒极反笑，炼气五层灵压轰然炸开，赤焰大刀卷起热浪一刀劈落！',
            '第一剑，你脚踏《流云步》贴地滑出半丈，刀锋擦着衣角劈空碎石；紧接着第二剑，《拔剑术·听风》震得他虎口崩裂、刀势骤乱！',
            '「怎么可能？！」赵天霸骇然暴退，当众捏碎一枚激发血气的狂暴血丹，周身骤然泛起猩红护体灵罡！观礼台上陆苍穹眼神骤凝——生死之战，此刻见真章！',
          ],
        },
      ],
      end: {
        type: 'battle',
        battleId: 'boss_zhaotianba',
        nextSection: 'c5_orthodox_finish',
        buttonLabel: '⚔️ 论剑台生死战 · 硬核力破赵天霸',
      },
    },

    c5_orthodox_finish: {
      pages: [
        {
          location: '外门演武场 · 论剑台',
          paragraphs: [
            { type: 'climax', text: '最后一剑——《青霜破气刺》！剑锋吐出一道细若游丝的寒芒，精准钻入赵天霸因嗑药而虚浮的心口灵罡缝隙之中！' },
            '「咔嚓——！」护体灵罡如琉璃般应声碎裂！炽烈刀意瞬间反噬其身，赵天霸一口鲜血喷出三丈远，手中赤焰刀「当啷」脱手坠地，整个人狼狈砸出论剑台边缘，昏死在演武场青砖之上！',
            '全场死寂三息，随即爆出哗然。王执事借口下台查看赵天霸的伤势，却绕过台边医修，在人群遮掩下从侧门溜向了后山剑冢。',
          ],
        },
      ],
      end: { type: 'goto', target: 'c5_s2_aftermath' },
    },

    c5_duel_expose: {
      pages: [
        {
          location: '外门演武场 · 论剑台',
          inlinePortrait: 'linchen',
          portraitCaption: '林尘 · 一剑诛心破五层',
          danmaku: ['公开处刑太解气了！！硬核暴打赵天霸！'],
          paragraphs: [
            confrontation,
            '赵天霸不肯答话，抢在长老开口前一刀劈来。起手太急，刀势已先乱了三分，他竟悍然捏碎一枚狂暴血丹强催灵压！',
            '「破绽全露了。」识海中曦月冷笑一声，「把他这层借丹药撑起来的虚浮灵罡，当着全宗的面一剑拆个稀碎！」',
          ],
        },
      ],
      end: {
        type: 'battle',
        battleId: 'boss_zhaotianba',
        nextSection: 'c5_expose_finish',
        buttonLabel: '⚔️ 一剑诛心 · 硬核力破赵天霸',
      },
    },

    c5_expose_finish: {
      pages: [
        {
          location: '外门演武场 · 论剑台',
          paragraphs: [
            { type: 'climax', text: '第三剑《青霜破气刺》如毒蛇出洞，借他狂暴丹灵气逆流的刹那，一剑点碎其气海灵罡！' },
            '赵天霸惨嚎一声喷血倒飞，重重摔落高台之下！王执事魂飞魄散，竟然趁着全场目光都聚焦在台下胜负瞬间，悄悄猫腰往外门后山剑冢方向溜去！',
          ],
        },
      ],
      end: { type: 'goto', target: 'c5_s2_aftermath' },
    },

    c5_s2_aftermath: {
      pages: [
        {
          location: '外门演武场 · 论剑台',
          danmaku: ['柳如烟后悔到肠子都青了吧哈哈哈', '双结局分歧点要来了！'],
          paragraphs: [
            '「怎……怎么可能……」台边，柳如烟花容失色，指甲深陷掌心沁出血丝，双腿发软踉跄跌退两步。她望着高台上持剑而立、衣袂在春风里微微拂动的你，第一次恍惚看清了那个当年在青云镇许诺会护她一世的少年——原来他从未真正倒下，只是亲手推开他的人，是她自己。而在远处剑峰云廊之上，一道霜白绝美的持剑身影静静俯瞰全场，眸中掠过一抹极深极痛的复杂愧意。',
            (state) => state.choiceLog.ch5_duel === 0
              ? '赵天霸被医修扶起，你这才将断魂谷的疑情一一禀明。剑峰大长老陆苍穹听完，从观礼台踏空而落。'
              : '待医修扶起赵天霸，剑峰大长老陆苍穹从观礼台踏空而落，示意你把擂台上没说完的话讲清楚。',
            sectVerdict,
            (state) => `陆苍穹转向你：「以${currentRealm(state).name}的修为，三剑拆了炼气五层的刀势。眼力与心性皆是上乘！林尘，老夫愿破格收你为亲传弟子，你可愿与苏清雪同上内门？」`,
          ],
        },
        {
          location: '外门演武场 · 论剑台',
          paragraphs: [
            '就在全场投来艳羡目光、苏清雪眼眸晶亮地朝你望来之时——胸口【太古残玉·微醒】却骤然发出一阵急促的灼烫！',
            '「林尘！别光顾着开心！」识海中，曦月罕见地带着一丝凛冽急切，「三年前在断魂谷震碎你剑脉的那股阴寒鬼气……刚才在王执事逃往外门剑冢的那一瞬间，又出现了一模一样的余韵！剑冢里头，绝对藏着当年害你的真正幕后黑手！',
            '「你是直接接过陆苍穹令牌与你的小青梅风光进内门，还是趁今夜独自跟我潜入剑冢把这笔血债追查到底——你自己选！」',
          ],
        },
      ],
      end: {
        type: 'choice',
        choiceId: 'ch5_ending_fork',
        prompt: '命运双途就在眼前：风光入内门，还是暗探剑冢真凶？（第五章双结局分岔）',
        options: [
          {
            label: '拜谢陆长老接过亲传令牌，当众向苏清雪伸出手：「清雪，我们一起进内门。」',
            tag: '共赴内门',
            sub: '触发【结局一 · 青云双璧，共赴内门】（青梅发糖圆满收尾）',
            percent: 58,
            reqCheck: { type: 'qingmeiRoute', metText: '青梅倾心 · 宿命推荐', unmetText: '结局一' },
            nextSection: 'c5_end_qingmei',
          },
          {
            label: '向陆长老告假三日整顿旧事，今夜随剑魂曦月潜入外门剑冢追查碎脉真凶！',
            tag: '暗查真凶',
            sub: '触发【结局二 · 暗刃藏锋，独探碎脉真凶】（剑魂伏笔悬疑收尾）',
            percent: 42,
            reqCheck: { type: 'truthRoute', metText: '剑魂共鸣 · 宿命推荐', unmetText: '结局二' },
            nextSection: 'c5_end_truth',
          },
        ],
      },
    },

    c5_end_qingmei: {
      pages: [
        {
          location: '青云宗 · 内门云阶',
          danmaku: ['青梅竹马并肩上内门！！太甜太爽了！！', '柳如烟站在台下看哭了吧哈哈'],
          paragraphs: [
            '你在千名同门惊羡的注视中单膝向陆苍穹行过拜师大礼，随后转身走到台边，朝早已眼眶泛红的苏清雪伸出右手。',
            '清雪将温暖的指尖放进你掌心。柳如烟在不远处死死咬住下唇，最终转身走了。',
            qingxuePromise,
            { type: 'climax', text: '「走吧，林尘哥哥。」苏清雪眉眼弯弯，与你并肩踏上通往内门剑峰的千丈白玉长阶。' },
          ],
        },
        {
          location: '青云宗 · 内门云阶',
          paragraphs: [
            '云海翻涌在脚下，识海里曦月轻哼着酸了一句「重色轻师」，却也安安静静退回残玉温养灵识。而属于青云双璧的传奇，才刚刚拉开序幕。',
            { type: 'system', text: '✦ 达成【结局一：青云双璧，共赴内门】。可翻入第六章，或返回分岔选读另一结局。' },
          ],
        },
      ],
      end: {
        type: 'chapterEnd',
        endingId: 'ending_qingmei',
        endingTitle: '结局一 · 青云双璧，共赴内门',
        cliffhanger: '云阶尽头便是内门，可剑冢的值夜灯，今夜为何亮在了那一边？',
      },
    },

    c5_end_truth: {
      pages: [
        {
          location: '后山 · 外门剑冢入口',
          danmaku: ['暗刃藏锋线也太帅了！！剑魂曦月要凝形了！！', '双向宿命感拉满！'],
          paragraphs: [
            '你谢过陆苍穹长老的好意，借口先整理外门旧物告假三日。夜半三更，你在石亭外与苏清雪依依惜别——清雪虽不舍，仍将一枚传音玉简系在你腕间：「我在内门等你，查清真相一定要平安来找我。」',
            (state) => `子夜风冷，你提着${weaponName(state)}踏入外门剑冢。越往深处走，那股与三年前断魂谷一模一样的阴寒鬼气便愈发浓烈。`,
          ],
        },
        {
          location: '后山 · 外门剑冢入口',
          inlinePortrait: 'mystery_xiyue',
          unlockCharacter: 'mystery_xiyue',
          portraitCaption: '曦月 · 剑冢半凝',
          paragraphs: [
            { type: 'climax', text: '残玉忽然发出一声清越长鸣！你识海深处，一袭银发黑金仙裙的绝美虚影终于缓缓凝出半寸轮廓——曦月抬眸望向剑冢深处，唇角勾起一抹冷冽弧度：「总算找着这群藏头露尾的老鼠了，臭小子，抓紧你的剑。」' },
            xiyuePromise,
            { type: 'system', text: '✦ 达成【结局二：暗刃藏锋，独探碎脉真凶】。曦月半凝之姿已收入红颜录；可翻入第六章继续调查。' },
          ],
        },
      ],
      end: {
        type: 'chapterEnd',
        endingId: 'ending_truth',
        endingTitle: '结局二 · 暗刃藏锋，独探碎脉真凶',
        cliffhanger: '剑冢下有火，青焰逆着石槽往山上流。顺着它走，便能摸到三年前碎脉之夜的源头。',
      },
    },
  },
};

export default chapter;
