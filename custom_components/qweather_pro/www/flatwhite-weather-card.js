/*! Flatwhite weather card for Home Assistant — extracted from flatwhite-ha (MIT, Copyright (c) 2026 Fabio Petriccione). Standalone Lit reimplementation. */
var j=globalThis,K=j.ShadowRoot&&(j.ShadyCSS===void 0||j.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Ce=Symbol(),qe=new WeakMap,V=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==Ce)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o,t=this.t;if(K&&e===void 0){let i=t!==void 0&&t.length===1;i&&(e=qe.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&qe.set(t,e))}return e}toString(){return this.cssText}},Q=s=>new V(typeof s=="string"?s:s+"",void 0,Ce);var Pe=(s,e)=>{if(K)s.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(let t of e){let i=document.createElement("style"),a=j.litNonce;a!==void 0&&i.setAttribute("nonce",a),i.textContent=t.cssText,s.appendChild(i)}},ne=K?s=>s:s=>s instanceof CSSStyleSheet?(e=>{let t="";for(let i of e.cssRules)t+=i.cssText;return Q(t)})(s):s;var{is:dt,defineProperty:pt,getOwnPropertyDescriptor:ht,getOwnPropertyNames:ut,getOwnPropertySymbols:ft,getPrototypeOf:gt}=Object,G=globalThis,Me=G.trustedTypes,mt=Me?Me.emptyScript:"",wt=G.reactiveElementPolyfillSupport,D=(s,e)=>s,re={toAttribute(s,e){switch(e){case Boolean:s=s?mt:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,e){let t=s;switch(e){case Boolean:t=s!==null;break;case Number:t=s===null?null:Number(s);break;case Object:case Array:try{t=JSON.parse(s)}catch{t=null}}return t}},Le=(s,e)=>!dt(s,e),Te={attribute:!0,type:String,converter:re,reflect:!1,useDefault:!1,hasChanged:Le};Symbol.metadata??=Symbol("metadata"),G.litPropertyMetadata??=new WeakMap;var E=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=Te){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){let i=Symbol(),a=this.getPropertyDescriptor(e,i,t);a!==void 0&&pt(this.prototype,e,a)}}static getPropertyDescriptor(e,t,i){let{get:a,set:n}=ht(this.prototype,e)??{get(){return this[t]},set(o){this[t]=o}};return{get:a,set(o){let l=a?.call(this);n?.call(this,o),this.requestUpdate(e,l,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??Te}static _$Ei(){if(this.hasOwnProperty(D("elementProperties")))return;let e=gt(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(D("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(D("properties"))){let t=this.properties,i=[...ut(t),...ft(t)];for(let a of i)this.createProperty(a,t[a])}let e=this[Symbol.metadata];if(e!==null){let t=litPropertyMetadata.get(e);if(t!==void 0)for(let[i,a]of t)this.elementProperties.set(i,a)}this._$Eh=new Map;for(let[t,i]of this.elementProperties){let a=this._$Eu(t,i);a!==void 0&&this._$Eh.set(a,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){let t=[];if(Array.isArray(e)){let i=new Set(e.flat(1/0).reverse());for(let a of i)t.unshift(ne(a))}else e!==void 0&&t.push(ne(e));return t}static _$Eu(e,t){let i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){let e=new Map,t=this.constructor.elementProperties;for(let i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){let e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Pe(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){let i=this.constructor.elementProperties.get(e),a=this.constructor._$Eu(e,i);if(a!==void 0&&i.reflect===!0){let n=(i.converter?.toAttribute!==void 0?i.converter:re).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(a):this.setAttribute(a,n),this._$Em=null}}_$AK(e,t){let i=this.constructor,a=i._$Eh.get(e);if(a!==void 0&&this._$Em!==a){let n=i.getPropertyOptions(a),o=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:re;this._$Em=a;let l=o.fromAttribute(t,n.type);this[a]=l??this._$Ej?.get(a)??l,this._$Em=null}}requestUpdate(e,t,i,a=!1,n){if(e!==void 0){let o=this.constructor;if(a===!1&&(n=this[e]),i??=o.getPropertyOptions(e),!((i.hasChanged??Le)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(o._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:a,wrapped:n},o){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,o??t??this[e]),n!==!0||o!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),a===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}let e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[a,n]of this._$Ep)this[a]=n;this._$Ep=void 0}let i=this.constructor.elementProperties;if(i.size>0)for(let[a,n]of i){let{wrapped:o}=n,l=this[a];o!==!0||this._$AL.has(a)||l===void 0||this.C(a,void 0,n,l)}}let e=!1,t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};E.elementStyles=[],E.shadowRootOptions={mode:"open"},E[D("elementProperties")]=new Map,E[D("finalized")]=new Map,wt?.({ReactiveElement:E}),(G.reactiveElementVersions??=[]).push("2.1.2");var ue=globalThis,ze=s=>s,Y=ue.trustedTypes,Re=Y?Y.createPolicy("lit-html",{createHTML:s=>s}):void 0,We="$lit$",P=`lit$${Math.random().toFixed(9).slice(2)}$`,Fe="?"+P,bt=`<${Fe}>`,R=document,O=()=>R.createComment(""),W=s=>s===null||typeof s!="object"&&typeof s!="function",fe=Array.isArray,yt=s=>fe(s)||typeof s?.[Symbol.iterator]=="function",oe=`[ 	
\f\r]`,N=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,He=/-->/g,Ie=/>/g,L=RegExp(`>|${oe}(?:([^\\s"'>=/]+)(${oe}*=${oe}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),De=/'/g,Ne=/"/g,Ue=/^(?:script|style|textarea|title)$/i,ge=s=>(e,...t)=>({_$litType$:s,strings:e,values:t}),d=ge(1),Gt=ge(2),Yt=ge(3),q=Symbol.for("lit-noChange"),h=Symbol.for("lit-nothing"),Oe=new WeakMap,z=R.createTreeWalker(R,129);function Be(s,e){if(!fe(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return Re!==void 0?Re.createHTML(e):e}var vt=(s,e)=>{let t=s.length-1,i=[],a,n=e===2?"<svg>":e===3?"<math>":"",o=N;for(let l=0;l<t;l++){let r=s[l],p,u,c=-1,g=0;for(;g<r.length&&(o.lastIndex=g,u=o.exec(r),u!==null);)g=o.lastIndex,o===N?u[1]==="!--"?o=He:u[1]!==void 0?o=Ie:u[2]!==void 0?(Ue.test(u[2])&&(a=RegExp("</"+u[2],"g")),o=L):u[3]!==void 0&&(o=L):o===L?u[0]===">"?(o=a??N,c=-1):u[1]===void 0?c=-2:(c=o.lastIndex-u[2].length,p=u[1],o=u[3]===void 0?L:u[3]==='"'?Ne:De):o===Ne||o===De?o=L:o===He||o===Ie?o=N:(o=L,a=void 0);let m=o===L&&s[l+1].startsWith("/>")?" ":"";n+=o===N?r+bt:c>=0?(i.push(p),r.slice(0,c)+We+r.slice(c)+P+m):r+P+(c===-2?l:m)}return[Be(s,n+(s[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),i]},F=class s{constructor({strings:e,_$litType$:t},i){let a;this.parts=[];let n=0,o=0,l=e.length-1,r=this.parts,[p,u]=vt(e,t);if(this.el=s.createElement(p,i),z.currentNode=this.el.content,t===2||t===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(a=z.nextNode())!==null&&r.length<l;){if(a.nodeType===1){if(a.hasAttributes())for(let c of a.getAttributeNames())if(c.endsWith(We)){let g=u[o++],m=a.getAttribute(c).split(P),w=/([.?@])?(.*)/.exec(g);r.push({type:1,index:n,name:w[2],strings:m,ctor:w[1]==="."?ce:w[1]==="?"?de:w[1]==="@"?pe:I}),a.removeAttribute(c)}else c.startsWith(P)&&(r.push({type:6,index:n}),a.removeAttribute(c));if(Ue.test(a.tagName)){let c=a.textContent.split(P),g=c.length-1;if(g>0){a.textContent=Y?Y.emptyScript:"";for(let m=0;m<g;m++)a.append(c[m],O()),z.nextNode(),r.push({type:2,index:++n});a.append(c[g],O())}}}else if(a.nodeType===8)if(a.data===Fe)r.push({type:2,index:n});else{let c=-1;for(;(c=a.data.indexOf(P,c+1))!==-1;)r.push({type:7,index:n}),c+=P.length-1}n++}}static createElement(e,t){let i=R.createElement("template");return i.innerHTML=e,i}};function H(s,e,t=s,i){if(e===q)return e;let a=i!==void 0?t._$Co?.[i]:t._$Cl,n=W(e)?void 0:e._$litDirective$;return a?.constructor!==n&&(a?._$AO?.(!1),n===void 0?a=void 0:(a=new n(s),a._$AT(s,t,i)),i!==void 0?(t._$Co??=[])[i]=a:t._$Cl=a),a!==void 0&&(e=H(s,a._$AS(s,e.values),a,i)),e}var le=class{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){let{el:{content:t},parts:i}=this._$AD,a=(e?.creationScope??R).importNode(t,!0);z.currentNode=a;let n=z.nextNode(),o=0,l=0,r=i[0];for(;r!==void 0;){if(o===r.index){let p;r.type===2?p=new U(n,n.nextSibling,this,e):r.type===1?p=new r.ctor(n,r.name,r.strings,this,e):r.type===6&&(p=new he(n,this,e)),this._$AV.push(p),r=i[++l]}o!==r?.index&&(n=z.nextNode(),o++)}return z.currentNode=R,a}p(e){let t=0;for(let i of this._$AV)i!==void 0&&(i.strings!==void 0?(i._$AI(e,i,t),t+=i.strings.length-2):i._$AI(e[t])),t++}},U=class s{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,i,a){this.type=2,this._$AH=h,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=i,this.options=a,this._$Cv=a?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode,t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=H(this,e,t),W(e)?e===h||e==null||e===""?(this._$AH!==h&&this._$AR(),this._$AH=h):e!==this._$AH&&e!==q&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):yt(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==h&&W(this._$AH)?this._$AA.nextSibling.data=e:this.T(R.createTextNode(e)),this._$AH=e}$(e){let{values:t,_$litType$:i}=e,a=typeof i=="number"?this._$AC(e):(i.el===void 0&&(i.el=F.createElement(Be(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===a)this._$AH.p(t);else{let n=new le(a,this),o=n.u(this.options);n.p(t),this.T(o),this._$AH=n}}_$AC(e){let t=Oe.get(e.strings);return t===void 0&&Oe.set(e.strings,t=new F(e)),t}k(e){fe(this._$AH)||(this._$AH=[],this._$AR());let t=this._$AH,i,a=0;for(let n of e)a===t.length?t.push(i=new s(this.O(O()),this.O(O()),this,this.options)):i=t[a],i._$AI(n),a++;a<t.length&&(this._$AR(i&&i._$AB.nextSibling,a),t.length=a)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){let i=ze(e).nextSibling;ze(e).remove(),e=i}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}},I=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,i,a,n){this.type=1,this._$AH=h,this._$AN=void 0,this.element=e,this.name=t,this._$AM=a,this.options=n,i.length>2||i[0]!==""||i[1]!==""?(this._$AH=Array(i.length-1).fill(new String),this.strings=i):this._$AH=h}_$AI(e,t=this,i,a){let n=this.strings,o=!1;if(n===void 0)e=H(this,e,t,0),o=!W(e)||e!==this._$AH&&e!==q,o&&(this._$AH=e);else{let l=e,r,p;for(e=n[0],r=0;r<n.length-1;r++)p=H(this,l[i+r],t,r),p===q&&(p=this._$AH[r]),o||=!W(p)||p!==this._$AH[r],p===h?e=h:e!==h&&(e+=(p??"")+n[r+1]),this._$AH[r]=p}o&&!a&&this.j(e)}j(e){e===h?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}},ce=class extends I{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===h?void 0:e}},de=class extends I{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==h)}},pe=class extends I{constructor(e,t,i,a,n){super(e,t,i,a,n),this.type=5}_$AI(e,t=this){if((e=H(this,e,t,0)??h)===q)return;let i=this._$AH,a=e===h&&i!==h||e.capture!==i.capture||e.once!==i.once||e.passive!==i.passive,n=e!==h&&(i===h||a);a&&this.element.removeEventListener(this.name,this,i),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}},he=class{constructor(e,t,i){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(e){H(this,e)}};var xt=ue.litHtmlPolyfillSupport;xt?.(F,U),(ue.litHtmlVersions??=[]).push("3.3.3");var je=(s,e,t)=>{let i=t?.renderBefore??e,a=i._$litPart$;if(a===void 0){let n=t?.renderBefore??null;i._$litPart$=a=new U(e.insertBefore(O(),n),n,void 0,t??{})}return a._$AI(s),a};var me=globalThis,k=class extends E{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){let t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=je(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return q}};k._$litElement$=!0,k.finalized=!0,me.litElementHydrateSupport?.({LitElement:k});var $t=me.litElementPolyfillSupport;$t?.({LitElement:k});(me.litElementVersions??=[]).push("4.2.2");var Ve={ATTRIBUTE:1,CHILD:2,PROPERTY:3,BOOLEAN_ATTRIBUTE:4,EVENT:5,ELEMENT:6},Ke=s=>(...e)=>({_$litDirective$:s,values:e}),X=class{constructor(e){}get _$AU(){return this._$AM._$AU}_$AT(e,t,i){this._$Ct=e,this._$AM=t,this._$Ci=i}_$AS(e,t){return this.update(e,t)}update(e,t){return this.render(...t)}};var Qe="important",kt=" !"+Qe,y=Ke(class extends X{constructor(s){if(super(s),s.type!==Ve.ATTRIBUTE||s.name!=="style"||s.strings?.length>2)throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.")}render(s){return Object.keys(s).reduce((e,t)=>{let i=s[t];return i==null?e:e+`${t=t.includes("-")?t:t.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g,"-$&").toLowerCase()}:${i};`},"")}update(s,[e]){let{style:t}=s.element;if(this.ft===void 0)return this.ft=new Set(Object.keys(e)),this.render(e);for(let i of this.ft)e[i]==null&&(this.ft.delete(i),i.includes("-")?t.removeProperty(i):t[i]=null);for(let i in e){let a=e[i];if(a!=null){this.ft.add(i);let n=typeof a=="string"&&a.endsWith(kt);i.includes("-")||n?t.setProperty(i,n?a.slice(0,-11):a,n?Qe:""):t[i]=a}}return q}});var Ge=`:host { display: block; height: 100%; container-type: inline-size; font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display", "Segoe UI", sans-serif; -webkit-font-smoothing: antialiased; }
* { box-sizing: border-box; }
button { font: inherit; color: inherit; cursor: pointer; }
button:focus-visible { outline: 3px solid var(--focus); outline-offset: 3px; }
[hidden] { display: none !important; }

.weather {
  height: 100%;
  display: grid;
  grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
  gap: 22px 28px;
  padding: 24px 26px;
  min-width: 0;
}
.left { display: flex; flex-direction: column; gap: 16px; min-width: 0; }

/* Now */
.now { -webkit-appearance: none; appearance: none; border: 0; background: none; padding: 0; text-align: left; display: flex; align-items: center; gap: 18px; border-radius: 22px; }
.glyph { width: 84px; height: 84px; flex: none; display: grid; place-items: center; color: var(--tint); filter: drop-shadow(0 8px 18px color-mix(in srgb, var(--tint) 55%, transparent)); }
.glyph ha-icon { --mdc-icon-size: 76px; }
.reading { display: grid; min-width: 0; }
.temp { font-size: 64px; line-height: .95; font-weight: 300; letter-spacing: -.05em; font-variant-numeric: tabular-nums; }
.cond { font-size: 18px; font-weight: 650; letter-spacing: -.02em; margin-top: 6px; }
.range { font-size: 14px; font-weight: 600; color: var(--muted); margin-top: 2px; white-space: pre; font-variant-numeric: tabular-nums; }

.facts { display: flex; flex-wrap: nowrap; gap: 8px; min-width: 0; overflow-x: auto; scrollbar-width: none; }
.facts::-webkit-scrollbar { display: none; }
.facts.dragging, .hours.dragging { cursor: grabbing; user-select: none; -webkit-user-select: none; }
.fact { display: inline-flex; flex: none; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; padding: 7px 12px 7px 9px; border-radius: 999px; background: var(--well); box-shadow: inset 0 0 0 1px var(--rim-low); font-variant-numeric: tabular-nums; white-space: nowrap; }
.fact ha-icon { --mdc-icon-size: 17px; color: var(--muted); transition: transform .6s cubic-bezier(.16, 1, .3, 1); }

/* Hours */
.hours { margin-top: auto; display: grid; grid-auto-flow: column; grid-auto-columns: minmax(46px, 1fr); gap: 2px; overflow-x: auto; scrollbar-width: none; padding: 12px 6px; border-radius: 22px; background: var(--well); box-shadow: inset 0 0 0 1px var(--rim-low); }
.hours::-webkit-scrollbar { display: none; }
/* More hours than fit: fade the edge they continue past, so the strip reads as scrollable, not cut off. */
.hours[data-more~='right'] { -webkit-mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent); mask-image: linear-gradient(to right, #000 calc(100% - 36px), transparent); }
.hours[data-more~='left'] { -webkit-mask-image: linear-gradient(to left, #000 calc(100% - 36px), transparent); mask-image: linear-gradient(to left, #000 calc(100% - 36px), transparent); }
.hours[data-more~='left'][data-more~='right'] { -webkit-mask-image: linear-gradient(to right, transparent, #000 36px, #000 calc(100% - 36px), transparent); mask-image: linear-gradient(to right, transparent, #000 36px, #000 calc(100% - 36px), transparent); }
.hour { display: grid; justify-items: center; gap: 4px; font-variant-numeric: tabular-nums; }
.htime { font-size: 12px; font-weight: 600; color: var(--muted); }
.hour:first-child .htime { color: var(--fg); }
.hglyph { color: var(--tint); min-height: 24px; display: grid; place-items: center; }
.hglyph ha-icon { --mdc-icon-size: 24px; }
.rain { font-size: 11.5px; font-weight: 700; color: var(--water); min-height: 13px; }
.htemp { font-size: 15px; font-weight: 650; }

/* Days */
.days { display: grid; align-content: center; gap: 4px; min-width: 0; }
.day { display: grid; grid-template-columns: 52px 30px 44px 30px minmax(60px, 1fr) 30px; align-items: center; gap: 8px; padding: 8px 4px; font-variant-numeric: tabular-nums; }
.day + .day { border-top: 1px solid var(--rim-low); }
.dname { font-size: 15px; font-weight: 650; }
.dglyph { color: var(--tint); display: grid; place-items: center; }
.dglyph ha-icon { --mdc-icon-size: 24px; }
.drain { font-size: 12px; font-weight: 700; color: var(--water); }
.dlow { font-size: 15px; font-weight: 600; color: var(--muted); text-align: right; }
.dhigh { font-size: 15px; font-weight: 650; }
.bar { position: relative; height: 6px; border-radius: 999px; background: var(--track); }
.fill { position: absolute; top: 0; bottom: 0; border-radius: 999px; box-shadow: 0 0 10px -2px rgba(255, 255, 255, .5); }
.dot { position: absolute; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px var(--glass-strong), 0 1px 4px rgba(0, 0, 0, .3); }

@container (max-width: 640px) {
  .weather { grid-template-columns: 1fr; }
  .hours { margin-top: 0; }
}
@container (max-width: 380px) {
  .temp { font-size: 52px; }
  .glyph { width: 64px; height: 64px; }
  .glyph ha-icon { --mdc-icon-size: 58px; }
  .day { grid-template-columns: 44px 26px 36px 26px minmax(40px, 1fr) 26px; gap: 6px; }
}
`;var Ye=`/*
 * Flatwhite Liquid Glass: the shared material, appended after every card's own CSS.
 * Glass is a lens over the backdrop: blur + saturation, a faint body tint,
 * and a specular rim that is brightest where the light comes from (top-left).
 */

.light, .glass.light, .signature.light {
  --fg: #12161d;
  --muted: #434b58;
  --glass: rgba(255, 255, 255, .46);
  --glass-strong: rgba(255, 255, 255, .7);
  --well: rgba(255, 255, 255, .42);
  --well-hover: rgba(255, 255, 255, .62);
  --raised: rgba(255, 255, 255, .86);
  --rim: rgba(255, 255, 255, .95);
  --rim-soft: rgba(255, 255, 255, .5);
  --rim-low: rgba(255, 255, 255, .2);
  --drop: rgba(70, 20, 10, .32);
  --contact: rgba(60, 20, 10, .16);
  --thick: rgba(255, 255, 255, .16);
  --spec: rgba(255, 255, 255, .42);
  --sheen: rgba(255, 255, 255, .18);
  --bevel-hi: rgba(255, 255, 255, .95);
  --bevel-lo: rgba(40, 30, 20, .1);
  --reflect: rgba(255, 255, 255, .22);
  --border: rgba(255, 255, 255, .55);
  --panel: var(--glass);
  --track: rgba(20, 26, 36, .1);
  --slider: #ffffff;
  --active: #ffb648;
  --active-fg: #2b1a02;
  --glow: rgba(255, 170, 60, .55);
  --primary: #12161d;
  --primary-fg: #ffffff;
  --focus: #0a6cdf;
  --ok: #1f7a3d;
  --warn: #a3321f;
  --water: #2f7fe0;
  --map: rgba(255, 255, 255, .3);
  --face: var(--glass);
  --line: var(--rim-low);
  --success: #1f7a3d;
  --warning: #8a5d05;
  --danger: #a3321f;
  --wheel: #23272d;
  --shadow: rgba(0, 0, 0, .18);
}

.dark, .glass.dark, .signature.dark {
  --fg: #faf3ec;
  --muted: rgba(240, 226, 212, .72);
  --glass: rgba(40, 29, 23, .5);
  --glass-strong: rgba(66, 50, 41, .66);
  --well: rgba(255, 238, 220, .09);
  --well-hover: rgba(255, 238, 220, .16);
  --raised: rgba(255, 236, 216, .2);
  --rim: rgba(255, 255, 255, .42);
  --rim-soft: rgba(255, 255, 255, .2);
  --rim-low: rgba(255, 255, 255, .09);
  --drop: rgba(0, 0, 0, .55);
  --contact: rgba(0, 0, 0, .4);
  --thick: rgba(255, 255, 255, .05);
  --spec: rgba(255, 255, 255, .13);
  --sheen: rgba(255, 255, 255, .05);
  --bevel-hi: rgba(255, 255, 255, .38);
  --bevel-lo: rgba(0, 0, 0, .35);
  --reflect: rgba(255, 255, 255, .1);
  --border: rgba(255, 255, 255, .14);
  --panel: var(--glass);
  --track: rgba(255, 236, 216, .13);
  --slider: rgba(255, 255, 255, .92);
  --active: #ffbf5e;
  --active-fg: #2b1a02;
  --glow: rgba(255, 176, 70, .45);
  --primary: #faf3ec;
  --primary-fg: #24170f;
  --focus: #7cb6ff;
  --ok: #7fd39a;
  --warn: #ffab98;
  --water: #7ab6ff;
  --map: rgba(255, 255, 255, .06);
  --face: var(--glass);
  --line: var(--rim-low);
  --success: #7fd39a;
  --warning: #f1c56f;
  --danger: #ffab98;
  --wheel: #0f1216;
  --shadow: rgba(0, 0, 0, .45);
}

/* The panel material: a slab of glass lit by one light (see light.ts).
 * Layers, back to front: tinted lens (blur + saturation) \u2192 edge thickness glow \u2192 specular
 * hotspot where the light falls (::after) \u2192 rim brightest on the side facing the light (::before).
 * Shadows fall away from the light: a tight contact shadow and a wide, soft ambient one. */
.tv, .vacuum, .dishwasher, .printer, .network, .energy, .tesla, .weather, .camera, ha-card.coffee {
  position: relative;
  isolation: isolate;
  color: var(--fg);
  background: var(--glass);
  -webkit-backdrop-filter: blur(26px) saturate(190%) brightness(1.04);
  backdrop-filter: blur(26px) saturate(190%) brightness(1.04);
  border: 0;
  border-radius: 34px;
  box-shadow:
    inset 0 0 0 1px var(--rim-low),
    inset calc(var(--sx, 0) * 2.5px) calc(var(--sy, 1) * 2.5px) 2px -1px var(--bevel-hi),
    inset calc(var(--sx, 0) * -3px) calc(var(--sy, 1) * -3px) 6px -2px var(--bevel-lo),
    inset 0 0 26px var(--thick),
    calc(var(--sx, 0) * 4px) calc(var(--sy, 1) * 4px + 3px) 8px -2px var(--contact),
    calc(var(--sx, 0) * 16px) calc(var(--sy, 1) * 16px + 12px) 26px -10px var(--contact),
    calc(var(--sx, 0) * 34px) calc(var(--sy, 1) * 34px + 30px) 70px -20px var(--drop);
}
.tv::before, .vacuum::before, .dishwasher::before, .printer::before, .network::before, .energy::before, .tesla::before, .weather::before, .camera::before, ha-card.coffee::before {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  padding: 1.6px;
  background: conic-gradient(from calc(var(--ang, 315deg) - 90deg),
    var(--rim-low) 0deg, var(--rim) 62deg, var(--rim) 118deg, var(--rim-low) 175deg,
    transparent 215deg, var(--rim-low) 290deg, var(--rim-soft) 330deg, var(--rim-low) 360deg);
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
  mask-composite: exclude;
  pointer-events: none;
  z-index: 3;
}
.tv::after, .vacuum::after, .dishwasher::after, .printer::after, .network::after, .energy::after, .tesla::after, .weather::after, .camera::after, ha-card.coffee::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  pointer-events: none;
  z-index: 0;
  background:
    radial-gradient(440px circle at var(--px, 20%) var(--py, -30%), var(--spec) 0%, transparent 60%),
    linear-gradient(180deg, var(--sheen) 0%, transparent 34%);
  mix-blend-mode: normal;
}
.tv > *, .vacuum > *, .dishwasher > *, .printer > *, .network > *, .energy > *, .tesla > *, .weather > *, .camera > *, ha-card.coffee > * { position: relative; z-index: 1; }
.tv > .error, .vacuum > .error, .dishwasher > .error, .printer > .error, .tesla > .error { position: relative; }

/* Product photos stand on a faint glossy floor. They never move. */
.car img, .dishwasher .product {
  -webkit-box-reflect: below 2px linear-gradient(transparent 80%, var(--reflect));
}

/* Wells, chips and segmented groups: glass on glass, lighter and flatter. */
.chip, .program, .app, .modes, .options, .source, .secondary, .segmented {
  box-shadow: inset 0 0 0 1px var(--rim-low), inset 0 1px 0 var(--rim-low);
}
.chip, .program, .app, .source, .secondary { background: var(--well); }
.program, .app, .chip { border-radius: 999px; }
@media (hover: hover) { .program:hover:not(:disabled), .app:hover:not(:disabled), .secondary:hover:not(:disabled) { background: var(--well-hover); } }
.program.selected, .app.selected {
  background: var(--active); color: var(--active-fg);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .55), 0 6px 18px -8px var(--glow);
}
.modes, .options { background: var(--well); border-radius: 999px; }
.options { border-radius: 24px; }
.mode, .option { border-radius: 999px; }
.mode.selected, .option.selected { background: var(--raised); color: var(--fg); box-shadow: inset 0 1px 0 var(--rim-soft), 0 4px 12px -6px var(--drop); }
.source { border-radius: 999px; }

/* Round glass buttons. */
.round, .power, .icon-button {
  border: 0;
  background: var(--well);
  color: var(--fg);
  box-shadow: inset 0 1px 0 var(--rim-soft), inset 0 0 0 1px var(--rim-low);
}
@media (hover: hover) { .round:hover:not(:disabled), .power:hover:not(:disabled), .icon-button:hover:not(:disabled) { background: var(--well-hover); } }
.power.active, .power.on {
  background: var(--active); color: var(--active-fg);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, .6), 0 8px 22px -8px var(--glow);
}

/* Capsule buttons. */
.primary, .secondary { border-radius: 999px; }
.primary { box-shadow: inset 0 1px 0 rgba(255, 255, 255, .22), 0 10px 22px -12px var(--drop); }

/* Pill sliders: a thick capsule that fills, no thumb. --v is kept in sync by fillRanges(). */
input[type=range] {
  -webkit-appearance: none;
  appearance: none;
  height: var(--h, 30px);
  border-radius: 999px;
  margin: 0;
  cursor: pointer;
  background: linear-gradient(90deg, var(--fill, var(--slider)) 0 var(--v, 0%), var(--track) var(--v, 0%) 100%);
  box-shadow: inset 0 0 0 1px var(--rim-low), inset 0 1px 2px rgba(0, 0, 0, .06);
  accent-color: var(--fg);
}
input[type=range]::-webkit-slider-runnable-track { height: var(--h, 30px); background: transparent; border: 0; }
input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; appearance: none; width: 2px; height: var(--h, 30px); background: transparent; border: 0; box-shadow: none; }
input[type=range]::-moz-range-track { height: var(--h, 30px); background: transparent; border: 0; }
input[type=range]::-moz-range-thumb { width: 0; height: 0; border: 0; background: transparent; }

h2 { letter-spacing: -.022em; }
::selection { background: var(--active); color: var(--active-fg); }

@media (prefers-reduced-motion: no-preference) {
  .round, .power, .icon-button, .chip, .program, .app, .option, .mode, .primary, .secondary {
    transition: background-color .25s cubic-bezier(.2, .8, .2, 1), color .25s, box-shadow .35s cubic-bezier(.2, .8, .2, 1), transform .2s;
  }
  button:active:not(:disabled) { transform: scale(.96); }
}

/* Accessibility settings (System Settings \u2192 Accessibility \u2192 Display).
 * Reduce transparency: the glass turns frosted-solid, so text never sits on a busy backdrop.
 * Increase contrast: near-solid panels, darker secondary text and a defined edge. */
@media (prefers-reduced-transparency: reduce) {
  .light, .glass.light, .signature.light { --glass: rgba(246, 242, 237, .97); --glass-strong: rgba(250, 247, 243, .98); --well: rgba(20, 26, 36, .05); }
  .dark, .glass.dark, .signature.dark { --glass: rgba(41, 30, 24, .97); --glass-strong: rgba(48, 36, 29, .98); --well: rgba(255, 255, 255, .06); }
  .tv, .vacuum, .dishwasher, .printer, .network, .energy, .tesla, .weather, .camera, ha-card.coffee { -webkit-backdrop-filter: none; backdrop-filter: none; }
}
/* Reduced effects (\`effects: reduced\`, forwarded from the home card): the frosted-solid material
 * above, and flat panels. Backdrop blur and the layered outset shadows are re-rasterised on every
 * scroll frame, which is what makes weak GPUs stutter; one inset rim keeps the edge for free. */
:host([effects="reduced"]) .light, :host([effects="reduced"]) .glass.light, :host([effects="reduced"]) .signature.light { --glass: rgba(246, 242, 237, .97); --glass-strong: rgba(250, 247, 243, .98); --well: rgba(20, 26, 36, .05); }
:host([effects="reduced"]) .dark, :host([effects="reduced"]) .glass.dark, :host([effects="reduced"]) .signature.dark { --glass: rgba(41, 30, 24, .97); --glass-strong: rgba(48, 36, 29, .98); --well: rgba(255, 255, 255, .06); }
:host([effects="reduced"]) * { -webkit-backdrop-filter: none; backdrop-filter: none; }
:host([effects="reduced"]) .tv, :host([effects="reduced"]) .vacuum, :host([effects="reduced"]) .dishwasher, :host([effects="reduced"]) .printer, :host([effects="reduced"]) .network, :host([effects="reduced"]) .energy, :host([effects="reduced"]) .tesla, :host([effects="reduced"]) .weather, :host([effects="reduced"]) .camera, :host([effects="reduced"]) ha-card.coffee { box-shadow: inset 0 0 0 1px var(--rim-low); }
:host([effects="reduced"]) .car img, :host([effects="reduced"]) .dishwasher .product { -webkit-box-reflect: none; }
@media (prefers-contrast: more) {
  .light, .glass.light, .signature.light { --glass: rgba(255, 255, 255, .95); --glass-strong: #fff; --muted: #2a313b; --rim-low: rgba(18, 22, 29, .38); }
  .dark, .glass.dark, .signature.dark { --glass: rgba(30, 22, 18, .96); --glass-strong: rgba(38, 28, 23, .98); --muted: #ece2d8; --rim-low: rgba(255, 255, 255, .5); }
}
`;var Xe=`/*
 * Standalone additions on top of the original card CSS.
 * The host becomes the positioning context for the optional page backdrop
 * (\`backdrop: stone | coffee | sky\`), painted behind the glass so the panel has
 * something to blur and refract \u2014 the gradients mirror Flatwhite's home.css.
 */
:host {
  position: relative;
  isolation: isolate;
  /* The original card lived inside a fixed-height tile of the home dashboard, so
   * weather.css stretches it with height: 100%. Standalone in HA a card must size
   * to its content: in panel views the card host is given the full viewport height,
   * which would scatter the hourly strip and daily list across the empty space. */
  height: auto;
}
.weather {
  height: auto;
}

.card-backdrop {
  position: absolute;
  inset: 0;
  border-radius: 34px;
  pointer-events: none;
}
.card-backdrop::after {
  content: '';
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: linear-gradient(180deg, rgba(250, 248, 244, .34) 0%, rgba(250, 248, 244, .08) 34%, rgba(250, 248, 244, 0) 100%);
}
.card-backdrop.dark::after {
  background: linear-gradient(180deg, rgba(14, 9, 6, .5) 0%, rgba(14, 9, 6, .28) 40%, rgba(14, 9, 6, .38) 100%);
}
.card-backdrop.stone {
  background:
    radial-gradient(90% 70% at 30% 0%, #f4f1ec 0%, transparent 60%),
    radial-gradient(80% 80% at 100% 100%, #a39d94 0%, transparent 70%),
    linear-gradient(160deg, #dcd7cf, #b9b3aa);
}
.card-backdrop.dark.stone {
  background:
    radial-gradient(90% 70% at 30% 0%, #4d443d 0%, transparent 60%),
    radial-gradient(80% 80% at 100% 100%, #110d0b 0%, transparent 70%),
    linear-gradient(160deg, #2e2824, #191512);
}
.card-backdrop.coffee {
  background:
    radial-gradient(75% 60% at 18% 0%, #fbf1e4 0%, transparent 62%),
    radial-gradient(60% 55% at 92% 100%, #b98a62 0%, transparent 70%),
    linear-gradient(165deg, #e6d3bc, #c9a585);
}
.card-backdrop.dark.coffee {
  background:
    radial-gradient(70% 55% at 20% 0%, rgba(201, 142, 84, .42) 0%, transparent 62%),
    radial-gradient(65% 60% at 95% 100%, #4a2a1b 0%, transparent 70%),
    radial-gradient(50% 45% at 70% 35%, rgba(120, 70, 40, .35) 0%, transparent 70%),
    linear-gradient(165deg, #2d1e16, #130c08);
}
.card-backdrop.sky, .card-backdrop.weather {
  background:
    radial-gradient(58% 64% at 12% 14%, var(--c1) 0%, transparent 70%),
    radial-gradient(52% 60% at 88% 10%, var(--c2) 0%, transparent 70%),
    radial-gradient(64% 70% at 84% 92%, var(--c3) 0%, transparent 72%),
    radial-gradient(56% 60% at 8% 96%, var(--c4) 0%, transparent 70%),
    var(--c0);
}

/* qweather_pro reports real precipitation (e.g. "10 mm"); keep the label on one
 * line so the daily rows stay aligned. At narrow widths the original 36px column
 * is just shy of the text width, so give it a little more room. */
.drain {
  white-space: nowrap;
}
@container (max-width: 380px) {
  .day {
    grid-template-columns: 44px 26px 42px 26px minmax(40px, 1fr) 26px;
  }
}

/* Sliding facts row additions: Beaufort scale suffix inside the wind pill,
 * warning pill tinted by its colour, ellipsis for the long warning / briefing
 * text, and sunrise/sunset pills that only appear on vertical cards where the
 * right-hand sun strip is hidden. */
.fact small {
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
}
.fact.warn {
  color: var(--warn);
  background: color-mix(in srgb, var(--warn) 14%, var(--well));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--warn) 38%, transparent);
}
.dark .fact.warn { color: color-mix(in srgb, var(--warn) 72%, #fff); }
.fact.warn ha-icon { color: var(--warn); }
.fact.warn span, .fact.brief span {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
}
.fact.warn span { max-width: 11em; }
.fact.brief span { max-width: 14em; }
/* Warning and briefing pills are buttons that open a detail popup. */
.fact-open {
  appearance: none;
  -webkit-appearance: none;
  border: 0;
  text-align: left;
  cursor: pointer;
}
.fact-open ha-icon.fact-more {
  --mdc-icon-size: 15px;
  margin-left: -3px;
  opacity: .6;
}
.fact.warn.fact-open ha-icon.fact-more { color: currentColor; }
@media (hover: hover) {
  .fact-open:hover { background: var(--well-hover); }
  .fact.warn.fact-open:hover { background: color-mix(in srgb, var(--warn) 20%, var(--well)); }
}
.fact-open:focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; }
@container (min-width: 641px) {
  /* With lifestyle indices taking the wide sidebar footer, the sun strip no
   * longer renders there, so sunrise / sunset pills stay available in the row. */
  .weather:not(.has-life) .fact-sun { display: none; }
}

/* Extra conditions (standalone addition): air quality, feels like, pressure,
 * visibility (plus dew point / cloud cover fillers). Wide panels show them as
 * 2\xD72 detail tiles to the right of the "now" block, Apple-Weather style; narrow
 * cards keep them in the same spot but restyle them as compact icon + value
 * pills (see the max-width container query below) so the empty space right of
 * the temperature is used instead of widening the card. */
.details {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  min-width: 0;
}
.detail {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 3px;
  min-width: 0;
  padding: 8px 12px 9px;
  border-radius: 16px;
  background: var(--well);
  box-shadow: inset 0 0 0 1px var(--rim-low);
  font-variant-numeric: tabular-nums;
}
.dlabel {
  display: flex;
  align-items: center;
  gap: 4px;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.dlabel ha-icon {
  --mdc-icon-size: 14px;
  flex: none;
}
.dval {
  display: flex;
  align-items: baseline;
  gap: 6px;
  font-size: 17px;
  font-weight: 650;
  letter-spacing: -.02em;
  line-height: 1.15;
  white-space: nowrap;
}
.dval small {
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0;
  color: var(--muted);
}
.aqi-level {
  font-size: 11px;
  font-weight: 700;
  line-height: 1.25;
  padding: 1px 6px 2px;
  border-radius: 999px;
  white-space: nowrap;
  color: var(--aqi);
  background: color-mix(in srgb, var(--aqi) 16%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--aqi) 32%, transparent);
}
.dark .aqi-level {
  color: color-mix(in srgb, var(--aqi) 68%, #fff);
  background: color-mix(in srgb, var(--aqi) 24%, transparent);
}
.aqi-bar {
  position: relative;
  height: 4px;
  margin-top: 2px;
  border-radius: 999px;
  background: linear-gradient(90deg, #32b857 0%, #d7c11a 22%, #ef9a1a 40%, #e5483c 58%, #b055d6 80%, #b23a48 100%);
  opacity: .9;
}
.aqi-dot {
  position: absolute;
  top: 50%;
  width: 8px;
  height: 8px;
  margin: -4px 0 0 -4px;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 0 0 1.5px rgba(0, 0, 0, .28), 0 1px 3px rgba(0, 0, 0, .35);
}

/* Right column: the week list plus the footer \u2014 lifestyle index chips when the
 * integration reports them (qweather_pro), otherwise the sunrise / sunset /
 * daylight strip. Vertical cards hide the whole footer; cards wider than 640px
 * show it under the week list. */
.side { min-width: 0; }
.aside { display: none; }
.life {
  display: flex;
  gap: 2px;
  min-width: 0;
  overflow: hidden;
  padding: 5px 6px;
  border-radius: 22px;
  background: var(--well);
  box-shadow: inset 0 0 0 1px var(--rim-low);
}
.life-chip {
  flex: 1 1 0;
  min-width: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 4px 8px;
  border: 0;
  border-radius: 16px;
  background: transparent;
  color: var(--fg);
  text-align: left;
}
@media (hover: hover) {
  .life-chip:hover { background: var(--well-hover); }
}
.life-chip:focus-visible { outline: 2px solid var(--focus); outline-offset: -2px; }
.life-chip > ha-icon { --mdc-icon-size: 18px; color: var(--water); }
.life-chip-text { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.life-chip-title {
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  font-size: 11px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--muted);
  white-space: nowrap;
}
.life-chip-brf { font-size: 12.5px; font-weight: 650; line-height: 1.2; white-space: nowrap; }
.sun {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 4px;
  padding: 10px 8px;
  border-radius: 22px;
  background: var(--well);
  box-shadow: inset 0 0 0 1px var(--rim-low);
}
.sunit {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 0;
}
.slabel {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 11.5px;
  font-weight: 600;
  line-height: 1.2;
  color: var(--muted);
  white-space: nowrap;
}
.slabel ha-icon { --mdc-icon-size: 15px; }
.sval {
  font-size: 14.5px;
  font-weight: 650;
  letter-spacing: -.01em;
  font-variant-numeric: tabular-nums;
}

@container (min-width: 641px) {
  .side {
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 12px;
  }
  .aside {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }

  /* \`details_style: capsules\` \u2014 opt-in alternative to the 2\xD72 labelled tiles:
   * compact icon + value pills (label hidden, shown as a tooltip) stacked beside
   * the "now" block, the same vocabulary as the wind / humidity / UV facts and
   * the vertical card layout. The facts row spans the full width below. */
  .weather.capsules .left {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      "now details"
      "facts facts"
      "hours hours";
    column-gap: 12px;
    row-gap: 16px;
    align-items: center;
  }
  .weather.capsules .now { grid-area: now; }
  .weather.capsules .facts { grid-area: facts; }
  .weather.capsules .hours { grid-area: hours; align-self: end; }
  .details.capsules {
    grid-area: details;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-self: end;
    gap: 5px;
  }
  .details.capsules .detail {
    flex-direction: row;
    align-items: center;
    justify-content: flex-start;
    gap: 4px;
    padding: 4px 8px 4px 6px;
    border-radius: 999px;
  }
  .details.capsules .dlabel {
    gap: 0;
    overflow: visible;
  }
  .details.capsules .dlabel span { display: none; }
  .details.capsules .dlabel ha-icon { --mdc-icon-size: 15px; }
  .details.capsules .detail.aqi .dlabel ha-icon { color: var(--aqi); }
  .dark .details.capsules .detail.aqi .dlabel ha-icon { color: color-mix(in srgb, var(--aqi) 68%, #fff); }
  .details.capsules .dval {
    font-size: 12px;
    gap: 3px;
    line-height: 1.15;
  }
  .details.capsules .dval small { font-size: 10px; }
  .details.capsules .aqi-level {
    font-size: 10px;
    padding: 0 5px 1px;
  }
  .details.capsules .aqi-bar { display: none; }
}

@container (min-width: 740px) and (max-width: 1099px) {
  /* Between the vertical and the full wide layout the 2\xD72 tiles move beside the
   * temperature block (same slot as the capsules) instead of sitting under the
   * facts row: the labels shrink so the two columns fit the narrower card. */
  .left {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    grid-template-areas:
      "now details"
      "facts facts"
      "hours hours";
    column-gap: 12px;
    row-gap: 16px;
    align-items: center;
  }
  .now { grid-area: now; }
  .facts { grid-area: facts; }
  .hours { grid-area: hours; align-self: end; }
  .details { grid-area: details; justify-self: end; align-self: center; }

  /* Tiles: the 1fr column beside the 2\xD72 is narrower than the full now block,
   * so the icon and temperature scale down a notch with the card width instead
   * of changing the two-column ratio. */
  .weather:not(.capsules) .now { gap: clamp(8px, 1.2cqw, 14px); }
  .weather:not(.capsules) .glyph {
    width: clamp(58px, 8.1cqw, 72px);
    height: clamp(58px, 8.1cqw, 72px);
  }
  .weather:not(.capsules) .glyph ha-icon { --mdc-icon-size: clamp(52px, 7.3cqw, 64px); }
  .weather:not(.capsules) .temp { font-size: clamp(50px, 7.2cqw, 56px); }
  .weather:not(.capsules) .cond { font-size: 16px; }

  .details:not(.capsules) {
    gap: clamp(6px, .8cqw, 8px);
    width: clamp(162px, 21.5cqw, 232px);
  }
  .details:not(.capsules) .detail {
    gap: 3px;
    padding: clamp(6px, .9cqw, 8px) clamp(6px, .9cqw, 9px);
    border-radius: 14px;
  }
  .details:not(.capsules) .dlabel {
    gap: clamp(2px, .3cqw, 3px);
    font-size: clamp(10px, 1.1cqw, 11px);
  }
  .details:not(.capsules) .dlabel ha-icon { --mdc-icon-size: clamp(12px, 1.6cqw, 14px); }
  .details:not(.capsules) .dval {
    gap: 3px;
    font-size: clamp(14px, 1.9cqw, 16px);
  }
  .details:not(.capsules) .dval small { font-size: clamp(10px, 1.3cqw, 11px); }
  .details:not(.capsules) .aqi-level {
    font-size: clamp(9px, 1.2cqw, 10px);
    padding: 0 4px 1px;
  }
  .details:not(.capsules) .aqi-bar {
    height: 3px;
    margin-top: 1px;
  }
  .details:not(.capsules) .aqi-dot {
    width: 6px;
    height: 6px;
    margin: -3px 0 0 -3px;
  }
}

@container (min-width: 1100px) {
  .left {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 248px;
    grid-template-rows: auto auto 1fr;
    grid-template-areas:
      "now details"
      "facts facts"
      "hours hours";
    column-gap: 22px;
    row-gap: 16px;
    align-items: start;
  }
  .weather.capsules .left { grid-template-columns: minmax(0, 1fr) 248px; }
  .now { grid-area: now; }
  .facts { grid-area: facts; }
  .details { grid-area: details; align-self: center; }
  .hours { grid-area: hours; align-self: end; margin-top: 0; }

  /* Capsules: a compact 2\xD72 cluster of icon + value pills, right-aligned beside the
   * "now" block instead of the full-width 2\xD72 labelled tiles. */
  .details.capsules {
    display: grid;
    grid-template-columns: repeat(2, max-content);
    gap: 6px 8px;
    justify-content: end;
    align-content: center;
  }
  .details.capsules .detail { padding: 6px 11px 6px 8px; }
  .details.capsules .dlabel ha-icon { --mdc-icon-size: 16px; }
  .details.capsules .dval {
    font-size: 13.5px;
    gap: 4px;
  }
  .details.capsules .dval small { font-size: 11px; }
  .details.capsules .aqi-level {
    font-size: 10.5px;
    padding: 1px 6px 2px;
  }

  /* Slightly tighter day rows so the 6-day list and sun strip stay close to
   * the height of the left column. */
  .day { padding: 6px 4px; }
}

/* Vertical cards \u2014 the same \u2264640px container breakpoint where weather.css
 * stacks the two columns into one. \`details_style: capsules\` (and \`auto\` at this
 * narrow width) swaps the extra conditions for compact icon + value pills beside
 * the temperature (label hidden), matching the humidity / UV vocabulary. The
 * \`tiles\` style keeps the labelled 2\xD72 tiles as a full-width row between the
 * facts row and the hourly strip, exactly like the 641\u20131099px layout, so the
 * editor choice applies at every width. */
@container (max-width: 640px) {
  /* Compact icon + value pills for the height of the card: always for the
   * explicit \`capsules\` style and for \`auto\` at this narrow breakpoint (while
   * \`auto\` keeps the 2\xD72 tiles on wider cards). The pills sit on the right edge
   * of the card, level with the temperature block, so the weather icon's left
   * margin equals the pills' right margin (the card padding on both sides \u2014
   * visually balanced outer margins, same as the 641\u20131099px capsule layout).
   * The glyph box is slightly wider than the icon centred inside it, so the
   * pill column is inset by that same sliver to make the two optical margins
   * match exactly. Forced \`tiles\` keeps the labelled 2\xD72 tiles as a full-width
   * row between the facts row and the hourly strip, like the 641\u20131099px
   * layout, so the editor choice applies at every width. */
  .weather:is(.capsules, .auto) .left {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas:
      "now details"
      "facts facts"
      "hours hours";
    column-gap: 0;
    row-gap: 16px;
    align-items: center;
  }
  .weather:is(.capsules, .auto) .now {
    grid-area: now;
    gap: clamp(8px, 2.6cqw, 18px);
    min-width: 0;
  }
  .weather:is(.capsules, .auto) .glyph {
    width: clamp(52px, 17cqw, 84px);
    height: clamp(52px, 17cqw, 84px);
  }
  .weather:is(.capsules, .auto) .glyph ha-icon { --mdc-icon-size: clamp(46px, 15.4cqw, 76px); }
  .weather:is(.capsules, .auto) .temp { font-size: clamp(48px, 15cqw, 64px); }
  .weather:is(.capsules, .auto) .cond { font-size: clamp(13.5px, 3.8cqw, 18px); }
  .weather:is(.capsules, .auto) .range { font-size: clamp(12px, 3.2cqw, 14px); }
  .weather:is(.capsules, .auto) .details {
    grid-area: details;
    display: flex;
    flex-direction: column;
    align-items: stretch;
    justify-self: end;
    align-self: center;
    gap: 5px;
    margin-right: calc((clamp(52px, 17cqw, 84px) - clamp(46px, 15.4cqw, 76px)) / 2);
  }
  .weather:is(.capsules, .auto) .facts { grid-area: facts; }
  .weather:is(.capsules, .auto) .hours { grid-area: hours; }
  .weather:is(.capsules, .auto) .details .detail {
    flex-direction: row;
    justify-content: flex-start;
    align-items: center;
    gap: 4px;
    padding: 4px 8px 4px 6px;
    border-radius: 999px;
  }
  .weather:is(.capsules, .auto) .details .dlabel {
    gap: 0;
    overflow: visible;
  }
  .weather:is(.capsules, .auto) .details .dlabel span { display: none; }
  .weather:is(.capsules, .auto) .details .dlabel ha-icon { --mdc-icon-size: 15px; }
  .weather:is(.capsules, .auto) .details .detail.aqi .dlabel ha-icon { color: var(--aqi); }
  .dark .weather:is(.capsules, .auto) .details .detail.aqi .dlabel ha-icon { color: color-mix(in srgb, var(--aqi) 68%, #fff); }
  .weather:is(.capsules, .auto) .details .dval {
    font-size: 12px;
    gap: 3px;
    line-height: 1.15;
  }
  .weather:is(.capsules, .auto) .details .dval small { font-size: 10px; }
  .weather:is(.capsules, .auto) .details .aqi-level {
    font-size: 10px;
    padding: 0 5px 1px;
  }
  .weather:is(.capsules, .auto) .details .aqi-bar { display: none; }
}

/* Detail popup opened by the warning and precipitation-briefing pills. It is a
 * native <dialog> so the top layer escapes the card's container queries and
 * overflow; the light/dark class brings the palette variables along. */
.fact-dialog {
  width: min(420px, calc(100vw - 32px));
  max-width: none;
  max-height: min(620px, calc(100vh - 48px));
  margin: auto;
  padding: 0;
  border: 0;
  border-radius: 26px;
  color: var(--fg);
  box-shadow: 0 28px 70px -24px var(--drop), 0 2px 10px -4px var(--contact), inset 0 0 0 1px var(--rim-soft);
  -webkit-backdrop-filter: blur(28px) saturate(170%);
  backdrop-filter: blur(28px) saturate(170%);
  overflow: hidden auto;
  overscroll-behavior: contain;
}
.fact-dialog:focus { outline: none; }
.fact-dialog.light { background: rgba(252, 250, 247, .94); }
.fact-dialog.dark { background: rgba(38, 29, 24, .94); }
.fact-dialog::backdrop {
  background: rgba(12, 16, 22, .32);
  -webkit-backdrop-filter: blur(3px);
  backdrop-filter: blur(3px);
}
.fact-dialog.dark::backdrop { background: rgba(0, 0, 0, .52); }
@media (prefers-reduced-motion: no-preference) {
  .fact-dialog[open] { animation: sheet-in .18s ease-out; }
}
@keyframes sheet-in {
  from { opacity: 0; transform: translateY(8px) scale(.98); }
}

.sheet { display: flex; flex-direction: column; gap: 14px; padding: 18px 18px 20px; }
.sheet-head { display: flex; align-items: flex-start; gap: 12px; }
.sheet-glyph {
  flex: none;
  width: 40px;
  height: 40px;
  border-radius: 13px;
  display: grid;
  place-items: center;
  color: var(--accent, var(--water));
  background: color-mix(in srgb, var(--accent, var(--water)) 15%, var(--well));
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--accent, var(--water)) 30%, transparent);
}
.sheet-glyph ha-icon { --mdc-icon-size: 22px; }
.sheet-titles { flex: 1; min-width: 0; display: flex; flex-direction: column; gap: 3px; padding-top: 1px; }
.sheet-title { margin: 0; font-size: 15px; font-weight: 680; line-height: 1.35; letter-spacing: -.01em; overflow-wrap: anywhere; }
.sheet-sub { margin: 0; font-size: 12px; font-weight: 600; color: var(--muted); }
.sheet-close {
  flex: none;
  width: 32px;
  height: 32px;
  margin: -4px -4px 0 0;
  border: 0;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--well);
  color: var(--muted);
  cursor: pointer;
}
@media (hover: hover) {
  .sheet-close:hover { background: var(--well-hover); color: var(--fg); }
}
.sheet-close ha-icon { --mdc-icon-size: 18px; }
.sheet-meta { display: flex; flex-wrap: wrap; gap: 6px 16px; font-size: 12px; }
.sheet-meta-item { display: flex; gap: 5px; min-width: 0; }
.sheet-meta-item .k { color: var(--muted); flex: none; }
.sheet-meta-item .v { font-weight: 600; color: var(--fg); overflow-wrap: anywhere; }
.sheet-text { margin: 0; font-size: 13.5px; line-height: 1.65; white-space: pre-line; overflow-wrap: anywhere; }
.sheet-summary { margin: 0; font-size: 15px; font-weight: 650; line-height: 1.5; overflow-wrap: anywhere; }
.sheet-section {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 11px 12px;
  border-radius: 14px;
  background: var(--well);
  box-shadow: inset 0 0 0 1px var(--rim-low);
}
.sheet-section h4 { margin: 0; font-size: 11.5px; font-weight: 700; letter-spacing: .04em; color: var(--muted); }
.sheet-chart-wrap {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px 12px 9px;
  border-radius: 14px;
  background: var(--well);
  box-shadow: inset 0 0 0 1px var(--rim-low);
}
.sheet-chart {
  display: grid;
  grid-auto-flow: column;
  grid-auto-columns: minmax(0, 1fr);
  align-items: end;
  gap: 2px;
  height: 64px;
}
.sheet-bar-col { display: flex; align-items: flex-end; height: 100%; }
.sheet-bar { display: block; width: 100%; min-height: 2px; border-radius: 3px 3px 1px 1px; background: var(--water); }
.sheet-bar.zero { background: var(--track); }
.sheet-axis {
  display: flex;
  justify-content: space-between;
  font-size: 11px;
  font-weight: 600;
  color: var(--muted);
  font-variant-numeric: tabular-nums;
}
.sheet-note { margin: 0; font-size: 11.5px; font-weight: 600; color: var(--muted); font-variant-numeric: tabular-nums; }

/* Lifestyle index list inside the shared detail dialog. */
.life-list { display: flex; flex-direction: column; gap: 8px; }
.life-row {
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding: 10px 12px;
  border-radius: 14px;
  background: var(--well);
  box-shadow: inset 0 0 0 1px var(--rim-low);
}
.life-row.active {
  background: color-mix(in srgb, var(--water) 10%, var(--well));
  box-shadow: inset 0 0 0 1.5px color-mix(in srgb, var(--water) 45%, transparent);
}
.life-row-head { display: flex; align-items: center; gap: 6px; min-width: 0; }
.life-row-head ha-icon { --mdc-icon-size: 17px; flex: none; color: var(--water); }
.life-name { font-size: 13px; font-weight: 680; letter-spacing: -.01em; min-width: 0; }
.life-badge {
  margin-left: auto;
  flex: none;
  padding: 1px 7px 2px;
  border-radius: 999px;
  font-size: 11px;
  font-weight: 700;
  line-height: 1.25;
  white-space: nowrap;
  color: var(--water);
  background: color-mix(in srgb, var(--water) 14%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--water) 28%, transparent);
}
.dark .life-badge { color: color-mix(in srgb, var(--water) 72%, #fff); }
.life-desc { margin: 0; font-size: 12.5px; line-height: 1.55; color: var(--muted); overflow-wrap: anywhere; }

/* Missing optional blocks (no facts / details / hourly / daily+sun data): drop
 * their grid rows and columns so nothing but zero-height empty space is left
 * behind. In the flex layouts these grid-template-* declarations have no effect. */
.weather.no-side { grid-template-columns: minmax(0, 1fr); }
.weather.no-facts .left {
  grid-template-areas:
    "now details"
    "hours hours";
  grid-template-rows: none;
  align-content: start;
}
.weather.no-hours .left {
  grid-template-areas:
    "now details"
    "facts facts";
  grid-template-rows: none;
  align-content: start;
}
.weather.no-facts.no-hours .left {
  grid-template-areas: "now details";
  grid-template-rows: none;
}
.weather.no-details .left {
  grid-template-columns: minmax(0, 1fr);
  grid-template-areas:
    "now"
    "facts"
    "hours";
  grid-template-rows: none;
  align-content: start;
}
.weather.no-details.no-facts .left {
  grid-template-areas:
    "now"
    "hours";
}
.weather.no-details.no-hours .left {
  grid-template-areas:
    "now"
    "facts";
}
.weather.no-details.no-facts.no-hours .left {
  grid-template-areas: "now";
}
`;var Z=class{constructor(e){this.host=e;let t=this.restPoint();this.light={...t},this.target={...t},e.addEventListener("pointermove",this.onMove,{passive:!0}),e.addEventListener("pointerleave",this.onLeave,{passive:!0}),e.addEventListener("click",this.onTap,{passive:!0}),document.addEventListener("scroll",this.onScroll,{passive:!0,capture:!0}),document.addEventListener("scrollend",this.onScrollEnd,{passive:!0,capture:!0}),window.addEventListener("resize",this.invalidate,{passive:!0})}panels=[];rects=new Map;light={x:0,y:0};target={x:0,y:0};raf=0;dirty=!0;pointerInside=!1;release;settle;scrolling=!1;canHover=matchMedia("(hover: hover) and (pointer: fine)").matches;still=matchMedia("(prefers-reduced-motion: reduce)").matches;destroy(){cancelAnimationFrame(this.raf),this.release&&clearTimeout(this.release),this.settle&&clearTimeout(this.settle),this.host.removeEventListener("pointermove",this.onMove),this.host.removeEventListener("pointerleave",this.onLeave),this.host.removeEventListener("click",this.onTap),document.removeEventListener("scroll",this.onScroll,{capture:!0}),document.removeEventListener("scrollend",this.onScrollEnd,{capture:!0}),window.removeEventListener("resize",this.invalidate)}setPanels(e){this.panels=e,this.invalidate()}rest(){this.release||this.canHover&&this.pointerInside||(this.target=this.restPoint(),this.kick())}restPoint(){let e=new Date,t=Math.max(0,Math.min(1,(e.getHours()+e.getMinutes()/60-7)/13));return{x:innerWidth*(.08+.84*t),y:-innerHeight*(.12+.3*Math.sin(Math.PI*t))}}invalidate=()=>{this.dirty=!0,this.kick(!0)};onScroll=()=>{if(this.canHover){this.invalidate();return}this.scrolling||(this.scrolling=!0,cancelAnimationFrame(this.raf),this.raf=0,this.light={...this.target}),this.settle&&clearTimeout(this.settle),this.settle=setTimeout(this.onScrollEnd,150)};onScrollEnd=()=>{this.scrolling&&(this.scrolling=!1,this.settle&&clearTimeout(this.settle),this.settle=void 0,this.dirty=!0,this.kick())};onMove=e=>{e.pointerType==="mouse"&&this.canHover&&(this.pointerInside=!0,this.target={x:e.clientX,y:e.clientY-120},this.kick())};onLeave=()=>{this.pointerInside=!1,this.target=this.restPoint(),this.kick()};onTap=e=>{let t=e.pointerType;(t?t==="mouse":this.canHover)||!e.clientX&&!e.clientY||(this.target={x:e.clientX,y:e.clientY-60},this.release&&clearTimeout(this.release),this.release=setTimeout(()=>{this.release=void 0,this.target=this.restPoint(),this.kick()},1400),this.kick())};rect(e){let t=this.rects.get(e);return(!t||this.dirty)&&(this.dirty&&(this.rects.clear(),this.dirty=!1),t=e.getBoundingClientRect(),this.rects.set(e,t)),t}kick(e=!1){this.raf||this.scrolling||(this.raf=requestAnimationFrame(()=>this.frame(e)))}frame(e){this.raf=0;let t=this.still?1:.16;this.light.x+=(this.target.x-this.light.x)*t,this.light.y+=(this.target.y-this.light.y)*t;for(let a of this.panels){if(!a.isConnected)continue;let n=this.rect(a);if(n.bottom<-200||n.top>innerHeight+200)continue;let o=n.left+n.width/2,l=n.top+n.height/2,r=o-this.light.x,p=l-this.light.y,u=Math.hypot(r,p)||1,c=a.style;c.setProperty("--px",`${(this.light.x-n.left).toFixed(1)}px`),c.setProperty("--py",`${(this.light.y-n.top).toFixed(1)}px`),c.setProperty("--ang",`${(Math.atan2(-p,-r)*180/Math.PI+90).toFixed(1)}deg`),c.setProperty("--sx",(r/u).toFixed(3)),c.setProperty("--sy",(p/u).toFixed(3))}Math.abs(this.target.x-this.light.x)+Math.abs(this.target.y-this.light.y)>.6&&!e&&this.kick()}};var Ze={"common.now":"Now","common.today":"Today","now.range":"H {high}\xB0  L {low}\xB0","now.high":"H {high}\xB0","now.low":"L {low}\xB0","conditions.sunny":"Sunny","conditions.clear-night":"Clear","conditions.partlycloudy":"Partly cloudy","conditions.cloudy":"Cloudy","conditions.fog":"Fog","conditions.rainy":"Rain","conditions.pouring":"Heavy rain","conditions.lightning":"Thunder","conditions.lightning-rainy":"Thunderstorms","conditions.snowy":"Snow","conditions.snowy-rainy":"Sleet","conditions.hail":"Hail","conditions.windy":"Windy","conditions.windy-variant":"Windy","conditions.exceptional":"Severe weather","facts.wind":"Wind","facts.humidity":"Humidity","facts.uv":"UV index","facts.gust":"Wind gust","facts.precip":"Precipitation chance","facts.windScale":"Bft {scale}","facts.precipAmount":"Precipitation","facts.warnings":"Weather warning","facts.precipBrief":"Precipitation forecast","facts.warningsShort":"Alert","facts.precipBriefShort":"Brief","facts.sunrise":"Sunrise","facts.sunset":"Sunset","facts.moon":"Moon phase","moon.new-moon":"New moon","moon.waxing-crescent":"Waxing crescent","moon.first-quarter":"First quarter","moon.waxing-gibbous":"Waxing gibbous","moon.full-moon":"Full moon","moon.waning-gibbous":"Waning gibbous","moon.last-quarter":"Last quarter","moon.waning-crescent":"Waning crescent","details.aqi":"Air quality","details.feels":"Feels like","details.pressure":"Pressure","details.visibility":"Visibility","details.dew":"Dew point","details.cloud":"Cloud cover","aside.sunrise":"Sunrise","aside.sunset":"Sunset","aside.daylight":"Daylight","aside.daylightValue":"{h}h{m}m","aqi.good":"Good","aqi.moderate":"Moderate","aqi.poor":"Poor","aqi.unhealthy":"Unhealthy","aqi.severe":"Severe","aqi.hazardous":"Hazardous","dialog.close":"Close","dialog.warning":"Weather warning","dialog.briefing":"Precipitation briefing","dialog.sender":"Issued by","dialog.issued":"Issued","dialog.instruction":"Safety instructions","dialog.next2h":"Next 2 hours","dialog.peak":"Peak {value} \xB7 {time}","dialog.life":"Life indices","aria.weather":"Weather: {temp}{unit}, {condition}","aria.moreConditions":"More conditions","aria.nextHours":"Next hours","aria.nextDays":"Next days","aria.openDetails":"Open weather details","aria.nowDot":"Now {temp}","aria.lifeIndices":"Life indices","editor.entity":"Weather entity","editor.air_quality_entity":"Air quality sensor (optional)","editor.details_style":"Details style","editor.details_style.auto":"Auto \u2014 capsules on narrow cards, 2\xD72 tiles on wide","editor.details_style.tiles":"2\xD72 tiles \u2014 labelled detail tiles","editor.details_style.capsules":"Capsules \u2014 compact icon + value pills","editor.appearance":"Appearance","editor.appearance.auto":"Auto \u2014 follow the Home Assistant theme","editor.appearance.light":"Light","editor.appearance.dark":"Dark","editor.backdrop":"Backdrop","editor.backdrop.none":"None \u2014 glass over the dashboard","editor.backdrop.stone":"Stone","editor.backdrop.coffee":"Coffee","editor.backdrop.sky":"Sky","editor.backdrop.weather":"Weather \u2014 adapts to the condition and time of day","editor.effects":"Effects","editor.effects.full":"Full \u2014 Liquid Glass","editor.effects.reduced":"Reduced \u2014 no blur or layered shadows","editor.needsHass":"This editor needs the Home Assistant frontend.","error.entity":"Select a weather entity."};var Je={"common.now":"\u73B0\u5728","common.today":"\u4ECA\u5929","now.range":"\u9AD8 {high}\xB0  \u4F4E {low}\xB0","now.high":"\u9AD8 {high}\xB0","now.low":"\u4F4E {low}\xB0","conditions.sunny":"\u6674","conditions.clear-night":"\u6674\u6717","conditions.partlycloudy":"\u6674\u95F4\u591A\u4E91","conditions.cloudy":"\u591A\u4E91","conditions.fog":"\u96FE","conditions.rainy":"\u96E8","conditions.pouring":"\u5927\u96E8","conditions.lightning":"\u96F7\u66B4","conditions.lightning-rainy":"\u96F7\u96E8","conditions.snowy":"\u96EA","conditions.snowy-rainy":"\u96E8\u5939\u96EA","conditions.hail":"\u51B0\u96F9","conditions.windy":"\u5927\u98CE","conditions.windy-variant":"\u5927\u98CE","conditions.exceptional":"\u6076\u52A3\u5929\u6C14","facts.wind":"\u98CE","facts.humidity":"\u6E7F\u5EA6","facts.uv":"\u7D2B\u5916\u7EBF\u6307\u6570","facts.gust":"\u9635\u98CE","facts.precip":"\u964D\u6C34\u6982\u7387","facts.windScale":"{scale}\u7EA7","facts.precipAmount":"\u964D\u6C34\u91CF","facts.warnings":"\u6C14\u8C61\u9884\u8B66","facts.precipBrief":"\u964D\u6C34\u7B80\u62A5","facts.warningsShort":"\u9884\u8B66","facts.precipBriefShort":"\u7B80\u62A5","facts.sunrise":"\u65E5\u51FA","facts.sunset":"\u65E5\u843D","facts.moon":"\u6708\u76F8","moon.new-moon":"\u65B0\u6708","moon.waxing-crescent":"\u5A25\u7709\u6708","moon.first-quarter":"\u4E0A\u5F26\u6708","moon.waxing-gibbous":"\u76C8\u51F8\u6708","moon.full-moon":"\u6EE1\u6708","moon.waning-gibbous":"\u4E8F\u51F8\u6708","moon.last-quarter":"\u4E0B\u5F26\u6708","moon.waning-crescent":"\u6B8B\u6708","details.aqi":"\u7A7A\u6C14\u8D28\u91CF","details.feels":"\u4F53\u611F\u6E29\u5EA6","details.pressure":"\u6C14\u538B","details.visibility":"\u80FD\u89C1\u5EA6","details.dew":"\u9732\u70B9","details.cloud":"\u4E91\u91CF","aside.sunrise":"\u65E5\u51FA","aside.sunset":"\u65E5\u843D","aside.daylight":"\u663C\u957F","aside.daylightValue":"{h}\u5C0F\u65F6{m}\u5206","aqi.good":"\u4F18","aqi.moderate":"\u826F","aqi.poor":"\u8F7B\u5EA6\u6C61\u67D3","aqi.unhealthy":"\u4E2D\u5EA6\u6C61\u67D3","aqi.severe":"\u91CD\u5EA6\u6C61\u67D3","aqi.hazardous":"\u4E25\u91CD\u6C61\u67D3","dialog.close":"\u5173\u95ED","dialog.warning":"\u6C14\u8C61\u9884\u8B66","dialog.briefing":"\u964D\u6C34\u7B80\u62A5","dialog.sender":"\u53D1\u5E03\u5355\u4F4D","dialog.issued":"\u53D1\u5E03\u65F6\u95F4","dialog.instruction":"\u9632\u5FA1\u6307\u5357","dialog.next2h":"\u672A\u6765 2 \u5C0F\u65F6\u964D\u6C34","dialog.peak":"\u5CF0\u503C {value} \xB7 {time}","dialog.life":"\u751F\u6D3B\u6307\u6570","aria.weather":"\u5929\u6C14\uFF1A{temp}{unit}\uFF0C{condition}","aria.moreConditions":"\u66F4\u591A\u5929\u6C14\u6570\u636E","aria.nextHours":"\u9010\u5C0F\u65F6\u9884\u62A5","aria.nextDays":"\u9010\u65E5\u9884\u62A5","aria.openDetails":"\u6253\u5F00\u5929\u6C14\u8BE6\u60C5","aria.nowDot":"\u5F53\u524D {temp}","aria.lifeIndices":"\u751F\u6D3B\u6307\u6570","editor.entity":"\u5929\u6C14\u5B9E\u4F53","editor.air_quality_entity":"\u7A7A\u6C14\u8D28\u91CF\u4F20\u611F\u5668\uFF08\u53EF\u9009\uFF09","editor.details_style":"\u8BE6\u60C5\u6837\u5F0F","editor.details_style.auto":"\u81EA\u52A8 \u2014 \u7A84\u5C4F\u80F6\u56CA\uFF0C\u5BBD\u5C4F 2\xD72","editor.details_style.tiles":"2\xD72 \u78C1\u8D34 \u2014 \u5E26\u6807\u7B7E\u7684\u8BE6\u60C5\u78C1\u8D34","editor.details_style.capsules":"\u80F6\u56CA\u6837\u5F0F \u2014 \u7D27\u51D1\u7684\u56FE\u6807 + \u6570\u503C\u80F6\u56CA","editor.appearance":"\u5916\u89C2","editor.appearance.auto":"\u81EA\u52A8 \u2014 \u8DDF\u968F Home Assistant \u4E3B\u9898","editor.appearance.light":"\u6D45\u8272","editor.appearance.dark":"\u6DF1\u8272","editor.backdrop":"\u80CC\u666F","editor.backdrop.none":"\u65E0 \u2014 \u73BB\u7483\u60AC\u6D6E\u4E8E\u4EEA\u8868\u76D8\u4E4B\u4E0A","editor.backdrop.stone":"\u77F3\u5934","editor.backdrop.coffee":"\u5496\u5561","editor.backdrop.sky":"\u5929\u7A7A","editor.backdrop.weather":"\u5929\u6C14 \u2014 \u968F\u5929\u6C14\u72B6\u51B5\u4E0E\u65F6\u95F4\u81EA\u9002\u5E94","editor.effects":"\u6548\u679C","editor.effects.full":"\u5B8C\u6574 \u2014 \u6DB2\u6001\u73BB\u7483","editor.effects.reduced":"\u7CBE\u7B80 \u2014 \u65E0\u6A21\u7CCA\u4E0E\u591A\u5C42\u9634\u5F71","editor.needsHass":"\u6B64\u7F16\u8F91\u5668\u9700\u8981 Home Assistant \u524D\u7AEF\u73AF\u5883\u3002","error.entity":"\u8BF7\u9009\u62E9\u5929\u6C14\u5B9E\u4F53\u3002"};var be=Ze,Ct=Je,we={en:be,"zh-hans":Ct};function Pt(s){let e=String(s??"").trim().toLowerCase().replace(/_/g,"-");if(!e)return"en";if(we[e])return e;let t=e.split("-")[0];return we[t]?t:t==="zh"?"zh-hans":"en"}function B(s,e,t){let i=we[Pt(s)]?.[e]??be[e]??e;return t?i.replace(/\{(\w+)\}/g,(a,n)=>Object.prototype.hasOwnProperty.call(t,n)?String(t[n]):a):i}function J(s){return Object.prototype.hasOwnProperty.call(be,s)}function ee(s,e,t){if(e)return e;if(!t||!s?.startsWith("weather."))return;let i=s.slice(8).replace(/_weather$/,"");return[`sensor.${i}_air_quality`,`sensor.${i}_aqi`].find(a=>t.states[a])}function ye(s,e,t){if(!e||!s?.startsWith("weather."))return;let i=s.slice(8).replace(/_weather$/,"");return t.map(a=>`sensor.${i}_${a}`).find(a=>e.states[a])}var Mt={sunny:["mdi:weather-sunny","mdi:weather-night","#ffb340"],"clear-night":["mdi:weather-night","mdi:weather-night","#b7c4ff"],partlycloudy:["mdi:weather-partly-cloudy","mdi:weather-night-partly-cloudy","#ffb340"],cloudy:["mdi:weather-cloudy","mdi:weather-cloudy","#9aa7b9"],fog:["mdi:weather-fog","mdi:weather-fog","#9aa7b9"],rainy:["mdi:weather-rainy","mdi:weather-rainy","#3d9bff"],pouring:["mdi:weather-pouring","mdi:weather-pouring","#2f7fe0"],lightning:["mdi:weather-lightning","mdi:weather-lightning","#ffcc00"],"lightning-rainy":["mdi:weather-lightning-rainy","mdi:weather-lightning-rainy","#ffcc00"],snowy:["mdi:weather-snowy","mdi:weather-snowy","#9fd4ff"],"snowy-rainy":["mdi:weather-snowy-rainy","mdi:weather-snowy-rainy","#9fd4ff"],hail:["mdi:weather-hail","mdi:weather-hail","#9fd4ff"],windy:["mdi:weather-windy","mdi:weather-windy","#7fd1c7"],"windy-variant":["mdi:weather-windy-variant","mdi:weather-windy-variant","#7fd1c7"],exceptional:["mdi:alert-circle-outline","mdi:alert-circle-outline","#ff6b5a"]};function et(s){let e=[[-5,[94,92,230]],[3,[90,200,250]],[10,[52,199,89]],[16,[255,214,10]],[22,[255,159,10]],[30,[255,69,58]]];if(s<=e[0][0])return`rgb(${e[0][1]})`;for(let t=1;t<e.length;t++){let[i,a]=e[t],[n,o]=e[t-1];if(s<=i){let l=(s-n)/(i-n);return`rgb(${o.map((r,p)=>Math.round(r+(a[p]-r)*l)).join(",")})`}}return`rgb(${e[e.length-1][1]})`}function tt(s){let e=s.getHours();return e<7||e>=19}function it(s){return s>=21||s<5?["#0c1030","#3a2a7a","#14407a","#5a2a6e","#07091c"]:s<8?["#ffb49a","#c8a6ff","#8fc6ff","#ffd8a8","#e9b8c8"]:s<17?["#5fb0ff","#a6ecff","#b7a0ff","#ffd2e2","#8fbff5"]:["#6a45ff","#d04fd8","#ff7d98","#2f6df2","#7b4fe0"]}var Tt=["stone","coffee","sky","weather"];function _e(s){return s==="capsules"||s==="badges"?"capsules":s==="tiles"?"tiles":"auto"}var Lt={"new-moon":{icon:"mdi:moon-new",key:"moon.new-moon"},"waxing-crescent":{icon:"mdi:moon-waxing-crescent",key:"moon.waxing-crescent"},"first-quarter":{icon:"mdi:moon-first-quarter",key:"moon.first-quarter"},"waxing-gibbous":{icon:"mdi:moon-waxing-gibbous",key:"moon.waxing-gibbous"},"full-moon":{icon:"mdi:moon-full",key:"moon.full-moon"},"waning-gibbous":{icon:"mdi:moon-waning-gibbous",key:"moon.waning-gibbous"},"last-quarter":{icon:"mdi:moon-last-quarter",key:"moon.last-quarter"},"waning-crescent":{icon:"mdi:moon-waning-crescent",key:"moon.waning-crescent"}},zt={white:"#9aa7b9",gray:"#8a94a0",green:"#32b857",blue:"#3b82f6",yellow:"#d4a400",amber:"#f08c1a",orange:"#f97316",red:"#e5483c",purple:"#a855d6",black:"#5f6672"},Rt={minor:"#3b82f6",moderate:"#d4a400",severe:"#f97316",extreme:"#e5483c"},te=new Set(["","unknown","unavailable","none","without_warning","\u65E0\u9884\u8B66"]),at={sport:"mdi:run",cw:"mdi:car-wash",drsg:"mdi:tshirt-crew-outline",fishing:"mdi:fish",uv:"mdi:sun-wireless-outline",trav:"mdi:bag-suitcase-outline",ag:"mdi:flower-pollen",comf:"mdi:emoticon-happy-outline",flu:"mdi:thermometer-alert",air:"mdi:air-filter",ac:"mdi:air-conditioner",gls:"mdi:sunglasses",mu:"mdi:lipstick",dc:"mdi:hanger",ptfc:"mdi:car-outline",fsh:"mdi:shield-sun-outline"},Ht=/无降水|无雨|无雪|不会(?:下雨|下雪|有雨|有雪|降水)|没有(?:降水|雨|雪)|no (?:rain|snow|precipitation)|without (?:rain|precipitation)|won't (?:rain|snow)|not (?:raining|snowing)/i;function It(s){return s.replace(/\s*指数\s*$/,"").replace(/\s+index\s*$/i,"").trim()||s}var st=["drsg","flu","sport","cw","uv","comf","ag","air","ac","gls","mu","dc","ptfc","trav","fishing","fsh"],Dt=3;function Nt(s){let e=t=>{let i=st.indexOf(t);return i<0?st.length:i};return s.map((t,i)=>({item:t,i,r:e(t.type)})).sort((t,i)=>t.r-i.r||t.i-i.i).slice(0,Dt).map(t=>t.item)}function Ot(s,e){let t=e.toLowerCase(),i=t==="m/s"?s*3.6:t==="mph"?s*1.609344:t==="kn"||t==="kts"?s*1.852:t==="ft/s"?s*1.09728:s,a=[1,6,12,20,29,39,50,62,75,89,103,118,134,150,167,184,202,221],n=0;for(let o of a)i>=o&&n++;return n}var Wt={clear:{day:["#7cc4ff","#fff0b8","#bfe9ff","#ffd8a8","#ffc3de"],night:["#0c1030","#3a2a7a","#14407a","#5a2a6e","#07091c"]},partlycloudy:{day:["#9dc9f0","#ffe4bc","#d6ecff","#ffd8cc","#c8d6ff"],night:["#141b3d","#31407a","#1b2f66","#4a3a72","#0a0e24"]},cloudy:{day:["#a9b8c8","#e7edf3","#c8d4e1","#dfe6ec","#9cb0c2"],night:["#1b2230","#37455c","#28364a","#3f4558","#0f141d"]},rain:{day:["#7696b3","#b4d3e3","#6385a5","#9fc4d1","#52728f"],night:["#0f1d2e","#1f3f5c","#16324a","#2a4d63","#0a1420"]},snow:{day:["#bfd6e8","#ffffff","#d9ecff","#eaf5ff","#aecbe3"],night:["#1a2740","#4a6a8f","#2a4160","#5f7fa3","#101a2c"]},fog:{day:["#c2c6ca","#e9e7e2","#d6d8da","#dcd8d3","#b2b7bc"],night:["#252a30","#4a5058","#343b42","#4b4a4f","#15181c"]},storm:{day:["#575678","#9a8fc7","#696e9e","#c7b98f","#3c3d5c"],night:["#1a1630","#4a3d7a","#2a2c5c","#7a6a3a","#0d0b1c"]},wind:{day:["#8ec9c2","#d9f5ee","#a3dcd6","#c7e9e0","#7bb8b3"],night:["#12262a","#2a4f55","#1c3c42","#376066","#0a181b"]},alert:{day:["#d49a74","#ffd2a0","#dc8565","#ffc1a1","#b56550"],night:["#2a1512","#5c2a22","#3f1d1a","#6e3a2a","#160a08"]}};function Ft(s){switch(s){case"sunny":case"clear-night":return"clear";case"partlycloudy":return"partlycloudy";case"cloudy":return"cloudy";case"rainy":case"pouring":return"rain";case"snowy":case"snowy-rainy":case"hail":return"snow";case"fog":return"fog";case"lightning":case"lightning-rainy":return"storm";case"windy":case"windy-variant":return"wind";case"exceptional":return"alert";default:return""}}var ve=[[50,"aqi.good","#32b857"],[100,"aqi.moderate","#d9a400"],[150,"aqi.poor","#e07716"],[200,"aqi.unhealthy","#e0483c"],[300,"aqi.severe","#a855d6"],[1/0,"aqi.hazardous","#b23a48"]],Ut=["aqi.good","aqi.moderate","aqi.poor","aqi.unhealthy","aqi.severe","aqi.hazardous"],nt={\u4F18:"aqi.good",\u826F:"aqi.moderate",\u8F7B\u5EA6\u6C61\u67D3:"aqi.poor",\u4E2D\u5EA6\u6C61\u67D3:"aqi.unhealthy",\u91CD\u5EA6\u6C61\u67D3:"aqi.severe",\u4E25\u91CD\u6C61\u67D3:"aqi.hazardous",good:"aqi.good",moderate:"aqi.moderate",poor:"aqi.poor",unhealthy:"aqi.unhealthy",severe:"aqi.severe",hazardous:"aqi.hazardous"};function ke(s){let e=/(\d{1,2}):(\d{2})/.exec(String(s??""));if(!e)return;let t=Number(e[1]),i=Number(e[2]);return t<24&&i<60?t*60+i:void 0}function ie(s){let e=ke(s);return e===void 0?"":`${String(Math.floor(e/60)).padStart(2,"0")}:${String(e%60).padStart(2,"0")}`}function xe(s){let e=typeof s=="string"?s.trim():"";if(!e)return;let t=e.toLowerCase();return t==="unknown"||t==="unavailable"?void 0:e}function rt(s){let e=ve.find(([t])=>s<=t)??ve[ve.length-1];return{labelKey:e[1],color:e[2]}}function f(s){if(s==null)return;if(typeof s=="number")return Number.isFinite(s)?s:void 0;let e=String(s).trim();if(!e)return;let t=Number(e);if(Number.isFinite(t))return t;let i=/-?\d+(?:\.\d+)?/.exec(e);return i?Number(i[0]):void 0}function ot(s){return Number.isInteger(s)?String(s):String(Math.round(s*10)/10)}function x(s){return s==null?"":typeof s=="string"?s.trim():String(s).trim()}var $e=30*6e4,ae=class extends k{static styles=Q(Ge+`
`+Ye+`
`+Xe);_hass;config={entity:""};daily=[];hourly=[];fetchedFor="";fetchedAt=0;timer;lightTimer;lighting;hoursObserver;rowDrag;indices=[];indicesFor="";indicesAt=0;popup;popupFocus="";suppressRowClick=!1;static getStubConfig(e){return{entity:Object.keys(e?.states??{}).find(i=>i.startsWith("weather."))??"weather.forecast_home"}}static async getConfigElement(){return document.createElement("flatwhite-weather-card-editor")}setConfig(e){if(!e?.entity?.startsWith("weather."))throw new Error(B(this.locale,"error.entity"));let t=this.config.entity!==e.entity;this.config={...e},t&&(this.fetchedFor="",this.fetchedAt=0,this.daily=[],this.hourly=[],this.indicesFor="",this.indicesAt=0,this.indices=[]),this.syncEffects(),this.refresh()}set hass(e){this._hass=e,this.refresh()}get hass(){return this._hass}connectedCallback(){super.connectedCallback(),this.syncEffects(),this.observeHours(),this.timer||(this.timer=setInterval(()=>{this.fetchedAt=0,this.indicesAt=0,this.refresh()},$e)),this.refresh()}disconnectedCallback(){super.disconnectedCallback(),this.popup=void 0,this.popupFocus="",this.hoursObserver?.disconnect(),this.hoursObserver=void 0,this.timer&&clearInterval(this.timer),this.timer=void 0,this.stopLighting()}getCardSize(){return 5}getGridOptions(){return{columns:12,min_columns:6}}updated(e){this.observeHours(),this.updateHourEdges(),this.openPopupElement()}openPopupElement(){let e=this.renderRoot.querySelector("dialog.fact-dialog");if(!(!e||e.open)){try{e.showModal()}catch{e.setAttribute("open","")}try{e.focus()}catch{}if(this.popup==="life"&&this.popupFocus)try{this.renderRoot.querySelector("dialog.fact-dialog .life-row.active")?.scrollIntoView({block:"nearest"})}catch{}}}render(){if(!this.config.entity)return h;let e=this.entity,t=e?.attributes??{},i=t.temperature_unit||"\xB0C",a=new Date,n=this.isDark(),o=xe(e?.state),l=this.look(o??"",a),r=f(t.temperature),p=r!==void 0?`${Math.round(r)}\xB0`:"\u2013",u=o?this.conditionText(o):"",c=this.forecastDays(),g=c[0],m=f(g?.temperature),w=f(g?.templow),C=m!==void 0&&w!==void 0?this.t("now.range",{high:Math.round(m),low:Math.round(w)}):m!==void 0?this.t("now.high",{high:Math.round(m)}):w!==void 0?this.t("now.low",{low:Math.round(w)}):"",v=Tt.includes(this.config.backdrop??"")?this.config.backdrop:void 0,_=v==="sky"?this.skyVars():v==="weather"?this.weatherVars(o??""):{},b=this.factItems(t),A=this.detailItems(t),S=this.upcomingHours(a),$=Nt(this.indices),M=$.length?[]:this.sunParts(t),T=$.length>0||M.length>0,Ae=_e(this.config.details_style),Se=Ae==="capsules",Ee=c.length>0||T,ct=["weather",n?"dark":"light",Se?"capsules":Ae==="auto"?"auto":"",$.length?"has-life":"",b.length?"":"no-facts",A.length?"":"no-details",S.length?"":"no-hours",Ee?"":"no-side"].filter(Boolean).join(" ");return d`
      ${v?d`<div class="card-backdrop ${v} ${n?"dark":"light"}" aria-hidden="true" style=${y(_)}></div>`:h}
      <article class=${ct} aria-label=${this.t("aria.weather",{temp:p,unit:i.replace("\xB0",""),condition:u})}>
        <div class="left">
          <button class="now" type="button" aria-label=${this.t("aria.openDetails")} @click=${this.openMoreInfo}>
            ${o?d`<span class="glyph" style=${y({"--tint":l.tint})}><ha-icon icon=${l.glyph}></ha-icon></span>`:h}
            <div class="reading">
              <span class="temp">${p}</span>
              ${u?d`<span class="cond">${u}</span>`:h}
              ${C?d`<span class="range">${C}</span>`:h}
            </div>
          </button>
          ${b.length?d`<div class="facts"
                @wheel=${this.onRowWheel}
                @pointerdown=${this.onRowPointerDown}
                @pointermove=${this.onRowPointerMove}
                @pointerup=${this.onRowPointerEnd}
                @pointercancel=${this.onRowPointerEnd}
              >${b}</div>`:h}
          ${A.length?this.renderDetails(A,Se):h}
          ${S.length?this.renderHours(S):h}
        </div>
        ${Ee?d`<div class="side">
              ${c.length?this.renderDays(t,c):h}
              ${T?this.renderAside($,M):h}
            </div>`:h}
      </article>
      ${this.renderPopup(n)}
    `}factItems(e){let t=[],i=this.warningInfo();i&&t.push(d`
        <button
          type="button"
          class="fact warn fact-open"
          title=${i.title}
          aria-label=${`${this.t("facts.warnings")}: ${i.label}`}
          style=${y({"--warn":i.color})}
          @click=${()=>this.openPopup("warning")}
        >
          <ha-icon icon="mdi:alert-decagram"></ha-icon>
          <span>${this.t("facts.warningsShort")}</span>
          <ha-icon class="fact-more" icon="mdi:chevron-right"></ha-icon>
        </button>`);let a=this.briefingInfo();a&&t.push(d`
        <button
          type="button"
          class="fact brief fact-open"
          title=${a.summary}
          aria-label=${`${this.t("facts.precipBrief")}: ${a.summary}`}
          @click=${()=>this.openPopup("briefing")}
        >
          <ha-icon icon="mdi:message-text-clock"></ha-icon>
          <span>${this.t("facts.precipBriefShort")}</span>
          <ha-icon class="fact-more" icon="mdi:chevron-right"></ha-icon>
        </button>`);let n=f(e.wind_speed);if(n!==void 0){let A=f(e.wind_bearing),S=e.wind_speed_unit||"km/h",$=f(e.wind_scale),M=$!==void 0?Math.round($):Ot(n,S),T=M>0?` \xB7 ${this.t("facts.windScale",{scale:M})}`:"";t.push(d`
        <span class="fact" title=${this.t("facts.wind")}>
          ${A!==void 0?d`<ha-icon icon="mdi:navigation" style=${y({transform:`rotate(${A+180}deg)`})}></ha-icon>`:d`<ha-icon icon="mdi:weather-windy"></ha-icon>`}
          <span>${Math.round(n)} ${S}${T?d`<small>${T}</small>`:h}</span>
        </span>`)}let o=f(e.humidity);o!==void 0&&t.push(d`
        <span class="fact" title=${this.t("facts.humidity")}>
          <ha-icon icon="mdi:water-percent"></ha-icon>
          <span>${Math.round(o)}%</span>
        </span>`);let l=f(e.uv_index);l!==void 0&&t.push(d`
        <span class="fact" title=${this.t("facts.uv")}>
          <ha-icon icon="mdi:sun-wireless-outline"></ha-icon>
          <span>UV ${Math.round(l)}</span>
        </span>`);let r=f(e.wind_gust)??f(e.wind_gust_speed)??f(this.hourly[0]?.wind_gust_speed);r!==void 0&&t.push(d`
        <span class="fact" title=${this.t("facts.gust")}>
          <ha-icon icon="mdi:weather-windy"></ha-icon>
          <span>${Math.round(r)} ${e.wind_speed_unit||"km/h"}</span>
        </span>`);let p=f(e.precip_probability)??f(this.daily[0]?.precipitation_probability);p!==void 0&&t.push(d`
        <span class="fact" title=${this.t("facts.precip")}>
          <ha-icon icon="mdi:weather-rainy"></ha-icon>
          <span>${Math.round(p)}%</span>
        </span>`);let u=f(e.precip),c=f(this.hourly[0]?.precipitation),g=f(e.precip_intensity),m,w="";u!==void 0&&u>0?(m=u,w=e.precipitation_unit||"mm"):c!==void 0&&c>0?(m=c,w=e.precipitation_unit||"mm"):g!==void 0&&g>0&&(m=g,w="mm/h"),m!==void 0&&t.push(d`
        <span class="fact" title=${this.t("facts.precipAmount")}>
          <ha-icon icon="mdi:weather-pouring"></ha-icon>
          <span>${ot(m)} ${w}</span>
        </span>`);let C=ie(e.sunrise??this.daily[0]?.sunrise);C&&t.push(d`
        <span class="fact fact-sun" title=${this.t("facts.sunrise")}>
          <ha-icon icon="mdi:weather-sunset-up"></ha-icon>
          <span>${C}</span>
        </span>`);let v=ie(e.sunset??this.daily[0]?.sunset);v&&t.push(d`
        <span class="fact fact-sun" title=${this.t("facts.sunset")}>
          <ha-icon icon="mdi:weather-sunset-down"></ha-icon>
          <span>${v}</span>
        </span>`);let _=String(e.moon_phase??this.daily[0]?.moon_phase??"").trim().toLowerCase().replace(/[\s_]+/g,"-"),b=Lt[_];return b&&t.push(d`
        <span class="fact" title=${this.t("facts.moon")}>
          <ha-icon icon=${b.icon}></ha-icon>
          <span>${this.t(b.key)}</span>
        </span>`),t}warningInfo(){let e=this._hass,t=ye(this.config.entity,e,["weather_warnings","warnings","warning_info"]),i=t?e?.states[t]:void 0;if(!i)return;let a=String(i.state??"").trim();if(te.has(a.toLowerCase())||te.has(a))return;let n=i.attributes??{},o=x(n.title??a)||a,l=x(n.text);return{label:o,title:l?`${o} \u2014 ${l}`:o,color:zt[String(n.color??"").toLowerCase()]??Rt[String(n.level??"").toLowerCase()]??"#f97316",text:l||void 0,instruction:x(n.instruction)||void 0,sender:x(n.sender)||void 0,issued:x(n.issued)||void 0,typeName:x(n.type_name)||void 0}}briefingInfo(){let e=this._hass,t=ye(this.config.entity,e,["precipitation_forecast","precipitation_summary"]),i=t?e?.states[t]:void 0;if(!i)return;let a=x(i.state);if(!a||te.has(a.toLowerCase())||te.has(a))return;let n=[],o="mm";for(let[r,p]of Object.entries(i.attributes??{})){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(r))continue;let u=f(p);if(u===void 0||u<0)continue;let c=x(p),g=c.replace(/^[+-]?\d+(?:\.\d+)?\s*/,"").trim();g&&(o=g),n.push({time:r,value:u,text:c||`${u} ${o}`})}if(n.length?n.some(r=>r.value>0):!Ht.test(a))return{summary:a,series:n,unit:o}}openPopup=(e,t="")=>{this.suppressRowClick||(this.popup=e,this.popupFocus=e==="life"?t:"",this.requestUpdate())};closePopup=()=>{this.popup&&(this.popup=void 0,this.popupFocus="",this.requestUpdate())};onDialogClick=e=>{e.target===e.currentTarget&&this.closePopup()};formatIssued(e){if(!e)return"";let t=new Date(e);if(Number.isNaN(t.getTime()))return e;try{return new Intl.DateTimeFormat(this.locale,{month:"short",day:"numeric",hour:"2-digit",minute:"2-digit",hour12:!1}).format(t)}catch{return e}}renderPopup(e){if(!this.popup)return h;if(this.popup==="warning"){let l=this.warningInfo();if(!l)return h;let r=[];l.sender&&r.push([this.t("dialog.sender"),l.sender]);let p=this.formatIssued(l.issued);return p&&r.push([this.t("dialog.issued"),p]),d`
        <dialog
          class="fact-dialog ${e?"dark":"light"}"
          tabindex="-1"
          aria-label=${this.t("dialog.warning")}
          @click=${this.onDialogClick}
          @close=${this.closePopup}
        >
          <div class="sheet">
            <div class="sheet-head">
              <span class="sheet-glyph" style=${y({"--accent":l.color})}>
                <ha-icon icon="mdi:alert-decagram"></ha-icon>
              </span>
              <div class="sheet-titles">
                <h3 class="sheet-title">${l.label}</h3>
                ${l.typeName?d`<p class="sheet-sub">${l.typeName}</p>`:h}
              </div>
              <button type="button" class="sheet-close" aria-label=${this.t("dialog.close")} @click=${this.closePopup}>
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
            ${r.length?d`<div class="sheet-meta">
                  ${r.map(([u,c])=>d`<span class="sheet-meta-item"><span class="k">${u}</span><span class="v">${c}</span></span>`)}
                </div>`:h}
            ${l.text?d`<p class="sheet-text">${l.text}</p>`:h}
            ${l.instruction?d`<section class="sheet-section">
                  <h4>${this.t("dialog.instruction")}</h4>
                  <p class="sheet-text">${l.instruction}</p>
                </section>`:h}
          </div>
        </dialog>`}if(this.popup==="life"){let l=this.indices;return l.length?d`
        <dialog
          class="fact-dialog ${e?"dark":"light"}"
          tabindex="-1"
          aria-label=${this.t("dialog.life")}
          @click=${this.onDialogClick}
          @close=${this.closePopup}
        >
          <div class="sheet">
            <div class="sheet-head">
              <span class="sheet-glyph">
                <ha-icon icon="mdi:heart-pulse"></ha-icon>
              </span>
              <div class="sheet-titles">
                <h3 class="sheet-title">${this.t("dialog.life")}</h3>
              </div>
              <button type="button" class="sheet-close" aria-label=${this.t("dialog.close")} @click=${this.closePopup}>
                <ha-icon icon="mdi:close"></ha-icon>
              </button>
            </div>
            <div class="life-list">
              ${l.map(r=>d`
                  <section class="life-row${r.type&&r.type===this.popupFocus?" active":""}" data-type=${r.type}>
                    <div class="life-row-head">
                      <ha-icon icon=${at[r.type]??"mdi:heart-pulse"}></ha-icon>
                      <span class="life-name">${r.title}</span>
                      ${r.brf?d`<span class="life-badge">${r.brf}</span>`:h}
                    </div>
                    ${r.text?d`<p class="life-desc">${r.text}</p>`:h}
                  </section>`)}
            </div>
          </div>
        </dialog>`:h}let t=this.briefingInfo();if(!t)return h;let{series:i}=t,a=i.reduce((l,r)=>Math.max(l,r.value),0),n=i.reduce((l,r)=>!l||r.value>l.value?r:l,void 0),o=i.length>2?i[Math.floor(i.length/2)]:void 0;return d`
      <dialog
        class="fact-dialog ${e?"dark":"light"}"
        tabindex="-1"
        aria-label=${this.t("dialog.briefing")}
        @click=${this.onDialogClick}
        @close=${this.closePopup}
      >
        <div class="sheet">
          <div class="sheet-head">
            <span class="sheet-glyph">
              <ha-icon icon="mdi:message-text-clock"></ha-icon>
            </span>
            <div class="sheet-titles">
              <h3 class="sheet-title">${this.t("dialog.briefing")}</h3>
              ${i.length?d`<p class="sheet-sub">${this.t("dialog.next2h")}</p>`:h}
            </div>
            <button type="button" class="sheet-close" aria-label=${this.t("dialog.close")} @click=${this.closePopup}>
              <ha-icon icon="mdi:close"></ha-icon>
            </button>
          </div>
          <p class="sheet-summary">${t.summary}</p>
          ${i.length?d`<div class="sheet-chart-wrap">
                <div class="sheet-chart" role="img" aria-label=${`${this.t("dialog.next2h")}: ${t.summary}`}>
                  ${i.map(l=>{let r=a>0?Math.round(l.value/a*100):0;return d`<span class="sheet-bar-col" title=${`${l.time} \xB7 ${l.text}`}>
                      <span class="sheet-bar${l.value>0?"":" zero"}" style=${y({height:l.value>0?`${Math.max(8,r)}%`:"2px"})}></span>
                    </span>`})}
                </div>
                <div class="sheet-axis">
                  <span>${i[0].time}</span>
                  ${o?d`<span>${o.time}</span>`:h}
                  <span>${i[i.length-1].time}</span>
                </div>
                ${n&&n.value>0?d`<p class="sheet-note">${this.t("dialog.peak",{time:n.time,value:n.text})}</p>`:h}
              </div>`:h}
        </div>
      </dialog>`}detailItems(e){let t=[],i=this.airQuality();if(i){let l=rt(i.value),r=[`AQI ${Math.round(i.value)}`,i.level,i.pm25!==void 0?`PM2.5 ${i.pm25}`:""].filter(Boolean).join(" \xB7 ");t.push({key:"aqi",icon:"mdi:air-filter",label:this.t("details.aqi"),title:r,value:String(Math.round(i.value)),level:i.level||void 0,color:l.color,pct:Math.max(0,Math.min(100,i.value/300*100))})}let a=f(e.apparent_temperature)??f(e.feels_like);if(a!==void 0){let l=this.t("details.feels");t.push({key:"feels",icon:"mdi:thermometer",label:l,title:l,value:`${Math.round(a)}\xB0`})}let n=f(e.pressure);if(n!==void 0){let l=this.t("details.pressure");t.push({key:"pressure",icon:"mdi:gauge",label:l,title:l,value:String(Math.round(n)),unit:e.pressure_unit||"hPa"})}let o=f(e.visibility);if(o!==void 0){let l=this.t("details.visibility");t.push({key:"visibility",icon:"mdi:eye-outline",label:l,title:l,value:ot(o),unit:e.visibility_unit||"km"})}if(t.length<4){let l=f(e.dew_point);if(l!==void 0){let r=this.t("details.dew");t.push({key:"dew",icon:"mdi:water-outline",label:r,title:r,value:`${Math.round(l)}\xB0`})}}if(t.length<4){let l=f(e.cloud_coverage);if(l!==void 0){let r=this.t("details.cloud");t.push({key:"cloud",icon:"mdi:cloud-outline",label:r,title:r,value:String(Math.round(l)),unit:"%"})}}return t.slice(0,4)}renderDetails(e,t){return d`
      <div class="details${t?" capsules":""}" aria-label=${this.t("aria.moreConditions")}>
        ${e.map(i=>i.key==="aqi"?d`
                <div class="detail aqi" title=${i.title} style=${y({"--aqi":i.color??""})}>
                  <span class="dlabel"><ha-icon icon=${i.icon}></ha-icon><span>${i.label}</span></span>
                  <span class="dval">
                    <span>${i.value}</span>
                    ${i.level?d`<span class="aqi-level">${i.level}</span>`:h}
                  </span>
                  <span class="aqi-bar" aria-hidden="true"><span class="aqi-dot" style=${y({left:`${i.pct}%`})}></span></span>
                </div>`:this.detailTile(i.icon,i.label,i.value,i.unit))}
      </div>`}detailTile(e,t,i,a){return d`
      <div class="detail" title=${t}>
        <span class="dlabel"><ha-icon icon=${e}></ha-icon><span>${t}</span></span>
        <span class="dval">${i}${a?d`<small>${a}</small>`:h}</span>
      </div>`}airQuality(){let e=this._hass;if(!e)return;let t=ee(this.config.entity,this.config.air_quality_entity,e),i=t?e.states[t]:void 0;if(!i)return;let a=i.attributes??{},n=String(i.state??"").trim();if(n.toLowerCase()==="unavailable"||n.toLowerCase()==="unknown")return;let o=f(a.aqi_value)??f(a.aqi)??f(a.aqi_index)??f(n);if(o===void 0)return;let l="";if(n&&!Number.isFinite(Number(n))){let p=nt[n]??nt[n.toLowerCase()];l=p?this.t(p):n}else{let p=f(a.aqi_level);l=p!==void 0&&Number.isInteger(p)&&p>=1&&p<=6?this.t(Ut[p-1]):this.t(rt(o).labelKey)}let r=f(a.pm2p5)??f(a.pm25)??f(a.pm2_5);return{value:o,level:l,pm25:r}}upcomingHours(e){let t=e.getTime()-18e5;return this.hourly.filter(i=>{let a=new Date(i.datetime).getTime();return Number.isFinite(a)&&a>t}).slice(0,10)}forecastDays(){return this.daily.filter(e=>Number.isFinite(new Date(e.datetime).getTime())).slice(0,6)}renderHours(e){let t=new Intl.DateTimeFormat(this.locale,{hour:"2-digit"});return d`
      <div class="hours" aria-label=${this.t("aria.nextHours")}
        @scroll=${this.updateHourEdges}
        @wheel=${this.onRowWheel}
        @pointerdown=${this.onRowPointerDown}
        @pointermove=${this.onRowPointerMove}
        @pointerup=${this.onRowPointerEnd}
        @pointercancel=${this.onRowPointerEnd}
      >
        ${e.map((i,a)=>{let n=new Date(i.datetime),o=xe(i.condition),l=o?this.look(o,n):void 0,r=f(i.precipitation),p=r!==void 0&&r>=.2?r.toFixed(1):"",u=f(i.temperature);return d`
            <div class="hour">
              <span class="htime">${a===0?this.t("common.now"):t.format(n)}</span>
              <span class="hglyph" style=${y(l?{"--tint":l.tint}:{})}>${l?d`<ha-icon icon=${l.glyph}></ha-icon>`:h}</span>
              <span class="rain">${p}</span>
              <span class="htemp">${u===void 0?"\u2013":`${Math.round(u)}\xB0`}</span>
            </div>`})}
      </div>`}renderDays(e,t){let i=t.map(c=>f(c.templow)).filter(c=>c!==void 0),a=t.map(c=>f(c.temperature)).filter(c=>c!==void 0),n=[...i,...a],o=n.length?Math.min(...n):0,l=n.length?Math.max(...n):0,r=Math.max(1,l-o),p=new Intl.DateTimeFormat(this.locale,{weekday:"short"}),u=f(e.temperature);return d`
      <div class="days" aria-label=${this.t("aria.nextDays")}>
        ${t.map((c,g)=>{let m=new Date(c.datetime),w=new Date(m);w.setHours(12);let C=xe(c.condition),v=C?this.look(C,w):void 0,_=f(c.templow),b=f(c.temperature),A=_!==void 0&&b!==void 0&&n.length>0,S=A?{left:`${(_-o)/r*100}%`,right:`${100-(b-o)/r*100}%`,background:`linear-gradient(90deg, ${et(_)}, ${et(b)})`}:void 0,$=f(c.precipitation),M=$!==void 0&&$>=.5?`${Math.round($)} mm`:"",T=g===0&&u!==void 0&&A;return d`
            <div class="day">
              <span class="dname">${g===0?this.t("common.today"):p.format(m)}</span>
              <span class="dglyph" style=${y(v?{"--tint":v.tint}:{})}>${v?d`<ha-icon icon=${v.glyph}></ha-icon>`:h}</span>
              <span class="drain">${M}</span>
              <span class="dlow">${_===void 0?"\u2013":`${Math.round(_)}\xB0`}</span>
              <span class="bar">
                ${S?d`<span class="fill" style=${y(S)}></span>`:h}
                ${T?d`<span class="dot" style=${y({left:`${Math.max(0,Math.min(100,(u-o)/r*100))}%`})} title=${this.t("aria.nowDot",{temp:`${Math.round(u)}\xB0`})}></span>`:h}
              </span>
              <span class="dhigh">${b===void 0?"\u2013":`${Math.round(b)}\xB0`}</span>
            </div>`})}
      </div>`}sunParts(e){let t=this.daily[0],i=ie(e.sunrise??t?.sunrise),a=ie(e.sunset??t?.sunset),n=[];i&&n.push(d`
        <span class="sunit" title=${this.t("aside.sunrise")}>
          <span class="slabel"><ha-icon icon="mdi:weather-sunset-up"></ha-icon><span>${this.t("aside.sunrise")}</span></span>
          <span class="sval">${i}</span>
        </span>`),a&&n.push(d`
        <span class="sunit" title=${this.t("aside.sunset")}>
          <span class="slabel"><ha-icon icon="mdi:weather-sunset-down"></ha-icon><span>${this.t("aside.sunset")}</span></span>
          <span class="sval">${a}</span>
        </span>`);let o=ke(i),l=ke(a);if(o!==void 0&&l!==void 0){let r=(l-o+1440)%1440;n.push(d`
        <span class="sunit" title=${this.t("aside.daylight")}>
          <span class="slabel"><ha-icon icon="mdi:weather-sunny"></ha-icon><span>${this.t("aside.daylight")}</span></span>
          <span class="sval">${this.t("aside.daylightValue",{h:Math.floor(r/60),m:String(r%60).padStart(2,"0")})}</span>
        </span>`)}return n}renderAside(e,t){return e.length?d`
        <div class="aside">
          <div class="life" aria-label=${this.t("aria.lifeIndices")}>
            ${e.map(i=>{let a=`${i.title}${i.brf?` \xB7 ${i.brf}`:""}`;return d`
                <button type="button" class="life-chip" title=${a} aria-label=${a} @click=${()=>this.openPopup("life",i.type)}>
                  <ha-icon icon=${at[i.type]??"mdi:heart-pulse"}></ha-icon>
                  <span class="life-chip-text">
                    <span class="life-chip-title">${It(i.title)}</span>
                    ${i.brf?d`<span class="life-chip-brf">${i.brf}</span>`:h}
                  </span>
                </button>`})}
          </div>
        </div>`:d`
      <div class="aside">
        <div class="sun">${t}</div>
      </div>`}get entity(){return this._hass?.states[this.config.entity]}get locale(){return this._hass?.locale?.language||navigator.language||"en"}t(e,t){return B(this.locale,e,t)}conditionText(e){let t=`conditions.${e}`;return e&&J(t)?this.t(t):e.replace(/-/g," ")}look(e="",t=new Date){let[i,a,n]=Mt[e]??["mdi:weather-cloudy","mdi:weather-cloudy","#9aa7b9"];return{glyph:tt(t)?a:i,tint:n}}isDark(){let e=this.config.appearance??"auto";if(e==="dark")return!0;if(e==="light")return!1;let t=this._hass?.themes?.darkMode;return typeof t=="boolean"?t:typeof matchMedia=="function"&&matchMedia("(prefers-color-scheme: dark)").matches}skyVars(){let e=it(new Date().getHours());return{"--c0":e[0],"--c1":e[1],"--c2":e[2],"--c3":e[3],"--c4":e[4]}}weatherVars(e){let t=new Date,i=tt(t)||this.isDark()||e==="clear-night",a=Ft(e),n=a?Wt[a][i?"night":"day"]:it(t.getHours());return{"--c0":n[0],"--c1":n[1],"--c2":n[2],"--c3":n[3],"--c4":n[4]}}refresh(){this.config.entity&&(this.fetchForecasts(),this.fetchIndices()),this.requestUpdate()}async fetchIndices(){let e=this._hass;if(!this.entity||!e?.callWS)return;let i=this.config.entity;if(this.indicesFor===i&&Date.now()-this.indicesAt<$e)return;this.indicesFor=i,this.indicesAt=Date.now();let a=[];try{let n=await e.callWS({type:"call_service",domain:"qweather_pro",service:"get_weather",service_data:{keys:["indices"]},target:{entity_id:i},return_response:!0});if(this.config.entity!==i)return;let o=n?.response??n;a=(Array.isArray(o?.indices)?o.indices:[]).map(r=>{let p=x(r?.title_cn??r?.title??r?.name),u=x(r?.brf??r?.category),c=x(r?.txt??r?.text);if(!(!p||!u&&!c))return{type:x(r?.type).toLowerCase(),title:p,brf:u,text:c||void 0}}).filter(r=>!!r)}catch{if(this.config.entity!==i)return}this.indices=a,this.requestUpdate()}async fetchForecasts(){let e=this.entity,t=this._hass;if(!e||!t?.callWS)return;let i=`${this.config.entity}|${e.last_changed??""}`;if(this.fetchedFor===i&&Date.now()-this.fetchedAt<$e)return;let a=this.config.entity;this.fetchedFor=i,this.fetchedAt=Date.now();let n=async r=>{try{return(await t.callWS({type:"call_service",domain:"weather",service:"get_forecasts",service_data:{type:r},target:{entity_id:a},return_response:!0}))?.response?.[a]?.forecast??[]}catch{return[]}},[o,l]=await Promise.all([n("daily"),n("hourly")]);this.config.entity===a&&(this.daily=o,this.hourly=l,this.requestUpdate())}onRowWheel=e=>{let t=e.currentTarget,i=t.scrollWidth-t.clientWidth;if(i<=0||Math.abs(e.deltaX)>=Math.abs(e.deltaY))return;let a=e.deltaMode===1?16:e.deltaMode===2?t.clientWidth:1,n=t.scrollLeft,o=Math.max(0,Math.min(i,n+e.deltaY*a));o!==n&&(e.preventDefault(),t.scrollLeft=o)};onRowPointerDown=e=>{if(e.pointerType&&e.pointerType!=="mouse"||e.button!==0)return;let t=e.currentTarget;t.scrollWidth<=t.clientWidth||(this.rowDrag={row:t,x:e.clientX,left:t.scrollLeft,moved:!1})};onRowPointerMove=e=>{let t=this.rowDrag;if(!t||t.row!==e.currentTarget)return;let i=e.clientX-t.x;if(!t.moved){if(Math.abs(i)<=4)return;if(t.moved=!0,t.row.classList.add("dragging"),typeof t.row.setPointerCapture=="function")try{t.row.setPointerCapture(e.pointerId)}catch{}}e.preventDefault(),t.row.scrollLeft=t.left-i};onRowPointerEnd=e=>{let t=this.rowDrag;if(!(!t||t.row!==e.currentTarget)){if(t.moved){if(typeof t.row.releasePointerCapture=="function")try{t.row.releasePointerCapture(e.pointerId)}catch{}t.row.classList.remove("dragging"),this.suppressRowClick=!0,setTimeout(()=>{this.suppressRowClick=!1},0)}this.rowDrag=void 0}};updateHourEdges=()=>{let e=this.renderRoot.querySelector(".hours");if(!e)return;let t=e.scrollWidth-e.clientWidth,a=getComputedStyle(e).direction==="rtl"?t+e.scrollLeft:e.scrollLeft,n=a>2,o=t-a>2;n||o?e.setAttribute("data-more",n?o?"left right":"left":"right"):e.hasAttribute("data-more")&&e.removeAttribute("data-more")};observeHours(){let e=this.renderRoot.querySelector(".hours");!this.isConnected||!e||this.hoursObserver||typeof ResizeObserver>"u"||(this.hoursObserver=new ResizeObserver(this.updateHourEdges),this.hoursObserver.observe(e))}openMoreInfo=()=>{let e=this.config.entity;e&&this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))};syncEffects(){let e=this.config.effects==="reduced";this.setAttribute("effects",e?"reduced":"full"),e?this.stopLighting():this.isConnected&&this.startLighting()}startLighting(){this.lighting||this.config.effects==="reduced"||(this.lighting=new Z(this),this.lighting.setPanels([this]),this.lightTimer||(this.lightTimer=setInterval(()=>this.lighting?.rest(),15e3)))}stopLighting(){this.lighting?.destroy(),this.lighting=void 0,this.lightTimer&&clearInterval(this.lightTimer),this.lightTimer=void 0}};var se=class extends k{_hass;_config={entity:""};set hass(e){this._hass=e,this.requestUpdate()}get hass(){return this._hass}setConfig(e){this._config={...e},this.requestUpdate()}get locale(){return this._hass?.locale?.language||navigator.language||"en"}t(e){return B(this.locale,e)}autoAirQuality(){return ee(this._config.entity,void 0,this._hass)}data(){return{entity:this._config.entity,air_quality_entity:this._config.air_quality_entity??this.autoAirQuality()??"",details_style:_e(this._config.details_style),appearance:this._config.appearance??"auto",backdrop:this._config.backdrop??"none",effects:this._config.effects??"full"}}computeLabel=e=>{let t=`editor.${e.name??""}`;return J(t)?this.t(t):e.name??""};schema(){return[{name:"entity",required:!0,selector:{entity:{domain:"weather"}}},{name:"air_quality_entity",selector:{entity:{domain:"sensor"}}},{name:"details_style",selector:{select:{mode:"dropdown",options:[{value:"auto",label:this.t("editor.details_style.auto")},{value:"tiles",label:this.t("editor.details_style.tiles")},{value:"capsules",label:this.t("editor.details_style.capsules")}]}}},{name:"appearance",selector:{select:{mode:"dropdown",options:[{value:"auto",label:this.t("editor.appearance.auto")},{value:"light",label:this.t("editor.appearance.light")},{value:"dark",label:this.t("editor.appearance.dark")}]}}},{name:"backdrop",selector:{select:{mode:"dropdown",options:[{value:"none",label:this.t("editor.backdrop.none")},{value:"stone",label:this.t("editor.backdrop.stone")},{value:"coffee",label:this.t("editor.backdrop.coffee")},{value:"sky",label:this.t("editor.backdrop.sky")},{value:"weather",label:this.t("editor.backdrop.weather")}]}}},{name:"effects",selector:{select:{mode:"dropdown",options:[{value:"full",label:this.t("editor.effects.full")},{value:"reduced",label:this.t("editor.effects.reduced")}]}}}]}valueChanged=e=>{e.stopPropagation();let t={...this.data(),...e.detail.value},i={...this._config,entity:String(t.entity??"")},a=t.air_quality_entity?String(t.air_quality_entity):"";a&&(this._config.air_quality_entity||a!==this.autoAirQuality())?i.air_quality_entity=a:delete i.air_quality_entity,t.details_style&&t.details_style!=="auto"?i.details_style=t.details_style:delete i.details_style,t.appearance&&t.appearance!=="auto"?i.appearance=t.appearance:delete i.appearance,t.backdrop&&t.backdrop!=="none"?i.backdrop=t.backdrop:delete i.backdrop,t.effects&&t.effects!=="full"?i.effects=t.effects:delete i.effects,this._config=i,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:i},bubbles:!0,composed:!0}))};render(){return typeof customElements>"u"||!customElements.get("ha-form")?d`<p>${this.t("editor.needsHass")}</p>`:d`
      <ha-form
        .hass=${this._hass}
        .data=${this.data()}
        .schema=${this.schema()}
        .computeLabel=${this.computeLabel}
        @value-changed=${this.valueChanged}
      ></ha-form>
    `}};customElements.get("flatwhite-weather-card")||customElements.define("flatwhite-weather-card",ae);customElements.get("flatwhite-weather-card-editor")||customElements.define("flatwhite-weather-card-editor",se);var lt=window.customCards||(window.customCards=[]);lt.some(s=>s.type==="flatwhite-weather-card")||lt.push({type:"flatwhite-weather-card",name:"Flatwhite Weather",description:"Liquid Glass weather: now, the next hours and the week as temperature-range bars.",preview:!0});export{ae as FlatwhiteWeatherCard,se as FlatwhiteWeatherCardEditor};
