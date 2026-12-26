import 'server-only';
import Link from 'next/link';
import type {ComponentProps} from 'react';
import {ButtonLink} from '@/ui';
import {appHref} from './owner-route.mjs';
export const ownerOrigins={color:process.env.STATIC_KIT_COLOR_ORIGIN,typography:process.env.STATIC_KIT_TYPOGRAPHY_ORIGIN,foundations:process.env.STATIC_KIT_FOUNDATIONS_ORIGIN,components:process.env.STATIC_KIT_COMPONENTS_ORIGIN,'data-viz':process.env.STATIC_KIT_DATA_VIZ_ORIGIN,layout:process.env.STATIC_KIT_LAYOUT_ORIGIN,studio:process.env.STATIC_KIT_STUDIO_ORIGIN,developer:process.env.STATIC_KIT_DEVELOPER_ORIGIN,qa:process.env.STATIC_KIT_QA_ORIGIN};
export const exploreHref=(href:string):string|null=>appHref(href,ownerOrigins);
export function OwnerLink({href,children,className,...props}:Omit<ComponentProps<typeof Link>,'href'>&{href:string}){
 const target=exploreHref(href);
 return target?<Link href={target} {...props} className={className} prefetch={false}>{children}</Link>:<span className={className} aria-disabled="true" data-handoff-unavailable title="연결할 작업 공간이 아직 설정되지 않았습니다.">{children}<small> · 연결 미설정</small></span>;
}
export function OwnerButtonLink({href,children,...props}:ComponentProps<typeof ButtonLink>){
 const target=exploreHref(href);
 return target?<ButtonLink {...props} href={target} external={target.startsWith('http')||props.external}>{children}</ButtonLink>:<span aria-disabled="true" data-handoff-unavailable>{children}<small> · 연결 미설정</small></span>;
}
