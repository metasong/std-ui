import{L as e,M as t,O as n,U as r,W as i,f as a,q as o,z as s}from"./index-B0L1RYax.js";import{t as c}from"./bundle-sizes-1lnrGSmU.js";var l=c,u=(e,t=2)=>`${(e/1e3).toFixed(t)} kB`,d=[210,160,35,285,355,185,95,320,50,245],f=e=>d[Math.max(e,0)%d.length],p=(e,t)=>{let n=e.reduce((e,t)=>e+t,0);return Math.max(t*t*Math.max(...e)/(n*n),n*n/(t*t*Math.min(...e)))},m=(e,t)=>{let n=[],{x:r,y:i,w:a,h:o}=t,s=0;for(;s<e.length;){let t=Math.min(a,o),c=[e[s]],l=s+1;for(;l<e.length&&p([...c,e[l]],t)<=p(c,t);)c.push(e[l++]);let u=c.reduce((e,t)=>e+t,0);if(a>=o){let e=u/o,t=i;for(let i of c)n.push({x:r,y:t,w:e,h:i/e}),t+=i/e;r+=e,a-=e}else{let e=u/a,t=r;for(let r of c)n.push({x:t,y:i,w:r/e,h:e}),t+=r/e;i+=e,o-=e}s=l}return n},h=3,g=20,_=(e,t,n,r=!1,i=!1)=>{let a=[],o=(e,t,n,s)=>{let c=e.children?.filter(e=>e.size>0);if(!c?.length){a.push({...t,node:e,depth:n,leaf:!0,group:s,header:0});return}let l=n===0&&!r,u=!l&&t.h>g*2.2&&t.w>56?g:0;a.push({...t,node:e,depth:n,leaf:!1,group:s,header:u});let d=l?0:h,f={x:t.x+d,y:t.y+d+u,w:t.w-d*2,h:t.h-d*2-u};if(f.w<=1||f.h<=1)return;let p=n===0&&i?[...c]:[...c].sort((e,t)=>t.size-e.size),_=p.reduce((e,t)=>e+t.size,0),v=m(p.map(e=>e.size/_*f.w*f.h),f);p.forEach((e,t)=>o(e,v[t],n+1,n===0?t:s))};return o(e,{x:0,y:0,w:t,h:n},0,-1),a},v=e=>e.path??e.name,y=e=>e.name.replace(/\.js$/,``),ee=Object.create,b=Object.defineProperty,te=Object.getOwnPropertyDescriptor,x=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),S=e=>{throw TypeError(e)},ne=(e,t,n)=>t in e?b(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,re=(e,t)=>b(e,`name`,{value:t,configurable:!0}),ie=e=>[,,,ee(e?.[x(`metadata`)]??null)],C=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],w=e=>e!==void 0&&typeof e!=`function`?S(`Function expected`):e,ae=(e,t,n,r,i)=>({kind:C[e],name:t,metadata:r,addInitializer:e=>n._?S(`Already initialized`):i.push(w(e||null))}),oe=(e,t)=>ne(t,x(`metadata`),e[3]),se=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ce=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=C[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&te(d<4?i:{get[n](){return ue(this,a)},set[n](e){return de(this,a,e)}},n));d?p&&d<4&&re(a,(d>2?`set `:d>1?`get `:``)+n):re(i,n);for(var y=r.length-1;y>=0;y--)l=ae(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>le(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?ue:fe)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>de(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?w(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?S(`Object expected`):(w(o=s.get)&&(v.get=o),w(o=s.set)&&(v.set=o),w(o=s.init)&&g.unshift(o));return d||oe(e,i),v&&b(i,n,v),p?d^4?a:v:i},T=(e,t,n)=>t.has(e)||S(`Cannot `+n),le=(e,t)=>Object(t)===t?e.has(t):S(`Cannot use the "in" operator on this value`),ue=(e,t,n)=>(T(e,t,`read from private field`),n?n.call(e):t.get(e)),de=(e,t,n,r)=>(T(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),fe=(e,t,n)=>(T(e,t,`access private method`),n),pe,E,me,D=600;pe=[e(`demo-treemap-map`)];var O=class extends (me=t){static shadowRootOptions={mode:`open`};static styles=s`
		:host { display: block; }
		.map {
			position: relative; width: 100%; container-type: inline-size; overflow: hidden;
			border-radius: var(--std-shape-corner-medium, 12px);
			border: 1px solid var(--std-sys-color-outline-variant, #cac4d0);
			background: var(--std-sys-color-surface-container-low, #f7f2fa);
			font-family: var(--std-ref-typeface-plain, Roboto, sans-serif);
		}
		.map:focus-visible { outline: 2px solid var(--std-sys-color-primary, #6750a4); outline-offset: 2px; }
		.block {
			position: absolute; box-sizing: border-box; overflow: hidden; cursor: pointer;
			border: 1px solid rgb(255 255 255 / 0.75);
			transition: filter 0.12s;
		}
		.block.leaf:hover { filter: brightness(1.12) saturate(1.1); }
		/* Drawn last, above every block, so the selected block's border is never covered by its children or neighbours. */
		.ring {
			position: absolute; box-sizing: border-box; pointer-events: none;
			border: 3px solid #1d1b20;
			box-shadow: 0 0 0 1px rgb(255 255 255 / 0.9), inset 0 0 0 1px rgb(255 255 255 / 0.9);
		}
		.head {
			position: absolute; left: 0; right: 0; top: 0; padding: 0 0.6em; overflow: hidden;
			display: flex; align-items: center; gap: 0.6em; white-space: nowrap;
			font-weight: 600; color: rgb(0 0 0 / 0.78); pointer-events: none;
		}
		.head .kb { margin-left: auto; font-weight: 400; opacity: 0.65; }
		.name, .kb { overflow: hidden; text-overflow: ellipsis; }
		.leaf-label {
			position: absolute; inset: 0; padding: 0.35em 0.5em; overflow: hidden; line-height: 1.15;
			color: #fff; text-shadow: 0 1px 2px rgb(0 0 0 / 0.35); pointer-events: none;
			font-family: var(--std-ref-typeface-mono, 'Roboto Mono', monospace);
		}
		.leaf-label b { display: block; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
		.leaf-label span { display: block; opacity: 0.85; font-size: 0.8em; }
		.legend { display: flex; flex-wrap: wrap; gap: 0.35rem 1rem; margin: 0.6rem 0 0; padding: 0; list-style: none; font-size: 0.8125rem; }
		.legend li { display: inline-flex; align-items: center; gap: 0.4rem; color: var(--std-sys-color-on-surface-variant, #49454f); }
		.legend i { width: 0.8rem; height: 0.8rem; border-radius: 3px; }
		.detail {
			margin-top: 0.5rem; min-height: 2.6rem; padding: 0.5rem 0.85rem; box-sizing: border-box;
			border-radius: var(--std-shape-corner-medium, 12px); background: var(--std-sys-color-surface-container, #f3edf7);
			font-size: 0.8125rem; line-height: 1.4; color: var(--std-sys-color-on-surface, #1d1b20);
		}
		.detail code { font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 0.95em; }
	`;tree=r(null);aspect=a(2.2);showLeafKb=a(!0);showFolderKb=a(!0);unit=a(`gzip`);keepGroupOrder=a(!1);showRoot=a(!1);#e=i(()=>Math.round(this.aspect.get()*D));#t=i(()=>{let e=this.tree.get();return e?_(e,this.#e.get(),D,this.showRoot.get(),this.keepGroupOrder.get()).filter(e=>e.depth===0||e.w>2&&e.h>2):[]});selected=r(null);#n=e=>{let t=this.#t.get().slice(+!this.showRoot.get());if(!t.length)return;let n=t.findIndex(e=>e.node===this.selected.peek()),r;switch(e.key){case`ArrowRight`:case`ArrowDown`:r=Math.min(t.length-1,n+1);break;case`ArrowLeft`:case`ArrowUp`:r=Math.max(0,n-1);break;case`Home`:r=0;break;case`End`:r=t.length-1;break;case`Escape`:this.selected.set(null);return;default:return}e.preventDefault(),this.selected.set(t[r].node)};#r(e,t){return{left:`${e.x/t*100}%`,top:`${e.y/D*100}%`,width:`${e.w/t*100}%`,height:`${e.h/D*100}%`}}#i(e,t){let r=100/t,i=f(e.group),a=this.#r(e,t),s=this.tree.peek()?.size??0,c=`${v(e.node)} - ${u(e.node.size)} ${this.unit.get()}${s?` (${(e.node.size/s*100).toFixed(1)}%)`:``}`,l=()=>this.selected.set(e.node),d=()=>{this.selected.peek()===e.node&&this.selected.set(null)};if(e.leaf){let t=Math.min(34,Math.max(8,Math.sqrt(e.w*e.h)/5.5)),s=e.w>28&&e.h>t*1.7,f=this.showLeafKb.get()&&e.h>t*3.2&&e.w>50;return o`
				<div class="block leaf" title="${c}"
					style=${n({...a,background:`hsl(${i} 58% ${52-Math.min(e.depth,5)*2}%)`})}
					@pointerenter=${l} @pointerleave=${d} @click=${l}>
					${s?o`<div class="leaf-label" style=${n({fontSize:`${t*r}cqw`})}>
							<b>${y(e.node)}</b>${f?o`<span>${u(e.node.size)}</span>`:``}
						</div>`:``}
				</div>
			`}let p=94-Math.min(e.depth,6)*5,m=e.depth===0&&!this.showRoot.get();return o`
			<div class="block" title="${c}"
				style=${n({...a,background:m?`transparent`:e.depth===0?`hsl(225 16% 90%)`:`hsl(${i} 45% ${p}%)`,borderColor:m?`transparent`:``})}
				@pointerenter=${l} @pointerleave=${d} @click=${l}>
				${e.header?o`<div class="head" style=${n({height:`${e.header/e.h*100}%`,fontSize:`${Math.min(15,e.header*.62)*r}cqw`})}>
						<span class="name">${y(e.node)}</span>${this.showFolderKb.get()?o`<span class="kb">${u(e.node.size)}</span>`:``}
					</div>`:``}
			</div>
		`}template(){return()=>{let e=this.tree.get();if(!e)return o`<div class="map" aria-hidden="true"></div>`;let t=this.#e.get(),r=this.#t.get(),i=e.children??[],a=this.selected.get(),s=a?r.find(e=>e.node===a):void 0;return o`
				<div class="map" role="group" tabindex="0" aria-label="Treemap of ${e.name} sizes. Use arrow keys to move between blocks."
					style=${n({aspectRatio:`${t} / ${D}`})}
					@keydown=${this.#n}>
					${r.map(e=>this.#i(e,t))}
					${s&&(s.depth>0||this.showRoot.get())?o`<div class="ring" style=${n(this.#r(s,t))}></div>`:``}
				</div>
				<ul class="legend">
					${i.map((e,t)=>o`<li><i style=${n({background:`hsl(${f(t)} 58% 50%)`})}></i>${e.name}${this.showFolderKb.get()?` ${u(e.size)}`:``}</li>`)}
				</ul>
				<div class="detail" aria-live="polite">
					${a?o`<code>${v(a)}</code> - <strong>${u(a.size)}</strong> ${this.unit.get()}
							(${(a.size/e.size*100).toFixed(1)}% of ${e.name})${a.raw?o`, ${u(a.raw,1)} raw`:``}`:`Hover, tap or click a block - or focus the map and use the arrow keys - for its path and share.`}
				</div>
			`}}};E=ie(me),O=ce(E,0,`DemoTreemapMap`,pe,O),se(E,1,O);var he=(e,t)=>({name:e.file.replace(/^std-ui-/,``),path:`${t}/${e.file}`,size:e.brotli,raw:e.raw}),ge=(e,t)=>({name:e,path:e,size:t.reduce((e,t)=>e+t.brotli,0),raw:t.reduce((e,t)=>e+t.raw,0),children:t.map(t=>he(t,e))}),_e=e=>{let t=[`core`,`ext`].map(t=>ge(t,e.filter(e=>e.file.includes(`-${t}.`)))).filter(e=>e.size>0);return{name:`browser`,path:`browser`,size:t.reduce((e,t)=>e+t.size,0),children:t}},ve=Object.create,k=Object.defineProperty,ye=Object.getOwnPropertyDescriptor,A=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),j=e=>{throw TypeError(e)},be=(e,t,n)=>t in e?k(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,M=(e,t)=>k(e,`name`,{value:t,configurable:!0}),xe=e=>[,,,ve(e?.[A(`metadata`)]??null)],N=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],P=e=>e!==void 0&&typeof e!=`function`?j(`Function expected`):e,Se=(e,t,n,r,i)=>({kind:N[e],name:t,metadata:r,addInitializer:e=>n._?j(`Already initialized`):i.push(P(e||null))}),Ce=(e,t)=>be(t,A(`metadata`),e[3]),we=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Te=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=N[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&ye(d<4?i:{get[n](){return I(this,a)},set[n](e){return L(this,a,e)}},n));d?p&&d<4&&M(a,(d>2?`set `:d>1?`get `:``)+n):M(i,n);for(var y=r.length-1;y>=0;y--)l=Se(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Ee(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?I:De)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>L(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?P(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?j(`Object expected`):(P(o=s.get)&&(v.get=o),P(o=s.set)&&(v.set=o),P(o=s.init)&&g.unshift(o));return d||Ce(e,i),v&&k(i,n,v),p?d^4?a:v:i},F=(e,t,n)=>t.has(e)||j(`Cannot `+n),Ee=(e,t)=>Object(t)===t?e.has(t):j(`Cannot use the "in" operator on this value`),I=(e,t,n)=>(F(e,t,`read from private field`),n?n.call(e):t.get(e)),L=(e,t,n,r)=>(F(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),De=(e,t,n)=>(F(e,t,`access private method`),n),Oe=[e(`demo-size-map-summary`)],R,z,B=class extends (z=t){#e=_e(l.bundles);template(){return()=>{let e=new Date(l.generatedAt),t=Number.isNaN(e.getTime())?l.generatedAt:e.toLocaleString(void 0,{dateStyle:`medium`,timeStyle:`short`});return o`
				<h2 id="bundles">Browser bundles</h2>
				<p class="desc">
					Block area = Brotli size. Hover a tile for full filename and bytes. Data in
					<code>bundle-sizes.json</code> — <code>npm run build</code> then <code>node scripts/size-map.mjs</code>.
					Updated ${t}.
				</p>
				<demo-treemap-map .tree=${this.#e} .aspect=${2.6} .showLeafKb=${!0} .showFolderKb=${!1} .unit=${`brotli`} .keepGroupOrder=${!0}></demo-treemap-map>
			`}}};R=xe(z),B=Te(R,0,`DemoSizeMapSummary`,Oe,B),we(R,1,B);var ke=Object.create,V=Object.defineProperty,Ae=Object.getOwnPropertyDescriptor,je=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),H=e=>{throw TypeError(e)},Me=(e,t,n)=>t in e?V(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Ne=(e,t)=>V(e,`name`,{value:t,configurable:!0}),Pe=e=>[,,,ke(e?.[je(`metadata`)]??null)],Fe=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],U=e=>e!==void 0&&typeof e!=`function`?H(`Function expected`):e,Ie=(e,t,n,r,i)=>({kind:Fe[e],name:t,metadata:r,addInitializer:e=>n._?H(`Already initialized`):i.push(U(e||null))}),Le=(e,t)=>Me(t,je(`metadata`),e[3]),Re=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ze=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Fe[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Ae(d<4?i:{get[n](){return Ve(this,a)},set[n](e){return He(this,a,e)}},n));d?p&&d<4&&Ne(a,(d>2?`set `:d>1?`get `:``)+n):Ne(i,n);for(var y=r.length-1;y>=0;y--)l=Ie(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Be(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Ve:Ue)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>He(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?U(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?H(`Object expected`):(U(o=s.get)&&(v.get=o),U(o=s.set)&&(v.set=o),U(o=s.init)&&g.unshift(o));return d||Le(e,i),v&&V(i,n,v),p?d^4?a:v:i},W=(e,t,n)=>t.has(e)||H(`Cannot `+n),Be=(e,t)=>Object(t)===t?e.has(t):H(`Cannot use the "in" operator on this value`),Ve=(e,t,n)=>(W(e,t,`read from private field`),n?n.call(e):t.get(e)),He=(e,t,n,r)=>(W(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ue=(e,t,n)=>(W(e,t,`access private method`),n),We=[e(`demo-size-map-treemap`)],G,Ge,K=class extends (Ge=t){static shadowRootOptions={mode:`open`};static styles=s`
		:host { display: block; margin-block: 0 2rem; }
		h2 {
			margin: 0 0 0.5rem; font-size: 1.25rem; font-weight: 500; letter-spacing: 0.01em;
			color: var(--std-sys-color-on-surface, #1d1b20);
		}
		p.desc {
			margin: 0 0 1rem; font-size: 0.875rem; line-height: 1.45;
			color: var(--std-sys-color-on-surface-variant, #49454f);
		}
		p.desc code {
			font-family: 'Roboto Mono', ui-monospace, monospace; font-size: 0.85em;
			background: var(--std-sys-color-surface-container-high, #ece6f0);
			padding: 0.1rem 0.35rem; border-radius: 4px;
		}
		.panels { display: grid; gap: 1.25rem; }
	`;template(){return()=>o`
				<h2>ESM size map (gzip)</h2>
				<p class="desc">
					Nested blocks mirror <code>dist/esm</code> folders down to each <code>.js</code> file. Parent boxes
					contain children; area is gzip bytes (level 9), like a bundle analyzer treemap.
				</p>
				<div class="panels">
					${l.packages.map(e=>o`
						<div class="panel">
							<demo-treemap-map
								.tree=${e}
								.aspect=${2.1}
								.showLeafKb=${!0}
								.showRoot=${!0}
							></demo-treemap-map>
						</div>
					`)}
				</div>
			`}};G=Pe(Ge),K=ze(G,0,`DemoSizeMapTreemap`,We,K),Re(G,1,K);var Ke=Object.create,q=Object.defineProperty,qe=Object.getOwnPropertyDescriptor,Je=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),J=e=>{throw TypeError(e)},Ye=(e,t,n)=>t in e?q(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Xe=(e,t)=>q(e,`name`,{value:t,configurable:!0}),Ze=e=>[,,,Ke(e?.[Je(`metadata`)]??null)],Qe=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],Y=e=>e!==void 0&&typeof e!=`function`?J(`Function expected`):e,$e=(e,t,n,r,i)=>({kind:Qe[e],name:t,metadata:r,addInitializer:e=>n._?J(`Already initialized`):i.push(Y(e||null))}),et=(e,t)=>Ye(t,Je(`metadata`),e[3]),tt=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},nt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Qe[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&qe(d<4?i:{get[n](){return it(this,a)},set[n](e){return at(this,a,e)}},n));d?p&&d<4&&Xe(a,(d>2?`set `:d>1?`get `:``)+n):Xe(i,n);for(var y=r.length-1;y>=0;y--)l=$e(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>rt(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?it:ot)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>at(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?Y(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?J(`Object expected`):(Y(o=s.get)&&(v.get=o),Y(o=s.set)&&(v.set=o),Y(o=s.init)&&g.unshift(o));return d||et(e,i),v&&q(i,n,v),p?d^4?a:v:i},X=(e,t,n)=>t.has(e)||J(`Cannot `+n),rt=(e,t)=>Object(t)===t?e.has(t):J(`Cannot use the "in" operator on this value`),it=(e,t,n)=>(X(e,t,`read from private field`),n?n.call(e):t.get(e)),at=(e,t,n,r)=>(X(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ot=(e,t,n)=>(X(e,t,`access private method`),n),st=[e(`demo-size-map-page`)],Z,Q,$=class extends (Q=t){template(){return()=>o`
				<demo-size-map-summary></demo-size-map-summary>
				<demo-size-map-treemap id="treemap"></demo-size-map-treemap>
			`}};Z=Ze(Q),$=nt(Z,0,`DemoSizeMapPage`,st,$),tt(Z,1,$);