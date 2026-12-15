import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import type { SaveV3 } from '../../src/engine/types';

const key = 'xianxia_rpg_save_v3';
const reader = '#reader-viewport';
const heroinePortraitSize = [1086, 1448] as const;
const saved = (page: Page) => page.evaluate((key) => JSON.parse(localStorage.getItem(key)!) as SaveV3, key);
const progress = (page: Page) => page.locator('.reader-footer-line .num');
async function tapZone(page: Page, fraction: number) {
  const viewport = page.locator(reader);
  const box = (await viewport.boundingBox())!;
  await page.mouse.click(box.x + box.width * fraction, box.y + 8);
}

function monitor(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
  const images: string[] = [];
  const brokenImages: string[] = [];
  page.on('request', (request) => { if (request.resourceType() === 'image') images.push(request.url()); });
  page.on('response', (response) => {
    if (response.request().resourceType() === 'image' && response.status() >= 400) brokenImages.push(response.url());
  });
  page.on('requestfailed', (request) => {
    if (request.resourceType() === 'image' && request.failure()?.errorText !== 'net::ERR_ABORTED') brokenImages.push(request.url());
  });
  return { errors, images, brokenImages };
}

test('desktop: chapter, choice, scroll-safe equipment, modal focus, resume, reload and confirmed reset', async ({ page }) => {
  const { errors, images, brokenImages } = monitor(page);
  await page.setViewportSize({ width: 1150, height: 480 });
  await page.goto('./');
  await expect(page.getByRole('heading', { name: /青云剑骨/ })).toBeVisible();
  expect(images).toEqual([]);
  await page.getByRole('button', { name: '翻开书卷 · 开始第1章' }).click();
  await expect(progress(page)).toHaveText('第 1 / 6 页');
  await page.keyboard.press('ArrowRight');
  await expect(progress(page)).toHaveText('第 2 / 6 页');
  await expect(page.locator('.splash-page-img')).toHaveAttribute('alt', '柳如烟');
  const zoom = page.getByRole('button', { name: /高清赏图/ });
  await zoom.click();
  await expect(page.getByRole('dialog', { name: '高清人物立绘' }).getByRole('button', { name: '关闭' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(zoom).toBeFocused();
  for (let index = 0; index < 4; index++) await tapZone(page, 0.92);
  await expect(progress(page)).toHaveText('第 6 / 6 页');
  await page.getByRole('button', { name: /弯腰拾起婚书/ }).click();
  await expect(page.locator('.page-annotation')).toContainText('护青梅立誓');
  await tapZone(page, 0.92);
  await expect(progress(page)).toHaveText('第 8 / 10 页');
  expect((await saved(page)).exp).toBe(80);

  const menuTrigger = page.getByRole('button', { name: '阅读菜单' });
  await menuTrigger.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('button', { name: 'A+' }).click();
  await page.getByRole('button', { name: '玄墨', exact: true }).click();
  const catalogButton = page.getByRole('button', { name: /目录/ });
  await catalogButton.click();
  const catalog = page.getByRole('dialog', { name: '连载目录' });
  await expect(catalog.getByRole('button', { name: '关闭' })).toBeFocused();
  await catalog.getByRole('button', { name: /第一章/ }).click();
  await expect(catalog).toHaveCount(0);
  await expect(catalogButton).toBeFocused();
  await expect(progress(page)).toHaveText('第 8 / 10 页');
  expect((await saved(page)).exp).toBe(80);
  await catalogButton.click();
  const restart = catalog.getByRole('button', { name: '从头重读本章' });
  await restart.click();
  await expect(page.getByRole('dialog', { name: '从头重读本章？' }).getByRole('button', { name: '取消' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(restart).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(catalogButton).toBeFocused();

  // Chapter 1's relic auto-equips; chapter 3 grants a real alternative weapon.
  await catalogButton.click();
  await catalog.getByRole('button', { name: /第三章/ }).click();
  await page.getByRole('button', { name: '确认切换' }).click();
  await expect(progress(page)).toHaveText('第 1 / 2 页');
  if (await catalogButton.isVisible()) await tapZone(page, 0.5);
  await tapZone(page, 0.92);
  await expect(progress(page)).toHaveText('第 2 / 2 页');
  const viewport = page.locator(reader);
  const scroll = await viewport.evaluate((node) => { node.scrollTop = 120; return node.scrollTop; });
  expect(scroll).toBeGreaterThan(0);
  const orb = page.getByRole('button', { name: '开启太古剑匣面板' });
  await orb.click();
  const sword = page.getByRole('dialog', { name: /太古剑匣/ });
  await expect(sword.getByRole('button', { name: '收起' })).toBeFocused();
  await sword.getByRole('button', { name: '高清赏图：林尘' }).click();
  await expect(page.getByRole('dialog', { name: '高清人物立绘' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(sword.getByRole('button', { name: '高清赏图：林尘' })).toBeFocused();
  await sword.getByRole('button', { name: '随身行囊' }).click();
  await sword.getByRole('button', { name: '装备：百锻玄铁剑' }).click();
  await expect(sword.getByRole('button', { name: '已装备：百锻玄铁剑' })).toBeVisible();
  await expect(sword.getByText('已装备【百锻玄铁剑】')).toBeVisible();
  expect(await viewport.evaluate((node) => node.scrollTop)).toBe(scroll);
  await page.keyboard.press('Escape');
  await expect(orb).toBeFocused();
  expect(await viewport.evaluate((node) => node.scrollTop)).toBe(scroll);
  const beforeReload = await saved(page);
  expect(beforeReload.equipped.weapon).toBe('spirit_iron_sword');
  expect(beforeReload.exp).toBe(105);

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'ink');
  await expect(page.locator('html')).toHaveAttribute('data-fontsize', 'lg');
  await page.getByRole('button', { name: '继续翻阅 · 第3章' }).click();
  await expect(progress(page)).toHaveText('第 2 / 2 页');
  expect(await saved(page)).toEqual(beforeReload);
  await tapZone(page, 0.5);
  await page.getByRole('button', { name: /书架/ }).click();
  await page.getByRole('button', { name: '重开', exact: true }).click();
  const reset = page.getByRole('dialog', { name: '重置本卷存档？' });
  await expect(reset.getByRole('button', { name: '取消' })).toBeFocused();
  await reset.getByRole('button', { name: '取消' }).click();
  expect(await saved(page)).toEqual(beforeReload);
  await page.getByRole('button', { name: '重开', exact: true }).click();
  await reset.getByRole('button', { name: '确认重置' }).click();
  await expect(page.getByRole('button', { name: /开始第1章/ })).toBeVisible();
  expect(await saved(page)).toMatchObject({ started: false, exp: 10, equipped: { weapon: 'rusty_sword' }, version: 3 });
  expect(brokenImages).toEqual([]);
  expect(errors).toEqual([]);
});

async function checkImages(page: Page, selector = 'img:visible') {
  const images = page.locator(selector);
  for (const image of await images.all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((node: HTMLImageElement) => node.complete && node.naturalWidth > 0)).toBe(true);
  }
}

async function winStoryBattle(page: Page, mobile: boolean, startBtn: RegExp) {
  const clickOrTap = async (locator: ReturnType<Page['locator']>) => {
    if (mobile) await locator.tap({ timeout: 5000 });
    else await locator.click({ timeout: 5000 });
  };
  await clickOrTap(page.getByRole('button', { name: startBtn }));
  const dialog = page.locator('dialog.battle-dialog');
  await expect(dialog).toBeVisible();
  for (let step = 0; step < 35; step++) {
    const claim = dialog.getByRole('button', { name: /收剑入匣 · 领取战利品/ });
    if (await claim.isVisible()) {
      await clickOrTap(claim);
      await expect(dialog).toBeHidden();
      return;
    }
    const assist = dialog.locator('button.battle-chip-btn.assist.ready').first();
    if (await assist.isVisible()) {
      await clickOrTap(assist);
      continue;
    }
    const ult = dialog.locator('button.battle-btn.ultimate.ready').first();
    if (await ult.isVisible()) {
      await clickOrTap(ult);
      continue;
    }
    const rec = dialog.locator('button.battle-btn.skill.recommended:not([disabled])').first();
    if (await rec.isVisible()) {
      await clickOrTap(rec);
      continue;
    }
    const heal = dialog.getByRole('button', { name: /金疮回春丹/ }).first();
    if (await heal.isVisible() && !(await heal.isDisabled())) {
      const hpText = await dialog.locator('.battle-player-card .battle-bar-text').first().textContent();
      const m = hpText?.match(/血\s*(\d+)\/(\d+)/);
      if (m && Number(m[1]) < Number(m[2]) * 0.55) {
        await clickOrTap(heal);
        continue;
      }
    }
    const frost = dialog.getByRole('button', { name: /青霜破气刺/ });
    if (await frost.isVisible() && !(await frost.isDisabled())) {
      await clickOrTap(frost);
      continue;
    }
    await clickOrTap(dialog.getByRole('button', { name: /青云剑斩/ }));
  }
  throw new Error('Battle did not conclude in 35 actions');
}

async function playChapterSix(page: Page, mobile: boolean) {
  const { errors, brokenImages } = monitor(page);
  const readerHeading = page.locator('.reader-meta-left[data-view-heading]');
  const press = async (name: string | RegExp) => {
    const button = page.getByRole('button', { name });
    if (mobile) await button.tap({ timeout: 5000 });
    else await button.click({ timeout: 5000 });
  };
  const next = async (count = 1) => {
    for (let i = 0; i < count; i++) {
      const previous = await progress(page).textContent();
      await readerHeading.focus();
      await page.keyboard.press('ArrowRight');
      await expect(progress(page)).not.toHaveText(previous!);
    }
  };
  const portrait = async (surface: string, key: string, size: readonly [number, number] = heroinePortraitSize) => {
    const img = page.locator(`img.${surface}-img[data-portrait="${key}"]`);
    await expect(img).toBeVisible();
    await img.scrollIntoViewIfNeeded();
    await expect.poll(() => img.evaluate((node: HTMLImageElement) => [node.naturalWidth, node.naturalHeight])).toEqual(size);
  };
  await page.goto('./');
  await expect(page.locator('.bookshelf-scroll .chapter-button')).toHaveCount(7);
  await expect(page.getByText(/已发布 7 章/)).toBeVisible();
  await expect(page.getByText('第八章 · 魔渊血契，百宗争锋')).toBeVisible();
  // Seed realistic end-of-Chapter-4 combat readiness before jumping directly into Chapter 5's hardcore duel.
  await page.evaluate((saveKey) => {
    const base = JSON.parse(localStorage.getItem(saveKey) || 'null');
    if (base) return;
    localStorage.setItem(saveKey, JSON.stringify({
      version: 3, started: false, currentChapterIndex: 0, bookPages: [], currentPageIndex: 0,
      completedChapters: [], urgeCount: 1284, hasUrged: false, realmIndex: 3, exp: 320, spiritStones: 160,
      reputation: 60, rage: 30, qingmeiScore: 3, truthScore: 2, unlockedEndings: [],
      equipped: { weapon: 'qingshuang_sword', armor: 'jade_mirror', relic: 'sword_box_jade' },
      inventory: { rusty_sword: 1, linen_robe: 1, qingshuang_sword: 1, jade_mirror: 1, sword_box_jade: 1, heal_pill: 3, mana_pill: 2 },
      skills: { basic_sword: 2, draw_sword: 2, cloud_step: 1, frost_pierce: 2 },
      affinity: { suqingxue: 55, elderlu: 10, liuruyan: -20, xiyue: 25, xiaolinger: 15, muronglengyue: 10, yeqingcheng: 10 },
      flags: { 'portrait:suqingxue_sword': true }, choiceLog: {}, rewardClaims: {},
      unlockedCharacters: ['linchen', 'suqingxue'], hasNewGalleryAlert: false, rewindSnapshot: null,
      enhancements: { qingshuang_sword: 2 }, materials: { xuantie: 2, spirit_herb: 2 },
      unlockedFlames: [], equippedFlame: null, flameLevels: {}, assistTeam: ['suqingxue'],
      clearedTrials: [], dualCultivateCount: {}, unlockedBondEvents: [], defeatedBosses: [],
    }));
  }, key);
  await page.reload();
  await press(/^第五章/);
  if (mobile) {
    const viewport = page.locator(reader);
    const { width } = (await viewport.boundingBox())!;
    await viewport.tap({ position: { x: width / 2, y: 12 } });
  } else await tapZone(page, 0.5);
  await press(/目录/);
  const catalog = page.getByRole('dialog', { name: '连载目录' });
  await expect(catalog.getByRole('button', { name: /章 · / })).toHaveCount(7);
  await expect(catalog.getByRole('button', { name: /^第六章 · 禁谷照影/ })).toBeVisible();
  await press('关闭');
  await next();
  await press(/堂堂正正拔剑起手/);
  await winStoryBattle(page, mobile, /论剑台生死战/);
  await next(2);
  await press(mobile ? /向陆长老告假三日/ : /我们一起进内门/);
  await next();
  await expect(page.getByText(/已解锁第五章结局 1 \/ 2/)).toBeVisible();
  // Resume the exact ending from v3 localStorage before taking the explicit handoff.
  await page.reload();
  await press(/继续翻阅 · 第5章/);
  await press(/翻入第6章/);
  await expect(readerHeading).toHaveText('第六章 · 禁谷照影');
  await expect(page.getByText(mobile ? /昨夜曦月在外门剑冢/ : /昨夜你与苏清雪并肩走尽千丈云阶/)).toBeVisible();
  expect((await saved(page)).unlockedCharacters.includes('mystery_xiyue')).toBe(mobile);
  await next();
  await press(mobile ? /循王执事值牌/ : /陪清雪叩冰心阁的门/);
  await next();
  await portrait('inline-portrait', 'suqingxue_lantern');
  await next(2);
  await expect(page.getByText(/第一次凝出真身/)).toBeVisible();
  await next();
  await expect(page.getByText('太古剑魂 · 禁谷凝身', { exact: true })).toBeVisible();
  await portrait('splash-page', 'mystery_xiyue');
  await press(/高清赏图/);
  await portrait('lightbox', 'mystery_xiyue');
  await press('关闭');
  expect((await saved(page)).unlockedCharacters).toContain('mystery_xiyue');
  await next();

  const orb = '开启太古剑匣面板';
  if (mobile) {
    const before = await saved(page);
    await expect(page.getByRole('button', { name: /强夺阵眼/ })).toContainText('死局警告');
    await press(/强夺阵眼/);
    await expect(page.getByText(/蚀玉夺脉 · 灯尽谷沉/)).toBeVisible();
    await press(orb);
    await press(/突破至【/);
    await press('收起');
    expect((await saved(page)).realmIndex).toBe(before.realmIndex + 1);
    await press(/翻回前一页逆转命运/);
    expect((await saved(page)).realmIndex).toBe(before.realmIndex);
    await press(/循铜槽挑断引线/);
  } else {
    await press(orb);
    await press('剑诀功法');
    const skillRow = page.locator('.item-row').filter({ hasText: '回澜定脉剑' });
    await skillRow.getByRole('button', { name: '研习 (55灵石)' }).click();
    await press('收起');
    await expect(page.getByRole('button', { name: /守住石梁/ })).toContainText('剑诀二重 · 独守返潮');
    await press(/守住石梁/);
    await expect(page.getByText(/你已将《回澜定脉剑》研至第二重/)).toBeVisible();
  }
  await next();
  await portrait('inline-portrait', 'linchen');
  await expect(page.getByText(mobile ? /王执事跌跪在石阶上/ : /另遣人守住谷底水门/)).toBeVisible();
  await next();
  await expect(page.getByRole('button', { name: /翻入第7章/ })).toBeVisible();
  await press(orb);
  await expect(page.getByText(/断魂留影石/)).toBeVisible();
  await press('随身行囊');
  await press('装备：照阙剑');
  await press('秘境试炼');
  await expect(page.getByRole('button', { name: /迎战【幽冥断崖妖狼】/ })).toBeVisible();
  await press('红颜录');
  await portrait('gallery-card', 'mystery_xiyue');
  await press('收起');
  const final = await saved(page);
  expect(final.completedChapters).toEqual(['ch5', 'ch6']);
  expect(final.equipped.weapon).toBe('valley_sword');
  await page.reload();
  await press(/继续翻阅 · 第6章/);
  expect(await saved(page)).toEqual(final);
  if (mobile) {
    const viewport = page.locator(reader);
    const { width } = (await viewport.boundingBox())!;
    await viewport.tap({ position: { x: width / 2, y: 12 } });
  } else await tapZone(page, 0.5);
  await press(/书架/);
  await expect(page.getByText('2/7 章')).toBeVisible();
  if (!mobile) {
    await press(/^第五章/);
    await press('确认切换');
    await tapZone(page, 0.5);
    await press(/目录/);
    await catalog.getByRole('button', { name: /^第六章/ }).click();
    await press('确认切换');
    await expect(page.getByText(/外门大比翌日，你沿白玉长阶登上内门/)).toBeVisible();
  }
  expect(brokenImages).toEqual([]);
  expect(errors).toEqual([]);
}

const heroineArt = {
  liuruyan: 'liuruyan',
  suqingxue_sword: 'suqingxue-sword',
  suqingxue_lantern: 'suqingxue-lantern',
  mystery_xiyue: 'xiyue',
} as const;
type HeroinePortrait = keyof typeof heroineArt;

async function playUpdatedDemo(page: Page, mobile: boolean) {
  const { errors, brokenImages } = monitor(page);
  // Keyboard paging also works in the emulated mobile browser. Real touch
  // gestures are tested separately; zone taps can hit interactive inline art.
  const next = async (count = 1) => {
    for (let i = 0; i < count; i++) {
      const previous = await progress(page).textContent();
      await page.locator('.reader-meta-left[data-view-heading]').focus();
      await page.keyboard.press('ArrowRight');
      await expect(progress(page)).not.toHaveText(previous!);
    }
  };
  const press = async (name: string | RegExp) => {
    const button = page.getByRole('button', { name });
    if (mobile) await button.tap({ timeout: 5000 });
    else await button.click();
  };
  const lightbox = page.getByRole('dialog', { name: '高清人物立绘' });
  const swordBox = page.getByRole('dialog', { name: /太古剑匣/ });
  const orb = '开启太古剑匣面板';
  const checkPortrait = async (key: HeroinePortrait, surface: 'splash-page' | 'inline-portrait' | 'gallery-card' | 'lightbox') => {
    const img = page.locator(`img.${surface}-img[data-portrait="${key}"]`);
    await expect(img).toBeVisible();
    await img.scrollIntoViewIfNeeded();
    await expect(img).toHaveAttribute('src', new RegExp(`/${heroineArt[key]}(?:-[\\w-]+)?\\.jpg(?:$|\\?)`));
    await expect.poll(() => img.evaluate((node: HTMLImageElement) => [node.naturalWidth, node.naturalHeight])).toEqual(heroinePortraitSize);
    return img;
  };
  const zoomPortrait = async (key: HeroinePortrait) => {
    await expect(lightbox).toBeVisible();
    await expect(await checkPortrait(key, 'lightbox')).toHaveCSS('object-fit', 'contain');
    await press('关闭');
  };
  await page.goto('./');
  await press(/开始第1章/);
  await next();
  await checkPortrait('liuruyan', 'splash-page');
  await press(/高清赏图/);
  await zoomPortrait('liuruyan');
  await next(3);
  await checkPortrait('suqingxue_sword', 'splash-page');
  await press(/高清赏图/);
  await zoomPortrait('suqingxue_sword');
  await next();
  await expect(page.getByText('险途 · 极危')).toBeVisible();
  await expect(page.getByText(/黑风矿役名册/)).toBeVisible();
  await press(/亮出泛黄借条/);
  await next(3);
  await expect(page.getByText(/借条讨得回/)).toBeVisible();
  await press(/翻入第2章/);
  await next(2);
  await expect(await checkPortrait('suqingxue_lantern', 'inline-portrait')).toHaveCSS('object-position', '50% 0%');
  await press(/苏清雪 · 月下提灯/);
  await zoomPortrait('suqingxue_lantern');
  await next();
  await expect(page.getByText(/等三个月后的外门大比结束/)).toBeVisible();
  await press(mobile ? /跟曦月加练/ : /牵起苏清雪的手去灵溪/);
  await press(/翻入第3章/);
  await expect(page.getByText(/三个月里.*大比前一日清晨/)).toBeVisible();
  const balance = (await saved(page)).spiritStones;
  await next();
  expect((await saved(page)).spiritStones).toBe(balance - 10);
  await press(orb);
  const bt1 = page.getByRole('button', { name: /突破至【/ });
  if (await bt1.isVisible() && !(await bt1.isDisabled())) await press(/突破至【/);
  if (!mobile) {
    await press('随身行囊');
    await press('装备：百锻玄铁剑');
  }
  await press('红颜录');
  const deployBtn = page.getByRole('button', { name: /编入战斗助战/ });
  if (await deployBtn.isVisible()) await press(/编入战斗助战/);
  await press('收起');
  await next(2);
  await press(/听风辨位！/);
  await winStoryBattle(page, mobile, /听风拔剑/);
  await expect(page.getByText(/一剑破招，王虎护体真气/)).toBeVisible();
  await expect(page.getByText(/竹林石桥，拦苏/)).toBeVisible();
  await press(/翻入第4章/);
  await checkPortrait('suqingxue_lantern', 'inline-portrait');
  await next(2);
  await expect(page.getByText(mobile ? /退入桥墩背风处/ : /雪莲玉佩暖意骤起/)).toBeVisible();
  await press(mobile ? /先斩暗桩/ : /临阵悟出/);
  // Equip newly acquired 青霜灵剑 and break through before facing Shadow Wolf!
  await press(orb);
  for (let i = 0; i < 2; i++) {
    const bt = page.getByRole('button', { name: /突破至【/ });
    if (await bt.isVisible() && !(await bt.isDisabled())) await press(/突破至【/);
  }
  await press('随身行囊');
  await press('装备：青霜灵剑');
  await press('收起');
  await winStoryBattle(page, mobile, /硬核血战死士影狼/);
  await next(2);
  await press(/翻入第5章/);
  await expect(page.getByText(/大比当日，九声晨钟刚落/)).toBeVisible();
  await next();
  await press(/堂堂正正拔剑起手/);
  await checkImages(page);
  await press(orb);
  for (let i = 0; i < 2; i++) {
    const bt = page.getByRole('button', { name: /突破至【/ });
    if (await bt.isVisible() && !(await bt.isDisabled())) await press(/突破至【/);
  }
  await press('收起');
  await winStoryBattle(page, mobile, /论剑台生死战/);
  await expect(page.getByText(/从侧门溜向了后山剑冢/)).toBeVisible();
  await next();
  await expect(page.getByText(/录下 2 项线索：.*蚀灵玉疑点.*赵王密信/)).toBeVisible();
  await expect(page.getByText(/的修为，三剑拆了炼气五层的刀势/)).toBeVisible();
  await next();
  await press(/我们一起进内门/);
  if (!mobile) await expect(page.getByText(/听见这玉响三声/)).toBeVisible();
  await next();
  await expect(page.getByText(/已解锁第五章结局 1 \/ 2/)).toBeVisible();
  const firstEnding = await saved(page);
  await press(/返回结局分岔/);
  await press(/向陆长老告假三日/);
  await next();
  await expect(await checkPortrait('mystery_xiyue', 'inline-portrait')).toHaveCSS('object-position', '50% 0%');
  await press(/曦月 · 剑冢半凝/);
  await zoomPortrait('mystery_xiyue');
  if (mobile) await expect(page.getByText(/不许喊我前辈/)).toBeVisible();
  await expect(page.getByText(/已解锁第五章结局 2 \/ 2/)).toBeVisible();
  const bothEndings = await saved(page);
  expect(bothEndings).toMatchObject({ qingmeiScore: firstEnding.qingmeiScore, truthScore: firstEnding.truthScore,
    spiritStones: firstEnding.spiritStones, exp: firstEnding.exp, affinity: firstEnding.affinity });

  await press(orb);
  await press('红颜录');
  const switcher = swordBox.getByRole('group', { name: '苏清雪 · 场景立绘' });
  await checkPortrait('liuruyan', 'gallery-card');
  await expect(switcher.getByRole('button', { name: '大殿持剑' })).toHaveAttribute('aria-pressed', 'true');
  await checkPortrait('suqingxue_sword', 'gallery-card');
  await press('月下提灯');
  await expect(switcher.getByRole('button', { name: '月下提灯' })).toHaveAttribute('aria-pressed', 'true');
  await checkPortrait('suqingxue_lantern', 'gallery-card');
  await press(/苏清雪.*外门第一美人/);
  await zoomPortrait('suqingxue_lantern');
  await press('大殿持剑');
  await expect(switcher.getByRole('button', { name: '大殿持剑' })).toHaveAttribute('aria-pressed', 'true');
  await checkPortrait('suqingxue_sword', 'gallery-card');
  const xiyue = swordBox.getByRole('button', { name: /曦月（剑魂）.*赏识/ });
  await expect(xiyue).toContainText(`赏识 ${bothEndings.affinity.xiyue}`);
  await checkPortrait('mystery_xiyue', 'gallery-card');
  await press(/曦月（剑魂）.*赏识/);
  await expect(lightbox.getByText(/残玉照影 · 银发剑魂/)).toBeVisible();
  await zoomPortrait('mystery_xiyue');
  await press('收起');
  const beforeReload = await saved(page);
  expect(beforeReload).toEqual({ ...bothEndings, hasNewGalleryAlert: false });
  await page.reload();
  await press(/继续翻阅 · 第5章/);
  await expect(page.getByText(/已解锁第五章结局 2 \/ 2/)).toBeVisible();
  await checkPortrait('mystery_xiyue', 'inline-portrait');
  expect(await saved(page)).toEqual(beforeReload);
  expect(brokenImages).toEqual([]);
  expect(errors).toEqual([]);
}

test('desktop: complete updated story, equipped-sword variation, ending fork and heroine art', async ({ page }) => {
  await playUpdatedDemo(page, false);
});

test('desktop: Qingmei handoff, Xiyue debut, Inner Sect RPG and Chapter 7 teaser', async ({ page }) => {
  test.setTimeout(60_000);
  await playChapterSix(page, false);
});

test.describe('mobile Chromium', () => {
  test.use({ viewport: { width: 390, height: 700 }, hasTouch: true, isMobile: true });
  test('mobile: complete updated story, early step variation, ending fork and heroine art', async ({ page }) => {
    test.setTimeout(60_000);
    await playUpdatedDemo(page, true);
  });
  test('mobile: Truth handoff, covert entry, dead-end rewind and Chapter 6 persistence', async ({ page }) => {
    test.setTimeout(60_000);
    await playChapterSix(page, true);
  });
  test('mobile layout, zoom-capable viewport, real touch swipe and default-off danmaku', async ({ page }) => {
    const { errors, brokenImages } = monitor(page);
    await page.goto('./');
    expect(await page.locator('meta[name=viewport]').getAttribute('content')).not.toMatch(/user-scalable=no|maximum-scale=1/);
    await expect(page.locator('#app-shell')).toHaveCSS('width', '390px');
    await page.getByRole('button', { name: /开始第1章/ }).tap();
    const client = await page.context().newCDPSession(page);
    const box = (await page.locator(reader).boundingBox())!;
    const y = Math.round(box.y + 95);
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 300, y }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 235, y }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 125, y }] });
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect(progress(page)).toHaveText('第 2 / 6 页');
    expect(await page.locator('.danmaku-layer').count()).toBe(0);
    await page.locator(reader).tap({ position: { x: 190, y: 12 } });
    await expect(page.getByRole('button', { name: '弹幕关' })).toBeVisible();
    const fingers = (distance: number) => [{ id: 1, x: 195 - distance, y: 350 }, { id: 2, x: 195 + distance, y: 350 }];
    await client.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: fingers(36) });
    for (let distance = 44; distance < 150; distance += 8) {
      await client.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: fingers(distance) });
    }
    await client.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect.poll(() => page.evaluate(() => window.visualViewport?.scale ?? 1)).toBeGreaterThan(1);
    await expect(progress(page)).toHaveText('第 2 / 6 页');
    expect(brokenImages).toEqual([]);
    expect(errors).toEqual([]);
  });
});

