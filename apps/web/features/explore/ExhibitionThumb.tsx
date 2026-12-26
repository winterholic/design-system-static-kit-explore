import type {Design} from './designs.server';
import {Thumb} from './Thumb';
import {designTarget} from './previews.server';
import {isResponsiveChat, RESPONSIVE_CHAT_PREVIEW, RESPONSIVE_CHAT_PREVIEW_TITLE} from './responsive-chat.server';

export function ExhibitionThumb({design,title}:{design:Design;title:string}){
  if(isResponsiveChat(design))return <Thumb src="/explore/team-chat/responsive/render" title={RESPONSIVE_CHAT_PREVIEW_TITLE} staticPreviewSrc={RESPONSIVE_CHAT_PREVIEW}/>;
  // 사전 생성 SVG 가 없는 추가 테마 사례는 요청 시점에 컴파일하는 preview.svg 를 쓴다.
  if(design.extended)return <Thumb src={`/explore/${design.id}/render`} staticPreviewSrc={`/explore/${design.id}/preview.svg`} title={title}/>;
  return <Thumb src={`/explore/${design.id}/render`} preview={designTarget(design)} title={title}/>;
}
