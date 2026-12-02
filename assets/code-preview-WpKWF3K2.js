import{A as e,K as t,L as n,M as r,f as i,k as a,q as o,z as s}from"./index-B0L1RYax.js";var c=new Set(`abstract as async await break case catch class const continue debugger default delete do else enum export extends false finally for from function get if implements import in instanceof interface let new null of override private protected public readonly return set static super switch this throw true try type typeof undefined var void while yield declare keyof satisfies unknown never any string number boolean object`.split(` `)),l=/[A-Za-z_$][\w$]*/y,u=/\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?n?/iy,d=/(?:^|[^\w$.])(?:t|svg|html)$/,f=/<\/?[A-Za-z][\w-]*/y,p=/(?:[^\s=>"'/$`\\]|\$(?!\{))+/y;function m(e,t){let n=e[t++];for(;t<e.length&&e[t]!==n&&e[t]!==`
`;)t+=e[t]===`\\`?2:1;return Math.min(t+1,e.length)}function h(e,t){for(t++;t<e.length;){let n=e[t];if(n===`\\`)t+=2;else if(n==="`")return t+1;else n===`$`&&e[t+1]===`{`?t=g(e,t+2):t++}return e.length}function g(e,t){let n=1;for(;t<e.length;){let r=e[t];if(r==="`")t=h(e,t);else if(r===`'`||r===`"`)t=m(e,t);else if(r===`{`)n++,t++;else if(r===`}`){if(--n===0)return t+1;t++}else t++}return e.length}function _(e,t,n){return e.lastIndex=n,e.exec(t)?.[0]}function v(e,t,n){let r=(r,i)=>{i=Math.min(i,e.length),n.push({kind:r,text:e.slice(t,i)}),t=i},i=!1,a=``;for(r(`string`,t+1);t<e.length;){let o=e[t];if(o==="`")return r(`string`,t+1),t;if(o===`$`&&e[t+1]===`{`)r(`plain`,t+2),t=y(e,t,n,!0),e[t]===`}`&&r(`plain`,t+1);else if(a){if(o===a){a=``,r(`string`,t+1);continue}let n=t+(o===`\\`?2:1);for(;n<e.length&&e[n]!==a&&e[n]!=="`"&&(e[n]!==`$`||e[n+1]!==`{`)&&e[n]!==`\\`;)n++;r(`string`,n)}else if(!i){let n=o===`<`?_(f,e,t):void 0;if(e.startsWith(`<!--`,t)){let n=e.indexOf(`-->`,t);r(`comment`,n<0?e.length:n+3)}else if(n)r(`tag`,t+n.length),i=!0;else{let n=t+(o===`\\`?2:1);for(;n<e.length&&!"<`$\\".includes(e[n]);)n++;r(`plain`,n)}}else if(o===`>`)r(`tag`,t+1),i=!1;else if(o===`/`&&e[t+1]===`>`)r(`tag`,t+2),i=!1;else if(o===`"`||o===`'`)a=o,r(`string`,t+1);else{let n=_(p,e,t);r(n?`attr`:`plain`,t+(n?.length??1))}}return e.length}function y(e,t,n,r=!1){let i=t,a=i,o=0,s=()=>{a<i&&n.push({kind:`plain`,text:e.slice(a,i)})},f=(t,r)=>{s(),n.push({kind:t,text:e.slice(i,r)}),i=a=r};for(;i<e.length;){let t=e[i],p=e[i+1];if(t===`/`&&p===`/`){let t=e.indexOf(`
`,i);f(`comment`,t<0?e.length:t)}else if(t===`/`&&p===`*`){let t=e.indexOf(`*/`,i+2);f(`comment`,t<0?e.length:t+2)}else if(t===`'`||t===`"`)f(`string`,m(e,i));else if(t==="`")d.test(e.slice(Math.max(0,i-8),i))?(s(),i=a=v(e,i,n)):f(`string`,h(e,i));else if(r&&t===`{`)o++,i++;else if(r&&t===`}`){if(o--===0)return s(),i;i++}else if(t===`@`&&/[A-Za-z_]/.test(p??``))f(`decorator`,i+1+_(l,e,i+1).length);else if(/\d/.test(t))f(`number`,i+_(u,e,i).length);else if(/[A-Za-z_$]/.test(t)){let t=_(l,e,i);c.has(t)?f(`keyword`,i+t.length):i+=t.length}else i++}return s(),e.length}function b(e){let t=[];return y(e,0,t),t}var x=Object.create,S=Object.defineProperty,C=Object.getOwnPropertyDescriptor,w=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),T=e=>{throw TypeError(e)},E=(e,t,n)=>t in e?S(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,D=(e,t)=>S(e,`name`,{value:t,configurable:!0}),O=e=>[,,,x(e?.[w(`metadata`)]??null)],k=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],A=e=>e!==void 0&&typeof e!=`function`?T(`Function expected`):e,j=(e,t,n,r,i)=>({kind:k[e],name:t,metadata:r,addInitializer:e=>n._?T(`Already initialized`):i.push(A(e||null))}),M=(e,t)=>E(t,w(`metadata`),e[3]),N=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},P=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=k[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&C(d<4?i:{get[n](){return L(this,a)},set[n](e){return R(this,a,e)}},n));d?p&&d<4&&D(a,(d>2?`set `:d>1?`get `:``)+n):D(i,n);for(var y=r.length-1;y>=0;y--)l=j(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>I(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?L:z)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>R(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?A(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?T(`Object expected`):(A(o=s.get)&&(v.get=o),A(o=s.set)&&(v.set=o),A(o=s.init)&&g.unshift(o));return d||M(e,i),v&&S(i,n,v),p?d^4?a:v:i},F=(e,t,n)=>t.has(e)||T(`Cannot `+n),I=(e,t)=>Object(t)===t?e.has(t):T(`Cannot use the "in" operator on this value`),L=(e,t,n)=>(F(e,t,`read from private field`),n?n.call(e):t.get(e)),R=(e,t,n,r)=>(F(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),z=(e,t,n)=>(F(e,t,`access private method`),n),B=[n(`code-preview`)],V,H,U=class extends (H=r){static shadowRootOptions={mode:`open`};static styles=s`
		:host {
			display: block; margin-block: 0 1.25rem; overflow: hidden; container-type: inline-size; scroll-margin-top: 4rem;
			background: var(--std-sys-color-surface-container-lowest, #fff); box-shadow: var(--std-elevation-1);
			border: 1px solid var(--std-sys-color-outline-variant, #cac4d0); border-radius: var(--std-shape-corner-medium, 12px);
		}
		.bar { display: flex; align-items: center; border-bottom: 1px solid var(--std-sys-color-outline-variant, #cac4d0); }
		.tabs { display: flex; flex: 1; min-width: 0; gap: 2px; overflow-x: auto; }
		.icon-btn {
			position: relative; display: inline-flex; flex: none; align-items: center; justify-content: center; width: 2rem; height: 2rem;
			margin-inline: 0.25rem; padding: 0; border: 0; border-radius: 50%; background: none; cursor: pointer;
			color: var(--std-sys-color-on-surface-variant, #49454f);
		}
		.icon-btn:hover { background: var(--std-sys-color-surface-container, #f3edf7); }
		.icon-btn input { position: absolute; opacity: 0; pointer-events: none; }
		.icon-btn:has(input:checked) { color: var(--std-sys-color-primary, #6750a4); background: var(--std-sys-color-secondary-container, #e8def8); }
		.icon-btn:has(input:focus-visible) { outline: 2px solid var(--std-sys-color-primary, #6750a4); outline-offset: 2px; }
		.icon-btn svg { width: 1.25rem; height: 1.25rem; fill: currentColor; }
		pre.wrap { white-space: pre-wrap; overflow-wrap: anywhere; }
		.tab {
			font: 500 0.8125rem/1 var(--std-ref-typeface-plain, Roboto, sans-serif);
			position: relative; padding: 0.6rem 0.9rem; cursor: pointer; white-space: nowrap;
			color: var(--std-sys-color-on-surface-variant, #49454f); border-bottom: 2px solid transparent;
		}
		/* Native radio group does the selection and arrow-key navigation; the input itself is hidden. */
		.tab input { position: absolute; opacity: 0; pointer-events: none; }
		.tab:has(input:checked) { color: var(--std-sys-color-primary, #6750a4); border-bottom-color: currentColor; }
		.tab:has(input:focus-visible) { outline: 2px solid var(--std-sys-color-primary, #6750a4); outline-offset: -2px; }
		pre {
			margin: 0; padding: 0.75rem 1rem; height: 18rem; min-height: 5rem; overflow: auto; resize: vertical; tab-size: 4;
			font: 400 0.8125rem/1.5 var(--std-ref-typeface-mono, 'Roboto Mono', monospace);
			background: var(--std-sys-color-surface-container, #f3edf7);
		}
		.comment { color: #6b6b76; font-style: italic; }
		.string { color: #0b6e4f; }
		.keyword { color: #7a2fbf; }
		.number { color: #b3261e; }
		.decorator { color: #9c4a00; }
		.tag { color: #1a5fb4; }
		.attr { color: #9c4a00; }
		::slotted(*) { display: block; }
		.demo { padding: 1.25rem 1.5rem; border-top: 1px solid var(--std-sys-color-outline-variant, #cac4d0); min-width: 0; }
		/* Wide enough: code on the left, the rendered demo on the right. */
		@container (min-width: 56rem) {
			.layout { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }
			/* The code column stretches to the row; its panel grows past the default height when the demo is taller. */
			.code { display: flex; flex-direction: column; min-height: 0; }
			pre { flex: 1 1 auto; height: 0; min-height: 18rem; resize: vertical; }
			.demo { border-top: 0; border-left: 1px solid var(--std-sys-color-outline-variant, #cac4d0); }
		}
	`;files=i({});active=i(``);wrap=i(!1);template(){return()=>{let n=this.files.get(),r=Object.keys(n),i=this.active.get()in n?this.active.get():r[0]??``;return o`
				<div class="layout">
					<div class="code">
						<div class="bar">
							<div class="tabs" role="radiogroup" aria-label="Source files">
								${r.map(t=>o`
									<label class="tab">
										<input type="radio" name="file"
											.checked=${e({get:()=>t===i,set:e=>e&&this.active.set(t)})} />
										${t}
									</label>
								`)}
							</div>
							<label class="icon-btn" title="Toggle line wrap">
								<input type="checkbox" aria-label="Toggle line wrap" .checked=${e(this.wrap)} />
								${t`<svg viewBox="0 -960 960 960" aria-hidden="true"><path d="M120-200v-80h720v80H120Zm0-240v-80h560q50 0 85 35t35 85q0 50-35 85t-85 35H560v80l-120-120 120-120v80h120q17 0 28.500-11.500T720-400q0-17-11.500-28.500T680-440H120Zm0-240v-80h720v80H120Z"/></svg>`}
							</label>
						</div>
						<pre role="tabpanel" class="${a({wrap:this.wrap.get()})}"><code>${b(n[i]??``).map(e=>o`<span class="${e.kind}">${e.text}</span>`)}</code></pre>
					</div>
					<div class="demo"><slot></slot></div>
				</div>
			`}}};V=O(H),U=P(V,0,`CodePreview`,B,U),N(V,1,U);