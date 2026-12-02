import{t as e}from"./key-DzqtW87o.js";import{B as t,F as n,G as r,I as i,K as a,L as o,M as s,O as c,P as l,V as u,W as d,f,k as p,q as m,u as h,v as g,w as _,z as v}from"./index-B0L1RYax.js";import"./code-preview-WpKWF3K2.js";var y=Object.create,ee=Object.defineProperty,te=Object.getOwnPropertyDescriptor,ne=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),b=e=>{throw TypeError(e)},re=(e,t,n)=>t in e?ee(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,ie=(e,t)=>ee(e,`name`,{value:t,configurable:!0}),ae=e=>[,,,y(e?.[ne(`metadata`)]??null)],oe=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],x=e=>e!==void 0&&typeof e!=`function`?b(`Function expected`):e,se=(e,t,n,r,i)=>({kind:oe[e],name:t,metadata:r,addInitializer:e=>n._?b(`Already initialized`):i.push(x(e||null))}),ce=(e,t)=>re(t,ne(`metadata`),e[3]),le=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ue=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=oe[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&te(d<4?i:{get[n](){return pe(this,a)},set[n](e){return me(this,a,e)}},n));d?p&&d<4&&ie(a,(d>2?`set `:d>1?`get `:``)+n):ie(i,n);for(var y=r.length-1;y>=0;y--)l=se(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>fe(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?pe:he)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>me(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?x(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?b(`Object expected`):(x(o=s.get)&&(v.get=o),x(o=s.set)&&(v.set=o),x(o=s.init)&&g.unshift(o));return d||ce(e,i),v&&ee(i,n,v),p?d^4?a:v:i},de=(e,t,n)=>t.has(e)||b(`Cannot `+n),fe=(e,t)=>Object(t)===t?e.has(t):b(`Cannot use the "in" operator on this value`),pe=(e,t,n)=>(de(e,t,`read from private field`),n?n.call(e):t.get(e)),me=(e,t,n,r)=>(de(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),he=(e,t,n)=>(de(e,t,`access private method`),n),ge,_e,ve,ye=f(0),be=d(()=>ye.get()<2?`click`:`clicks`);ge=[o(`demo-counter-section`)];var xe=class extends (ve=s){template(){return()=>m`
				<h2>Signals + templates</h2>
				<p class="desc"><code>store</code>, <code>computed</code>, <code>html</code>/<code>render</code> — the template re-renders in place whenever a read signal changes.</p>
				<p><strong>${ye.get()}</strong> ${be.get()}</p>
				<div class="demo-actions">
					<button type="button" @click=${()=>ye.update(e=>e+1)}>+1</button>
					<button type="button" class="tonal" @click=${()=>ye.set(0)} ?disabled=${ye.get()===0}>reset</button>
				</div>
			`}};_e=ae(ve),xe=ue(_e,0,`DemoCounterSection`,ge,xe),le(_e,1,xe);var Se=Object.create,Ce=Object.defineProperty,we=Object.getOwnPropertyDescriptor,Te=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),S=e=>{throw TypeError(e)},Ee=(e,t,n)=>t in e?Ce(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,De=(e,t)=>Ce(e,`name`,{value:t,configurable:!0}),Oe=e=>[,,,Se(e?.[Te(`metadata`)]??null)],ke=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],C=e=>e!==void 0&&typeof e!=`function`?S(`Function expected`):e,Ae=(e,t,n,r,i)=>({kind:ke[e],name:t,metadata:r,addInitializer:e=>n._?S(`Already initialized`):i.push(C(e||null))}),je=(e,t)=>Ee(t,Te(`metadata`),e[3]),w=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Me=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=ke[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&we(d<4?i:{get[n](){return Ie(this,a)},set[n](e){return Le(this,a,e)}},n));d?p&&d<4&&De(a,(d>2?`set `:d>1?`get `:``)+n):De(i,n);for(var y=r.length-1;y>=0;y--)l=Ae(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Fe(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Ie:Re)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Le(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?C(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?S(`Object expected`):(C(o=s.get)&&(v.get=o),C(o=s.set)&&(v.set=o),C(o=s.init)&&g.unshift(o));return d||je(e,i),v&&Ce(i,n,v),p?d^4?a:v:i},Ne=(e,t,n)=>Ee(e,typeof t==`symbol`?t:t+``,n),Pe=(e,t,n)=>t.has(e)||S(`Cannot `+n),Fe=(e,t)=>Object(t)===t?e.has(t):S(`Cannot use the "in" operator on this value`),Ie=(e,t,n)=>(Pe(e,t,`read from private field`),n?n.call(e):t.get(e)),Le=(e,t,n,r)=>(Pe(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Re=(e,t,n)=>(Pe(e,t,`access private method`),n),ze,Be,Ve,He=[o(`demo-attribute-section`)],T,E=class extends (Ve=s,Be=[l({type:String,reflect:!0})],ze=[l({reflect:!0})],Ve){constructor(){super(...arguments),Ne(this,`theme`,w(T,8,this,f(`light`))),w(T,11,this),Ne(this,`count`,w(T,12,this,f(0))),w(T,15,this),Ne(this,`expanded`,f(!1))}template(){return()=>m`
				<h2>Attributes vs. store</h2>
				<p class="desc"><code>@attribute({ reflect: true })</code> mirrors to/from the host's HTML attributes (inspect <code>&lt;demo-attribute-section&gt;</code> in devtools). Toggling <code>theme</code> flips this card via <code>:host([theme="dark"])</code> in <code>static styles</code> — not the whole page (see Context). <code>store()</code> alone stays JS-only.</p>
				<p>
					theme=<code>${this.theme.get()}</code>,
					count=<code>${this.count.get()}</code>
				</p>
				<div class="demo-actions">
					<button type="button" @click=${()=>this.theme.update(e=>e===`light`?`dark`:`light`)}>toggle theme attribute</button>
					<button type="button" class="tonal" @click=${()=>this.count.update(e=>e+1)}>increment count attribute</button>
					<button type="button" class="text" @click=${()=>this.expanded.set(!this.expanded.get())}>${this.expanded.get()?`hide`:`show`} internal-only store</button>
				</div>
				${this.expanded.get()?m`<p><em>This line comes from a plain <code>store()</code> — it never appears as an attribute.</em></p>`:``}
			`}};T=Oe(Ve),Me(T,5,`theme`,Be,E),Me(T,5,`count`,ze,E),E=Me(T,0,`DemoAttributeSection`,He,E),Ne(E,`styles`,v`
		:host([theme='dark']) {
			background: var(--std-sys-color-inverse-surface);
			border-color: var(--std-sys-color-outline);
			color: var(--std-sys-color-inverse-on-surface);
		}
		:host([theme='dark']) :is(h2, p) {
			color: var(--std-sys-color-inverse-on-surface);
		}
		:host([theme='dark']) p.desc {
			opacity: 0.88;
		}
		:host([theme='dark']) code {
			background: rgb(255 255 255 / 0.12);
			color: inherit;
		}
	`),w(T,1,E);var Ue=Object.create,We=Object.defineProperty,Ge=Object.getOwnPropertyDescriptor,Ke=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),D=e=>{throw TypeError(e)},qe=(e,t,n)=>t in e?We(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Je=(e,t)=>We(e,`name`,{value:t,configurable:!0}),Ye=e=>[,,,Ue(e?.[Ke(`metadata`)]??null)],Xe=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],O=e=>e!==void 0&&typeof e!=`function`?D(`Function expected`):e,Ze=(e,t,n,r,i)=>({kind:Xe[e],name:t,metadata:r,addInitializer:e=>n._?D(`Already initialized`):i.push(O(e||null))}),Qe=(e,t)=>qe(t,Ke(`metadata`),e[3]),k=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},$e=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Xe[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Ge(d<4?i:{get[n](){return rt(this,a)},set[n](e){return it(this,a,e)}},n));d?p&&d<4&&Je(a,(d>2?`set `:d>1?`get `:``)+n):Je(i,n);for(var y=r.length-1;y>=0;y--)l=Ze(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>nt(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?rt:at)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>it(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?O(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?D(`Object expected`):(O(o=s.get)&&(v.get=o),O(o=s.set)&&(v.set=o),O(o=s.init)&&g.unshift(o));return d||Qe(e,i),v&&We(i,n,v),p?d^4?a:v:i},et=(e,t,n)=>qe(e,typeof t==`symbol`?t:t+``,n),tt=(e,t,n)=>t.has(e)||D(`Cannot `+n),nt=(e,t)=>Object(t)===t?e.has(t):D(`Cannot use the "in" operator on this value`),rt=(e,t,n)=>(tt(e,t,`read from private field`),n?n.call(e):t.get(e)),it=(e,t,n,r)=>(tt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),at=(e,t,n)=>(tt(e,t,`access private method`),n),ot,st,ct,A,lt,ut,dt,j,ft=e(`demo-theme`);ct=[o(`demo-theme-child`)];var pt=class extends (st=s,ot=[h(ft)],st){constructor(){super(...arguments),et(this,`theme`,k(A,8,this)),k(A,11,this)}template(){return()=>m`<p>Child reads context: mode = <strong>${this.theme.mode}</strong></p>`}};A=Ye(st),$e(A,5,`theme`,ot,pt),pt=$e(A,0,`DemoThemeChild`,ct,pt),k(A,1,pt),dt=[o(`demo-context-section`)];var mt=class extends (ut=s,lt=[g(ft)],ut){constructor(){super(...arguments),et(this,`theme`,k(j,8,this,f({mode:`light`}))),k(j,11,this)}template(){return()=>m`
				<h2>Context</h2>
				<p class="desc"><code>@provide(ThemeKey)</code> on this element provides <code>ThemeKey</code>; the nested <code>&lt;demo-theme-child&gt;</code> below reads it via <code>@consume(ThemeKey)</code> with no attributes/props passed through markup.</p>
				<div class="demo-actions">
					<button type="button" @click="${()=>this.theme.set({mode:this.theme.get().mode===`light`?`dark`:`light`})}">toggle (parent)</button>
				</div>
				<demo-theme-child></demo-theme-child>
			`}};j=Ye(ut),$e(j,5,`theme`,lt,mt),mt=$e(j,0,`DemoContextSection`,dt,mt),k(j,1,mt);var ht=Object.create,gt=Object.defineProperty,_t=Object.getOwnPropertyDescriptor,vt=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),M=e=>{throw TypeError(e)},yt=(e,t,n)=>t in e?gt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,bt=(e,t)=>gt(e,`name`,{value:t,configurable:!0}),xt=e=>[,,,ht(e?.[vt(`metadata`)]??null)],St=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],N=e=>e!==void 0&&typeof e!=`function`?M(`Function expected`):e,Ct=(e,t,n,r,i)=>({kind:St[e],name:t,metadata:r,addInitializer:e=>n._?M(`Already initialized`):i.push(N(e||null))}),wt=(e,t)=>yt(t,vt(`metadata`),e[3]),P=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Tt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=St[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&_t(d<4?i:{get[n](){return kt(this,a)},set[n](e){return jt(this,a,e)}},n));d?p&&d<4&&bt(a,(d>2?`set `:d>1?`get `:``)+n):bt(i,n);for(var y=r.length-1;y>=0;y--)l=Ct(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Ot(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?kt:Mt)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>jt(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?N(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?M(`Object expected`):(N(o=s.get)&&(v.get=o),N(o=s.set)&&(v.set=o),N(o=s.init)&&g.unshift(o));return d||wt(e,i),v&&gt(i,n,v),p?d^4?a:v:i},Et=(e,t,n)=>yt(e,typeof t==`symbol`?t:t+``,n),Dt=(e,t,n)=>t.has(e)||M(`Cannot `+n),Ot=(e,t)=>Object(t)===t?e.has(t):M(`Cannot use the "in" operator on this value`),kt=(e,t,n)=>(Dt(e,t,`read from private field`),n?n.call(e):t.get(e)),At=(e,t,n)=>t.has(e)?M(`Cannot add the same private member more than once`):t instanceof WeakSet?t.add(e):t.set(e,n),jt=(e,t,n,r)=>(Dt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Mt=(e,t,n)=>(Dt(e,t,`access private method`),n),Nt,Pt,Ft,It=[o(`demo-query-section`)],F,Lt,Rt,I=class extends (Ft=s,Pt=[i(`input`)],Nt=[n(`li`)],Ft){constructor(){super(...arguments),At(this,Lt),Et(this,`items`,f([`alpha`,`beta`,`gamma`])),Et(this,`input`,P(F,8,this)),P(F,11,this),Et(this,`listItems`,P(F,12,this)),P(F,15,this)}template(){return()=>m`
				<h2>Queries</h2>
				<p class="desc"><code>@query()</code> / <code>@queryAll()</code> resolve <code>this.querySelector(All)</code> on demand; <code>firstUpdated()</code> + <code>this.effect()</code> patch a node (the <code>.badge</code> span) directly.</p>
				<input class="demo-outlined-field" type="text" placeholder="add an item, press Enter" @keydown=${e=>Mt(this,Lt,Rt).call(this,e)} />
				<span class="demo-badge badge"></span>
				<ul>
					${this.items.get().map(e=>m`<li>${e}</li>`)}
				</ul>
				<div class="demo-actions">
					<button type="button" @click=${()=>this.input?.focus()}>focus input via @query</button>
					<button type="button" class="tonal" @click=${()=>console.log(`@queryAll() <li> count:`,this.listItems.length)}>log &lt;li&gt; count (console)</button>
				</div>
			`}firstUpdated(){let e=this.querySelector(`.badge`);this.effect(()=>{let t=this.items.get().length;e.textContent=`${t} item${t===1?``:`s`}`})}};F=xt(Ft),Lt=new WeakSet,Rt=function(e){if(e.key!==`Enter`)return;let t=this.input?.value.trim();t&&(this.items.set([...this.items.get(),t]),this.input&&(this.input.value=``))},Tt(F,5,`input`,Pt,I),Tt(F,5,`listItems`,Nt,I),I=Tt(F,0,`DemoQuerySection`,It,I),P(F,1,I);var zt=Object.create,Bt=Object.defineProperty,Vt=Object.getOwnPropertyDescriptor,Ht=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),L=e=>{throw TypeError(e)},Ut=(e,t,n)=>t in e?Bt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Wt=(e,t)=>Bt(e,`name`,{value:t,configurable:!0}),Gt=e=>[,,,zt(e?.[Ht(`metadata`)]??null)],Kt=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],R=e=>e!==void 0&&typeof e!=`function`?L(`Function expected`):e,qt=(e,t,n,r,i)=>({kind:Kt[e],name:t,metadata:r,addInitializer:e=>n._?L(`Already initialized`):i.push(R(e||null))}),Jt=(e,t)=>Ut(t,Ht(`metadata`),e[3]),Yt=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Xt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Kt[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Vt(d<4?i:{get[n](){return en(this,a)},set[n](e){return tn(this,a,e)}},n));d?p&&d<4&&Wt(a,(d>2?`set `:d>1?`get `:``)+n):Wt(i,n);for(var y=r.length-1;y>=0;y--)l=qt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>$t(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?en:nn)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>tn(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?R(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?L(`Object expected`):(R(o=s.get)&&(v.get=o),R(o=s.set)&&(v.set=o),R(o=s.init)&&g.unshift(o));return d||Jt(e,i),v&&Bt(i,n,v),p?d^4?a:v:i},Zt=(e,t,n)=>Ut(e,typeof t==`symbol`?t:t+``,n),Qt=(e,t,n)=>t.has(e)||L(`Cannot `+n),$t=(e,t)=>Object(t)===t?e.has(t):L(`Cannot use the "in" operator on this value`),en=(e,t,n)=>(Qt(e,t,`read from private field`),n?n.call(e):t.get(e)),tn=(e,t,n,r)=>(Qt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),nn=(e,t,n)=>(Qt(e,t,`access private method`),n),rn,an,on=[o(`demo-shadow-chip`)],z,sn,cn,ln,B=class extends (an=s,rn=[i(`button`)],an){constructor(){super(...arguments),Zt(this,`on`,f(!1)),Zt(this,`toggle`,Yt(z,8,this)),Yt(z,11,this)}template(){return()=>m`
				<style>
					:host { display: inline-block; }
					button {
						font: inherit;
						font-weight: 500;
						font-size: 0.875rem;
						padding: 0.625rem 1.5rem;
						border-radius: 9999px;
						border: none;
						background: var(--std-sys-color-primary, #6750a4);
						color: var(--std-sys-color-on-primary, #fff);
						cursor: pointer;
						box-shadow: 0 1px 2px rgb(0 0 0 / 0.3), 0 1px 3px 1px rgb(0 0 0 / 0.15);
					}
					button[data-off] {
						background: var(--std-sys-color-surface-container-highest, #e6e0e9);
						color: var(--std-sys-color-on-surface-variant, #49454f);
						box-shadow: none;
					}
				</style>
				<button
					type="button"
					data-off=${this.on.get()?null:``}
					@click=${()=>this.on.set(!this.on.get())}
				>
					${this.on.get()?`Encapsulated (shadow)`:`Click — themed only inside shadow`}
				</button>
			`}updated(){this.on.get()&&this.toggle&&this.toggle.focus()}};z=Gt(an),Xt(z,5,`toggle`,rn,B),B=Xt(z,0,`DemoShadowChip`,on,B),Zt(B,`shadowRootOptions`,{mode:`open`}),Yt(z,1,B),sn=[o(`demo-shadow-section`)];var un=class extends (ln=s){static styles=v`
		p {
			display: flex;
			flex-wrap: wrap;
			gap: 0.75rem;
			align-items: center;
		}
	`;template(){return()=>m`
				<h2>Shadow DOM</h2>
				<p class="desc">
					Set <code>static shadowRootOptions</code> on a <code>UIElement</code> subclass —
					<code>template()</code> renders into <code>shadowRoot</code>; <code>@query()</code> searches
					<code>renderRoot</code>, not the light DOM host.
				</p>
				<p>
					The chip uses shadow-only Std-styled rules. Global <code>button</code> styles from
					<code>demo-components.css</code> do not reach it — compare with the page button beside it.
				</p>
				<p>
					<demo-shadow-chip></demo-shadow-chip>
					<button type="button">ordinary page button</button>
				</p>
			`}};cn=Gt(ln),un=Xt(cn,0,`DemoShadowSection`,sn,un),Yt(cn,1,un);var dn=Object.create,fn=Object.defineProperty,pn=Object.getOwnPropertyDescriptor,mn=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),V=e=>{throw TypeError(e)},hn=(e,t,n)=>t in e?fn(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,gn=(e,t)=>fn(e,`name`,{value:t,configurable:!0}),_n=e=>[,,,dn(e?.[mn(`metadata`)]??null)],vn=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],H=e=>e!==void 0&&typeof e!=`function`?V(`Function expected`):e,yn=(e,t,n,r,i)=>({kind:vn[e],name:t,metadata:r,addInitializer:e=>n._?V(`Already initialized`):i.push(H(e||null))}),bn=(e,t)=>hn(t,mn(`metadata`),e[3]),xn=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Sn=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=vn[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&pn(d<4?i:{get[n](){return Tn(this,a)},set[n](e){return En(this,a,e)}},n));d?p&&d<4&&gn(a,(d>2?`set `:d>1?`get `:``)+n):gn(i,n);for(var y=r.length-1;y>=0;y--)l=yn(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>wn(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Tn:Dn)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>En(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?H(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?V(`Object expected`):(H(o=s.get)&&(v.get=o),H(o=s.set)&&(v.set=o),H(o=s.init)&&g.unshift(o));return d||bn(e,i),v&&fn(i,n,v),p?d^4?a:v:i},Cn=(e,t,n)=>t.has(e)||V(`Cannot `+n),wn=(e,t)=>Object(t)===t?e.has(t):V(`Cannot use the "in" operator on this value`),Tn=(e,t,n)=>(Cn(e,t,`read from private field`),n?n.call(e):t.get(e)),En=(e,t,n,r)=>(Cn(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Dn=(e,t,n)=>(Cn(e,t,`access private method`),n),On,kn,An,jn,Mn,Nn,Pn,Fn,In,Ln=v`
	:host { display: inline-flex; }
	button {
		font: inherit;
		font-weight: 500;
		font-size: 0.875rem;
		padding: 0.625rem 1.5rem;
		border-radius: 9999px;
		border: none;
		background: var(--std-sys-color-tertiary, #7d5260);
		color: var(--std-sys-color-on-tertiary, #fff);
		cursor: pointer;
	}
`;On=[o(`demo-css-chip`)];var Rn=class extends (An=s){static shadowRootOptions={mode:`open`};static styles=Ln;count=f(0);template(){return()=>m`<button type="button" @click=${()=>this.count.update(e=>e+1)}>clicked ${this.count.get()}×</button>`}};kn=_n(An),Rn=Sn(kn,0,`DemoCssChip`,On,Rn),xn(kn,1,Rn);var zn=v`
	:host {
		display: inline-block;
		margin: 0 0.35rem 0.35rem 0;
		padding: 0.2rem 0.65rem;
		font-size: 0.75rem;
		font-weight: 500;
		border-radius: var(--std-shape-corner-full, 9999px);
		background: var(--std-sys-color-tertiary-container, #ffd8e4);
		color: var(--std-sys-color-on-tertiary-container, #31101d);
	}
`;jn=[o(`demo-css-badge`)];var Bn=class extends (Nn=s){static styles=zn};Mn=_n(Nn),Bn=Sn(Mn,0,`DemoCssBadge`,jn,Bn),xn(Mn,1,Bn),Pn=[o(`demo-css-section`)];var Vn=class extends (In=s){template(){return()=>m`
				<h2>CSS templates</h2>
				<p class="desc">
					<code>css\`...\`</code> tags a literal as CSS (cached, composable, rejects raw strings —
					use <code>unsafeCss()</code> to opt in). <code>static styles</code> on a
					<code>UIElement</code> applies it as a real <code>CSSStyleSheet</code>: adopted via
					<code>adoptedStyleSheets</code> for a shadow root (shared by reference, one instance
					below), or — with no shadow boundary to hold it — adopted onto <code>document</code>
					once per tag, wrapped in <code>@scope (tag-name)</code> so it still can't leak to
					unrelated markup, no matter how many instances share it.
				</p>
				<p>
					<demo-css-chip></demo-css-chip>
					<demo-css-chip></demo-css-chip>
				</p>
				<p class="desc">
					Five <code>&lt;demo-css-badge&gt;</code> light-DOM instances below share a single
					<code>@scope</code>-wrapped stylesheet on <code>document</code> — open devtools and
					check <code>document.adoptedStyleSheets</code> (or a fallback <code>&lt;style&gt;</code>
					in <code>&lt;head&gt;</code>) for exactly one entry mentioning <code>demo-css-badge</code>.
				</p>
				<p>
					${[1,2,3,4,5].map(e=>m`<demo-css-badge>badge ${e}</demo-css-badge>`)}
				</p>
			`}};Fn=_n(In),Vn=Sn(Fn,0,`DemoCssSection`,Pn,Vn),xn(Fn,1,Vn);var Hn=Object.create,Un=Object.defineProperty,Wn=Object.getOwnPropertyDescriptor,Gn=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),U=e=>{throw TypeError(e)},Kn=(e,t,n)=>t in e?Un(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,qn=(e,t)=>Un(e,`name`,{value:t,configurable:!0}),Jn=e=>[,,,Hn(e?.[Gn(`metadata`)]??null)],Yn=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],W=e=>e!==void 0&&typeof e!=`function`?U(`Function expected`):e,Xn=(e,t,n,r,i)=>({kind:Yn[e],name:t,metadata:r,addInitializer:e=>n._?U(`Already initialized`):i.push(W(e||null))}),Zn=(e,t)=>Kn(t,Gn(`metadata`),e[3]),Qn=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},$n=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Yn[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Wn(d<4?i:{get[n](){return nr(this,a)},set[n](e){return rr(this,a,e)}},n));d?p&&d<4&&qn(a,(d>2?`set `:d>1?`get `:``)+n):qn(i,n);for(var y=r.length-1;y>=0;y--)l=Xn(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>tr(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?nr:ir)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>rr(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?W(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?U(`Object expected`):(W(o=s.get)&&(v.get=o),W(o=s.set)&&(v.set=o),W(o=s.init)&&g.unshift(o));return d||Zn(e,i),v&&Un(i,n,v),p?d^4?a:v:i},er=(e,t,n)=>t.has(e)||U(`Cannot `+n),tr=(e,t)=>Object(t)===t?e.has(t):U(`Cannot use the "in" operator on this value`),nr=(e,t,n)=>(er(e,t,`read from private field`),n?n.call(e):t.get(e)),rr=(e,t,n,r)=>(er(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ir=(e,t,n)=>(er(e,t,`access private method`),n),ar=[o(`demo-directives-section`)],or,sr,cr=class extends (sr=s){active=f(!1);big=f(!1);template(){return()=>{let e={active:this.active.get(),"demo-box":!0},n={padding:this.big.get()?`1.5rem`:`0.75rem`,fontSize:this.big.get()?`1.125rem`:`1rem`,transition:`all 150ms ease`};return m`
				<h2>Directives</h2>
				<p class="desc"><code>classMap</code> toggles individual classes via <code>classList</code>; <code>styleMap</code> sets individual inline style properties - both can coexist with static text/other classes in the same attribute; <code>unsafeHtml</code> injects raw markup (trusted input only).</p>
				<div class="${p(e)} demo-box" style=${c(n)}>
					classMap + styleMap controlled box (mixed with static "class"/"style" text)
				</div>
				<div class="demo-actions">
					<button type="button" @click=${()=>this.active.set(!this.active.get())}>toggle active class</button>
					<button type="button" class="tonal" @click=${()=>this.big.set(!this.big.get())}>toggle size style</button>
				</div>
				<div>${t(`<em>rendered via <code>unsafeHtml</code></em>`)}</div>
			`}}};or=Jn(sr),cr=$n(or,0,`DemoDirectivesSection`,ar,cr),Qn(or,1,cr);var lr=Object.create,ur=Object.defineProperty,dr=Object.getOwnPropertyDescriptor,fr=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),pr=e=>{throw TypeError(e)},mr=(e,t,n)=>t in e?ur(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,hr=(e,t)=>ur(e,`name`,{value:t,configurable:!0}),gr=e=>[,,,lr(e?.[fr(`metadata`)]??null)],_r=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],G=e=>e!==void 0&&typeof e!=`function`?pr(`Function expected`):e,vr=(e,t,n,r,i)=>({kind:_r[e],name:t,metadata:r,addInitializer:e=>n._?pr(`Already initialized`):i.push(G(e||null))}),yr=(e,t)=>mr(t,fr(`metadata`),e[3]),br=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},xr=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=_r[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&dr(d<4?i:{get[n](){return wr(this,a)},set[n](e){return Tr(this,a,e)}},n));d?p&&d<4&&hr(a,(d>2?`set `:d>1?`get `:``)+n):hr(i,n);for(var y=r.length-1;y>=0;y--)l=vr(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Cr(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?wr:Er)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Tr(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?G(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?pr(`Object expected`):(G(o=s.get)&&(v.get=o),G(o=s.set)&&(v.set=o),G(o=s.init)&&g.unshift(o));return d||yr(e,i),v&&ur(i,n,v),p?d^4?a:v:i},Sr=(e,t,n)=>t.has(e)||pr(`Cannot `+n),Cr=(e,t)=>Object(t)===t?e.has(t):pr(`Cannot use the "in" operator on this value`),wr=(e,t,n)=>(Sr(e,t,`read from private field`),n?n.call(e):t.get(e)),Tr=(e,t,n,r)=>(Sr(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Er=(e,t,n)=>(Sr(e,t,`access private method`),n),Dr=[o(`demo-bindings-section`)],Or,kr,Ar=class extends (kr=s){static styles=v`
		.demo-self {
			display: inline-flex;
			align-items: center;
			gap: 0.5rem;
			padding: 0.5rem 0.75rem;
			border: 1px dashed var(--std-sys-color-outline);
			border-radius: var(--std-shape-corner-small, 8px);
		}

		.demo-log {
			margin: 0.75rem 0 0;
			min-height: 5.5em;
			padding: 0.5rem 0.75rem;
			font-family: 'Roboto Mono', ui-monospace, monospace;
			font-size: 0.8rem;
			background: var(--std-sys-color-surface-container-high);
			border-radius: 4px;
			white-space: pre-wrap;
		}
	`;active=f(!1);hue=f(210);log=f([]);note(e){this.log.set([e,...this.log.get()].slice(0,6))}onceHandler=u(()=>this.note(`handler.options { once }: fired (and removed)`),{once:!0});captureHandler=u(()=>this.note(`handler.options { capture }: runs BEFORE the inner click`),{capture:!0});overrideHandler=u(()=>this.note(`modifier .once overridden by options { once: false }: still firing`),{once:!1});template(){return()=>m`
				<h2>Binding modifiers</h2>
				<p class="desc">
					<code>@event.modifier</code> adds <code>once</code>, <code>prevent</code>, <code>stop</code>,
					<code>stop-immediate</code> and <code>self</code> without handler boilerplate.
					<code>class.name</code> / <code>style.prop</code> bind one class or style property and leave the rest alone.
				</p>
	
				<div class="demo-actions">
					<button type="button" @click.once=${()=>this.note(`@click.once: fired (and removed)`)}>
						@click.once
					</button>
					<form @submit.prevent=${()=>this.note(`@submit.prevent: no page reload`)}>
						<button type="submit" class="tonal">@submit.prevent</button>
					</form>
				</div>
	
				<div class="demo-actions" @click=${()=>this.note(`outer: reached the parent`)}>
					<button type="button" @click.stop=${()=>this.note(`@click.stop: parent not notified`)}>
						@click.stop
					</button>
					<button type="button" @click=${()=>this.note(`plain click: bubbles to the parent`)}>
						plain click
					</button>
					<span
						class="demo-self"
						@click.self=${()=>this.note(`@click.self: clicked the span itself`)}
					>
						@click.self <button type="button" class="tonal">inner (ignored)</button>
					</span>
				</div>
	
				<div class="demo-actions">
					<button type="button" @click=${this.onceHandler}>handler.options once</button>
					<span class="demo-self" @click=${this.captureHandler}>
						capture on parent
						<button type="button" class="tonal" @click=${()=>this.note(`inner click`)}>inner</button>
					</span>
					<button type="button" @click.once=${this.overrideHandler}>.once overridden by options</button>
				</div>
	
				<div class="demo-actions">
					<button
						type="button"
						class.active=${this.active.get()}
						style.background=${this.active.get()?`hsl(${this.hue.get()} 70% 45%)`:null}
						style.color=${this.active.get()?`white`:null}
						style.--hue=${this.hue.get()}
						@click=${()=>this.active.set(!this.active.get())}
					>
						class.active + style.background
					</button>
					<label>
						hue
						<input
							type="range"
							min="0"
							max="360"
							.value=${this.hue.get()}
							@input=${e=>this.hue.set(Number(e.target.value))}
						/>
					</label>
				</div>
	
				<pre class="demo-log">${this.log.get().join(`
`)||`events log here`}</pre>
			`}};Or=gr(kr),Ar=xr(Or,0,`DemoBindingsSection`,Dr,Ar),br(Or,1,Ar);var jr=Object.create,Mr=Object.defineProperty,Nr=Object.getOwnPropertyDescriptor,Pr=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),K=e=>{throw TypeError(e)},Fr=(e,t,n)=>t in e?Mr(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Ir=(e,t)=>Mr(e,`name`,{value:t,configurable:!0}),Lr=e=>[,,,jr(e?.[Pr(`metadata`)]??null)],Rr=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],zr=e=>e!==void 0&&typeof e!=`function`?K(`Function expected`):e,Br=(e,t,n,r,i)=>({kind:Rr[e],name:t,metadata:r,addInitializer:e=>n._?K(`Already initialized`):i.push(zr(e||null))}),Vr=(e,t)=>Fr(t,Pr(`metadata`),e[3]),Hr=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Ur=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Rr[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Nr(d<4?i:{get[n](){return Kr(this,a)},set[n](e){return qr(this,a,e)}},n));d?p&&d<4&&Ir(a,(d>2?`set `:d>1?`get `:``)+n):Ir(i,n);for(var y=r.length-1;y>=0;y--)l=Br(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Gr(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Kr:Jr)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>qr(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?zr(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?K(`Object expected`):(zr(o=s.get)&&(v.get=o),zr(o=s.set)&&(v.set=o),zr(o=s.init)&&g.unshift(o));return d||Vr(e,i),v&&Mr(i,n,v),p?d^4?a:v:i},Wr=(e,t,n)=>t.has(e)||K(`Cannot `+n),Gr=(e,t)=>Object(t)===t?e.has(t):K(`Cannot use the "in" operator on this value`),Kr=(e,t,n)=>(Wr(e,t,`read from private field`),n?n.call(e):t.get(e)),qr=(e,t,n,r)=>(Wr(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Jr=(e,t,n)=>(Wr(e,t,`access private method`),n),Yr=[o(`demo-event-extensions-section`)],Xr,Zr,Qr=class extends (Zr=s){typed=f(``);debounced=f(``);combos=f([]);template(){return()=>m`
				<h2>Event extensions</h2>
				<p class="desc">
					<code>@input.debounce:300</code> runs the handler once typing pauses.
					<code>@keyup.ctrl+enter.ctrl+y</code> runs only for Ctrl+Enter or ctrl+y.
				</p>
	
				<div class="demo-actions">
					<input
						placeholder="type quickly..."
						@input=${e=>this.typed.set(e.target.value)}
						@input.debounce:300=${e=>this.debounced.set(e.target.value)}
					/>
					<span>live: ${this.typed.get()} | debounced: ${this.debounced.get()}</span>
				</div>
	
				<div class="demo-actions">
					<input
						placeholder="focus, press Ctrl+Enter or ctrl+y"
						@keyup.ctrl+enter.ctrl+y=${e=>this.combos.set([`${e.ctrlKey?`Ctrl+`:``}${e.shiftKey?`Shift+`:``}${e.key}`,...this.combos.get()].slice(0,5))}
					/>
				</div>
	
				<pre class="demo-log">${this.combos.get().join(`
`)||`matching combos log here`}</pre>
			`}};Xr=Lr(Zr),Qr=Ur(Xr,0,`DemoEventExtensionsSection`,Yr,Qr),Hr(Xr,1,Qr);var $r=Object.create,ei=Object.freeze,ti=Object.defineProperty,ni=Object.getOwnPropertyDescriptor,ri=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),ii=e=>{throw TypeError(e)},ai=(e,t,n)=>t in e?ti(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,oi=(e,t)=>ti(e,`name`,{value:t,configurable:!0}),si=e=>[,,,$r(e?.[ri(`metadata`)]??null)],ci=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],li=e=>e!==void 0&&typeof e!=`function`?ii(`Function expected`):e,ui=(e,t,n,r,i)=>({kind:ci[e],name:t,metadata:r,addInitializer:e=>n._?ii(`Already initialized`):i.push(li(e||null))}),di=(e,t)=>ai(t,ri(`metadata`),e[3]),fi=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},pi=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=ci[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&ni(d<4?i:{get[n](){return gi(this,a)},set[n](e){return _i(this,a,e)}},n));d?p&&d<4&&oi(a,(d>2?`set `:d>1?`get `:``)+n):oi(i,n);for(var y=r.length-1;y>=0;y--)l=ui(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>hi(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?gi:vi)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>_i(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?li(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?ii(`Object expected`):(li(o=s.get)&&(v.get=o),li(o=s.set)&&(v.set=o),li(o=s.init)&&g.unshift(o));return d||di(e,i),v&&ti(i,n,v),p?d^4?a:v:i},mi=(e,t,n)=>t.has(e)||ii(`Cannot `+n),hi=(e,t)=>Object(t)===t?e.has(t):ii(`Cannot use the "in" operator on this value`),gi=(e,t,n)=>(mi(e,t,`read from private field`),n?n.call(e):t.get(e)),_i=(e,t,n,r)=>(mi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),vi=(e,t,n)=>(mi(e,t,`access private method`),n),yi=(e,t)=>ei(ti(e,`raw`,{value:ei(t||e.slice())})),bi=[o(`demo-text-only-section`)],xi,Si,Ci,wi=class extends (Si=s){name=f(`std-ui`);hue=f(210);note=f(`<b>not bold</b> - values are text, never markup`);readBackText=f(``);readBack=()=>{let e=this.querySelector(`#text-only-data`),t=JSON.parse(e.textContent);this.readBackText.set(`parsed from the DOM: name = ${JSON.stringify(t.name)}, hue = ${t.hue}`)};template(){return()=>{let e=JSON.stringify({name:this.name.get(),hue:this.hue.get()},null,2);return m(Ci||=yi([`
				<h2>Text-only elements</h2>
				<p class="desc">
					<code>&lt;title&gt;</code>, <code>&lt;textarea&gt;</code>, <code>&lt;style&gt;</code> and
					<code>&lt;script&gt;</code> hold plain text, so several <code>\${}</code> plus static text become one string.
				</p>

				<div class="demo-actions">
					<label>name <input .value=`,` @input=`,` /></label>
					<label>
						hue
						<input type="range" min="0" max="360" .value=`,`
							@input=`,` />
					</label>
				</div>

				<!-- <title>: normally hidden by the browser; shown here so the joined text is visible. -->
				<style>
					.text-only-sample { padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid hsl(`,` 60% 50%); }
					.text-only-sample .swatch { background: hsl(`,` 70% 45%); color: white; padding: 0.25rem 0.5rem; border-radius: 4px; }
					.text-only-sample title { display: block; font-weight: 600; }
				</style>
				<div class="text-only-sample">
					<title>Hello `,`, hue `,`&deg; (&amp; entities in static text decode)</title>
					<span class="swatch">live &lt;style&gt;: the colors follow the slider</span>
				</div>

				<p>&lt;textarea&gt; default value (type in it: later renders no longer overwrite what you typed):</p>
				<textarea rows="2" cols="40">Notes for `,`</textarea>

				<p>Inert <code>&lt;script type="application/json"&gt;</code> data block (never executes):</p>
				<script type="application/json" id="text-only-data">`,`<\/script>
				<div class="demo-actions">
					<button type="button" @click=`,`>read it back with JSON.parse</button>
				</div>
				<pre class="demo-log">`,`</pre>

				<p>Markup in a value stays text:</p>
				<div class="text-only-sample"><title>`,`</title></div>
			`],[`
				<h2>Text-only elements</h2>
				<p class="desc">
					<code>&lt;title&gt;</code>, <code>&lt;textarea&gt;</code>, <code>&lt;style&gt;</code> and
					<code>&lt;script&gt;</code> hold plain text, so several <code>\\\${}</code> plus static text become one string.
				</p>

				<div class="demo-actions">
					<label>name <input .value=`,` @input=`,` /></label>
					<label>
						hue
						<input type="range" min="0" max="360" .value=`,`
							@input=`,` />
					</label>
				</div>

				<!-- <title>: normally hidden by the browser; shown here so the joined text is visible. -->
				<style>
					.text-only-sample { padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid hsl(`,` 60% 50%); }
					.text-only-sample .swatch { background: hsl(`,` 70% 45%); color: white; padding: 0.25rem 0.5rem; border-radius: 4px; }
					.text-only-sample title { display: block; font-weight: 600; }
				</style>
				<div class="text-only-sample">
					<title>Hello `,`, hue `,`&deg; (&amp; entities in static text decode)</title>
					<span class="swatch">live &lt;style&gt;: the colors follow the slider</span>
				</div>

				<p>&lt;textarea&gt; default value (type in it: later renders no longer overwrite what you typed):</p>
				<textarea rows="2" cols="40">Notes for `,`</textarea>

				<p>Inert <code>&lt;script type="application/json"&gt;</code> data block (never executes):</p>
				<script type="application/json" id="text-only-data">`,`<\/script>
				<div class="demo-actions">
					<button type="button" @click=`,`>read it back with JSON.parse</button>
				</div>
				<pre class="demo-log">`,`</pre>

				<p>Markup in a value stays text:</p>
				<div class="text-only-sample"><title>`,`</title></div>
			`]),this.name.get(),e=>this.name.set(e.target.value),this.hue.get(),e=>this.hue.set(Number(e.target.value)),this.hue.get(),this.hue.get(),this.name.get(),this.hue.get(),this.name.get(),e,this.readBack,this.readBackText.get()||`press the button: the script element is parsed, not the signals`,this.note.get())}}};xi=si(Si),wi=pi(xi,0,`DemoTextOnlySection`,bi,wi),fi(xi,1,wi);var Ti=Object.create,Ei=Object.defineProperty,Di=Object.getOwnPropertyDescriptor,Oi=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),ki=e=>{throw TypeError(e)},Ai=(e,t,n)=>t in e?Ei(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,ji=(e,t)=>Ei(e,`name`,{value:t,configurable:!0}),Mi=e=>[,,,Ti(e?.[Oi(`metadata`)]??null)],Ni=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],Pi=e=>e!==void 0&&typeof e!=`function`?ki(`Function expected`):e,Fi=(e,t,n,r,i)=>({kind:Ni[e],name:t,metadata:r,addInitializer:e=>n._?ki(`Already initialized`):i.push(Pi(e||null))}),Ii=(e,t)=>Ai(t,Oi(`metadata`),e[3]),Li=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Ri=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Ni[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Di(d<4?i:{get[n](){return Vi(this,a)},set[n](e){return Hi(this,a,e)}},n));d?p&&d<4&&ji(a,(d>2?`set `:d>1?`get `:``)+n):ji(i,n);for(var y=r.length-1;y>=0;y--)l=Fi(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Bi(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Vi:Ui)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Hi(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?Pi(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?ki(`Object expected`):(Pi(o=s.get)&&(v.get=o),Pi(o=s.set)&&(v.set=o),Pi(o=s.init)&&g.unshift(o));return d||Ii(e,i),v&&Ei(i,n,v),p?d^4?a:v:i},zi=(e,t,n)=>t.has(e)||ki(`Cannot `+n),Bi=(e,t)=>Object(t)===t?e.has(t):ki(`Cannot use the "in" operator on this value`),Vi=(e,t,n)=>(zi(e,t,`read from private field`),n?n.call(e):t.get(e)),Hi=(e,t,n,r)=>(zi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ui=(e,t,n)=>(zi(e,t,`access private method`),n),Wi,Gi,Ki,qi=1;Wi=[o(`demo-todo-section`)];var Ji=class extends (Ki=s){static styles=v`
		.demo-todo-list {
			list-style: none;
			margin: 0;
			padding: 0;
		}

		.demo-todo-item {
			display: flex;
			align-items: center;
			gap: 0.75rem;
			padding: 0.5rem 0;
			border-bottom: 1px solid var(--std-sys-color-outline-variant);
		}

		.demo-todo-item:last-child {
			border-bottom: none;
		}

		.demo-todo-item span.done {
			text-decoration: line-through;
			color: var(--std-sys-color-on-surface-variant);
		}

		.demo-todo-item button.tonal {
			padding: 0.35rem 0.65rem;
			min-width: 2.25rem;
		}

		.demo-todo-form {
			display: flex;
			gap: 0.75rem;
			margin-top: 1rem;
		}

		.demo-todo-form .demo-outlined-field {
			flex: 1;
		}
	`;todos=f([{id:qi++,text:`Read the std-ui docs`,done:!0},{id:qi++,text:`Build a demo app`,done:!1}]);template(){return()=>{let e=this.todos.get(),t=d(()=>this.todos.get().filter(e=>!e.done).length).get();return m`
				<h2>Putting it together: a tiny todo list</h2>
				<p class="desc">A realistic composition of <code>store()</code>, list rendering, and event bindings — no framework, no virtual DOM.</p>
				<p>${t} remaining of ${e.length}</p>
				<ul class="demo-todo-list">
					${e.map(e=>m`
						<li class="demo-todo-item">
							<input type="checkbox" .checked=${e.done} @change=${()=>this.#e(e.id)} />
							<span class=${e.done?`done`:``}>${e.text}</span>
							<button type="button" class="tonal" style="margin-left:auto;" @click=${()=>this.#t(e.id)}>✕</button>
						</li>
					`)}
				</ul>
				<form class="demo-todo-form" @submit=${e=>this.#n(e)}>
					<input class="demo-outlined-field" type="text" name="text" placeholder="new todo" />
					<button type="submit">add</button>
				</form>
			`}}#e(e){this.todos.set(this.todos.get().map(t=>t.id===e?{...t,done:!t.done}:t))}#t(e){this.todos.set(this.todos.get().filter(t=>t.id!==e))}#n(e){e.preventDefault();let t=e.currentTarget,n=t.elements.namedItem(`text`).value.trim();n&&(this.todos.set([...this.todos.get(),{id:qi++,text:n,done:!1}]),t.reset())}};Gi=Mi(Ki),Ji=Ri(Gi,0,`DemoTodoSection`,Wi,Ji),Li(Gi,1,Ji);var Yi=Object.create,Xi=Object.defineProperty,Zi=Object.getOwnPropertyDescriptor,Qi=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),$i=e=>{throw TypeError(e)},ea=(e,t,n)=>t in e?Xi(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,ta=(e,t)=>Xi(e,`name`,{value:t,configurable:!0}),na=e=>[,,,Yi(e?.[Qi(`metadata`)]??null)],ra=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],ia=e=>e!==void 0&&typeof e!=`function`?$i(`Function expected`):e,aa=(e,t,n,r,i)=>({kind:ra[e],name:t,metadata:r,addInitializer:e=>n._?$i(`Already initialized`):i.push(ia(e||null))}),oa=(e,t)=>ea(t,Qi(`metadata`),e[3]),sa=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ca=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=ra[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Zi(d<4?i:{get[n](){return da(this,a)},set[n](e){return fa(this,a,e)}},n));d?p&&d<4&&ta(a,(d>2?`set `:d>1?`get `:``)+n):ta(i,n);for(var y=r.length-1;y>=0;y--)l=aa(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>ua(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?da:pa)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>fa(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?ia(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?$i(`Object expected`):(ia(o=s.get)&&(v.get=o),ia(o=s.set)&&(v.set=o),ia(o=s.init)&&g.unshift(o));return d||oa(e,i),v&&Xi(i,n,v),p?d^4?a:v:i},la=(e,t,n)=>t.has(e)||$i(`Cannot `+n),ua=(e,t)=>Object(t)===t?e.has(t):$i(`Cannot use the "in" operator on this value`),da=(e,t,n)=>(la(e,t,`read from private field`),n?n.call(e):t.get(e)),fa=(e,t,n,r)=>(la(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),pa=(e,t,n)=>(la(e,t,`access private method`),n),ma=[o(`demo-keyed-lists-section`)],ha,ga,_a=class extends (ga=s){static styles=v`
		.demo-chore-list {
			list-style: none;
			margin: 0;
			padding: 0;
		}

		.demo-chore-item {
			padding: 0.5rem 0;
			border-bottom: 1px solid var(--std-sys-color-outline-variant);
		}

		.demo-chore-item:last-child {
			border-bottom: none;
		}

		.demo-chore-item label {
			display: flex;
			align-items: center;
			gap: 0.75rem;
			cursor: pointer;
		}
	`;chores=f([{id:`wash`,label:`Wash dishes`},{id:`mail`,label:`Check mail`},{id:`walk`,label:`Walk the dog`},{id:`read`,label:`Read a chapter`}],{key:e=>e.id});template(){return()=>m`
				<h2>Keyed lists (<code>map</code>)</h2>
				<p class="desc">
					Sort the chores, then check a box and sort again — the checkbox stays with the same chore because the store is keyed by <code>id</code>, not list index. The todo section above uses a plain <code>.map()</code> (positional).
				</p>
				<div class="demo-actions">
					<button type="button" @click=${()=>this.sortByLabel(1)}>A → Z</button>
					<button type="button" class="tonal" @click=${()=>this.sortByLabel(-1)}>Z → A</button>
				</div>
				<ul class="demo-chore-list">
					${_(this.chores,e=>m`
							<li class="demo-chore-item" data-id=${e.id}>
								<label>
									<input type="checkbox" />
									<span>${e.id}) ${e.label}</span>
								</label>
							</li>
						`)}
				</ul>
			`}sortByLabel(e){this.chores.set([...this.chores.peek()].sort((t,n)=>t.label.localeCompare(n.label)*e))}};ha=na(ga),_a=ca(ha,0,`DemoKeyedListsSection`,ma,_a),sa(ha,1,_a);var va=Object.create,ya=Object.defineProperty,ba=Object.getOwnPropertyDescriptor,xa=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),Sa=e=>{throw TypeError(e)},Ca=(e,t,n)=>t in e?ya(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,wa=(e,t)=>ya(e,`name`,{value:t,configurable:!0}),Ta=e=>[,,,va(e?.[xa(`metadata`)]??null)],Ea=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],Da=e=>e!==void 0&&typeof e!=`function`?Sa(`Function expected`):e,Oa=(e,t,n,r,i)=>({kind:Ea[e],name:t,metadata:r,addInitializer:e=>n._?Sa(`Already initialized`):i.push(Da(e||null))}),ka=(e,t)=>Ca(t,xa(`metadata`),e[3]),Aa=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ja=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Ea[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&ba(d<4?i:{get[n](){return Pa(this,a)},set[n](e){return Fa(this,a,e)}},n));d?p&&d<4&&wa(a,(d>2?`set `:d>1?`get `:``)+n):wa(i,n);for(var y=r.length-1;y>=0;y--)l=Oa(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Na(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Pa:Ia)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Fa(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?Da(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?Sa(`Object expected`):(Da(o=s.get)&&(v.get=o),Da(o=s.set)&&(v.set=o),Da(o=s.init)&&g.unshift(o));return d||ka(e,i),v&&ya(i,n,v),p?d^4?a:v:i},Ma=(e,t,n)=>t.has(e)||Sa(`Cannot `+n),Na=(e,t)=>Object(t)===t?e.has(t):Sa(`Cannot use the "in" operator on this value`),Pa=(e,t,n)=>(Ma(e,t,`read from private field`),n?n.call(e):t.get(e)),Fa=(e,t,n,r)=>(Ma(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ia=(e,t,n)=>(Ma(e,t,`access private method`),n),La,Ra,za,Ba=[40,120,200],Va=e=>m`<circle r="20" cx="${e}" cy="40" fill="tomato"></circle>`,Ha=e=>a`<circle r="20" cx="${e}" cy="40" fill="seagreen"></circle>`;La=[o(`demo-svg-section`)];var Ua=class extends (za=s){report=f(``);template(){return()=>m`
				<h2>SVG fragments (<code>svg</code>)</h2>
				<p class="desc">
					The HTML parser only creates SVG elements inside an <code>&lt;svg&gt;</code>. A fragment such as
					<code>&lt;circle&gt;</code> written with <code>t</code> has no <code>&lt;svg&gt;</code> ancestor in its own
					string, so it becomes an <code>HTMLUnknownElement</code> and nothing is drawn - even when it is later
					placed inside a real <code>&lt;svg&gt;</code>. Use <code>svg</code> for fragments that will be embedded into an
					existing <code>&lt;svg&gt;</code>. A complete <code>&lt;svg&gt;...&lt;/svg&gt;</code> works with plain <code>t</code>.
				</p>
				<div class="demo-actions">
					<div style="background:#fce8e6;border:1px solid #ea4335;border-radius:12px;padding:0.5rem 1rem">
						<p style="color:#c5221f;font-weight:500">&#10008; <code>t</code> fragment - not drawn</p>
						<svg id="svg-plain" width="240" height="80" style="border:1px solid #888">${Ba.map(Va)}</svg>
					</div>
					<div style="background:#e6f4ea;border:1px solid #34a853;border-radius:12px;padding:0.5rem 1rem">
						<p style="color:#137333;font-weight:500">&#10004; <code>svg</code> fragment - drawn</p>
						<svg id="svg-tag" width="240" height="80" style="border:1px solid #888">${Ba.map(Ha)}</svg>
					</div>
				</div>
				<pre style="white-space:pre-wrap;font-size:0.8rem">${this.report.get()}</pre>
			`}firstUpdated(){requestAnimationFrame(()=>this.report.set(this.describe()))}describe(){let e=e=>[...this.querySelectorAll(`#${e} circle`)].map(e=>{let t=e.getBoundingClientRect();return`  ${e.constructor.name} ns=${e.namespaceURI} size=${t.width}x${t.height}`});return`t:
${e(`svg-plain`).join(`
`)}

svg:
${e(`svg-tag`).join(`
`)}`}};Ra=Ta(za),Ua=ja(Ra,0,`DemoSvgSection`,La,Ua),Aa(Ra,1,Ua);var Wa=Object.create,Ga=Object.defineProperty,Ka=Object.getOwnPropertyDescriptor,qa=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),Ja=e=>{throw TypeError(e)},Ya=(e,t,n)=>t in e?Ga(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Xa=(e,t)=>Ga(e,`name`,{value:t,configurable:!0}),Za=e=>[,,,Wa(e?.[qa(`metadata`)]??null)],Qa=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],$a=e=>e!==void 0&&typeof e!=`function`?Ja(`Function expected`):e,eo=(e,t,n,r,i)=>({kind:Qa[e],name:t,metadata:r,addInitializer:e=>n._?Ja(`Already initialized`):i.push($a(e||null))}),to=(e,t)=>Ya(t,qa(`metadata`),e[3]),no=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ro=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Qa[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Ka(d<4?i:{get[n](){return oo(this,a)},set[n](e){return so(this,a,e)}},n));d?p&&d<4&&Xa(a,(d>2?`set `:d>1?`get `:``)+n):Xa(i,n);for(var y=r.length-1;y>=0;y--)l=eo(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>ao(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?oo:co)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>so(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?$a(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?Ja(`Object expected`):($a(o=s.get)&&(v.get=o),$a(o=s.set)&&(v.set=o),$a(o=s.init)&&g.unshift(o));return d||to(e,i),v&&Ga(i,n,v),p?d^4?a:v:i},io=(e,t,n)=>t.has(e)||Ja(`Cannot `+n),ao=(e,t)=>Object(t)===t?e.has(t):Ja(`Cannot use the "in" operator on this value`),oo=(e,t,n)=>(io(e,t,`read from private field`),n?n.call(e):t.get(e)),so=(e,t,n,r)=>(io(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),co=(e,t,n)=>(io(e,t,`access private method`),n),lo,uo,fo,q=e=>r`<mi>${e}</mi>`,J=e=>r`<mn>${e}</mn>`,Y=e=>r`<mo>${e}</mo>`,X=(...e)=>r`<mrow>${e}</mrow>`,po=(e,t)=>r`<mfrac>${X(e)}${X(t)}</mfrac>`,mo=e=>r`<msqrt>${e}</msqrt>`,Z=(e,t)=>r`<msup>${X(e)}${X(t)}</msup>`,ho=(e,t)=>r`<msub>${X(e)}${X(t)}</msub>`,go=(e,t,n)=>r`<mrow><munderover><mo>&sum;</mo>${X(e)}${X(t)}</munderover>${n}</mrow>`,_o=(e,t,n)=>r`<mrow><msubsup><mo>&int;</mo>${X(e)}${X(t)}</msubsup>${n}</mrow>`,vo=e=>r`<mrow><mo>(</mo><mtable>${e.map(e=>r`<mtr>${e.map(e=>r`<mtd>${e}</mtd>`)}</mtr>`)}</mtable><mo>)</mo></mrow>`,yo=(e,t)=>m`<mfrac><mi>${e}</mi><mi>${t}</mi></mfrac>`,bo=e=>Number.isInteger(e)?String(e):e.toFixed(3);lo=[o(`demo-mathml-section`)];var xo=class extends (fo=s){a=f(1);b=f(-3);c=f(2);report=f(``);template(){return()=>{let[e,t,n]=[this.a.get(),this.b.get(),this.c.get()],i=t*t-4*e*n,a=r`<math display="block">
				${q(`x`)}${Y(`=`)}
				${po([Y(`−`),q(`b`),Y(`±`),mo([Z(q(`b`),J(2)),Y(`−`),J(4),q(`a`),q(`c`)])],[J(2),q(`a`)])}
			</math>`,o=e===0?`a must not be 0`:i>=0?`x\u2081 = ${bo((-t+Math.sqrt(i))/(2*e))},  x\u2082 = ${bo((-t-Math.sqrt(i))/(2*e))}`:`x = ${bo(-t/(2*e))} \xB1 ${bo(Math.sqrt(-i)/(2*e))}i`;return m`
				<h2>MathML fragments (<code>math</code>)</h2>
				<p class="desc">
					Same parser rule as SVG: only an open <code>&lt;math&gt;</code> switches the HTML parser to the MathML
					namespace. A fragment such as <code>&lt;mi&gt;</code> written with <code>t</code> becomes an
					<code>HTMLUnknownElement</code> and is not typeset, even when later placed inside a real
					<code>&lt;math&gt;</code>. With <code>math</code> you can build small reusable pieces
					(<code>frac</code>, <code>sqrt</code>, <code>sup</code>, <code>sum</code>, <code>matrix</code>, ...) and nest them
					freely; drag the sliders and the formulas below re-render in place.
				</p>
	
				<div class="demo-actions">
					<label>a = ${e} <input type="range" min="-5" max="5" step="1" .value=${String(e)} @input=${e=>this.a.set(+e.target.value)} /></label>
					<label>b = ${t} <input type="range" min="-10" max="10" step="1" .value=${String(t)} @input=${e=>this.b.set(+e.target.value)} /></label>
					<label>c = ${n} <input type="range" min="-10" max="10" step="1" .value=${String(n)} @input=${e=>this.c.set(+e.target.value)} /></label>
				</div>
	
				<div style="background:#e6f4ea;border:1px solid #34a853;border-radius:12px;padding:0.5rem 1rem;margin:1rem 0">
				<p style="color:#137333;font-weight:500">&#10004; <code>math</code> fragments - typeset</p>
				<h3>Quadratic formula</h3>
				<div id="math-rich" style="font-size:1.6rem">
					${a}
					<math display="block">
						${X(q(`a`),Z(q(`x`),J(2)),Y(`+`),q(`b`),q(`x`),Y(`+`),q(`c`),Y(`=`),J(0))}
						<mspace width="2em"></mspace>
						${X(q(`a`),Y(`=`),J(e),Y(`,`),q(`b`),Y(`=`),J(t),Y(`,`),q(`c`),Y(`=`),J(n))}
					</math>
				</div>
				<p>Discriminant <strong>${bo(i)}</strong> &rarr; <strong>${o}</strong></p>
	
				<h3>Matrix and determinant</h3>
				<div style="font-size:1.6rem">
					<math display="block">
						${X(q(`M`),Y(`=`),vo([[J(e),J(t)],[J(t),J(n)]]),Y(`,`),So())}
						${X(q(`det`),Y(`⁡`),q(`M`),Y(`=`),q(`a`),q(`c`),Y(`−`),Z(q(`b`),J(2)),Y(`=`),J(e*n-t*t))}
					</math>
				</div>
	
				<h3>Sums and integrals</h3>
				<div style="font-size:1.6rem">
					<math display="block">
						${X(go([q(`n`),Y(`=`),J(1)],Y(`∞`),po(J(1),Z(q(`n`),J(2)))),Y(`=`),po(Z(q(`π`),J(2)),J(6)))}
					</math>
					<math display="block">
						${X(_o(Y(`−∞`),Y(`∞`),[Z(q(`e`),X(Y(`−`),Z(q(`x`),J(2)))),q(`d`),q(`x`)]),Y(`=`),mo(q(`π`)))}
					</math>
					<math display="block">
						${X(ho(q(`F`),q(`n`)),Y(`=`),po(Z(X(Y(`(`),J(1),Y(`+`),mo(J(5)),Y(`)`)),q(`n`)),X(Z(J(2),q(`n`)),mo(J(5)))))}
					</math>
				</div>
	
				</div>
	
				<div style="background:#fce8e6;border:1px solid #ea4335;border-radius:12px;padding:0.5rem 1rem;margin:1rem 0">
					<p style="color:#c5221f;font-weight:500">&#10008; plain <code>t</code> fragment - not typeset</p>
					<div style="font-size:1.6rem">
						<math id="math-plain">${yo(`a`,`b`)}</math>
						<small>&larr; a/b should render as a fraction, but renders nothing</small>
					</div>
				</div>
				<pre style="white-space:pre-wrap;font-size:0.8rem">${this.report.get()}</pre>
			`}}firstUpdated(){requestAnimationFrame(()=>this.report.set(this.describe()))}describe(){let e=e=>{let t=new Map;for(let n of this.querySelectorAll(e)){let e=`${n.constructor.name} (${n.namespaceURI})`;t.set(e,(t.get(e)??0)+1)}return[...t].map(([e,t])=>`  ${t} x ${e}`).join(`
`)};return`plain t, elements under #math-plain:
${e(`#math-plain *`)}

math, elements under #math-rich:
${e(`#math-rich *`)}`}};uo=Za(fo),xo=ro(uo,0,`DemoMathmlSection`,lo,xo),no(uo,1,xo);function So(){return r`<mspace width="2em"></mspace>`}var Co=`// Demonstrates: \`state\`/\`computed\`, \`UIElement.template()\` re-rendering on signal change,\r
// \`@click\` event binding, \`?disabled\` boolean-attribute binding.\r
import { tag, t, UIElement } from '@std-ui/core';\r
import { computed } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
const count = store(0);\r
const label = computed(() => (count.get() < 2 ? 'click' : 'clicks'));\r
\r
@tag('demo-counter-section')\r
export class DemoCounterSection extends UIElement {\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>Signals + templates</h2>\r
				<p class="desc"><code>store</code>, <code>computed</code>, <code>html</code>/<code>render</code> — the template re-renders in place whenever a read signal changes.</p>\r
				<p><strong>\${count.get()}</strong> \${label.get()}</p>\r
				<div class="demo-actions">\r
					<button type="button" @click=\${() => count.update(n => n + 1)}>+1</button>\r
					<button type="button" class="tonal" @click=\${() => count.set(0)} ?disabled=\${count.get() === 0}>reset</button>\r
				</div>\r
			\`;\r
		};\r
	}\r
}\r
`,wo=`// Demonstrates: \`@attribute()\` (attribute <-> property sync, with \`reflect: true\`) vs. a plain \`store()\` field\r
// (store-backed, no attribute at all).\r
import { tag, t, UIElement, attribute, css } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
@tag('demo-attribute-section')\r
export class DemoAttributeSection extends UIElement {\r
	static override styles = css\`\r
		:host([theme='dark']) {\r
			background: var(--std-sys-color-inverse-surface);\r
			border-color: var(--std-sys-color-outline);\r
			color: var(--std-sys-color-inverse-on-surface);\r
		}\r
		:host([theme='dark']) :is(h2, p) {\r
			color: var(--std-sys-color-inverse-on-surface);\r
		}\r
		:host([theme='dark']) p.desc {\r
			opacity: 0.88;\r
		}\r
		:host([theme='dark']) code {\r
			background: rgb(255 255 255 / 0.12);\r
			color: inherit;\r
		}\r
	\`;\r
	// Parsed from the \`theme\`/\`count\` attributes on first connect (and whenever changed from\r
	// outside); writes also reflect back onto the attribute since \`reflect: true\`.\r
	@attribute({ type: String, reflect: true }) readonly theme = store('light');\r
	@attribute({ reflect: true }) readonly count = store(0);\r
\r
	// Store-backed, but never touches an attribute — purely internal UI state.\r
	readonly expanded = store(false);\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>Attributes vs. store</h2>\r
				<p class="desc"><code>@attribute({ reflect: true })</code> mirrors to/from the host's HTML attributes (inspect <code>&lt;demo-attribute-section&gt;</code> in devtools). Toggling <code>theme</code> flips this card via <code>:host([theme="dark"])</code> in <code>static styles</code> — not the whole page (see Context). <code>store()</code> alone stays JS-only.</p>\r
				<p>\r
					theme=<code>\${this.theme.get()}</code>,\r
					count=<code>\${this.count.get()}</code>\r
				</p>\r
				<div class="demo-actions">\r
					<button type="button" @click=\${() => this.theme.update(t => t === 'light' ? 'dark' : 'light')}>toggle theme attribute</button>\r
					<button type="button" class="tonal" @click=\${() => this.count.update(n => n + 1)}>increment count attribute</button>\r
					<button type="button" class="text" @click=\${() => this.expanded.set(!this.expanded.get())}>\${this.expanded.get() ? 'hide' : 'show'} internal-only store</button>\r
				</div>\r
				\${this.expanded.get() ? t\`<p><em>This line comes from a plain <code>store()</code> — it never appears as an attribute.</em></p>\` : ''}\r
			\`;\r
		};\r
	}\r
}\r
`,To=`// Demonstrates: \`createContextKey\`, \`@provide(key)\` / \`@consume(key)\` (read) —\r
// a descendant reads an ancestor's reactive value with no prop-drilling.\r
import { tag, t, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { consume, provide, createContextKey } from '@std-ui/ext';\r
\r
interface Theme { mode: 'light' | 'dark'; }\r
const ThemeKey = createContextKey<Theme>('demo-theme');\r
\r
@tag('demo-theme-child')\r
class DemoThemeChild extends UIElement {\r
	@consume(ThemeKey) readonly theme!: Theme; // reads as the plain value; decorator-free: defineElement(..., { consume: { theme: ThemeKey } })\r
\r
	protected override template() {\r
		return () => {\r
			return t\`<p>Child reads context: mode = <strong>\${this.theme.mode}</strong></p>\`;\r
		};\r
	}\r
}\r
\r
@tag('demo-context-section')\r
export class DemoContextSection extends UIElement {\r
	@provide(ThemeKey) readonly theme = store<Theme>({ mode: 'light' });\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>Context</h2>\r
				<p class="desc"><code>@provide(ThemeKey)</code> on this element provides <code>ThemeKey</code>; the nested <code>&lt;demo-theme-child&gt;</code> below reads it via <code>@consume(ThemeKey)</code> with no attributes/props passed through markup.</p>\r
				<div class="demo-actions">\r
					<button type="button" @click="\${() => this.theme.set({ mode: this.theme.get().mode === 'light' ? 'dark' : 'light' })}">toggle (parent)</button>\r
				</div>\r
				<demo-theme-child></demo-theme-child>\r
			\`;\r
		};\r
	}\r
}\r
`,Eo=`// Demonstrates: \`@query()\`/\`@queryAll()\` (light-DOM selector accessors) and \`firstUpdated()\` +\r
// \`this.effect()\` for imperatively patching a node outside the template's own re-render.\r
import { tag, t, UIElement, query, queryAll } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
@tag('demo-query-section')\r
export class DemoQuerySection extends UIElement {\r
	readonly items = store(['alpha', 'beta', 'gamma']);\r
\r
	@query('input') input!: HTMLInputElement | null;\r
	@queryAll('li') listItems!: NodeListOf<HTMLLIElement>;\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>Queries</h2>\r
				<p class="desc"><code>@query()</code> / <code>@queryAll()</code> resolve <code>this.querySelector(All)</code> on demand; <code>firstUpdated()</code> + <code>this.effect()</code> patch a node (the <code>.badge</code> span) directly.</p>\r
				<input class="demo-outlined-field" type="text" placeholder="add an item, press Enter" @keydown=\${(e: KeyboardEvent) => this.#onKeydown(e)} />\r
				<span class="demo-badge badge"></span>\r
				<ul>\r
					\${this.items.get().map(item => t\`<li>\${item}</li>\`)}\r
				</ul>\r
				<div class="demo-actions">\r
					<button type="button" @click=\${() => this.input?.focus()}>focus input via @query</button>\r
					<button type="button" class="tonal" @click=\${() => console.log('@queryAll() <li> count:', this.listItems.length)}>log &lt;li&gt; count (console)</button>\r
				</div>\r
			\`;\r
		};\r
	}\r
\r
	protected override firstUpdated(): void {\r
		const badge = this.querySelector('.badge') as HTMLElement;\r
		this.effect(() => {\r
			const n = this.items.get().length;\r
			badge.textContent = \`\${n} item\${n === 1 ? '' : 's'}\`;\r
		});\r
	}\r
\r
	#onKeydown(e: KeyboardEvent): void {\r
		if (e.key !== 'Enter') return;\r
		const value = this.input?.value.trim();\r
		if (!value) return;\r
		this.items.set([...this.items.get(), value]);\r
		if (this.input) this.input.value = '';\r
	}\r
}\r
`,Do=`// Demonstrates: \`static shadowRootOptions\`, encapsulated styles, \`@query()\` against \`renderRoot\`.\r
import { css, tag, t, UIElement, query } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
@tag('demo-shadow-chip')\r
export class DemoShadowChip extends UIElement {\r
	static override shadowRootOptions = { mode: 'open' } as const;\r
\r
	readonly on = store(false);\r
\r
	@query('button') toggle!: HTMLButtonElement | null;\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<style>\r
					:host { display: inline-block; }\r
					button {\r
						font: inherit;\r
						font-weight: 500;\r
						font-size: 0.875rem;\r
						padding: 0.625rem 1.5rem;\r
						border-radius: 9999px;\r
						border: none;\r
						background: var(--std-sys-color-primary, #6750a4);\r
						color: var(--std-sys-color-on-primary, #fff);\r
						cursor: pointer;\r
						box-shadow: 0 1px 2px rgb(0 0 0 / 0.3), 0 1px 3px 1px rgb(0 0 0 / 0.15);\r
					}\r
					button[data-off] {\r
						background: var(--std-sys-color-surface-container-highest, #e6e0e9);\r
						color: var(--std-sys-color-on-surface-variant, #49454f);\r
						box-shadow: none;\r
					}\r
				</style>\r
				<button\r
					type="button"\r
					data-off=\${this.on.get() ? null : ''}\r
					@click=\${() => this.on.set(!this.on.get())}\r
				>\r
					\${this.on.get() ? 'Encapsulated (shadow)' : 'Click — themed only inside shadow'}\r
				</button>\r
			\`;\r
		};\r
	}\r
\r
	protected override updated(): void {\r
		if (this.on.get() && this.toggle) this.toggle.focus();\r
	}\r
}\r
\r
@tag('demo-shadow-section')\r
export class DemoShadowSection extends UIElement {\r
	static override styles = css\`\r
		p {\r
			display: flex;\r
			flex-wrap: wrap;\r
			gap: 0.75rem;\r
			align-items: center;\r
		}\r
	\`;\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>Shadow DOM</h2>\r
				<p class="desc">\r
					Set <code>static shadowRootOptions</code> on a <code>UIElement</code> subclass —\r
					<code>template()</code> renders into <code>shadowRoot</code>; <code>@query()</code> searches\r
					<code>renderRoot</code>, not the light DOM host.\r
				</p>\r
				<p>\r
					The chip uses shadow-only Std-styled rules. Global <code>button</code> styles from\r
					<code>demo-components.css</code> do not reach it — compare with the page button beside it.\r
				</p>\r
				<p>\r
					<demo-shadow-chip></demo-shadow-chip>\r
					<button type="button">ordinary page button</button>\r
				</p>\r
			\`;\r
		};\r
	}\r
}\r
`,Oo=`// Demonstrates: \`css\` tagged templates + \`static styles\` — shadow-DOM \`adoptedStyleSheets\` vs.\r
// light-DOM \`@scope (tag-name)\` (shared once across every instance, not re-parsed per instance).\r
import { css, tag, t, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
// Shared by every \`demo-css-chip\` instance via \`adoptedStyleSheets\` — one \`CSSStyleSheet\`, never\r
// re-parsed, and naturally scoped by the shadow boundary, so \`:host\` is used as-is.\r
const chipStyles = css\`\r
	:host { display: inline-flex; }\r
	button {\r
		font: inherit;\r
		font-weight: 500;\r
		font-size: 0.875rem;\r
		padding: 0.625rem 1.5rem;\r
		border-radius: 9999px;\r
		border: none;\r
		background: var(--std-sys-color-tertiary, #7d5260);\r
		color: var(--std-sys-color-on-tertiary, #fff);\r
		cursor: pointer;\r
	}\r
\`;\r
\r
@tag('demo-css-chip')\r
export class DemoCssChip extends UIElement {\r
	static override shadowRootOptions = { mode: 'open' } as const;\r
	static override styles = chipStyles;\r
\r
	readonly count = store(0);\r
\r
	protected override template() {\r
		return () => {\r
			return t\`<button type="button" @click=\${() => this.count.update(n => n + 1)}>clicked \${this.count.get()}×</button>\`;\r
		};\r
	}\r
}\r
\r
// Shared by every \`demo-css-badge\` instance too — but there's no shadow root to hold an\r
// \`adoptedStyleSheets\` list, so this one sheet is instead adopted onto \`document\`, once per tag\r
// name, wrapped in \`@scope (demo-css-badge) { ... }\`. \`:host\` is rewritten to \`:scope\` under the\r
// hood so this literal reads the same either way — see \`src/element/template/tag-funcs/css/css.md\`.\r
const badgeStyles = css\`\r
	:host {\r
		display: inline-block;\r
		margin: 0 0.35rem 0.35rem 0;\r
		padding: 0.2rem 0.65rem;\r
		font-size: 0.75rem;\r
		font-weight: 500;\r
		border-radius: var(--std-shape-corner-full, 9999px);\r
		background: var(--std-sys-color-tertiary-container, #ffd8e4);\r
		color: var(--std-sys-color-on-tertiary-container, #31101d);\r
	}\r
\`;\r
\r
@tag('demo-css-badge')\r
export class DemoCssBadge extends UIElement {\r
	static override styles = badgeStyles;\r
}\r
\r
@tag('demo-css-section')\r
export class DemoCssSection extends UIElement {\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>CSS templates</h2>\r
				<p class="desc">\r
					<code>css\\\`...\\\`</code> tags a literal as CSS (cached, composable, rejects raw strings —\r
					use <code>unsafeCss()</code> to opt in). <code>static styles</code> on a\r
					<code>UIElement</code> applies it as a real <code>CSSStyleSheet</code>: adopted via\r
					<code>adoptedStyleSheets</code> for a shadow root (shared by reference, one instance\r
					below), or — with no shadow boundary to hold it — adopted onto <code>document</code>\r
					once per tag, wrapped in <code>@scope (tag-name)</code> so it still can't leak to\r
					unrelated markup, no matter how many instances share it.\r
				</p>\r
				<p>\r
					<demo-css-chip></demo-css-chip>\r
					<demo-css-chip></demo-css-chip>\r
				</p>\r
				<p class="desc">\r
					Five <code>&lt;demo-css-badge&gt;</code> light-DOM instances below share a single\r
					<code>@scope</code>-wrapped stylesheet on <code>document</code> — open devtools and\r
					check <code>document.adoptedStyleSheets</code> (or a fallback <code>&lt;style&gt;</code>\r
					in <code>&lt;head&gt;</code>) for exactly one entry mentioning <code>demo-css-badge</code>.\r
				</p>\r
				<p>\r
					\${[1, 2, 3, 4, 5].map(n => t\`<demo-css-badge>badge \${n}</demo-css-badge>\`)}\r
				</p>\r
			\`;\r
		};\r
	}\r
}\r
`,ko=`// Demonstrates: \`classMap\` / \`styleMap\` attribute directives, and \`unsafeHtml\`.\r
import { tag, t, UIElement, unsafeHtml } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { classMap, styleMap } from '@std-ui/core';\r
\r
@tag('demo-directives-section')\r
export class DemoDirectivesSection extends UIElement {\r
	readonly active = store(false);\r
	readonly big = store(false);\r
\r
	protected override template() {\r
		return () => {\r
			const classes = { active: this.active.get(), 'demo-box': true };\r
			const styles = {\r
				padding: this.big.get() ? '1.5rem' : '0.75rem',\r
				fontSize: this.big.get() ? '1.125rem' : '1rem',\r
				transition: 'all 150ms ease',\r
			};\r
	\r
			return t\`\r
				<h2>Directives</h2>\r
				<p class="desc"><code>classMap</code> toggles individual classes via <code>classList</code>; <code>styleMap</code> sets individual inline style properties - both can coexist with static text/other classes in the same attribute; <code>unsafeHtml</code> injects raw markup (trusted input only).</p>\r
				<div class="\${classMap(classes)} demo-box" style=\${styleMap(styles)}>\r
					classMap + styleMap controlled box (mixed with static "class"/"style" text)\r
				</div>\r
				<div class="demo-actions">\r
					<button type="button" @click=\${() => this.active.set(!this.active.get())}>toggle active class</button>\r
					<button type="button" class="tonal" @click=\${() => this.big.set(!this.big.get())}>toggle size style</button>\r
				</div>\r
				<div>\${unsafeHtml('<em>rendered via <code>unsafeHtml</code></em>')}</div>\r
			\`;\r
		};\r
	}\r
}\r
`,Ao=`// Demonstrates: event modifiers (\`@click.once\`, \`.prevent\`, \`.stop\`, \`.self\`, \`.stop-immediate\`)\r
// and single-entry bindings (\`class.name\`, \`style.prop\`).\r
import { tag, t, css, UIElement, withEventOptions } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
// Registers the \`class.name\` / \`style.prop\` bindings used below.\r
import '@std-ui/ext';\r
\r
@tag('demo-bindings-section')\r
export class DemoBindingsSection extends UIElement {\r
	static override styles = css\`\r
		.demo-self {\r
			display: inline-flex;\r
			align-items: center;\r
			gap: 0.5rem;\r
			padding: 0.5rem 0.75rem;\r
			border: 1px dashed var(--std-sys-color-outline);\r
			border-radius: var(--std-shape-corner-small, 8px);\r
		}\r
\r
		.demo-log {\r
			margin: 0.75rem 0 0;\r
			min-height: 5.5em;\r
			padding: 0.5rem 0.75rem;\r
			font-family: 'Roboto Mono', ui-monospace, monospace;\r
			font-size: 0.8rem;\r
			background: var(--std-sys-color-surface-container-high);\r
			border-radius: 4px;\r
			white-space: pre-wrap;\r
		}\r
	\`;\r
\r
	readonly active = store(false);\r
	readonly hue = store(210);\r
	readonly log = store<string[]>([]);\r
\r
	private note(message: string) {\r
		this.log.set([message, ...this.log.get()].slice(0, 6));\r
	}\r
\r
	// Handlers with registered options (\`withEventOptions\` returns the same function): \`addEventListener\` options without modifiers.\r
	// With std-ui-ext (imported above) they override anything set by \`.capture\` / \`.once\` / \`.passive\`.\r
	private readonly onceHandler = withEventOptions(\r
		() => this.note('handler.options { once }: fired (and removed)'),\r
		{ once: true },\r
	);\r
	private readonly captureHandler = withEventOptions(\r
		() => this.note('handler.options { capture }: runs BEFORE the inner click'),\r
		{ capture: true }\r
	);\r
	// \`.once\` modifier is overridden by \`options.once = false\`: keeps firing.\r
	private readonly overrideHandler = withEventOptions(\r
		() => this.note('modifier .once overridden by options { once: false }: still firing'),\r
		{ once: false }\r
	);\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>Binding modifiers</h2>\r
				<p class="desc">\r
					<code>@event.modifier</code> adds <code>once</code>, <code>prevent</code>, <code>stop</code>,\r
					<code>stop-immediate</code> and <code>self</code> without handler boilerplate.\r
					<code>class.name</code> / <code>style.prop</code> bind one class or style property and leave the rest alone.\r
				</p>\r
	\r
				<div class="demo-actions">\r
					<button type="button" @click.once=\${() => this.note('@click.once: fired (and removed)')}>\r
						@click.once\r
					</button>\r
					<form @submit.prevent=\${() => this.note('@submit.prevent: no page reload')}>\r
						<button type="submit" class="tonal">@submit.prevent</button>\r
					</form>\r
				</div>\r
	\r
				<div class="demo-actions" @click=\${() => this.note('outer: reached the parent')}>\r
					<button type="button" @click.stop=\${() => this.note('@click.stop: parent not notified')}>\r
						@click.stop\r
					</button>\r
					<button type="button" @click=\${() => this.note('plain click: bubbles to the parent')}>\r
						plain click\r
					</button>\r
					<span\r
						class="demo-self"\r
						@click.self=\${() => this.note('@click.self: clicked the span itself')}\r
					>\r
						@click.self <button type="button" class="tonal">inner (ignored)</button>\r
					</span>\r
				</div>\r
	\r
				<div class="demo-actions">\r
					<button type="button" @click=\${this.onceHandler}>handler.options once</button>\r
					<span class="demo-self" @click=\${this.captureHandler}>\r
						capture on parent\r
						<button type="button" class="tonal" @click=\${() => this.note('inner click')}>inner</button>\r
					</span>\r
					<button type="button" @click.once=\${this.overrideHandler}>.once overridden by options</button>\r
				</div>\r
	\r
				<div class="demo-actions">\r
					<button\r
						type="button"\r
						class.active=\${this.active.get()}\r
						style.background=\${this.active.get() ? \`hsl(\${this.hue.get()} 70% 45%)\` : null}\r
						style.color=\${this.active.get() ? 'white' : null}\r
						style.--hue=\${this.hue.get()}\r
						@click=\${() => this.active.set(!this.active.get())}\r
					>\r
						class.active + style.background\r
					</button>\r
					<label>\r
						hue\r
						<input\r
							type="range"\r
							min="0"\r
							max="360"\r
							.value=\${this.hue.get()}\r
							@input=\${(e: Event) => this.hue.set(Number((e.target as HTMLInputElement).value))}\r
						/>\r
					</label>\r
				</div>\r
	\r
				<pre class="demo-log">\${this.log.get().join('\\n') || 'events log here'}</pre>\r
			\`;\r
		};\r
	}\r
}\r
`,jo=`// Demonstrates: event extensions (\`@input.debounce:300\`, \`@keyup.ctrl+enter.ctrl+y\`).\r
import { tag, t, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
// Registers the \`@event.modifier\` binding and its extensions.\r
import '@std-ui/ext';\r
\r
@tag('demo-event-extensions-section')\r
export class DemoEventExtensionsSection extends UIElement {\r
	readonly typed = store('');\r
	readonly debounced = store('');\r
	readonly combos = store<string[]>([]);\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>Event extensions</h2>\r
				<p class="desc">\r
					<code>@input.debounce:300</code> runs the handler once typing pauses.\r
					<code>@keyup.ctrl+enter.ctrl+y</code> runs only for Ctrl+Enter or ctrl+y.\r
				</p>\r
	\r
				<div class="demo-actions">\r
					<input\r
						placeholder="type quickly..."\r
						@input=\${(e: Event) => this.typed.set((e.target as HTMLInputElement).value)}\r
						@input.debounce:300=\${(e: Event) => this.debounced.set((e.target as HTMLInputElement).value)}\r
					/>\r
					<span>live: \${this.typed.get()} | debounced: \${this.debounced.get()}</span>\r
				</div>\r
	\r
				<div class="demo-actions">\r
					<input\r
						placeholder="focus, press Ctrl+Enter or ctrl+y"\r
						@keyup.ctrl+enter.ctrl+y=\${(e: KeyboardEvent) =>\r
							this.combos.set([\`\${e.ctrlKey ? 'Ctrl+' : ''}\${e.shiftKey ? 'Shift+' : ''}\${e.key}\`, ...this.combos.get()].slice(0, 5))}\r
					/>\r
				</div>\r
	\r
				<pre class="demo-log">\${this.combos.get().join('\\n') || 'matching combos log here'}</pre>\r
			\`;\r
		};\r
	}\r
}\r
`,Mo=`// Demonstrates: interpolation in text-only elements - \`<title>\`, \`<textarea>\`, \`<style>\` and \`<script>\` bodies.
// The HTML parser reads these bodies as plain text, so every \`\${}\` in one is joined with the static text
// into a single string and set as the element's \`textContent\` (values are never parsed as markup).
import { tag, t, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';

@tag('demo-text-only-section')
export class DemoTextOnlySection extends UIElement {
	readonly name = store('std-ui');
	readonly hue = store(210);
	readonly note = store('<b>not bold</b> - values are text, never markup');

	readonly readBackText = store('');

	/** The data block is a normal DOM node: read its current text and parse it (it never executes). */
	private readonly readBack = () => {
		const script = this.querySelector<HTMLScriptElement>('#text-only-data')!;
		const parsed = JSON.parse(script.textContent!) as { name: string; hue: number };
		this.readBackText.set(\`parsed from the DOM: name = \${JSON.stringify(parsed.name)}, hue = \${parsed.hue}\`);
	};

	protected override template() {
		return () => {
			const data = JSON.stringify({ name: this.name.get(), hue: this.hue.get() }, null, 2);
			return t\`
				<h2>Text-only elements</h2>
				<p class="desc">
					<code>&lt;title&gt;</code>, <code>&lt;textarea&gt;</code>, <code>&lt;style&gt;</code> and
					<code>&lt;script&gt;</code> hold plain text, so several <code>\\\${}</code> plus static text become one string.
				</p>

				<div class="demo-actions">
					<label>name <input .value=\${this.name.get()} @input=\${(e: Event) => this.name.set((e.target as HTMLInputElement).value)} /></label>
					<label>
						hue
						<input type="range" min="0" max="360" .value=\${this.hue.get()}
							@input=\${(e: Event) => this.hue.set(Number((e.target as HTMLInputElement).value))} />
					</label>
				</div>

				<!-- <title>: normally hidden by the browser; shown here so the joined text is visible. -->
				<style>
					.text-only-sample { padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid hsl(\${this.hue.get()} 60% 50%); }
					.text-only-sample .swatch { background: hsl(\${this.hue.get()} 70% 45%); color: white; padding: 0.25rem 0.5rem; border-radius: 4px; }
					.text-only-sample title { display: block; font-weight: 600; }
				</style>
				<div class="text-only-sample">
					<title>Hello \${this.name.get()}, hue \${this.hue.get()}&deg; (&amp; entities in static text decode)</title>
					<span class="swatch">live &lt;style&gt;: the colors follow the slider</span>
				</div>

				<p>&lt;textarea&gt; default value (type in it: later renders no longer overwrite what you typed):</p>
				<textarea rows="2" cols="40">Notes for \${this.name.get()}</textarea>

				<p>Inert <code>&lt;script type="application/json"&gt;</code> data block (never executes):</p>
				<script type="application/json" id="text-only-data">\${data}<\/script>
				<div class="demo-actions">
					<button type="button" @click=\${this.readBack}>read it back with JSON.parse</button>
				</div>
				<pre class="demo-log">\${this.readBackText.get() || 'press the button: the script element is parsed, not the signals'}</pre>

				<p>Markup in a value stays text:</p>
				<div class="text-only-sample"><title>\${this.note.get()}</title></div>
			\`;
		};
	}
}
`,No=`// Pulls several features together in one realistic component: \`store()\` with a plain-object\r
// value (tree-backed, per-leaf reactivity), list rendering, \`computed\`, and event handlers.\r
import { css, tag, t, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { computed } from '@std-ui/core';\r
\r
interface Todo { id: number; text: string; done: boolean; }\r
\r
let nextId = 1;\r
\r
@tag('demo-todo-section')\r
export class DemoTodoSection extends UIElement {\r
	static override styles = css\`\r
		.demo-todo-list {\r
			list-style: none;\r
			margin: 0;\r
			padding: 0;\r
		}\r
\r
		.demo-todo-item {\r
			display: flex;\r
			align-items: center;\r
			gap: 0.75rem;\r
			padding: 0.5rem 0;\r
			border-bottom: 1px solid var(--std-sys-color-outline-variant);\r
		}\r
\r
		.demo-todo-item:last-child {\r
			border-bottom: none;\r
		}\r
\r
		.demo-todo-item span.done {\r
			text-decoration: line-through;\r
			color: var(--std-sys-color-on-surface-variant);\r
		}\r
\r
		.demo-todo-item button.tonal {\r
			padding: 0.35rem 0.65rem;\r
			min-width: 2.25rem;\r
		}\r
\r
		.demo-todo-form {\r
			display: flex;\r
			gap: 0.75rem;\r
			margin-top: 1rem;\r
		}\r
\r
		.demo-todo-form .demo-outlined-field {\r
			flex: 1;\r
		}\r
	\`;\r
\r
	readonly todos = store<Todo[]>([\r
		{ id: nextId++, text: 'Read the std-ui docs', done: true },\r
		{ id: nextId++, text: 'Build a demo app', done: false },\r
	]);\r
\r
	protected override template() {\r
		return () => {\r
			const todos = this.todos.get();\r
			const remaining = computed(() => this.todos.get().filter(t => !t.done).length).get();\r
	\r
			return t\`\r
				<h2>Putting it together: a tiny todo list</h2>\r
				<p class="desc">A realistic composition of <code>store()</code>, list rendering, and event bindings — no framework, no virtual DOM.</p>\r
				<p>\${remaining} remaining of \${todos.length}</p>\r
				<ul class="demo-todo-list">\r
					\${todos.map(todo => t\`\r
						<li class="demo-todo-item">\r
							<input type="checkbox" .checked=\${todo.done} @change=\${() => this.#toggle(todo.id)} />\r
							<span class=\${todo.done ? 'done' : ''}>\${todo.text}</span>\r
							<button type="button" class="tonal" style="margin-left:auto;" @click=\${() => this.#remove(todo.id)}>✕</button>\r
						</li>\r
					\`)}\r
				</ul>\r
				<form class="demo-todo-form" @submit=\${(e: Event) => this.#onSubmit(e)}>\r
					<input class="demo-outlined-field" type="text" name="text" placeholder="new todo" />\r
					<button type="submit">add</button>\r
				</form>\r
			\`;\r
		};\r
	}\r
\r
	#toggle(id: number): void {\r
		this.todos.set(this.todos.get().map(t => (t.id === id ? { ...t, done: !t.done } : t)));\r
	}\r
\r
	#remove(id: number): void {\r
		this.todos.set(this.todos.get().filter(t => t.id !== id));\r
	}\r
\r
	#onSubmit(e: Event): void {\r
		e.preventDefault();\r
		const form = e.currentTarget as HTMLFormElement;\r
		const input = form.elements.namedItem('text') as HTMLInputElement;\r
		const text = input.value.trim();\r
		if (!text) return;\r
		this.todos.set([...this.todos.get(), { id: nextId++, text, done: false }]);\r
		form.reset();\r
	}\r
}\r
`,Po=`// Demonstrates: \`map\` over a keyed store: rows keep their DOM when the list changes order.\r
import { css, map, tag, t, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
type Chore = { id: string; label: string };\r
\r
@tag('demo-keyed-lists-section')\r
export class DemoKeyedListsSection extends UIElement {\r
	static override styles = css\`\r
		.demo-chore-list {\r
			list-style: none;\r
			margin: 0;\r
			padding: 0;\r
		}\r
\r
		.demo-chore-item {\r
			padding: 0.5rem 0;\r
			border-bottom: 1px solid var(--std-sys-color-outline-variant);\r
		}\r
\r
		.demo-chore-item:last-child {\r
			border-bottom: none;\r
		}\r
\r
		.demo-chore-item label {\r
			display: flex;\r
			align-items: center;\r
			gap: 0.75rem;\r
			cursor: pointer;\r
		}\r
	\`;\r
\r
	// \`key\` makes \`set()\` match chores by id, so a sort keeps each chore's node and \`map()\` its DOM.\r
	readonly chores = store<Chore[]>(\r
		[\r
			{ id: 'wash', label: 'Wash dishes' },\r
			{ id: 'mail', label: 'Check mail' },\r
			{ id: 'walk', label: 'Walk the dog' },\r
			{ id: 'read', label: 'Read a chapter' },\r
		],\r
		{ key: (c: Chore) => c.id },\r
	);\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>Keyed lists (<code>map</code>)</h2>\r
				<p class="desc">\r
					Sort the chores, then check a box and sort again — the checkbox stays with the same chore because the store is keyed by <code>id</code>, not list index. The todo section above uses a plain <code>.map()</code> (positional).\r
				</p>\r
				<div class="demo-actions">\r
					<button type="button" @click=\${() => this.sortByLabel(1)}>A → Z</button>\r
					<button type="button" class="tonal" @click=\${() => this.sortByLabel(-1)}>Z → A</button>\r
				</div>\r
				<ul class="demo-chore-list">\r
					\${map(\r
						this.chores,\r
						(c) => t\`\r
							<li class="demo-chore-item" data-id=\${c.id}>\r
								<label>\r
									<input type="checkbox" />\r
									<span>\${c.id}) \${c.label}</span>\r
								</label>\r
							</li>\r
						\`,\r
					)}\r
				</ul>\r
			\`;\r
		};\r
	}\r
\r
	private sortByLabel(dir: 1 | -1): void {\r
		this.chores.set([...this.chores.peek()].sort((a, b) => a.label.localeCompare(b.label) * dir));\r
	}\r
}\r
`,Fo=`// Demonstrates: the \`svg\` tag — embedding SVG *fragments* (no \`<svg>\` ancestor in the template string).\r
import { tag, t, svg, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
const xs = [40, 120, 200];\r
\r
// Plain \`t\`: \`<circle>\` is parsed as HTML -> HTMLUnknownElement, never drawn.\r
const plainCircle = (x: number) => t\`<circle r="20" cx="\${x}" cy="40" fill="tomato"></circle>\`;\r
// \`svg\`: parsed in the SVG namespace -> SVGCircleElement, drawn.\r
const svgCircle = (x: number) => svg\`<circle r="20" cx="\${x}" cy="40" fill="seagreen"></circle>\`;\r
\r
@tag('demo-svg-section')\r
export class DemoSvgSection extends UIElement {\r
	readonly report = store('');\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2>SVG fragments (<code>svg</code>)</h2>\r
				<p class="desc">\r
					The HTML parser only creates SVG elements inside an <code>&lt;svg&gt;</code>. A fragment such as\r
					<code>&lt;circle&gt;</code> written with <code>t</code> has no <code>&lt;svg&gt;</code> ancestor in its own\r
					string, so it becomes an <code>HTMLUnknownElement</code> and nothing is drawn - even when it is later\r
					placed inside a real <code>&lt;svg&gt;</code>. Use <code>svg</code> for fragments that will be embedded into an\r
					existing <code>&lt;svg&gt;</code>. A complete <code>&lt;svg&gt;...&lt;/svg&gt;</code> works with plain <code>t</code>.\r
				</p>\r
				<div class="demo-actions">\r
					<div style="background:#fce8e6;border:1px solid #ea4335;border-radius:12px;padding:0.5rem 1rem">\r
						<p style="color:#c5221f;font-weight:500">&#10008; <code>t</code> fragment - not drawn</p>\r
						<svg id="svg-plain" width="240" height="80" style="border:1px solid #888">\${xs.map(plainCircle)}</svg>\r
					</div>\r
					<div style="background:#e6f4ea;border:1px solid #34a853;border-radius:12px;padding:0.5rem 1rem">\r
						<p style="color:#137333;font-weight:500">&#10004; <code>svg</code> fragment - drawn</p>\r
						<svg id="svg-tag" width="240" height="80" style="border:1px solid #888">\${xs.map(svgCircle)}</svg>\r
					</div>\r
				</div>\r
				<pre style="white-space:pre-wrap;font-size:0.8rem">\${this.report.get()}</pre>\r
			\`;\r
		};\r
	}\r
\r
	protected override firstUpdated(): void {\r
		// Layout sizes are only available once the browser has laid out the rendered SVG.\r
		requestAnimationFrame(() => this.report.set(this.describe()));\r
	}\r
\r
	private describe(): string {\r
		const lines = (id: string) =>\r
			[...this.querySelectorAll(\`#\${id} circle\`)].map((c) => {\r
				const r = c.getBoundingClientRect();\r
				return \`  \${c.constructor.name} ns=\${c.namespaceURI} size=\${r.width}x\${r.height}\`;\r
			});\r
		return \`t:\\n\${lines('svg-plain').join('\\n')}\\n\\nsvg:\\n\${lines('svg-tag').join('\\n')}\`;\r
	}\r
}\r
`,Io=`// Demonstrates: the \`math\` tag — composing MathML from small reusable *fragments* (no \`<math>\` ancestor in\r
// each template string): fractions, roots, superscripts, sums, integrals and matrices, driven by live state.\r
import { tag, t, math, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
// --- Reusable MathML fragments (each is parsed in the MathML namespace) -----------------------------\r
const mi = (x: string) => math\`<mi>\${x}</mi>\`;\r
const mn = (x: number | string) => math\`<mn>\${x}</mn>\`;\r
const mo = (x: string) => math\`<mo>\${x}</mo>\`;\r
const row = (...xs: unknown[]) => math\`<mrow>\${xs}</mrow>\`;\r
const frac = (num: unknown, den: unknown) => math\`<mfrac>\${row(num)}\${row(den)}</mfrac>\`;\r
const sqrt = (x: unknown) => math\`<msqrt>\${x}</msqrt>\`;\r
const sup = (base: unknown, exp: unknown) => math\`<msup>\${row(base)}\${row(exp)}</msup>\`;\r
const sub = (base: unknown, s: unknown) => math\`<msub>\${row(base)}\${row(s)}</msub>\`;\r
const sum = (from: unknown, to: unknown, body: unknown) =>\r
	math\`<mrow><munderover><mo>&sum;</mo>\${row(from)}\${row(to)}</munderover>\${body}</mrow>\`;\r
const integral = (from: unknown, to: unknown, body: unknown) =>\r
	math\`<mrow><msubsup><mo>&int;</mo>\${row(from)}\${row(to)}</msubsup>\${body}</mrow>\`;\r
const matrix = (rows: unknown[][]) =>\r
	math\`<mrow><mo>(</mo><mtable>\${rows.map(\r
		(r) => math\`<mtr>\${r.map((c) => math\`<mtd>\${c}</mtd>\`)}</mtr>\`,\r
	)}</mtable><mo>)</mo></mrow>\`;\r
\r
// What a plain \`t\` fragment does instead: HTMLUnknownElement, not typeset.\r
const plainFrac = (n: string, d: string) => t\`<mfrac><mi>\${n}</mi><mi>\${d}</mi></mfrac>\`;\r
\r
const fmt = (v: number) => (Number.isInteger(v) ? String(v) : v.toFixed(3));\r
\r
@tag('demo-mathml-section')\r
export class DemoMathmlSection extends UIElement {\r
	readonly a = store(1);\r
	readonly b = store(-3);\r
	readonly c = store(2);\r
	readonly report = store('');\r
\r
	protected override template() {\r
		return () => {\r
			const [a, b, c] = [this.a.get(), this.b.get(), this.c.get()];\r
			const disc = b * b - 4 * a * c;\r
	\r
			// x = (-b ± sqrt(b^2 - 4ac)) / 2a, built from fragments\r
			const quadratic = math\`<math display="block">\r
				\${mi('x')}\${mo('=')}\r
				\${frac(\r
					[mo('\\u2212'), mi('b'), mo('\\u00b1'), sqrt([sup(mi('b'), mn(2)), mo('\\u2212'), mn(4), mi('a'), mi('c')])],\r
					[mn(2), mi('a')],\r
				)}\r
			</math>\`;\r
	\r
			// the same formula with this page's coefficients substituted\r
			const roots =\r
				a === 0\r
					? 'a must not be 0'\r
					: disc >= 0\r
						? \`x\\u2081 = \${fmt((-b + Math.sqrt(disc)) / (2 * a))},  x\\u2082 = \${fmt((-b - Math.sqrt(disc)) / (2 * a))}\`\r
						: \`x = \${fmt(-b / (2 * a))} \\u00b1 \${fmt(Math.sqrt(-disc) / (2 * a))}i\`;\r
	\r
			return t\`\r
				<h2>MathML fragments (<code>math</code>)</h2>\r
				<p class="desc">\r
					Same parser rule as SVG: only an open <code>&lt;math&gt;</code> switches the HTML parser to the MathML\r
					namespace. A fragment such as <code>&lt;mi&gt;</code> written with <code>t</code> becomes an\r
					<code>HTMLUnknownElement</code> and is not typeset, even when later placed inside a real\r
					<code>&lt;math&gt;</code>. With <code>math</code> you can build small reusable pieces\r
					(<code>frac</code>, <code>sqrt</code>, <code>sup</code>, <code>sum</code>, <code>matrix</code>, ...) and nest them\r
					freely; drag the sliders and the formulas below re-render in place.\r
				</p>\r
	\r
				<div class="demo-actions">\r
					<label>a = \${a} <input type="range" min="-5" max="5" step="1" .value=\${String(a)} @input=\${(e: Event) => this.a.set(+(e.target as HTMLInputElement).value)} /></label>\r
					<label>b = \${b} <input type="range" min="-10" max="10" step="1" .value=\${String(b)} @input=\${(e: Event) => this.b.set(+(e.target as HTMLInputElement).value)} /></label>\r
					<label>c = \${c} <input type="range" min="-10" max="10" step="1" .value=\${String(c)} @input=\${(e: Event) => this.c.set(+(e.target as HTMLInputElement).value)} /></label>\r
				</div>\r
	\r
				<div style="background:#e6f4ea;border:1px solid #34a853;border-radius:12px;padding:0.5rem 1rem;margin:1rem 0">\r
				<p style="color:#137333;font-weight:500">&#10004; <code>math</code> fragments - typeset</p>\r
				<h3>Quadratic formula</h3>\r
				<div id="math-rich" style="font-size:1.6rem">\r
					\${quadratic}\r
					<math display="block">\r
						\${row(mi('a'), sup(mi('x'), mn(2)), mo('+'), mi('b'), mi('x'), mo('+'), mi('c'), mo('='), mn(0))}\r
						<mspace width="2em"></mspace>\r
						\${row(mi('a'), mo('='), mn(a), mo(','), mi('b'), mo('='), mn(b), mo(','), mi('c'), mo('='), mn(c))}\r
					</math>\r
				</div>\r
				<p>Discriminant <strong>\${fmt(disc)}</strong> &rarr; <strong>\${roots}</strong></p>\r
	\r
				<h3>Matrix and determinant</h3>\r
				<div style="font-size:1.6rem">\r
					<math display="block">\r
						\${row(mi('M'), mo('='), matrix([[mn(a), mn(b)], [mn(b), mn(c)]]), mo(','), mspaceRow())}\r
						\${row(mi('det'), mo('\\u2061'), mi('M'), mo('='), mi('a'), mi('c'), mo('\\u2212'), sup(mi('b'), mn(2)), mo('='), mn(a * c - b * b))}\r
					</math>\r
				</div>\r
	\r
				<h3>Sums and integrals</h3>\r
				<div style="font-size:1.6rem">\r
					<math display="block">\r
						\${row(sum([mi('n'), mo('='), mn(1)], mo('\\u221e'), frac(mn(1), sup(mi('n'), mn(2)))), mo('='), frac(sup(mi('\\u03c0'), mn(2)), mn(6)))}\r
					</math>\r
					<math display="block">\r
						\${row(integral(mo('\\u2212\\u221e'), mo('\\u221e'), [sup(mi('e'), row(mo('\\u2212'), sup(mi('x'), mn(2)))), mi('d'), mi('x')]), mo('='), sqrt(mi('\\u03c0')))}\r
					</math>\r
					<math display="block">\r
						\${row(sub(mi('F'), mi('n')), mo('='), frac(sup(row(mo('('), mn(1), mo('+'), sqrt(mn(5)), mo(')')), mi('n')), row(sup(mn(2), mi('n')), sqrt(mn(5)))))}\r
					</math>\r
				</div>\r
	\r
				</div>\r
	\r
				<div style="background:#fce8e6;border:1px solid #ea4335;border-radius:12px;padding:0.5rem 1rem;margin:1rem 0">\r
					<p style="color:#c5221f;font-weight:500">&#10008; plain <code>t</code> fragment - not typeset</p>\r
					<div style="font-size:1.6rem">\r
						<math id="math-plain">\${plainFrac('a', 'b')}</math>\r
						<small>&larr; a/b should render as a fraction, but renders nothing</small>\r
					</div>\r
				</div>\r
				<pre style="white-space:pre-wrap;font-size:0.8rem">\${this.report.get()}</pre>\r
			\`;\r
		};\r
	}\r
\r
	protected override firstUpdated(): void {\r
		requestAnimationFrame(() => this.report.set(this.describe()));\r
	}\r
\r
	private describe(): string {\r
		const count = (selector: string) => {\r
			const tally = new Map<string, number>();\r
			for (const el of this.querySelectorAll(selector)) {\r
				const key = \`\${el.constructor.name} (\${el.namespaceURI})\`;\r
				tally.set(key, (tally.get(key) ?? 0) + 1);\r
			}\r
			return [...tally].map(([k, n]) => \`  \${n} x \${k}\`).join('\\n');\r
		};\r
		return \`plain t, elements under #math-plain:\\n\${count('#math-plain *')}\\n\\nmath, elements under #math-rich:\\n\${count('#math-rich *')}\`;\r
	}\r
}\r
\r
function mspaceRow() {\r
	return math\`<mspace width="2em"></mspace>\`;\r
}\r
`,Lo=Object.create,Ro=Object.defineProperty,zo=Object.getOwnPropertyDescriptor,Bo=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),Vo=e=>{throw TypeError(e)},Ho=(e,t,n)=>t in e?Ro(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Uo=(e,t)=>Ro(e,`name`,{value:t,configurable:!0}),Wo=e=>[,,,Lo(e?.[Bo(`metadata`)]??null)],Go=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],Q=e=>e!==void 0&&typeof e!=`function`?Vo(`Function expected`):e,Ko=(e,t,n,r,i)=>({kind:Go[e],name:t,metadata:r,addInitializer:e=>n._?Vo(`Already initialized`):i.push(Q(e||null))}),qo=(e,t)=>Ho(t,Bo(`metadata`),e[3]),Jo=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Yo=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Go[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&zo(d<4?i:{get[n](){return Qo(this,a)},set[n](e){return $o(this,a,e)}},n));d?p&&d<4&&Uo(a,(d>2?`set `:d>1?`get `:``)+n):Uo(i,n);for(var y=r.length-1;y>=0;y--)l=Ko(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Zo(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Qo:es)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>$o(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?Q(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?Vo(`Object expected`):(Q(o=s.get)&&(v.get=o),Q(o=s.set)&&(v.set=o),Q(o=s.init)&&g.unshift(o));return d||qo(e,i),v&&Ro(i,n,v),p?d^4?a:v:i},Xo=(e,t,n)=>t.has(e)||Vo(`Cannot `+n),Zo=(e,t)=>Object(t)===t?e.has(t):Vo(`Cannot use the "in" operator on this value`),Qo=(e,t,n)=>(Xo(e,t,`read from private field`),n?n.call(e):t.get(e)),$o=(e,t,n,r)=>(Xo(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),es=(e,t,n)=>(Xo(e,t,`access private method`),n),ts,ns,rs,$=(e,t)=>({[e]:t});ts=[o(`demo-feature-page`)];var is=class extends (rs=s){template(){return()=>m`
				<code-preview id="counter" .files=${$(`counter-section.ts`,Co)}>
					<demo-counter-section></demo-counter-section>
				</code-preview>
				<code-preview id="attribute" .files=${$(`attribute-section.ts`,wo)}>
					<demo-attribute-section theme="light" count="3"></demo-attribute-section>
				</code-preview>
				<code-preview id="context" .files=${$(`context-section.ts`,To)}>
					<demo-context-section></demo-context-section>
				</code-preview>
				<code-preview id="query" .files=${$(`query-section.ts`,Eo)}>
					<demo-query-section></demo-query-section>
				</code-preview>
				<code-preview id="shadow" .files=${$(`shadow-section.ts`,Do)}>
					<demo-shadow-section></demo-shadow-section>
				</code-preview>
				<code-preview id="css" .files=${$(`css-section.ts`,Oo)}>
					<demo-css-section></demo-css-section>
				</code-preview>
				<code-preview id="directives" .files=${$(`directives-section.ts`,ko)}>
					<demo-directives-section></demo-directives-section>
				</code-preview>
				<code-preview id="bindings" .files=${$(`bindings-section.ts`,Ao)}>
					<demo-bindings-section></demo-bindings-section>
				</code-preview>
				<code-preview id="event-extensions" .files=${$(`event-extensions-section.ts`,jo)}>
					<demo-event-extensions-section></demo-event-extensions-section>
				</code-preview>
				<code-preview id="text-only" .files=${$(`text-only-section.ts`,Mo)}>
					<demo-text-only-section></demo-text-only-section>
				</code-preview>
				<code-preview id="todo" .files=${$(`todo-section.ts`,No)}>
					<demo-todo-section></demo-todo-section>
				</code-preview>
				<code-preview id="keyed-lists" .files=${$(`keyed-lists-section.ts`,Po)}>
					<demo-keyed-lists-section></demo-keyed-lists-section>
				</code-preview>
				<code-preview id="svg" .files=${$(`svg-section.ts`,Fo)}>
					<demo-svg-section></demo-svg-section>
				</code-preview>
				<code-preview id="mathml" .files=${$(`mathml-section.ts`,Io)}>
					<demo-mathml-section></demo-mathml-section>
				</code-preview>
			`}};ns=Wo(rs),is=Yo(ns,0,`DemoFeaturePage`,ts,is),Jo(ns,1,is);