test('desktop: Chapter 7 Shura-field, forging/alchemy/dual-cultivation and hardcore tactical battle modal', async ({ page }) => {
  const { errors, brokenImages } = monitor(page);
  await page.goto('./');
  await page.getByRole('button', { name: /^第七章/ }).click();
  await expect(page.getByText(/丹阁最年轻的天才小师叔【萧灵儿】/)).toBeVisible();
  const checkInline = async (key: string) => {
    const img = page.locator(`img.inline-portrait-img[data-portrait="${key}"]`);
    await expect(img).toBeVisible();
    await expect(img).toHaveCSS('object-position', '50% 0%');
    await expect.poll(() => img.evaluate((node: HTMLImageElement) => [node.naturalWidth, node.naturalHeight])).toEqual([1086, 1448]);
  };
  await checkInline('xiaolinger');
  const next = async (n = 1) => {
    for (let i = 0; i < n; i++) {
      await page.locator('.reader-meta-left[data-view-heading]').focus();
      await page.keyboard.press('ArrowRight');
    }
  };
  await next(2);
  await checkInline('yeqingcheng');
  await next(1);
  await checkInline('muronglengyue');
  await expect(page.getByText(/三姝修罗场一触即发/)).toBeVisible();
  await page.getByRole('button', { name: /反客为主扣住夜倾城手腕/ }).click();
  await next(2);
  await expect(page.getByRole('button', { name: /拔剑死战 · 冰心副掌印沈无咎/ })).toBeVisible();

  // Open SwordBox: test forging, alchemy, flame & harem dual-cultivation
  await page.getByRole('button', { name: '开启太古剑匣面板' }).click();
  await page.getByRole('button', { name: '随身行囊' }).click();
  await page.getByRole('button', { name: /淬炼\(/ }).first().click();
  await page.getByRole('button', { name: '炼制' }).first().click();
  await page.getByRole('button', { name: '红颜录' }).click();
  await page.getByRole('button', { name: /编入战斗助战/ }).click();
  await page.getByRole('button', { name: /灵力双修/ }).click();
  await expect(page.locator('.harem-scene-box')).toBeVisible();
  await page.getByRole('button', { name: '收起', exact: true }).click();

  // Enter hardcore tactical BOSS battle modal and execute a turn
  await page.getByRole('button', { name: /拔剑死战 · 冰心副掌印沈无咎/ }).click();
  await expect(page.getByRole('dialog', { name: /硬核剑道对决：沈无咎/ })).toBeVisible();
  await page.getByRole('button', { name: /青云剑斩/ }).click();
  await expect(page.getByText(/第 2 回合/)).toBeVisible();
  await page.getByRole('button', { name: '暂退' }).click();
  expect(brokenImages).toEqual([]);
  expect(errors).toEqual([]);
});
