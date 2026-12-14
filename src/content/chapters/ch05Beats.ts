import { originalEvidenceKeys, EVIDENCE } from '../../engine/evidence';
import { hasItem } from '../../engine/rpg';
import type { SaveV3 } from '../../engine/types';

export function confrontation(state: SaveV3) {
  const { hasEvidenceLetter, hasWangHuTestimony, hasJadeClue } = state.flags;
  const opening = hasEvidenceLetter
    ? '你举起火漆密信：「昨夜影狼身上搜出的【赵王密信】，赵师兄可敢认这方私印？」'
    : hasWangHuTestimony
      ? '你迎着刀锋开口：「王虎亲口说赵家二爷安排了断魂谷伏击，还给了王执事封口费。敢不敢让长老传他来对质？」'
      : hasJadeClue
        ? '你点向赵天霸腰间：「这块蚀灵玉和断魂谷那些黑衣人用的是同一种。赵师兄，你从哪里得来的？」'
        : '你迎着刀锋开口：「赵师兄，三年前断魂谷的伏击，你可敢在陆长老面前说一句与你家无关？」你尚无凭据，只问，不定罪。';
  const corroboration = [
    hasEvidenceLetter && hasWangHuTestimony && '「王虎的口供也指向赵家二爷与王执事。」',
    hasJadeClue && (hasEvidenceLetter || hasWangHuTestimony) && '「还有你腰间的蚀灵玉，来历也请一并说个清楚。」',
  ].filter(Boolean).join('');
  return `「慢着。」${opening}${corroboration}`;
}

export function sectVerdict(state: SaveV3) {
  const evidence = originalEvidenceKeys.filter((key) => state.flags[key]);
  const { hasEvidenceLetter, hasWangHuTestimony, hasJadeClue } = state.flags;
  const actions = [
    hasEvidenceLetter && '封存赵王密信、验两家印记',
    hasWangHuTestimony && '传王虎到执法堂当面作证',
    hasJadeClue && '封验蚀灵玉、比对断魂谷残物',
  ].filter(Boolean).join('，');
  const decision = hasEvidenceLetter && hasWangHuTestimony
    ? '物证与人证相互印证，赵天霸暂押执法堂候审，发令缉拿王执事。'
    : hasEvidenceLetter
      ? '密信足以立案，赵天霸留宗听讯，遣人追查王执事。'
      : evidence.length ? '线索尚待核实，先行查证，不作定罪。' : '眼下并无可呈的案证，先记下疑情；比试胜负已定，旧案不可凭一面之词定罪。';
  return evidence.length
    ? `陆长老命执法堂录下 ${evidence.length} 项线索：【${evidence.map((key) => EVIDENCE[key]).join('、')}】。「${actions}。${decision}」`
    : `陆长老按住哗然的众人：「${decision}」`;
}

export const qingxuePromise = (state: SaveV3) => (state.affinity.suqingxue ?? 0) >= 55 && hasItem(state, 'qingxue_pendant')
  ? '雪莲玉佩贴着掌心泛暖。清雪用小指勾住你的手：「来日若进秘境，听见这玉响三声，就来找我。像十年前那样，谁也不许落下。」'
  : null;
export const xiyuePromise = (state: SaveV3) => (state.affinity.xiyue ?? 0) >= 30 && hasItem(state, 'sword_box_jade')
  ? '残玉在识海里回以一声清鸣。曦月放低了嗓音：「等进了内门秘境，我把残玉的来历亲口告诉你。这一回，不许喊我前辈。」'
  : null;
