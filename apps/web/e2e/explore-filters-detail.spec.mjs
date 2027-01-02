import {expect, test} from '@playwright/test';
import {optionStates, pick, valueOf} from './helpers/select.mjs';

// 모노리스 시절 이 파일(explore-components-home)은 홈 화면, Components 명세·미리보기 런타임, QA 조합 보기까지 함께 검사했다.
// 분리 뒤 그 경로(/components, /dev/qa 본문)는 소유 저장소(Components·QA)에 있고 거기에 같은 검사가 따로 있다. Explore에서는 404이거나 소유자 origin으로 넘어가므로
// 여기에는 Explore가 소유한 계약(홈 → /explore, 필터 복원, 상세의 컴파일 바이트·Studio 소유자 링크, /combos 위임)만 남긴다.
const QA_ORIGIN = process.env.STATIC_KIT_QA_ORIGIN ?? 'http://127.0.0.1:4840';
const STUDIO_ORIGIN = process.env.STATIC_KIT_STUDIO_ORIGIN ?? 'http://127.0.0.1:4838';
// 후보(/explore/exhibits/*)는 컴파일된 디자인 사례가 아니라 검수 대기 작품이라 제외한다.
const DESIGN_CARD = 'a[href^="/explore/"]:not([href="/explore/combos"]):not([href="/explore/materials"]):not([href^="/explore/exhibits"])';

test('홈과 Explore 필터는 URL에 남고 뒤로 가기·새로고침에서 복원된다', async ({page}) => {
  // 홈은 Explore 목록으로 307이다(옛 홈 화면은 이 저장소에 없다).
  expect((await page.request.get('/', {maxRedirects: 0})).headers().location).toBe('/explore');
  await page.goto('/explore');
  const type = page.getByRole('combobox', {name: '페이지 유형'});
  const first = (await optionStates(page, type)).find(o => o.value);
  await pick(page, type, first.value);
  await expect(page).toHaveURL(/type=/);
  const selected = await valueOf(type);
  const design = page.locator(DESIGN_CARD).first();
  if (await design.count()) {
    // 클라이언트 이동이 끝나기 전에 뒤로 가면 history 의 앞 항목(홈)으로 가 버린다. 상세에 닿은 뒤에 돌아온다.
    await design.click();
    await expect(page).toHaveURL(/\/explore\/(?!combos)[^/?]+$/);
    await page.goBack();
    await expect(page).toHaveURL(/\/explore\?.*type=/);
  }
  await expect(type).toHaveAttribute('data-value', selected);
  await page.reload();
  await expect(page.getByRole('combobox', {name: '페이지 유형'})).toHaveAttribute('data-value', selected);
  await page.getByRole('button', {name: '초기화'}).click();
  await expect(page).toHaveURL(/\/explore$/);
});

test('Explore 상세는 컴파일 바이트와 Blueprint 및 Studio 계약을 제공하고 존재하지 않는 ID는 404', async ({page, request}) => {
  await page.goto('/explore');
  // /explore/materials 는 재료 비교 입구이고 /explore/combos 는 조합 탐색기다. 컴파일된 디자인 사례 카드만 고른다.
  const card = page.locator(DESIGN_CARD).first();
  const href = await card.getAttribute('href');
  const detail = await request.get(href);
  const html = await request.get(`${href}/render`);
  const blueprint = await request.get(`${href}/blueprint.json`);
  expect(detail.status()).toBe(200);
  expect(html.status()).toBe(200);
  expect(blueprint.status()).toBe(200);
  await page.goto(href);
  await expect(page.getByRole('link', {name: 'Studio에서 열기'})).toHaveAttribute('href', new RegExp('^' + STUDIO_ORIGIN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '/studio\\?template='));
  const studioUrl = new URL(await page.getByRole('link', {name: 'Studio에서 열기'}).getAttribute('href'), 'http://localhost');
  expect(studioUrl.searchParams.get('template')).toBe(href.split('/').at(-1).split('~')[0]);
  await expect(page.getByRole('link', {name: /전체 화면/})).toBeVisible();
  expect((await request.get('/explore/not-a-design')).status()).toBe(404);
});

test('/combos 는 쿼리를 그대로 보존해 QA 소유자 origin으로 307 위임한다', async ({page, request}) => {
  const query = 'c=saas-landing&theme=aurora&q=%ED%95%9C%EA%B8%80&exp=1&ps=24&p=2';
  const redirect = await request.get(`/combos/?${query}`, {maxRedirects: 0});
  expect(redirect.status()).toBe(307);
  expect(redirect.headers().location).toBe(`${QA_ORIGIN}/dev/qa/combos?${query}`);
});
