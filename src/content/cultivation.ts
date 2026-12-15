import type { Counts, Rarity } from '../engine/types';

export interface MaterialDef {
  id: string;
  name: string;
  rarity: Rarity;
  desc: string;
}

export const MATERIALS: Record<string, MaterialDef> = {
  xuantie: { id: 'xuantie', name: '玄铁精魄', rarity: 'common', desc: '百锻灵铁提纯所得，用于炼器强化法剑与护甲。' },
  spirit_herb: { id: 'spirit_herb', name: '百年青灵草', rarity: 'common', desc: '蕴含温润木灵气的灵草，炼制疗伤与聚灵丹药的主材。' },
  beast_core: { id: 'beast_core', name: '妖兽内丹', rarity: 'spirit', desc: '炼气高阶妖兽凝结的精血内丹，炼制爆炎丹与筑基圣丹必需。' },
  flame_shard: { id: 'flame_shard', name: '太古火种残片', rarity: 'xuan', desc: '逸散自太古剑匣的残火精粹，可蕴养升阶异火剑灵。' },
  love_token: { id: 'love_token', name: '红尘幽兰髓', rarity: 'spirit', desc: '花香沁骨的灵露，用于炼制讨红颜欢心的专属信物。' },
};

export interface AlchemyRecipe {
  id: string;
  itemId: string;
  name: string;
  rarity: Rarity;
  spiritStones: number;
  materials: Counts;
  desc: string;
}

export const ALCHEMY_RECIPES: AlchemyRecipe[] = [
  {
    id: 'craft_heal',
    itemId: 'heal_pill',
    name: '金疮回春丹',
    rarity: 'common',
    spiritStones: 12,
    materials: { spirit_herb: 2 },
    desc: '战中回复 42% 气血并止血；平时服用亦可增长 15 点修为。',
  },
  {
    id: 'craft_mana',
    itemId: 'mana_pill',
    name: '凝气聚灵散',
    rarity: 'spirit',
    spiritStones: 20,
    materials: { spirit_herb: 2, xuantie: 1 },
    desc: '战中回复 55% 灵力并提振 20 剑意；平时服用修为 +35。',
  },
  {
    id: 'craft_baoyan',
    itemId: 'baoyan_pill',
    name: '破罡爆炎丹',
    rarity: 'xuan',
    spiritStones: 35,
    materials: { spirit_herb: 2, beast_core: 1 },
    desc: '硬核攻坚丹药：战中 3 回合攻击 +35%，每次出剑额外击碎 1 层护体罡气！',
  },
  {
    id: 'craft_love',
    itemId: 'love_gift',
    name: '雪莲幽兰香囊',
    rarity: 'spirit',
    spiritStones: 25,
    materials: { spirit_herb: 1, love_token: 1 },
    desc: '赠予任意已结缘红颜，好感 +25，大幅推进双修与道侣羁绊。',
  },
  {
    id: 'craft_zhuji',
    itemId: 'zhuji_pill',
    name: '九转筑基圣丹',
    rarity: 'earth',
    spiritStones: 80,
    materials: { spirit_herb: 3, beast_core: 2, flame_shard: 1 },
    desc: '突破【筑基期】与【金丹期】渡劫护道圣药；亦可直接炼化获 +180 修为。',
  },
];

export interface SwordFlame {
  id: string;
  name: string;
  rarity: Rarity;
  element: string;
  color: string;
  passiveName: string;
  desc: string;
  unlockHint: string;
  atkBonus: number;
  critBonus: number;
  burnDamage?: number;
  shieldBreakMult?: number;
  frostReduce?: number;
  lifestealPct?: number;
  interruptBonus?: number;
}

export const SWORD_FLAMES: Record<string, SwordFlame> = {
  qinglian_fire: {
    id: 'qinglian_fire',
    name: '青莲地心剑火',
    rarity: 'xuan',
    element: '地火·焚甲',
    color: '#e06b3c',
    passiveName: '莲炎焚罡',
    desc: '萧灵儿本命丹火引出的太古异火。剑招附加【灼烧】，对护盾与破罡状态伤害 +35%。',
    unlockHint: '通关秘境【地火熔窟】或完成第七章丹阁奇遇解锁',
    atkBonus: 14,
    critBonus: 0.04,
    burnDamage: 18,
    shieldBreakMult: 0.35,
  },
  xuanshuang_spirit: {
    id: 'xuanshuang_spirit',
    name: '玄霜冰魄剑灵',
    rarity: 'xuan',
    element: '冰魄·御锋',
    color: '#5ab4d6',
    passiveName: '雪莲凝霜',
    desc: '苏清雪与慕容冷月双霜灵气共鸣凝成的剑灵。攻击削弱敌方 20% 伤害，出剑附带护盾回复。',
    unlockHint: '苏清雪好感达到【暧昧(90)】或通关【竹林暗渊】解锁',
    atkBonus: 11,
    critBonus: 0.03,
    frostReduce: 0.2,
  },
  jiuyou_flame: {
    id: 'jiuyou_flame',
    name: '九幽噬魂魔焰',
    rarity: 'earth',
    element: '魔焰·嗜血',
    color: '#b84da8',
    passiveName: '魔渊血契',
    desc: '夜倾城以魔渊禁法引燃的幽紫魔火。暴击回复 22% 伤害气血，残血(<45%)时剑意获取翻倍、攻击 +25%。',
    unlockHint: '通关秘境【断魂深渊】或夜倾城好感达【暧昧(90)】解锁',
    atkBonus: 20,
    critBonus: 0.07,
    lifestealPct: 0.22,
  },
  taigu_thunder: {
    id: 'taigu_thunder',
    name: '太古紫霄雷灵',
    rarity: 'earth',
    element: '天雷·断招',
    color: '#d8b36a',
    passiveName: '雷殛诛心',
    desc: '太古剑匣核心沉睡的紫霄剑雷。成功【破招打断】敌方蓄力时额外落雷真伤并延长眩晕，绝学增伤 +35%。',
    unlockHint: '击败第七章主线 BOSS【沈无咎】或突破至【筑基期】解锁',
    atkBonus: 22,
    critBonus: 0.06,
    interruptBonus: 0.45,
  },
};

