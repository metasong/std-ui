import{A as e,L as t,M as n,R as r,U as i,_ as a,d as o,f as s,g as c,h as l,i as u,m as d,p as f,q as p,z as m}from"./index-B0L1RYax.js";import{a as h,i as g,n as _,o as v,r as y,t as ee}from"./range-control-BEVMiM8a.js";import"./code-preview-WpKWF3K2.js";function te(e,t){let n=Array.isArray(t)?t:[t];if(!e&&n.length===1)return n[0];let r=e?typeof e==`function`?e:()=>e.get():()=>!0,i=e=>{if(!r())return null;let t=[];for(let r of n){let n=r(e);n&&(Array.isArray(n)?t.push(...n):t.push(n))}return t};return n.some(e=>e.pending)&&(i.pending=e=>{if(!r())return!1;let t=!1;for(let r of n)r.pending?.(e)&&(t=!0);return t}),i}function ne(e,t=`At least ${e} characters`){return v(n=>n&&n.length<e?{flag:a.tooShort,message:t}:null,a.tooShort)}var re=Object.create,ie=Object.defineProperty,ae=Object.getOwnPropertyDescriptor,oe=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),b=e=>{throw TypeError(e)},se=(e,t,n)=>t in e?ie(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,ce=(e,t)=>ie(e,`name`,{value:t,configurable:!0}),le=e=>[,,,re(e?.[oe(`metadata`)]??null)],ue=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],x=e=>e!==void 0&&typeof e!=`function`?b(`Function expected`):e,de=(e,t,n,r,i)=>({kind:ue[e],name:t,metadata:r,addInitializer:e=>n._?b(`Already initialized`):i.push(x(e||null))}),fe=(e,t)=>se(t,oe(`metadata`),e[3]),pe=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},me=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=ue[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&ae(d<4?i:{get[n](){return _e(this,a)},set[n](e){return ve(this,a,e)}},n));d?p&&d<4&&ce(a,(d>2?`set `:d>1?`get `:``)+n):ce(i,n);for(var y=r.length-1;y>=0;y--)l=de(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>ge(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?_e:ye)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>ve(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?x(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?b(`Object expected`):(x(o=s.get)&&(v.get=o),x(o=s.set)&&(v.set=o),x(o=s.init)&&g.unshift(o));return d||fe(e,i),v&&ie(i,n,v),p?d^4?a:v:i},he=(e,t,n)=>t.has(e)||b(`Cannot `+n),ge=(e,t)=>Object(t)===t?e.has(t):b(`Cannot use the "in" operator on this value`),_e=(e,t,n)=>(he(e,t,`read from private field`),n?n.call(e):t.get(e)),ve=(e,t,n,r)=>(he(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ye=(e,t,n)=>(he(e,t,`access private method`),n),be=[t(`demo-bind-form-section`)],xe,Se,Ce=class extends (Se=n){search=s(`hello`);agreed=s(!1);renderPasses=s(0);template(){return()=>p`
				<section class="demo-bind-block" id="form">
					<h2>Native form controls</h2>
					<p class="desc">
						<code>bind()</code> replaces <code>.value</code> + <code>@input</code>. Edits update the
						bound signal; other re-renders should not stomp the field while values stay in sync.
					</p>
					<label class="demo-bind-field">
						Text
						<input .value=${e(this.search)} type="text" />
					</label>
					<p class="demo-bind-mirror">Model: <code>${this.search.get()}</code></p>
					<label class="demo-bind-field demo-bind-field--inline">
						<input type="checkbox" .checked=${e(this.agreed)} />
						I agree
					</label>
					<p class="demo-bind-mirror">Agreed: <code>${String(this.agreed.get())}</code></p>
					<div class="demo-actions">
						<button type="button" @click=${()=>this.search.set(``)}>clear query from model</button>
						<button type="button" class="tonal" @click=${()=>this.renderPasses.update(e=>e+1)}>
							bump render counter (${this.renderPasses.get()})
						</button>
					</div>
				</section>
			`}};xe=le(Se),Ce=me(xe,0,`DemoBindFormSection`,be,Ce),pe(xe,1,Ce);var we=Object.create,Te=Object.defineProperty,Ee=Object.getOwnPropertyDescriptor,De=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),S=e=>{throw TypeError(e)},Oe=(e,t,n)=>t in e?Te(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,ke=(e,t)=>Te(e,`name`,{value:t,configurable:!0}),Ae=e=>[,,,we(e?.[De(`metadata`)]??null)],je=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],C=e=>e!==void 0&&typeof e!=`function`?S(`Function expected`):e,Me=(e,t,n,r,i)=>({kind:je[e],name:t,metadata:r,addInitializer:e=>n._?S(`Already initialized`):i.push(C(e||null))}),Ne=(e,t)=>Oe(t,De(`metadata`),e[3]),Pe=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Fe=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=je[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Ee(d<4?i:{get[n](){return Re(this,a)},set[n](e){return ze(this,a,e)}},n));d?p&&d<4&&ke(a,(d>2?`set `:d>1?`get `:``)+n):ke(i,n);for(var y=r.length-1;y>=0;y--)l=Me(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Le(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Re:Be)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>ze(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?C(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?S(`Object expected`):(C(o=s.get)&&(v.get=o),C(o=s.set)&&(v.set=o),C(o=s.init)&&g.unshift(o));return d||Ne(e,i),v&&Te(i,n,v),p?d^4?a:v:i},Ie=(e,t,n)=>t.has(e)||S(`Cannot `+n),Le=(e,t)=>Object(t)===t?e.has(t):S(`Cannot use the "in" operator on this value`),Re=(e,t,n)=>(Ie(e,t,`read from private field`),n?n.call(e):t.get(e)),ze=(e,t,n,r)=>(Ie(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Be=(e,t,n)=>(Ie(e,t,`access private method`),n),Ve=[t(`demo-bind-knob`)],He,Ue,We=class extends (Ue=HTMLElement){#e=0;#t=null;get level(){return this.#e}set level(e){let t=Number(e);Number.isNaN(t)||(this.#e=t,this.#r())}connectedCallback(){if(this.childElementCount>0)return;let e=document.createElement(`button`);e.type=`button`,e.textContent=`−`;let t=document.createElement(`button`);t.type=`button`,t.textContent=`+`,this.#t=document.createElement(`span`),this.#t.className=`demo-bind-knob__readout`,e.addEventListener(`click`,()=>this.#n(-1)),t.addEventListener(`click`,()=>this.#n(1)),this.append(e,this.#t,t),this.#r()}#n(e){this.#e+=e,this.#r(),this.dispatchEvent(new Event(`level-change`,{bubbles:!0}))}#r(){this.#t&&(this.#t.textContent=`level ${this.#e}`)}};He=Ae(Ue),We=Fe(He,0,`DemoBindKnob`,Ve,We),Pe(He,1,We);var Ge=Object.create,Ke=Object.defineProperty,qe=Object.getOwnPropertyDescriptor,Je=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),w=e=>{throw TypeError(e)},Ye=(e,t,n)=>t in e?Ke(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Xe=(e,t)=>Ke(e,`name`,{value:t,configurable:!0}),Ze=e=>[,,,Ge(e?.[Je(`metadata`)]??null)],Qe=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],T=e=>e!==void 0&&typeof e!=`function`?w(`Function expected`):e,$e=(e,t,n,r,i)=>({kind:Qe[e],name:t,metadata:r,addInitializer:e=>n._?w(`Already initialized`):i.push(T(e||null))}),et=(e,t)=>Ye(t,Je(`metadata`),e[3]),tt=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},nt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Qe[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&qe(d<4?i:{get[n](){return at(this,a)},set[n](e){return ot(this,a,e)}},n));d?p&&d<4&&Xe(a,(d>2?`set `:d>1?`get `:``)+n):Xe(i,n);for(var y=r.length-1;y>=0;y--)l=$e(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>it(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?at:st)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>ot(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?T(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?w(`Object expected`):(T(o=s.get)&&(v.get=o),T(o=s.set)&&(v.set=o),T(o=s.init)&&g.unshift(o));return d||et(e,i),v&&Ke(i,n,v),p?d^4?a:v:i},rt=(e,t,n)=>t.has(e)||w(`Cannot `+n),it=(e,t)=>Object(t)===t?e.has(t):w(`Cannot use the "in" operator on this value`),at=(e,t,n)=>(rt(e,t,`read from private field`),n?n.call(e):t.get(e)),ot=(e,t,n,r)=>(rt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),st=(e,t,n)=>(rt(e,t,`access private method`),n),ct=[t(`demo-bind-signal-knob`)],lt,ut,dt=class extends (ut=n){level=s(0);#e(e){this.level.update(t=>t+e),this.dispatchEvent(new Event(`level-change`,{bubbles:!0}))}template(){return()=>p`
				<button type="button" @click=${()=>this.#e(-1)}>−</button>
				<span class="demo-bind-knob__readout">level ${this.level.get()}</span>
				<button type="button" @click=${()=>this.#e(1)}>+</button>
			`}};lt=Ze(ut),dt=nt(lt,0,`DemoBindSignalKnob`,ct,dt),tt(lt,1,dt);var ft=Object.create,pt=Object.defineProperty,mt=Object.getOwnPropertyDescriptor,ht=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),E=e=>{throw TypeError(e)},gt=(e,t,n)=>t in e?pt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,_t=(e,t)=>pt(e,`name`,{value:t,configurable:!0}),vt=e=>[,,,ft(e?.[ht(`metadata`)]??null)],yt=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],D=e=>e!==void 0&&typeof e!=`function`?E(`Function expected`):e,bt=(e,t,n,r,i)=>({kind:yt[e],name:t,metadata:r,addInitializer:e=>n._?E(`Already initialized`):i.push(D(e||null))}),xt=(e,t)=>gt(t,ht(`metadata`),e[3]),St=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Ct=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=yt[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&mt(d<4?i:{get[n](){return Et(this,a)},set[n](e){return Dt(this,a,e)}},n));d?p&&d<4&&_t(a,(d>2?`set `:d>1?`get `:``)+n):_t(i,n);for(var y=r.length-1;y>=0;y--)l=bt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Tt(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Et:Ot)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Dt(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?D(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?E(`Object expected`):(D(o=s.get)&&(v.get=o),D(o=s.set)&&(v.set=o),D(o=s.init)&&g.unshift(o));return d||xt(e,i),v&&pt(i,n,v),p?d^4?a:v:i},wt=(e,t,n)=>t.has(e)||E(`Cannot `+n),Tt=(e,t)=>Object(t)===t?e.has(t):E(`Cannot use the "in" operator on this value`),Et=(e,t,n)=>(wt(e,t,`read from private field`),n?n.call(e):t.get(e)),Dt=(e,t,n,r)=>(wt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ot=(e,t,n)=>(wt(e,t,`access private method`),n),kt=[t(`demo-bind-custom-section`)],At,jt,Mt=class extends (jt=n){level=s(2);template(){return()=>p`
				<section class="demo-bind-block" id="custom">
					<h2>Custom <code>.level</code></h2>
					<p class="desc">
						<code>&lt;demo-bind-knob&gt;</code> updates <code>.level</code> and bubbles
						<code>level-change</code> (the default for a property named <code>level</code>).
					</p>
					<demo-bind-knob .level=${e(this.level)}></demo-bind-knob>
					<p class="demo-bind-mirror">Parent <code>store()</code> level: <code>${this.level.get()}</code></p>
					<h3>State property</h3>
					<p class="desc">
						<code>&lt;demo-bind-signal-knob&gt;</code> exposes <code>.level</code> as a <code>store()</code>;
						<code>bind()</code> reads it with <code>()</code> and writes it with <code>.set()</code>.
					</p>
					<demo-bind-signal-knob .level=${e(this.level)}></demo-bind-signal-knob>
					<div class="demo-actions">
						<button type="button" @click=${()=>this.level.set(0)}>set parent level to 0</button>
						<button type="button" class="tonal" @click=${()=>this.level.update(e=>e+5)}>parent +5</button>
					</div>
				</section>
			`}};At=vt(jt),Mt=Ct(At,0,`DemoBindCustomSection`,kt,Mt),St(At,1,Mt);var Nt=Object.create,Pt=Object.defineProperty,Ft=Object.getOwnPropertyDescriptor,It=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),O=e=>{throw TypeError(e)},Lt=(e,t,n)=>t in e?Pt(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Rt=(e,t)=>Pt(e,`name`,{value:t,configurable:!0}),zt=e=>[,,,Nt(e?.[It(`metadata`)]??null)],Bt=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],k=e=>e!==void 0&&typeof e!=`function`?O(`Function expected`):e,Vt=(e,t,n,r,i)=>({kind:Bt[e],name:t,metadata:r,addInitializer:e=>n._?O(`Already initialized`):i.push(k(e||null))}),Ht=(e,t)=>Lt(t,It(`metadata`),e[3]),Ut=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Wt=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Bt[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Ft(d<4?i:{get[n](){return qt(this,a)},set[n](e){return Jt(this,a,e)}},n));d?p&&d<4&&Rt(a,(d>2?`set `:d>1?`get `:``)+n):Rt(i,n);for(var y=r.length-1;y>=0;y--)l=Vt(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Kt(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?qt:Yt)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Jt(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?k(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?O(`Object expected`):(k(o=s.get)&&(v.get=o),k(o=s.set)&&(v.set=o),k(o=s.init)&&g.unshift(o));return d||Ht(e,i),v&&Pt(i,n,v),p?d^4?a:v:i},Gt=(e,t,n)=>t.has(e)||O(`Cannot `+n),Kt=(e,t)=>Object(t)===t?e.has(t):O(`Cannot use the "in" operator on this value`),qt=(e,t,n)=>(Gt(e,t,`read from private field`),n?n.call(e):t.get(e)),Jt=(e,t,n,r)=>(Gt(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Yt=(e,t,n)=>(Gt(e,t,`access private method`),n),Xt,Zt,Qt,$t=[`tomato`,`gold`,`seagreen`,`royalblue`];Xt=[t(`demo-bind-swatch`)];var en=class extends (Qt=HTMLElement){#e=$t[0];#t=[];get color(){return this.#e}set color(e){this.#e=String(e),this.#n()}connectedCallback(){if(!(this.childElementCount>0)){for(let e of $t){let t=document.createElement(`button`);t.type=`button`,t.title=e,t.style.cssText=`background:${e};width:1.5rem;height:1.5rem;border-radius:50%;margin-right:.25rem`,t.addEventListener(`click`,()=>{this.#e=e,this.#n(),this.dispatchEvent(new CustomEvent(`swatch-picked`,{bubbles:!0,detail:e}))}),this.#t.push(t),this.append(t)}this.#n()}}#n(){for(let e of this.#t)e.style.outline=e.title===this.#e?`2px solid currentColor`:`none`}};Zt=zt(Qt),en=Wt(Zt,0,`DemoBindSwatch`,Xt,en),Ut(Zt,1,en);var tn=Object.create,nn=Object.defineProperty,rn=Object.getOwnPropertyDescriptor,an=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),A=e=>{throw TypeError(e)},on=(e,t,n)=>t in e?nn(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,sn=(e,t)=>nn(e,`name`,{value:t,configurable:!0}),cn=e=>[,,,tn(e?.[an(`metadata`)]??null)],ln=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],un=e=>e!==void 0&&typeof e!=`function`?A(`Function expected`):e,dn=(e,t,n,r,i)=>({kind:ln[e],name:t,metadata:r,addInitializer:e=>n._?A(`Already initialized`):i.push(un(e||null))}),fn=(e,t)=>on(t,an(`metadata`),e[3]),pn=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},mn=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=ln[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&rn(d<4?i:{get[n](){return _n(this,a)},set[n](e){return vn(this,a,e)}},n));d?p&&d<4&&sn(a,(d>2?`set `:d>1?`get `:``)+n):sn(i,n);for(var y=r.length-1;y>=0;y--)l=dn(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>gn(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?_n:yn)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>vn(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?un(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?A(`Object expected`):(un(o=s.get)&&(v.get=o),un(o=s.set)&&(v.set=o),un(o=s.init)&&g.unshift(o));return d||fn(e,i),v&&nn(i,n,v),p?d^4?a:v:i},hn=(e,t,n)=>t.has(e)||A(`Cannot `+n),gn=(e,t)=>Object(t)===t?e.has(t):A(`Cannot use the "in" operator on this value`),_n=(e,t,n)=>(hn(e,t,`read from private field`),n?n.call(e):t.get(e)),vn=(e,t,n,r)=>(hn(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),yn=(e,t,n)=>(hn(e,t,`access private method`),n),bn=[t(`demo-bind-custom-event-section`)],xn,Sn,Cn=class extends (Sn=n){color=s(`seagreen`);lastEvent=s(`(none yet)`);template(){return()=>p`
				<section class="demo-bind-block" id="custom-event">
					<h2>Custom event</h2>
					<p class="desc">
						<code>&lt;demo-bind-swatch&gt;</code> has a <code>.color</code> property but fires
						<code>swatch-picked</code>, not the default <code>color-change</code>. Pass
						<code>{ event: 'swatch-picked' }</code> to <code>bind()</code>.
					</p>
					<demo-bind-swatch
						.color=${e(this.color,{event:`swatch-picked`})}
						@swatch-picked=${e=>this.lastEvent.set(String(e.detail))}
					></demo-bind-swatch>
					<p class="demo-bind-mirror">Model: <code>${this.color.get()}</code></p>
					<p class="demo-bind-mirror">Last <code>swatch-picked</code> detail: <code>${this.lastEvent.get()}</code></p>
					<div class="demo-actions">
						<button type="button" @click=${()=>this.color.set(`tomato`)}>set model to tomato</button>
						<button type="button" class="tonal" @click=${()=>this.color.set(`royalblue`)}>set model to royalblue</button>
					</div>
				</section>
			`}};xn=cn(Sn),Cn=mn(xn,0,`DemoBindCustomEventSection`,bn,Cn),pn(xn,1,Cn);var wn=Object.create,Tn=Object.defineProperty,En=Object.getOwnPropertyDescriptor,Dn=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),j=e=>{throw TypeError(e)},On=(e,t,n)=>t in e?Tn(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,kn=(e,t)=>Tn(e,`name`,{value:t,configurable:!0}),An=e=>[,,,wn(e?.[Dn(`metadata`)]??null)],jn=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],M=e=>e!==void 0&&typeof e!=`function`?j(`Function expected`):e,Mn=(e,t,n,r,i)=>({kind:jn[e],name:t,metadata:r,addInitializer:e=>n._?j(`Already initialized`):i.push(M(e||null))}),Nn=(e,t)=>On(t,Dn(`metadata`),e[3]),Pn=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Fn=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=jn[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&En(d<4?i:{get[n](){return Rn(this,a)},set[n](e){return zn(this,a,e)}},n));d?p&&d<4&&kn(a,(d>2?`set `:d>1?`get `:``)+n):kn(i,n);for(var y=r.length-1;y>=0;y--)l=Mn(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Ln(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Rn:Bn)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>zn(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?M(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?j(`Object expected`):(M(o=s.get)&&(v.get=o),M(o=s.set)&&(v.set=o),M(o=s.init)&&g.unshift(o));return d||Nn(e,i),v&&Tn(i,n,v),p?d^4?a:v:i},In=(e,t,n)=>t.has(e)||j(`Cannot `+n),Ln=(e,t)=>Object(t)===t?e.has(t):j(`Cannot use the "in" operator on this value`),Rn=(e,t,n)=>(In(e,t,`read from private field`),n?n.call(e):t.get(e)),zn=(e,t,n,r)=>(In(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Bn=(e,t,n)=>(In(e,t,`access private method`),n),Vn,Hn,Un,N=e=>t=>t?void 0:{flag:a.valueMissing,message:e},P=f(c(s({name:``,age:5})));P.name.check.validators.set([N(`Name is required`),e=>String(e).length>=3?void 0:{flag:a.tooShort,message:`At least 3 characters`}]),P.age.check.validators.set([e=>e>=2&&e<=8?void 0:{flag:a.rangeOverflow,message:`Age must be between 2 and 8`}]);var F=f(c(s({start:``,end:``})));F.start.check.validators.set([N(`Start required`)]),F.end.check.validators.set([N(`End required`)]);var I=f(c(s({first:``,last:``})));I.first.check.validators.set([N(`First name required`)]),I.last.check.validators.set([N(`Last name required`)]);var L=e=>e.check.errors.get().map(e=>e.message).join(`, `)||`none`;Vn=[t(`demo-bind-validation-section`)];var Wn=class extends (Un=n){status=s(``);#e(e){let t=this.querySelector(e);if(!t)return;let n=Object.keys(ValidityState.prototype).filter(e=>e!==`valid`&&t.validity[e]);this.status.set([`checkValidity(): ${t.checkValidity()}`,`flags: ${n.join(`, `)||`(none)`}`,`validationMessage:`,t.validationMessage||`(empty)`].join(`
`))}template(){return()=>p`
				<section class="demo-bind-block" id="validation">
					<h2>Validation</h2>
					<p class="desc">
						When the bound state has validators, <code>formBind()</code> copies its errors onto the target's
						constraint validation: <code>:invalid</code>, <code>validity</code>, <code>validationMessage</code>,
						<code>checkValidity()</code> and form submission follow the model. Plain <code>bind()</code> only
						syncs the value; for touched, readonly and disabled see the <em>Form UI</em> demo below.
					</p>
	
					<h3>1. Native controls</h3>
					<p class="desc">Only <code>customError</code> is available to script; the message carries the detail.</p>
					<label class="demo-bind-field">
						Name
						<input type="text" .value=${u(P.name)} />
					</label>
					<p class="demo-bind-mirror">Errors: <code>${L(P.name)}</code></p>
					<label class="demo-bind-field">
						Age
						<input type="number" .value=${u(P.age)} />
					</label>
					<p class="demo-bind-mirror">Errors: <code>${L(P.age)}</code></p>
					<div class="demo-actions">
						<button type="button" @click=${()=>P.name.set(``)}>clear name from model</button>
						<button type="button" class="tonal" @click=${()=>alert([...this.querySelectorAll(`input[type=text]:not([data-field]), input[type=number]`)].map(e=>e.checkValidity()?`valid`:e.validationMessage).join(`
`))}>
							checkValidity()
						</button>
					</div>
	
					<h3>2. FormElement: errors merged into one store</h3>
					<p class="desc">
						Both <code>.first</code> and <code>.last</code> report into the same host. The real flags
						(<code>valueMissing</code>…) are unioned, messages are grouped per property, and the single
						anchor is <code>validationAnchor</code> (the error icon on the right, shown once the host is touched
						and invalid). Fill only one: the host stays invalid for the other.
					</p>
					<demo-bind-merged id="merged" .first=${u(I.first)} .last=${u(I.last)}></demo-bind-merged>
					<p class="demo-bind-mirror">first: <code>${L(I.first)}</code> · last: <code>${L(I.last)}</code></p>
					<div class="demo-actions">
						<button type="button" class="tonal" @click=${()=>this.#e(`#merged`)}>inspect host validity</button>
						<button type="button" class="tonal" @click=${()=>this.querySelector(`#merged`)?.reportValidity()}>reportValidity()</button>
					</div>
	
					<h3>3. FormGroup: errors routed to inner controls</h3>
					<p class="desc">
						<code>validationErrorTarget(property)</code> links each bound property to the inner input that owns
						it. Each input gets its own validity and bubble; the host itself stays valid. Fill only
						<em>end</em>: <em>start</em> stays invalid. <code>reportValidity()</code> fires
						<code>invalid</code> on every routed input (both messages show) and leaves the bubble on the first.
					</p>
					<demo-bind-range id="range" .start=${u(F.start)} .end=${u(F.end)}></demo-bind-range>
					<p class="demo-bind-mirror">start: <code>${L(F.start)}</code> · end: <code>${L(F.end)}</code></p>
					<div class="demo-actions">
						<button type="button" class="tonal" @click=${()=>this.#e(`#range`)}>inspect host validity</button>
						<button type="button" class="tonal" @click=${()=>this.querySelector(`#range`)?.reportValidity()}>reportValidity()</button>
					</div>
	
					<pre class="demo-bind-mirror">${this.status.get()||`Press “inspect host validity” to see flags and message.`}</pre>
				</section>
			`}};Hn=An(Un),Wn=Fn(Hn,0,`DemoBindValidationSection`,Vn,Wn),Pn(Hn,1,Wn);var Gn=Object.create,Kn=Object.defineProperty,qn=Object.getOwnPropertyDescriptor,Jn=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),R=e=>{throw TypeError(e)},Yn=(e,t,n)=>t in e?Kn(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Xn=(e,t)=>Kn(e,`name`,{value:t,configurable:!0}),Zn=e=>[,,,Gn(e?.[Jn(`metadata`)]??null)],Qn=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],z=e=>e!==void 0&&typeof e!=`function`?R(`Function expected`):e,$n=(e,t,n,r,i)=>({kind:Qn[e],name:t,metadata:r,addInitializer:e=>n._?R(`Already initialized`):i.push(z(e||null))}),er=(e,t)=>Yn(t,Jn(`metadata`),e[3]),tr=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},nr=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Qn[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&qn(d<4?i:{get[n](){return ar(this,a)},set[n](e){return or(this,a,e)}},n));d?p&&d<4&&Xn(a,(d>2?`set `:d>1?`get `:``)+n):Xn(i,n);for(var y=r.length-1;y>=0;y--)l=$n(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>ir(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?ar:sr)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>or(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?z(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?R(`Object expected`):(z(o=s.get)&&(v.get=o),z(o=s.set)&&(v.set=o),z(o=s.init)&&g.unshift(o));return d||er(e,i),v&&Kn(i,n,v),p?d^4?a:v:i},rr=(e,t,n)=>t.has(e)||R(`Cannot `+n),ir=(e,t)=>Object(t)===t?e.has(t):R(`Cannot use the "in" operator on this value`),ar=(e,t,n)=>(rr(e,t,`read from private field`),n?n.call(e):t.get(e)),or=(e,t,n,r)=>(rr(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),sr=(e,t,n)=>(rr(e,t,`access private method`),n),cr,lr,ur,B=s({vat:``,email:``,address:``}).with(c).with(f),V=s(!1);B.check.fields({vat:[te(V,[h(`VAT number is required`),ne(8),g(/^[A-Z]{2}/,`Must start with 2 capital letters, e.g. DE123456789`)])],email:[h(`Email is required`),g(/@/,`Not an email address`)],address:[h(`Address is required`)]}),B.email.check.validators.enabled.set(!1),B.address.formUi.disabled.own.set(!0);var dr=e=>e.check.errors.get()[0]?.message??``,fr=(e,t,n)=>p`<label class="demo-bind-field"><input type="checkbox" .checked=${t} @change=${e=>n(e.target.checked)} /> ${e}</label>`,pr=(e,t,n)=>p`
	<div style="border: 1px solid var(--outline, #cfcfcf); border-radius: 8px; padding: 12px 16px; margin: 12px 0">
		<div style="font-weight: 600">${e}</div>
		<small style="opacity: .6; display: block; margin-bottom: 8px">${t}</small>
		${n}
	</div>
`,mr=e=>p`<small style="color: var(--danger, #c62828); min-height: 1.2em; display: block">${dr(e)}</small>`;cr=[t(`demo-bind-conditional-section`)];var hr=class extends (ur=n){template(){return()=>p`
				<section class="demo-bind-block" id="conditional">
					<h2>Conditional validation</h2>
	
					${pr(`when()`,`VAT rules apply only to companies. Switch the type.`,p`
					<div class="demo-actions">
						<button type="button" class=${V.get()?``:`tonal`} @click=${()=>V.set(!1)}>Personal</button>
						<button type="button" class=${V.get()?`tonal`:``} @click=${()=>V.set(!0)}>Company</button>
					</div>
					<label class="demo-bind-field">
						VAT number${V.get()?` *`:``}
						<input type="text" .value=${u(B.vat)} />
					</label>
					${mr(B.vat)}`)}
	
					${pr(`check.validators.enabled`,`Email is checked only while this is on.`,p`
					${fr(`Notify me by email`,B.email.check.validators.enabled.get(),e=>B.email.check.validators.enabled.set(e))}
					<label class="demo-bind-field">
						Email
						<input type="text" .value=${u(B.email)} />
					</label>
					${mr(B.email)}`)}
	
					${pr(`formUi.disabled`,`A disabled input is not validated.`,p`
					${fr(`Ship to another address`,!B.address.formUi.disabled.own.get(),e=>B.address.formUi.disabled.own.set(!e))}
					<label class="demo-bind-field">
						Address
						<input type="text" .value=${u(B.address)} />
					</label>
					${mr(B.address)}`)}
	
					<div class="demo-actions">
						<button type="button" ?disabled=${!B.check.valid.get()}>Submit</button>
					</div>
				</section>
			`}};lr=Zn(ur),hr=nr(lr,0,`DemoBindConditionalSection`,cr,hr),tr(lr,1,hr);var gr=Object.create,_r=Object.defineProperty,vr=Object.getOwnPropertyDescriptor,yr=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),H=e=>{throw TypeError(e)},br=(e,t,n)=>t in e?_r(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,xr=(e,t)=>_r(e,`name`,{value:t,configurable:!0}),Sr=e=>[,,,gr(e?.[yr(`metadata`)]??null)],Cr=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],U=e=>e!==void 0&&typeof e!=`function`?H(`Function expected`):e,wr=(e,t,n,r,i)=>({kind:Cr[e],name:t,metadata:r,addInitializer:e=>n._?H(`Already initialized`):i.push(U(e||null))}),Tr=(e,t)=>br(t,yr(`metadata`),e[3]),Er=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Dr=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Cr[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&vr(d<4?i:{get[n](){return Ar(this,a)},set[n](e){return jr(this,a,e)}},n));d?p&&d<4&&xr(a,(d>2?`set `:d>1?`get `:``)+n):xr(i,n);for(var y=r.length-1;y>=0;y--)l=wr(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>kr(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Ar:Mr)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>jr(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?U(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?H(`Object expected`):(U(o=s.get)&&(v.get=o),U(o=s.set)&&(v.set=o),U(o=s.init)&&g.unshift(o));return d||Tr(e,i),v&&_r(i,n,v),p?d^4?a:v:i},Or=(e,t,n)=>t.has(e)||H(`Cannot `+n),kr=(e,t)=>Object(t)===t?e.has(t):H(`Cannot use the "in" operator on this value`),Ar=(e,t,n)=>(Or(e,t,`read from private field`),n?n.call(e):t.get(e)),jr=(e,t,n,r)=>(Or(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Mr=(e,t,n)=>(Or(e,t,`access private method`),n),Nr,Pr,Fr;function Ir(){let e={},t=o({subscribe(t){return e=t,{unsubscribe(){}}}},{initialValue:``}),n=c(s({name:``,plan:t}));return n.name.check.validators.set([h(`Name is required`)]),n.plan.check.validators.set([e=>e===`expired`?{flag:a.customError,message:`Plan is expired`}:void 0]),{form:n,emit:t=>e.next?.(t),fail:()=>e.error?.(Error(`Server unreachable`))}}var Lr=e=>`pending: ${e.pending.get()}  valid: ${e.valid.get()}  errors: ${e.errors.get().map(e=>e.message).join(`, `)||`none`}`;Nr=[t(`demo-bind-async-source-section`)];var Rr=class extends (Fr=n){model=i(r.untrack(Ir));template(){return()=>{let{form:e,emit:t,fail:n}=this.model.get();return p`
				<section class="demo-bind-block" id="async-source">
					<h2>Async source: pending and errors</h2>
					<p class="desc">
						<code>plan</code> comes from a source. While it loads it is pending (so the form is not valid), a failure
						is reported as an error instead of throwing, and both bubble up to the form.
					</p>

					<label class="demo-bind-field">
						Name
						<input type="text" .value=${u(e.name)} />
					</label>
					<p class="demo-bind-mirror">name.check: <code>${Lr(e.name.check)}</code></p>

					<div class="demo-actions">
						<button type="button" @click=${()=>t(`free`)}>Load free</button>
						<button type="button" @click=${()=>t(`expired`)}>Load expired</button>
						<button type="button" @click=${()=>n()}>Fail</button>
						<button type="button" class="tonal" @click=${()=>this.model.set(Ir())}>Start over</button>
					</div>
					<p class="demo-bind-mirror">plan: <code>${String(zr(()=>e.plan.get()))}</code></p>
					<p class="demo-bind-mirror">plan.check: <code>${Lr(e.plan.check)}</code></p>
					<p class="demo-bind-mirror">form.check: <code>${Lr(e.check)}</code></p>

					<div class="demo-actions">
						<button type="button" ?disabled=${!e.check.valid.get()}>Submit</button>
					</div>
				</section>
			`}}};Pr=Sr(Fr),Rr=Dr(Pr,0,`DemoBindAsyncSourceSection`,Nr,Rr),Er(Pr,1,Rr);function zr(e){try{return e()}catch(e){return`throws: ${e.message}`}}var Br=Object.create,Vr=Object.defineProperty,Hr=Object.getOwnPropertyDescriptor,Ur=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),W=e=>{throw TypeError(e)},Wr=(e,t,n)=>t in e?Vr(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Gr=(e,t)=>Vr(e,`name`,{value:t,configurable:!0}),Kr=e=>[,,,Br(e?.[Ur(`metadata`)]??null)],qr=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],G=e=>e!==void 0&&typeof e!=`function`?W(`Function expected`):e,Jr=(e,t,n,r,i)=>({kind:qr[e],name:t,metadata:r,addInitializer:e=>n._?W(`Already initialized`):i.push(G(e||null))}),Yr=(e,t)=>Wr(t,Ur(`metadata`),e[3]),Xr=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Zr=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=qr[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Hr(d<4?i:{get[n](){return ei(this,a)},set[n](e){return ti(this,a,e)}},n));d?p&&d<4&&Gr(a,(d>2?`set `:d>1?`get `:``)+n):Gr(i,n);for(var y=r.length-1;y>=0;y--)l=Jr(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>$r(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?ei:ni)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>ti(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?G(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?W(`Object expected`):(G(o=s.get)&&(v.get=o),G(o=s.set)&&(v.set=o),G(o=s.init)&&g.unshift(o));return d||Yr(e,i),v&&Vr(i,n,v),p?d^4?a:v:i},Qr=(e,t,n)=>t.has(e)||W(`Cannot `+n),$r=(e,t)=>Object(t)===t?e.has(t):W(`Cannot use the "in" operator on this value`),ei=(e,t,n)=>(Qr(e,t,`read from private field`),n?n.call(e):t.get(e)),ti=(e,t,n,r)=>(Qr(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),ni=(e,t,n)=>(Qr(e,t,`access private method`),n),ri,ii,ai,K=s({tags:[`ab`],labels:{en:`Hello`,de:``},profile:{name:``,age:5}}).with(c);K.tags.check.eachValidators.set([h(`Tag is empty`),ne(3)]),K.labels.check.eachValidators.set([h(`Label is empty`)]),K.profile.check.fields({name:[h(`Name is required`),ne(3)],age:[e=>e>=18?void 0:{flag:a.rangeUnderflow,message:`Must be 18 or older`}]});var oi=1,si=(e,t,n)=>p`
	<div style="border: 1px solid var(--outline, #cfcfcf); border-radius: 8px; padding: 12px 16px; margin: 12px 0">
		<div style="font-weight: 600">${e}</div>
		<small style="opacity: .6; display: block; margin-bottom: 8px">${t}</small>
		${n}
	</div>
`,ci=e=>p`<small style="color: var(--danger, #c62828); min-height: 1.2em; display: block">${e.check.errors.get()[0]?.message??``}</small>`;ri=[t(`demo-bind-parent-kept-validation-rule-section`)];var li=class extends (ai=n){template(){return()=>{let e=K.tags.check.valid.get()&&K.labels.check.valid.get()&&K.profile.check.valid.get();return p`
				<section class="demo-bind-block" id="parent-kept-validation-rule">
					<h2>Rules kept on the parent</h2>
	
					${si(`array.check.eachValidators`,`Every tag needs 3+ characters, also new ones.`,p`
					${K.tags.deep().map((e,t)=>p`
						<label class="demo-bind-field">
							Tag ${t+1}
							<input type="text" .value=${u(K.tags.at(t))} />
							<button type="button" class="tonal" @click=${()=>K.tags.splice(t,1)}>remove</button>
						</label>
						${ci(K.tags.at(t))}
					`)}
					<div class="demo-actions">
						<button type="button" class="tonal" @click=${()=>K.tags.push(``)}>add tag</button>
					</div>`)}
	
					${si(`object.check.eachValidators`,`Every label is required, also new languages.`,p`
					${Object.keys(K.labels.deep()).map(e=>p`
						<label class="demo-bind-field">
							${e}
							<input type="text" .value=${u(K.labels[e])} />
						</label>
						${ci(K.labels[e])}
					`)}
					<div class="demo-actions">
						<button type="button" class="tonal" @click=${()=>K.labels.set({[`lang${oi++}`]:``})}>add language</button>
					</div>`)}
	
					${si(`object.check.fields`,`A different rule per key, set in one call.`,p`
					<label class="demo-bind-field">
						Name
						<input type="text" .value=${u(K.profile.name)} />
					</label>
					${ci(K.profile.name)}
					<label class="demo-bind-field">
						Age
						<input type="number" .value=${u(K.profile.age)} />
					</label>
					${ci(K.profile.age)}`)}
	
					<div class="demo-actions">
						<button type="button" ?disabled=${!e}>Save</button>
					</div>
				</section>
			`}}};ii=Kr(ai),li=Zr(ii,0,`DemoBindParentKeptValidationRuleSection`,ri,li),Xr(ii,1,li);var ui=Object.create,di=Object.defineProperty,fi=Object.getOwnPropertyDescriptor,pi=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),q=e=>{throw TypeError(e)},mi=(e,t,n)=>t in e?di(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,hi=(e,t)=>di(e,`name`,{value:t,configurable:!0}),gi=e=>[,,,ui(e?.[pi(`metadata`)]??null)],_i=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],J=e=>e!==void 0&&typeof e!=`function`?q(`Function expected`):e,vi=(e,t,n,r,i)=>({kind:_i[e],name:t,metadata:r,addInitializer:e=>n._?q(`Already initialized`):i.push(J(e||null))}),yi=(e,t)=>mi(t,pi(`metadata`),e[3]),bi=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},xi=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=_i[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&fi(d<4?i:{get[n](){return wi(this,a)},set[n](e){return Ti(this,a,e)}},n));d?p&&d<4&&hi(a,(d>2?`set `:d>1?`get `:``)+n):hi(i,n);for(var y=r.length-1;y>=0;y--)l=vi(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Ci(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?wi:Ei)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Ti(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?J(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?q(`Object expected`):(J(o=s.get)&&(v.get=o),J(o=s.set)&&(v.set=o),J(o=s.init)&&g.unshift(o));return d||yi(e,i),v&&di(i,n,v),p?d^4?a:v:i},Si=(e,t,n)=>t.has(e)||q(`Cannot `+n),Ci=(e,t)=>Object(t)===t?e.has(t):q(`Cannot use the "in" operator on this value`),wi=(e,t,n)=>(Si(e,t,`read from private field`),n?n.call(e):t.get(e)),Ti=(e,t,n,r)=>(Si(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ei=(e,t,n)=>(Si(e,t,`access private method`),n),Di,Oi,ki,Y=s({account:{email:`ada@example.com`,name:`Ada`},address:{city:`London`,notes:``}}).with(c).with(f);Y.account.email.check.validators.set([e=>String(e).includes(`@`)?void 0:{flag:a.typeMismatch,message:`Not an email`}]),Y.account.name.check.validators.set([e=>e?void 0:{flag:a.valueMissing,message:`Name is required`}]);var Ai=e=>e?`yes`:`no`;function X(t,n,r){let i=n.formUi;return p`
		<tr class="depth-${r}">
			<th scope="row">${t}</th>
			<td><input type="checkbox" aria-label="${t} readonly" .checked=${e(i.readonly.own)} /></td>
			<td><input type="checkbox" aria-label="${t} disabled" .checked=${e(i.disabled.own)} /></td>
			<td><code>${Ai(i.readonly.get())}</code></td>
			<td><code>${Ai(i.disabled.get())}</code></td>
			<td><code>${Ai(i.touched.own.get())}</code></td>
			<td><code>${Ai(i.touched.get())}</code></td>
		</tr>
	`}Di=[t(`demo-bind-form-ui-section`)];var ji=class extends (ki=n){static styles=m`
		.demo-bind-mirror {
			margin: 0.5rem 0 0;
			font-size: 0.875rem;
		}

		.demo-bind-flags-table {
			border-collapse: collapse;
			width: 100%;
			max-width: 42rem;
			font-variant-numeric: tabular-nums;
		}

		.demo-bind-flags-table :is(th, td) {
			padding: 0.4rem 0.65rem;
			border-bottom: 1px solid var(--std-sys-color-outline-variant);
			text-align: center;
			vertical-align: middle;
		}

		.demo-bind-flags-table thead th {
			font-weight: 500;
			font-size: 0.8125rem;
			color: var(--std-sys-color-on-surface-variant);
			border-bottom-width: 2px;
		}

		.demo-bind-flags-table tbody th[scope='row'] {
			text-align: left;
			font-weight: 500;
			color: var(--std-sys-color-on-surface);
			background: var(--std-sys-color-surface-container-lowest);
		}

		.demo-bind-flags-table tr.depth-0 th[scope='row'] {
			font-weight: 600;
		}

		.demo-bind-flags-table tr.depth-1 th[scope='row'] {
			padding-left: 1.35rem;
			border-top: 1px solid var(--std-sys-color-outline-variant);
		}

		.demo-bind-flags-table tr.depth-2 th[scope='row'] {
			padding-left: 2.5rem;
			font-weight: 400;
			font-size: 0.8125rem;
			color: var(--std-sys-color-on-surface-variant);
		}

		/* Interleaved column bands: own flags · effective · touched */
		.demo-bind-flags-table :is(th, td):nth-child(2),
		.demo-bind-flags-table :is(th, td):nth-child(3),
		.demo-bind-flags-table :is(th, td):nth-child(6),
		.demo-bind-flags-table :is(th, td):nth-child(7) {
			background: color-mix(in srgb, var(--std-sys-color-secondary-container) 42%, transparent);
		}

		.demo-bind-flags-table :is(th, td):nth-child(4),
		.demo-bind-flags-table :is(th, td):nth-child(5) {
			background: color-mix(in srgb, var(--std-sys-color-tertiary-container) 38%, transparent);
		}

		.demo-bind-flags-table td input[type='checkbox'] {
			display: block;
			margin: 0 auto;
		}

		input:read-only,
		textarea:read-only {
			background-color: var(--std-sys-color-surface-container-high);
			color: var(--std-sys-color-on-surface-variant);
		}

		input:disabled,
		textarea:disabled {
			opacity: 0.65;
			cursor: not-allowed;
		}
	`;template(){return()=>p`
				<section class="demo-bind-block" id="form-ui">
					<h2>Form UI: touched, readonly, disabled</h2>
					<p class="desc">
						<code>formUi</code> keeps the flags on the state; <code>formBind()</code> shows them on the
						bound element (<code>readOnly</code> / <code>disabled</code>, <code>aria-*</code>, and
						<code>[data-touched]</code> for the error outline). Tick a box on the <em>account</em> row: both
						account fields follow, <em>address</em> does not.
					</p>
	
					<form @submit=${e=>{e.preventDefault(),Y.formUi.touchAll()}}>
						<fieldset class="demo-bind-field">
							<legend>account</legend>
							<label class="demo-bind-field">
								Email
								<input type="text" .value=${u(Y.account.email)} />
							</label>
							<label class="demo-bind-field">
								Name
								<input type="text" .value=${u(Y.account.name)} />
							</label>
						</fieldset>
	
						<fieldset class="demo-bind-field">
							<legend>address</legend>
							<label class="demo-bind-field">
								City
								<input type="text" .value=${u(Y.address.city)} />
							</label>
							<label class="demo-bind-field">
								Notes (textarea)
								<textarea .value=${u(Y.address.notes)}></textarea>
							</label>
						</fieldset>
	
						<div class="demo-actions">
							<button type="submit">Submit (touchAll)</button>
							<button type="button" class="tonal" @click=${()=>Y.formUi.untouchAll()}>untouchAll()</button>
							<button type="button" class="tonal" @click=${()=>Y.account.name.set(``)}>clear name (invalid)</button>
						</div>
					</form>
	
					<h3>State flags</h3>
					<table class="demo-bind-mirror demo-bind-flags-table">
						<colgroup>
							<col class="band-label" />
							<col span="2" class="band-a" />
							<col span="2" class="band-b" />
							<col span="2" class="band-a" />
						</colgroup>
						<thead>
							<tr>
								<th></th><th>readonly.own</th><th>disabled.own</th>
								<th>readonly()</th><th>disabled()</th><th>touched.own</th><th>touched()</th>
							</tr>
						</thead>
						<tbody>
							${X(`form (root)`,Y,0)}
							${X(`account`,Y.account,1)}
							${X(`account.email`,Y.account.email,2)}
							${X(`account.name`,Y.account.name,2)}
							${X(`address`,Y.address,1)}
							${X(`address.city`,Y.address.city,2)}
							${X(`address.notes`,Y.address.notes,2)}
						</tbody>
					</table>
					<p class="desc">
						Focus a field and tab away: its <code>touched.own</code> turns on and the invalid outline appears.
						<code>touched()</code> on a parent is true as soon as one member is touched, while its
						<code>touched.own</code> stays off.
					</p>
				</section>
			`}};Oi=gi(ki),ji=xi(Oi,0,`DemoBindFormUiSection`,Di,ji),bi(Oi,1,ji);var Mi=Object.create,Ni=Object.defineProperty,Pi=Object.getOwnPropertyDescriptor,Fi=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),Z=e=>{throw TypeError(e)},Ii=(e,t,n)=>t in e?Ni(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,Li=(e,t)=>Ni(e,`name`,{value:t,configurable:!0}),Ri=e=>[,,,Mi(e?.[Fi(`metadata`)]??null)],zi=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],Q=e=>e!==void 0&&typeof e!=`function`?Z(`Function expected`):e,Bi=(e,t,n,r,i)=>({kind:zi[e],name:t,metadata:r,addInitializer:e=>n._?Z(`Already initialized`):i.push(Q(e||null))}),Vi=(e,t)=>Ii(t,Fi(`metadata`),e[3]),Hi=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Ui=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=zi[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&Pi(d<4?i:{get[n](){return Ki(this,a)},set[n](e){return qi(this,a,e)}},n));d?p&&d<4&&Li(a,(d>2?`set `:d>1?`get `:``)+n):Li(i,n);for(var y=r.length-1;y>=0;y--)l=Bi(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Gi(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?Ki:Ji)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>qi(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?Q(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?Z(`Object expected`):(Q(o=s.get)&&(v.get=o),Q(o=s.set)&&(v.set=o),Q(o=s.init)&&g.unshift(o));return d||Vi(e,i),v&&Ni(i,n,v),p?d^4?a:v:i},Wi=(e,t,n)=>t.has(e)||Z(`Cannot `+n),Gi=(e,t)=>Object(t)===t?e.has(t):Z(`Cannot use the "in" operator on this value`),Ki=(e,t,n)=>(Wi(e,t,`read from private field`),n?n.call(e):t.get(e)),qi=(e,t,n,r)=>(Wi(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Ji=(e,t,n)=>(Wi(e,t,`access private method`),n),Yi,Xi,Zi,$=s({name:`Ada`,email:`ada@example.com`}).with(c).with(d).with(f);$.name.check.validators.set([h(`Name is required`),ne(3)]),$.email.check.validators.set([h(`Email is required`),y(),l(async(e,{abortSignal:t})=>(await new Promise(e=>setTimeout(e,900)),t.aborted?null:e===`taken@example.com`?{flag:a.customError,message:`Already registered`}:null),{debounce:300})]);var Qi=[{id:`flags-name`,label:`Name`},{id:`flags-email`,label:`Email`}],$i=[`data-touched`,`data-dirty`,`data-pending`,`aria-invalid`,`aria-required`,`aria-busy`],ea=[`:invalid`,`[data-touched]:invalid`],ta=i(0);Yi=[t(`demo-bind-form-flags-section`)];var na=class extends (Zi=n){static styles=m`
		.demo-flags-error {
			display: block;
			min-height: 1.25rem;
			font-size: 0.8125rem;
			color: #b3261e;
		}

		/* aria-errormessage text is always in the DOM; show it only after touched */
		input:not([data-touched]) + .demo-flags-error {
			visibility: hidden;
		}

		/* an async check is running */
		input[data-pending] {
			outline: 2px dashed var(--std-sys-color-primary);
			cursor: progress;
		}

		/* edited since the initial value */
		input[data-dirty] {
			border-left: 4px solid var(--std-sys-color-tertiary);
		}

		.demo-flags-scroll {
			overflow-x: auto;
		}

		.demo-flags-table {
			border-collapse: collapse;
			font-size: 0.8125rem;
			margin-top: 0.75rem;
		}

		.demo-flags-table :is(th, td) {
			padding: 0.35rem 0.65rem;
			border-bottom: 1px solid var(--std-sys-color-outline-variant);
			text-align: center;
		}

		.demo-flags-table tbody th {
			text-align: left;
			font-weight: 500;
		}

		.demo-flags-table td.on code {
			font-weight: 700;
			color: var(--std-sys-color-primary);
		}
	`;#e;firstUpdated(){let e=()=>ta.set(ta.peek()+1);this.#e=new MutationObserver(e);for(let{id:e}of Qi){let t=this.renderRoot.querySelector(`#${e}`);t&&this.#e.observe(t,{attributes:!0})}e()}disconnect(){this.#e?.disconnect()}#t(e){let t=this.renderRoot.querySelector(`#${e.id}`);return p`
			<tr>
				<th scope="row">${e.label}</th>
				${$i.map(e=>{let n=t?.getAttribute(e);return p`<td class=${n==null?``:`on`}><code>${n==null?`-`:n||`present`}</code></td>`})}
				${ea.map(e=>{let n=t?.matches(e)??!1;return p`<td class=${n?`on`:``}><code>${n?`matches`:`-`}</code></td>`})}
			</tr>
		`}template(){return()=>(ta.get(),p`
				<section class="demo-bind-block" id="form-flags">
					<h2>Form flags and aria</h2>
					<p class="desc">
						Everything below is set by <code>formBind()</code> from the state. Edit a field (<code>dirty</code>),
						tab away (<code>touched</code>), or type <code>taken@example.com</code> in Email to see
						<code>pending</code> while the async check runs, then <code>aria-invalid</code> and the error text.
					</p>
	
					<form novalidate @submit=${e=>{e.preventDefault(),$.formUi.touchAll()}}>
						<label class="demo-bind-field">
							Name
							<input id="flags-name" type="text" aria-errormessage="flags-name-error" .value=${u($.name)} />
							<span id="flags-name-error" class="demo-flags-error"></span>
						</label>
						<label class="demo-bind-field">
							Email
							<input id="flags-email" type="text" aria-errormessage="flags-email-error" .value=${u($.email)} />
							<span id="flags-email-error" class="demo-flags-error"></span>
						</label>
	
						<div class="demo-actions">
							<button type="submit">Submit (touchAll)</button>
							<button type="button" class="tonal" @click=${()=>$.formUi.untouchAll()}>untouchAll()</button>
							<button
								type="button"
								class="tonal"
								@click=${()=>{$.name.changes.reset($.name.peek()),$.email.changes.reset($.email.peek())}}
							>
								Mark as saved (reset)
							</button>
						</div>
					</form>
	
					<h3>Attributes and pseudo-classes on the inputs</h3>
					<div class="demo-flags-scroll">
					<table class="demo-flags-table">
						<thead>
							<tr>
								<th></th>
								${$i.map(e=>p`<th><code>${e}</code></th>`)}
								${ea.map(e=>p`<th><code>${e}</code></th>`)}
							</tr>
						</thead>
						<tbody>
							${Qi.map(e=>this.#t(e))}
						</tbody>
					</table>
					</div>
					<p class="desc">
						<code>:invalid</code> is on as soon as the state has errors (it comes from the constraint validation
						<code>formBind</code> fills), while <code>[data-touched]:invalid</code> waits for the user, which is
						what the red outline uses.
					</p>
					<p class="desc">
						<code>aria-required</code> comes from the <code>required()</code> validator, not from the native
						<code>required</code> attribute, so the browser adds no second error.
					</p>
				</section>
			`)}};Xi=Ri(Zi),na=Ui(Xi,0,`DemoBindFormFlagsSection`,Yi,na),Hi(Xi,1,na);var ra=`// Two-way bind on native form controls: .value, .checked, programmatic reset, re-render while typing.\r
import { bind, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
@tag('demo-bind-form-section')\r
export class DemoBindFormSection extends UIElement {\r
	readonly search = store('hello');\r
	readonly agreed = store(false);\r
	readonly renderPasses = store(0);\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section class="demo-bind-block" id="form">\r
					<h2>Native form controls</h2>\r
					<p class="desc">\r
						<code>bind()</code> replaces <code>.value</code> + <code>@input</code>. Edits update the\r
						bound signal; other re-renders should not stomp the field while values stay in sync.\r
					</p>\r
					<label class="demo-bind-field">\r
						Text\r
						<input .value=\${bind(this.search)} type="text" />\r
					</label>\r
					<p class="demo-bind-mirror">Model: <code>\${this.search.get()}</code></p>\r
					<label class="demo-bind-field demo-bind-field--inline">\r
						<input type="checkbox" .checked=\${bind(this.agreed)} />\r
						I agree\r
					</label>\r
					<p class="demo-bind-mirror">Agreed: <code>\${String(this.agreed.get())}</code></p>\r
					<div class="demo-actions">\r
						<button type="button" @click=\${() => this.search.set('')}>clear query from model</button>\r
						<button type="button" class="tonal" @click=\${() => this.renderPasses.update(n => n + 1)}>\r
							bump render counter (\${this.renderPasses.get()})\r
						</button>\r
					</div>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,ia=`// Custom element property + default \`level-change\` event.\r
import { bind, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import './knob-control.js';\r
import './signal-knob-control.js';\r
\r
@tag('demo-bind-custom-section')\r
export class DemoBindCustomSection extends UIElement {\r
	level = store(2);\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section class="demo-bind-block" id="custom">\r
					<h2>Custom <code>.level</code></h2>\r
					<p class="desc">\r
						<code>&lt;demo-bind-knob&gt;</code> updates <code>.level</code> and bubbles\r
						<code>level-change</code> (the default for a property named <code>level</code>).\r
					</p>\r
					<demo-bind-knob .level=\${bind(this.level)}></demo-bind-knob>\r
					<p class="demo-bind-mirror">Parent <code>store()</code> level: <code>\${this.level.get()}</code></p>\r
					<h3>State property</h3>\r
					<p class="desc">\r
						<code>&lt;demo-bind-signal-knob&gt;</code> exposes <code>.level</code> as a <code>store()</code>;\r
						<code>bind()</code> reads it with <code>()</code> and writes it with <code>.set()</code>.\r
					</p>\r
					<demo-bind-signal-knob .level=\${bind(this.level)}></demo-bind-signal-knob>\r
					<div class="demo-actions">\r
						<button type="button" @click=\${() => this.level.set(0)}>set parent level to 0</button>\r
						<button type="button" class="tonal" @click=\${() => this.level.update(n => n + 5)}>parent +5</button>\r
					</div>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,aa=`// Toy control for the bind demo: exposes \`.level\` and emits \`level-change\` on user edits only.\r
import { tag } from '@std-ui/core';\r
\r
@tag('demo-bind-knob')\r
export class DemoBindKnob extends HTMLElement {\r
	#level = 0;\r
	#readout: HTMLElement | null = null;\r
\r
	get level(): number {\r
		return this.#level;\r
	}\r
\r
	set level(v: number) {\r
		const next = Number(v);\r
		if (Number.isNaN(next)) return;\r
		this.#level = next;\r
		this.#paint();\r
	}\r
\r
	connectedCallback(): void {\r
		if (this.childElementCount > 0) return;\r
		const down = document.createElement('button');\r
		down.type = 'button';\r
		down.textContent = '−';\r
		const up = document.createElement('button');\r
		up.type = 'button';\r
		up.textContent = '+';\r
		this.#readout = document.createElement('span');\r
		this.#readout.className = 'demo-bind-knob__readout';\r
		down.addEventListener('click', () => this.#bump(-1));\r
		up.addEventListener('click', () => this.#bump(1));\r
		this.append(down, this.#readout, up);\r
		this.#paint();\r
	}\r
\r
	#bump(delta: number): void {\r
		this.#level += delta;\r
		this.#paint();\r
		this.dispatchEvent(new Event('level-change', { bubbles: true }));\r
	}\r
\r
	#paint(): void {\r
		if (this.#readout) this.#readout.textContent = \`level \${this.#level}\`;\r
	}\r
}\r
`,oa=`// Toy control whose \`.level\` property is itself a \`store()\` signal; \`bind()\` reads it by calling it\r
// and writes it with \`.set()\`. Emits \`level-change\` on user edits only.\r
import { t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
\r
@tag('demo-bind-signal-knob')\r
export class DemoBindSignalKnob extends UIElement {\r
	level = store(0);\r
\r
	#bump(delta: number): void {\r
		this.level.update(n => n + delta);\r
		this.dispatchEvent(new Event('level-change', { bubbles: true }));\r
	}\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<button type="button" @click=\${() => this.#bump(-1)}>−</button>\r
				<span class="demo-bind-knob__readout">level \${this.level.get()}</span>\r
				<button type="button" @click=\${() => this.#bump(1)}>+</button>\r
			\`;\r
		};\r
	}\r
}\r
`,sa=`// bind() on a custom element whose change event is not the default: \`bind(state, { event })\`.\r
import { bind, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import './swatch-control.js';\r
\r
@tag('demo-bind-custom-event-section')\r
export class DemoBindCustomEventSection extends UIElement {\r
	color = store('seagreen');\r
	lastEvent = store('(none yet)');\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section class="demo-bind-block" id="custom-event">\r
					<h2>Custom event</h2>\r
					<p class="desc">\r
						<code>&lt;demo-bind-swatch&gt;</code> has a <code>.color</code> property but fires\r
						<code>swatch-picked</code>, not the default <code>color-change</code>. Pass\r
						<code>{ event: 'swatch-picked' }</code> to <code>bind()</code>.\r
					</p>\r
					<demo-bind-swatch\r
						.color=\${bind(this.color, { event: 'swatch-picked' })}\r
						@swatch-picked=\${(e: Event) => this.lastEvent.set(String((e as CustomEvent).detail))}\r
					></demo-bind-swatch>\r
					<p class="demo-bind-mirror">Model: <code>\${this.color.get()}</code></p>\r
					<p class="demo-bind-mirror">Last <code>swatch-picked</code> detail: <code>\${this.lastEvent.get()}</code></p>\r
					<div class="demo-actions">\r
						<button type="button" @click=\${() => this.color.set('tomato')}>set model to tomato</button>\r
						<button type="button" class="tonal" @click=\${() => this.color.set('royalblue')}>set model to royalblue</button>\r
					</div>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,ca=`// Toy control for the bind demo: exposes \`.color\` but emits a non-default \`swatch-picked\` event.
import { tag } from '@std-ui/core';

const COLORS = ['tomato', 'gold', 'seagreen', 'royalblue'];

@tag('demo-bind-swatch')
export class DemoBindSwatch extends HTMLElement {
	#color = COLORS[0];
	#buttons: HTMLButtonElement[] = [];

	get color(): string {
		return this.#color;
	}

	set color(v: string) {
		this.#color = String(v);
		this.#paint();
	}

	connectedCallback(): void {
		if (this.childElementCount > 0) return;
		for (const c of COLORS) {
			const b = document.createElement('button');
			b.type = 'button';
			b.title = c;
			b.style.cssText = \`background:\${c};width:1.5rem;height:1.5rem;border-radius:50%;margin-right:.25rem\`;
			b.addEventListener('click', () => {
				this.#color = c;
				this.#paint();
				this.dispatchEvent(new CustomEvent('swatch-picked', { bubbles: true, detail: c }));
			});
			this.#buttons.push(b);
			this.append(b);
		}
		this.#paint();
	}

	#paint(): void {
		for (const b of this.#buttons) {
			b.style.outline = b.title === this.#color ? '2px solid currentColor' : 'none';
		}
	}
}
`,la=`// formBind() = bind() + form UI: it mirrors a state's validator errors into the element's constraint\r
// validation, and shows the state's \`formUi\` (touched / readonly / disabled) on the element.\r
// Three targets: native controls, a plain FormElement (merged state) and a FormGroup (routed to inner controls).\r
import { t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { check, flags, formBind, formUi } from '@std-ui/ext';\r
import './range-control.js';\r
import './merged-control.js';\r
\r
const required = (message: string) => (v: unknown) => (v ? undefined : { flag: flags.valueMissing, message });\r
\r
const form = formUi(check(store({ name: '', age: 5 })));\r
form.name.check.validators.set([\r
	required('Name is required'),\r
	v => (String(v).length >= 3 ? undefined : { flag: flags.tooShort, message: 'At least 3 characters' }),\r
]);\r
form.age.check.validators.set([\r
	v => (v >= 2 && v <= 8 ? undefined : { flag: flags.rangeOverflow, message: 'Age must be between 2 and 8' }),\r
]);\r
\r
const range = formUi(check(store({ start: '', end: '' })));\r
range.start.check.validators.set([required('Start required')]);\r
range.end.check.validators.set([required('End required')]);\r
\r
const person = formUi(check(store({ first: '', last: '' })));\r
person.first.check.validators.set([required('First name required')]);\r
person.last.check.validators.set([required('Last name required')]);\r
\r
const errorsOf = (node: { check: { errors: { get(): { message: string }[] } } }) =>\r
	node.check.errors.get().map(e => e.message).join(', ') || 'none';\r
\r
type Validatable = HTMLElement & { checkValidity(): boolean; reportValidity(): boolean; validationMessage: string; validity: ValidityState };\r
\r
@tag('demo-bind-validation-section')\r
export class DemoBindValidationSection extends UIElement {\r
	/** Snapshot of an element's validity, rendered under it (host \`validationMessage\` shows the grouped format). */\r
	readonly status = store('');\r
\r
	#snapshot(selector: string): void {\r
		const el = this.querySelector<Validatable>(selector);\r
		if (!el) return;\r
		const validity = Object.keys(ValidityState.prototype).filter(k => k !== 'valid' && (el.validity as never)[k]);\r
		this.status.set([\r
			\`checkValidity(): \${el.checkValidity()}\`,\r
			\`flags: \${validity.join(', ') || '(none)'}\`,\r
			\`validationMessage:\`,\r
			el.validationMessage || '(empty)',\r
		].join('\\n'));\r
	}\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section class="demo-bind-block" id="validation">\r
					<h2>Validation</h2>\r
					<p class="desc">\r
						When the bound state has validators, <code>formBind()</code> copies its errors onto the target's\r
						constraint validation: <code>:invalid</code>, <code>validity</code>, <code>validationMessage</code>,\r
						<code>checkValidity()</code> and form submission follow the model. Plain <code>bind()</code> only\r
						syncs the value; for touched, readonly and disabled see the <em>Form UI</em> demo below.\r
					</p>\r
	\r
					<h3>1. Native controls</h3>\r
					<p class="desc">Only <code>customError</code> is available to script; the message carries the detail.</p>\r
					<label class="demo-bind-field">\r
						Name\r
						<input type="text" .value=\${formBind(form.name)} />\r
					</label>\r
					<p class="demo-bind-mirror">Errors: <code>\${errorsOf(form.name)}</code></p>\r
					<label class="demo-bind-field">\r
						Age\r
						<input type="number" .value=\${formBind(form.age)} />\r
					</label>\r
					<p class="demo-bind-mirror">Errors: <code>\${errorsOf(form.age)}</code></p>\r
					<div class="demo-actions">\r
						<button type="button" @click=\${() => form.name.set('')}>clear name from model</button>\r
						<button type="button" class="tonal" @click=\${() => alert(\r
							[...this.querySelectorAll<HTMLInputElement>('input[type=text]:not([data-field]), input[type=number]')]\r
								.map(i => i.checkValidity() ? 'valid' : i.validationMessage).join('\\n'))}>\r
							checkValidity()\r
						</button>\r
					</div>\r
	\r
					<h3>2. FormElement: errors merged into one store</h3>\r
					<p class="desc">\r
						Both <code>.first</code> and <code>.last</code> report into the same host. The real flags\r
						(<code>valueMissing</code>…) are unioned, messages are grouped per property, and the single\r
						anchor is <code>validationAnchor</code> (the error icon on the right, shown once the host is touched\r
						and invalid). Fill only one: the host stays invalid for the other.\r
					</p>\r
					<demo-bind-merged id="merged" .first=\${formBind(person.first)} .last=\${formBind(person.last)}></demo-bind-merged>\r
					<p class="demo-bind-mirror">first: <code>\${errorsOf(person.first)}</code> · last: <code>\${errorsOf(person.last)}</code></p>\r
					<div class="demo-actions">\r
						<button type="button" class="tonal" @click=\${() => this.#snapshot('#merged')}>inspect host validity</button>\r
						<button type="button" class="tonal" @click=\${() => this.querySelector<Validatable>('#merged')?.reportValidity()}>reportValidity()</button>\r
					</div>\r
	\r
					<h3>3. FormGroup: errors routed to inner controls</h3>\r
					<p class="desc">\r
						<code>validationErrorTarget(property)</code> links each bound property to the inner input that owns\r
						it. Each input gets its own validity and bubble; the host itself stays valid. Fill only\r
						<em>end</em>: <em>start</em> stays invalid. <code>reportValidity()</code> fires\r
						<code>invalid</code> on every routed input (both messages show) and leaves the bubble on the first.\r
					</p>\r
					<demo-bind-range id="range" .start=\${formBind(range.start)} .end=\${formBind(range.end)}></demo-bind-range>\r
					<p class="demo-bind-mirror">start: <code>\${errorsOf(range.start)}</code> · end: <code>\${errorsOf(range.end)}</code></p>\r
					<div class="demo-actions">\r
						<button type="button" class="tonal" @click=\${() => this.#snapshot('#range')}>inspect host validity</button>\r
						<button type="button" class="tonal" @click=\${() => this.querySelector<Validatable>('#range')?.reportValidity()}>reportValidity()</button>\r
					</div>\r
	\r
					<pre class="demo-bind-mirror">\${this.status.get() || 'Press “inspect host validity” to see flags and message.'}</pre>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,ua=`// Conditional validation in a small order form. Nothing to read: click the switches and watch the\r
// errors and the Submit button react.\r
//   VAT        when(isCompany, ...)             rules apply only for companies\r
//   Email      check.validators.enabled                    validated only while "Notify me" is on\r
//   Address    formUi.disabled                  a disabled input is not validated\r
// All three are configured in one call with \`form.check.fields({...})\`.\r
import { t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { check, formBind, formUi, minLength, pattern, required, when } from '@std-ui/ext';\r
\r
const form = store({ vat: '', email: '', address: '' }).with(check).with(formUi);\r
const isCompany = store(false);\r
\r
// FEATURE 4: check.fields({...}) sets the rules of several members in one call (here for all\r
// three fields), instead of \`form.vat.check.validators.set(...)\` for each.\r
form.check.fields({\r
	// FEATURE 1: when(condition, validators). The rules run only while \`condition()\` is true; any\r
	// signal or \`() => boolean\` works. Flipping it re-evaluates errors / valid automatically.\r
	vat: [\r
		when(isCompany, [\r
			required<string>('VAT number is required'),\r
			minLength<string>(8),\r
			pattern(/^[A-Z]{2}/, 'Must start with 2 capital letters, e.g. DE123456789'),\r
		]),\r
	],\r
	// FEATURE 2 (below): node.check.validators.enabled switches ALL of one node's own validators on/off.\r
	email: [required<string>('Email is required'), pattern(/@/, 'Not an email address')],\r
	address: [required<string>('Address is required')],\r
});\r
form.email.check.validators.enabled.set(false); // off until "Notify me" is ticked\r
\r
// FEATURE 3: formUi.disabled. A node disabled in its form UI (or under a disabled parent) is not\r
// validated, like a native disabled input. No extra wiring: \`check\` follows the flag.\r
form.address.formUi.disabled.own.set(true);\r
type Node = { check: { errors: { get(): { message: string }[] } } };\r
const error = (node: Node) => node.check.errors.get()[0]?.message ?? '';\r
\r
const toggle = (label: string, checked: boolean, onChange: (on: boolean) => void) =>\r
	t\`<label class="demo-bind-field"><input type="checkbox" .checked=\${checked} @change=\${(e: Event) => onChange((e.target as HTMLInputElement).checked)} /> \${label}</label>\`;\r
\r
/** One sub-demo: a titled box, so each feature reads as its own group. */\r
const card = (title: string, hint: string, body: unknown) => t\`\r
	<div style="border: 1px solid var(--outline, #cfcfcf); border-radius: 8px; padding: 12px 16px; margin: 12px 0">\r
		<div style="font-weight: 600">\${title}</div>\r
		<small style="opacity: .6; display: block; margin-bottom: 8px">\${hint}</small>\r
		\${body}\r
	</div>\r
\`;\r
\r
const fieldError = (node: Node) => t\`<small style="color: var(--danger, #c62828); min-height: 1.2em; display: block">\${error(node)}</small>\`;\r
\r
@tag('demo-bind-conditional-section')\r
export class DemoBindConditionalSection extends UIElement {\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section class="demo-bind-block" id="conditional">\r
					<h2>Conditional validation</h2>\r
	\r
					\${card('when()', 'VAT rules apply only to companies. Switch the type.', t\`\r
					<div class="demo-actions">\r
						<button type="button" class=\${isCompany.get() ? '' : 'tonal'} @click=\${() => isCompany.set(false)}>Personal</button>\r
						<button type="button" class=\${isCompany.get() ? 'tonal' : ''} @click=\${() => isCompany.set(true)}>Company</button>\r
					</div>\r
					<label class="demo-bind-field">\r
						VAT number\${isCompany.get() ? ' *' : ''}\r
						<input type="text" .value=\${formBind(form.vat)} />\r
					</label>\r
					\${fieldError(form.vat)}\`)}\r
	\r
					\${card('check.validators.enabled', 'Email is checked only while this is on.', t\`\r
					\${toggle('Notify me by email', form.email.check.validators.enabled.get(), on => form.email.check.validators.enabled.set(on))}\r
					<label class="demo-bind-field">\r
						Email\r
						<input type="text" .value=\${formBind(form.email)} />\r
					</label>\r
					\${fieldError(form.email)}\`)}\r
	\r
					\${card('formUi.disabled', 'A disabled input is not validated.', t\`\r
					\${toggle('Ship to another address', !form.address.formUi.disabled.own.get(), on => form.address.formUi.disabled.own.set(!on))}\r
					<label class="demo-bind-field">\r
						Address\r
						<input type="text" .value=\${formBind(form.address)} />\r
					</label>\r
					\${fieldError(form.address)}\`)}\r
	\r
					<div class="demo-actions">\r
						<button type="button" ?disabled=\${!form.check.valid.get()}>Submit</button>\r
					</div>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,da=`// A value that arrives later (a promise / observable) behaves like any checked node. \`toStore(source)\` carries a
// source-only \`plan.check\` (errors / pending / valid, never throws); \`check()\` upgrades that same object, so the
// same path then also holds the validators, and the parent form aggregates it. Nothing to read: use the three
// buttons to play the server, then watch the status lines and the Submit button.
//   Load free / Load expired   the source emits; the validator on \`plan\` runs on the value
//   Fail                       the source errors: no throw, one customError, \`valid\` stays false (terminal)
//   Start over                 builds a fresh source
import { state, subtle, t, tag, UIElement } from '@std-ui/core';
import { check, flags, formBind, required, store, toStore } from '@std-ui/ext';

interface Observer { next?(value: string): void; error?(error: unknown): void }

function makeModel() {
	let observer: Observer = {};
	const feed = {
		subscribe(o: Observer) {
			observer = o;
			return { unsubscribe() {} };
		},
	};
	// A source node has no setter, so the plan is a read-only member of the tree.
	const plan = toStore(feed, { initialValue: '' });
	const form = check(store({ name: '', plan }));
	form.name.check.validators.set([required<string>('Name is required')]);
	form.plan.check.validators.set([(v: string) => (v === 'expired' ? { flag: flags.customError, message: 'Plan is expired' } : undefined)]);	return { form, emit: (v: string) => observer.next?.(v), fail: () => observer.error?.(new Error('Server unreachable')) };
}

const status = (c: { errors: { get(): { message: string }[] }; pending: { get(): boolean }; valid: { get(): boolean } }) =>
	\`pending: \${c.pending.get()}  valid: \${c.valid.get()}  errors: \${c.errors.get().map(e => e.message).join(', ') || 'none'}\`;

@tag('demo-bind-async-source-section')
export class DemoBindAsyncSourceSection extends UIElement {
	// Elements are created while their parent renders (a reactive context), where \`toStore\` refuses to subscribe.
	readonly model = state(subtle.untrack(makeModel));

	protected override template() {
		return () => {
			const { form, emit, fail } = this.model.get();
			return t\`
				<section class="demo-bind-block" id="async-source">
					<h2>Async source: pending and errors</h2>
					<p class="desc">
						<code>plan</code> comes from a source. While it loads it is pending (so the form is not valid), a failure
						is reported as an error instead of throwing, and both bubble up to the form.
					</p>

					<label class="demo-bind-field">
						Name
						<input type="text" .value=\${formBind(form.name)} />
					</label>
					<p class="demo-bind-mirror">name.check: <code>\${status(form.name.check)}</code></p>

					<div class="demo-actions">
						<button type="button" @click=\${() => emit('free')}>Load free</button>
						<button type="button" @click=\${() => emit('expired')}>Load expired</button>
						<button type="button" @click=\${() => fail()}>Fail</button>
						<button type="button" class="tonal" @click=\${() => this.model.set(makeModel())}>Start over</button>
					</div>
					<p class="demo-bind-mirror">plan: <code>\${String(safe(() => form.plan.get()))}</code></p>
					<p class="demo-bind-mirror">plan.check: <code>\${status(form.plan.check)}</code></p>
					<p class="demo-bind-mirror">form.check: <code>\${status(form.check)}</code></p>

					<div class="demo-actions">
						<button type="button" ?disabled=\${!form.check.valid.get()}>Submit</button>
					</div>
				</section>
			\`;
		};
	}
}

/** Reading a failed source's value throws; the status lines above never do. */
function safe<T>(read: () => T): T | string {
	try {
		return read();
	} catch (e) {
		return \`throws: \${(e as Error).message}\`;
	}
}
`,fa=`// Validation rules kept on the PARENT, applied to its members:\r
//   check.eachValidators   one rule set for every member of an array / record-like object\r
//   check.fields({...})    rules per member key, in one call\r
// Existing and later-added members get them; each member reports its own errors and the parent's\r
// \`valid\` includes them.\r
import { t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { check, flags, formBind, minLength, required } from '@std-ui/ext';\r
\r
const form = store({\r
	tags: ['ab'] as string[],\r
	labels: { en: 'Hello', de: '' } as Record<string, string>,\r
	profile: { name: '', age: 5 },\r
}).with(check);\r
\r
// eachValidators on an array: every tag, including ones added later.\r
form.tags.check.eachValidators.set([required<string>('Tag is empty'), minLength<string>(3)]);\r
// eachValidators on an object: every label (language), including languages added later.\r
form.labels.check.eachValidators.set([required<string>('Label is empty')]);\r
// fields: different rules per key, all kept on \`profile\` instead of on each member.\r
form.profile.check.fields({\r
	name: [required<string>('Name is required'), minLength<string>(3)],\r
	age: [v => (v >= 18 ? undefined : { flag: flags.rangeUnderflow, message: 'Must be 18 or older' })],\r
});\r
let nextLang = 1;\r
\r
type Node = { check: { errors: { get(): { message: string }[] } } };\r
/** One sub-demo: a titled box, so each feature reads as its own group. */\r
const card = (title: string, hint: string, body: unknown) => t\`\r
	<div style="border: 1px solid var(--outline, #cfcfcf); border-radius: 8px; padding: 12px 16px; margin: 12px 0">\r
		<div style="font-weight: 600">\${title}</div>\r
		<small style="opacity: .6; display: block; margin-bottom: 8px">\${hint}</small>\r
		\${body}\r
	</div>\r
\`;\r
const fieldError = (node: Node) =>\r
	t\`<small style="color: var(--danger, #c62828); min-height: 1.2em; display: block">\${node.check.errors.get()[0]?.message ?? ''}</small>\`;\r
\r
@tag('demo-bind-parent-kept-validation-rule-section')\r
export class DemoBindParentKeptValidationRuleSection extends UIElement {\r
	protected override template() {\r
		return () => {\r
			const all = form.tags.check.valid.get() && form.labels.check.valid.get() && form.profile.check.valid.get();\r
			return t\`\r
				<section class="demo-bind-block" id="parent-kept-validation-rule">\r
					<h2>Rules kept on the parent</h2>\r
	\r
					\${card('array.check.eachValidators', 'Every tag needs 3+ characters, also new ones.', t\`\r
					\${form.tags.deep().map((_, i) => t\`\r
						<label class="demo-bind-field">\r
							Tag \${i + 1}\r
							<input type="text" .value=\${formBind(form.tags.at(i)!)} />\r
							<button type="button" class="tonal" @click=\${() => form.tags.splice(i, 1)}>remove</button>\r
						</label>\r
						\${fieldError(form.tags.at(i)!)}\r
					\`)}\r
					<div class="demo-actions">\r
						<button type="button" class="tonal" @click=\${() => form.tags.push('')}>add tag</button>\r
					</div>\`)}\r
	\r
					\${card('object.check.eachValidators', 'Every label is required, also new languages.', t\`\r
					\${Object.keys(form.labels.deep()).map(key => t\`\r
						<label class="demo-bind-field">\r
							\${key}\r
							<input type="text" .value=\${formBind(form.labels[key])} />\r
						</label>\r
						\${fieldError(form.labels[key])}\r
					\`)}\r
					<div class="demo-actions">\r
						<button type="button" class="tonal" @click=\${() => form.labels.set({ [\`lang\${nextLang++}\`]: '' })}>add language</button>\r
					</div>\`)}\r
	\r
					\${card('object.check.fields', 'A different rule per key, set in one call.', t\`\r
					<label class="demo-bind-field">\r
						Name\r
						<input type="text" .value=\${formBind(form.profile.name)} />\r
					</label>\r
					\${fieldError(form.profile.name)}\r
					<label class="demo-bind-field">\r
						Age\r
						<input type="number" .value=\${formBind(form.profile.age)} />\r
					</label>\r
					\${fieldError(form.profile.age)}\`)}\r
	\r
					<div class="demo-actions">\r
						<button type="button" ?disabled=\${!all}>Save</button>\r
					</div>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,pa=`// formUi: touched / readonly / disabled held as state, shown on the element by formBind().\r
//   - flags are plain signals, so the controls below bind to them with \`bind()\`\r
//   - \`flag()\` reads the resolved value, \`flag.own\` writes this node's own flag\r
//   - readonly / disabled: set when the node or any ancestor is; touched(): when the node or any descendant is\r
//   - mark a whole subtree with \`touchAll()\`\r
import { bind, css, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { check, flags, formBind, formUi } from '@std-ui/ext';\r
\r
const form = store({\r
	account: { email: 'ada@example.com', name: 'Ada' },\r
	address: { city: 'London', notes: '' },\r
}).with(check).with(formUi);\r
\r
form.account.email.check.validators.set([\r
	v => (String(v).includes('@') ? undefined : { flag: flags.typeMismatch, message: 'Not an email' }),\r
]);\r
form.account.name.check.validators.set([\r
	v => (v ? undefined : { flag: flags.valueMissing, message: 'Name is required' }),\r
]);\r
\r
const yes = (value: boolean) => (value ? 'yes' : 'no');\r
\r
/** Tree depth in the mirror: 0 = root, 1 = object (account / address), 2 = leaf field. */\r
type FlagDepth = 0 | 1 | 2;\r
\r
/** One row of flag controls for a node: its own readonly / disabled, and what it effectively is. */\r
function flagRow(label: string, node: { formUi: typeof form.formUi }, depth: FlagDepth) {\r
	const ui = node.formUi;\r
	return t\`\r
		<tr class="depth-\${depth}">\r
			<th scope="row">\${label}</th>\r
			<td><input type="checkbox" aria-label="\${label} readonly" .checked=\${bind(ui.readonly.own)} /></td>\r
			<td><input type="checkbox" aria-label="\${label} disabled" .checked=\${bind(ui.disabled.own)} /></td>\r
			<td><code>\${yes(ui.readonly.get())}</code></td>\r
			<td><code>\${yes(ui.disabled.get())}</code></td>\r
			<td><code>\${yes(ui.touched.own.get())}</code></td>\r
			<td><code>\${yes(ui.touched.get())}</code></td>\r
		</tr>\r
	\`;\r
}\r
\r
@tag('demo-bind-form-ui-section')\r
export class DemoBindFormUiSection extends UIElement {\r
	static override styles = css\`\r
		.demo-bind-mirror {\r
			margin: 0.5rem 0 0;\r
			font-size: 0.875rem;\r
		}\r
\r
		.demo-bind-flags-table {\r
			border-collapse: collapse;\r
			width: 100%;\r
			max-width: 42rem;\r
			font-variant-numeric: tabular-nums;\r
		}\r
\r
		.demo-bind-flags-table :is(th, td) {\r
			padding: 0.4rem 0.65rem;\r
			border-bottom: 1px solid var(--std-sys-color-outline-variant);\r
			text-align: center;\r
			vertical-align: middle;\r
		}\r
\r
		.demo-bind-flags-table thead th {\r
			font-weight: 500;\r
			font-size: 0.8125rem;\r
			color: var(--std-sys-color-on-surface-variant);\r
			border-bottom-width: 2px;\r
		}\r
\r
		.demo-bind-flags-table tbody th[scope='row'] {\r
			text-align: left;\r
			font-weight: 500;\r
			color: var(--std-sys-color-on-surface);\r
			background: var(--std-sys-color-surface-container-lowest);\r
		}\r
\r
		.demo-bind-flags-table tr.depth-0 th[scope='row'] {\r
			font-weight: 600;\r
		}\r
\r
		.demo-bind-flags-table tr.depth-1 th[scope='row'] {\r
			padding-left: 1.35rem;\r
			border-top: 1px solid var(--std-sys-color-outline-variant);\r
		}\r
\r
		.demo-bind-flags-table tr.depth-2 th[scope='row'] {\r
			padding-left: 2.5rem;\r
			font-weight: 400;\r
			font-size: 0.8125rem;\r
			color: var(--std-sys-color-on-surface-variant);\r
		}\r
\r
		/* Interleaved column bands: own flags · effective · touched */\r
		.demo-bind-flags-table :is(th, td):nth-child(2),\r
		.demo-bind-flags-table :is(th, td):nth-child(3),\r
		.demo-bind-flags-table :is(th, td):nth-child(6),\r
		.demo-bind-flags-table :is(th, td):nth-child(7) {\r
			background: color-mix(in srgb, var(--std-sys-color-secondary-container) 42%, transparent);\r
		}\r
\r
		.demo-bind-flags-table :is(th, td):nth-child(4),\r
		.demo-bind-flags-table :is(th, td):nth-child(5) {\r
			background: color-mix(in srgb, var(--std-sys-color-tertiary-container) 38%, transparent);\r
		}\r
\r
		.demo-bind-flags-table td input[type='checkbox'] {\r
			display: block;\r
			margin: 0 auto;\r
		}\r
\r
		input:read-only,\r
		textarea:read-only {\r
			background-color: var(--std-sys-color-surface-container-high);\r
			color: var(--std-sys-color-on-surface-variant);\r
		}\r
\r
		input:disabled,\r
		textarea:disabled {\r
			opacity: 0.65;\r
			cursor: not-allowed;\r
		}\r
	\`;\r
\r
	protected override template() {\r
		return () => {\r
			return t\`\r
				<section class="demo-bind-block" id="form-ui">\r
					<h2>Form UI: touched, readonly, disabled</h2>\r
					<p class="desc">\r
						<code>formUi</code> keeps the flags on the state; <code>formBind()</code> shows them on the\r
						bound element (<code>readOnly</code> / <code>disabled</code>, <code>aria-*</code>, and\r
						<code>[data-touched]</code> for the error outline). Tick a box on the <em>account</em> row: both\r
						account fields follow, <em>address</em> does not.\r
					</p>\r
	\r
					<form @submit=\${(e: Event) => { e.preventDefault(); form.formUi.touchAll(); }}>\r
						<fieldset class="demo-bind-field">\r
							<legend>account</legend>\r
							<label class="demo-bind-field">\r
								Email\r
								<input type="text" .value=\${formBind(form.account.email)} />\r
							</label>\r
							<label class="demo-bind-field">\r
								Name\r
								<input type="text" .value=\${formBind(form.account.name)} />\r
							</label>\r
						</fieldset>\r
	\r
						<fieldset class="demo-bind-field">\r
							<legend>address</legend>\r
							<label class="demo-bind-field">\r
								City\r
								<input type="text" .value=\${formBind(form.address.city)} />\r
							</label>\r
							<label class="demo-bind-field">\r
								Notes (textarea)\r
								<textarea .value=\${formBind(form.address.notes)}></textarea>\r
							</label>\r
						</fieldset>\r
	\r
						<div class="demo-actions">\r
							<button type="submit">Submit (touchAll)</button>\r
							<button type="button" class="tonal" @click=\${() => form.formUi.untouchAll()}>untouchAll()</button>\r
							<button type="button" class="tonal" @click=\${() => form.account.name.set('')}>clear name (invalid)</button>\r
						</div>\r
					</form>\r
	\r
					<h3>State flags</h3>\r
					<table class="demo-bind-mirror demo-bind-flags-table">\r
						<colgroup>\r
							<col class="band-label" />\r
							<col span="2" class="band-a" />\r
							<col span="2" class="band-b" />\r
							<col span="2" class="band-a" />\r
						</colgroup>\r
						<thead>\r
							<tr>\r
								<th></th><th>readonly.own</th><th>disabled.own</th>\r
								<th>readonly()</th><th>disabled()</th><th>touched.own</th><th>touched()</th>\r
							</tr>\r
						</thead>\r
						<tbody>\r
							\${flagRow('form (root)', form, 0)}\r
							\${flagRow('account', form.account, 1)}\r
							\${flagRow('account.email', form.account.email, 2)}\r
							\${flagRow('account.name', form.account.name, 2)}\r
							\${flagRow('address', form.address, 1)}\r
							\${flagRow('address.city', form.address.city, 2)}\r
							\${flagRow('address.notes', form.address.notes, 2)}\r
						</tbody>\r
					</table>\r
					<p class="desc">\r
						Focus a field and tab away: its <code>touched.own</code> turns on and the invalid outline appears.\r
						<code>touched()</code> on a parent is true as soon as one member is touched, while its\r
						<code>touched.own</code> stays off.\r
					</p>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,ma=`// formBind(): the flags and aria attributes it puts on a bound element, all driven by state.\r
//   - touched   \`formUi.touched\`   → [data-touched] / :state(touched)   (focusout, or submit → touchAll)\r
//   - dirty     \`changes.dirty\`    → [data-dirty]   / :state(dirty)\r
//   - pending   \`check.pending.own\` → [data-pending] / :state(pending), aria-busy   (async validator)\r
//   - invalid   \`check.errors\`       → aria-invalid, and the text of the element named by aria-errormessage\r
//   - required  a \`required()\` validator (its \`flag\` is \`flags.valueMissing\`) → aria-required\r
// The table reads the attributes straight off the inputs, so it shows what is really on the element.\r
import { css, state, t, tag, UIElement } from '@std-ui/core';
import { store } from '@std-ui/ext';\r
import { asyncValidator, changes, check, email, flags, formBind, formUi, minLength, required } from '@std-ui/ext';\r
\r
const form = store({ name: 'Ada', email: 'ada@example.com' }).with(check).with(changes).with(formUi);\r
\r
form.name.check.validators.set([required('Name is required'), minLength(3)]);\r
form.email.check.validators.set([\r
	required('Email is required'),\r
	email(),\r
	// Stands in for a server round trip: this address is "taken".\r
	asyncValidator<string>(\r
		async (value, { abortSignal }) => {\r
			await new Promise((resolve) => setTimeout(resolve, 900));\r
			if (abortSignal.aborted) return null;\r
			return value === 'taken@example.com' ? { flag: flags.customError, message: 'Already registered' } : null;\r
		},\r
		{ debounce: 300 },\r
	),\r
]);\r
\r
const FIELDS = [\r
	{ id: 'flags-name', label: 'Name' },\r
	{ id: 'flags-email', label: 'Email' },\r
] as const;\r
\r
const ATTRIBUTES = ['data-touched', 'data-dirty', 'data-pending', 'aria-invalid', 'aria-required', 'aria-busy'] as const;\r
\r
/**\r
 * Pseudo-classes are not attributes, so they are read with \`matches()\`. They only change together\r
 * with an attribute above (\`aria-invalid\` follows validity), so the table re-renders in time.\r
 */\r
const PSEUDO_CLASSES = [':invalid', '[data-touched]:invalid'] as const;\r
\r
/** Bumped whenever an attribute on an observed input changes, so the table re-reads them. */\r
const attributesChanged = state(0);\r
\r
@tag('demo-bind-form-flags-section')\r
export class DemoBindFormFlagsSection extends UIElement {\r
	static override styles = css\`\r
		.demo-flags-error {\r
			display: block;\r
			min-height: 1.25rem;\r
			font-size: 0.8125rem;\r
			color: #b3261e;\r
		}\r
\r
		/* aria-errormessage text is always in the DOM; show it only after touched */\r
		input:not([data-touched]) + .demo-flags-error {\r
			visibility: hidden;\r
		}\r
\r
		/* an async check is running */\r
		input[data-pending] {\r
			outline: 2px dashed var(--std-sys-color-primary);\r
			cursor: progress;\r
		}\r
\r
		/* edited since the initial value */\r
		input[data-dirty] {\r
			border-left: 4px solid var(--std-sys-color-tertiary);\r
		}\r
\r
		.demo-flags-scroll {\r
			overflow-x: auto;\r
		}\r
\r
		.demo-flags-table {\r
			border-collapse: collapse;\r
			font-size: 0.8125rem;\r
			margin-top: 0.75rem;\r
		}\r
\r
		.demo-flags-table :is(th, td) {\r
			padding: 0.35rem 0.65rem;\r
			border-bottom: 1px solid var(--std-sys-color-outline-variant);\r
			text-align: center;\r
		}\r
\r
		.demo-flags-table tbody th {\r
			text-align: left;\r
			font-weight: 500;\r
		}\r
\r
		.demo-flags-table td.on code {\r
			font-weight: 700;\r
			color: var(--std-sys-color-primary);\r
		}\r
	\`;\r
\r
	#observer?: MutationObserver;\r
\r
	protected override firstUpdated(): void {\r
		const bump = () => attributesChanged.set(attributesChanged.peek() + 1);\r
		this.#observer = new MutationObserver(bump);\r
		for (const { id } of FIELDS) {\r
			const input = this.renderRoot.querySelector(\`#\${id}\`);\r
			if (input) this.#observer.observe(input, { attributes: true });\r
		}\r
		bump();\r
	}\r
\r
	protected override disconnect(): void {\r
		this.#observer?.disconnect();\r
	}\r
\r
	#row(field: (typeof FIELDS)[number]) {\r
		const input = this.renderRoot.querySelector(\`#\${field.id}\`);\r
		return t\`\r
			<tr>\r
				<th scope="row">\${field.label}</th>\r
				\${ATTRIBUTES.map((name) => {\r
					const value = input?.getAttribute(name);\r
					return t\`<td class=\${value === null || value === undefined ? '' : 'on'}><code>\${value === null || value === undefined ? '-' : value || 'present'}</code></td>\`;\r
				})}\r
				\${PSEUDO_CLASSES.map((selector) => {\r
					const on = input?.matches(selector) ?? false;\r
					return t\`<td class=\${on ? 'on' : ''}><code>\${on ? 'matches' : '-'}</code></td>\`;\r
				})}\r
			</tr>\r
		\`;\r
	}\r
\r
	protected override template() {\r
		return () => {\r
			attributesChanged.get(); // tracked: re-render when an observed attribute changes\r
			return t\`\r
				<section class="demo-bind-block" id="form-flags">\r
					<h2>Form flags and aria</h2>\r
					<p class="desc">\r
						Everything below is set by <code>formBind()</code> from the state. Edit a field (<code>dirty</code>),\r
						tab away (<code>touched</code>), or type <code>taken@example.com</code> in Email to see\r
						<code>pending</code> while the async check runs, then <code>aria-invalid</code> and the error text.\r
					</p>\r
	\r
					<form novalidate @submit=\${(e: Event) => { e.preventDefault(); form.formUi.touchAll(); }}>\r
						<label class="demo-bind-field">\r
							Name\r
							<input id="flags-name" type="text" aria-errormessage="flags-name-error" .value=\${formBind(form.name)} />\r
							<span id="flags-name-error" class="demo-flags-error"></span>\r
						</label>\r
						<label class="demo-bind-field">\r
							Email\r
							<input id="flags-email" type="text" aria-errormessage="flags-email-error" .value=\${formBind(form.email)} />\r
							<span id="flags-email-error" class="demo-flags-error"></span>\r
						</label>\r
	\r
						<div class="demo-actions">\r
							<button type="submit">Submit (touchAll)</button>\r
							<button type="button" class="tonal" @click=\${() => form.formUi.untouchAll()}>untouchAll()</button>\r
							<button\r
								type="button"\r
								class="tonal"\r
								@click=\${() => {\r
									form.name.changes.reset(form.name.peek());\r
									form.email.changes.reset(form.email.peek());\r
								}}\r
							>\r
								Mark as saved (reset)\r
							</button>\r
						</div>\r
					</form>\r
	\r
					<h3>Attributes and pseudo-classes on the inputs</h3>\r
					<div class="demo-flags-scroll">\r
					<table class="demo-flags-table">\r
						<thead>\r
							<tr>\r
								<th></th>\r
								\${ATTRIBUTES.map((name) => t\`<th><code>\${name}</code></th>\`)}\r
								\${PSEUDO_CLASSES.map((selector) => t\`<th><code>\${selector}</code></th>\`)}\r
							</tr>\r
						</thead>\r
						<tbody>\r
							\${FIELDS.map((field) => this.#row(field))}\r
						</tbody>\r
					</table>\r
					</div>\r
					<p class="desc">\r
						<code>:invalid</code> is on as soon as the state has errors (it comes from the constraint validation\r
						<code>formBind</code> fills), while <code>[data-touched]:invalid</code> waits for the user, which is\r
						what the red outline uses.\r
					</p>\r
					<p class="desc">\r
						<code>aria-required</code> comes from the <code>required()</code> validator, not from the native\r
						<code>required</code> attribute, so the browser adds no second error.\r
					</p>\r
				</section>\r
			\`;\r
		};\r
	}\r
}\r
`,ha=Object.create,ga=Object.defineProperty,_a=Object.getOwnPropertyDescriptor,va=(e,t)=>(t=Symbol[e])?t:Symbol.for(`Symbol.`+e),ya=e=>{throw TypeError(e)},ba=(e,t,n)=>t in e?ga(e,t,{enumerable:!0,configurable:!0,writable:!0,value:n}):e[t]=n,xa=(e,t)=>ga(e,`name`,{value:t,configurable:!0}),Sa=e=>[,,,ha(e?.[va(`metadata`)]??null)],Ca=[`class`,`method`,`getter`,`setter`,`accessor`,`field`,`value`,`get`,`set`],wa=e=>e!==void 0&&typeof e!=`function`?ya(`Function expected`):e,Ta=(e,t,n,r,i)=>({kind:Ca[e],name:t,metadata:r,addInitializer:e=>n._?ya(`Already initialized`):i.push(wa(e||null))}),Ea=(e,t)=>ba(t,va(`metadata`),e[3]),Da=(e,t,n,r)=>{for(var i=0,a=e[t>>1],o=a&&a.length;i<o;i++)t&1?a[i].call(n):r=a[i].call(n,r);return r},Oa=(e,t,n,r,i,a)=>{var o,s,c,l,u,d=t&7,f=!!(t&8),p=!!(t&16),m=d>3?e.length+1:d?f?1:2:0,h=Ca[d+5],g=d>3&&(e[m-1]=[]),_=e[m]||(e[m]=[]),v=d&&(!p&&!f&&(i=i.prototype),d<5&&(d>3||!p)&&_a(d<4?i:{get[n](){return ja(this,a)},set[n](e){return Ma(this,a,e)}},n));d?p&&d<4&&xa(a,(d>2?`set `:d>1?`get `:``)+n):xa(i,n);for(var y=r.length-1;y>=0;y--)l=Ta(d,n,c={},e[3],_),d&&(l.static=f,l.private=p,u=l.access={has:p?e=>Aa(i,e):e=>n in e},d^3&&(u.get=p?e=>(d^1?ja:Na)(e,i,d^4?a:v.get):e=>e[n]),d>2&&(u.set=p?(e,t)=>Ma(e,i,t,d^4?a:v.set):(e,t)=>e[n]=t)),s=(0,r[y])(d?d<4?p?a:v[h]:d>4?void 0:{get:v.get,set:v.set}:i,l),c._=1,d^4||s===void 0?wa(s)&&(d>4?g.unshift(s):d?p?a=s:v[h]=s:i=s):typeof s!=`object`||!s?ya(`Object expected`):(wa(o=s.get)&&(v.get=o),wa(o=s.set)&&(v.set=o),wa(o=s.init)&&g.unshift(o));return d||Ea(e,i),v&&ga(i,n,v),p?d^4?a:v:i},ka=(e,t,n)=>t.has(e)||ya(`Cannot `+n),Aa=(e,t)=>Object(t)===t?e.has(t):ya(`Cannot use the "in" operator on this value`),ja=(e,t,n)=>(ka(e,t,`read from private field`),n?n.call(e):t.get(e)),Ma=(e,t,n,r)=>(ka(e,t,`write to private field`),r?r.call(e,n):t.set(e,n),n),Na=(e,t,n)=>(ka(e,t,`access private method`),n),Pa,Fa,Ia,La={"form-section.ts":ra},Ra={"custom-section.ts":ia,"knob-control.ts":aa,"signal-knob-control.ts":oa},za={"custom-event-section.ts":sa,"swatch-control.ts":ca},Ba={"validation-section.ts":la,"merged-control.ts (FormElement)":_,"range-control.ts (FormGroup)":ee},Va={"conditional-section.ts":ua},Ha={"async-source-section.ts":da},Ua={"parent-kept-validation-rule-section.ts":fa},Wa={"form-ui-section.ts":pa},Ga={"form-flags-section.ts":ma};Pa=[t(`demo-bind-page`)];var Ka=class extends (Ia=n){template(){return()=>p`
				<code-preview .files=${La}><demo-bind-form-section></demo-bind-form-section></code-preview>
				<code-preview .files=${Ra}><demo-bind-custom-section></demo-bind-custom-section></code-preview>
				<code-preview .files=${za}><demo-bind-custom-event-section></demo-bind-custom-event-section></code-preview>
				<code-preview .files=${Ba}>
					<demo-bind-validation-section></demo-bind-validation-section>
				</code-preview>
				<code-preview .files=${Va}><demo-bind-conditional-section></demo-bind-conditional-section></code-preview>
				<code-preview .files=${Ha}><demo-bind-async-source-section></demo-bind-async-source-section></code-preview>
				<code-preview .files=${Ua}><demo-bind-parent-kept-validation-rule-section></demo-bind-parent-kept-validation-rule-section></code-preview>
				<code-preview .files=${Wa}><demo-bind-form-ui-section></demo-bind-form-ui-section></code-preview>
				<code-preview .files=${Ga}>
					<demo-bind-form-flags-section></demo-bind-form-flags-section>
				</code-preview>
			`}};Fa=Sa(Ia),Ka=Oa(Fa,0,`DemoBindPage`,Pa,Ka),Da(Fa,1,Ka);