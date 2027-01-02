import {expect, test} from '@playwright/test';
import {compileBlueprint} from '@winterholic/design-system-static-kit/service';
import {resetDocument, setAppearance} from '@winterholic/design-system-static-kit/edit';

const designId = 'saas-landing~palette_pearl~mode_dark~hero_product';
// Studio는 형제 앱(소유자)이라 Explore의 링크는 소유자 origin의 절대 주소다. 형제 주소를 지정해 빌드한 환경의 값(기본은 loopback 표의 4838)을 기대한다.
const STUDIO_ORIGIN = process.env.STATIC_KIT_STUDIO_ORIGIN ?? 'http://127.0.0.1:4838';

// 옛 계약은 같은 출처의 /studio 를 열어 내보내기 파일과 비교했다. Studio가 소유자 앱으로 분리되어 Explore에서는 그 화면을 열 수 없다.
// 같은 보증을 Explore 쪽 경계에서 지킨다: 링크 인자가 Core를 거쳐 Explore가 내놓는 Blueprint·HTML과 같은 문서를 다시 만든다.
// Studio에서 열어 내려받은 파일과의 비교는 Studio 저장소의 왕복 검사가 맡는다.
test('복합 Explore 디자인의 Studio 링크 인자가 Explore가 내놓는 Blueprint·HTML과 같은 문서를 만든다', async ({page, request}) => {
  const blueprintResponse = await request.get(`/explore/${designId}/blueprint.json`);
  const htmlResponse = await request.get(`/explore/${designId}/render`);
  expect(blueprintResponse.status()).toBe(200);
  expect(htmlResponse.status()).toBe(200);
  const blueprint = await blueprintResponse.json();
  const html = await htmlResponse.text();
  expect(blueprint.palette).toBe('pearl');
  expect(blueprint.mode).toBe('dark');
  expect(blueprint.tree.children.find(node => node.type === 'hero')?.variant).toBe('product');

  await page.goto(`/explore/${designId}`);
  const open = page.getByRole('link', {name: 'Studio에서 열기'});
  await expect(open).toHaveAttribute('href', `${STUDIO_ORIGIN}/studio?template=saas-landing&palette=pearl&mode=dark&layout=hero:product`);

  const args = new URL(await open.getAttribute('href')).searchParams;
  const [slot, value] = args.get('layout').split(':');
  const made = resetDocument(null, {template: args.get('template'), palette: args.get('palette'), layout: {[slot]: value}, discard: true});
  expect(made.ok).toBe(true);
  const moded = setAppearance(made.doc, {mode: args.get('mode')});
  expect(moded.ok).toBe(true);
  expect(moded.doc).toEqual(blueprint);
  const compiled = compileBlueprint(moded.doc, {include: ['html']});
  expect(compiled.ok).toBe(true);
  expect(compiled.value.html).toBe(html);
});