export type IntentKind = 'strike' | 'heavy' | 'charge' | 'shield' | 'poison' | 'drain';

export interface EnemyIntentDef {
  kind: IntentKind;
  name: string;
  mult: number;
  shield?: number;
  poison?: number;
  healPct?: number;
  hint: string;
}

export interface EnemyDef {
  id: string;
  name: string;
  title: string;
  realmLabel: string;
  svgKey: string;
  isStoryBoss?: boolean;
  maxHp: number;
  atk: number;
  def: number;
  maxPoise: number;
  phase2Threshold: number;
  phase2Quote: string;
  tacticHint: string;
  pattern: EnemyIntentDef[];
  phase2Pattern: EnemyIntentDef[];
  rewards: {
    exp: number;
    spiritStones: number;
    reputation?: number;
    materials: Counts;
    firstClearFlame?: string;
    firstClearItem?: string;
  };
}

export const ENEMIES: Record<string, EnemyDef> = {
  // === 秘境试炼 BOSS ===
  trial_cliff_wolf: {
    id: 'trial_cliff_wolf',
    name: '幽冥断崖妖狼',
    title: '秘境试炼 · 壹',
    realmLabel: '炼气三层巅峰',
    svgKey: 'shadowwolf',
    maxHp: 220,
    atk: 30,
    def: 7,
    maxPoise: 3,
    phase2Threshold: 0.5,
    phase2Quote: '妖狼仰天长啸，双爪泛起猩红妖雾，扑杀节奏骤然加快！',
    tacticHint: '第 2 回合蓄力扑杀可用《拔剑术·听风》直接破招打断！',
    pattern: [
      { kind: 'strike', name: '裂岩狼爪', mult: 1.0, hint: '常规撕咬，可用普攻回灵攒剑意' },
      { kind: 'charge', name: '嗜血扑杀（蓄力）', mult: 1.85, hint: '高危蓄力！用《拔剑术·听风》可破招眩晕，或《流云步》减伤反击' },
      { kind: 'shield', name: '妖气护毛', mult: 0.65, shield: 45, hint: '凝起妖气护盾，建议用《青霜破气刺》直破护盾' },
    ],
    phase2Pattern: [
      { kind: 'charge', name: '幽冥碎喉扑（蓄力）', mult: 2.05, hint: '致命蓄力！务必破招或流云步硬扛' },
      { kind: 'poison', name: '腐骨毒牙', mult: 1.05, poison: 12, hint: '附加流血毒伤，注意气血与净化' },
    ],
    rewards: {
      exp: 55,
      spiritStones: 38,
      materials: { xuantie: 2, spirit_herb: 2 },
    },
  },
  trial_blood_assassin: {
    id: 'trial_blood_assassin',
    name: '血衣暗渊影卫',
    title: '秘境试炼 · 贰',
    realmLabel: '炼气五层',
    svgKey: 'shadowwolf',
    maxHp: 390,
    atk: 46,
    def: 12,
    maxPoise: 4,
    phase2Threshold: 0.5,
    phase2Quote: '血衣影卫捏碎蚀骨毒囊，黑雾笼罩四方，毒刃连绵不绝！',
    tacticHint: '高频施毒 + 护盾！带苏清雪助战或《回澜定脉剑》清毒，破盾后再交绝学。',
    pattern: [
      { kind: 'poison', name: '七步蚀骨针', mult: 0.95, poison: 16, hint: '剧毒暗器，每回合持续扣血' },
      { kind: 'shield', name: '暗影灵罡', mult: 0.75, shield: 85, hint: '厚重护盾，优先《青霜破气刺》穿盾' },
      { kind: 'charge', name: '绝命锁喉刺（蓄力）', mult: 2.0, hint: '必杀一击！《拔剑术·听风》破招最佳时机' },
    ],
    phase2Pattern: [
      { kind: 'poison', name: '千影毒雨', mult: 1.15, poison: 20, hint: '剧毒叠层，及时清毒或吃回春丹' },
      { kind: 'charge', name: '血影断魂斩（蓄力）', mult: 2.2, hint: '致命破防蓄力！必须破招或开盾' },
      { kind: 'heavy', name: '鬼魅背刺', mult: 1.35, hint: '高额直伤，注意保持血线' },
    ],
    rewards: {
      exp: 95,
      spiritStones: 65,
      materials: { xuantie: 2, beast_core: 1, love_token: 1 },
      firstClearFlame: 'xuanshuang_spirit',
    },
  },
  trial_flame_golem: {
    id: 'trial_flame_golem',
    name: '地火赤炎剑傀',
    title: '秘境试炼 · 叁',
    realmLabel: '炼气八层巅峰',
    svgKey: 'zhaotianba',
    maxHp: 640,
    atk: 64,
    def: 18,
    maxPoise: 5,
    phase2Threshold: 0.5,
    phase2Quote: '剑傀胸口青莲炉心爆燃，熔岩剑气焚尽石台！',
    tacticHint: '双盾重压 BOSS！需强化兵器至 +3 以上并炼制《破罡爆炎丹》，抓住蓄力破招抢输出。',
    pattern: [
      { kind: 'shield', name: '熔岩剑甲', mult: 0.85, shield: 130, hint: '极厚火焰盾，用破盾剑诀击碎可触发易伤' },
      { kind: 'heavy', name: '焚天重劈', mult: 1.4, hint: '沉重劈斩，可用《流云步》反击' },
      { kind: 'charge', name: '青莲地火爆（蓄力）', mult: 2.25, hint: '灭顶蓄力！务必《拔剑术·听风》破招打断' },
    ],
    phase2Pattern: [
      { kind: 'charge', name: '焚脉火莲劫（蓄力）', mult: 2.4, hint: '二阶段终结技！不破招极易暴毙' },
      { kind: 'shield', name: '赤炎回护', mult: 1.0, shield: 150, hint: '回盾并反震，配合破罡爆炎丹击碎' },
      { kind: 'poison', name: '地火灼脉', mult: 1.2, poison: 24, hint: '持续灼烧掉血' },
    ],
    rewards: {
      exp: 160,
      spiritStones: 110,
      materials: { beast_core: 2, flame_shard: 2, spirit_herb: 2 },
      firstClearFlame: 'qinglian_fire',
    },
  },
  trial_abyss_lord: {
    id: 'trial_abyss_lord',
    name: '魔渊血尊残魂',
    title: '秘境试炼 · 肆（硬核）',
    realmLabel: '筑基中期',
    svgKey: 'zhaotianba',
    maxHp: 980,
    atk: 86,
    def: 24,
    maxPoise: 6,
    phase2Threshold: 0.55,
    phase2Quote: '「太古剑匣的继承者？且看你接不接得住本尊千年魔渊劫！」',
    tacticHint: '终极硬核挑战！推荐筑基境界 + 装备强化 +5 + 双红颜助战 + 爆炎丹，严控破招节奏。',
    pattern: [
      { kind: 'drain', name: '血海噬灵爪', mult: 1.25, healPct: 0.08, hint: '吸血攻击，需高频压制打断其续航' },
      { kind: 'shield', name: '魔渊骨壁', mult: 0.9, shield: 190, hint: '厚重魔盾，破盾后全力爆发' },
      { kind: 'charge', name: '九幽灭魂斩（蓄力）', mult: 2.45, hint: '毁灭级蓄力！必用破招或双减伤' },
    ],
    phase2Pattern: [
      { kind: 'poison', name: '蚀心魔障', mult: 1.25, poison: 30, hint: '极强魔毒，清雪护盾或定脉剑净化' },
      { kind: 'drain', name: '万魂献祭', mult: 1.45, healPct: 0.1, hint: '吸血重击，建议《流云步》弹反' },
      { kind: 'charge', name: '太古血狱劫（蓄力）', mult: 2.65, hint: '必杀魔劫！打断它否则瞬间残血' },
    ],
    rewards: {
      exp: 260,
      spiritStones: 185,
      materials: { beast_core: 2, flame_shard: 3, love_token: 2, xuantie: 3 },
      firstClearFlame: 'jiuyou_flame',
    },
  },

  // === 主线硬核 BOSS ===
  boss_wanghu: {
    id: 'boss_wanghu',
    name: '铁拳王虎',
    title: '第三章 · 断剑峡谷截杀',
    realmLabel: '炼气三层巅峰',
    svgKey: 'wanghu',
    isStoryBoss: true,
    maxHp: 235,
    atk: 31,
    def: 8,
    maxPoise: 3,
    phase2Threshold: 0.5,
    phase2Quote: '「小兔崽子竟敢伤我！看老子碎石崩山拳废了你的右臂！」',
    tacticHint: '王虎沉肩蓄力时正是左肋空门，使用《拔剑术·听风》可直接破招重创！',
    pattern: [
      { kind: 'strike', name: '铁拳直捣', mult: 1.0, hint: '普通刚猛拳劲' },
      { kind: 'charge', name: '碎石崩山拳（蓄力）', mult: 1.9, hint: '沉肩蓄力！《拔剑术·听风》一剑破招！' },
      { kind: 'heavy', name: '横扫千军', mult: 1.25, hint: '势大力沉，可用《流云步》避锋反击' },
    ],
    phase2Pattern: [
      { kind: 'shield', name: '横练铁布衫', mult: 0.7, shield: 50, hint: '运气护体，积攒剑意一举击破' },
      { kind: 'charge', name: '断脉崩拳（蓄力）', mult: 2.05, hint: '直奔旧伤而来！务必破招打断' },
    ],
    rewards: {
      exp: 95,
      spiritStones: 60,
      reputation: 15,
      materials: { xuantie: 2, spirit_herb: 2, love_token: 1 },
    },
  },
  boss_shadowwolf: {
    id: 'boss_shadowwolf',
    name: '黑衣死士 · 影狼',
    title: '第四章 · 暗夜竹林死战',
    realmLabel: '炼气四层巅峰',
    svgKey: 'shadowwolf',
    isStoryBoss: true,
    maxHp: 350,
    atk: 42,
    def: 11,
    maxPoise: 4,
    phase2Threshold: 0.5,
    phase2Quote: '「竟能逼我动用蚀灵寒烟？今天你和苏大小姐一个都别想活着走出竹林！」',
    tacticHint: '影狼擅长剧毒与灵罡护体：蓄力时破招，开盾时集中爆发或让苏清雪援护抵挡剧毒！',
    pattern: [
      { kind: 'poison', name: '蚀骨毒针', mult: 0.95, poison: 14, hint: '淬毒飞针，注意血量' },
      { kind: 'shield', name: '青霜护罡', mult: 0.7, shield: 70, hint: '凝起护体灵罡，削罡破防可触发易伤' },
      { kind: 'charge', name: '狼影绝喉刺（蓄力）', mult: 2.0, hint: '致命突刺！《拔剑术·听风》破招绝佳时机' },
    ],
    phase2Pattern: [
      { kind: 'charge', name: '雨夜血狼杀（蓄力）', mult: 2.15, hint: '绝命杀招！务必破招或流云步' },
      { kind: 'poison', name: '蚀灵寒烟刃', mult: 1.15, poison: 18, hint: '毒雾叠加，注意服用回春丹' },
    ],
    rewards: {
      exp: 135,
      spiritStones: 80,
      reputation: 25,
      materials: { xuantie: 2, beast_core: 1, spirit_herb: 2 },
    },
  },
  boss_zhaotianba: {
    id: 'boss_zhaotianba',
    name: '赵天霸',
    title: '第五章 · 论剑台生死战',
    realmLabel: '炼气五层（狂暴丹）',
    svgKey: 'zhaotianba',
    isStoryBoss: true,
    maxHp: 490,
    atk: 54,
    def: 15,
    maxPoise: 4,
    phase2Threshold: 0.55,
    phase2Quote: '赵天霸捏碎狂暴血丹，猩红灵罡暴涨：「废人也敢压我？给我死在论剑台上！」',
    tacticHint: '二阶段狂暴灵罡极厚！用《青霜破气刺》穿盾、《拔剑术·听风》断刀势，《流云步》吃重劈！',
    pattern: [
      { kind: 'heavy', name: '赤焰劈山刀', mult: 1.3, hint: '狂猛重刀，可用《流云步》闪避反刺' },
      { kind: 'shield', name: '赤血护体罡', mult: 0.75, shield: 95, hint: '《青霜破气刺》可无视护盾并击碎 3 层罡气！' },
      { kind: 'charge', name: '烈焰斩首势（蓄力）', mult: 2.1, hint: '刀势蓄满！《拔剑术·听风》抢半息破招！' },
    ],
    phase2Pattern: [
      { kind: 'shield', name: '狂暴猩红灵罡', mult: 0.85, shield: 120, hint: '嗑药后虚浮的灵罡，正是《青霜破气刺》破招靶子' },
      { kind: 'charge', name: '焚骨血魔刀（蓄力）', mult: 2.3, hint: '生死一刀！务必打断或满盾扛下' },
      { kind: 'heavy', name: '怒火连斩', mult: 1.4, hint: '暴怒挥砍，保持血线安全' },
    ],
    rewards: {
      exp: 170,
      spiritStones: 115,
      reputation: 60,
      materials: { xuantie: 3, beast_core: 2, love_token: 1 },
    },
  },
  boss_shenwujiu: {
    id: 'boss_shenwujiu',
    name: '沈无咎',
    title: '第七章 · 问心殿终极死战',
    realmLabel: '半步筑基 · 冰心副掌印',
    svgKey: 'zhaotianba',
    isStoryBoss: true,
    maxHp: 780,
    atk: 72,
    def: 20,
    maxPoise: 5,
    phase2Threshold: 0.5,
    phase2Quote: '沈无咎断指按入蚀灵古印，整座问心殿寒煞倒灌：「当年没杀你，不过是养着你这把开匣钥匙！」',
    tacticHint: '第七章硬核守关 BOSS！建议突破至炼气六层以上、强化武器并装备异火+双红颜助战，严格打断其【蚀脉夺匣印】！',
    pattern: [
      { kind: 'poison', name: '寒煞蚀脉掌', mult: 1.1, poison: 20, hint: '冰心阁阴毒掌力，及时用《回澜定脉剑》清毒' },
      { kind: 'shield', name: '九幽冰煞盾', mult: 0.85, shield: 145, hint: '极厚冰盾，需《青霜破气刺》或青莲剑火击穿' },
      { kind: 'charge', name: '蚀灵夺匣印（蓄力）', mult: 2.35, hint: '三年前碎脉同源杀招！必须用《拔剑术·听风》破招！' },
    ],
    phase2Pattern: [
      { kind: 'drain', name: '抽脉引灵阵', mult: 1.35, healPct: 0.08, hint: '汲取灵力回血，抓紧剑意绝学压血线' },
      { kind: 'charge', name: '断魂问心灭（蓄力）', mult: 2.55, hint: '终极蓄力绝杀！破招成功可令其重创眩晕' },
      { kind: 'poison', name: '冰封血咒', mult: 1.2, poison: 26, hint: '叠加剧毒寒煞，善用清雪援护或丹药' },
    ],
    rewards: {
      exp: 240,
      spiritStones: 160,
      reputation: 120,
      materials: { beast_core: 2, flame_shard: 3, love_token: 2, xuantie: 3 },
      firstClearFlame: 'taigu_thunder',
    },
  },
};

