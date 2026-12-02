import{A as e,D as t,E as n,L as r,M as i,T as a,U as o,f as s,q as c,w as l}from"./index-B0L1RYax.js";import"./code-preview-WpKWF3K2.js";var u=Object.create,d=Object.defineProperty,f=Object.getOwnPropertyDescriptor,p=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),m=e=>{throw TypeError(e)},h=(e,t,n)=>t in e?d(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,g=(e,t)=>d(e,`name`,{value:t,configurable:!0}),_=e=>[,,,u(e?.[p(`metadata`)]??null)],v=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],y=e=>e!==void 0&&typeof e!=`function`?m(`Function expected`):e,ee=(e,t,n,r,i)=>({kind:v[e],name:t,metadata:r,addInitializer:e=>n._?m(`Already initialized`):i.push(y(e||null))}),te=(e,t)=>h(t,p(`metadata`),e[3]),b=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},x=(e,t,n,r,i,a)=>{var o,s,c,l,u,p=t&7,h=!!(t&8),_=!!(t&16),b=p>3?e.length+1:p?h?1:2:0,x=v[p+5],S=p>3&&(e[b-1]=[]),oe=e[b]||(e[b]=[]),C=p&&(!_&&!h&&(i=i.prototype),p<5&&(p>3||!_)&&f(p<4?i:{get[n](){return re(this,a)},set[n](e){return ie(this,a,e)}},n));p?_&&p<4&&g(a,(p>2?`set `:p>1?`get `:``)+n):g(i,n);for(var w=r.length-1;w>=0;w--)l=ee(p,n,c={},e[3],oe),p&&(l.static=h,l.private=_,u=l.access={has:_?e=>ne(i,e):e=>n in e},p^3&&(u.get=_?e=>(p^1?re:ae)(e,i,p^4?a:C.get):e=>e[n]),p>2&&(u.set=_?(e,t)=>ie(e,i,t,p^4?a:C.set):(e,t)=>e[n]=t)),s=(0,r[w])(p?p<4?_?a:C[x]:p>4?void 0:{get:C.get,set:C.set}:i,l),c._=1,p^4||s===void 0?y(s)&&(p>4?S.unshift(s):p?_?a=s:C[x]=s:i=s):typeof s!=`object`||!s?m(`Object expected`):(y(o=s.get)&&(C.get=o),y(o=s.set)&&(C.set=o),y(o=s.init)&&S.unshift(o));return p||te(e,i),C&&d(i,n,C),_?p^4?a:C:i},S=(e,t,n)=>t.has(e)||m(`Cannot `+n),ne=(e,t)=>Object(t)===t?e.has(t):m(`Cannot use the "in" operator on this value`),re=(e,t,n)=>(S(e,t,`read from private field`),n?n.call(e):t.get(e)),ie=(e,t,n,r)=>(S(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ae=(e,t,n)=>(S(e,t,`access private method`),n),oe=[r(`demo-structure-if-else`)],C,w,se,T,ce,le=class extends (w=i){n=o(1);count=o(0);templateRuns=o(0);armRuns=o(0);#e=e=>queueMicrotask(()=>e.update(e=>e+1));template(){return()=>(this.#e(this.templateRuns),c`
				<div>
					<button type="button" @click=${()=>this.n.update(e=>e+1)}>n +1 (still truthy)</button>
					<button type="button" @click=${()=>this.n.set(+!this.n.peek())}>toggle n (0 / 1)</button>
					<button type="button" @click=${()=>this.count.update(e=>e+1)}>count +1</button>
					${t(this.n,()=>(this.#e(this.armRuns),c`<p>then-branch, count: <b>${this.count}</b></p>`),()=>c`<p>else-branch</p>`)}
					<p>template ran <b>${this.templateRuns}</b>, then-branch ran <b>${this.armRuns}</b></p>
				</div>
			`)}};C=_(w),le=x(C,0,`DemoStructureIfElse`,oe,le),b(C,1,le),se=[r(`demo-structure-if-else-section`)];var ue=class extends (ce=i){template(){return()=>c`
				<section id="if-else">
					<h2>ifElse</h2>
					<p class="desc">
						<code>n +1</code> keeps the same branch: nothing runs. <code>count +1</code> updates only the count text, not
						the branch. <code>toggle n</code> switches branch, so the branch function runs. The template never re-runs.
					</p>
					<demo-structure-if-else></demo-structure-if-else>
				</section>
			`}};T=_(ce),ue=x(T,0,`DemoStructureIfElseSection`,se,ue),b(T,1,ue);var de=Object.create,E=Object.defineProperty,fe=Object.getOwnPropertyDescriptor,pe=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),D=e=>{throw TypeError(e)},me=(e,t,n)=>t in e?E(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,he=(e,t)=>E(e,`name`,{value:t,configurable:!0}),ge=e=>[,,,de(e?.[pe(`metadata`)]??null)],_e=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],O=e=>e!==void 0&&typeof e!=`function`?D(`Function expected`):e,ve=(e,t,n,r,i)=>({kind:_e[e],name:t,metadata:r,addInitializer:e=>n._?D(`Already initialized`):i.push(O(e||null))}),ye=(e,t)=>me(t,pe(`metadata`),e[3]),be=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},xe=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=_e[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&fe(d<4?i:{get[n](){return Ce(this,a)},set[n](e){return we(this,a,e)}},n));d?p&&d<4&&he(a,(d>2?`set `:d>1?`get `:``)+n):he(i,n);for(var y=r.length-1;y>=0;y--)l=ve(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Se(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Ce:Te)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>we(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?O(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?D(`Object expected`):(O(o=s.get)&&(v.get=o),O(o=s.set)&&(v.set=o),O(o=s.init)&&g.unshift(o));return d||ye(e,i),v&&E(i,n,v),p?d^4?a:v:i},k=(e,t,n)=>t.has(e)||D(`Cannot `+n),Se=(e,t)=>Object(t)===t?e.has(t):D(`Cannot use the "in" operator on this value`),Ce=(e,t,n)=>(k(e,t,`read from private field`),n?n.call(e):t.get(e)),we=(e,t,n,r)=>(k(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Te=(e,t,n)=>(k(e,t,`access private method`),n),Ee=[r(`demo-structure-switch-case`)],A,De,Oe,j,ke,M=class extends (De=i){tab=o(`a`);cached=o(!0);templateRuns=o(0);#e=()=>queueMicrotask(()=>this.templateRuns.update(e=>e+1));template(){return()=>{this.#e();let e=this.cached.get();return c`
				<div>
					${[`a`,`b`,`c`].map(e=>c`<button type="button" @click=${()=>this.tab.set(e)}>${e}</button>`)}
					<label><input type="checkbox" ?checked=${e} @change=${()=>this.cached.update(e=>!e)} /> cache</label>
					${n(this.tab,{a:()=>c`<p>A: <input placeholder="type here, switch tabs, come back" /></p>`,b:()=>c`<p>B: <input placeholder="separate input" /></p>`,default:()=>c`<p>No tab for this key.</p>`},{cache:e})}
					<p>template ran <b>${this.templateRuns}</b></p>
				</div>
			`}}};A=ge(De),M=xe(A,0,`DemoStructureSwitchCase`,Ee,M),be(A,1,M),Oe=[r(`demo-structure-switch-case-section`)];var N=class extends (ke=i){template(){return()=>c`
				<section id="switch-case">
					<h2>switchCase</h2>
					<p class="desc">
						Type in tab A, go to B and back: with cache on the text survives. Untick cache and the option applies on the next
						render. Tab <code>c</code> has no case, so <code>default</code> renders.
					</p>
					<demo-structure-switch-case></demo-structure-switch-case>
				</section>
			`}};j=ge(ke),N=xe(j,0,`DemoStructureSwitchCaseSection`,Oe,N),be(j,1,N);var Ae=Object.create,P=Object.defineProperty,je=Object.getOwnPropertyDescriptor,Me=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),F=e=>{throw TypeError(e)},Ne=(e,t,n)=>t in e?P(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Pe=(e,t)=>P(e,`name`,{value:t,configurable:!0}),Fe=e=>[,,,Ae(e?.[Me(`metadata`)]??null)],Ie=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],I=e=>e!==void 0&&typeof e!=`function`?F(`Function expected`):e,Le=(e,t,n,r,i)=>({kind:Ie[e],name:t,metadata:r,addInitializer:e=>n._?F(`Already initialized`):i.push(I(e||null))}),Re=(e,t)=>Ne(t,Me(`metadata`),e[3]),ze=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Be=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Ie[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&je(d<4?i:{get[n](){return He(this,a)},set[n](e){return Ue(this,a,e)}},n));d?p&&d<4&&Pe(a,(d>2?`set `:d>1?`get `:``)+n):Pe(i,n);for(var y=r.length-1;y>=0;y--)l=Le(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Ve(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?He:We)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Ue(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?I(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?F(`Object expected`):(I(o=s.get)&&(v.get=o),I(o=s.set)&&(v.set=o),I(o=s.init)&&g.unshift(o));return d||Re(e,i),v&&P(i,n,v),p?d^4?a:v:i},L=(e,t,n)=>t.has(e)||F(`Cannot `+n),Ve=(e,t)=>Object(t)===t?e.has(t):F(`Cannot use the "in" operator on this value`),He=(e,t,n)=>(L(e,t,`read from private field`),n?n.call(e):t.get(e)),Ue=(e,t,n,r)=>(L(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),We=(e,t,n)=>(L(e,t,`access private method`),n),Ge=[r(`demo-structure-match`)],R,Ke,qe,z,Je,B=class extends (Ke=i){score=o(50);armRuns=o(0);#e=()=>queueMicrotask(()=>this.armRuns.update(e=>e+1));template(){return()=>{let e=e=>()=>(this.#e(),c`<p>grade: <b>${e}</b></p>`);return c`
				<div>
					<input type="range" min="0" max="100" .value=${String(this.score.peek())}
						@input=${e=>this.score.set(Number(e.target.value))} />
					<p>score: <b>${this.score}</b></p>
					${a(this.score,[[e=>e>=90,e(`A`)],[e=>e>=70,e(`B`)],[e=>e>=50,e(`C`)]],e(`F`))}
					<p>branch function ran <b>${this.armRuns}</b></p>
				</div>
			`}}};R=Fe(Ke),B=Be(R,0,`DemoStructureMatch`,Ge,B),ze(R,1,B),qe=[r(`demo-structure-match-section`)];var V=class extends (Je=i){template(){return()=>c`
				<section id="match">
					<h2>match</h2>
					<p class="desc">
						Drag inside one range (for example 70 to 89): the grade and the counter stay put. Cross a boundary and the branch
						runs.
					</p>
					<demo-structure-match></demo-structure-match>
				</section>
			`}};z=Fe(Je),V=Be(z,0,`DemoStructureMatchSection`,qe,V),ze(z,1,V);var Ye=Object.create,H=Object.defineProperty,Xe=Object.getOwnPropertyDescriptor,Ze=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),U=e=>{throw TypeError(e)},Qe=(e,t,n)=>t in e?H(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,$e=(e,t)=>H(e,`name`,{value:t,configurable:!0}),W=e=>[,,,Ye(e?.[Ze(`metadata`)]??null)],et=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],G=e=>e!==void 0&&typeof e!=`function`?U(`Function expected`):e,tt=(e,t,n,r,i)=>({kind:et[e],name:t,metadata:r,addInitializer:e=>n._?U(`Already initialized`):i.push(G(e||null))}),nt=(e,t)=>Qe(t,Ze(`metadata`),e[3]),K=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},q=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=et[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Xe(d<4?i:{get[n](){return it(this,a)},set[n](e){return at(this,a,e)}},n));d?p&&d<4&&$e(a,(d>2?`set `:d>1?`get `:``)+n):$e(i,n);for(var y=r.length-1;y>=0;y--)l=tt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>rt(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?it:ot)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>at(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?G(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?U(`Object expected`):(G(o=s.get)&&(v.get=o),G(o=s.set)&&(v.set=o),G(o=s.init)&&g.unshift(o));return d||nt(e,i),v&&H(i,n,v),p?d^4?a:v:i},J=(e,t,n)=>t.has(e)||U(`Cannot `+n),rt=(e,t)=>Object(t)===t?e.has(t):U(`Cannot use the "in" operator on this value`),it=(e,t,n)=>(J(e,t,`read from private field`),n?n.call(e):t.get(e)),at=(e,t,n,r)=>(J(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ot=(e,t,n)=>(J(e,t,`access private method`),n),st=[r(`demo-structure-list`)],Y,ct,lt,X,ut,dt,ft,pt,mt,ht,gt,_t=class extends (ct=i){#e=4;todos=s([{id:1,text:`one`},{id:2,text:`two`},{id:3,text:`three`}],{key:e=>e.id});templateRuns=o(0);rowRuns=o(0);#t=e=>queueMicrotask(()=>e.update(e=>e+1));template(){return()=>(this.#t(this.templateRuns),c`
				<div>
					<button type="button" @click=${()=>this.todos.set(this.todos.peek().reverse())}>reverse</button>
					<button type="button" @click=${()=>this.todos.push({id:this.#e,text:`item ${this.#e++}`})}>add</button>
					<button type="button" @click=${()=>this.todos.remove(0)}>remove first</button>
					<button type="button" @click=${()=>this.todos[0]?.text.set(`renamed`)}>rename first</button>
					<ul>
						${l(this.todos,e=>(this.#t(this.rowRuns),c`<li><input placeholder="type here" /> ${e.text}</li>`),{empty:()=>c`<li>empty</li>`})}
					</ul>
					<p>template ran <b>${this.templateRuns}</b>, row function ran <b>${this.rowRuns}</b></p>
				</div>
			`)}};Y=W(ct),_t=q(Y,0,`DemoStructureList`,st,_t),K(Y,1,_t),lt=[r(`demo-structure-derived`)];var vt=class extends (ut=i){#e=4;tasks=s([{id:1,text:`write docs`,done:!1},{id:2,text:`fix bug`,done:!0},{id:3,text:`ship`,done:!1}],{key:e=>e.id});onlyOpen=o(!1);visible=this.tasks.filter(e=>!this.onlyOpen.get()||!e.done);sorted=this.visible.toSorted((e,t)=>e.text.localeCompare(t.text));labels=this.tasks.map(e=>`${e.done?`✓`:`○`} ${e.text.toUpperCase()}`);template(){return()=>c`
				<div>
					<label><input type="checkbox" .checked=${e(this.onlyOpen)} /> only open</label>
					<button type="button" @click=${()=>this.tasks.push({id:this.#e,text:`task ${this.#e++}`,done:!1})}>add</button>
					<p>sorted and filtered, <b>${this.visible.length}</b> shown:</p>
					<ul>
						${l(this.sorted,t=>c`<li><label><input type="checkbox" .checked=${e(t.done)} /> ${t.text}</label></li>`)}
					</ul>
					<p>mapped labels:</p>
					<ul>${l(this.labels,e=>c`<li>${e}</li>`)}</ul>
				</div>
			`}};X=W(ut),vt=q(X,0,`DemoStructureDerived`,lt,vt),K(X,1,vt),dt=[r(`demo-structure-edits`)];var yt=class extends (pt=i){#e=1e3;items=s(Array.from({length:1e3},(e,t)=>({id:t,text:`row ${t}`})),{key:e=>e.id});rowRuns=o(0);#t=e=>queueMicrotask(()=>e.update(e=>e+1));#n=()=>({id:this.#e,text:`row ${this.#e++}`});template(){return()=>c`
			<div>
				<button type="button" @click=${()=>this.items.push(this.#n())}>add last</button>
				<button type="button" @click=${()=>this.items.unshift(this.#n())}>add first</button>
				<button type="button" @click=${()=>this.items.remove(Math.floor(this.items.peek().length/2))}>remove middle</button>
				<button type="button" @click=${()=>this.items.move(0,Math.max(this.items.peek().length-100,0),100)}>move first 100 to end</button>
				<button type="button" @click=${()=>this.items.set(this.items.peek())}>set (full diff)</button>
				<ul style="max-height: 160px; overflow: auto">
					${l(this.items,e=>(this.#t(this.rowRuns),c`<li><input placeholder="type here" /> ${e.text}</li>`))}
				</ul>
				<p><b>${this.items.length}</b> rows, row function ran <b>${this.rowRuns}</b></p>
			</div>
		`}};ft=W(pt),yt=q(ft,0,`DemoStructureEdits`,dt,yt),K(ft,1,yt);var bt=`border: 1px solid currentColor; border-radius: 8px; padding: 12px 16px; margin: 16px 0;`,xt=` scroll-margin-top: 4rem;`;mt=[r(`demo-structure-list-section`)];var St=class extends (gt=i){template(){return()=>c`
				<section id="map">
					<h2>map</h2>
					<div style=${bt}>
						<h3 style="margin-top: 0">keyed list</h3>
						<p class="desc">
							Type in a row, then <code>reverse</code>: the text moves with its row, because the array has a key. <code>rename
							first</code> updates one text node and runs nothing. <code>add</code> runs the row function once.
						</p>
						<demo-structure-list></demo-structure-list>
					</div>
					<div id="map-derived" style=${bt+xt}>
						<h3 style="margin-top: 0">derived arrays</h3>
						<p class="desc">
							<code>filter</code>, <code>toSorted</code> and <code>map</code> on the array give derived arrays. Tick a task: it
							leaves the <code>only open</code> view and its label changes, with no template re-run. Each row keeps its DOM.
						</p>
						<demo-structure-derived></demo-structure-derived>
					</div>
					<div id="map-edits" style=${bt+xt}>
						<h3 style="margin-top: 0">structural edits</h3>
						<p class="desc">
							The array reports what each edit did, so <code>add</code>, <code>remove</code> and <code>move</code> touch only
							those rows, even in a long list. Type in a row, then edit: the text stays, and the row function runs only
							for new rows. <code>set</code> replaces the list, so <code>map</code> diffs all of it once.
						</p>
						<demo-structure-edits></demo-structure-edits>
					</div>
				</section>
			`}};ht=W(gt),St=q(ht,0,`DemoStructureListSection`,mt,St),K(ht,1,St);var Ct=`// ifElse on a signal: the directive owns one effect. A change that keeps the same branch skips everything, and a
// signal bound inside a branch updates only that text node.
import { ifElse, state, t, tag, UIElement } from '@std-ui/core';

@tag('demo-structure-if-else')
export class DemoStructureIfElse extends UIElement {
	readonly n = state(1);
	readonly count = state(0);
	// Counters are bound as signals, so writing them never re-runs template(); written from a microtask so no
	// effect is tracking at that moment.
	readonly templateRuns = state(0);
	readonly armRuns = state(0);

	readonly #bump = (s: { update(fn: (v: number) => number): unknown }) => queueMicrotask(() => s.update((v) => v + 1));

	protected override template() {
		return () => {
			this.#bump(this.templateRuns);
			return t\`
				<div>
					<button type="button" @click=\${() => this.n.update((v) => v + 1)}>n +1 (still truthy)</button>
					<button type="button" @click=\${() => this.n.set(this.n.peek() ? 0 : 1)}>toggle n (0 / 1)</button>
					<button type="button" @click=\${() => this.count.update((v) => v + 1)}>count +1</button>
					\${ifElse(
						this.n,
						() => {
							this.#bump(this.armRuns);
							return t\`<p>then-branch, count: <b>\${this.count}</b></p>\`;
						},
						() => t\`<p>else-branch</p>\`,
					)}
					<p>template ran <b>\${this.templateRuns}</b>, then-branch ran <b>\${this.armRuns}</b></p>
				</div>
			\`;
		};
	}
}

@tag('demo-structure-if-else-section')
export class DemoStructureIfElseSection extends UIElement {
	protected override template() {
		return () => {
			return t\`
				<section id="if-else">
					<h2>ifElse</h2>
					<p class="desc">
						<code>n +1</code> keeps the same branch: nothing runs. <code>count +1</code> updates only the count text, not
						the branch. <code>toggle n</code> switches branch, so the branch function runs. The template never re-runs.
					</p>
					<demo-structure-if-else></demo-structure-if-else>
				</section>
			\`;
		};
	}
}
`,wt=`// map over a keyed \`store\` array: a reorder moves each row's DOM, so text typed in a row stays with its row, and the row
// function runs once per new row, not on every change.
import { bind, map, state, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';

interface Todo {
	id: number;
	text: string;
}

interface Task extends Todo {
	done: boolean;
}

@tag('demo-structure-list')
export class DemoStructureList extends UIElement {
	#nextId = 4;
	readonly todos = store<Todo[]>(
		[{ id: 1, text: 'one' }, { id: 2, text: 'two' }, { id: 3, text: 'three' }],
		{ key: (todo: Todo) => todo.id },
	);
	// Counters are bound as signals, so writing them never re-runs template() or the list.
	readonly templateRuns = state(0);
	readonly rowRuns = state(0);

	readonly #bump = (s: { update(fn: (v: number) => number): unknown }) => queueMicrotask(() => s.update((v) => v + 1));

	protected override template() {
		return () => {
			this.#bump(this.templateRuns);
			return t\`
				<div>
					<button type="button" @click=\${() => this.todos.set(this.todos.peek().reverse())}>reverse</button>
					<button type="button" @click=\${() => this.todos.push({ id: this.#nextId, text: \`item \${this.#nextId++}\` })}>add</button>
					<button type="button" @click=\${() => this.todos.remove(0)}>remove first</button>
					<button type="button" @click=\${() => this.todos[0]?.text.set('renamed')}>rename first</button>
					<ul>
						\${map(
							this.todos,
							(todo) => {
								this.#bump(this.rowRuns);
								return t\`<li><input placeholder="type here" /> \${todo.text}</li>\`;
							},
							{ empty: () => t\`<li>empty</li>\` },
						)}
					</ul>
					<p>template ran <b>\${this.templateRuns}</b>, row function ran <b>\${this.rowRuns}</b></p>
				</div>
			\`;
		};
	}
}

// Derived arrays: each is read-only, chains, and is a list the map directive renders keyed.
@tag('demo-structure-derived')
export class DemoStructureDerived extends UIElement {
	#nextId = 4;
	readonly tasks = store<Task[]>(
		[{ id: 1, text: 'write docs', done: false }, { id: 2, text: 'fix bug', done: true }, { id: 3, text: 'ship', done: false }],
		{ key: (task: Task) => task.id },
	);
	readonly onlyOpen = state(false);
	readonly visible = this.tasks.filter((task) => !this.onlyOpen.get() || !task.done);
	readonly sorted = this.visible.toSorted((a, b) => a.text.localeCompare(b.text));
	readonly labels = this.tasks.map((task) => \`\${task.done ? '✓' : '○'} \${task.text.toUpperCase()}\`);

	protected override template() {
		return () => {
			return t\`
				<div>
					<label><input type="checkbox" .checked=\${bind(this.onlyOpen)} /> only open</label>
					<button type="button" @click=\${() => this.tasks.push({ id: this.#nextId, text: \`task \${this.#nextId++}\`, done: false })}>add</button>
					<p>sorted and filtered, <b>\${this.visible.length}</b> shown:</p>
					<ul>
						\${map(this.sorted, (task) => t\`<li><label><input type="checkbox" .checked=\${bind(task.done)} /> \${task.text}</label></li>\`)}
					</ul>
					<p>mapped labels:</p>
					<ul>\${map(this.labels, (label) => t\`<li>\${label}</li>\`)}</ul>
				</div>
			\`;
		};
	}
}

// Edits of a long keyed array: \`map\` patches only the rows an edit touches, so the row function runs once per new row and
// text typed in any other row stays. \`set\` replaces the list, so \`map\` diffs all of it (still keeping each row by key).
@tag('demo-structure-edits')
export class DemoStructureEdits extends UIElement {
	#nextId = 1000;
	readonly items = store<Todo[]>(
		Array.from({ length: 1000 }, (_, id) => ({ id, text: \`row \${id}\` })),
		{ key: (todo: Todo) => todo.id },
	);
	readonly rowRuns = state(0);

	readonly #bump = (s: { update(fn: (v: number) => number): unknown }) => queueMicrotask(() => s.update((v) => v + 1));
	readonly #add = () => ({ id: this.#nextId, text: \`row \${this.#nextId++}\` });

	protected override template() {
		return () => t\`
			<div>
				<button type="button" @click=\${() => this.items.push(this.#add())}>add last</button>
				<button type="button" @click=\${() => this.items.unshift(this.#add())}>add first</button>
				<button type="button" @click=\${() => this.items.remove(Math.floor(this.items.peek().length / 2))}>remove middle</button>
				<button type="button" @click=\${() => this.items.move(0, Math.max(this.items.peek().length - 100, 0), 100)}>move first 100 to end</button>
				<button type="button" @click=\${() => this.items.set(this.items.peek())}>set (full diff)</button>
				<ul style="max-height: 160px; overflow: auto">
					\${map(this.items, (todo) => {
						this.#bump(this.rowRuns);
						return t\`<li><input placeholder="type here" /> \${todo.text}</li>\`;
					})}
				</ul>
				<p><b>\${this.items.length}</b> rows, row function ran <b>\${this.rowRuns}</b></p>
			</div>
		\`;
	}
}

const BLOCK = 'border: 1px solid currentColor; border-radius: 8px; padding: 12px 16px; margin: 16px 0;';
// Leaves room for the sticky nav when the "On this page" links scroll here.
const ANCHOR = ' scroll-margin-top: 4rem;';

@tag('demo-structure-list-section')
export class DemoStructureListSection extends UIElement {
	protected override template() {
		return () => {
			return t\`
				<section id="map">
					<h2>map</h2>
					<div style=\${BLOCK}>
						<h3 style="margin-top: 0">keyed list</h3>
						<p class="desc">
							Type in a row, then <code>reverse</code>: the text moves with its row, because the array has a key. <code>rename
							first</code> updates one text node and runs nothing. <code>add</code> runs the row function once.
						</p>
						<demo-structure-list></demo-structure-list>
					</div>
					<div id="map-derived" style=\${BLOCK + ANCHOR}>
						<h3 style="margin-top: 0">derived arrays</h3>
						<p class="desc">
							<code>filter</code>, <code>toSorted</code> and <code>map</code> on the array give derived arrays. Tick a task: it
							leaves the <code>only open</code> view and its label changes, with no template re-run. Each row keeps its DOM.
						</p>
						<demo-structure-derived></demo-structure-derived>
					</div>
					<div id="map-edits" style=\${BLOCK + ANCHOR}>
						<h3 style="margin-top: 0">structural edits</h3>
						<p class="desc">
							The array reports what each edit did, so <code>add</code>, <code>remove</code> and <code>move</code> touch only
							those rows, even in a long list. Type in a row, then edit: the text stays, and the row function runs only
							for new rows. <code>set</code> replaces the list, so <code>map</code> diffs all of it once.
						</p>
						<demo-structure-edits></demo-structure-edits>
					</div>
				</section>
			\`;
		};
	}
}
`,Tt=`// match picks the first predicate that is true. Moving the score inside one range keeps the same branch, so the
// branch function does not run again.
import { match, state, t, tag, UIElement } from '@std-ui/core';

@tag('demo-structure-match')
export class DemoStructureMatch extends UIElement {
	readonly score = state(50);
	readonly armRuns = state(0);

	readonly #bump = () => queueMicrotask(() => this.armRuns.update((v) => v + 1));

	protected override template() {
		return () => {
			const arm = (label: string) => () => {
				this.#bump();
				return t\`<p>grade: <b>\${label}</b></p>\`;
			};
			return t\`
				<div>
					<input type="range" min="0" max="100" .value=\${String(this.score.peek())}
						@input=\${(e: Event) => this.score.set(Number((e.target as HTMLInputElement).value))} />
					<p>score: <b>\${this.score}</b></p>
					\${match(
						this.score,
						[
							[(s) => s >= 90, arm('A')],
							[(s) => s >= 70, arm('B')],
							[(s) => s >= 50, arm('C')],
						],
						arm('F'),
					)}
					<p>branch function ran <b>\${this.armRuns}</b></p>
				</div>
			\`;
		};
	}
}

@tag('demo-structure-match-section')
export class DemoStructureMatchSection extends UIElement {
	protected override template() {
		return () => {
			return t\`
				<section id="match">
					<h2>match</h2>
					<p class="desc">
						Drag inside one range (for example 70 to 89): the grade and the counter stay put. Cross a boundary and the branch
						runs.
					</p>
					<demo-structure-match></demo-structure-match>
				</section>
			\`;
		};
	}
}
`,Et=`// switchCase caches branches by default: leaving a tab keeps its DOM, so typed text survives a round trip.
import { state, switchCase, t, tag, UIElement } from '@std-ui/core';

type Tab = 'a' | 'b' | 'c';

@tag('demo-structure-switch-case')
export class DemoStructureSwitchCase extends UIElement {
	readonly tab = state<Tab>('a');
	readonly cached = state(true);
	readonly templateRuns = state(0);

	// A plain-state write from a microtask, so the template is not tracking when it happens.
	readonly #bump = () => queueMicrotask(() => this.templateRuns.update((v) => v + 1));

	protected override template() {
		return () => {
			this.#bump();
			const cache = this.cached.get();
			return t\`
				<div>
					\${(['a', 'b', 'c'] as const).map(
						(k) => t\`<button type="button" @click=\${() => this.tab.set(k)}>\${k}</button>\`,
					)}
					<label><input type="checkbox" ?checked=\${cache} @change=\${() => this.cached.update((v) => !v)} /> cache</label>
					\${switchCase(
						this.tab,
						{
							a: () => t\`<p>A: <input placeholder="type here, switch tabs, come back" /></p>\`,
							b: () => t\`<p>B: <input placeholder="separate input" /></p>\`,
							default: () => t\`<p>No tab for this key.</p>\`,
						},
						{ cache },
					)}
					<p>template ran <b>\${this.templateRuns}</b></p>
				</div>
			\`;
		};
	}
}

@tag('demo-structure-switch-case-section')
export class DemoStructureSwitchCaseSection extends UIElement {
	protected override template() {
		return () => {
			return t\`
				<section id="switch-case">
					<h2>switchCase</h2>
					<p class="desc">
						Type in tab A, go to B and back: with cache on the text survives. Untick cache and the option applies on the next
						render. Tab <code>c</code> has no case, so <code>default</code> renders.
					</p>
					<demo-structure-switch-case></demo-structure-switch-case>
				</section>
			\`;
		};
	}
}
`,Dt=Object.create,Z=Object.defineProperty,Ot=Object.getOwnPropertyDescriptor,kt=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),Q=e=>{throw TypeError(e)},At=(e,t,n)=>t in e?Z(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,jt=(e,t)=>Z(e,`name`,{value:t,configurable:!0}),Mt=e=>[,,,Dt(e?.[kt(`metadata`)]??null)],Nt=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],$=e=>e!==void 0&&typeof e!=`function`?Q(`Function expected`):e,Pt=(e,t,n,r,i)=>({kind:Nt[e],name:t,metadata:r,addInitializer:e=>n._?Q(`Already initialized`):i.push($(e||null))}),Ft=(e,t)=>At(t,kt(`metadata`),e[3]),It=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Lt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Nt[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Ot(d<4?i:{get[n](){return Bt(this,a)},set[n](e){return Vt(this,a,e)}},n));d?p&&d<4&&jt(a,(d>2?`set `:d>1?`get `:``)+n):jt(i,n);for(var y=r.length-1;y>=0;y--)l=Pt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>zt(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Bt:Ht)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Vt(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?$(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?Q(`Object expected`):($(o=s.get)&&(v.get=o),$(o=s.set)&&(v.set=o),$(o=s.init)&&g.unshift(o));return d||Ft(e,i),v&&Z(i,n,v),p?d^4?a:v:i},Rt=(e,t,n)=>t.has(e)||Q(`Cannot `+n),zt=(e,t)=>Object(t)===t?e.has(t):Q(`Cannot use the "in" operator on this value`),Bt=(e,t,n)=>(Rt(e,t,`read from private field`),n?n.call(e):t.get(e)),Vt=(e,t,n,r)=>(Rt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ht=(e,t,n)=>(Rt(e,t,`access private method`),n),Ut,Wt,Gt,Kt={"if-else-section.ts":Ct},qt={"switch-case-section.ts":Et},Jt={"match-section.ts":Tt},Yt={"list-section.ts":wt};Ut=[r(`demo-structure-page`)];var Xt=class extends (Gt=i){template(){return()=>c`
				<code-preview .files=${Kt}><demo-structure-if-else-section></demo-structure-if-else-section></code-preview>
				<code-preview .files=${qt}><demo-structure-switch-case-section></demo-structure-switch-case-section></code-preview>
				<code-preview .files=${Jt}><demo-structure-match-section></demo-structure-match-section></code-preview>
				<code-preview .files=${Yt}><demo-structure-list-section></demo-structure-list-section></code-preview>
			`}};Wt=Mt(Gt),Xt=Lt(Wt,0,`DemoStructurePage`,Ut,Xt),It(Wt,1,Xt);