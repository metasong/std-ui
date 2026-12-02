import{t as e}from"./key-DzqtW87o.js";import{L as t,M as n,P as r,f as i,q as a,u as o,v as s,z as c}from"./index-B0L1RYax.js";import"./code-preview-WpKWF3K2.js";import{t as l}from"./bundle-sizes-1lnrGSmU.js";var u=Object.create,d=Object.defineProperty,f=Object.getOwnPropertyDescriptor,p=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),m=e=>{throw TypeError(e)},h=(e,t,n)=>t in e?d(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,g=(e,t)=>d(e,`name`,{value:t,configurable:!0}),_=e=>[,,,u(e?.[p(`metadata`)]??null)],v=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],y=e=>e!==void 0&&typeof e!=`function`?m(`Function expected`):e,ee=(e,t,n,r,i)=>({kind:v[e],name:t,metadata:r,addInitializer:e=>n._?m(`Already initialized`):i.push(y(e||null))}),te=(e,t)=>h(t,p(`metadata`),e[3]),b=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},x=(e,t,n,r,i,a)=>{var o,s,c,l,u,p=t&7,h=!!(t&8),_=!!(t&16),b=p>3?e.length+1:p?h?1:2:0,x=v[p+5],S=p>3&&(e[b-1]=[]),C=e[b]||(e[b]=[]),T=p&&(!_&&!h&&(i=i.prototype),p<5&&(p>3||!_)&&f(p<4?i:{get[n](){return w(this,a)},set[n](e){return re(this,a,e)}},n));p?_&&p<4&&g(a,(p>2?`set `:p>1?`get `:``)+n):g(i,n);for(var E=r.length-1;E>=0;E--)l=ee(p,n,c={},e[3],C),p&&(l.static=h,l.private=_,u=l.access={has:_?e=>ne(i,e):e=>n in e},p^3&&(u.get=_?e=>(p^1?w:ie)(e,i,p^4?a:T.get):e=>e[n]),p>2&&(u.set=_?(e,t)=>re(e,i,t,p^4?a:T.set):(e,t)=>e[n]=t)),s=(0,r[E])(p?p<4?_?a:T[x]:p>4?void 0:{get:T.get,set:T.set}:i,l),c._=1,p^4||s===void 0?y(s)&&(p>4?S.unshift(s):p?_?a=s:T[x]=s:i=s):typeof s!=`object`||!s?m(`Object expected`):(y(o=s.get)&&(T.get=o),y(o=s.set)&&(T.set=o),y(o=s.init)&&S.unshift(o));return p||te(e,i),T&&d(i,n,T),_?p^4?a:T:i},S=(e,t,n)=>h(e,typeof t==`symbol`?t:t+``,n),C=(e,t,n)=>t.has(e)||m(`Cannot `+n),ne=(e,t)=>Object(t)===t?e.has(t):m(`Cannot use the "in" operator on this value`),w=(e,t,n)=>(C(e,t,`read from private field`),n?n.call(e):t.get(e)),re=(e,t,n,r)=>(C(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ie=(e,t,n)=>(C(e,t,`access private method`),n),T,E,ae,D,O,k,A,j,M,N,P,F,I=e(`home-theme`);ae=[t(`demo-home-root`)];var L=class extends (E=n,T=[s(I)],E){constructor(){super(...arguments),S(this,`theme`,b(D,8,this,i({mode:`dark`}))),b(D,11,this)}template(){return()=>a`<slot></slot>`}};D=_(E),x(D,5,`theme`,T,L),L=x(D,0,`DemoHomeRoot`,ae,L),S(L,`shadowRootOptions`,{mode:`open`}),b(D,1,L),j=[t(`demo-home-counter`)];var R=class extends (A=n,k=[r({type:Number,reflect:!0})],O=[o(I)],A){constructor(){super(...arguments),S(this,`count`,b(M,8,this,i(0))),b(M,11,this),S(this,`theme`,b(M,12,this)),b(M,15,this)}template(){return()=>a`<button class=${this.theme.mode} @click=${()=>this.count.set(this.count.get()+1)}>Clicked ${this.count.get()} times</button>`}};M=_(A),x(M,5,`count`,k,R),x(M,5,`theme`,O,R),R=x(M,0,`DemoHomeCounter`,j,R),S(R,`styles`,c`
		button { padding: .5rem 1rem; border-radius: 999px; border: 0; cursor: pointer; background: #e8def8; color: #1d192b; }
		button.dark { background: #222; color: #fff; }
	`),b(M,1,R),N=[t(`demo-home-key-section`)];var z=class extends (F=n){template(){return()=>a`
				<section id="key-feature" style="scroll-margin-top: 4rem">
					<h2>A taste</h2>
					<p class="desc">Real custom elements: <code>@attribute</code> mirrors a signal to an HTML attribute, <code>@provide</code> / <code>@consume</code> pass state down the tree, and the button re-renders in place when the count changes.</p>
					<demo-home-root><demo-home-counter count="3"></demo-home-counter></demo-home-root>
				</section>
			`}};P=_(F),z=x(P,0,`DemoHomeKeySection`,N,z),b(P,1,z);var oe=`// "A taste" (from the README): signals, an HTML attribute mirrored to state, and context passed down the tree.\r
import { attribute, css, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { consume, createContextKey, provide } from '@std-ui/ext';\r
\r
interface Theme { mode: 'light' | 'dark'; }\r
const ThemeKey = createContextKey<Theme>('home-theme');\r
\r
@tag('demo-home-root')\r
export class DemoHomeRoot extends UIElement {\r
	@provide(ThemeKey) readonly theme = store<Theme>({ mode: 'dark' }); // shared with every descendant\r
	static override shadowRootOptions = { mode: 'open' } as const; // so <slot> projects children\r
	protected override template() { return () => t\`<slot></slot>\`; }\r
}\r
\r
@tag('demo-home-counter')\r
export class DemoHomeCounter extends UIElement {\r
	static override styles = css\`\r
		button { padding: .5rem 1rem; border-radius: 999px; border: 0; cursor: pointer; background: #e8def8; color: #1d192b; }\r
		button.dark { background: #222; color: #fff; }\r
	\`;\r
	@attribute({ type: Number, reflect: true }) readonly count = store(0); // <demo-home-counter count="3">\r
	@consume(ThemeKey) readonly theme!: Theme; // nearest ancestor's value\r
\r
	protected override template() {\r
		return () => {\r
			return t\`<button class=\${this.theme.mode} @click=\${() => this.count.set(this.count.get() + 1)}>Clicked \${this.count.get()} times</button>\`;\r
		};\r
	}\r
}\r
\r
@tag('demo-home-key-section')\r
export class DemoHomeKeySection extends UIElement {\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section id="key-feature" style="scroll-margin-top: 4rem">\r
					<h2>A taste</h2>\r
					<p class="desc">Real custom elements: <code>@attribute</code> mirrors a signal to an HTML attribute, <code>@provide</code> / <code>@consume</code> pass state down the tree, and the button re-renders in place when the count changes.</p>\r
					<demo-home-root><demo-home-counter count="3"></demo-home-counter></demo-home-root>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,se=Object.create,B=Object.defineProperty,ce=Object.getOwnPropertyDescriptor,V=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),H=e=>{throw TypeError(e)},le=(e,t,n)=>t in e?B(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,U=(e,t)=>B(e,`name`,{value:t,configurable:!0}),ue=e=>[,,,se(e?.[V(`metadata`)]??null)],W=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],G=e=>e!==void 0&&typeof e!=`function`?H(`Function expected`):e,de=(e,t,n,r,i)=>({kind:W[e],name:t,metadata:r,addInitializer:e=>n._?H(`Already initialized`):i.push(G(e||null))}),fe=(e,t)=>le(t,V(`metadata`),e[3]),pe=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},me=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=W[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&ce(d<4?i:{get[n](){return q(this,a)},set[n](e){return J(this,a,e)}},n));d?p&&d<4&&U(a,(d>2?`set `:d>1?`get `:``)+n):U(i,n);for(var y=r.length-1;y>=0;y--)l=de(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>he(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?q:ge)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>J(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?G(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?H(`Object expected`):(G(o=s.get)&&(v.get=o),G(o=s.set)&&(v.set=o),G(o=s.init)&&g.unshift(o));return d||fe(e,i),v&&B(i,n,v),p?d^4?a:v:i},K=(e,t,n)=>t.has(e)||H(`Cannot `+n),he=(e,t)=>Object(t)===t?e.has(t):H(`Cannot use the "in" operator on this value`),q=(e,t,n)=>(K(e,t,`read from private field`),n?n.call(e):t.get(e)),J=(e,t,n,r)=>(K(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ge=(e,t,n)=>(K(e,t,`access private method`),n),Y,X,Z,_e={"key-feature-section.ts":oe},Q=e=>Math.round((l.bundles.find(t=>t.file===e)?.brotli??0)/1e3*10)/10,ve=[[Q(`std-ui-core.release.iife.min.js`),` kB`,`core, brotli`],[Q(`std-ui-ext.release.iife.min.js`),` kB`,`add-ons, brotli`],[0,``,`virtual DOM`],[0,``,`build steps required`]],ye=[[`Real Web Components`,`Extend <code>UIElement</code> and it works anywhere HTML works.`],[`Fine-grained reactivity`,`<code>state</code>, <code>computed</code> and <code>effect</code> update exactly the DOM that changed. No diffing, no change-detection loop.`],[`No compiler, no runtime`,`Load one <code>&lt;script&gt;</code> and build. Decorators are optional; <code>defineElement</code> needs no compiler.`],[`Reactive stores`,`Wrap objects and arrays in <code>store(...)</code> for deeply reactive, typed stores.`],[`Type-safe by design`,`Fields are the store itself, so there are no decorator type lies and IntelliSense just works.`],[`Fully extensible`,`Hooks, registries and tree extensions. <code>@std-ui/ext</code> (context, forms, change tracking) is built only on them.`]];Y=[t(`demo-home-page`)];var $=class extends (Z=n){static styles=c`
		.home-hero h2 {
			font-size: clamp(2.2rem, 6vw, 4rem); line-height: 1.05; letter-spacing: -0.03em; font-weight: 700; margin: 0.5rem 0 1rem;
			background: linear-gradient(120deg, var(--std-sys-color-on-surface) 20%, var(--std-sys-color-primary) 50%, var(--std-sys-color-tertiary) 80%);
			background-size: 200% auto; -webkit-background-clip: text; background-clip: text; color: transparent;
			animation: home-shine 8s linear infinite;
		}
		.home-hero .tagline { font-size: clamp(1.1rem, 2.4vw, 1.6rem); font-weight: 500; }
		.home-stat b { display: block; font-size: clamp(2rem, 4vw, 3rem); font-weight: 700; letter-spacing: -0.02em; color: var(--std-sys-color-primary); }
		.home-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); gap: 1.25rem; perspective: 1000px; }
		.home-card {
			position: relative; overflow: hidden; padding: 1.5rem 1.5rem 1.75rem; border-radius: 24px;
			border: 1px solid var(--std-sys-color-outline-variant); background: var(--std-sys-color-surface-container-low);
			transform-style: preserve-3d;
		}
		.home-card h3 { margin: 0 0 0.5rem; font-size: 1.2rem; letter-spacing: -0.01em; }
		.home-card p { margin: 0; }
		/* Spotlight that follows the pointer. */
		.home-card::before {
			content: ''; position: absolute; inset: 0; pointer-events: none; opacity: 0; transition: opacity 0.4s;
			background: radial-gradient(22rem circle at var(--mx, 50%) var(--my, 50%), color-mix(in srgb, var(--std-sys-color-primary) 22%, transparent), transparent 60%);
		}
		.reveal.home-card.in {
			transform: rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) scale(var(--s, 1));
			transition: transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1), box-shadow 0.5s, opacity 0.5s, filter 0.5s;
		}
		.home-card.tracking { transition-duration: 0.12s, 0.5s, 0.5s, 0.5s; }
		.home-card:hover { --s: 1.08; box-shadow: 0 24px 48px -12px rgb(0 0 0 / 0.35); z-index: 1; }
		.home-card:hover::before { opacity: 1; }
		/* The card under the pointer is the centre of attention; its neighbours step back. */
		.home-cards:has(.home-card:hover) .home-card:not(:hover) { --s: 0.95; opacity: 0.55; filter: blur(0.5px); }

		.reveal { opacity: 0; transform: translateY(2.5rem) scale(0.97); filter: blur(6px); transition: opacity 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) var(--d, 0s), transform 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) var(--d, 0s), filter 0.9s var(--d, 0s); }
		.reveal.in { opacity: 1; transform: none; filter: none; }

		@keyframes home-shine { to { background-position: -200% center; } }
		@media (prefers-reduced-motion: reduce) {
			.reveal { opacity: 1; transform: none; filter: none; transition: none; }
			.home-hero h2 { animation: none; }
		}
	`;firstUpdated(){let e=this.querySelectorAll(`.reveal`),t=new IntersectionObserver(e=>{for(let n of e)n.isIntersecting&&(n.target.classList.add(`in`),t.unobserve(n.target))},{threshold:.15});e.forEach(e=>t.observe(e)),matchMedia(`(prefers-reduced-motion: reduce)`).matches||this.querySelectorAll(`.home-card`).forEach(e=>{e.addEventListener(`pointermove`,t=>{let n=e.getBoundingClientRect(),r=(t.clientX-n.left)/n.width,i=(t.clientY-n.top)/n.height;e.classList.add(`tracking`),e.style.setProperty(`--ry`,`${(r-.5)*16}deg`),e.style.setProperty(`--rx`,`${(.5-i)*16}deg`),e.style.setProperty(`--mx`,`${r*100}%`),e.style.setProperty(`--my`,`${i*100}%`)}),e.addEventListener(`pointerleave`,()=>{e.classList.remove(`tracking`),e.style.removeProperty(`--rx`),e.style.removeProperty(`--ry`)})}),this.querySelectorAll(`[data-count]`).forEach(e=>{let t=Number(e.dataset.count),n=e.dataset.suffix??``;matchMedia(`(prefers-reduced-motion: reduce)`).matches||new IntersectionObserver(([r],i)=>{if(!r.isIntersecting)return;i.disconnect();let a=performance.now(),o=r=>{let i=Math.min(1,(r-a)/1400);e.textContent=Math.round(t*(1-(1-i)**3)*10)/10+n,i<1&&requestAnimationFrame(o)};requestAnimationFrame(o)}).observe(e)})}template(){return()=>a`
				<div style="min-height: 130vh">
				<section id="purpose" style="scroll-margin-top: 4rem" class="home-hero">
					<h2 class="reveal">Build UI with the platform. Not around it.</h2>
					<p class="desc tagline reveal" style="--d:.15s"><strong>Signals. Tagged templates. Custom Elements.</strong> No virtual DOM. No framework runtime. No lock-in.</p>
					<p class="desc reveal" style="--d:.3s">std-ui is a tiny, standards-first UI toolkit: your components are real Web Components, your reactivity is fine-grained signals, and your templates are plain tagged template literals.</p>
					<div style="display:flex;flex-wrap:wrap;gap:2rem;margin:2rem 0">
						${ve.map(([e,t,n],r)=>a`<div class="home-stat reveal" style="--d:${.4+r*.1}s;min-width:8rem;text-align:center"><b data-count="${e}" data-suffix="${t}">${e}${t}</b><small>${n}</small></div>`)}
					</div>
					<div class="demo-actions reveal" style="--d:.8s">
						<a href="#key-feature"><button type="button">Get a taste</button></a>
						<a href="/tour"><button type="button" class="tonal">Take the tour</button></a>
					</div>
				</section>
				<section id="goals" style="scroll-margin-top: 4rem">
					<h2 class="reveal">Why std-ui?</h2>
					<div class="home-cards">
						${ye.map(([e,t],n)=>a`<div class="home-card reveal" style="--d:${n*.08}s"><h3>${e}</h3><p class="desc" .innerHTML=${t}></p></div>`)}
					</div>
				</section>
				<div class="reveal"><code-preview .files=${_e}><demo-home-key-section></demo-home-key-section></code-preview></div>
				</div>
			`}};X=ue(Z),$=me(X,0,`DemoHomePage`,Y,$),pe(X,1,$);