export const TRIAL_ORDER = ['trial_cliff_wolf', 'trial_blood_assassin', 'trial_flame_golem', 'trial_abyss_lord'] as const;

// === 红颜后宫养成、双修、助战与修罗场系统 ===

export interface AffinityTier {
  level: number;
  name: string;
  min: number;
  atkBonus: number;
  hpBonus: number;
  critBonus: number;
}

export const AFFINITY_TIERS: AffinityTier[] = [
  { level: 0, name: '初识', min: -999, atkBonus: 0, hpBonus: 0, critBonus: 0 },
  { level: 1, name: '倾心', min: 40, atkBonus: 4, hpBonus: 20, critBonus: 0.01 },
  { level: 2, name: '暧昧', min: 90, atkBonus: 10, hpBonus: 45, critBonus: 0.03 },
  { level: 3, name: '情深', min: 150, atkBonus: 18, hpBonus: 80, critBonus: 0.05 },
  { level: 4, name: '生死道侣', min: 220, atkBonus: 30, hpBonus: 130, critBonus: 0.08 },
];

export interface HeroineAssistDef {
  skillName: string;
  desc: string;
  voiceLine: string;
  chargeCost: number;
  effectType: 'shield_cleanse' | 'break_crit' | 'weaken_vuln' | 'burn_mp' | 'freeze_frost' | 'drain_shred';
}

