import linchen from './linchen.jpg';
import liuruyan from './liuruyan.jpg';
import qingxueSword from './suqingxue-sword.jpg';
import qingxueLantern from './suqingxue-lantern.jpg';
import xiyue from './xiyue.jpg';
import xiaolinger from './xiaolinger.jpg';
import muronglengyue from './muronglengyue.jpg';
import yeqingcheng from './yeqingcheng.jpg';

export const portraits = {
  linchen: { label: '剑骨初醒', src: linchen },
  liuruyan: { label: '大殿退婚', src: liuruyan },
  suqingxue_sword: { label: '大殿持剑', src: qingxueSword },
  suqingxue_lantern: { label: '月下提灯', src: qingxueLantern },
  mystery_xiyue: { label: '银发剑魂', src: xiyue },
  xiaolinger: { label: '青莲丹心', src: xiaolinger },
  muronglengyue: { label: '霜月孤剑', src: muronglengyue },
  yeqingcheng: { label: '血月红伞', src: yeqingcheng },
} as const;

export type PortraitKey = keyof typeof portraits;
export const isPortraitKey = (value: unknown): value is PortraitKey => typeof value === 'string' && Object.hasOwn(portraits, value);
export const portraitFlag = (key: PortraitKey) => `portrait:${key}`;
