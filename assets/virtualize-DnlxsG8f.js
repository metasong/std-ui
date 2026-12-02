import{C as e,L as t,M as n,W as r,a as i,f as a,o,q as s,s as c,w as l,z as u}from"./index-B0L1RYax.js";import{t as d}from"./virtualize-list-styles-BKLlFugX.js";import"./code-preview-WpKWF3K2.js";var f=Object.create,p=Object.defineProperty,m=Object.getOwnPropertyDescriptor,h=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),g=e=>{throw TypeError(e)},_=(e,t,n)=>t in e?p(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,v=(e,t)=>p(e,`name`,{value:t,configurable:!0}),y=e=>[,,,f(e?.[h(`metadata`)]??null)],ee=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],b=e=>e!==void 0&&typeof e!=`function`?g(`Function expected`):e,te=(e,t,n,r,i)=>({kind:ee[e],name:t,metadata:r,addInitializer:e=>n._?g(`Already initialized`):i.push(b(e||null))}),ne=(e,t)=>_(t,h(`metadata`),e[3]),re=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ie=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),h=!!(t&16),_=d>3?e.length+1:d?f?1:2:0,y=ee[d+5],re=d>3&&(e[_-1]=[]),ie=e[_]||(e[_]=[]),x=d&&(!h&&!f&&(i=i.prototype),d<5&&(d>3||!h)&&m(d<4?i:{get[n](){return oe(this,a)},set[n](e){return se(this,a,e)}},n));d?h&&d<4&&v(a,(d>2?`set `:d>1?`get `:``)+n):v(i,n);for(var S=r.length-1;S>=0;S--)l=te(d,n,c={},e[3],ie),d&&(l.static=f,l.private=h,u=l.access={has:h?e=>ae(i,e):e=>n in e},d^3&&(u.get=h?e=>(d^1?oe:ce)(e,i,d^4?a:x.get):e=>e[n]),d>2&&(u.set=h?(e,t)=>se(e,i,t,d^4?a:x.set):(e,t)=>e[n]=t)),s=(0,r[S])(d?d<4?h?a:x[y]:d>4?void 0:{get:x.get,set:x.set}:i,l),c._=1,d^4||s===void 0?b(s)&&(d>4?re.unshift(s):d?h?a=s:x[y]=s:i=s):typeof s!=`object`||!s?g(`Object expected`):(b(o=s.get)&&(x.get=o),b(o=s.set)&&(x.set=o),b(o=s.init)&&re.unshift(o));return d||ne(e,i),x&&p(i,n,x),h?d^4?a:x:i},x=(e,t,n)=>t.has(e)||g(`Cannot `+n),ae=(e,t)=>Object(t)===t?e.has(t):g(`Cannot use the "in" operator on this value`),oe=(e,t,n)=>(x(e,t,`read from private field`),n?n.call(e):t.get(e)),se=(e,t,n,r)=>(x(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ce=(e,t,n)=>(x(e,t,`access private method`),n),S=[t(`demo-virtualize-vertical`)],C,le,w=class extends (le=n){static styles=d;#e=a(Array.from({length:1e4},(e,t)=>({id:5e3+t,label:`Item ${t}`})),{key:e=>e.id});#t=c(this.#e,{itemSize:36,extraRows:4});scrollHint=a(`—`);template(){return()=>s`
				<h2 id="vertical">Vertical list (fixed <code>itemSize</code>)</h2>
				<p class="desc">
					10,000 rows; only the viewport window exists in the DOM. Jump by index or scroll — render count stays small.
				</p>
				<p class="desc">
					The list is a keyed <code>store</code> (<code>key: r =&gt; r.id</code>). Tick a few of the first rows, then reverse the
					first 8: the ticks live only in the row's DOM, and they move with their item because the key keeps each row's node.
					Without <code>key</code> the ticks would stay where they are and only the labels would change.
				</p>
				<p class="demo-v-meta">Rendered nodes: about viewport ÷ itemSize (+ extraRows), not 10,000.</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click=${()=>this.#t.scrollTo(0)}>Top</button>
					<button type="button" class="tonal" @click=${()=>this.#t.scrollTo(4999)}>Middle</button>
					<button type="button" class="tonal" @click="${()=>this.#t.scrollTo(9999,{align:`end`})}">End</button>
					<button type="button" @click=${()=>this.#r()}>Random</button>
					<button type="button" @click=${()=>this.#n(8)}>Reverse first 8</button>
					<button type="button" @click=${()=>this.#e.shift()}>Remove first</button>
				</div>
				<p class="demo-v-meta">Last jump: ${this.scrollHint}</p>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div>
						${i(this.#t,e=>s`
								<label
									class="demo-v-row ${e.id.peek()%2==0?`demo-v-row-even`:``}"
									style="height: 36px; box-sizing: border-box"
								>
									<input type="checkbox" />
									<span>${e.label}</span>
									<small>id ${e.id}</small>
								</label>
							`)}
					</div>
				</div>
			`}#n(e){this.#e.update(t=>[...t.slice(0,e).reverse(),...t.slice(e)])}#r(){let e=Math.floor(Math.random()*this.#e.length.peek());this.#t.scrollTo(e,{align:`center`}),this.scrollHint.set(`#${e}`)}};C=y(le),w=ie(C,0,`DemoVirtualizeVertical`,S,w),re(C,1,w);var ue=Object.create,T=Object.defineProperty,de=Object.getOwnPropertyDescriptor,fe=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),E=e=>{throw TypeError(e)},pe=(e,t,n)=>t in e?T(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,me=(e,t)=>T(e,`name`,{value:t,configurable:!0}),he=e=>[,,,ue(e?.[fe(`metadata`)]??null)],ge=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],D=e=>e!==void 0&&typeof e!=`function`?E(`Function expected`):e,_e=(e,t,n,r,i)=>({kind:ge[e],name:t,metadata:r,addInitializer:e=>n._?E(`Already initialized`):i.push(D(e||null))}),ve=(e,t)=>pe(t,fe(`metadata`),e[3]),ye=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},be=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=ge[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&de(d<4?i:{get[n](){return Se(this,a)},set[n](e){return Ce(this,a,e)}},n));d?p&&d<4&&me(a,(d>2?`set `:d>1?`get `:``)+n):me(i,n);for(var y=r.length-1;y>=0;y--)l=_e(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>xe(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Se:we)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Ce(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?D(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?E(`Object expected`):(D(o=s.get)&&(v.get=o),D(o=s.set)&&(v.set=o),D(o=s.init)&&g.unshift(o));return d||ve(e,i),v&&T(i,n,v),p?d^4?a:v:i},O=(e,t,n)=>t.has(e)||E(`Cannot `+n),xe=(e,t)=>Object(t)===t?e.has(t):E(`Cannot use the "in" operator on this value`),Se=(e,t,n)=>(O(e,t,`read from private field`),n?n.call(e):t.get(e)),Ce=(e,t,n,r)=>(O(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),we=(e,t,n)=>(O(e,t,`access private method`),n),Te,k,Ee,De=[`Alpha`,`Beta`,`Gamma`,`Delta`],A=e=>e%200==0?1:e%25==0?2:0,Oe=e=>A(e)===1?40:A(e)===2?32:28+e%5*6;Te=[t(`demo-virtualize-headers`)];var j=class extends (Ee=n){static styles=d;#e=a(Array.from({length:800},(e,t)=>({i:t})),{key:e=>e.i});#t=c(this.#e,{isHeader:e=>A(e.i.peek()),extraRows:3});template(){return()=>{let e=this.#t;return s`
				<h2 id="headers">Nested sticky headers (variable size)</h2>
				<p class="desc">
					<code>isHeader</code> returns a level (1 is the outermost), so the current part and the current section both
					stay rendered (<code>v.pinned</code> holds two indices). <code>position: sticky</code> pins them; the section
					header sits below the part header (<code>demo-v-header-l2</code> sets its <code>top</code>). Row sizes differ and
					no <code>itemSize</code> is set, so sizes are measured by <code>virtualize</code>.
				</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click="${()=>e.scrollTo(350,{align:`start`})}">Part Beta, section 14</button>
					<button type="button" class="tonal" @click=${()=>e.scrollTo(725)}>Part Delta, section 29</button>
				</div>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div>
						${i(e,e=>{let t=e.i.peek(),n=A(t);if(n){let e=n===1?`Part ${De[t/200]}`:`Section ${t/25}`;return s`
									<div class="demo-v-header ${n===2?`demo-v-header-l2`:``}" style="height: ${String(Oe(t))}px; box-sizing: border-box">${e} · row ${t}</div>
								`}return s`
								<div class="demo-v-row" style="height: ${String(Oe(t))}px; box-sizing: border-box">
									<span>Item ${t}</span>
								</div>
							`})}
					</div>
				</div>
			`}}};k=he(Ee),j=be(k,0,`DemoVirtualizeHeaders`,Te,j),ye(k,1,j);var ke=Object.create,M=Object.defineProperty,Ae=Object.getOwnPropertyDescriptor,je=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),N=e=>{throw TypeError(e)},Me=(e,t,n)=>t in e?M(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Ne=(e,t)=>M(e,`name`,{value:t,configurable:!0}),Pe=e=>[,,,ke(e?.[je(`metadata`)]??null)],Fe=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],P=e=>e!==void 0&&typeof e!=`function`?N(`Function expected`):e,Ie=(e,t,n,r,i)=>({kind:Fe[e],name:t,metadata:r,addInitializer:e=>n._?N(`Already initialized`):i.push(P(e||null))}),Le=(e,t)=>Me(t,je(`metadata`),e[3]),Re=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ze=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Fe[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Ae(d<4?i:{get[n](){return He(this,a)},set[n](e){return Ue(this,a,e)}},n));d?p&&d<4&&Ne(a,(d>2?`set `:d>1?`get `:``)+n):Ne(i,n);for(var y=r.length-1;y>=0;y--)l=Ie(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Ve(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?He:We)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Ue(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?P(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?N(`Object expected`):(P(o=s.get)&&(v.get=o),P(o=s.set)&&(v.set=o),P(o=s.init)&&g.unshift(o));return d||Le(e,i),v&&M(i,n,v),p?d^4?a:v:i},Be=(e,t,n)=>t.has(e)||N(`Cannot `+n),Ve=(e,t)=>Object(t)===t?e.has(t):N(`Cannot use the "in" operator on this value`),He=(e,t,n)=>(Be(e,t,`read from private field`),n?n.call(e):t.get(e)),Ue=(e,t,n,r)=>(Be(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),We=(e,t,n)=>(Be(e,t,`access private method`),n),Ge=[t(`demo-virtualize-grid`)],Ke,qe,Je=class extends (qe=n){static styles=d;#e=a(Array.from({length:4e3},(e,t)=>({id:t,hue:t*37%360})),{key:e=>e.id});#t=c(this.#e,{itemSize:72,lanes:4,extraRows:2});template(){return()=>s`
				<h2 id="grid">Grid (<code>lanes: 4</code>)</h2>
				<p class="desc">4,000 colour swatches in a 4-column grid. Each virtualized row is one grid row (4 items).</p>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div class="demo-v-grid">
						${i(this.#t,e=>s`
								<div class="demo-v-tile" style="height: 72px; background: hsl(${e.hue} 55% 42%); color: white">
									#${e.id} · ${e.hue}°
								</div>
							`)}
					</div>
				</div>
			`}};Ke=Pe(qe),Je=ze(Ke,0,`DemoVirtualizeGrid`,Ge,Je),Re(Ke,1,Je);var Ye=Object.create,Xe=Object.defineProperty,Ze=Object.getOwnPropertyDescriptor,Qe=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),F=e=>{throw TypeError(e)},$e=(e,t,n)=>t in e?Xe(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,et=(e,t)=>Xe(e,`name`,{value:t,configurable:!0}),tt=e=>[,,,Ye(e?.[Qe(`metadata`)]??null)],nt=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],I=e=>e!==void 0&&typeof e!=`function`?F(`Function expected`):e,rt=(e,t,n,r,i)=>({kind:nt[e],name:t,metadata:r,addInitializer:e=>n._?F(`Already initialized`):i.push(I(e||null))}),it=(e,t)=>$e(t,Qe(`metadata`),e[3]),at=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},ot=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=nt[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Ze(d<4?i:{get[n](){return ct(this,a)},set[n](e){return lt(this,a,e)}},n));d?p&&d<4&&et(a,(d>2?`set `:d>1?`get `:``)+n):et(i,n);for(var y=r.length-1;y>=0;y--)l=rt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>st(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?ct:ut)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>lt(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?I(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?F(`Object expected`):(I(o=s.get)&&(v.get=o),I(o=s.set)&&(v.set=o),I(o=s.init)&&g.unshift(o));return d||it(e,i),v&&Xe(i,n,v),p?d^4?a:v:i},L=(e,t,n)=>t.has(e)||F(`Cannot `+n),st=(e,t)=>Object(t)===t?e.has(t):F(`Cannot use the "in" operator on this value`),ct=(e,t,n)=>(L(e,t,`read from private field`),n?n.call(e):t.get(e)),lt=(e,t,n,r)=>(L(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ut=(e,t,n)=>(L(e,t,`access private method`),n),dt,R,ft,pt=[`Aurora`,`Basalt`,`Cobalt`,`Dune`,`Ember`,`Fjord`,`Glacier`,`Harbor`];dt=[t(`demo-virtualize-horizontal`)];var z=class extends (ft=n){static styles=d;#e=a(Array.from({length:2e3},(e,t)=>({id:7e3+t,title:`${pt[t%pt.length]} ${t}`,hue:t*37%360,starred:!1})),{key:e=>e.id});#t=c(this.#e,{direction:`horizontal`,itemSize:148,extraRows:3});#n=0;template(){return()=>s`
				<h2 id="horizontal">Horizontal list</h2>
				<p class="desc">
					<code>direction: 'horizontal'</code> — window follows <code>scrollLeft</code>. Fixed card width via <code>itemSize</code>.
					Scroll a little, then add cards at the start: they are inserted before the view and the cards you are looking at stay put.
				</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click=${()=>this.#t.scrollTo(0)}>Start</button>
					<button type="button" class="tonal" @click="${()=>this.#t.scrollTo(1e3,{align:`center`})}">Card 1000</button>
					<button type="button" class="tonal" @click="${()=>this.#t.scrollTo(1999,{align:`end`})}">End</button>
					<button type="button" @click=${()=>this.#r(3)}>Add 3 at the start</button>
				</div>
				<div class="demo-v-scroller demo-v-scroller-x" style="overflow-x: auto; overflow-y: hidden; padding: 8px">
					<div class="demo-v-h-track">
						${i(this.#t,e=>s`
								<div class="demo-v-card" style="width: 148px; background: hsl(${e.hue.peek()} 55% 82%); color: #222; flex-direction: column; gap: 4px">
									<span>${e.title}</span>
									<button type="button" class="tonal" @click=${()=>e.starred.set(!e.starred.peek())}>${r(()=>e.starred.get()?`★ Starred`:`☆ Star`)}</button>
								</div>
							`)}
					</div>
				</div>
			`}#r(e){let t=Array.from({length:e},()=>{let e=++this.#n;return{id:-e,title:`New ${e}`,hue:e*53%360,starred:!1}});this.#e.unshift(...t)}};R=tt(ft),z=ot(R,0,`DemoVirtualizeHorizontal`,dt,z),at(R,1,z);var mt=Object.create,B=Object.defineProperty,ht=Object.getOwnPropertyDescriptor,gt=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),V=e=>{throw TypeError(e)},_t=(e,t,n)=>t in e?B(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,vt=(e,t)=>B(e,`name`,{value:t,configurable:!0}),yt=e=>[,,,mt(e?.[gt(`metadata`)]??null)],bt=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],H=e=>e!==void 0&&typeof e!=`function`?V(`Function expected`):e,xt=(e,t,n,r,i)=>({kind:bt[e],name:t,metadata:r,addInitializer:e=>n._?V(`Already initialized`):i.push(H(e||null))}),St=(e,t)=>_t(t,gt(`metadata`),e[3]),Ct=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},wt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=bt[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&ht(d<4?i:{get[n](){return Et(this,a)},set[n](e){return Dt(this,a,e)}},n));d?p&&d<4&&vt(a,(d>2?`set `:d>1?`get `:``)+n):vt(i,n);for(var y=r.length-1;y>=0;y--)l=xt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Tt(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Et:Ot)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Dt(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?H(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?V(`Object expected`):(H(o=s.get)&&(v.get=o),H(o=s.set)&&(v.set=o),H(o=s.init)&&g.unshift(o));return d||St(e,i),v&&B(i,n,v),p?d^4?a:v:i},U=(e,t,n)=>t.has(e)||V(`Cannot `+n),Tt=(e,t)=>Object(t)===t?e.has(t):V(`Cannot use the "in" operator on this value`),Et=(e,t,n)=>(U(e,t,`read from private field`),n?n.call(e):t.get(e)),Dt=(e,t,n,r)=>(U(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ot=(e,t,n)=>(U(e,t,`access private method`),n),kt=[t(`demo-virtualize-table`)],W,At,G=class extends (At=n){static styles=[d,u`
			table {
				width: 100%;
				border-collapse: collapse;
				font-size: 0.875rem;
			}
			/* Plain CSS: this header is outside the list, so the virtualizer's isHeader pinning is not involved. */
			thead th {
				position: sticky;
				top: 0;
				z-index: 1;
				text-align: left;
				padding: 0 12px;
				height: 36px;
				background: var(--std-sys-color-surface-container);
			}
			tbody td {
				padding: 6px 12px;
				border-bottom: 1px solid var(--std-sys-color-outline-variant);
			}
			tbody td.notes {
				white-space: pre-line;
				color: var(--std-sys-color-on-surface-variant);
			}
		`];#e=a(Array.from({length:2e4},(e,t)=>({id:t,name:`user ${t}`,score:t*37%101,notes:Array.from({length:1+t%4},(e,n)=>`note ${t}.${n+1}`).join(`
`)})),{key:e=>e.id});#t=c(this.#e,{extraRows:6});template(){return()=>s`
			<h2 id="table">Table with <code>virtualize</code></h2>
			<p class="desc">
				20,000 rows of 1 to 4 lines in a <code>&lt;tbody&gt;</code>. <code>virtualize</code> adds the spacer rows
				and measures the rows. The sticky header is plain CSS (<code>position: sticky</code> on the <code>&lt;th&gt;</code>
				cells, outside the <code>&lt;tbody&gt;</code>), not the virtualizer's <code>isHeader</code> pinning, which is
				for header rows inside the list (see Headers).
			</p>
			<div class="demo-v-scroller demo-v-scroller-y">
				<table>
					<thead><tr><th>#</th><th>Name</th><th>Score</th><th>Notes</th></tr></thead>
					<tbody>
						${i(this.#t,e=>s`<tr><td>${e.id}</td><td>${e.name}</td><td>${e.score}</td><td class="notes">${e.notes}</td></tr>`)}
					</tbody>
				</table>
			</div>
		`}};W=yt(At),G=wt(W,0,`DemoVirtualizeTable`,kt,G),Ct(W,1,G);var jt=Object.create,K=Object.defineProperty,Mt=Object.getOwnPropertyDescriptor,Nt=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),q=e=>{throw TypeError(e)},Pt=(e,t,n)=>t in e?K(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Ft=(e,t)=>K(e,`name`,{value:t,configurable:!0}),It=e=>[,,,jt(e?.[Nt(`metadata`)]??null)],Lt=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],J=e=>e!==void 0&&typeof e!=`function`?q(`Function expected`):e,Rt=(e,t,n,r,i)=>({kind:Lt[e],name:t,metadata:r,addInitializer:e=>n._?q(`Already initialized`):i.push(J(e||null))}),zt=(e,t)=>Pt(t,Nt(`metadata`),e[3]),Bt=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Vt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Lt[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Mt(d<4?i:{get[n](){return Wt(this,a)},set[n](e){return Gt(this,a,e)}},n));d?p&&d<4&&Ft(a,(d>2?`set `:d>1?`get `:``)+n):Ft(i,n);for(var y=r.length-1;y>=0;y--)l=Rt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Ut(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Wt:Kt)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Gt(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?J(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?q(`Object expected`):(J(o=s.get)&&(v.get=o),J(o=s.set)&&(v.set=o),J(o=s.init)&&g.unshift(o));return d||zt(e,i),v&&K(i,n,v),p?d^4?a:v:i},Ht=(e,t,n)=>t.has(e)||q(`Cannot `+n),Ut=(e,t)=>Object(t)===t?e.has(t):q(`Cannot use the "in" operator on this value`),Wt=(e,t,n)=>(Ht(e,t,`read from private field`),n?n.call(e):t.get(e)),Gt=(e,t,n,r)=>(Ht(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Kt=(e,t,n)=>(Ht(e,t,`access private method`),n),qt,Jt,Yt,Xt=e=>32+e%4*16;qt=[t(`demo-virtualize-headless-list`)];var Zt=class extends (Yt=n){static styles=d;#e=a(Array.from({length:1e4},(e,t)=>({id:t,text:`row ${t}`})),{key:e=>e.id});#t=c(this.#e,{extraRows:4});#n=r(()=>{let{start:e,end:t}=this.#t.range.get();return t-e});template(){return()=>{let t=this.#t;return s`
				<h2 id="headless-list">Headless virtualizer + <code>map</code> (variable height)</h2>
				<p class="desc">
					10,000 rows of 32 to 80px. <code>virtualizer</code> only computes the range and the padding; the spacers
					and rows below are ordinary template. Each row carries <code>measure</code>, which reports its height.
				</p>
				<p class="demo-v-meta">Rendered rows: ${this.#n}</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click=${()=>t.scrollTo(0)}>Top</button>
					<button type="button" class="tonal" @click=${()=>t.scrollTo(5e3,{align:`center`})}>Row 5000</button>
					<button type="button" class="tonal" @click=${()=>t.scrollTo(9999,{align:`end`})}>End</button>
					<button type="button" @click=${()=>this.#e[5e3]?.text.set(`edited ${Date.now()%1e3}`)}>Edit row 5000</button>
				</div>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div ${e(t.list)}>
						<div aria-hidden="true" style=${r(()=>`height: ${t.padTop.get()}px`)}></div>
						${l(t.slice,e=>s`
								<div
									class="demo-v-row ${e.id.peek()%2==0?`demo-v-row-even`:``}"
									style="height: ${Xt(e.id.peek())}px; box-sizing: border-box"
									${o(t,()=>t.indexOf(e))}
								>
									<span>#${e.id}</span><span>${e.text}</span>
								</div>
							`)}
						<div aria-hidden="true" style=${r(()=>`height: ${t.padBottom.get()}px`)}></div>
					</div>
				</div>
			`}}};Jt=It(Yt),Zt=Vt(Jt,0,`DemoVirtualizeHeadlessList`,qt,Zt),Bt(Jt,1,Zt);var Qt=Object.create,$t=Object.defineProperty,en=Object.getOwnPropertyDescriptor,tn=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),Y=e=>{throw TypeError(e)},nn=(e,t,n)=>t in e?$t(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,rn=(e,t)=>$t(e,`name`,{value:t,configurable:!0}),an=e=>[,,,Qt(e?.[tn(`metadata`)]??null)],on=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],X=e=>e!==void 0&&typeof e!=`function`?Y(`Function expected`):e,sn=(e,t,n,r,i)=>({kind:on[e],name:t,metadata:r,addInitializer:e=>n._?Y(`Already initialized`):i.push(X(e||null))}),cn=(e,t)=>nn(t,tn(`metadata`),e[3]),ln=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},un=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=on[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&en(d<4?i:{get[n](){return fn(this,a)},set[n](e){return pn(this,a,e)}},n));d?p&&d<4&&rn(a,(d>2?`set `:d>1?`get `:``)+n):rn(i,n);for(var y=r.length-1;y>=0;y--)l=sn(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>dn(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?fn:mn)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>pn(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?X(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?Y(`Object expected`):(X(o=s.get)&&(v.get=o),X(o=s.set)&&(v.set=o),X(o=s.init)&&g.unshift(o));return d||cn(e,i),v&&$t(i,n,v),p?d^4?a:v:i},Z=(e,t,n)=>t.has(e)||Y(`Cannot `+n),dn=(e,t)=>Object(t)===t?e.has(t):Y(`Cannot use the "in" operator on this value`),fn=(e,t,n)=>(Z(e,t,`read from private field`),n?n.call(e):t.get(e)),pn=(e,t,n,r)=>(Z(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),mn=(e,t,n)=>(Z(e,t,`access private method`),n),hn=[t(`demo-virtualize-headless-table`)],gn,_n,vn=class extends (_n=n){static styles=[d,u`
			table {
				width: 100%;
				border-collapse: collapse;
				font-size: 0.875rem;
			}
			thead th {
				position: sticky;
				top: 0;
				z-index: 1;
				text-align: left;
				padding: 0 12px;
				height: 36px;
				background: var(--std-sys-color-surface-container);
			}
			tbody td {
				padding: 6px 12px;
				border-bottom: 1px solid var(--std-sys-color-outline-variant);
			}
			tbody td.notes {
				white-space: pre-line;
				color: var(--std-sys-color-on-surface-variant);
			}
			tbody td.pad {
				padding: 0;
				border: 0;
			}
		`];#e=a(Array.from({length:2e4},(e,t)=>({id:t,name:`user ${t}`,score:t*37%101,notes:Array.from({length:1+t%4},(e,n)=>`note ${t}.${n+1}`).join(`
`)})),{key:e=>e.id});#t=c(this.#e,{extraRows:6});template(){return()=>{let t=this.#t;return s`
				<h2 id="headless-table">Headless virtualizer on a <code>&lt;table&gt;</code></h2>
				<p class="desc">
					20,000 rows of 1 to 4 lines. The padding is two <code>&lt;tr&gt;</code> rows sized from <code>padTop</code>
					and <code>padBottom</code>; each row reports its height with <code>measure</code>; the header is sticky.
				</p>
				<div class="demo-v-scroller demo-v-scroller-y">
					<table>
						<thead><tr><th>#</th><th>Name</th><th>Score</th><th>Notes</th></tr></thead>
						<tbody ${e(t.list)}>
							<tr aria-hidden="true"><td class="pad" colspan="4" style=${r(()=>`height: ${t.padTop.get()}px`)}></td></tr>
							${l(t.slice,e=>s`<tr class="row" ${o(t,()=>t.indexOf(e))}><td>${e.id}</td><td>${e.name}</td><td>${e.score}</td><td class="notes">${e.notes}</td></tr>`)}
							<tr aria-hidden="true"><td class="pad" colspan="4" style=${r(()=>`height: ${t.padBottom.get()}px`)}></td></tr>
						</tbody>
					</table>
				</div>
			`}}};gn=an(_n),vn=un(gn,0,`DemoVirtualizeHeadlessTable`,hn,vn),ln(gn,1,vn);var yn=`// Fixed-height vertical list (~10k rows) + scrollTo, and a keyed store: rows keep their DOM when the list is reordered.\r
import { tag, t, UIElement } from '@std-ui/core';
import { store, virtualize, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';\r
\r
@tag('demo-virtualize-vertical')\r
export class DemoVirtualizeVertical extends UIElement {\r
	static override styles = virtualizeListStyles;\r
\r
	// \`id\` is the identity of a row and differs from its position, so after a reorder a keyed store moves each row's node\r
	// with its id; without \`key\`, \`set()\` / \`update()\` would keep the nodes at their positions and rewrite their values.\r
	readonly #rows = store(\r
		Array.from({ length: 10_000 }, (_, i) => ({ id: 5000 + i, label: \`Item \${i}\` })),\r
		{ key: (r: { id: number }) => r.id },\r
	);\r
	readonly #v = virtualizer(this.#rows, { itemSize: 36, extraRows: 4 });\r
\r
	private readonly scrollHint = store('—');\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2 id="vertical">Vertical list (fixed <code>itemSize</code>)</h2>\r
				<p class="desc">\r
					10,000 rows; only the viewport window exists in the DOM. Jump by index or scroll — render count stays small.\r
				</p>\r
				<p class="desc">\r
					The list is a keyed <code>store</code> (<code>key: r =&gt; r.id</code>). Tick a few of the first rows, then reverse the\r
					first 8: the ticks live only in the row's DOM, and they move with their item because the key keeps each row's node.\r
					Without <code>key</code> the ticks would stay where they are and only the labels would change.\r
				</p>\r
				<p class="demo-v-meta">Rendered nodes: about viewport ÷ itemSize (+ extraRows), not 10,000.</p>\r
				<div class="demo-actions">\r
					<button type="button" class="tonal" @click=\${() => this.#v.scrollTo(0)}>Top</button>\r
					<button type="button" class="tonal" @click=\${() => this.#v.scrollTo(4999)}>Middle</button>\r
					<button type="button" class="tonal" @click="\${() => this.#v.scrollTo(9999, { align: 'end' })}">End</button>\r
					<button type="button" @click=\${() => this.#jumpRandom()}>Random</button>\r
					<button type="button" @click=\${() => this.#reverseFirst(8)}>Reverse first 8</button>\r
					<button type="button" @click=\${() => this.#rows.shift()}>Remove first</button>\r
				</div>\r
				<p class="demo-v-meta">Last jump: \${this.scrollHint}</p>\r
				<div class="demo-v-scroller demo-v-scroller-y">\r
					<div>\r
						\${virtualize(\r
							this.#v,\r
							(r) => t\`\r
								<label\r
									class="demo-v-row \${r.id.peek() % 2 === 0 ? 'demo-v-row-even' : ''}"\r
									style="height: 36px; box-sizing: border-box"\r
								>\r
									<input type="checkbox" />\r
									<span>\${r.label}</span>\r
									<small>id \${r.id}</small>\r
								</label>\r
							\`,\r
						)}\r
					</div>\r
				</div>\r
			\`;\r
		};\r
	}\r
\r
	#reverseFirst(count: number): void {\r
		this.#rows.update((prev) => [...prev.slice(0, count).reverse(), ...prev.slice(count)]);\r
	}\r
\r
	#jumpRandom(): void {\r
		const i = Math.floor(Math.random() * this.#rows.length.peek());\r
		this.#v.scrollTo(i, { align: 'center' });\r
		this.scrollHint.set(\`#\${i}\`);\r
	}\r
}\r
`,bn=`// Variable row heights + nested sticky section headers (\`isHeader\` returning a level).\r
import { tag, t, UIElement } from '@std-ui/core';\r
import { measure, store, virtualize, virtualizer } from '@std-ui/ext';\r
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';\r
\r
const PARTS = ['Alpha', 'Beta', 'Gamma', 'Delta'];\r
\r
// Level 1 every 200 rows, level 2 every 25; 0 is a plain row.\r
const levelAt = (i: number) => (i % 200 === 0 ? 1 : i % 25 === 0 ? 2 : 0);\r
// Stacked sticky headers need fixed sizes: the level 2 header sticks below the level 1 one (\`top\` in virtualize.css).\r
const rowSize = (i: number) => (levelAt(i) === 1 ? 40 : levelAt(i) === 2 ? 32 : 28 + (i % 5) * 6);\r
\r
@tag('demo-virtualize-headers')\r
export class DemoVirtualizeHeaders extends UIElement {\r
	static override styles = virtualizeListStyles;\r
\r
	readonly #entries = store(\r
		Array.from({ length: 800 }, (_, i) => ({ i })),\r
		{ key: (e: { i: number }) => e.i },\r
	);\r
	// The row objects are signal trees, so read their fields with peek() when deciding what a row is.\r
	readonly #v = virtualizer(this.#entries, { isHeader: (e) => levelAt(e.i.peek()), extraRows: 3 });\r
\r
	protected override template() {\r
		return () => {\r
			const v = this.#v;\r
			return t\`\r
				<h2 id="headers">Nested sticky headers (variable size)</h2>\r
				<p class="desc">\r
					<code>isHeader</code> returns a level (1 is the outermost), so the current part and the current section both\r
					stay rendered (<code>v.pinned</code> holds two indices). <code>position: sticky</code> pins them; the section\r
					header sits below the part header (<code>demo-v-header-l2</code> sets its <code>top</code>). Row sizes differ and\r
					no <code>itemSize</code> is set, so sizes are measured by <code>virtualize</code>.\r
				</p>\r
				<div class="demo-actions">\r
					<button type="button" class="tonal" @click="\${() => v.scrollTo(350, { align: 'start' })}">Part Beta, section 14</button>\r
					<button type="button" class="tonal" @click=\${() => v.scrollTo(725)}>Part Delta, section 29</button>\r
				</div>\r
				<div class="demo-v-scroller demo-v-scroller-y">\r
					<div>\r
						\${virtualize(v, (e) => {\r
							const i = e.i.peek();\r
							const level = levelAt(i);\r
							if (level) {\r
								const title = level === 1 ? \`Part \${PARTS[i / 200]}\` : \`Section \${i / 25}\`;\r
								return t\`\r
									<div class="demo-v-header \${level === 2 ? 'demo-v-header-l2' : ''}" style="height: \${String(rowSize(i))}px; box-sizing: border-box">\${title} · row \${i}</div>\r
								\`;\r
							}\r
							return t\`\r
								<div class="demo-v-row" style="height: \${String(rowSize(i))}px; box-sizing: border-box">\r
									<span>Item \${i}</span>\r
								</div>\r
							\`;\r
						})}\r
					</div>\r
				</div>\r
			\`;\r
		};\r
	}\r
}\r
`,xn=`// Multi-lane grid (4 columns).\r
import { tag, t, UIElement } from '@std-ui/core';\r
import { store, virtualize, virtualizer } from '@std-ui/ext';\r
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';\r
\r
@tag('demo-virtualize-grid')\r
export class DemoVirtualizeGrid extends UIElement {\r
	static override styles = virtualizeListStyles;\r
\r
	// A colour swatch per cell: the hue walks the wheel in steps of 37°, so neighbours differ and every tile is checkable.\r
	readonly #cells = store(\r
		Array.from({ length: 4_000 }, (_, id) => ({ id, hue: (id * 37) % 360 })),\r
		{ key: (c: { id: number }) => c.id },\r
	);\r
	readonly #v = virtualizer(this.#cells, { itemSize: 72, lanes: 4, extraRows: 2 });\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2 id="grid">Grid (<code>lanes: 4</code>)</h2>\r
				<p class="desc">4,000 colour swatches in a 4-column grid. Each virtualized row is one grid row (4 items).</p>\r
				<div class="demo-v-scroller demo-v-scroller-y">\r
					<div class="demo-v-grid">\r
						\${virtualize(\r
							this.#v,\r
							(c) => t\`\r
								<div class="demo-v-tile" style="height: 72px; background: hsl(\${c.hue} 55% 42%); color: white">\r
									#\${c.id} · \${c.hue}°\r
								</div>\r
							\`,\r
						)}\r
					</div>\r
				</div>\r
			\`;\r
		};\r
	}\r
}\r
`,Sn=`// Horizontal scroll: a carousel of 2,000 cards. Starring a card edits one row; adding at the start keeps the view in place.\r
import { computed, tag, t, UIElement } from '@std-ui/core';\r
import { store, virtualize, virtualizer } from '@std-ui/ext';\r
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';\r
\r
const TOPICS = ['Aurora', 'Basalt', 'Cobalt', 'Dune', 'Ember', 'Fjord', 'Glacier', 'Harbor'];\r
\r
interface Card {\r
	id: number;\r
	title: string;\r
	hue: number;\r
	starred: boolean;\r
}\r
\r
@tag('demo-virtualize-horizontal')\r
export class DemoVirtualizeHorizontal extends UIElement {\r
	static override styles = virtualizeListStyles;\r
\r
	// \`id\` identifies a card, not its place: cards added at the start shift every position but keep their ids.\r
	readonly #cards = store<Card[]>(\r
		Array.from({ length: 2_000 }, (_, i) => ({ id: 7000 + i, title: \`\${TOPICS[i % TOPICS.length]} \${i}\`, hue: (i * 37) % 360, starred: false })),\r
		{ key: (c: Card) => c.id },\r
	);\r
	readonly #v = virtualizer(this.#cards, { direction: 'horizontal', itemSize: 148, extraRows: 3 });\r
	#added = 0;\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<h2 id="horizontal">Horizontal list</h2>\r
				<p class="desc">\r
					<code>direction: 'horizontal'</code> — window follows <code>scrollLeft</code>. Fixed card width via <code>itemSize</code>.\r
					Scroll a little, then add cards at the start: they are inserted before the view and the cards you are looking at stay put.\r
				</p>\r
				<div class="demo-actions">\r
					<button type="button" class="tonal" @click=\${() => this.#v.scrollTo(0)}>Start</button>\r
					<button type="button" class="tonal" @click="\${() => this.#v.scrollTo(1000, { align: 'center' })}">Card 1000</button>\r
					<button type="button" class="tonal" @click="\${() => this.#v.scrollTo(1999, { align: 'end' })}">End</button>\r
					<button type="button" @click=\${() => this.#addAtStart(3)}>Add 3 at the start</button>\r
				</div>\r
				<div class="demo-v-scroller demo-v-scroller-x" style="overflow-x: auto; overflow-y: hidden; padding: 8px">\r
					<div class="demo-v-h-track">\r
						\${virtualize(\r
							this.#v,\r
							(c) => t\`\r
								<div class="demo-v-card" style="width: 148px; background: hsl(\${c.hue.peek()} 55% 82%); color: #222; flex-direction: column; gap: 4px">\r
									<span>\${c.title}</span>\r
									<button type="button" class="tonal" @click=\${() => c.starred.set(!c.starred.peek())}>\${computed(() => (c.starred.get() ? '★ Starred' : '☆ Star'))}</button>\r
								</div>\r
							\`,\r
						)}\r
					</div>\r
				</div>\r
			\`;\r
		};\r
	}\r
\r
	#addAtStart(count: number): void {\r
		const cards = Array.from({ length: count }, () => {\r
			const n = ++this.#added;\r
			return { id: -n, title: \`New \${n}\`, hue: (n * 53) % 360, starred: false };\r
		});\r
		this.#cards.unshift(...cards);\r
	}\r
}\r
`,Cn=`// \`virtualize\` inside a real <table>: put it in the <tbody> and it renders <tr><td colspan> spacers itself, with the
// column count read from the header row. No itemSize, so the wrapped notes are measured.
import { css, t, tag, UIElement } from '@std-ui/core';
import { store, virtualize, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

@tag('demo-virtualize-table')
export class DemoVirtualizeTable extends UIElement {
	static override styles = [
		virtualizeListStyles,
		css\`
			table {
				width: 100%;
				border-collapse: collapse;
				font-size: 0.875rem;
			}
			/* Plain CSS: this header is outside the list, so the virtualizer's isHeader pinning is not involved. */
			thead th {
				position: sticky;
				top: 0;
				z-index: 1;
				text-align: left;
				padding: 0 12px;
				height: 36px;
				background: var(--std-sys-color-surface-container);
			}
			tbody td {
				padding: 6px 12px;
				border-bottom: 1px solid var(--std-sys-color-outline-variant);
			}
			tbody td.notes {
				white-space: pre-line;
				color: var(--std-sys-color-on-surface-variant);
			}
		\`,
	];

	readonly #rows = store(
		Array.from({ length: 20_000 }, (_, id) => ({
			id,
			name: \`user \${id}\`,
			score: (id * 37) % 101,
			notes: Array.from({ length: 1 + (id % 4) }, (_, n) => \`note \${id}.\${n + 1}\`).join('\\n'),
		})),
		{ key: (r: { id: number }) => r.id },
	);
	readonly #v = virtualizer(this.#rows, { extraRows: 6 });

	protected override template() {
		return () => t\`
			<h2 id="table">Table with <code>virtualize</code></h2>
			<p class="desc">
				20,000 rows of 1 to 4 lines in a <code>&lt;tbody&gt;</code>. <code>virtualize</code> adds the spacer rows
				and measures the rows. The sticky header is plain CSS (<code>position: sticky</code> on the <code>&lt;th&gt;</code>
				cells, outside the <code>&lt;tbody&gt;</code>), not the virtualizer's <code>isHeader</code> pinning, which is
				for header rows inside the list (see Headers).
			</p>
			<div class="demo-v-scroller demo-v-scroller-y">
				<table>
					<thead><tr><th>#</th><th>Name</th><th>Score</th><th>Notes</th></tr></thead>
					<tbody>
						\${virtualize(this.#v, (r) => t\`<tr><td>\${r.id}</td><td>\${r.name}</td><td>\${r.score}</td><td class="notes">\${r.notes}</td></tr>\`)}
					</tbody>
				</table>
			</div>
		\`;
	}
}
`,wn=`// Headless virtualizer + map: variable-height rows, your own spacers, rows that update on their own.
import { computed, map, ref, t, tag, UIElement } from '@std-ui/core';
import { measure, store, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

const heightOf = (id: number) => 32 + (id % 4) * 16;

@tag('demo-virtualize-headless-list')
export class DemoVirtualizeHeadlessList extends UIElement {
	static override styles = virtualizeListStyles;

	// A keyed store array: each row is an object with its own signals, and \`map\` keeps a row's DOM while it stays in range.
	readonly #rows = store(
		Array.from({ length: 10_000 }, (_, id) => ({ id, text: \`row \${id}\` })),
		{ key: (r: { id: number }) => r.id },
	);
	// No dispose: \`ref(v.list)\` detaches on teardown and the count effect only watches this element's own store.\r
	readonly #v = virtualizer(this.#rows, { extraRows: 4 });
	readonly #rendered = computed(() => {
		const { start, end } = this.#v.range.get();
		return end - start;
	});

	protected override template() {
		return () => {
			const v = this.#v;
			return t\`
				<h2 id="headless-list">Headless virtualizer + <code>map</code> (variable height)</h2>
				<p class="desc">
					10,000 rows of 32 to 80px. <code>virtualizer</code> only computes the range and the padding; the spacers
					and rows below are ordinary template. Each row carries <code>measure</code>, which reports its height.
				</p>
				<p class="demo-v-meta">Rendered rows: \${this.#rendered}</p>
				<div class="demo-actions">
					<button type="button" class="tonal" @click=\${() => v.scrollTo(0)}>Top</button>
					<button type="button" class="tonal" @click=\${() => v.scrollTo(5000, { align: 'center' })}>Row 5000</button>
					<button type="button" class="tonal" @click=\${() => v.scrollTo(9999, { align: 'end' })}>End</button>
					<button type="button" @click=\${() => this.#rows[5000]?.text.set(\`edited \${Date.now() % 1000}\`)}>Edit row 5000</button>
				</div>
				<div class="demo-v-scroller demo-v-scroller-y">
					<div \${ref(v.list)}>
						<div aria-hidden="true" style=\${computed(() => \`height: \${v.padTop.get()}px\`)}></div>
						\${map(
							v.slice,
							(r) => t\`
								<div
									class="demo-v-row \${r.id.peek() % 2 === 0 ? 'demo-v-row-even' : ''}"
									style="height: \${heightOf(r.id.peek())}px; box-sizing: border-box"
									\${measure(v, () => v.indexOf(r))}
								>
									<span>#\${r.id}</span><span>\${r.text}</span>
								</div>
							\`,
						)}
						<div aria-hidden="true" style=\${computed(() => \`height: \${v.padBottom.get()}px\`)}></div>
					</div>
				</div>
			\`;
		};
	}
}
`,Tn=`// Headless virtualizer on a real <table>: the padding is two <tr> rows driven by the same numbers, and each <tr> reports
// its height with \`measure\` because wrapped notes make the rows differ.
import { computed, css, map, ref, t, tag, UIElement } from '@std-ui/core';
import { measure, store, virtualizer } from '@std-ui/ext';
import { virtualizeListStyles } from '../../../shared/virtualize-list-styles.js';

@tag('demo-virtualize-headless-table')
export class DemoVirtualizeHeadlessTable extends UIElement {
	static override styles = [
		virtualizeListStyles,
		css\`
			table {
				width: 100%;
				border-collapse: collapse;
				font-size: 0.875rem;
			}
			thead th {
				position: sticky;
				top: 0;
				z-index: 1;
				text-align: left;
				padding: 0 12px;
				height: 36px;
				background: var(--std-sys-color-surface-container);
			}
			tbody td {
				padding: 6px 12px;
				border-bottom: 1px solid var(--std-sys-color-outline-variant);
			}
			tbody td.notes {
				white-space: pre-line;
				color: var(--std-sys-color-on-surface-variant);
			}
			tbody td.pad {
				padding: 0;
				border: 0;
			}
		\`,
	];

	readonly #rows = store(
		Array.from({ length: 20_000 }, (_, id) => ({
			id,
			name: \`user \${id}\`,
			score: (id * 37) % 101,
			notes: Array.from({ length: 1 + (id % 4) }, (_, n) => \`note \${id}.\${n + 1}\`).join('\\n'),
		})),
		{ key: (r: { id: number }) => r.id },
	);
	readonly #v = virtualizer(this.#rows, { extraRows: 6 });

	protected override template() {
		return () => {
			const v = this.#v;
			return t\`
				<h2 id="headless-table">Headless virtualizer on a <code>&lt;table&gt;</code></h2>
				<p class="desc">
					20,000 rows of 1 to 4 lines. The padding is two <code>&lt;tr&gt;</code> rows sized from <code>padTop</code>
					and <code>padBottom</code>; each row reports its height with <code>measure</code>; the header is sticky.
				</p>
				<div class="demo-v-scroller demo-v-scroller-y">
					<table>
						<thead><tr><th>#</th><th>Name</th><th>Score</th><th>Notes</th></tr></thead>
						<tbody \${ref(v.list)}>
							<tr aria-hidden="true"><td class="pad" colspan="4" style=\${computed(() => \`height: \${v.padTop.get()}px\`)}></td></tr>
							\${map(
								v.slice,
								(r) => t\`<tr class="row" \${measure(v, () => v.indexOf(r))}><td>\${r.id}</td><td>\${r.name}</td><td>\${r.score}</td><td class="notes">\${r.notes}</td></tr>\`,
							)}
							<tr aria-hidden="true"><td class="pad" colspan="4" style=\${computed(() => \`height: \${v.padBottom.get()}px\`)}></td></tr>
						</tbody>
					</table>
				</div>
			\`;
		};
	}
}
`,En=Object.create,Dn=Object.defineProperty,On=Object.getOwnPropertyDescriptor,kn=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),Q=e=>{throw TypeError(e)},An=(e,t,n)=>t in e?Dn(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,jn=(e,t)=>Dn(e,`name`,{value:t,configurable:!0}),Mn=e=>[,,,En(e?.[kn(`metadata`)]??null)],Nn=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],$=e=>e!==void 0&&typeof e!=`function`?Q(`Function expected`):e,Pn=(e,t,n,r,i)=>({kind:Nn[e],name:t,metadata:r,addInitializer:e=>n._?Q(`Already initialized`):i.push($(e||null))}),Fn=(e,t)=>An(t,kn(`metadata`),e[3]),In=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Ln=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Nn[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&On(d<4?i:{get[n](){return Bn(this,a)},set[n](e){return Vn(this,a,e)}},n));d?p&&d<4&&jn(a,(d>2?`set `:d>1?`get `:``)+n):jn(i,n);for(var y=r.length-1;y>=0;y--)l=Pn(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>zn(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Bn:Hn)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Vn(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?$(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?Q(`Object expected`):($(o=s.get)&&(v.get=o),$(o=s.set)&&(v.set=o),$(o=s.init)&&g.unshift(o));return d||Fn(e,i),v&&Dn(i,n,v),p?d^4?a:v:i},Rn=(e,t,n)=>t.has(e)||Q(`Cannot `+n),zn=(e,t)=>Object(t)===t?e.has(t):Q(`Cannot use the "in" operator on this value`),Bn=(e,t,n)=>(Rn(e,t,`read from private field`),n?n.call(e):t.get(e)),Vn=(e,t,n,r)=>(Rn(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Hn=(e,t,n)=>(Rn(e,t,`access private method`),n),Un,Wn,Gn,Kn={"vertical-section.ts":yn},qn={"headers-section.ts":bn},Jn={"grid-section.ts":xn},Yn={"horizontal-section.ts":Sn},Xn={"table-section.ts":Cn},Zn={"headless-list-section.ts":wn},Qn={"headless-table-section.ts":Tn};Un=[t(`demo-virtualize-page`)];var $n=class extends (Gn=n){template(){return()=>s`
				<code-preview .files=${Kn}><demo-virtualize-vertical></demo-virtualize-vertical></code-preview>
				<code-preview .files=${qn}><demo-virtualize-headers></demo-virtualize-headers></code-preview>
				<code-preview .files=${Jn}><demo-virtualize-grid></demo-virtualize-grid></code-preview>
				<code-preview .files=${Yn}><demo-virtualize-horizontal></demo-virtualize-horizontal></code-preview>
				<code-preview .files=${Xn}><demo-virtualize-table></demo-virtualize-table></code-preview>
				<code-preview .files=${Zn}><demo-virtualize-headless-list></demo-virtualize-headless-list></code-preview>
				<code-preview .files=${Qn}><demo-virtualize-headless-table></demo-virtualize-headless-table></code-preview>
			`}};Wn=Mn(Gn),$n=Ln(Wn,0,`DemoVirtualizePage`,Un,$n),In(Wn,1,$n);