export interface BondStoryEvent {
  id: string;
  title: string;
  tag: '心动' | '激情双修' | '虐恋' | '修罗场';
  minAffinity: number;
  paragraphs: string[];
}

export interface HeroineBondConfig {
  characterId: string;
  affinityKey: string;
  assist: HeroineAssistDef;
  dualCost: number;
  dualExp: number;
  dualAffinity: number;
  dualScenes: string[];
  bondEvents: BondStoryEvent[];
}

export const HEROINE_BONDS: Record<string, HeroineBondConfig> = {
  suqingxue: {
    characterId: 'suqingxue',
    affinityKey: 'suqingxue',
    assist: {
      skillName: '雪莲冰心护',
      desc: '为林尘施加 35% 气血寒冰护盾，回复 25% 气血并净化全部中毒/减益。',
      voiceLine: '「林尘哥哥，伤在你身，痛在我心……有我在，谁也别想再伤你一分！」',
      chargeCost: 100,
      effectType: 'shield_cleanse',
    },
    dualCost: 15,
    dualExp: 45,
    dualAffinity: 18,
    dualScenes: [
      '孤灯如豆，苏清雪红着耳尖解开外衫披风，与你面对面盘膝而坐。她素手轻贴你心口旧伤，冰灵根真气顺着交缠的指尖渡入经脉，温热呼吸扫过你锁骨，轻颤着唤了一声：「林尘哥哥……别只顾着运功，抱紧我一点好不好？」',
      '窗外细雨敲竹，双修灵潮涌动至沸点时，苏清雪纤肩微抖，整个人软绵绵跌进你怀中。雪白颈项泛起绯红，她仰起湿润双眸迎上你的唇，十指死死扣住你后背衣襟，在气息交融间泣声低语：「这辈子……你只能是我的。」',
      '灵溪雾气氤氲，两人剑气与冰灵融作一缕青白流光缠绕周身。收功刹那，她忽然轻轻咬住你耳垂，带着几分委屈与占有欲呢喃：「外面那些师姐、魔女都盯着你……可十年前风雪夜里背我回家的人，明明是林尘哥哥啊。」',
    ],
    bondEvents: [
      {
        id: 'bond_qingxue_1',
        title: '雨夜解衣 · 冰心渡脉',
        tag: '激情双修',
        minAffinity: 60,
        paragraphs: [
          '断崖练剑旧伤复发那夜，暴雨倾盆。苏清雪闯进你石室时浑身湿透，月白纱裙紧贴玲珑身段，顾不得擦去脸上雨水，便急切按住你滚烫的肩头。',
          '「经脉逆冲成这样，你不要命了么？！」她眼眶瞬间通红，竟咬唇解下外裙罗带，将冰凉柔软的掌心与微颤的身躯贴近你炽热的胸膛，以最凶险的贴身冰心渡气法替你镇压火毒。',
          '两股冰火真气在胸口相撞轰鸣，她闷哼一声唇角溢血，却反手死死抱住你的脖颈不肯退开半寸。你心头剧震，翻身将她护进怀里，炽热唇瓣封住她发抖的轻喘——那一夜窗外惊雷滚滚，屋内烛火摇红，十年的克制终于彻底决堤。',
        ],
      },
      {
        id: 'bond_qingxue_2',
        title: '冰心戒律 · 替你受刑的秘密',
        tag: '虐恋',
        minAffinity: 140,
        paragraphs: [
          '直到无意间撞见她换药，你才骇然发现她雪白肩背上纵横着三道尚未褪尽的寒冰鞭痕——那是冰心阁最严酷的戒律鞭伤。',
          '原来三年前你碎脉后，宗门曾下令将你逐出山门。是年仅十七岁的苏清雪跪在冰心阁雪阶三日三夜，替你挨下三鞭玄冰刑，才换来你留在外门苟延残喘的三年，和那每月悄悄省下来、骗你说是「宗门余粮」的续脉灵露。',
          '你指尖发抖抚过那道旧疤，她却惊慌扯起衣领转过身去，强笑着哽咽：「早就……不疼了。林尘哥哥，若有一天你要走很远很远的路，别回头看我疼不疼，只要记得回头来找我就好。」',
        ],
      },
    ],
  },
  mystery_xiyue: {
    characterId: 'mystery_xiyue',
    affinityKey: 'xiyue',
    assist: {
      skillName: '太古剑魂降临',
      desc: '直接击碎敌方 2 层护体罡气，并令林尘下一次攻击必定暴击且伤害 +65%！',
      voiceLine: '「蠢小子，破绽都送到剑尖上了还不斩？抓紧剑柄，本座与你合剑！」',
      chargeCost: 100,
      effectType: 'break_crit',
    },
    dualCost: 18,
    dualExp: 55,
    dualAffinity: 18,
    dualScenes: [
      '太古剑匣空间内银雾翻涌，曦月赤足踏着剑光欺身而近，修长冰冷的玉指勾起你下巴，唇角噙着危险笑意：「魂力双修可比凡俗男女凶险百倍——心神敢晃半寸，本座就把你吞得骨头都不剩。」话音未落，银发已如瀑垂落覆住两人眉眼。',
      '神魂共鸣至深处，一向高傲毒舌的太古剑尊竟发出一声压抑不住的轻颤。她反手扣住你手腕按在自己心口，金瞳迷离如雾，声音沙哑得摄人心魄：「……臭小子，谁准你把剑意送得这么深？再乱动，本座今晚不放你出剑匣了。」',
      '黑金仙裙在剑气中猎猎轻扬，曦月跨坐在你膝侧，额头抵住你的额心渡入太古剑元。唇齿擦过一瞬，她眼底闪过一丝罕见的脆弱与霸道：「记住，不管外头有多少红颜知己，你这颗剑心最深处，刻的必须是本座的名字。」',
    ],
    bondEvents: [
      {
        id: 'bond_xiyue_1',
        title: '匣底燃魂 · 千年孤影的私心',
        tag: '虐恋',
        minAffinity: 90,
        paragraphs: [
          '你第一次发现，每当曦月强行凝实真身替你挡灾后，她那双睥睨天下的金色眼眸都会黯淡三分，黑金裙摆边缘甚至像燃尽的灰烬般片片消散。',
          '「你每次强行现身，都在烧自己的残魂？！」你冲进剑匣空间死死攥住她几近透明的手腕。曦月怔了一瞬，随即冷笑别过脸：「那又如何？当年你爹娘用命把我锁在玉里，本座替他们护你走过筑基，也算两清了。」',
          '可当你不顾反噬将自身刚凝成的先天剑骨本源强行渡入她掌心时，这位傲了三千年的剑魂终于彻底破防。她猛地将你按倒在剑台之上，滚烫泪珠砸在你锁骨，狠狠咬住你唇角低嘶：「笨蛋……你若敢死在本座前头，我便是魂飞魄散，也要去黄泉把你拖回来！」',
        ],
      },
    ],
  },
  liuruyan: {
    characterId: 'liuruyan',
    affinityKey: 'liuruyan',
    assist: {
      skillName: '云凰蚀心咒',
      desc: '削弱敌方 30% 攻击 2 回合，并施加 2 回合【易伤(+40%承伤)】！',
      voiceLine: '「……别自作多情！我只是不许别人抢先折断本该属于我的骄傲！」',
      chargeCost: 100,
      effectType: 'weaken_vuln',
    },
    dualCost: 18,
    dualExp: 48,
    dualAffinity: 20,
    dualScenes: [
      '密室灵阵开启，昔日高不可攀的柳家仙子此刻面红如血，攥紧织金裙摆羞愤欲泣：「若非为了解我体内残毒，我岂会与你……」可当你掌心炽热真气涌入她丹田，她浑身剧烈一颤，失神攀住你双肩，傲慢彻底碎作一声委屈软哼。',
      '云袖滑落香肩，柳如烟死死咬着下唇不肯出声，眼尾却不受控地泛起潮红。她凝视近在咫尺的你，终于崩溃般泄了力气，将额头抵在你胸口低泣：「林尘……若那日大殿上我没有扔下那纸婚书，今天站在你身边的人，会不会还是我？」',
    ],
    bondEvents: [
      {
        id: 'bond_liuruyan_1',
        title: '雨夜拾婚书 · 碎尽骄傲的追悔',
        tag: '虐恋',
        minAffinity: 40,
        paragraphs: [
          '论剑台惨败后第三夜，青云宗下起冷雨。你推开小院竹门，竟看见一袭泥泞湿透的雪白仙裙跪在青石阶前——素来最爱洁净高傲的柳如烟，此刻发髻散乱，掌心死死捧着那张被你当日撕碎、又被她一针一线以金线重新拼补好的朱红婚书。',
          '赵家倒台后立刻翻脸将她当作弃子推向沈无咎做鼎炉，唯有在坠落深渊那一刻，她才痛彻心扉地想起，这世上真正护过她尊严的少年，早已被她亲手推开。',
          '「我不求你原谅……」她仰起泪流满面的绝美脸庞，指尖颤抖扯住你衣角，声音哑得像碎冰，「林尘，哪怕只做你身边最卑微的剑侍，别把我推给别人，好不好？」',
        ],
      },
    ],
  },
  xiaolinger: {
    characterId: 'xiaolinger',
    affinityKey: 'xiaolinger',
    assist: {
      skillName: '青莲丹火焚',
      desc: '释放青莲丹火造成高额灼烧伤害，引爆敌方灼烧并回复林尘 45% 灵力与 30 剑意！',
      voiceLine: '「师侄躲好啦！小师叔的本命青莲火，只许烧坏人，不许伤我家林尘一根头发~」',
      chargeCost: 100,
      effectType: 'burn_mp',
    },
    dualCost: 16,
    dualExp: 52,
    dualAffinity: 19,
    dualScenes: [
      '丹阁暖香浮动，萧灵儿赤着玉足跳上药榻，笑嘻嘻把一颗温热红丹衔在唇间凑近你：「师侄不是说经脉还疼嘛？这颗青莲续命丹见风就化，只能口对口渡给你咯~」青涩又大胆的贴近间，她反倒先红透了脸颊。',
      '地火鼎炉旁热浪滚滚，丹火反噬令萧灵儿香汗淋漓。你反手将这位平日爱捉弄人的小师叔揽进怀中，以剑气替她梳理暴走的青莲火脉。她惊呼一声缩在你胸口，小手紧紧揪着你衣领小声嘟囔：「坏师侄……明明该我调戏你，怎么反被你吃干抹净了……」',
    ],
    bondEvents: [
      {
        id: 'bond_linger_1',
        title: '青莲血丹 · 笑着咳血的小师叔',
        tag: '虐恋',
        minAffinity: 80,
        paragraphs: [
          '丹阁人人都说小师叔萧灵儿天纵奇才、没心没肺，整日只知捉弄新来的剑峰师侄。可唯有你推开丹房暗门那夜，看见她脸色惨白如纸，指尖割破手腕，将带着青莲异火的本命心头血一滴滴滴入丹炉。',
          '丹阁历代传人皆受「火毒蚀寿」之咒，她原本就活不过二十五岁，却仍笑着把最后三成寿元化作这枚为你续脉筑基的《青莲圣丹》。',
          '见你红着眼夺过药匕将她死死锁进怀里，萧灵儿先是愣住，随后伸手笨拙擦去你眼角湿意，笑得比丹火还要灿烂：「别哭嘛林尘师侄……若我的命注定像烟花一样短，能烧亮你的通天剑途，小师叔血赚呀。」',
        ],
      },
    ],
  },
  muronglengyue: {
    characterId: 'muronglengyue',
    affinityKey: 'muronglengyue',
    assist: {
      skillName: '霜雪断脉剑',
      desc: '剑峰绝学降临！冰封敌方 1 回合（使其跳过行动）并附加【霜蚀】降低敌方攻击！',
      voiceLine: '「三年前欠你一剑，今日我以剑峰圣女之名，替你斩尽前路！」',
      chargeCost: 100,
      effectType: 'freeze_frost',
    },
    dualCost: 20,
    dualExp: 58,
    dualAffinity: 18,
    dualScenes: [
      '剑峰绝顶寒雪纷飞，素来生人勿近的慕容冷月解下银白剑带，一贯冷若冰霜的眉眼在你掌心温度落上她腰际时悄然融化。两柄本命长剑共鸣长吟，她闭目轻仰雪颈，任由你的呼吸与剑意寸寸攻破她筑了十年的冰心防线。',
      '双剑合璧演至忘情处，慕容冷月一袭霜白长裙散落石榻。向来寡言的她忽然伸臂环住你的脖颈，冷香袭人，在耳畔吐出近乎失控的轻喘：「林尘……我修的是无情剑道，可自从你踏上问心阶，我的剑就再也静不下来了。」',
    ],
    bondEvents: [
      {
        id: 'bond_lengyue_1',
        title: '三年前的封谷令 · 寒崖独守的剑心',
        tag: '虐恋',
        minAffinity: 80,
        paragraphs: [
          '慕容冷月从不解释三年前为何在断魂谷口亲手落下封谷剑阵。直到问心殿外，沈无咎当众拿出当年那道密令，冷笑讽刺她也是害你碎脉的帮凶。',
          '所有人都以为她会冷漠撇清，可这位高洁如雪的剑峰圣女却当众横剑自削一缕青丝，一字一句震响全场：「三年前我奉命封谷，是我识人不明、辜负剑心。这笔血债，我慕容冷月认——但今日谁敢动林尘一寸，先过我手中霜雪剑！」',
          '那一夜寒崖月下，她独自持剑跪在你的石碑旧剑前，直到你从身后将大氅披在她发抖的肩上，把这位宁折不弯的剑峰圣女紧紧拥入怀中，她才终于卸下所有伪装，在你怀里无声落泪。',
        ],
      },
    ],
  },
  yeqingcheng: {
    characterId: 'yeqingcheng',
    affinityKey: 'yeqingcheng',
    assist: {
      skillName: '幽冥红伞劫',
      desc: '魔道红伞旋舞！对敌造成高额暗影伤害，吸取 40% 气血反哺林尘并击碎敌方 20% 防御！',
      voiceLine: '「小剑修，命可是本宫从阎王手里抢回来的——今夜打算怎么报答我呀？」',
      chargeCost: 100,
      effectType: 'drain_shred',
    },
    dualCost: 20,
    dualExp: 62,
    dualAffinity: 20,
    dualScenes: [
      '红纱帐暖，幽冥红伞斜倚床头。夜倾城一袭黑红裂帛长裙半掩玉腿，笑吟吟翻身将你压在榻上，纤指沿着你喉结一路滑向心口剑骨，红唇几乎贴上你的唇瓣：「正道那群小丫头哪懂什么叫阴阳共济？放轻松，小剑修，本宫亲自教你什么叫——欲仙欲死。」',
      '魔焰与正道剑气交织爆燃，夜倾城本想戏弄你，却反被你霸道的太古剑意反客为主牢牢锁在怀中。向来游刃有余的魔宫圣女罕见地失了分寸，眼波潋滟水光流转，勾着你后颈喘息轻笑：「好啊……你越凶，本宫越喜欢。哪怕明天正魔开战，今晚你也是我的。」',
    ],
    bondEvents: [
      {
        id: 'bond_qingcheng_1',
        title: '正魔死局 · 红伞挡天雷',
        tag: '虐恋',
        minAffinity: 90,
        paragraphs: [
          '她生来是幽冥魔渊的圣女，你是青云正道的剑峰亲传。你们从初遇起就注定站在生死对立面——她接近你，起初确实只为夺取太古剑匣碎片。',
          '可当沈无咎暗中勾结执法长老启动诛魔雷阵、要将你连同她一并炼化时，那个嘴上永远没一句真话的魔道妖女，却毫不犹豫撑起本命红伞替你硬生生抗下九道紫霄天雷。',
          '红伞寸寸焦裂，鲜血染红她妖娆的黑红裙摆。倒进你怀里那一刻，她仍倔强抬指抹掉你脸上的血痕，笑得又艳又痛：「别摆出这副心疼模样……我夜倾城是魔道妖女，坏事做尽，唯独栽在你这个呆子手里，算我认栽。快走……别让正道那些伪君子看见你抱着我。」',
        ],
      },
    ],
  },
};

