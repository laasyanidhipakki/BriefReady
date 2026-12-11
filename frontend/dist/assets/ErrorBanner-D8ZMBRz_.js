import{c as n,u as c}from"./index-CKoXD81V.js";import{j as e}from"./motion-CTFDA8B6.js";/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const a=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["line",{x1:"12",x2:"12",y1:"8",y2:"12",key:"1pkeuh"}],["line",{x1:"12",x2:"12.01",y1:"16",y2:"16",key:"4dfq90"}]],i=n("CircleAlert",a);/**
 * @license lucide-react v0.475.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const l=[["circle",{cx:"12",cy:"12",r:"10",key:"1mglay"}],["path",{d:"M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20",key:"13o1zl"}],["path",{d:"M2 12h20",key:"9i4pu4"}]],m=n("Globe",l);function y({message:r,onRetry:t}){const{t:o}=c();return r?e.jsxs("div",{role:"alert",style:{display:"flex",alignItems:"center",justifyContent:"space-between",gap:"1rem",padding:"0.9rem 1.15rem",borderRadius:"var(--radius-md)",background:"var(--accent-coral-dim)",border:"1px solid var(--accent-coral-border)",color:"var(--text-primary)",marginBottom:"1.25rem"},children:[e.jsxs("div",{style:{display:"flex",alignItems:"center",gap:"0.6rem",fontSize:"0.9rem",fontWeight:500},children:[e.jsx(i,{size:17,color:"var(--accent-coral-hover)",style:{flexShrink:0}}),e.jsx("span",{children:r})]}),t&&e.jsx("button",{type:"button",className:"btn-secondary",onClick:t,style:{padding:"0.35rem 0.85rem",fontSize:"0.8rem"},children:o("common.retry")})]}):null}export{i as C,y as E,m as G};
