import { currentRealm, hasItem, hasValleyEdge, knowsSkill, weaponName } from '../../engine/rpg';
import type { SaveV3, StoryContext } from '../../engine/types';

export function arrival(_state: SaveV3, { fromEndingId }: StoryContext) {
  switch (fromEndingId) {
    case 'ending_qingmei':
      return '昨夜你与苏清雪并肩走尽千丈云阶。内门第一夜，你以为会听见满峰的庆贺，等来的却是她在窗外扣了三下：「林尘哥哥，王执事没下山。剑冢的值夜灯，亮在内门这边。」你披衣握剑，再回神时，天光已从云阶尽头漫上来。';
    case 'ending_truth':
      return '昨夜曦月在外门剑冢凝了一道淡影，催你抓紧手中的剑。你循着那股阴寒鬼气摸到地下祭坛，见一盏盏青火顺石槽向上游，竟都流进内门的护山水脉。天明前你折出剑冢，捏了捏腕间清雪留下的传音玉简：「三日不必等了，我今日便来。」';
    default:
      return '外门大比翌日，你沿白玉长阶登上内门。论剑台上，赵天霸的赤焰刀被你三剑拆落；可王执事已从侧门逃往外门剑冢。三年前在断魂谷碎的那一身剑脉，总不能只凭论剑台上的胜负讨还。';
  }
}

export function oldEvidence({ flags }: SaveV3) {
  const details = [
    flags.hasJadeClue && '你提起赵天霸腰间的【蚀灵玉】；陆苍穹以剑尖挑开值牌边上一点赤屑，果然同色同质。',
    flags.hasWangHuTestimony && '【王虎口供】只够指到赵家二爷。你在纸上添了一道线，从赵家画向值牌背后的内门印号。',
    flags.hasEvidenceLetter && '【赵王密信】写的是别让剑峰察觉；你把信末王执事的暗记和铜牌上的刻痕相对，两道斜划分毫不差。',
  ].filter(Boolean);
  return details.length ? details.join('')
    : '你此前并无旧案凭证，不敢凭一块腰牌定罪。陆苍穹叫人先拓下牌背印号，一份留在门房，一份交给你对查。';
}

export const chase = (state: SaveV3) => knowsSkill(state, 'cloud_step')
  ? '你踩一记《流云步》三折换位，掠过悬铃，赶在洗槽开启前将整枚印痕按进封泥。铃穗连晃也没有晃一下。'
  : '你没练过能三折换位的身法，便解下剑穗系住铃舌，贴壁一寸寸挪。洗槽开启时你没能赶到，幸而先用剑鞘卡住出水口，等水退了才拓得一枚完整的印痕。';

export const qingxueSignal = (state: SaveV3) => (state.affinity.suqingxue ?? 0) >= 55 && hasItem(state, 'qingxue_pendant')
  ? '怀中雪莲玉佩连响三声，竟将钻入你经脉的寒流镇住一瞬。清雪听见响动回过头来，隔着石梁朝你弯了弯小指：「林尘哥哥，认得路吧？说过谁也不许落下。」'
  : '清雪以剑首轻叩石梁三下，与你约定这是退回石梁的信号。见你点头，她才转身，将最后一道冰索缚紧。';

export const xiyueMemory = (state: SaveV3) => (state.affinity.xiyue ?? 0) >= 30 && hasItem(state, 'sword_box_jade')
  ? '她伸手点了点你胸前那枚温养过断脉的残玉：「答应过你要说来历。它不是通行令，是你爹娘亲手封上的剑匣锁芯。当年是他们把我从匣底捞出来的。」她偏过脸去，「还有，喊曦月。前辈两个字，今天不收。」'
  : '她望了一眼你胸口的微光：「这玉不是什么禁谷钥匙，是你爹娘封下的剑匣锁芯。至于他们从哪儿得来……先留条命，本座才有闲工夫慢慢讲。」';

export const hold = (state: SaveV3) => knowsSkill(state, 'valley_guard', 2)
  ? '你已将《回澜定脉剑》研至第二重，能在回气时多守一息。第一轮返潮尽数沿剑脊泄入石梁，灯下两人的腕绳一下松了。'
  : '才学的《回澜定脉剑》只能守半息。你便等清雪冻住一个泄口，再以剑脊挡另一个。霜沿虎口爬上来，你没让剑尖偏半寸，终于撑到两条腕绳松开。';

export function sever(state: SaveV3) {
  const lead = `你以${currentRealm(state).name}的修为催动手中${weaponName(state)}，不碰赤玉，只找玉下那根引线。`;
  const strike = hasValleyEdge(state)
    ? knowsSkill(state, 'frost_pierce')
      ? '《青霜破气刺》的寒芒沿引线一闪，脉槽只裂了针尖大小的一点，阵力便已断绝。'
      : '你不曾学过《青霜破气刺》，索性把真气锁在剑尖，不求一剑破玉，只凭自身修为压住回流，一剑挑断引线。'
    : knowsSkill(state, 'frost_pierce')
      ? '你的剑压不下眼前的返流。你先让剑背抵住铜槽，等曦月喊出「落」，才以《青霜破气刺》循熄灯的半息钻入。'
      : '你没学过凝气破罡的剑式，便把剑锋藏进扫过槽口的暗流里，等曦月喊出「落」，贴着铜槽削断引线。';
  return lead + strike;
}