export interface ShuraEvent {
  id: string;
  title: string;
  requiredHeroines: [string, string];
  minAffinityEach: number;
  rewardText: string;
  bonusExp: number;
  paragraphs: string[];
}

export const SHURA_EVENTS: ShuraEvent[] = [
  {
    id: 'shura_qingxue_xiyue',
    title: '修罗场 · 残玉醋海与月下青梅',
    requiredHeroines: ['suqingxue', 'mystery_xiyue'],
    minAffinityEach: 60,
    rewardText: '修为 +60 · 剑意共鸣',
    bonusExp: 60,
    paragraphs: [
      '子夜小院，苏清雪刚替你披上外衣、踮脚吻上你脸颊，你胸前那枚太古残玉便骤然爆发出一阵刺骨银芒——曦月竟直接借剑气凝出一道冷艳虚影，银发飞扬横在两人三寸之间！',
      '「大晚上的动手动脚，当本座是死人么？」曦月金瞳微眯，素手毫不客气把你往自己身后一拉，「他刚续好的剑脉，经不起你这小丫头整夜缠着乱晃。」',
      '向来温婉的苏清雪非但没退，反而提剑上前一步，冰蓝眸光寸步不让地迎上太古剑尊：「前辈虽是林尘哥哥的师尊，可陪他走过十年风雪的是我苏清雪。今夜这盏灯，我偏不走。」两股绝世剑意在小小的石室里轰然对撞，你夹在中间冷汗直流，却被左右两双柔荑同时死死攥紧了手腕！',
    ],
  },
  {
    id: 'shura_qingxue_qingcheng',
    title: '修罗场 · 红伞破门，正魔双姝夺夫',
    requiredHeroines: ['suqingxue', 'yeqingcheng'],
    minAffinityEach: 60,
    rewardText: '修为 +80 · 灵石 +50',
    bonusExp: 80,
    paragraphs: [
      '「咔嚓」一声，小院木门被人一剑推开。提着宵夜食盒的苏清雪僵在门槛外——屋内烛光昏暗，魔道妖女夜倾城正衣襟微敞、跨坐在你膝头，红唇上还沾着替你吸出蚀灵毒血时留下的血痕。',
      '「哎呀，正牌小青梅找上门啦？」夜倾城非但不慌，反倒故意将红唇贴近你耳廓吹了口热气，挑衅般朝门外勾唇一笑，「别误会呀苏妹妹，你家林尘哥哥中了毒，我好心替他用嘴渡毒……不过他抱得可紧了，妹妹要不也进来一起？」',
      '苏清雪手中的食盒「啪」地坠地，眼眶泛红却瞬间拔剑出鞘，寒霜剑气直指夜倾城咽喉：「魔渊妖女，放开你的手！」夜倾城反手撑开幽冥红伞笑靥如花，两道绝世佳人杀气腾腾，异口同声喝问被夹在正中的你：「林尘——你今天到底护着谁？！」',
    ],
  },
  {
    id: 'shura_lengyue_linger',
    title: '修罗场 · 剑峰冰山与丹阁醋坛',
    requiredHeroines: ['muronglengyue', 'xiaolinger'],
    minAffinityEach: 60,
    rewardText: '修为 +80 · 剑道领悟',
    bonusExp: 80,
    paragraphs: [
      '问剑亭内，萧灵儿正腻在你肩头亲手喂你服下刚炼好的青莲灵丹，亭外却骤然飘落漫天寒霜。剑峰圣女慕容冷月负剑而立，冷眸定格在萧灵儿搭在你颈间的纤手上，周身温度瞬间降至冰点。',
      '「丹阁小师叔，剑峰重地，成何体统。」慕容冷月声音清冷得像冰刃，却不动声色走近两步，将一枚自己亲手温养了三日的冰心剑穗塞进你另一只手，「你的护脉剑气乱了，随我去寒崖双修稳固。」',
      '萧灵儿瞬间像被踩了尾巴的小猫般炸毛，一把抱住你左臂挺起胸膛：「慕容师姐好大的官威呀！林尘师侄吃的是我的丹、燃的是我的青莲火，今晚必须留在我丹阁调息！」冰霜与青莲火在亭中交锋炸响，两位内门天之骄女寸步不让，目光齐刷刷锁死了欲哭无泪的你。',
    ],
  },
  {
    id: 'shura_all_four',
    title: '终极修罗场 · 雨夜问心，旧爱新欢齐至',
    requiredHeroines: ['liuruyan', 'suqingxue'],
    minAffinityEach: 50,
    rewardText: '修为 +100 · 全属性心境升华',
    bonusExp: 100,
    paragraphs: [
      '冷雨夜，柳如烟红着眼在院门外轻声恳求与你独处片刻，颤抖着将重缝好的婚书递向你。就在你沉默凝望那道残缺朱印时，身后石阶传来清脆剑鸣——苏清雪撑伞走来，伞沿下雪眸冷冽如霜，径直站到你身侧挽住你的手臂。',
      '「柳师姐当日大殿当众撕毁情缘，说仙凡殊途。」苏清雪声音轻柔却字字如针，「如今林尘哥哥一步步杀进内门，师姐倒想起这纸旧婚书了？」',
      '柳如烟浑身惨白如纸，泪水顺着绝美脸颊滑落雨中，却死死盯住你的眼睛哽咽发问：「林尘……我知道我罪该万死。可当年在青云镇桃花树下，你亲口说过的话……真的半点都不算数了吗？」雨声滂沱，一边是十年不离不弃的深情青梅，一边是碎尽高傲苦苦哀求的旧日未婚妻，心头百味翻涌如刀割。',
    ],
  },
];

export function affinityTierFor(value: number): AffinityTier {
  let matched = AFFINITY_TIERS[0];
  for (const tier of AFFINITY_TIERS) {
    if (value >= tier.min) matched = tier;
  }
  return matched;
}
