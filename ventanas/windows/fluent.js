(()=>{var b=Object.freeze({prefix:"fluent",shadowRootMode:"open",registry:globalThis.customElements});var qt={submit:"submit",reset:"reset",button:"button"};var Pn=`${b.prefix}-button`;var rt=class{constructor(e,r,o=!1){this.evaluate=e,this.policy=r,this.isVolatile=o}};var M;(function(t){t[t.needsArrayObservation=1101]="needsArrayObservation",t[t.onlySetDOMPolicyOnce=1201]="onlySetDOMPolicyOnce",t[t.bindingInnerHTMLRequiresTrustedTypes=1202]="bindingInnerHTMLRequiresTrustedTypes",t[t.twoWayBindingRequiresObservables=1203]="twoWayBindingRequiresObservables",t[t.hostBindingWithoutHost=1204]="hostBindingWithoutHost",t[t.unsupportedBindingBehavior=1205]="unsupportedBindingBehavior",t[t.directCallToHTMLTagNotAllowed=1206]="directCallToHTMLTagNotAllowed",t[t.onlySetTemplatePolicyOnce=1207]="onlySetTemplatePolicyOnce",t[t.cannotSetTemplatePolicyAfterCompilation=1208]="cannotSetTemplatePolicyAfterCompilation",t[t.blockedByDOMPolicy=1209]="blockedByDOMPolicy",t[t.invalidHydrationAttributeMarker=1210]="invalidHydrationAttributeMarker",t[t.duplicateRenderInstruction=1211]="duplicateRenderInstruction",t[t.missingElementDefinition=1401]="missingElementDefinition",t[t.noRegistrationForContext=1501]="noRegistrationForContext",t[t.noFactoryForResolver=1502]="noFactoryForResolver",t[t.invalidResolverStrategy=1503]="invalidResolverStrategy",t[t.cannotAutoregisterDependency=1504]="cannotAutoregisterDependency",t[t.cannotResolveKey=1505]="cannotResolveKey",t[t.cannotConstructNativeFunction=1506]="cannotConstructNativeFunction",t[t.cannotJITRegisterNonConstructor=1507]="cannotJITRegisterNonConstructor",t[t.cannotJITRegisterIntrinsic=1508]="cannotJITRegisterIntrinsic",t[t.cannotJITRegisterInterface=1509]="cannotJITRegisterInterface",t[t.invalidResolver=1510]="invalidResolver",t[t.invalidKey=1511]="invalidKey",t[t.noDefaultResolver=1512]="noDefaultResolver",t[t.cyclicDependency=1513]="cyclicDependency",t[t.connectUpdateRequiresController=1514]="connectUpdateRequiresController"})(M||(M={}));var Ae=t=>typeof t=="function",te=t=>typeof t=="string",Fn=()=>{};var Bl=Object.create(null),G={warn(t,e){},error(t,e){return new Error(`Error ${t}`)},addMessages(t){Object.assign(Bl,t)}};var An=Object.freeze([]);function wt(){let t=new Map;return Object.freeze({register(e){return t.has(e.type)?!1:(t.set(e.type,e),!0)},getByType(e){return t.get(e)},getForInstance(e){if(e!=null)return t.get(e.constructor)}})}function $r(){let t=new WeakMap;return function(e){let r=t.get(e);if(r===void 0){let o=Reflect.getPrototypeOf(e);for(;r===void 0&&o!==null;)r=t.get(o),o=Reflect.getPrototypeOf(o);r=r===void 0?[]:r.slice(0),t.set(e,r)}return r}}function le(t){t.prototype.toJSON=Fn}var Pr=class extends rt{createObserver(){return this}bind(e){return this.evaluate(e.source,e.context)}};le(Pr);function Fr(t,e){return new Pr(t,e)}var Nt=class{constructor(e,r){this.sub1=void 0,this.sub2=void 0,this.spillover=void 0,this.subject=e,this.sub1=r}has(e){return this.spillover===void 0?this.sub1===e||this.sub2===e:this.spillover.indexOf(e)!==-1}subscribe(e){let r=this.spillover;if(r===void 0){if(this.has(e))return;if(this.sub1===void 0){this.sub1=e;return}if(this.sub2===void 0){this.sub2=e;return}this.spillover=[this.sub1,this.sub2,e],this.sub1=void 0,this.sub2=void 0}else r.indexOf(e)===-1&&r.push(e)}unsubscribe(e){let r=this.spillover;if(r===void 0)this.sub1===e?this.sub1=void 0:this.sub2===e&&(this.sub2=void 0);else{let o=r.indexOf(e);o!==-1&&r.splice(o,1)}}notify(e){let r=this.spillover,o=this.subject;if(r===void 0){let n=this.sub1,a=this.sub2;n!==void 0&&n.handleChange(o,e),a!==void 0&&a.handleChange(o,e)}else for(let n=0,a=r.length;n<a;++n)r[n].handleChange(o,e)}},$t=class{constructor(e){this.subscribers={},this.subjectSubscribers=null,this.subject=e}notify(e){var r,o;(r=this.subscribers[e])===null||r===void 0||r.notify(e),(o=this.subjectSubscribers)===null||o===void 0||o.notify(e)}subscribe(e,r){var o,n;let a;r?a=(o=this.subscribers[r])!==null&&o!==void 0?o:this.subscribers[r]=new Nt(this.subject):a=(n=this.subjectSubscribers)!==null&&n!==void 0?n:this.subjectSubscribers=new Nt(this.subject),a.subscribe(e)}unsubscribe(e,r){var o,n;r?(o=this.subscribers[r])===null||o===void 0||o.unsubscribe(e):(n=this.subjectSubscribers)===null||n===void 0||n.unsubscribe(e)}};var Te=[],Ho=[],wl=globalThis.requestAnimationFrame,Do=!0;function Nl(){if(Ho.length)throw Ho.shift()}function $l(t){try{t.call()}catch(e){if(Do)Ho.push(e),setTimeout(Nl,0);else throw Te.length=0,e}}function Oo(){let e=0;for(;e<Te.length;)if($l(Te[e]),e++,e>1024){for(let r=0,o=Te.length-e;r<o;r++)Te[r]=Te[r+e];Te.length-=e,e=0}Te.length=0}function Tn(t){Te.push(t),Te.length<2&&(Do?wl(Oo):Oo())}var D=Object.freeze({enqueue:Tn,next:()=>new Promise(Tn),process:Oo,setMode:t=>Do=t});var ot=Object.freeze({unknown:void 0,coupled:1}),x=(()=>{let t=D.enqueue,e=/(:|&&|\|\||if|\?\.)/,r=new WeakMap,o,n=h=>{throw G.error(M.needsArrayObservation)};function a(h){var u;let g=(u=h.$fastController)!==null&&u!==void 0?u:r.get(h);return g===void 0&&(Array.isArray(h)?g=n(h):r.set(h,g=new $t(h))),g}let i=$r();class c{constructor(u){this.name=u,this.field=`_${u}`,this.callback=`${u}Changed`}getValue(u){return o!==void 0&&o.watch(u,this.name),u[this.field]}setValue(u,g){let k=this.field,$=u[k];if($!==g){u[k]=g;let I=u[this.callback];Ae(I)&&I.call(u,$,g),a(u).notify(this.name)}}}class p extends Nt{constructor(u,g,k=!1){super(u,g),this.expression=u,this.isVolatileBinding=k,this.needsRefresh=!0,this.needsQueue=!0,this.isAsync=!0,this.first=this,this.last=null,this.propertySource=void 0,this.propertyName=void 0,this.notifier=void 0,this.next=void 0}setMode(u){this.isAsync=this.needsQueue=u}bind(u){let g=this.observe(u.source,u.context);return!u.isBound&&this.requiresUnbind(u)&&u.onUnbind(this),g}requiresUnbind(u){return u.sourceLifetime!==ot.coupled||this.first!==this.last||this.first.propertySource!==u.source}unbind(u){this.dispose()}observe(u,g){this.needsRefresh&&this.last!==null&&this.dispose();let k=o;o=this.needsRefresh?this:void 0,this.needsRefresh=this.isVolatileBinding;let $;try{$=this.expression(u,g)}finally{o=k}return $}disconnect(){this.dispose()}dispose(){if(this.last!==null){let u=this.first;for(;u!==void 0;)u.notifier.unsubscribe(this,u.propertyName),u=u.next;this.last=null,this.needsRefresh=this.needsQueue=this.isAsync}}watch(u,g){let k=this.last,$=a(u),I=k===null?this.first:{};if(I.propertySource=u,I.propertyName=g,I.notifier=$,$.subscribe(this,g),k!==null){if(!this.needsRefresh){let se;o=void 0,se=k.propertySource[k.propertyName],o=this,u===se&&(this.needsRefresh=!0)}k.next=I}this.last=I}handleChange(){this.needsQueue?(this.needsQueue=!1,t(this)):this.isAsync||this.call()}call(){this.last!==null&&(this.needsQueue=this.isAsync,this.notify(this))}*records(){let u=this.first;for(;u!==void 0;)yield u,u=u.next}}return le(p),Object.freeze({setArrayObserverFactory(h){n=h},getNotifier:a,track(h,u){o&&o.watch(h,u)},trackVolatile(){o&&(o.needsRefresh=!0)},notify(h,u){a(h).notify(u)},defineProperty(h,u){te(u)&&(u=new c(u)),i(h).push(u),Reflect.defineProperty(h,u.name,{enumerable:!0,get(){return u.getValue(this)},set(g){u.setValue(this,g)}})},getAccessors:i,binding(h,u,g=this.isVolatileBinding(h)){return new p(h,u,g)},isVolatileBinding(h){return e.test(h.toString())}})})();function S(t,e){x.defineProperty(t,e)}var Cn=(()=>{let t=null;return{get(){return t},set(e){t=e}}})(),Me=Object.freeze({default:{index:0,length:0,get event(){return Me.getEvent()},eventDetail(){return this.event.detail},eventTarget(){return this.event.target}},getEvent(){return Cn.get()},setEvent(t){Cn.set(t)}});var Eo=class extends rt{createObserver(e){return x.binding(this.evaluate,e,this.isVolatile)}};function Ar(t,e,r=x.isVolatileBinding(t)){return new Eo(t,e,r)}var T=Object.freeze({none:0,attribute:1,booleanAttribute:2,property:3,content:4,tokenList:5,event:6});var Pl=/^[\u0000-\u0020\u007F]+|[\u0000-\u0020\u007F]+$/g,Fl=/[\u0000-\u0020\u007F]+/g,Al=/^(?:javascript|vbscript|data):/;function Lo(t){return t.replace(Pl,"")}function Tl(t){try{return decodeURIComponent(t)}catch{return t}}function Cl(t){let e=Lo(t);for(let r=0;r<3;++r){let o=Tl(e);if(o===e)break;e=Lo(o)}return e=e.replace(Fl,"").toLowerCase(),Al.test(e)}function Il(t){let e=Lo(t);return Cl(e)?"":e}function _e(t,e,r,o){return(n,a,i,...c)=>{i!=null&&(i=Il(`${i}`)),o(n,a,i,...c)}}function f(t,e,r,o){throw G.error(M.blockedByDOMPolicy,{aspectName:r,tagName:t??"text"})}var Hl={"a.href":_e,"area.href":_e,"embed.src":f,"form.action":_e,"frame.src":_e,"iframe.src":_e,"iframe.srcdoc":f,"link.href":f,"object.data":f,"script.src":f,"script.text":f},Ol={"button.formaction":_e,"input.formaction":_e,"object.codebase":f},Dl={"button.formAction":_e,"input.formAction":_e,"object.codeBase":f,"script.innerText":f,"script.textContent":f,"style.innerText":f,"style.textContent":f};function El(t,e,r){var o;let n=e===T.attribute?Ol:e===T.property?Dl:void 0;if(n){let a=`${t}.${r}`;return(o=n[a])!==null&&o!==void 0?o:Hl[a]}}var Ll={onabort:f,onauxclick:f,onbeforeinput:f,onbeforematch:f,onblur:f,oncancel:f,oncanplay:f,oncanplaythrough:f,onchange:f,onclick:f,onclose:f,oncontextlost:f,oncontextmenu:f,oncontextrestored:f,oncopy:f,oncuechange:f,oncut:f,ondblclick:f,ondrag:f,ondragend:f,ondragenter:f,ondragleave:f,ondragover:f,ondragstart:f,ondrop:f,ondurationchange:f,onemptied:f,onended:f,onerror:f,onfocus:f,onformdata:f,oninput:f,oninvalid:f,onkeydown:f,onkeypress:f,onkeyup:f,onload:f,onloadeddata:f,onloadedmetadata:f,onloadstart:f,onmousedown:f,onmouseenter:f,onmouseleave:f,onmousemove:f,onmouseout:f,onmouseover:f,onmouseup:f,onpaste:f,onpause:f,onplay:f,onplaying:f,onprogress:f,onratechange:f,onreset:f,onresize:f,onscroll:f,onsecuritypolicyviolation:f,onseeked:f,onseeking:f,onselect:f,onslotchange:f,onstalled:f,onsubmit:f,onsuspend:f,ontimeupdate:f,ontoggle:f,onvolumechange:f,onwaiting:f,onwebkitanimationend:f,onwebkitanimationiteration:f,onwebkitanimationstart:f,onwebkittransitionend:f,onwheel:f};function Rl(t,e){if(t===T.property&&e==="innerHTML")return f;if(t===T.attribute||t===T.property||t===T.event)return Ll[e]}function In(t,e,r,o){var n;let a=(n=El((t??"").toLowerCase(),e,r))!==null&&n!==void 0?n:Rl(e,r);return a?a(t,e,r,o):o}var Hn=t=>t,zl=globalThis.trustedTypes?globalThis.trustedTypes.createPolicy("fast-html",{createHTML:Hn}):{createHTML:Hn},On=Object.freeze({createHTML(t){return zl.createHTML(t)},protect:In}),Ro=On,Ve=Object.freeze({get policy(){return Ro},setPolicy(t){if(Ro!==On)throw G.error(M.onlySetDOMPolicyOnce);Ro=t},setAttribute(t,e,r){r==null?t.removeAttribute(e):t.setAttribute(e,r)},setBooleanAttribute(t,e,r){r?t.setAttribute(e,""):t.removeAttribute(e)}});var zo="boolean",Dn="reflect",Pt=Object.freeze({locate:$r()}),Ln={toView(t){return t?"":null},fromView(t){return!!t}};function En(t){if(t==null)return null;let e=t*1;return isNaN(e)?null:e}var je={toView(t){let e=En(t);return e&&e.toString()},fromView:En},Kt=class t{constructor(e,r,o=r.toLowerCase(),n=Dn,a){this.guards=new Set,this.Owner=e,this.name=r,this.attribute=o,this.mode=n,this.converter=a,this.fieldName=`_${r}`,this.callbackName=`${r}Changed`,this.hasCallback=this.callbackName in e.prototype,n===zo&&a===void 0&&(this.converter=Ln)}setValue(e,r){let o=e[this.fieldName],n=this.converter;n!==void 0&&(r=n.fromView(r)),o!==r&&(e[this.fieldName]=r,this.tryReflectToAttribute(e),this.hasCallback&&e[this.callbackName](o,r),e.$fastController.notify(this.name))}getValue(e){return x.track(e,this.name),e[this.fieldName]}onAttributeChangedCallback(e,r){this.guards.has(e)||(this.guards.add(e),this.mode===zo?this.setValue(e,r!==null):this.setValue(e,r),this.guards.delete(e))}tryReflectToAttribute(e){let r=this.mode,o=this.guards;o.has(e)||r==="fromView"||D.enqueue(()=>{o.add(e);let n=e[this.fieldName];switch(r){case Dn:{let a=this.converter;Ve.setAttribute(e,this.attribute,a!==void 0?a.toView(n):n);break}case zo:Ve.setBooleanAttribute(e,this.attribute,n);break}o.delete(e)})}static collect(e,...r){let o=[];r.push(Pt.locate(e));for(let n=0,a=r.length;n<a;++n){let i=r[n];if(i!==void 0)for(let c=0,p=i.length;c<p;++c){let h=i[c];te(h)?o.push(new t(e,h)):o.push(new t(e,h.property,h.attribute,h.mode,h.converter))}}return o}};function d(t,e){let r;function o(n,a){arguments.length>1&&(r.property=a),Pt.locate(n.constructor).push(r)}if(arguments.length>1){r={},o(t,e);return}return r=t===void 0?{}:t,o}var Mo;function Rn(t){return t.reduce((e,r)=>(r instanceof ce?e.push(...Rn(r.styles)):e.push(r),e),[])}var ce=class t{get strategy(){return this._strategy===null&&(Mo||t.setDefaultStrategy(t.supportsAdoptedStyleSheets?Ml():Vl()),this.withStrategy(Mo)),this._strategy}constructor(e){this.styles=e,this.targets=new WeakSet,this._strategy=null}addStylesTo(e){this.strategy.addStylesTo(e),this.targets.add(e)}removeStylesFrom(e){this.strategy.removeStylesFrom(e),this.targets.delete(e)}isAttachedTo(e){return this.targets.has(e)}withStrategy(e){return this._strategy=new e(Rn(this.styles)),this}static setDefaultStrategy(e){Mo=e}static normalize(e){return e===void 0?void 0:Array.isArray(e)?new t(e):e instanceof t?e:new t([e])}};ce.supportsAdoptedStyleSheets=Array.isArray(document.adoptedStyleSheets)&&"replace"in CSSStyleSheet.prototype;function Ml(){let t=new Map;return class{constructor(r){this.sheets=r.map(o=>{if(o instanceof CSSStyleSheet)return o;let n=t.get(o);return n===void 0&&(n=new CSSStyleSheet,n.replaceSync(o),t.set(o,n)),n})}addStylesTo(r){let o=r;o.adoptedStyleSheets=[...o.adoptedStyleSheets,...this.sheets]}removeStylesFrom(r){let o=r;o.adoptedStyleSheets=o.adoptedStyleSheets.filter(n=>this.sheets.indexOf(n)===-1)}}}var _l=0;function Vl(){return class{constructor(e){this.styles=e,this.styleClass=`fast-${++_l}`}addStylesTo(e){let r=e===document?document.body:e;for(let o=0;o<this.styles.length;o++){let n=document.createElement("style");n.innerHTML=this.styles[o],n.className=this.styleClass,r.append(n)}}removeStylesFrom(e){let r=e===document?document.body:e,o=r.querySelectorAll(`.${this.styleClass}`);for(let n=0,a=o.length;n<a;++n)r.removeChild(o[n])}}}var _o={define(t,e,r,o,n){o.define(t,e,r)}};var jl={},zn=new WeakMap,Vo=wt(),Tr=new WeakMap,Mn=new WeakMap,Ft=Object.freeze({register(t){if(!Vo.register(t))return!1;let e=Vn(t.registry);return Object.prototype.hasOwnProperty.call(e,t.name)||x.defineProperty(e,t.name),e[t.name]=t.type,!0},getByType:Vo.getByType,getForInstance:Vo.getForInstance,whenRegistered:Wl});function Vn(t=customElements){if(t===customElements)return jl;let e=zn.get(t);return e||(e={},zn.set(t,e)),e}function _n(t){return t===void 0?void 0:Ft.getByType(t)}function Wl(t,e=customElements){let r=Vn(e);Object.prototype.hasOwnProperty.call(r,t)||x.defineProperty(r,t);let o=_n(r[t]);return o!==void 0?Promise.resolve(o):new Promise(n=>{let a=x.getNotifier(r),i={handleChange:()=>{let c=_n(r[t]);c!==void 0&&(a.unsubscribe(i,t),n(c))}};a.subscribe(i,t)})}function jn(t,e){if(Mn.has(e))return!1;let r=Tr.get(t),o=r===void 0;r===void 0&&(r=new Set,Tr.set(t,r));let n=new WeakRef(e);return r.add(n),Mn.set(e,n),o}function Wn(t,e){let r=Tr.get(t);if(r!==void 0){Tr.delete(t);for(let o of r){let n=o.deref();n!==void 0&&e(n)}}}var Gn={mode:"open"},Xn={},Un=new Set,Ir=new WeakMap,Cr=new WeakMap,ht=new WeakMap,qn=new WeakMap,Gl=new WeakMap;function Xl(t){return Ae(t)}function Ul(t){return typeof t?.then=="function"}function Kn(t,e){if(Cr.delete(t),t.template===void 0&&e!==void 0&&(t.template=e),t.template!==void 0)return ht.delete(t),Ir.delete(t),t.template}function jo(t,e=t.registry,r){if(!r?.length)return;let o=t,n=qn.get(o);if(!n?.has(e)){n===void 0&&(n=new WeakSet,qn.set(o,n)),n.add(e);for(let a of r)a(t)}}function Hr(t){var e;return(e=Gl.get(t))!==null&&e!==void 0?e:null}function Wo(t){if(t.template!==void 0)return ht.delete(t),t.template;let e=Cr.get(t);if(e)return e;let r=Ir.get(t);if(!r)return;ht.delete(t);let o;try{o=r(t)}catch(n){throw ht.set(t,n),n}if(Ul(o)){let n=Promise.resolve(o).then(a=>Kn(t,a)).catch(a=>{throw Cr.delete(t),ht.set(t,a),a});return Cr.set(t,n),n}return Kn(t,o)}function ql(t,e){let r=t;if(e===void 0){ht.delete(r);return}ht.set(r,e)}var Se=class t{get isDefined(){return this.platformDefined}constructor(e,r=e.definition){var o;this.platformDefined=!1,te(r)&&(r={name:r}),this.type=e,this.name=r.name,this.registry=(o=r.registry)!==null&&o!==void 0?o:customElements,Xl(r.template)?Ir.set(this,r.template):this.template=r.template;let n=e.prototype,a=Kt.collect(e,r.attributes),i=new Array(a.length),c={},p={};for(let h=0,u=a.length;h<u;++h){let g=a[h];i[h]=g.attribute,c[g.name]=g,p[g.attribute]=g,x.defineProperty(n,g)}Reflect.defineProperty(e,"observedAttributes",{value:i,enumerable:!0}),this.attributes=a,this.propertyLookup=c,this.attributeLookup=p,this.shadowOptions=r.shadowOptions===void 0?Gn:r.shadowOptions===null?void 0:Object.assign(Object.assign({},Gn),r.shadowOptions),this.elementOptions=r.elementOptions===void 0?Xn:Object.assign(Object.assign({},Xn),r.elementOptions),this.styles=ce.normalize(r.styles),this.schema=r.schema,Ft.register(this)}define(e=this.registry,r){let o=this.type;if(!e.get(this.name)){if(jo(this,e,r),this.template===void 0&&Ir.has(this))return Promise.resolve().then(()=>Wo(this)).then(a=>{if(a!==void 0&&!e.get(this.name)){let i=this.platformDefined;this.platformDefined=!0,_o.define(this.name,o,this.elementOptions,e,i)}}).catch(a=>{ql(this,a),x.notify(this,"template")}),this;let n=this.platformDefined;this.platformDefined=!0,_o.define(this.name,o,this.elementOptions,e,n)}return this}static compose(e,r){let o=Un.has(e)||Ft.getByType(e)?new t(class extends e{},r):new t(e,r);return Promise.resolve(o)}static registerBaseType(e){Un.add(e)}};Se.getByType=Ft.getByType;Se.getForInstance=Ft.getForInstance;x.defineProperty(Se.prototype,"template");var Kl={bubbles:!0,composed:!0,cancelable:!0},Go="isConnected",Jn=new WeakMap,Xo=Symbol("fast-late-attribute-observer");function Or(t){var e,r;return(r=(e=t.shadowRoot)!==null&&e!==void 0?e:Jn.get(t))!==null&&r!==void 0?r:null}var Yn,de;(function(t){t[t.connecting=0]="connecting",t[t.connected=1]="connected",t[t.disconnecting=2]="disconnecting",t[t.disconnected=3]="disconnected"})(de||(de={}));var nt=class t{get isConnected(){return x.track(this,Go),this.stage===de.connected}get context(){var e,r;return(r=(e=this.view)===null||e===void 0?void 0:e.context)!==null&&r!==void 0?r:Me.default}get isBound(){var e,r;return(r=(e=this.view)===null||e===void 0?void 0:e.isBound)!==null&&r!==void 0?r:!1}get sourceLifetime(){var e;return(e=this.view)===null||e===void 0?void 0:e.sourceLifetime}get template(){var e;if(this._template===null){let r=this.definition;this.source.resolveTemplate?this._template=this.source.resolveTemplate():r.template&&(this._template=(e=r.template)!==null&&e!==void 0?e:null)}return this._template}set template(e){this._template!==e&&(this._template=e,this.needsInitialization||this.renderTemplate(e))}get shadowOptions(){return this._shadowRootOptions}set shadowOptions(e){if(this._shadowRootOptions===void 0&&e!==void 0){this._shadowRootOptions=e;let r=this.source.shadowRoot;r?this.hasExistingShadowRoot=!0:(r=this.source.attachShadow(e),e.mode==="closed"&&Jn.set(this.source,r))}}get mainStyles(){var e;if(this._mainStyles===null){let r=this.definition;this.source.resolveStyles?this._mainStyles=this.source.resolveStyles():r.styles&&(this._mainStyles=(e=r.styles)!==null&&e!==void 0?e:null)}return this._mainStyles}set mainStyles(e){this._mainStyles!==e&&(this._mainStyles!==null&&this.removeStyles(this._mainStyles),this._mainStyles=e,this.needsInitialization||this.addStyles(e))}constructor(e,r){this.boundObservables=null,this.needsInitialization=!0,this.hasExistingShadowRoot=!1,this.isPrerendered=new Promise(a=>{this._resolvePrerendered=a}),this.isHydrated=new Promise(a=>{this._resolveHydrated=a}),this._template=null,this.stage=de.disconnected,this.guardBehaviorConnection=!1,this.behaviors=null,this.behaviorsConnected=!1,this._mainStyles=null,this.$fastController=this,this.view=null,this._notifier=new $t(e),this.source=e,this.definition=r,this.shadowOptions=r.shadowOptions;let o=Reflect.getPrototypeOf(e),n=o===null?[]:x.getAccessors(o);if(n.length>0){let a=this.boundObservables=Object.create(null);for(let i=0,c=n.length;i<c;++i){let p=n[i].name,h=e[p];h!==void 0&&(delete e[p],a[p]=h)}Object.keys(a).length===0&&(this.boundObservables=null)}this.captureBoundObservables()}get subject(){return this._notifier.subject}notify(e){this._notifier.notify(e)}subscribe(e,r){this._notifier.subscribe(e,r)}unsubscribe(e,r){this._notifier.unsubscribe(e,r)}onUnbind(e){var r;(r=this.view)===null||r===void 0||r.onUnbind(e)}addBehavior(e){var r,o;let n=(r=this.behaviors)!==null&&r!==void 0?r:this.behaviors=new Map,a=(o=n.get(e))!==null&&o!==void 0?o:0;a===0?(n.set(e,1),e.addedCallback&&e.addedCallback(this),e.connectedCallback&&!this.guardBehaviorConnection&&(this.stage===de.connected||this.stage===de.connecting)&&e.connectedCallback(this)):n.set(e,a+1)}removeBehavior(e,r=!1){let o=this.behaviors;if(o===null)return;let n=o.get(e);n!==void 0&&(n===1||r?(o.delete(e),e.disconnectedCallback&&this.stage!==de.disconnected&&e.disconnectedCallback(this),e.removedCallback&&e.removedCallback(this)):o.set(e,n-1))}addStyles(e){var r;if(!e)return;let o=this.source;e instanceof HTMLElement?((r=Or(o))!==null&&r!==void 0?r:this.source).append(e):e.isAttachedTo(o)||e.addStylesTo(o)}removeStyles(e){var r;if(!e)return;let o=this.source;e instanceof HTMLElement?((r=Or(o))!==null&&r!==void 0?r:o).removeChild(e):e.isAttachedTo(o)&&e.removeStylesFrom(o)}connect(){this.stage===de.disconnected&&(this.stage=de.connecting,this.captureBoundObservables(),this.syncLateAttributes(),this.observeLateAttributes(),this.bindObservables(),this.connectBehaviors(),this.needsInitialization?(this.renderTemplate(this.template),this.addStyles(this.mainStyles),this.needsInitialization=!1):this.view!==null&&this.view.bind(this.source),this.stage=de.connected,x.notify(this,Go))}bindObservables(){if(this.boundObservables!==null){let e=this.source,r=this.boundObservables,o=Object.keys(r);for(let n=0,a=o.length;n<a;++n){let i=o[n];e[i]=r[i]}this.boundObservables=null}}captureBoundObservables(){let e=this.source,r=Object.getOwnPropertyNames(e),o=a=>{let i=Reflect.getPrototypeOf(e);for(;i!==null;){let c=Reflect.getOwnPropertyDescriptor(i,a);if(c?.get||c?.set)return!0;i=Reflect.getPrototypeOf(i)}return!1},n=this.boundObservables;for(let a=0,i=r.length;a<i;++a){let p=r[a];if(!o(p))continue;let h=e[p];if(h===void 0){delete e[p];continue}delete e[p],(n??(n=this.boundObservables=Object.create(null)))[p]=h}}syncLateAttributes(){let e=Hr(this.definition);if(e!==null)for(let r of Object.keys(e))this.source.hasAttribute(r)&&this.onAttributeChangedCallback(r,null,this.source.getAttribute(r))}observeLateAttributes(){let e=Hr(this.definition);if(e===null)return;let r=this.source;r[Xo]===void 0&&(r[Xo]=new MutationObserver(o=>{let n=r.$fastController,a=Hr(n.definition);if(a!==null)for(let i=0,c=o.length;i<c;++i){let p=o[i].attributeName;p===null||a[p]===void 0||n.onAttributeChangedCallback(p,null,r.getAttribute(p))}}),r[Xo].observe(r,{attributes:!0,attributeFilter:Object.keys(e)}))}connectBehaviors(){if(this.behaviorsConnected===!1){let e=this.behaviors;if(e!==null){this.guardBehaviorConnection=!0;for(let r of e.keys())r.connectedCallback&&r.connectedCallback(this);this.guardBehaviorConnection=!1}this.behaviorsConnected=!0}}disconnectBehaviors(){if(this.behaviorsConnected===!0){let e=this.behaviors;if(e!==null)for(let r of e.keys())r.disconnectedCallback&&r.disconnectedCallback(this);this.behaviorsConnected=!1}}disconnect(){this.stage===de.connected&&(this.stage=de.disconnecting,x.notify(this,Go),this.view!==null&&this.view.unbind(),this.disconnectBehaviors(),this.stage=de.disconnected)}onAttributeChangedCallback(e,r,o){let n=this.definition.attributeLookup[e];n!==void 0&&n.onAttributeChangedCallback(this.source,o)}emit(e,r,o){return this.stage===de.connected?this.source.dispatchEvent(new CustomEvent(e,Object.assign(Object.assign({detail:r},Kl),o))):!1}renderTemplate(e){var r;let o=this.source,n=(r=Or(o))!==null&&r!==void 0?r:o;if(this.view!==null)this.view.dispose(),this.view=null;else if((!this.needsInitialization||this.hasExistingShadowRoot)&&(!this.hasExistingShadowRoot||!this.needsInitialization))for(let a=n.firstChild;a!==null;a=n.firstChild)n.removeChild(a);if(e){let a=this.hasExistingShadowRoot&&this.needsInitialization,i=!1;a&&t.hydrationHook&&(i=t.hydrationHook(this,e,o,n)),i||this.renderClientSide(e,o,n),this._resolvePrerendered(a),this._resolveHydrated(i)}else this.needsInitialization&&(this._resolvePrerendered(!1),this._resolveHydrated(!1))}renderClientSide(e,r,o){if(this.hasExistingShadowRoot){for(let n=o.firstChild;n!==null;n=o.firstChild)o.removeChild(n);this.hasExistingShadowRoot=!1}this.view=e.render(r,o,r),this.view.sourceLifetime=ot.coupled}static forCustomElement(e,r=!1){let o=e.$fastController;if(o!==void 0&&!r)return o;let n=Se.getForInstance(e);if(n===void 0)throw G.error(M.missingElementDefinition);if(n.template===void 0&&jn(n,e)){let a=x.getNotifier(n),i={handleChange:()=>{a.unsubscribe(i,"template"),Wn(n,c=>{let p=c;t.forCustomElement(p,!0),p.isConnected&&p.$fastController.connect()})}};a.subscribe(i,"template")}return e.$fastController=new Yn(e,n)}static setStrategy(e){Yn=e}static installHydrationHook(e){t.hydrationHook=e}};nt.hydrationHook=null;le(nt);nt.setStrategy(nt);function Dr(t){var e;return"adoptedStyleSheets"in t?t:(e=Or(t))!==null&&e!==void 0?e:t.getRootNode()}var Er=class t{constructor(e){let r=t.styleSheetCache;this.sheets=e.map(o=>{if(o instanceof CSSStyleSheet)return o;let n=r.get(o);return n===void 0&&(n=new CSSStyleSheet,n.replaceSync(o),r.set(o,n)),n})}addStylesTo(e){Zn(Dr(e),this.sheets)}removeStylesFrom(e){ea(Dr(e),this.sheets)}};Er.styleSheetCache=new Map;var Yl=0,Ql=()=>`fast-${++Yl}`;function Qn(t){return t===document?document.body:t}var Uo=class{constructor(e){this.styles=e,this.styleClass=Ql()}addStylesTo(e){e=Qn(Dr(e));let r=this.styles,o=this.styleClass;for(let n=0;n<r.length;n++){let a=document.createElement("style");a.innerHTML=r[n],a.className=o,e.append(a)}}removeStylesFrom(e){e=Qn(Dr(e));let r=e.querySelectorAll(`.${this.styleClass}`);for(let o=0,n=r.length;o<n;++o)e.removeChild(r[o])}},Zn=(t,e)=>{t.adoptedStyleSheets=[...t.adoptedStyleSheets,...e]},ea=(t,e)=>{t.adoptedStyleSheets=t.adoptedStyleSheets.filter(r=>e.indexOf(r)===-1)};if(ce.supportsAdoptedStyleSheets){try{document.adoptedStyleSheets.push(),document.adoptedStyleSheets.splice(),Zn=(t,e)=>{t.adoptedStyleSheets.push(...e)},ea=(t,e)=>{for(let r of e){let o=t.adoptedStyleSheets.indexOf(r);o!==-1&&t.adoptedStyleSheets.splice(o,1)}}}catch{}ce.setDefaultStrategy(Er)}else ce.setDefaultStrategy(Uo);function ta(t){let e=class extends t{constructor(){super(),nt.forCustomElement(this)}$emit(r,o,n){return this.$fastController.emit(r,o,n)}connectedCallback(){this.$fastController.connect()}disconnectedCallback(){this.$fastController.disconnect()}attributeChangedCallback(r,o,n){this.$fastController.onAttributeChangedCallback(r,o,n)}};return Se.registerBaseType(e),e}function Jl(t){return typeof t?.then=="function"}function Zl(t,e,r){return Array.isArray(e)&&(r=e,e=void 0),(Ae(t)?Se.compose(t,e):Se.compose(this,t)).then(n=>{jo(n,n.registry,r);let a=Wo(n);return Jl(a)?a.then(()=>n.define().type):n.define().type})}function ec(t){return ta(t)}var _=Object.assign(ta(HTMLElement),{from:ec,define:Zl});function Lr(t,e,r){return Object.assign({},r,{get(){return x.trackVolatile(),r.get.apply(this)}})}var qo=wt(),Ko=Object.freeze({getForInstance:qo.getForInstance,getByType:qo.getByType,define(t){return qo.register({type:t}),t}});function ra(t,e){let r=[],o="";for(let n=0,a=t.length-1;n<a;++n){o+=t[n];let i=e[n];Ko.getForInstance(i)!==void 0&&(i=i.createCSS()),i instanceof ce||i instanceof CSSStyleSheet?(o.trim()!==""&&(r.push(o),o=""),r.push(i)):o+=i}return o+=t[t.length-1],o.trim()!==""&&r.push(o),r}var v=((t,...e)=>new ce(ra(t,e))),Rr=class{constructor(e){this.value=e.length===0?"":e.length===1?e[0]:new ce(e)}createCSS(){return this.value}};Ko.define(Rr);v.partial=(t,...e)=>new Rr(ra(t,e));var Yo=`fast-${Math.random().toString(36).substring(2,8)}`,zr=`${Yo}{`,Yt=`}${Yo}`,tc=Yt.length,rc=0,Qt=()=>`${Yo}-${++rc}`,Mr=Object.freeze({interpolation:t=>`${zr}${t}${Yt}`,attribute:t=>`${Qt()}="${zr}${t}${Yt}"`,comment:t=>`<!--${zr}${t}${Yt}-->`}),Jt=Object.freeze({parse(t,e){let r=t.split(zr);if(r.length===1)return null;let o=[];for(let n=0,a=r.length;n<a;++n){let i=r[n],c=i.indexOf(Yt),p;if(c===-1)p=i;else{let h=i.substring(0,c);o.push(e[h]),p=i.substring(c+tc)}p!==""&&o.push(p)}return o}});var Qo=wt(),re=Object.freeze({getForInstance:Qo.getForInstance,getByType:Qo.getByType,define(t,e){return e=e||{},e.type=t,Qo.register(e),t},assignAspect(t,e){if(!e){t.aspectType=T.content;return}switch(t.sourceAspect=e,e[0]){case":":t.targetAspect=e.substring(1),t.aspectType=t.targetAspect==="classList"?T.tokenList:T.property;break;case"?":t.targetAspect=e.substring(1),t.aspectType=T.booleanAttribute;break;case"@":t.targetAspect=e.substring(1),t.aspectType=T.event;break;default:t.targetAspect=e,t.aspectType=T.attribute;break}}});var ft=class{constructor(e){this.options=e}createHTML(e){return Mr.attribute(e(this))}createBehavior(){return this}};le(ft);var oc=t=>t.nodeType===1,Jo=t=>t?e=>e.nodeType===1&&e.matches(t):oc,Zt=class extends ft{get id(){return this._id}set id(e){this._id=e,this._controllerProperty=`${e}-c`}bind(e){let r=e.targets[this.targetNodeId];r[this._controllerProperty]=e,this.updateTarget(e.source,this.computeNodes(r)),this.observe(r),e.onUnbind(this)}unbind(e){let r=e.targets[this.targetNodeId];this.updateTarget(e.source,An),this.disconnect(r),r[this._controllerProperty]=null}getSource(e){return e[this._controllerProperty].source}updateTarget(e,r){e[this.options.property]=r}computeNodes(e){let r=this.getNodes(e);return"filter"in this.options&&(r=r.filter(this.options.filter)),r}};var nc=Symbol(),aa=new WeakMap;function ac(t){let e=Object.freeze(Object.assign(Object.assign({},t),{[nc]:!0}));return aa.set(e,e),e}function oa(t){return t.nodeType===Node.COMMENT_NODE}function na(t){let e=t.getAttribute("data-fe");if(e===null)return null;let r=e.trim();if(!/^\d+$/.test(r))throw G.error(M.invalidHydrationAttributeMarker,{value:e});let o=parseInt(r,10);if(o<1)throw G.error(M.invalidHydrationAttributeMarker,{value:e});return o}var At=ac({attributeMarkerName:"data-fe",contentBindingStartMarker(){return"fe:b"},contentBindingEndMarker(){return"fe:/b"},repeatStartMarker(){return"fe:r"},repeatEndMarker(){return"fe:/r"},elementBoundaryStartMarker(){return"fe:e"},elementBoundaryEndMarker(){return"fe:/e"},parseAttributeBindingCount:na,resolveAttributeBindings(t,e,r){let o=na(t);return o!==null?{factoryIndices:Array.from({length:o},(a,i)=>e+i),nextFactoryPointer:e+o,cleanup:()=>t.removeAttribute("data-fe")}:null},resolveContentBinding(t,e,r){return t==="fe:b"?{factoryIndices:[e],nextFactoryPointer:e+1}:null},isContentBindingStartMarker(t){return t==="fe:b"},isContentBindingEndMarker(t){return t==="fe:/b"},isRepeatViewStartMarker(t){return t==="fe:r"},isRepeatViewEndMarker(t){return t==="fe:/r"},isElementBoundaryStartMarker(t){return oa(t)&&t.data==="fe:e"},isElementBoundaryEndMarker(t){return oa(t)&&t.data==="fe:/e"}}),ic=aa.get(At);function ia(){return ic}var er=Symbol.for("fe-hydration");function _r(t){return t[er]===er}var sa="unknown",la="content following `<!--fe:b-->` content binding marker",ca="matching `<!--fe:/b-->` content binding close marker",da="matching `<!--fe:/e-->` element boundary close marker";function ua(t,e){let r=e?`: ${e}`:"";return`Hydration mismatch in <${t}>${r}. Install hydrationDebugger() from "@microsoft/fast-element/hydration.js" and pass it as enableHydration({ debugger: hydrationDebugger() }) for an "Expected / Received" report including the SSR HTML snippet.`}function Zo(t){return`no more attribute bindings (template defines ${t})`}function pa(t){return`no more content bindings (template defines ${t})`}function ha(t,e){let r=(t??sa).toLowerCase();return ua(r,e)}var sc={formatBindingMismatch(t,e,r,o){return{message:ha(o,void 0)}},formatStructuralError(t,e,r){return{message:ha(e,r)}}},lc=sc;function Vr(){return lc}function jr(t){var e;return t?(e=t.getRootNode().host)===null||e===void 0?void 0:e.nodeName:void 0}var en,tn,Mu=(en=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(customElements),"define"))===null||en===void 0?void 0:en.value,_u=(tn=Object.getOwnPropertyDescriptor(Array.prototype,Symbol.iterator))===null||tn===void 0?void 0:tn.value,cc=new WeakMap;function fa(t){return cc.get(Object.getPrototypeOf(t))===!0}function Wr(t){return t.nodeType===8}function dc(t){return t.nodeType===3}function ma(t){return Wr(t)||dc(t)?t.data.length:t.childNodes.length}var ba=133;function rn(t,e){let r=document.createRange();return r.setStart(t,0),r.setEnd(e,ma(e)),r}function ga(t,e,r=t){let o=rn(t,e),n=o.startContainer===t?document.createTreeWalker(o.commonAncestorContainer,ba):null,a=e.contains(r),i=!1;n!==null&&(n.currentNode=r);function c(p){if(n===null||!i&&p&&n.currentNode.contains(e))return null;let h=n.currentNode,u=p?n.nextSibling():n.nextNode();return i||!a||e.contains(u)?(u===e&&(a=!0),u):(n.currentNode=h,null)}return[c,()=>{if(n!==null&&!i&&(o.startContainer!==t||o.endContainer!==e||o.endOffset!==ma(e)||n.currentNode!==t&&n.currentNode!==e&&!o.intersectsNode(n.currentNode))){let p=n.currentNode;n=document.createTreeWalker(n.root,n.whatToShow,{acceptNode:h=>o.comparePoint(h,0)===0?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}),n.currentNode=p,i=!0}}]}function va(t,e){let r=t.parentNode;if(r===null||r!==e.parentNode||t!==e&&!(t.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)){let[i,c]=ga(t,e);return[i,c,()=>{}]}let o=t,n=null;function a(i=!1){if(n!==null)return n[0](i);if(i&&o===e)return null;let c=o;do if(i){if(c===e)return null;c=c.nextSibling}else{let p=c;for(c=c.firstChild;c===null;){if(p===e)return null;if(c=p.nextSibling,p=p.parentNode,p===r||p===null)break}}while(c!==null&&!(ba&1<<c.nodeType-1));return c!==null&&(o=c),c}return[a,()=>n?.[1](),()=>{n??(n=ga(t,e,o))}]}var tr=class extends Error{constructor(e,r,o,n,a){super(e),this.factories=r,this.node=o,this.expected=n,this.received=a}},xa=Element.prototype.removeAttribute,ya=Element.prototype.getAttribute,uc=Element.prototype.hasAttribute;function Sa(t,e,r){let o=t;for(;o!==null;){let n=Object.getOwnPropertyDescriptor(o,e);if(n!==void 0)return n.value===r;o=Object.getPrototypeOf(o)}return!1}function ka(t,e){return e?uc.call(t,"is")||!Sa(t,"removeAttribute",xa):t.localName.includes("-")||t.hasAttribute("is")||"attributeChangedCallback"in t||t.removeAttribute!==xa}function Tt(t,e,r){let o=Vr().formatStructuralError(t,jr(t),r);throw new tr(o.message,e,t,o.expected,o.received)}function Ba(t,e,r){var o;let[n,a,i]=va(t,e),c={},p={},h=ia(),u=h===At;h!==At&&i();let g=fc(r),k=g,$=t;for(;$!==null;){switch($.nodeType){case Node.ELEMENT_NODE:{let I=$,se=u&&I.localName.includes("-"),Nr=se&&fa(I);if((se?!Sa(I,"getAttribute",ya):I.getAttribute!==ya)&&i(),u){let Xt=At.parseAttributeBindingCount(I);if(Xt!==null){Xt>4294967295&&At.resolveAttributeBindings(I,k,g);for(let Ut=0;Ut<Xt;Ut++){let $n=r[k++];$n||Tt($,r,Zo(r.length)),rr($n,$,c)}ka(I,Nr)&&i(),I.removeAttribute("data-fe"),a()}break}let ze=h.resolveAttributeBindings(I,k,g);if(ze!==null){k=ze.nextFactoryPointer;for(let Xt of ze.factoryIndices){let Ut=r[Xt];Ut||Tt($,r,Zo(r.length)),rr(Ut,$,c)}ka(I,!1)&&i(),(o=ze.cleanup)===null||o===void 0||o.call(ze),a()}break}case 8:{let I=$.data;if(u?I==="fe:e":h.isElementBoundaryStartMarker($))$.data="",hc(n,r,$,h,u);else{let se;if(u){if(I!=="fe:b")break;se=k++}else{let ze=h.resolveContentBinding(I,k,g);if(ze===null)break;k=ze.nextFactoryPointer,se=ze.factoryIndices[0]}let Nr=r[se];Nr||Tt($,r,pa(r.length)),pc($,n,Nr,r,c,p,h,u)}break}}$=n()}return{targets:c,boundaries:p}}function pc(t,e,r,o,n,a,i,c){let p=e(!0);t.data="",p===null&&Tt(t,o,la);let h=p,u=0;for(;p!==null;){if(Wr(p)){if(c?p.data==="fe:b":i.isContentBindingStartMarker(p.data))u++;else if(c?p.data==="fe:/b":i.isContentBindingEndMarker(p.data)){if(u===0)break;u--}}p=e(!0)}p===null&&Tt(t,o,ca),p.data="",p!==h&&p.previousSibling!==null&&(a[r.targetNodeId]={first:h,last:p.previousSibling}),rr(r,p,n)}function hc(t,e,r,o,n){let a=0,i=t(!0);for(;i!==null;){if(Wr(i)){if(n?i.data==="fe:e":o.isElementBoundaryStartMarker(i))i.data="",a++;else if((n?i.data==="fe:/e":o.isElementBoundaryEndMarker(i))&&(i.data="",a--===0))return}i=t(!0)}Tt(r,e,da)}function fc(t){let e=0;for(;e<t.length&&t[e].targetNodeId==="h";)e++;return e}function rr(t,e,r){let o=t.targetNodeId;if(o===void 0)throw new Error("Factory could not be target to the node");r[o]=e}function Ct(t,e){let r=t.parentNode,o=t,n;for(;o!==e;){if(n=o.nextSibling,!n)throw new Error(`Unmatched first/last child inside "${e.getRootNode().host.nodeName}".`);r.removeChild(o),o=n}r.removeChild(e)}var or=class{constructor(){this.index=0,this.length=0}get event(){return Me.getEvent()}get isEven(){return this.index%2===0}get isOdd(){return this.index%2!==0}get isFirst(){return this.index===0}get isInMiddle(){return!this.isFirst&&!this.isLast}get isLast(){return this.index===this.length-1}eventDetail(){return this.event.detail}eventTarget(){return this.event.target}},gt=class extends or{constructor(e,r,o){super(),this.fragment=e,this.factories=r,this.targets=o,this.behaviors=null,this.unbindables=[],this.source=null,this.isBound=!1,this.sourceLifetime=ot.unknown,this._skipAttrUpdates=!1,this.isPrerendered=Promise.resolve(!1),this.isHydrated=Promise.resolve(!1),this.context=this,this.firstChild=e.firstChild,this.lastChild=e.lastChild}appendTo(e){e.appendChild(this.fragment)}insertBefore(e){if(this.fragment.hasChildNodes())e.parentNode.insertBefore(this.fragment,e);else{let r=this.lastChild;if(e.previousSibling===r)return;let o=e.parentNode,n=this.firstChild,a;for(;n!==r;)a=n.nextSibling,o.insertBefore(n,e),n=a;o.insertBefore(r,e)}}remove(){let e=this.fragment,r=this.lastChild,o=this.firstChild,n;for(;o!==r;)n=o.nextSibling,e.appendChild(o),o=n;e.appendChild(r)}dispose(){Ct(this.firstChild,this.lastChild),this.unbind()}onUnbind(e){this.unbindables.push(e)}bind(e,r=this){if(this.source===e&&this.context===r)return;let o=this.behaviors;if(o===null){this.source=e,this.context=r,this.behaviors=o=new Array(this.factories.length);let n=this.factories;for(let a=0,i=n.length;a<i;++a){let c=n[a].createBehavior();c.bind(this),o[a]=c}}else{this.source!==null&&this.evaluateUnbindables(),this.isBound=!1,this.source=e,this.context=r;for(let n=0,a=o.length;n<a;++n)o[n].bind(this)}this.isBound=!0}unbind(){!this.isBound||this.source===null||(this.evaluateUnbindables(),this.source=null,this.context=this,this.isBound=!1)}evaluateUnbindables(){let e=this.unbindables;for(let r=0,o=e.length;r<o;++r)e[r].unbind(this);e.length=0}static disposeContiguousBatch(e){if(e.length!==0){Ct(e[0].firstChild,e[e.length-1].lastChild);for(let r=0,o=e.length;r<o;++r)e[r].unbind()}}};le(gt);x.defineProperty(gt.prototype,"index");x.defineProperty(gt.prototype,"length");var wa,mt={unhydrated:"unhydrated",hydrating:"hydrating",hydrated:"hydrated"},on=class extends Error{constructor(e,r,o,n,a,i){super(e),this.factory=r,this.fragment=o,this.templateString=n,this.expected=a,this.received=i}},nn=class extends or{get hydrationStage(){return this._hydrationStage}get targets(){return this._targets}get bindingViewBoundaries(){return this._bindingViewBoundaries}constructor(e,r,o,n){super(),this.firstChild=e,this.lastChild=r,this.sourceTemplate=o,this.hostBindingTarget=n,this[wa]=er,this.context=this,this.source=null,this.isBound=!1,this.sourceLifetime=ot.unknown,this.unbindables=[],this.fragment=null,this.behaviors=null,this._hydrationStage=mt.unhydrated,this._bindingViewBoundaries={},this._targets={},this.factories=o.compile().factories}insertBefore(e){if(this.fragment!==null)if(this.fragment.hasChildNodes())e.parentNode.insertBefore(this.fragment,e);else{let r=this.lastChild;if(e.previousSibling===r)return;let o=e.parentNode,n=this.firstChild,a;for(;n!==r;)a=n.nextSibling,o.insertBefore(n,e),n=a;o.insertBefore(r,e)}}appendTo(e){this.fragment!==null&&e.appendChild(this.fragment)}remove(){let e=this.fragment||(this.fragment=document.createDocumentFragment()),r=this.lastChild,o=this.firstChild,n;for(;o!==r;){if(n=o.nextSibling,!n)throw new Error(`Unmatched first/last child inside "${r.getRootNode().host.nodeName}".`);e.appendChild(o),o=n}e.appendChild(r)}bind(e,r=this){if(this.source===e&&this.context===r)return;this.hydrationStage!==mt.hydrated&&(this._hydrationStage=mt.hydrating);let o=this.behaviors;if(o===null){this.source=e,this.context=r;try{let{targets:a,boundaries:i}=Ba(this.firstChild,this.lastChild,this.factories);this._targets=a,this._bindingViewBoundaries=i}catch(a){if(a instanceof tr){let i=this.sourceTemplate.html;typeof i!="string"&&(i=i.innerHTML),a.templateString=i}throw a}this.behaviors=o=new Array(this.factories.length);let n=this.factories;for(let a=0,i=n.length;a<i;++a){let c=n[a];if(c.targetNodeId==="h"&&this.hostBindingTarget&&rr(c,this.hostBindingTarget,this._targets),c.targetNodeId in this.targets){let p=c.createBehavior();p.bind(this),o[a]=p}else{let p=this.sourceTemplate.html;typeof p!="string"&&(p=p.innerHTML);let h=rn(this.firstChild,this.lastChild).cloneContents(),u=Vr().formatBindingMismatch(c,this.firstChild,this.lastChild,jr(this.firstChild));throw new on(u.message,c,h,p,u.expected,u.received)}}}else{this.source!==null&&this.evaluateUnbindables(),this.isBound=!1,this.source=e,this.context=r;for(let n=0,a=o.length;n<a;++n)o[n].bind(this)}this.isBound=!0,this._hydrationStage=mt.hydrated}unbind(){!this.isBound||this.source===null||(this.evaluateUnbindables(),this.source=null,this.context=this,this.isBound=!1)}dispose(){Ct(this.firstChild,this.lastChild),this.unbind()}onUnbind(e){this.unbindables.push(e)}evaluateUnbindables(){let e=this.unbindables;for(let r=0,o=e.length;r<o;++r)e[r].unbind(this);e.length=0}};wa=er;le(nn);function gc(t){return t.create!==void 0}function Na(t,e){if(t.nodeType!==8){t.textContent=e;return}let r=t.$fastText;r!==void 0&&(r.textContent=e),e===""?r?.remove():(r===void 0&&(t.$fastText=r=document.createTextNode(e)),r.parentNode!==t.parentNode&&t.parentNode.insertBefore(r,t))}function mc(t,e,r,o){if(r==null&&(r=""),gc(r)){Na(t,"");let n=t.$fastView;if(n===void 0)if(_r(o)&&_r(r)&&o.bindingViewBoundaries[this.targetNodeId]!==void 0&&o.hydrationStage!==mt.hydrated){let a=o.bindingViewBoundaries[this.targetNodeId];n=r.hydrate(a.first,a.last)}else n=r.create();else t.$fastTemplate!==r&&(n.isComposed&&(n.remove(),n.unbind()),n=r.create());n.isComposed?n.needsBindOnly&&(n.needsBindOnly=!1,n.bind(o.source,o.context)):(n.isComposed=!0,n.bind(o.source,o.context),n.insertBefore(t),t.$fastView=n,t.$fastTemplate=r)}else{let n=t.$fastView;if(n!==void 0&&n.isComposed&&(n.isComposed=!1,n.remove(),n.needsBindOnly?n.needsBindOnly=!1:n.unbind()),n===void 0&&_r(o)&&o.hydrationStage!==mt.hydrated){let a=o.bindingViewBoundaries[this.targetNodeId];a!==void 0&&(t.nodeType===8&&a.first===a.last&&a.first.nodeType===3?t.$fastText=a.first:Ct(a.first,a.last),delete o.bindingViewBoundaries[this.targetNodeId])}Na(t,r)}}function bc(t,e,r){var o;let n=`${this.id}-t`,a=(o=t[n])!==null&&o!==void 0?o:t[n]={v:0,cv:Object.create(null)},i=a.cv,c=a.v,p=t[e];if(r!=null&&r.length){let h=r.split(/\s+/);for(let u=0,g=h.length;u<g;++u){let k=h[u];k!==""&&(i[k]=c,p.add(k))}}if(a.v=c+1,c!==0){c-=1;for(let h in i)i[h]===c&&p.remove(h)}}var vc={[T.attribute]:Ve.setAttribute,[T.booleanAttribute]:Ve.setBooleanAttribute,[T.property]:(t,e,r)=>t[e]=r,[T.content]:mc,[T.tokenList]:bc,[T.event]:()=>{}},Be=class{constructor(e){this.updateTarget=null,this.aspectType=T.content,this.dataBinding=e}createHTML(e){return Mr.interpolation(e(this))}createBehavior(){var e;if(this.updateTarget===null){let r=vc[this.aspectType],o=(e=this.dataBinding.policy)!==null&&e!==void 0?e:this.policy;if(!r)throw G.error(M.unsupportedBindingBehavior);this.data=`${this.id}-d`,this.updateTarget=o.protect(this.targetTagName,this.aspectType,this.targetAspect,r)}return this}bind(e){var r;let o=e.targets[this.targetNodeId];switch(this.aspectType){case T.event:o[this.data]=e,o.addEventListener(this.targetAspect,this,this.dataBinding.options);break;case T.content:e.onUnbind(this);default:{let n=(r=o[this.data])!==null&&r!==void 0?r:o[this.data]=this.dataBinding.createObserver(this,this);n.target=o,n.controller=e;let a=n.bind(e);if(e._skipAttrUpdates&&(this.aspectType===T.attribute||this.aspectType===T.booleanAttribute))break;this.updateTarget(o,this.targetAspect,a,e);break}}}unbind(e){let o=e.targets[this.targetNodeId].$fastView;o!==void 0&&o.isComposed&&(o.unbind(),o.needsBindOnly=!0)}handleEvent(e){let r=e.currentTarget[this.data];if(r.isBound){Me.setEvent(e);let o=this.dataBinding.evaluate(r.source,r.context);Me.setEvent(null),o!==!0&&e.preventDefault()}}handleChange(e,r){let o=r.controller;if(!o.isBound)return;let n=r.target;this.updateTarget(n,this.targetAspect,r.bind(o),o)}};re.define(Be,{aspected:!0});var Aa=(t,e)=>`${t}.${e}`,$a={},Ce={index:0,node:null};function Pa(t){t.startsWith("fast-")||G.warn(M.hostBindingWithoutHost,{name:t})}var xc=new Proxy(document.createElement("div"),{get(t,e){Pa(e);let r=Reflect.get(t,e);return Ae(r)?r.bind(t):r},set(t,e,r){return Pa(e),Reflect.set(t,e,r)}}),an=class{constructor(e,r,o){this.fragment=e,this.directives=r,this.policy=o,this.proto=null,this.nodeIds=new Set,this.descriptors={},this.factories=[]}addFactory(e,r,o,n,a){var i,c;this.nodeIds.has(o)||(this.nodeIds.add(o),this.addTargetDescriptor(r,o,n)),e.id=(i=e.id)!==null&&i!==void 0?i:Qt(),e.targetNodeId=o,e.targetTagName=a,e.policy=(c=e.policy)!==null&&c!==void 0?c:this.policy,this.factories.push(e)}freeze(){return this.proto=Object.create(null,this.descriptors),this}addTargetDescriptor(e,r,o){let n=this.descriptors;if(r==="r"||r==="h"||n[r])return;if(!n[e]){let i=e.lastIndexOf("."),c=e.substring(0,i),p=parseInt(e.substring(i+1),10);this.addTargetDescriptor(c,e,p)}let a=$a[r];if(!a){let i=`_${r}`;$a[r]=a={get(){var c;return(c=this[i])!==null&&c!==void 0?c:this[i]=this[e].childNodes[o]}}}n[r]=a}createView(e){let r=this.fragment.cloneNode(!0),o=Object.create(this.proto);o.r=r,o.h=e??xc;for(let n of this.nodeIds)Reflect.get(o,n);return new gt(r,this.factories,o)}};function Ta(t,e,r,o,n,a=!1){let i=r.attributes,c=t.directives;for(let p=0,h=i.length;p<h;++p){let u=i[p],g=u.value,k=Jt.parse(g,c),$=null;k===null?a&&($=new Be(Fr(()=>g,t.policy)),re.assignAspect($,u.name)):$=Gr.aggregate(k,t.policy),$!==null&&(r.removeAttributeNode(u),p--,h--,t.addFactory($,e,o,n,r.tagName))}}function yc(t,e,r,o,n){let a=Jt.parse(e.textContent,t.directives);if(a===null)return Ce.node=e.nextSibling,Ce.index=n+1,Ce;let i,c=i=e;for(let p=0,h=a.length;p<h;++p){let u=a[p];if(p!==0&&(n++,o=Aa(r,n),i=c.parentNode.insertBefore(document.createTextNode(""),c.nextSibling)),te(u))i.textContent=u;else{if(re.assignAspect(u),u instanceof Be){let g=document.createComment("");i.parentNode.replaceChild(g,i),i=g}else i.textContent=" ";t.addFactory(u,r,o,n,null)}c=i}return Ce.index=n+1,Ce.node=c.nextSibling,Ce}function Ca(t,e,r){let o=0,n=e.firstChild;for(;n;){let a=kc(t,r,n,o);n=a.node,o=a.index}}function kc(t,e,r,o){let n=Aa(e,o);switch(r.nodeType){case 1:Ta(t,e,r,n,o),Ca(t,r,n);break;case 3:return yc(t,r,e,n,o);case 8:{let a=Jt.parse(r.data,t.directives);a!==null&&t.addFactory(Gr.aggregate(a),e,n,o,null);break}}return Ce.index=o+1,Ce.node=r.nextSibling,Ce}function Sc(t,e){if(!t||t.nodeType!==8&&t.nodeType!==3)return!1;let r=Jt.parse(t.data,e);return r!==null&&(t.nodeType===8||!te(r[0]))}var Fa="TEMPLATE",Gr={compile(t,e,r=Ve.policy){let o;if(te(t)){o=document.createElement(Fa),o.innerHTML=r.createHTML(t);let i=o.content.firstElementChild;i!==null&&i.tagName===Fa&&(o=i)}else o=t;!o.content.firstChild&&!o.content.lastChild&&o.content.appendChild(document.createComment(""));let n=document.adoptNode(o.content),a=new an(n,e,r);return Ta(a,"",o,"h",0,!0),(Sc(n.firstChild,e)||n.childNodes.length===1&&Object.keys(e).length>0)&&n.insertBefore(document.createComment(""),n.firstChild),Ca(a,n,"r"),Ce.node=null,a.freeze()},setDefaultStrategy(t){this.compile=t},aggregate(t,e=Ve.policy){if(t.length===1)return t[0];let r,o=!1,n,a=t.length,i=t.map(h=>te(h)?()=>h:(r=h.sourceAspect||r,o=o||h.dataBinding.isVolatile,n=n||h.dataBinding.policy,h.dataBinding.evaluate)),c=(h,u)=>{let g="";for(let k=0;k<a;++k)g+=i[k](h,u);return g},p=new Be(Ar(c,n??e,o));return re.assignAspect(p,r),p}};var nr=class extends ft{bind(e){e.source[this.options]=e.targets[this.targetNodeId]}};re.define(nr);var X=t=>new nr(t);var Bc=/([ \x09\x0a\x0c\x0d])([^\0-\x1F\x7F-\x9F "'>=/]+)([ \x09\x0a\x0c\x0d]*=[ \x09\x0a\x0c\x0d]*(?:[^ \x09\x0a\x0c\x0d"'`<>=]*|"[^"]*|'[^']*))$/,wc=Object.create(null),we=class{constructor(e,r=wc){this.html=e,this.factories=r}createHTML(e){let r=this.factories;for(let o in r)e(r[o]);return this.html}};we.empty=new we("");re.define(we);function Nc(t,e,r,o=re.getForInstance(t)){if(o.aspected){let n=Bc.exec(e);n!==null&&re.assignAspect(t,n[2])}return t.createHTML(r)}var ar=class t{constructor(e,r={},o){this.policy=o,this.result=null,this.html=e,this.factories=r}compile(){return this.result===null&&(this.result=Gr.compile(this.html,this.factories,this.policy)),this.result}inline(){return new we(te(this.html)?this.html:this.html.innerHTML,this.factories)}withPolicy(e){if(this.result)throw G.error(M.cannotSetTemplatePolicyAfterCompilation);if(this.policy)throw G.error(M.onlySetTemplatePolicyOnce);return this.policy=e,this}render(e,r,o){let n=this.create(o);return n.bind(e),n.appendTo(r),n}create(e){return this.compile().createView(e)}static create(e,r,o){let n="",a=Object.create(null),i=c=>{var p;let h=(p=c.id)!==null&&p!==void 0?p:c.id=Qt();return a[h]=c,h};for(let c=0,p=e.length-1;c<p;++c){let h=e[c],u=r[c],g;if(n+=h,Ae(u))u=new Be(Ar(u));else if(u instanceof rt)u=new Be(u);else if(!(g=re.getForInstance(u))){let k=u;u=new Be(Fr(()=>k))}n+=Nc(u,h,i,g)}return new t(n+e[e.length-1],a,o)}};le(ar);var w=((t,...e)=>{if(Array.isArray(t)&&Array.isArray(t.raw))return ar.create(t,e);throw G.error(M.directCallToHTMLTagNotAllowed)});w.partial=t=>new we(t);var Ia="slotchange",ir=class extends Zt{observe(e){e.addEventListener(Ia,this)}disconnect(e){e.removeEventListener(Ia,this)}getNodes(e){return e.assignedNodes(this.options)}handleEvent(e){let r=e.currentTarget;this.updateTarget(this.getSource(r),this.computeNodes(r))}};re.define(ir);function Ie(t){return te(t)&&(t={property:t}),new ir(t)}var $c=":host([hidden]){display:none}";function L(t){return`${$c}:host{display:${t}}`}var me="var(--colorNeutralForeground1)",Xr="var(--colorNeutralForeground1Hover)",Ha="var(--colorNeutralForeground1Pressed)";var We="var(--colorNeutralForeground2)",Ur="var(--colorNeutralForeground2Hover)",qr="var(--colorNeutralForeground2Pressed)";var sn="var(--colorNeutralForeground2BrandHover)",ln="var(--colorNeutralForeground2BrandPressed)";var at="var(--colorNeutralForeground3)",Oa="var(--colorNeutralForeground3Hover)",Da="var(--colorNeutralForeground3Pressed)";var Kr="var(--colorNeutralForeground4)";var R="var(--colorNeutralForegroundDisabled)",Ea="var(--colorBrandForegroundLink)",La="var(--colorBrandForegroundLinkHover)",Ra="var(--colorBrandForegroundLinkPressed)";var za="var(--colorNeutralForeground2Link)",Ma="var(--colorNeutralForeground2LinkHover)",_a="var(--colorNeutralForeground2LinkPressed)";var Va="var(--colorCompoundBrandForeground1Hover)";var Yr="var(--colorNeutralForegroundOnBrand)",it="var(--colorNeutralForegroundInverted)",ja="var(--colorNeutralForegroundInvertedHover)",Wa="var(--colorNeutralForegroundInvertedPressed)";var oe="var(--colorNeutralBackground1)",Qr="var(--colorNeutralBackground1Hover)",Jr="var(--colorNeutralBackground1Pressed)";var sr="var(--colorNeutralBackground3)";var Zr="var(--colorNeutralBackground6)";var Ga="var(--colorNeutralBackgroundInverted)";var Xa="var(--colorSubtleBackground)",eo="var(--colorSubtleBackgroundHover)",lr="var(--colorSubtleBackgroundPressed)";var K="var(--colorTransparentBackground)",cn="var(--colorTransparentBackgroundHover)",dn="var(--colorTransparentBackgroundPressed)";var He="var(--colorNeutralBackgroundDisabled)";var Ua="var(--colorBrandBackground)",qa="var(--colorBrandBackgroundHover)",Ka="var(--colorBrandBackgroundPressed)";var Ge="var(--colorCompoundBrandBackground)",bt="var(--colorCompoundBrandBackgroundHover)",vt="var(--colorCompoundBrandBackgroundPressed)";var Ne="var(--colorNeutralStrokeAccessible)",Xe="var(--colorNeutralStrokeAccessibleHover)",Ue="var(--colorNeutralStrokeAccessiblePressed)";var xt="var(--colorNeutralStroke1)",qe="var(--colorNeutralStroke1Hover)",It="var(--colorNeutralStroke1Pressed)";var ue="var(--colorCompoundBrandStroke)",Ya="var(--colorCompoundBrandStrokeHover)",to="var(--colorCompoundBrandStrokePressed)",Y="var(--colorNeutralStrokeDisabled)";var Q="var(--colorTransparentStroke)",Ht="var(--colorTransparentStrokeInteractive)";var ro="var(--colorStrokeFocus1)",ne="var(--colorStrokeFocus2)";var Qa="var(--colorPaletteRedBackground3)";var Ja="var(--colorPaletteRedBorder2)";var Za="var(--colorPaletteGreenBackground3)";var ei="var(--colorPaletteDarkOrangeBackground3)";var Ot="var(--borderRadiusNone)",Ke="var(--borderRadiusSmall)",V="var(--borderRadiusMedium)",ti="var(--borderRadiusLarge)";var be="var(--borderRadiusCircular)",C="var(--fontFamilyBase)";var un="var(--fontSizeBase100)",st="var(--fontSizeBase200)",ae="var(--fontSizeBase300)",$e="var(--fontSizeBase400)",oo="var(--fontSizeBase500)",no="var(--fontSizeBase600)",ri="var(--fontSizeHero700)",oi="var(--fontSizeHero800)",ni="var(--fontSizeHero900)",ai="var(--fontSizeHero1000)",pe="var(--fontWeightRegular)";var J="var(--fontWeightSemibold)",ao="var(--fontWeightBold)",pn="var(--lineHeightBase100)",Oe="var(--lineHeightBase200)",ie="var(--lineHeightBase300)",ve="var(--lineHeightBase400)",ii="var(--lineHeightBase500)",si="var(--lineHeightBase600)",li="var(--lineHeightHero700)",ci="var(--lineHeightHero800)",di="var(--lineHeightHero900)",ui="var(--lineHeightHero1000)",io="var(--shadow2)",so="var(--shadow4)";var pi="var(--shadow16)";var E="var(--strokeWidthThin)",Pe="var(--strokeWidthThick)",lt="var(--strokeWidthThicker)";var xe="var(--spacingHorizontalXXS)",Ye="var(--spacingHorizontalXS)",ye="var(--spacingHorizontalSNudge)",Dt="var(--spacingHorizontalS)",Fe="var(--spacingHorizontalMNudge)",De="var(--spacingHorizontalM)",hi="var(--spacingHorizontalL)";var fi="var(--spacingVerticalXXS)",cr="var(--spacingVerticalXS)",Et="var(--spacingVerticalSNudge)",yt="var(--spacingVerticalS)",gi="var(--spacingVerticalMNudge)";var mi="var(--spacingVerticalL)";var lo="var(--durationUltraFast)",bi="var(--durationFaster)";var Lt="var(--durationNormal)";var vi="var(--durationSlow)";var co="var(--curveAccelerateMid)";var xi="var(--curveDecelerateMax)",uo="var(--curveDecelerateMid)";var po="var(--curveEasyEase)";var Pc=(t=":focus-visible")=>v`
  ${L("inline-flex")}

  :host {
    --icon-spacing: ${ye};
    position: relative;
    contain: layout style;
    vertical-align: middle;
    align-items: center;
    box-sizing: border-box;
    justify-content: center;
    text-align: center;
    text-decoration-line: none;
    margin: 0;
    min-height: 32px;
    outline-style: none;
    background-color: ${oe};
    color: ${me};
    border: ${E} solid ${xt};
    padding: 0 ${De};
    min-width: 96px;
    border-radius: ${V};
    font-size: ${ae};
    font-family: ${C};
    font-weight: ${J};
    line-height: ${ie};
    transition-duration: ${bi};
    transition-property: background, border, color;
    transition-timing-function: ${po};
    cursor: pointer;
    user-select: none;
  }

  .content {
    display: inherit;
  }

  :host(:hover) {
    background-color: ${Qr};
    color: ${Xr};
    border-color: ${qe};
  }

  :host(:hover:active) {
    background-color: ${Jr};
    border-color: ${It};
    color: ${Ha};
    outline-style: none;
  }

  :host(${t}) {
    border-color: ${Q};
    outline: ${Pe} solid ${Q};
    box-shadow: ${so}, 0 0 0 2px ${ne};
  }

  @media screen and (prefers-reduced-motion: reduce) {
    :host {
      transition-duration: 0.01ms;
    }
  }

  ::slotted(svg) {
    font-size: 20px;
    height: 20px;
    width: 20px;
    fill: currentColor;
  }

  ::slotted([slot='start']) {
    margin-inline-end: var(--icon-spacing);
  }

  ::slotted([slot='end']),
  [slot='end'] {
    flex-shrink: 0;
    margin-inline-start: var(--icon-spacing);
  }

  :host([icon-only]) {
    min-width: 32px;
    max-width: 32px;
  }

  :host([size='small']) {
    --icon-spacing: ${Ye};
    min-height: 24px;
    min-width: 64px;
    padding: 0 ${Dt};
    border-radius: ${Ke};
    font-size: ${st};
    line-height: ${Oe};
    font-weight: ${pe};
  }

  :host([size='small'][icon-only]) {
    min-width: 24px;
    max-width: 24px;
  }

  :host([size='large']) {
    min-height: 40px;
    border-radius: ${ti};
    padding: 0 ${hi};
    font-size: ${$e};
    line-height: ${ve};
  }

  :host([size='large'][icon-only]) {
    min-width: 40px;
    max-width: 40px;
  }

  :host([size='large']) ::slotted(svg) {
    font-size: 24px;
    height: 24px;
    width: 24px;
  }

  :host(:is([shape='circular'], [shape='circular']${t})) {
    border-radius: ${be};
  }

  :host(:is([shape='square'], [shape='square']${t})) {
    border-radius: ${Ot};
  }

  :host([appearance='primary']) {
    background-color: ${Ua};
    color: ${Yr};
    border-color: transparent;
  }

  :host([appearance='primary']:hover) {
    background-color: ${qa};
  }

  :host([appearance='primary']:is(:hover, :hover:active):not(${t})) {
    border-color: transparent;
  }

  :host([appearance='primary']:is(:hover, :hover:active)) {
    color: ${Yr};
  }

  :host([appearance='primary']:hover:active) {
    background-color: ${Ka};
  }

  :host([appearance='primary']${t}) {
    border-color: ${Yr};
    box-shadow: ${io}, 0 0 0 2px ${ne};
  }

  :host([appearance='outline']) {
    background-color: ${K};
  }

  :host([appearance='outline']:hover) {
    background-color: ${cn};
  }

  :host([appearance='outline']:hover:active) {
    background-color: ${dn};
  }

  :host([appearance='subtle']) {
    background-color: ${Xa};
    color: ${We};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover) {
    background-color: ${eo};
    color: ${Ur};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover:active) {
    background-color: ${lr};
    color: ${qr};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover) ::slotted(svg) {
    fill: ${sn};
  }

  :host([appearance='subtle']:hover:active) ::slotted(svg) {
    fill: ${ln};
  }

  :host([appearance='transparent']) {
    background-color: ${K};
    color: ${We};
  }

  :host([appearance='transparent']:hover) {
    background-color: ${cn};
    color: ${sn};
  }

  :host([appearance='transparent']:hover:active) {
    background-color: ${dn};
    color: ${ln};
  }

  :host(:is([appearance='transparent'], [appearance='transparent']:is(:hover, :active))) {
    border-color: transparent;
  }
`,Fc=Pc(),yi=v`
  ${Fc}

  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable])),
  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable]):hover),
  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable]):hover:active) {
    background-color: ${He};
    border-color: ${Y};
    color: ${R};
    cursor: not-allowed;
  }

  :host([appearance='primary']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='primary']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    border-color: transparent;
  }

  :host([appearance='outline']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='outline']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    background-color: ${K};
  }

  :host([appearance='subtle']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='subtle']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    background-color: ${K};
    border-color: transparent;
  }

  :host([appearance='transparent']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='transparent']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    border-color: transparent;
    background-color: ${K};
  }

  @media (forced-colors: active) {
    :host {
      background-color: ButtonFace;
      color: ButtonText;
    }

    :host(:is(:hover, :focus-visible)) {
      border-color: Highlight !important;
    }

    :host([appearance='primary']:not(:is(:hover, :focus-visible))) {
      background-color: Highlight;
      color: HighlightText;
      forced-color-adjust: none;
    }

    :host(
        :is(
            :disabled,
            [disabled],
            [disabled-focusable],
            [appearance]:disabled,
            [appearance][disabled],
            [appearance][disabled-focusable]
          )
      ) {
      background-color: ButtonFace;
      color: GrayText;
      border-color: ButtonText;
    }
  }
`;function ke(t){return t?typeof t=="string"?new we(t):"inline"in t?t.inline():t:we.empty}var ct=class{};function Rt(t){return w` <slot name="end" ${X("end")}>${ke(t.end)}</slot> `.inline()}function dt(t){return w` <slot name="start" ${X("start")}>${ke(t.start)}</slot> `.inline()}function Ac(t={}){return w`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @keypress="${(e,r)=>e.keypressHandler(r.event)}"
    >
      ${dt(t)}
      <span class="content" part="content">
        <slot ${Ie("defaultSlottedContent")}></slot>
      </span>
      ${Rt(t)}
    </template>
  `}var ki=Ac();var Si={name:Pn,registry:b.registry,styles:yi,template:ki};function zt(t,...e){let r=Pt.locate(t);e.forEach(o=>{Object.getOwnPropertyNames(o.prototype).forEach(a=>{a!=="constructor"&&Object.defineProperty(t.prototype,a,Object.getOwnPropertyDescriptor(o.prototype,a))}),Pt.locate(o).forEach(a=>r.push(a))})}function l(t,e,r,o){var n=arguments.length,a=n<3?e:o===null?o=Object.getOwnPropertyDescriptor(e,r):o,i;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")a=Reflect.decorate(t,e,r,o);else for(var c=t.length-1;c>=0;c--)(i=t[c])&&(a=(n<3?i(a):n>3?i(e,r,a):i(e,r))||a);return n>3&&a&&Object.defineProperty(e,r,a),a}function Ee(t){let e=t.ownerDocument;t?.isConnected&&t?.hasAttribute("autofocus")&&t?.checkVisibility?.({contentVisibilityAuto:!0,visibilityProperty:!0})&&[null,t,e.body,e.documentElement].includes(e.activeElement)&&D.enqueue(()=>{t.focus()})}var Z=class extends _{disabledChanged(){this.setTabIndex()}disabledFocusableChanged(e,r){this.elementInternals&&(this.elementInternals.ariaDisabled=`${!!r}`)}get form(){return this.elementInternals.form}static{this.formAssociated=!0}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}typeChanged(e,r){r!==qt.submit&&(this.formSubmissionFallbackControl?.remove(),this.shadowRoot?.querySelector('slot[name="internal"]')?.remove())}clickHandler(e){if(e&&this.disabledFocusable){e.stopImmediatePropagation();return}return this.press(),!0}connectedCallback(){super.connectedCallback(),this.elementInternals.ariaDisabled=`${!!this.disabledFocusable}`,this.setTabIndex(),Ee(this)}constructor(){super(),this.disabledFocusable=!1,this.elementInternals=this.attachInternals(),this.elementInternals.role="button"}createAndInsertFormSubmissionFallbackControl(){let e=this.formSubmissionFallbackControlSlot??document.createElement("slot");e.setAttribute("name","internal"),this.shadowRoot?.appendChild(e),this.formSubmissionFallbackControlSlot=e;let r=this.formSubmissionFallbackControl??document.createElement("button");r.style.display="none",r.setAttribute("type","submit"),r.setAttribute("slot","internal"),this.formNoValidate&&r.toggleAttribute("formnovalidate",!0),this.elementInternals.form?.id&&r.setAttribute("form",this.elementInternals.form.id),this.name&&r.setAttribute("name",this.name),this.value&&r.setAttribute("value",this.value),this.formAction&&r.setAttribute("formaction",this.formAction??""),this.formEnctype&&r.setAttribute("formenctype",this.formEnctype??""),this.formMethod&&r.setAttribute("formmethod",this.formMethod??""),this.formTarget&&r.setAttribute("formtarget",this.formTarget??""),this.append(r),this.formSubmissionFallbackControl=r}formDisabledCallback(e){this.disabled=e}keypressHandler(e){if(e&&this.disabledFocusable){e.stopImmediatePropagation();return}if(e.key==="Enter"||e.key===" "){this.click();return}return!0}press(){switch(this.type){case qt.reset:{this.resetForm();break}case qt.submit:{this.submitForm();break}}}resetForm(){this.elementInternals.form?.reset()}setTabIndex(){if(this.disabled){this.removeAttribute("tabindex");return}this.tabIndex=Number(this.getAttribute("tabindex")??0)<0?-1:0}submitForm(){if(!(!this.elementInternals.form||this.disabled||this.type!==qt.submit)){if(!this.name&&!this.formAction&&!this.formEnctype&&!this.formAttribute&&!this.formMethod&&!this.formNoValidate&&!this.formTarget){this.elementInternals.form.requestSubmit();return}try{this.elementInternals.setFormValue(this.value??""),this.elementInternals.form.requestSubmit(this)}catch{this.createAndInsertFormSubmissionFallbackControl(),this.elementInternals.setFormValue(null),this.elementInternals.form.requestSubmit(this.formSubmissionFallbackControl)}}}};l([S],Z.prototype,"defaultSlottedContent",void 0);l([d({mode:"boolean"})],Z.prototype,"disabled",void 0);l([d({attribute:"disabled-focusable",mode:"boolean"})],Z.prototype,"disabledFocusable",void 0);l([d({attribute:"formaction"})],Z.prototype,"formAction",void 0);l([d({attribute:"form"})],Z.prototype,"formAttribute",void 0);l([d({attribute:"formenctype"})],Z.prototype,"formEnctype",void 0);l([d({attribute:"formmethod"})],Z.prototype,"formMethod",void 0);l([d({attribute:"formnovalidate",mode:"boolean"})],Z.prototype,"formNoValidate",void 0);l([d({attribute:"formtarget"})],Z.prototype,"formTarget",void 0);l([d],Z.prototype,"name",void 0);l([d],Z.prototype,"type",void 0);l([d],Z.prototype,"value",void 0);var dr=class extends Z{};zt(dr,ct);dr.define(Si);var Bi=`${b.prefix}-checkbox`;var hn=CSS.supports("anchor-name: --a"),_h="anchor"in HTMLElement.prototype,fn=CSS.supports("selector(:state(g))");var wi=new Map;function F(t){return wi.get(t)??wi.set(t,fn?`:state(${t})`:`[state--${t}]`).get(t)}function H(t,e,r){if(!(!e||!t)){if(!fn){t.shadowRoot.host.toggleAttribute(`state--${e}`,r);return}if(r??!t.states.has(e)){t.states.add(e);return}t.states.delete(e)}}var gn=new WeakMap;function Tc(t,e){if(!t||!e)return!1;if(gn.has(t))return gn.get(t).has(e);let r=new Set(Object.values(t));return gn.set(t,r),r.has(e)}function Ni(t,e="",r="",o,n=""){H(t,`${n}${e}`,!1),(!o||Tc(o,r))&&H(t,`${n}${r}`,!0)}var Xh=F("active"),Uh=F("bad-input"),A=F("checked"),qh=F("custom-error"),$i=F("description"),Kh=F("disabled"),y=":is([disabled], :disabled)",Yh=F("error"),Pi=F("flip-block"),Fi=F("focus-visible"),Qh=F("has-message"),ut=F("indeterminate"),kt=F("multiple"),Ai=F("open"),Jh=F("pattern-mismatch"),Ti=F("placeholder-shown"),Zh=F("pressed"),ef=F("range-overflow"),tf=F("range-underflow"),rf=F("required"),ho=F("selected"),of=F("step-mismatch"),nf=F("submenu"),af=F("too-long"),sf=F("too-short"),lf=F("type-mismatch"),cf=F("user-invalid"),df=F("valid"),uf=F("value-missing");var Ci=v`
  ${L("inline-flex")}

  :host {
    --size: 16px;
    background-color: ${oe};
    border-radius: ${Ke};
    border: ${E} solid ${Ne};
    box-sizing: border-box;
    cursor: pointer;
    position: relative;
    width: var(--size);
  }

  :host,
  .indeterminate-indicator,
  .checked-indicator {
    aspect-ratio: 1;
  }

  :host(:hover) {
    border-color: ${Xe};
  }

  :host(:active) {
    border-color: ${Ue};
  }

  :host(${A}:hover) {
    background-color: ${bt};
    border-color: ${Ya};
  }

  :host(${A}:active) {
    background-color: ${vt};
    border-color: ${to};
  }

  :host(:focus-visible) {
    outline: none;
  }

  :host(:not([slot='input']))::after {
    content: '';
    position: absolute;
    inset: -8px;
    box-sizing: border-box;
    outline: none;
    border: ${Pe} solid ${Q};
    border-radius: ${V};
  }

  :host(:not([slot='input']):focus-visible)::after {
    border-color: ${ne};
  }

  .indeterminate-indicator,
  .checked-indicator {
    color: ${it};
    inset: 0;
    margin: auto;
    position: absolute;
  }

  ::slotted([slot='checked-indicator']),
  .checked-indicator {
    fill: currentColor;
    display: inline-flex;
    flex: 1 0 auto;
    width: 12px;
  }

  :host(:not(${A})) *:is(::slotted([slot='checked-indicator']), .checked-indicator) {
    display: none;
  }

  :host(${A}),
  :host(${ut}) {
    border-color: ${ue};
  }

  :host(${A}),
  :host(${ut}) .indeterminate-indicator {
    background-color: ${Ge};
  }

  :host(${ut}) .indeterminate-indicator {
    border-radius: ${Ke};
    position: absolute;
    width: calc(var(--size) / 2);
    inset: 0;
  }

  :host([size='large']) {
    --size: 20px;
  }

  :host([size='large']) ::slotted([slot='checked-indicator']),
  :host([size='large']) .checked-indicator {
    width: 16px;
  }

  :host([shape='circular']),
  :host([shape='circular']) .indeterminate-indicator {
    border-radius: ${be};
  }

  :host(${y}),
  :host(${y}${A}) {
    background-color: ${He};
    border-color: ${Y};
  }

  :host(${y}) {
    cursor: unset;
  }

  :host(${y}${ut}) .indeterminate-indicator {
    background-color: ${Y};
  }

  :host(${y}${A}) .checked-indicator {
    color: ${Y};
  }

  @media (forced-colors: active) {
    :host {
      border-color: FieldText;
    }

    :host(:not([slot='input']:focus-visible))::after {
      border-color: Canvas;
    }

    :host(:not(${y}):hover),
    :host(${A}:not(${y}):hover),
    :host(:not([slot='input']):focus-visible)::after {
      border-color: Highlight;
    }

    .indeterminate-indicator,
    .checked-indicator {
      color: HighlightText;
    }

    :host(${A}),
    :host(${ut}) .indeterminate-indicator {
      background-color: FieldText;
    }

    :host(${A}:not(${y}):hover),
    :host(${ut}:not(${y}):hover) .indeterminate-indicator {
      background-color: Highlight;
    }

    :host(${y}) {
      border-color: GrayText;
    }

    :host(${y}${ut}) .indeterminate-indicator {
      background-color: GrayText;
    }

    :host(${y}),
    :host(${y}${A}) .checked-indicator {
      color: GrayText;
    }
  }
`;var Cc=w.partial(`
    <svg
        fill="currentColor"
        aria-hidden="true"
        class="checked-indicator"
        width="1em"
        height="1em"
        viewBox="0 0 12 12"
        xmlns="http://www.w3.org/2000/svg">
            <path d="M9.76 3.2c.3.29.32.76.04 1.06l-4.25 4.5a.75.75 0 0 1-1.08.02L2.22 6.53a.75.75 0 0 1 1.06-1.06l1.7 1.7L8.7 3.24a.75.75 0 0 1 1.06-.04Z" fill="currentColor"></path>
    </svg>
`),Ic=w.partial(`
    <span class="indeterminate-indicator"></span>
`);function Hc(t={}){return w`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @input="${(e,r)=>e.inputHandler(r.event)}"
      @keydown="${(e,r)=>e.keydownHandler(r.event)}"
      @keyup="${(e,r)=>e.keyupHandler(r.event)}"
    >
      <slot name="checked-indicator">${ke(t.checkedIndicator)}</slot>
      <slot name="indeterminate-indicator">${ke(t.indeterminateIndicator)}</slot>
    </template>
  `}var Ii=Hc({checkedIndicator:Cc,indeterminateIndicator:Ic});var Hi={name:Bi,registry:b.registry,styles:Ci,template:Ii};var fe=class extends _{constructor(){super(...arguments),this.initialValue="on",this._keydownPressed=!1,this.dirtyChecked=!1,this.elementInternals=this.attachInternals(),this._validationFallbackMessage="",this._value=this.initialValue}get checked(){return x.track(this,"checked"),!!this._checked}set checked(e){this._checked=e,this.setFormValue(e?this.value:null),this.setValidity(),this.setAriaChecked(),H(this.elementInternals,"checked",e),x.notify(this,"checked")}disabledChanged(e,r){this.disabled?this.removeAttribute("tabindex"):this.tabIndex=Number(this.getAttribute("tabindex")??0)<0?-1:0,this.elementInternals.ariaDisabled=this.disabled?"true":"false",H(this.elementInternals,"disabled",this.disabled)}disabledAttributeChanged(e,r){this.disabled=!!r}initialCheckedChanged(e,r){this.dirtyChecked||(this.checked=!!r)}initialValueChanged(e,r){this._value=r}requiredChanged(e,r){this.elementInternals&&(this.setValidity(),this.elementInternals.ariaRequired=this.required?"true":"false")}get form(){return this.elementInternals.form}static{this.formAssociated=!0}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}get validationMessage(){if(this.elementInternals?.validationMessage)return this.elementInternals.validationMessage;if(!this._validationFallbackMessage){let e=document.createElement("input");e.type="checkbox",e.required=!0,e.checked=!1,this._validationFallbackMessage=e.validationMessage}return this._validationFallbackMessage}get validity(){return this.elementInternals.validity}get value(){return x.track(this,"value"),this._value}set value(e){this._value=e,this.elementInternals&&(this.setFormValue(e),this.setValidity()),x.notify(this,"value")}get willValidate(){return this.elementInternals.willValidate}checkValidity(){return this.elementInternals.checkValidity()}clickHandler(e){if(this.disabled)return;this.dirtyChecked=!0;let r=this.checked;return this.toggleChecked(),r!==this.checked&&(this.$emit("change"),this.$emit("input")),!0}connectedCallback(){super.connectedCallback(),this.disabled=!!this.disabledAttribute,this.setAriaChecked(),this.setValidity(),Ee(this)}inputHandler(e){return this.setFormValue(this.value),this.setValidity(),!0}keydownHandler(e){if(e.key!==" ")return!0;this._keydownPressed=!0}keyupHandler(e){if(!this._keydownPressed||e.key!==" ")return!0;this._keydownPressed=!1,this.click()}formResetCallback(){this.checked=this.initialChecked??!1,this.dirtyChecked=!1,this.setValidity()}reportValidity(){return this.elementInternals.reportValidity()}setAriaChecked(e=this.checked){this.elementInternals&&(this.elementInternals.ariaChecked=e?"true":"false")}setFormValue(e,r){this.elementInternals?.setFormValue(e,e??r)}setCustomValidity(e){this.elementInternals.setValidity({customError:!0},e),this.setValidity()}setValidity(e,r,o){if(this.elementInternals){if(this.disabled||!this.required){this.elementInternals.setValidity({});return}this.elementInternals.setValidity({valueMissing:!!this.required&&!this.checked,...e},r??this.validationMessage,o)}}toggleChecked(e=!this.checked){this.checked=e}};l([S],fe.prototype,"disabled",void 0);l([d({attribute:"disabled",mode:"boolean"})],fe.prototype,"disabledAttribute",void 0);l([d({attribute:"form"})],fe.prototype,"formAttribute",void 0);l([d({attribute:"checked",mode:"boolean"})],fe.prototype,"initialChecked",void 0);l([d({attribute:"value",mode:"fromView"})],fe.prototype,"initialValue",void 0);l([d],fe.prototype,"name",void 0);l([d({mode:"boolean"})],fe.prototype,"required",void 0);var ur=class extends fe{indeterminateChanged(e,r){this.setAriaChecked(),H(this.elementInternals,"indeterminate",r)}constructor(){super(),this.elementInternals.role="checkbox"}setAriaChecked(e=this.checked){if(this.indeterminate){this.elementInternals.ariaChecked="mixed";return}super.setAriaChecked(e)}toggleChecked(e=!this.checked){this.indeterminate=!1,super.toggleChecked(e)}};l([S],ur.prototype,"indeterminate",void 0);ur.define(Hi);var fo={combobox:"combobox",dropdown:"dropdown",select:"select"},Oi=`${b.prefix}-dropdown`;var go=v.partial`
  font-family: ${C};
  font-size: ${ae};
  line-height: ${ie};
  font-weight: ${pe};
`,Vf=v.partial`
  font-family: ${C};
  font-size: ${ae};
  line-height: ${ie};
  font-weight: ${J};
`,jf=v.partial`
  font-family: ${C};
  font-size: ${ae};
  line-height: ${ie};
  font-weight: ${ao};
`,Di=v.partial`
  font-family: ${C};
  font-size: ${$e};
  line-height: ${ve};
  font-weight: ${pe};
`,mo=v.partial`
  font-family: ${C};
  font-size: ${st};
  line-height: ${Oe};
  font-weight: ${pe};
`,Wf=v.partial`
  font-family: ${C};
  font-size: ${st};
  line-height: ${Oe};
  font-weight: ${J};
`,Gf=v.partial`
  font-family: ${C};
  font-size: ${st};
  line-height: ${Oe};
  font-weight: ${ao};
`,Xf=v.partial`
  font-family: ${C};
  font-size: ${un};
  line-height: ${pn};
  font-weight: ${pe};
`,Uf=v.partial`
  font-family: ${C};
  font-size: ${un};
  line-height: ${pn};
  font-weight: ${J};
`,qf=v.partial`
  font-family: ${C};
  font-size: ${oo};
  line-height: ${ii};
  font-weight: ${J};
`,Kf=v.partial`
  font-family: ${C};
  font-size: ${$e};
  line-height: ${ve};
  font-weight: ${J};
`,Yf=v.partial`
  font-family: ${C};
  font-size: ${$e};
  line-height: ${ve};
  font-weight: ${ao};
`,Qf=v.partial`
  font-family: ${C};
  font-size: ${oi};
  line-height: ${ci};
  font-weight: ${J};
`,Jf=v.partial`
  font-family: ${C};
  font-size: ${ri};
  line-height: ${li};
  font-weight: ${J};
`,Zf=v.partial`
  font-family: ${C};
  font-size: ${no};
  line-height: ${si};
  font-weight: ${J};
`,eg=v.partial`
  font-family: ${C};
  font-size: ${ni};
  line-height: ${di};
  font-weight: ${J};
`,tg=v.partial`
  font-family: ${C};
  font-size: ${ai};
  line-height: ${ui};
  font-weight: ${J};
`;var Ei=v`
  ${L("inline-flex")}

  :host {
    --_indicator-size: 20px;
    --_placeholder-color: ${Kr};
    --_initial-display: attr(initial-display raw-string, attr(placeholder raw-string, none));

    box-sizing: border-box;
    color: ${me};
    cursor: pointer;
  }

  :host(${Ti}) {
    color: var(--_placeholder-color);
  }

  .control {
    --control-border-color: ${xt};
    appearance: none;
    background-color: ${oe};
    border-radius: ${V};
    border: ${E} solid ${Q};
    box-shadow: inset 0 0 0 ${E} var(--control-border-color);
    box-sizing: border-box;
    color: inherit;
    column-gap: ${xe};
    display: inline-grid;
    grid-template-columns: 1fr var(--_indicator-size);
    justify-content: space-between;
    min-width: 160px;
    overflow: hidden;
    padding: ${Et} ${Fe};
    white-space: normal;
    position: relative;
    text-align: start;
    width: 100%;
    z-index: 1;
    ${go}
  }

  :host([size='small']) .control {
    column-gap: ${xe};
    padding: ${cr} ${ye};
    ${mo}
  }

  :host([size='large']) .control {
    column-gap: ${Dt};
    padding: ${yt} ${De};
    ${Di}
  }

  /* webkit, firefox */
  :host(:not(:has([slot='control']))) slot[name='control']::before {
    content: var(--_initial-display);
  }
  /* chromium */
  @scope {
    :scope:not(:has([slot='control'])) slot[name='control']::before {
      content: var(--_initial-display);
    }
  }

  :host(:is(:not([value]), [value=''])) slot[name='control']::before {
    color: var(--_placeholder-color);
  }

  ::slotted(:is(input, button)) {
    all: unset;
  }

  slot[name='control']::before,
  ::slotted(:is(input, button)) {
    grid-area: 1 / 1;
  }

  ::slotted(button) {
    cursor: pointer;
  }

  ::slotted(input) {
    cursor: text;
    min-width: 0;
    width: 100%;
  }

  ::slotted(input)::placeholder {
    color: var(--_placeholder-color);
  }

  :where(slot[name='indicator'] > *, ::slotted([slot='indicator'])) {
    all: unset;
    align-items: center;
    appearance: none;
    aspect-ratio: 1;
    color: ${at};
    display: inline-flex;
    grid-area: 1 / 2;
    justify-content: center;
    width: var(--_indicator-size);
  }

  :host([size='small']) :where(slot[name='indicator'] > *, ::slotted([slot='indicator'])) {
    --_indicator-size: 16px;
  }

  :host([size='large']) :where(slot[name='indicator'] > *, ::slotted([slot='indicator'])) {
    --_indicator-size: 24px;
  }

  .control::after,
  .control::before {
    content: '' / '';
    inset: auto 0 0;
    pointer-events: none;
    position: absolute;
  }

  .control::before {
    background-color: ${Ne};
    height: ${E};
  }

  .control::after {
    background-color: ${ue};
    height: ${Pe};
    scale: 0 1;
    transition: scale ${lo} ${uo};
  }

  /**
  * focus-ring style uses lingering :focus-within selector due to platform limitations
  * TODO: Convert selector to \`:host(:has(:focus-visible)) .control\` when browser support increases
  * ISSUE: https://issues.chromium.org/issues/40062355
  */
  :host(:where(:focus-within)) .control {
    border-radius: ${V};
    box-shadow: inset 0 0 0 1px ${ro};
    outline: ${Pe} solid ${ne};
  }

  :host(:where(${Ai}, :focus-within)) .control::after {
    scale: 1 1;
    transition-duration: ${Lt};
    transition-timing-function: ${co};
  }

  :host([appearance='transparent']) .control {
    --control-border-color: ${Ht};
    background-color: ${K};
    border-radius: ${Ot};
  }

  .control:hover {
    --control-border-color: ${qe};
  }

  .control:hover::before {
    background-color: ${Xe};
  }

  .control:hover::after {
    background-color: ${bt};
  }

  .control:active {
    --control-border-color: ${It};
  }

  .control:active::before {
    background-color: ${Ue};
  }

  .control:active::after {
    background-color: ${vt};
  }

  :host([appearance='transparent']) .control:is(:hover, :active) {
    --control-border-color: ${Ht};
  }

  :host([appearance='transparent']) .control:hover::after {
    background-color: ${ue};
  }

  :host([appearance='filled-darker']) .control {
    background-color: ${sr};
  }

  :host(:where([appearance='filled-lighter'], [appearance='filled-darker'])) .control {
    --control-border-color: ${Q};
  }

  :host(:where([appearance='filled-lighter'], [appearance='filled-darker'])) .control:is(:hover, :active) {
    --control-border-color: ${Q};
  }

  :host(:where([appearance='filled-lighter'], [appearance='filled-darker'])) .control::before {
    background-color: initial;
  }

  :host(:where([appearance='filled-lighter'], [appearance='filled-darker'])) .control:is(:hover, :active)::after {
    background-color: ${ue};
  }

  :host(${y}),
  :host(${y}) ::slotted(:where(button, input)) {
    cursor: not-allowed;
  }

  :host(${y}) .control::before,
  :host(${y}) .control::after {
    content: none;
  }

  :host(${y}) .control:is(*, :active, :hover),
  :host(${y}) :where(slot[name='indicator'] > *, ::slotted([slot='indicator'])) {
    --control-border-color: ${Y};
    background-color: ${He};
    color: ${R};
  }

  ::slotted(:not([slot]):not([popover])),
  ::slotted([popover]:not(:popover-open)) {
    display: none;
  }

  @supports not (anchor-name: --anchor) {
    :host {
      --listbox-max-height: 50vh;
      --margin-offset: calc(${ie} + (${Et} * 2) + ${E});
    }

    :host([size='small']) {
      --margin-offset: calc(${Oe} + (${cr} * 2) + ${E});
    }

    :host([size='large']) {
      --margin-offset: calc(${ve} + (${yt} * 2) + ${E});
    }
  }

  @media (forced-colors: active) {
    :host(${y}) .control {
      border-color: GrayText;
    }
    :host(${y}) :where(slot[name='indicator'] > *, ::slotted([slot='indicator'])) {
      color: GrayText;
    }
  }
`;var Oc=w`
  <svg class="chevron-down-20-regular" aria-hidden="true" slot="indicator" viewBox="0 0 20 20" ${X("indicator")}>
    <path
      d="M15.85 7.65a.5.5 0 0 1 0 .7l-5.46 5.49a.55.55 0 0 1-.78 0L4.15 8.35a.5.5 0 1 1 .7-.7L10 12.8l5.15-5.16a.5.5 0 0 1 .7 0"
      fill="currentColor"
    />
  </svg>
`,Li=w`
  <input
    @input="${(t,e)=>t.inputHandler(e.event)}"
    @change="${(t,e)=>t.changeHandler(e.event)}"
    aria-activedescendant="${t=>t.activeDescendant}"
    aria-controls="${t=>t.listbox?.id??null}"
    aria-labelledby="${t=>t.ariaLabelledBy}"
    aria-expanded="${t=>!!t.open}"
    aria-haspopup="listbox"
    size="1"
    placeholder="${t=>t.placeholder}"
    role="combobox"
    ?disabled="${t=>t.disabled}"
    value="${t=>t.initialValue}"
    slot="control"
    ${X("control")}
  />
`,Ri=w`
  <button
    aria-activedescendant="${t=>t.activeDescendant}"
    aria-controls="${t=>t.listbox?.id??null}"
    aria-expanded="${t=>!!t.open}"
    aria-haspopup="listbox"
    role="combobox"
    ?disabled="${t=>t.disabled}"
    type="button"
    slot="control"
    ${X("control")}
  >
    ${t=>t.displayValue}
  </button>
`;function Dc(t={}){return w`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @focusout="${(e,r)=>e.focusoutHandler(r.event)}"
      @keydown="${(e,r)=>e.keydownHandler(r.event)}"
      @mousedown="${(e,r)=>e.mousedownHandler(r.event)}"
    >
      <div class="control">
        <slot name="control" ${X("controlSlot")}></slot>
        <slot name="indicator" ${X("indicatorSlot")}>${ke(t.indicator)}</slot>
      </div>
      <slot @slotchange="${(e,r)=>e.slotchangeHandler(r.event)}"></slot>
    </template>
  `}var zi=Dc({indicator:Oc});var Mi={name:Oi,registry:b.registry,styles:Ei,template:zi};function mn(t,e="-listbox"){return t?.nodeType!==Node.ELEMENT_NODE?!1:t.tagName.toLowerCase().endsWith(e)}var _i=`${b.prefix}-listbox`;function Qe(t,e="-option"){return t?.nodeType!==Node.ELEMENT_NODE?!1:t.tagName.toLowerCase().endsWith(e)}var Vi=`${b.prefix}-option`;var ji={ltr:"ltr",rtl:"rtl"},Wi=t=>t.closest("[dir]")?.dir==="rtl"?ji.rtl:ji.ltr;function bn(t){return t.closest("[lang]")?.lang??"en"}function Gi(t,e){if("requestIdleCallback"in globalThis)return globalThis.requestIdleCallback(t,e);let r=Date.now();return setTimeout(()=>{t({didTimeout:e?.timeout?Date.now()-r>=e.timeout:!1,timeRemaining:()=>0})},e?.timeout??1)}function St(t,e,r){let o=r?.shallow??!1,n=r?.timeout??50,a=r?.idleCallback??!1,i=`${o?":scope > ":""}:not(:defined)`,c=p=>{if(t.querySelector(i)===null||p&&p.timeRemaining()<=0){a?Gi(e,{timeout:n}):e();return}Gi(c,{timeout:n})};c()}var Ec=0;function ge(t="id-"){let e=`${t}${Ec++}`;return document.getElementById(e)?ge(t):e}var j=class t extends _{static{this.elementIdentity="dropdown"}get activeDescendant(){if(this.open)return this.enabledOptions[this.activeIndex]?.id}activeIndexChanged(e,r){if(typeof r=="number"){let o=this.matches(":has(:focus-visible)")?r:-1;this.enabledOptions.forEach((n,a)=>{n.toggleAttribute("active",a===o)}),this.open&&this.enabledOptions[o]?.scrollIntoView({block:"nearest"})}}controlChanged(e,r){r&&(r.id=r.id||ge("input-"))}disabledChanged(e,r){this.listbox&&D.enqueue(()=>{this.options.forEach(o=>{o.disabled=o.disabledAttribute||this.disabled})})}get displayValue(){if(!this.$fastController.isConnected||!this.control||this.isCombobox&&this.multiple)return H(this.elementInternals,"placeholder-shown",!1),"";this.listFormatter=this.listFormatter??new Intl.ListFormat(bn(this),{type:"conjunction",style:"narrow"});let e=this.listFormatter.format(this.selectedOptions.map(r=>r.text));return H(this.elementInternals,"placeholder-shown",!e),this.isCombobox?e:e||this.placeholder}listboxChanged(e,r){if(e&&x.getNotifier(this).unsubscribe(e),r){r.dropdown=this,r.popover="manual",r.tabIndex=-1;let o=x.getNotifier(this);if(o.subscribe(r),o.notify("multiple"),D.enqueue(()=>{this.options.forEach(n=>{n.disabled=n.disabledAttribute||this.disabled,n.name=this.name}),this.enabledOptions.filter(n=>n.defaultSelected).forEach((n,a)=>{n.selected=this.multiple||a===0}),this.setValidity()}),hn){let n=this.style.getPropertyValue("anchor-name")||ge("--dropdown-anchor-");this.style.setProperty("anchor-name",n),this.listbox.style.setProperty("position-anchor",n)}}}multipleChanged(e,r){this.elementInternals.ariaMultiSelectable=r?"true":"false",H(this.elementInternals,"multiple",r),this.value=null}nameChanged(e,r){this.listbox&&D.enqueue(()=>{this.options.forEach(o=>{o.name=r})})}openChanged(e,r){H(this.elementInternals,"open",r),this.elementInternals.ariaExpanded=r?"true":"false",this.activeIndex=this.selectedIndex??-1,hn||this.anchorPositionFallback(r)}typeChanged(e,r){this.$fastController.isConnected&&this.insertControl()}get enabledOptions(){return this.listbox?.enabledOptions??Array.from(this.querySelectorAll("*")).filter(e=>Qe(e)&&!e.disabled)}static{this.formAssociated=!0}get freeformOption(){return this.enabledOptions.find(e=>e.freeform)}get isCombobox(){return this.type===fo.combobox}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}get options(){return this.listbox?.options??Array.from(this.querySelectorAll("*")).filter(e=>Qe(e))}get selectedIndex(){return this.enabledOptions.findIndex(e=>e.selected)??-1}get selectedOptions(){return this.listbox?.selectedOptions??[]}get validationMessage(){if(this.elementInternals.validationMessage)return this.elementInternals.validationMessage;if(!this._validationFallbackMessage){let e=document.createElement("input");e.type="radio",e.name="validation-message-fallback",e.required=!0,e.checked=!1,this._validationFallbackMessage=e.validationMessage}return!this.disabled&&this.required&&this.listbox.selectedOptions.length===0?this._validationFallbackMessage:""}get validity(){return this.elementInternals.validity}get value(){return x.notify(this,"value"),this.enabledOptions.find(e=>e.selected)?.value??null}set value(e){this.multiple||(this.selectOption(this.enabledOptions.findIndex(r=>r.value===e)),x.track(this,"value"))}get willValidate(){return this.elementInternals.willValidate}changeHandler(e){if(this===e.target)return!0;let r=this.isCombobox?this.enabledOptions.findIndex(o=>o.text===this.control.value):this.enabledOptions.indexOf(e.target);return this.selectOption(r,!0),!0}checkValidity(){return this.elementInternals.checkValidity()}clickHandler(e){if(this.disabled)return;let r=e.target;if(this.focus(),(r===this.control||e.composedPath().includes(this.indicator))&&!this.isCombobox)return this.listbox.togglePopover(),!0;if(!this.open)return this.listbox.showPopover(),!0;if(Qe(r)){if(r.disabled)return;this.selectOption(this.enabledOptions.indexOf(r),!0),this.multiple||(this.isCombobox&&(this.control.value=r.text,this.updateFreeformOption()),this.listbox.hidePopover())}return!0}constructor(){super(),this.activeIndex=0,this.id=ge("dropdown-"),this.required=!1,this.type=fo.dropdown,this.repositionListbox=()=>{this.frameId&&cancelAnimationFrame(this.frameId),this.frameId=requestAnimationFrame(()=>{let e=this.getBoundingClientRect(),r=window.innerWidth-e.right,o=e.left;this.listbox.style.minWidth=`${e.width}px`,this.listbox.style.top=`${e.top}px`,o+e.width>window.innerWidth||Wi(this)==="rtl"&&r-e.width>0?(this.listbox.style.right=`${r}px`,this.listbox.style.left="unset"):(this.listbox.style.left=`${o}px`,this.listbox.style.right="unset")})},this.elementInternals=this.attachInternals(),this._insertingControl=!1,this.searchTimeoutMs=500,this.searchString="",this.elementInternals.role="presentation"}filterOptions(e,r=this.enabledOptions){return this.listCollator||(this.listCollator=new Intl.Collator(bn(this),{usage:"search",sensitivity:"base"})),r.filter(o=>this.listCollator.compare(o.text.substring(0,Math.min(o.text.length,e.length)),e)===0)}focus(e){this.disabled||this.control.focus(e)}focusoutHandler(e){let r=e.relatedTarget;return this.open&&!this.contains(r)&&this.listbox.togglePopover(),!0}formResetCallback(){this.enabledOptions.forEach((e,r)=>{if(this.multiple){e.selected=!!e.defaultSelected;return}if(!e.defaultSelected){e.selected=!1;return}this.selectOption(r)}),this.setValidity()}getEnabledIndexInBounds(e,r=this.enabledOptions.length||0){return r===0?-1:(e+r)%r}inputHandler(e){this.open||this.listbox.showPopover(),this.updateFreeformOption();let r=this.control.value,o=this.enabledOptions.indexOf(this.filterOptions(r)[0]??null);return this.activeIndex=o,!0}insertControl(){if(!this._insertingControl){if(this._insertingControl=!0,this.controlSlot?.assignedNodes().forEach(e=>this.removeChild(e)),this.type===fo.combobox){Li.render(this,this);return}Ri.render(this,this),this._insertingControl=!1}}handleSearchCharacter(e){let r=this.searchString===e.repeat(this.searchString.length);this.searchString+=e;let o=this.searchString.length>1?this.filterOptions(this.searchString):[],n=!1;if(!o.length&&r&&(o=this.filterOptions(e),n=!0),o.length){let a=this.enabledOptions[this.activeIndex],i=o.indexOf(a),c=n?o[this.getEnabledIndexInBounds(i+1,o.length)]:i>=0?a:o[0];this.activeIndex=this.enabledOptions.indexOf(c)}clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(()=>{this.searchString="",this.searchTimeout=void 0},this.searchTimeoutMs)}keydownHandler(e){let r=0;switch(e.key){case"ArrowUp":{e.preventDefault(),r=-1;break}case"ArrowDown":{e.preventDefault(),r=1;break}case" ":case"Enter":case"Tab":{if(e.key===" "){if(this.isCombobox)break;e.preventDefault()}if(this.open){if(this.selectOption(this.activeIndex,!0),this.multiple)break;return this.listbox.hidePopover(),e.key==="Tab"}this.listbox.showPopover();break}case"Escape":{this.activeIndex=this.multiple?0:this.selectedIndex,this.listbox.hidePopover();break}}if(!r)return!this.isCombobox&&e.key.length===1&&e.key!==" "&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(this.open||this.listbox.showPopover(),this.handleSearchCharacter(e.key)),!0;if(!this.open){this.listbox.showPopover();return}let o=this.activeIndex;o+=r;let n=this.getEnabledIndexInBounds(o);return n===0&&this.freeformOption?.hidden&&(n=this.getEnabledIndexInBounds(o+r)),this.activeIndex=n,!0}mousedownHandler(e){if(!(this.disabled||e.target===this.control&&!this.isCombobox))return!Qe(e.target)}reportValidity(){return this.elementInternals.reportValidity()}selectOption(e=this.selectedIndex,r=!1){this.listbox.selectOption(e),this.control&&(this.control.value=this.displayValue),this.setValidity(),this.updateFreeformOption(),r&&this.$emit("change")}setValidity(e,r,o){if(!this.elementInternals)return;if(this.disabled||!this.required){this.elementInternals.setValidity({});return}let n=this.required&&this.listbox.selectedOptions.length===0;this.elementInternals.setValidity({valueMissing:n,...e},r??this.validationMessage,o??this.control)}slotchangeHandler(e){let r=e.target;St(this,()=>{let o=r.assignedElements().find(n=>mn(n));o&&(this.listbox=o)})}updateFreeformOption(e=this.control.value){if(this.freeformOption){if(e===""||this.filterOptions(e,this.enabledOptions.filter(r=>!r.freeform)).length){this.freeformOption.value="",this.freeformOption.selected=!1,this.freeformOption.hidden=!0;return}this.freeformOption.value=e,this.freeformOption.hidden=!1}}connectedCallback(){super.connectedCallback(),D.enqueue(()=>{this.insertControl()}),Ee(this)}disconnectedCallback(){t.AnchorPositionFallbackObserver?.disconnect(),this.debounceController?.abort(),this.searchTimeout&&(clearTimeout(this.searchTimeout),this.searchTimeout=void 0,this.searchString=""),super.disconnectedCallback()}anchorPositionFallback(e){if(t.AnchorPositionFallbackObserver||(t.AnchorPositionFallbackObserver=new IntersectionObserver(r=>{r.forEach(({boundingClientRect:o,isIntersecting:n,target:a})=>{if(mn(a)){if(o.bottom>window.innerHeight){H(a.elementInternals,"flip-block",!0);return}o.top<0&&H(a.elementInternals,"flip-block",!1)}})},{threshold:1})),e){this.debounceController=new AbortController,t.AnchorPositionFallbackObserver.observe(this.listbox),window.addEventListener("scroll",this.repositionListbox,{passive:!0,capture:!0,signal:this.debounceController.signal}),window.addEventListener("resize",this.repositionListbox,{passive:!0,signal:this.debounceController.signal}),this.repositionListbox();return}t.AnchorPositionFallbackObserver.unobserve(this.listbox),this.debounceController?.abort(),this.frameId&&(cancelAnimationFrame(this.frameId),this.frameId=void 0)}};l([Lr],j.prototype,"activeDescendant",null);l([S],j.prototype,"activeIndex",void 0);l([d({attribute:"aria-labelledby",mode:"fromView"})],j.prototype,"ariaLabelledBy",void 0);l([S],j.prototype,"control",void 0);l([d({mode:"boolean"})],j.prototype,"disabled",void 0);l([Lr],j.prototype,"displayValue",null);l([d({attribute:"id"})],j.prototype,"id",void 0);l([S],j.prototype,"indicator",void 0);l([S],j.prototype,"indicatorSlot",void 0);l([d({attribute:"value",mode:"fromView"})],j.prototype,"initialValue",void 0);l([S],j.prototype,"listbox",void 0);l([d({mode:"boolean"})],j.prototype,"multiple",void 0);l([d],j.prototype,"name",void 0);l([S],j.prototype,"open",void 0);l([d],j.prototype,"placeholder",void 0);l([d({mode:"boolean"})],j.prototype,"required",void 0);l([d],j.prototype,"type",void 0);var bo=class extends j{};bo.define(Mi);var Xi=new Map(Object.entries({controlAriaControls:["controlAriaControls","ariaControlsElements"],controlAriaDescribedby:["controlAriaDescribedby","ariaDescribedByElements"],controlAriaDetails:["controlAriaDetails","ariaDetailsElements"],controlAriaFlowto:["controlAriaFlowto","ariaFlowToElements"],controlAriaLabel:["controlAriaLabelledby","ariaLabelledByElements"],controlAriaLabelledby:["controlAriaLabelledby","ariaLabelledByElements"],controlAriaOwns:["controlAriaOwns","ariaOwnsElements"]}));var vn={download:"download",href:"href",hreflang:"hreflang",ping:"ping",referrerpolicy:"referrerpolicy",rel:"rel",target:"target",type:"type"},Wg=`${b.prefix}-anchor-button`;var Ui=`${b.prefix}-link`;var qi=v`
  ${L("inline")}

  :host {
    position: relative;
    box-sizing: border-box;
    background-color: transparent;
    color: ${Ea};
    cursor: pointer;
    font-family: ${C};
    font-size: ${ae};
    font-weight: ${pe};
    overflow: inherit;
    text-align: start;
    text-decoration: none;
    text-decoration-thickness: ${E};
    text-overflow: inherit;
    user-select: text;
  }

  :host(:hover) {
    outline: none;
    text-decoration-line: underline;
  }

  @media (hover: hover) {
    :host(:hover) {
      color: ${La};
    }

    :host(:active) {
      color: ${Ra};
    }

    :host([appearance='subtle']:hover) {
      color: ${Ma};
    }

    :host([appearance='subtle']:active) {
      color: ${_a};
    }
  }

  :host([appearance='subtle']) {
    color: ${za};
  }

  @supports (selector(:host-context(*))) {
    :host-context(:is(h1, h2, h3, h4, h5, h6, p, fluent-text)) {
      font: inherit;
      text-decoration: underline;
    }
  }

  :host([inline]) {
    font: inherit;
    text-decoration: underline;
  }

  :host(:is(:not(:defined):focus-within, ${Fi})) {
    outline-style: none;
    text-decoration-line: underline;
    text-decoration-style: double;
    text-decoration-color: ${ne};
  }

  :host(:not([href])) {
    color: inherit;
    text-decoration: none;
  }

  a {
    color: inherit;
    text-decoration: inherit;
    outline-style: none;
  }

  @media (forced-colors: active) {
    :host {
      color: LinkText;
    }
  }
`;function Lc(){return w`<template
    @focusin="${(t,e)=>t.focusHandler(e.event)}"
    @focusout="${(t,e)=>t.focusHandler(e.event)}"
    @pointerdown="${(t,e)=>t.focusHandler(e.event)}"
    ><a
      part="control"
      tabindex="0"
      aria-atomic="${t=>t.controlAriaAtomic}"
      aria-braillelabel="${t=>t.controlAriaBraillelabel}"
      aria-brailleroledescription="${t=>t.controlAriaBrailleroledescription}"
      aria-busy="${t=>t.controlAriaBusy}"
      aria-current="${t=>t.controlAriaCurrent}"
      aria-description="${t=>t.controlAriaDescription}"
      aria-keyshortcuts="${t=>t.controlAriaKeyshortcuts}"
      aria-label="${t=>t.controlAriaLabel}"
      aria-live="${t=>t.controlAriaLive}"
      aria-relevant="${t=>t.controlAriaRelevant}"
      aria-roledescription="${t=>t.controlAriaRoledescription}"
      download="${t=>t.download}"
      href="${t=>t.href}"
      hreflang="${t=>t.hreflang}"
      ping="${t=>t.ping}"
      referrerpolicy="${t=>t.referrerpolicy}"
      rel="${t=>t.rel}"
      target="${t=>t.target}"
      type="${t=>t.type}"
      ${X("control")}
      ><slot></slot></a
  ></template>`}var Ki=Lc();var Yi={name:Ui,registry:b.registry,shadowOptions:{delegatesFocus:!0},styles:qi,template:Ki};function Mt(t,e){let r=t.getRootNode();return r.nodeType===Node.DOCUMENT_NODE||r.nodeType===Node.DOCUMENT_FRAGMENT_NODE?r.getElementById(e):r.ownerDocument?.getElementById(e)??null}var W=class{};l([d({attribute:"aria-atomic"})],W.prototype,"ariaAtomic",void 0);l([d({attribute:"aria-busy"})],W.prototype,"ariaBusy",void 0);l([d({attribute:"aria-controls"})],W.prototype,"ariaControls",void 0);l([d({attribute:"aria-current"})],W.prototype,"ariaCurrent",void 0);l([d({attribute:"aria-describedby"})],W.prototype,"ariaDescribedby",void 0);l([d({attribute:"aria-details"})],W.prototype,"ariaDetails",void 0);l([d({attribute:"aria-disabled"})],W.prototype,"ariaDisabled",void 0);l([d({attribute:"aria-errormessage"})],W.prototype,"ariaErrormessage",void 0);l([d({attribute:"aria-flowto"})],W.prototype,"ariaFlowto",void 0);l([d({attribute:"aria-haspopup"})],W.prototype,"ariaHaspopup",void 0);l([d({attribute:"aria-hidden"})],W.prototype,"ariaHidden",void 0);l([d({attribute:"aria-invalid"})],W.prototype,"ariaInvalid",void 0);l([d({attribute:"aria-keyshortcuts"})],W.prototype,"ariaKeyshortcuts",void 0);l([d({attribute:"aria-label"})],W.prototype,"ariaLabel",void 0);l([d({attribute:"aria-labelledby"})],W.prototype,"ariaLabelledby",void 0);l([d({attribute:"aria-live"})],W.prototype,"ariaLive",void 0);l([d({attribute:"aria-owns"})],W.prototype,"ariaOwns",void 0);l([d({attribute:"aria-relevant"})],W.prototype,"ariaRelevant",void 0);l([d({attribute:"aria-roledescription"})],W.prototype,"ariaRoledescription",void 0);function Qi(t,e){return e?.trim().split(/\s+/).map(r=>Mt(t,r)).filter(r=>r!==null)??null}var P=class extends _{static{this.elementIdentity="link"}click(){if(this.control){this.control.click();return}super.click()}constructor(){super(),this.elementInternals=this.attachInternals(),this.$fastController.subscribe(this)}disconnectedCallback(){this.updateFocusVisibleState(!1),super.disconnectedCallback()}focusHandler(e){return this.updateFocusVisibleState(e.type!=="focusout"&&e.type!=="pointerdown"),!0}handleChange(e,r){if(!r)return;if(r==="control"){if(Object.values(vn).forEach(i=>{this.syncControlAttribute(i)}),this.updateFocusVisibleState(),this.attributeQueue){let i=new Set(this.attributeQueue);this.attributeQueue?.clear(),i.forEach(c=>{this.$fastController.notify(c)})}return}if(r in vn){this.syncControlAttribute(r);return}let o=Xi.get(r);if(!o)return;if(!this.control){(this.attributeQueue??=new Set).add(r);return}let[n,a]=o;this.control[a]=Qi(this,this[n])}syncControlAttribute(e){let r=this[e];r==null?this.control?.removeAttribute(e):this.control?.setAttribute(e,r)}updateFocusVisibleState(e=!0){H(this.elementInternals,"focus-visible",e&&this.control?.matches(":focus-visible"))}};l([S],P.prototype,"control",void 0);l([d({attribute:"control-aria-atomic",mode:"fromView"})],P.prototype,"controlAriaAtomic",void 0);l([d({attribute:"control-aria-braillelabel",mode:"fromView"})],P.prototype,"controlAriaBraillelabel",void 0);l([d({attribute:"control-aria-brailleroledescription",mode:"fromView"})],P.prototype,"controlAriaBrailleroledescription",void 0);l([d({attribute:"control-aria-busy",mode:"fromView"})],P.prototype,"controlAriaBusy",void 0);l([d({attribute:"control-aria-controls",mode:"fromView"})],P.prototype,"controlAriaControls",void 0);l([d({attribute:"control-aria-current",mode:"fromView"})],P.prototype,"controlAriaCurrent",void 0);l([d({attribute:"control-aria-describedby",mode:"fromView"})],P.prototype,"controlAriaDescribedby",void 0);l([d({attribute:"control-aria-description",mode:"fromView"})],P.prototype,"controlAriaDescription",void 0);l([d({attribute:"control-aria-details",mode:"fromView"})],P.prototype,"controlAriaDetails",void 0);l([d({attribute:"control-aria-flowto",mode:"fromView"})],P.prototype,"controlAriaFlowto",void 0);l([d({attribute:"control-aria-keyshortcuts",mode:"fromView"})],P.prototype,"controlAriaKeyshortcuts",void 0);l([d({attribute:"control-aria-label",mode:"fromView"})],P.prototype,"controlAriaLabel",void 0);l([d({attribute:"control-aria-labelledby",mode:"fromView"})],P.prototype,"controlAriaLabelledby",void 0);l([d({attribute:"control-aria-live",mode:"fromView"})],P.prototype,"controlAriaLive",void 0);l([d({attribute:"control-aria-owns",mode:"fromView"})],P.prototype,"controlAriaOwns",void 0);l([d({attribute:"control-aria-relevant",mode:"fromView"})],P.prototype,"controlAriaRelevant",void 0);l([d({attribute:"control-aria-roledescription",mode:"fromView"})],P.prototype,"controlAriaRoledescription",void 0);l([d],P.prototype,"download",void 0);l([d],P.prototype,"href",void 0);l([d],P.prototype,"hreflang",void 0);l([d],P.prototype,"ping",void 0);l([d],P.prototype,"referrerpolicy",void 0);l([d],P.prototype,"rel",void 0);l([d],P.prototype,"target",void 0);l([d],P.prototype,"type",void 0);var vo=class extends P{};vo.define(Yi);var Ji=v`
  ${L("inline-flex")}

  :host {
    background-color: ${oe};
    border-radius: ${V};
    border: ${E} solid ${Q};
    box-shadow: ${pi};
    box-sizing: border-box;
    flex-direction: column;
    margin: 0;
    min-inline-size: 160px;
    padding: ${Ye};
    row-gap: ${xe};
    width: auto;
  }

  :host([popover]) {
    inset: unset;
    overflow: auto;
  }

  @supports (anchor-name: --anchor) {
    :host([popover]) {
      position: fixed;
      max-block-size: var(--listbox-max-height, calc(50vh - anchor-size(self-block)));
      min-inline-size: anchor-size(inline);
      inset-block-start: anchor(outside);
      inset-inline-start: anchor(inside);
      position-try-fallbacks: flip-block, flip-inline, flip-inline flip-block;
    }
  }

  @supports not (anchor-name: --anchor) {
    :host([popover]) {
      margin-block-start: var(--margin-offset, 0);
      max-block-size: var(--listbox-max-height, 50vh);
      position: absolute;
    }

    :host([popover]${Pi}) {
      margin-block-start: revert;
      translate: 0 -100%;
    }
  }
`;function Rc(){return w`
    <template
      @beforetoggle="${(t,e)=>t.beforetoggleHandler(e.event)}"
      @click="${(t,e)=>t.clickHandler(e.event)}"
    >
      <slot ${X("defaultSlot")} @slotchange="${(t,e)=>t.slotchangeHandler(e.event)}"></slot>
    </template>
  `}var Zi=Rc();var es={name:_i,registry:b.registry,styles:Ji,template:Zi};var Je=class extends _{defaultSlotChanged(){this.slotchangeHandler()}multipleChanged(e,r){this.elementInternals.ariaMultiSelectable=r?"true":"false",H(this.elementInternals,"multiple",r),D.enqueue(()=>{this.options.forEach(o=>{o.multiple=!!r})})}optionsChanged(e,r){r?.forEach((o,n)=>{o.elementInternals.ariaPosInSet=`${n+1}`,o.elementInternals.ariaSetSize=`${r.length}`})}beforetoggleHandler(e){if(!this.dropdown)return!0;if(this.dropdown.disabled){this.dropdown.open=!1;return}return this.dropdown.open=e.newState==="open",!0}get enabledOptions(){return this.options?.filter(e=>!e.disabled)??Array.from(this.querySelectorAll("*")).filter(e=>Qe(e)&&!e.disabled)??[]}get selectedOptions(){return this.options?.filter(e=>e.selected)??[]}clickHandler(e){if(this.dropdown)return!0;let r=e.target;return Qe(r)&&this.selectOption(this.enabledOptions.indexOf(r)),!0}constructor(){super(),this.elementInternals=this.attachInternals(),this.elementInternals.role="listbox"}connectedCallback(){super.connectedCallback(),St(this,()=>{this.id=this.id||ge("listbox-")},{shallow:!0})}handleChange(e,r){if(r==="multiple"){this.multiple=e.multiple;return}}selectOption(e=this.selectedIndex){let r=this.selectedIndex;if(!this.multiple)this.enabledOptions.forEach((o,n)=>{let a=n===e;o.selected=a,a&&(r=n)});else{let o=this.enabledOptions[e];o&&(o.selected=!o.selected),r=e}this.selectedIndex=r}slotchangeHandler(e){St(this,()=>{if(this.defaultSlot){let r=this.defaultSlot.assignedElements().filter(o=>Qe(o));this.options=r}})}};l([S],Je.prototype,"defaultSlot",void 0);l([S],Je.prototype,"multiple",void 0);l([S],Je.prototype,"options",void 0);l([S],Je.prototype,"selectedIndex",void 0);l([S],Je.prototype,"dropdown",void 0);Je.define(es);var ts=v`
  ${L("inline-grid")}

  :host {
    -webkit-tap-highlight-color: transparent;
    ${go}
    align-items: center;
    background-color: ${oe};
    border-radius: ${V};
    box-sizing: border-box;
    color: ${We};
    column-gap: ${Ye};
    cursor: pointer;
    grid-template-areas: 'indicator start content';
    grid-template-columns: auto auto 1fr;
    min-height: 32px;
    padding: ${ye};
    text-align: start;
  }

  .content {
    grid-area: content;
    line-height: 1;
  }

  ::slotted([slot='start']) {
    grid-area: start;
  }

  :host(:hover) {
    background-color: ${Qr};
    color: ${Ur};
  }

  :host(:active) {
    background-color: ${Jr};
    color: ${qr};
  }

  :host(${y}) {
    background-color: ${oe};
    color: ${R};
    cursor: default;
  }

  .checkmark-16-filled {
    fill: currentColor;
    width: 16px;
  }

  slot[name='checked-indicator'] > *,
  ::slotted([slot='checked-indicator']) {
    aspect-ratio: 1;
    flex: 0 0 auto;
    grid-area: indicator;
    visibility: hidden;
  }

  :host(${ho}) :is(slot[name='checked-indicator'] > *, ::slotted([slot='checked-indicator'])) {
    visibility: visible;
  }

  :host(${kt}) .checkmark-16-filled,
  :host(:not(${kt})) .checkmark-12-regular {
    display: none;
  }

  :host(${kt}) .checkmark-12-regular {
    background-color: ${oe};
    border-radius: ${Ke};
    border: ${E} solid ${Ne};
    box-sizing: border-box;
    cursor: pointer;
    fill: transparent;
    position: relative;
    visibility: visible;
    width: 16px;
  }

  :host(${kt}${ho}) .checkmark-12-regular {
    background-color: ${Ge};
    border-color: ${ue};
    fill: ${it};
  }

  :host(${y}${kt}) .checkmark-12-regular {
    border-color: ${Y};
  }

  :host(${y}${kt}${ho}) .checkmark-12-regular {
    background-color: ${He};
  }

  :host([active]) {
    border: ${Pe} solid ${ne};
  }

  @supports (selector(:host(:has(*)))) {
    :host(:has([slot='start']:not([size='16']))) {
      column-gap: ${ye};
    }
  }

  :host(${$i}) {
    column-gap: ${ye};
    grid-template-areas:
      'indicator start content'
      'indicator start description';
  }

  ::slotted([slot='description']) {
    color: ${at};
    grid-area: description;
    ${mo}
  }

  @media (forced-colors: active) {
    :host(${y}) {
      color: GrayText;
    }
  }
`;var zc=w.partial(`
  <svg aria-hidden="true" class="checkmark-16-filled" viewBox="0 0 16 16">
    <path
      d="M14.046 3.486a.75.75 0 0 1-.032 1.06l-7.93 7.474a.85.85 0 0 1-1.188-.022l-2.68-2.72a.75.75 0 1 1 1.068-1.053l2.234 2.267l7.468-7.038a.75.75 0 0 1 1.06.032"
    />
  </svg>
  <svg aria-hidden="true" class="checkmark-12-regular" viewBox="0 0 12 12">
    <path
      d="M9.854 3.146a.5.5 0 0 1 0 .708l-4.5 4.5a.5.5 0 0 1-.708 0l-2-2a.5.5 0 1 1 .708-.708L5 7.293l4.146-4.147a.5.5 0 0 1 .708 0"
    />
  </svg>
`);function Mc(t={}){return w`
    <slot name="checked-indicator">${ke(t.checkedIndicator)}</slot>
    ${dt(t)}
    <div class="content" part="content">
      <slot ${Ie({property:"freeformOutputs",filter:Jo("output")})}></slot>
    </div>
    <div class="description" part="description">
      <slot name="description" ${Ie("descriptionSlot")}></slot>
    </div>
  `}var rs=Mc({checkedIndicator:zc});var os={name:Vi,registry:b.registry,styles:ts,template:rs};var q=class extends _{currentSelectedChanged(e,r){this.selected=!!r}defaultSelectedChanged(e,r){this.selected=!!r}descriptionSlotChanged(e,r){H(this.elementInternals,"description",!!r?.length)}disabledChanged(e,r){this.elementInternals.ariaDisabled=this.disabled?"true":"false",H(this.elementInternals,"disabled",this.disabled),this.setFormValue(!this.disabled&&this.selected?this.value:null)}disabledAttributeChanged(e,r){this.disabled=!!r}initialValueChanged(e,r){this._value=r}multipleChanged(e,r){H(this.elementInternals,"multiple",r),this.selected=!1}get form(){return this.elementInternals.form}static{this.formAssociated=!0}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}get selected(){return x.track(this,"selected"),!!this.currentSelected}set selected(e){this.currentSelected=e,D.enqueue(()=>{this.elementInternals&&(this.setFormValue(e?this.value:null),this.elementInternals.ariaSelected=e?"true":"false",H(this.elementInternals,"selected",e))}),x.notify(this,"selected")}get text(){return this.freeform?this.value.replace(/\s+/g," ").trim():(this.textAttribute??this.textContent)?.replace(/\s+/g," ").trim()??""}get value(){return x.track(this,"value"),this._value??this.text}set value(e){this._value=e,this.$fastController.isConnected&&(this.setFormValue(this.selected?e:null),this.freeformOutputs?.forEach(r=>{r.value=e}),x.notify(this,"value"))}connectedCallback(){super.connectedCallback(),this.freeform&&(this.value="",this.hidden=!0,this.selected=!1)}constructor(){super(),this.id=ge("option-"),this.initialValue="",this.multiple=!1,this.elementInternals=this.attachInternals(),this._value=this.initialValue,this.elementInternals.role="option"}setFormValue(e,r){if(this.disabled){this.elementInternals.setFormValue(null);return}this.elementInternals.setFormValue(e,e??r)}toggleSelected(e=!this.selected){this.selected=e}};l([d({attribute:"current-selected",mode:"boolean"})],q.prototype,"currentSelected",void 0);l([d({attribute:"selected",mode:"boolean"})],q.prototype,"defaultSelected",void 0);l([S],q.prototype,"descriptionSlot",void 0);l([S],q.prototype,"disabled",void 0);l([d({attribute:"disabled",mode:"boolean"})],q.prototype,"disabledAttribute",void 0);l([d({attribute:"form"})],q.prototype,"formAttribute",void 0);l([d({mode:"boolean"})],q.prototype,"freeform",void 0);l([d({attribute:"id"})],q.prototype,"id",void 0);l([d({attribute:"value",mode:"fromView"})],q.prototype,"initialValue",void 0);l([S],q.prototype,"multiple",void 0);l([d],q.prototype,"name",void 0);l([S],q.prototype,"start",void 0);l([d({attribute:"text",mode:"fromView"})],q.prototype,"textAttribute",void 0);q.define(os);var ns=`${b.prefix}-progress-bar`;var as=v`
  ${L("block")}

  :host {
    width: 100%;
    height: 2px;
    overflow-x: hidden;
    background-color: ${Zr};
    border-radius: ${V};
    contain: content;

    @supports (width: attr(value type(<number>))) {
      --max: attr(max type(<number>), 100);
      --min: attr(min type(<number>), 0);
      --value: attr(value type(<number>), 0);
      --indicator-width: clamp(0%, calc((var(--value) - var(--min)) / (var(--max) - var(--min)) * 100%), 100%);
    }
  }

  :host([thickness='large']) {
    height: 4px;
  }

  :host([shape='square']) {
    border-radius: ${Ot};
  }

  .indicator {
    background-color: ${Ge};
    border-radius: inherit;
    height: 100%;
  }

  :host([value]) .indicator {
    transition: all 0.2s ease-in-out;

    @supports (width: attr(value type(<number>))) {
      width: var(--indicator-width);
    }
  }

  :host(:not([value])) .indicator {
    position: relative;
    width: 33%;
    background-image: linear-gradient(
      to right,
      ${Zr} 0%,
      ${K} 50%,
      ${Zr} 100%
    );
    animation-name: indeterminate;
    animation-duration: 3s;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }

  :host([validation-state='error']) .indicator {
    background-color: ${Qa};
  }

  :host([validation-state='warning']) .indicator {
    background-color: ${ei};
  }

  :host([validation-state='success']) .indicator {
    background-color: ${Za};
  }

  @layer animations {
    /* Disable animations for reduced motion */
    @media (prefers-reduced-motion: no-preference) {
      :host([value]) {
        transition: none;
      }
      :host(:not([value])) .indicator {
        animation-duration: 0.01ms;
        animation-iteration-count: 1;
      }
    }
  }

  @keyframes indeterminate {
    0% {
      inset-inline-start: -33%;
    }
    100% {
      inset-inline-start: 100%;
    }
  }

  @media (forced-colors: active) {
    :host {
      background-color: CanvasText;
    }
    .indicator,
    :host(:is([validation-state='success'], [validation-state='warning'], [validation-state='error'])) .indicator {
      background-color: Highlight;
    }
  }
`;function _c(){return w` <div class="indicator" part="indicator" ${X("indicator")}></div> `}var is=_c();var ss={name:ns,registry:b.registry,styles:as,template:is};var pt=class extends _{indicatorChanged(){this.setIndicatorWidth()}valueChanged(e,r){this.elementInternals&&(this.elementInternals.ariaValueNow=typeof r=="number"?`${r}`:null),this.setIndicatorWidth()}minChanged(e,r){this.elementInternals&&(this.elementInternals.ariaValueMin=typeof r=="number"?`${r}`:null),this.setIndicatorWidth()}maxChanged(e,r){this.elementInternals&&(this.elementInternals.ariaValueMax=typeof r=="number"?`${r}`:null),this.setIndicatorWidth()}constructor(){super(),this.elementInternals=this.attachInternals(),this.elementInternals.role="progressbar"}setIndicatorWidth(){CSS.supports("width: attr(value type(<number>))")||D.enqueue(()=>{if(typeof this.value!="number"){this.indicator?.style.removeProperty("width");return}let e=this.min??0,r=this.max??100,o=this.value??0,n=r-e,a=n===0?0:Math.fround((o-e)/n*100);this.indicator?.style.setProperty("width",`${a}%`)})}};l([S],pt.prototype,"indicator",void 0);l([d({converter:je})],pt.prototype,"value",void 0);l([d({converter:je})],pt.prototype,"min",void 0);l([d({converter:je})],pt.prototype,"max",void 0);var xo=class extends pt{};xo.define(ss);var ls=`${b.prefix}-switch`;var cs=v`
  ${L("inline-flex")}

  :host {
    box-sizing: border-box;
    align-items: center;
    flex-direction: row;
    outline: none;
    user-select: none;
    contain: content;
    padding: 0 ${xe};
    width: 40px;
    height: 20px;
    background-color: ${K};
    border: 1px solid ${Ne};
    border-radius: ${be};
  }

  :host(:enabled) {
    cursor: pointer;
  }

  :host(:hover) {
    background: none;
    border-color: ${Xe};
  }
  :host(:active) {
    border-color: ${Ue};
  }
  :host(${y}),
  :host([readonly]) {
    border: 1px solid ${Y};
    background-color: none;
    pointer: default;
  }
  :host(${A}) {
    background: ${Ge};
    border-color: ${Ge};
  }
  :host(${A}:hover) {
    background: ${bt};
    border-color: ${bt};
  }
  :host(${A}:active) {
    background: ${vt};
    border-color: ${vt};
  }
  :host(${A}${y}) {
    background: ${He};
    border-color: ${Y};
  }
  .checked-indicator {
    height: 14px;
    width: 14px;
    border-radius: 50%;
    margin-inline-start: 0;
    background-color: ${at};
    transition-duration: ${Lt};
    transition-timing-function: ${po};
    transition-property: margin-inline-start;
  }
  :host(${A}) .checked-indicator {
    background-color: ${it};
    margin-inline-start: calc(100% - 14px);
  }
  :host(${A}:hover) .checked-indicator {
    background: ${ja};
  }
  :host(${A}:active) .checked-indicator {
    background: ${Wa};
  }
  :host(:hover) .checked-indicator {
    background-color: ${Oa};
  }
  :host(:active) .checked-indicator {
    background-color: ${Da};
  }
  :host(${y}) .checked-indicator,
  :host([readonly]) .checked-indicator {
    background: ${R};
  }
  :host(${A}${y}) .checked-indicator {
    background: ${R};
  }

  :host(:focus-visible) {
    outline: none;
  }

  :host(:not([slot='input']):focus-visible) {
    border-color: ${Q};
    outline: ${Pe} solid ${Q};
    outline-offset: 1px;
    box-shadow: ${so}, 0 0 0 2px ${ne};
  }

  @media (forced-colors: active) {
    :host {
      border-color: InactiveBorder;
    }
    :host(${A}),
    :host(${A}:active),
    :host(${A}:hover) {
      background: Highlight;
      border-color: Highlight;
    }
    .checked-indicator,
    :host(:hover) .checked-indicator,
    :host(:active) .checked-indicator {
      background-color: CanvasText;
    }
    :host(${A}) .checked-indicator,
    :host(${A}:hover) .checked-indicator,
    :host(${A}:active) .checked-indicator {
      background-color: HighlightText;
    }
    :host(${y}) .checked-indicator,
    :host(${A}${y}) .checked-indicator {
      background-color: GrayText;
    }
  }
`;function Vc(t={}){return w`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @input="${(e,r)=>e.inputHandler(r.event)}"
      @keydown="${(e,r)=>e.keydownHandler(r.event)}"
      @keyup="${(e,r)=>e.keyupHandler(r.event)}"
    >
      <slot name="switch">${ke(t.switch)}</slot>
    </template>
  `}var ds=Vc({switch:'<span class="checked-indicator" part="checked-indicator"></span>'});var us={name:ls,registry:b.registry,styles:cs,template:ds};var yo=class extends fe{constructor(){super(),this.elementInternals.role="switch"}};yo.define(us);function _t(t,e="-tab"){return t?.nodeType!==Node.ELEMENT_NODE?!1:t.tagName.toLowerCase().endsWith(e)}var ps=`${b.prefix}-tab`;var hs=v`
  ${L("inline-flex")}

  :host {
    position: relative;
    flex-direction: row;
    align-items: center;
    cursor: pointer;
    box-sizing: border-box;
    justify-content: center;
    line-height: ${ie};
    font-family: ${C};
    font-size: ${ae};
    color: ${We};
    fill: currentcolor;
    grid-row: 1;
    padding: ${De} ${Fe};
    border-radius: ${V};
    gap: 4px;
  }

  :host .tab-content {
    display: inline-flex;
    flex-direction: column;
    padding: 0 2px;
    grid-column: 3;
  }

  :host([aria-selected='true']) {
    color: ${me};
    font-weight: ${J};
  }

  /* adds hidden textContent to prevent shifting ui on bold / unbolding of text */
  :host .tab-content::after {
    content: var(--textContent);
    visibility: hidden;
    height: 0;
    line-height: ${ie};
    font-weight: ${J};
  }

  :host([aria-selected='true'])::after {
    background-color: ${ue};
    border-radius: ${be};
    content: '';
    inset: 0;
    position: absolute;
    z-index: 2;
  }

  :host([aria-selected='false']:hover)::after {
    background-color: ${qe};
    border-radius: ${be};
    content: '';
    inset: 0;
    position: absolute;
    z-index: 1;
  }

  /*
   * TODO: Remove '(text-size-adjust: auto)' after this bug is fixed:
   * https://bugs.webkit.org/show_bug.cgi?id=298646
   * Also remove the same trick from tablist.styles.ts.
   * Using '@supports (text-size-adjust: auto)' here to exclude Safari 26 from
   * using CSS Anchor Positioning here because it crashes.
   */
  @supports (anchor-name: --a) and (text-size-adjust: auto) {
    :host([aria-selected='true'])::after {
      background-color: transparent;
    }

    :host([aria-selected='true']:hover)::after {
      background-color: ${qe};
    }
  }

  :host([aria-selected='true'][disabled])::after {
    background-color: ${R};
  }

  ::slotted([slot='start']) {
    grid-column: 2;
  }

  ::slotted([slot='end']) {
    grid-column: -1;
  }

  ::slotted([slot='start']),
  ::slotted([slot='end']) {
    display: flex;
  }
  :host([disabled]) {
    cursor: not-allowed;
    fill: ${R};
    color: ${R};
    pointer-events: none;
  }

  :host([disabled]:hover)::after {
    background-color: unset;
  }

  :host(:focus) {
    outline: none;
  }

  :host(:focus-visible) {
    border-radius: ${Ke};
    box-shadow: 0 0 0 3px ${ne};
    outline: 1px solid ${ro};
  }

  @media (forced-colors: active) {
    :host([aria-selected='true'])::after {
      background-color: Highlight;
    }
  }
`;function jc(t={}){return w`
    <template>
      ${dt(t)}
      <span class="tab-content"><slot></slot></span>
      ${Rt(t)}
    </template>
  `}var fs=jc({});var gs={name:ps,registry:b.registry,styles:hs,template:fs};var Vt=class extends _{disabledChanged(e,r){this.setDisabledSideEffect(r)}constructor(){super(),this.elementInternals=this.attachInternals(),this.elementInternals.role="tab"}connectedCallback(){super.connectedCallback(),this.slot||="tab",this.role??="tab",this.setDisabledSideEffect(this.disabled),this.styles&&this.$fastController.removeStyles(this.styles),this.styles=v`
      :host {
        --textContent: '${this.textContent}';
      }
    `,this.$fastController.addStyles(this.styles),Ee(this)}setDisabledSideEffect(e){e?this.setAttribute("aria-disabled","true"):this.removeAttribute("aria-disabled"),this.tabIndex=e&&this.getAttribute("aria-selected")!=="true"?-1:0}};l([d({mode:"boolean"})],Vt.prototype,"disabled",void 0);zt(Vt,ct);Vt.define(gs);var ms={horizontal:"horizontal",vertical:"vertical"};var pr=ms,bs=`${b.prefix}-tablist`;var vs=v`
  ${L("flex")}

  :host {
    --tabPaddingInline: ${Fe};
    --tabPaddingBlock: ${De};
    --tabIndicatorInsetInline: var(--tabPaddingInline);
    --tabIndicatorInsetBlock: 0;
    box-sizing: border-box;
    color: ${We};
    flex-direction: row;
    position: relative;
  }

  :host([size='small']) {
    --tabPaddingBlock: ${Et};
    --tabPaddingInline: ${ye};
  }

  :host([size='large']) {
    --tabPaddingBlock: ${mi};
    --tabPaddingInline: ${Fe};
  }

  :host([orientation='vertical']) {
    --tabPaddingBlock: ${yt};
    --tabIndicatorInsetBlock: ${yt};
    --_col-start-width: 0px;
    display: grid;
    grid-template-columns: ${Fe} var(--_col-start-width) 1fr auto ${Fe};
  }

  :host(:has([slot='start'])) {
    --_col-start-width: 24px;
  }

  @scope {
    :scope:has([slot='start']) {
      --_col-start-width: 24px;
    }
  }

  :host([orientation='vertical'][size='small']) {
    --tabPaddingBlock: ${fi};
    --tabIndicatorInsetBlock: ${Et};
  }

  :host([orientation='vertical'][size='large']) {
    --tabPaddingBlock: ${yt};
    --tabIndicatorInsetBlock: ${gi};
  }

  ::slotted([slot='tab']) {
    padding-inline: var(--tabPaddingInline);
    padding-block: var(--tabPaddingBlock);
  }

  :host([orientation='vertical']) ::slotted([role='tab']) {
    justify-content: flex-start;
    display: grid;
    gap: 0;
    grid-column: 1 / -1;
    grid-template-columns: subgrid;
    grid-row: unset;
    padding-inline: 0;
  }

  :host ::slotted([slot='tab'])::after {
    height: ${lt};
    margin-block-start: auto;
  }

  :host([orientation='vertical']) ::slotted([slot='tab'])::after {
    width: ${lt};
    height: unset;
    margin-block-start: unset;
  }

  /* ::before adds a secondary indicator placeholder that appears right after click on the active tab */
  :host ::slotted([slot='tab'])::before {
    height: ${lt};
    border-radius: ${be};
    content: '';
    inset-inline: var(--tabIndicatorInsetInline);
    inset-block: var(--tabIndicatorInsetBlock);
    position: absolute;
    margin-top: auto;
  }

  :host ::slotted([slot='tab'])::before {
    inset-inline: var(--tabIndicatorInsetInline);
    inset-block: var(--tabIndicatorInsetBlock);
  }

  :host ::slotted([slot='tab'][aria-selected='true'])::before {
    background-color: ${R};
  }

  :host ::slotted([slot='tab'][aria-selected='false']:hover)::after {
    height: ${lt};
    margin-block-start: auto;
    transform-origin: left;
  }

  :host([orientation='vertical']) ::slotted([slot='tab'])::before,
  :host([orientation='vertical']) ::slotted([slot='tab'][aria-selected='false']:hover)::after {
    height: unset;
    width: ${lt};
    margin-inline-end: auto;
    transform-origin: top;
  }

  :host([size='small']) ::slotted([slot='tab']) {
    font-size: ${ae};
    line-height: ${ie};
  }

  :host([size='large']) ::slotted([slot='tab']) {
    font-size: ${$e};
    line-height: ${ve};
  }

  /* horizontal spacing for indicator */
  :host ::slotted([slot='tab'])::after,
  :host ::slotted([slot='tab'])::before,
  :host ::slotted([slot='tab']:hover)::after {
    inset-inline: var(--tabIndicatorInsetInline);
  }

  :host([orientation='vertical']) ::slotted([slot='tab'])::after,
  :host([orientation='vertical']) ::slotted([slot='tab'])::before,
  :host([orientation='vertical']) ::slotted([slot='tab']:hover)::after {
    inset-inline: 0;
    inset-block: var(--tabIndicatorInsetBlock);
  }

  /* disabled styles */
  :host([disabled]) {
    cursor: not-allowed;
    color: ${R};
  }

  :host([disabled]) ::slotted([slot='tab']) {
    pointer-events: none;
    cursor: not-allowed;
    color: ${R};
  }

  :host([disabled]) ::slotted([slot='tab']:after) {
    background-color: ${R};
  }

  :host([disabled]) ::slotted([slot='tab'][aria-selected='true'])::after {
    background-color: ${R};
  }

  :host([disabled]) ::slotted([slot='tab']:hover):before {
    content: unset;
  }

  :host([appearance='subtle']) ::slotted([slot='tab']:hover) {
    background-color: ${eo};
    color: ${Xr};
    fill: ${Va};
  }

  :host([appearance='subtle']) ::slotted([slot='tab']:active) {
    background-color: ${lr};
    fill: ${lr};
    color: ${me};
  }

  /*
   * TODO: Remove '(text-size-adjust: auto)' after this bug is fixed:
   * https://bugs.webkit.org/show_bug.cgi?id=298646
   * Also remove the same trick from tab.styles.ts.
   * Using '@supports (text-size-adjust: auto)' here to exclude Safari 26.0 from
   * using CSS Anchor Positioning here because it crashes.
   */
  @supports (anchor-name: --a) and (text-size-adjust: auto) {
    ::slotted([slot='tab'][aria-selected='true']) {
      anchor-name: --tab;
    }

    :host::after {
      background-color: ${ue};
      content: '';
      inline-size: 100%;
      inset-block: auto anchor(end);
      inset-inline: anchor(center) auto;
      position: fixed;
      position-anchor: --tab;
      transform: translateX(-50%);
      transition-property: inset-inline, width;
      transition-duration: ${vi};
      transition-timing-function: ${xi};
      z-index: 3;

      /* These styles should be in sync with tab.styles.ts’s :host::after */
      border-radius: ${be};
      width: calc(anchor-size() - var(--tabIndicatorInsetInline) * 2);
      height: ${lt};
    }

    :host(:dir(rtl))::after {
      transform: translateX(50%);
    }

    :host([orientation='vertical'])::after {
      inset-block: anchor(center) auto;
      inset-inline: anchor(start) auto;
      transform: translateY(-50%);
      transition-property: inset-block, height;

      /* These styles should be in sync with #vertical-tab-highlight above */
      width: ${lt};
      height: calc(anchor-size() - var(--tabIndicatorInsetBlock) * 2);
    }

    :host([disabled])::after {
      background-color: ${R};
    }
  }
`;var xs=w`
  <template
    @click="${(t,e)=>t.handleClick(e.event)}"
    @focusin="${(t,e)=>t.handleFocusIn(e.event)}"
  >
    <slot name="tab" ${Ie("slottedTabs")}></slot>
  </template>
`;var ys={name:bs,registry:b.registry,styles:vs,template:xs};var jt={INFERRED_ROLE:"data-fg-ir",ITEM:"data-fg-item",AUTHOR_TABINDEX:"data-fg-ati",SEGMENT:"data-fg-seg",SEGMENT_START:"data-fg-segs"},Ze={TOOLBAR:"toolbar",TABLIST:"tablist",RADIOGROUP:"radiogroup",LISTBOX:"listbox",MENU:"menu",MENUBAR:"menubar",NONE:"none"},Ib=[Ze.TOOLBAR,Ze.TABLIST,Ze.RADIOGROUP,Ze.LISTBOX,Ze.MENU,Ze.MENUBAR,Ze.NONE];function ko(t,e){return t.contains(e)}function ks(){return"focusgroup"in(globalThis?.HTMLElement?.prototype??{})||"focusGroup"in(globalThis?.HTMLElement?.prototype??{})}function Ss(t,e,r){let o="forward",n="backward",a="block",i="inline";if(Wc(t.composedPath()[0]))return t.key==="Tab"?t.shiftKey?n:o:null;if(t.shiftKey||t.ctrlKey||t.metaKey)return null;let{writingMode:c,direction:p}=window.getComputedStyle(e),h=!c.startsWith("horizontal-"),u=p==="rtl",g=h?a:i,k=h?i:a,$=h?c.endsWith("-rl")!==u:u,I=h&&u,se={ArrowUp:{axis:k,dir:I?o:n},ArrowDown:{axis:k,dir:I?n:o},ArrowLeft:{axis:g,dir:$?o:n},ArrowRight:{axis:g,dir:$?n:o},Home:{dir:"start"},End:{dir:"end"}}[t.key];return!se||r&&se.axis&&se.axis!==r?null:se.dir}function Wc(t){return t?.nodeType===Node.ELEMENT_NODE&&(["INPUT","TEXTAREA","SELECT"].includes(t.nodeName)&&!["checkbox","radio"].includes(t.getAttribute("type"))||t.isContentEditable||["AUDIO","VIDEO"].includes(t.nodeName)&&t.hasAttribute("controls")||["IFRAME","OBJECT"].includes(t.nodeName))}globalThis.__FOCUSGROUP_POLYFILL__??={o:new Set,b:!1};var Bs=globalThis.__FOCUSGROUP_POLYFILL__;var Gc=Bs.o;function So(){for(let t of Gc)t.takeRecords()}var xn=class{#t;#e;#n=null;#p=void 0;#c=!1;#s=!0;#o;#r=null;#a=!1;#l=null;#h=new AbortController;#d;#u;constructor(t,e,r={}){if(ks()||!t)return;this.#t=t,this.#e=e,this.#d=r.decorateOwner,this.#u=r.decorateItem,this.#f(r.definition),this.#d?.(this.#t,this.#n),this.#g();let o={signal:this.#h.signal};this.#t.addEventListener("keydown",this.#x.bind(this),o),this.#t.addEventListener("focusin",this.#y.bind(this),o),this.#t.addEventListener("focusout",this.#k.bind(this),o)}disconnect(){this.#i(),this.#h.abort(),this.#e?.disconnect?.(),this.#t=null}update(t={}){if(this.#t){if(t.definition!==void 0&&(this.#f(t.definition),this.#d?.(this.#t,this.#n)),t.authorTabindexChanges)for(let e of t.authorTabindexChanges)e.setAttribute(jt.AUTHOR_TABINDEX,e.getAttribute("tabindex")??"none");this.#m(),this.#g()}}#f(t){this.#n=t?.behavior??null,this.#c=t?.wrap??!1,this.#p=t?.axis,this.#s=t?.memory??!0,this.#s||(this.#r=null)}#g(){if(!this.#n||this.#n===Ze.NONE){this.#m();return}this.#e.decorate?.();for(let{element:e,segmentBoundary:r}of this.#e.items())this.#u?.(e,this.#n),e.setAttribute(jt.AUTHOR_TABINDEX,e.getAttribute("tabindex")??"none"),e.tabIndex=r?0:-1;(!this.#r?.isConnected||!(this.#e.isItem?.(this.#r)??this.#e.contains(this.#r)))&&(this.#r=null);let t=this.#r??this.#e.start??this.#e.first?.()??null;t&&(t.tabIndex=0,this.#o=t,this.#i(),this.#b(t)),this.#e.flush?.()}#m(){this.#i();let t=!1;for(let{element:e}of this.#e.items()){t=!0,this.#u?.(e,null);let r=e.getAttribute(jt.AUTHOR_TABINDEX);r&&(r==="none"?e.removeAttribute("tabindex"):e.setAttribute("tabindex",r),e.removeAttribute(jt.AUTHOR_TABINDEX))}this.#e.undecorate?.(),t&&this.#e.flush?.()}#x(t){let e=t.composedPath()[0];if(t.defaultPrevented||e===this.#t||!this.#e.contains(e))return;let r;switch(Ss(t,e,this.#p)){case"start":r=this.#e.first();break;case"end":r=this.#e.last();break;case"forward":r=this.#e.next(e),!r&&this.#c&&(r=this.#e.first());break;case"backward":r=this.#e.previous(e),!r&&this.#c&&(r=this.#e.last());break}r&&r!==e&&(this.#v(e,r,!0),this.#r=r,t.preventDefault())}#y(t){let e=t.composedPath()[0];if(e===this.#t&&this.#a&&(!t.relatedTarget||!ko(this.#t,t.relatedTarget))){let o=this.#r||this.#o;this.#i(),o&&o.focus(),t.stopPropagation();return}if(!this.#e.contains(e))return;this.#a&&this.#i();let r=this.#r;if(this.#r=e,r!==e&&e.tabIndex<0){let o=r??this.#o;o&&this.#v(o,e)}}#k(t){if(!t.relatedTarget||!ko(this.#t,t.relatedTarget)){let o=this.#s?this.#r||this.#o:this.#o;o&&this.#b(o)}if(t.relatedTarget&&ko(this.#t,t.relatedTarget)||this.#s||!this.#o)return;let e=this.#r;this.#r=null;let r=this.#e.start??this.#e.first?.()??null;if(e!==this.#o||r!==this.#o){for(let{element:o,segmentBoundary:n}of this.#e.items())o.tabIndex=n?0:-1;r&&(r.tabIndex=0,this.#o=r),this.#e.flush?.()}}#b(t){let e=(t.assignedSlot??t).getRootNode(),r=e instanceof ShadowRoot&&e.host.hasAttribute(jt.AUTHOR_TABINDEX);this.#a||!r||(this.#l=this.#t.getAttribute("tabindex"),this.#t.tabIndex=0,this.#a=!0,So())}#i(){this.#a&&(this.#l!==null?this.#t.setAttribute("tabindex",this.#l):this.#t.removeAttribute("tabindex"),this.#a=!1,this.#l=null,this.#e.flush?.(),So())}#v(t,e,r=!1){e.tabIndex=0,r&&e.focus(),t.tabIndex=this.#e.sameSegment?.(t,e)??!0?-1:0,this.#i(),So()}};var Bo=class{constructor(e,r){this.getItems=e,this.getStart=r}get start(){return this.getStart?.()??null}first(){return this.getItems()[0]??null}last(){let e=this.getItems();return e[e.length-1]??null}next(e){let r=this.getItems(),o=r.indexOf(e);return o===-1?null:r[o+1]??null}previous(e){let r=this.getItems(),o=r.indexOf(e);return o<=0?null:r[o-1]??null}*items(){for(let e of this.getItems())yield{element:e}}contains(e){return this.getItems().includes(e)}};var et=class extends _{disabledChanged(e,r){this.elementInternals&&H(this.elementInternals,"disabled",r),this.setTabs({forceDisabled:!0})}orientationChanged(e,r){this.elementInternals&&(this.elementInternals.ariaOrientation=r??pr.horizontal,Ni(this.elementInternals,e,r,pr)),this.setTabs()}activeidChanged(e,r){this.tabs?.length>0&&this.changeTab(e,r)}slottedTabsChanged(e,r){this.tabs=r?.filter(o=>_t(o))??[]}tabsChanged(e,r){this.tabs?.length>0&&this.setTabs({connectToPanel:!0})}setTabs({connectToPanel:e=!1,forceDisabled:r=!1}={}){if(!this.tabs)return;let o="";for(let n of this.tabs){if(n.slot!=="tab")continue;n.id||=ge("tab-"),r?n.disabled=this.disabled:n.disabled=n.disabled||this.disabled,!o&&!n.disabled&&(o=n.id);let a=this.activeid===n.id;if(n.toggleAttribute("focusgroupstart",a),n.setAttribute("aria-selected",a.toString()),e){let i=n.getAttribute("aria-controls")??"",c=Mt(this,i);i&&c&&(c.role??="tabpanel",c.hidden=this.activeid!==n.id,this.tabPanelMap.set(n,c))}}this.disabled||(this.activeid?this.changeTab(void 0,this.activeid):o&&(this.activeid=o))}handleFocusIn(e){let r=e.target;!_t(r)||r.disabled||(this.activeid=r.id)}handleClick(e){if(e.isTrusted)return;let r=e.target;!_t(r)||r.disabled||(this.activeid=r.id)}changeTab(e,r){let o=e?Mt(this,e):null,n=Mt(this,r);if(!_t(n)||n.disabled||!this.contains(n))return;if(o){o.setAttribute("aria-selected","false"),_t(o)&&o.disabled&&(o.tabIndex=-1);let i=this.tabPanelMap.get(o);i&&(i.hidden=!0)}n.setAttribute("aria-selected","true");let a=this.tabPanelMap.get(n);a&&(a.hidden=!1),this.activetab=n,this.change()}constructor(){super(),this.elementInternals=this.attachInternals(),this.disabled=!1,this.orientation=pr.horizontal,this.tabs=[],this.tabPanelMap=new WeakMap,this.change=()=>{this.$emit("change",this.activetab)},this.elementInternals.role="tablist",this.elementInternals.ariaOrientation=this.orientation??pr.horizontal}connectedCallback(){super.connectedCallback(),this.role??="tablist",this.hasAttribute("focusgroup")||this.setAttribute("focusgroup","tablist inline block"),St(this,()=>{this.setTabs()},{shallow:!0})}};l([d({mode:"boolean"})],et.prototype,"disabled",void 0);l([d],et.prototype,"orientation",void 0);l([d],et.prototype,"activeid",void 0);l([S],et.prototype,"slottedTabs",void 0);l([S],et.prototype,"tabs",void 0);var wo=class extends et{disconnectedCallback(){this.fg?.disconnect(),super.disconnectedCallback()}tabsChanged(e,r){super.tabsChanged(e,r),this.fgItems??=new Bo(()=>this.tabs?.filter(o=>(o.getAttribute("aria-selected")==="true"||!o.disabled)&&!o.hidden)??[],()=>this.activetab??null),this.fg?this.fg.update():this.fg=new xn(this,this.fgItems,{definition:{behavior:"tablist",axis:void 0,memory:!1,wrap:!0}})}};wo.define(ys);var ws={email:"email",password:"password",tel:"tel",text:"text",url:"url"},Ns=["date","datetime-local","email","month","number","password","search","tel","text","time","url","week"],$s=`${b.prefix}-text-input`;var Ps=v`
  ${L("block")}

  :host {
    font-family: ${C};
    font-size: ${ae};
    font-weight: ${pe};
    line-height: ${ie};
    max-width: 400px;
  }
  .label {
    display: flex;
    color: ${me};
    padding-bottom: ${cr};
    flex-shrink: 0;
    padding-inline-end: ${Ye};
  }

  .label[hidden],
  :host(:empty) .label {
    display: none;
  }

  .root {
    align-items: center;
    background-color: ${oe};
    border: ${E} solid ${xt};
    border-bottom-color: ${Ne};
    border-radius: ${V};
    box-sizing: border-box;
    height: 32px;
    display: inline-flex;
    flex-direction: row;
    gap: ${xe};
    padding: 0 ${Fe};
    position: relative;
    width: 100%;
  }

  :has(.control:user-invalid) {
    border-color: ${Ja};
  }

  .root::after {
    box-sizing: border-box;
    content: '';
    position: absolute;
    left: -1px;
    bottom: 0px;
    right: -1px;
    height: max(2px, ${V});
    border-radius: 0 0 ${V} ${V};
    border-bottom: 2px solid ${ue};
    clip-path: inset(calc(100% - 2px) 1px 0px);
    transform: scaleX(0);
    transition-property: transform;
    transition-duration: ${lo};
    transition-delay: ${co};
  }
  .control {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    color: ${me};
    border-radius: ${V};
    background: ${K};
    font-family: ${C};
    font-weight: ${pe};
    font-size: ${ae};
    border: none;
    vertical-align: center;
  }
  .control:focus-visible {
    outline: 0;
    border: 0;
  }
  .control::placeholder {
    color: ${Kr};
  }
  :host ::slotted([slot='start']),
  :host ::slotted([slot='end']) {
    display: flex;
    align-items: center;
    justify-content: center;
    color: ${at};
    font-size: ${oo};
  }
  :host ::slotted([slot='start']) {
    padding-right: ${xe};
  }
  :host ::slotted([slot='end']) {
    padding-left: ${xe};
    gap: ${Ye};
  }
  :host(:hover) .root {
    border-color: ${qe};
    border-bottom-color: ${Xe};
  }
  :host(:active) .root {
    border-color: ${It};
  }
  :host(:focus-within) .root {
    outline: transparent solid 2px;
    border-bottom: 0;
  }
  :host(:focus-within) .root::after {
    transform: scaleX(1);
    transition-property: transform;
    transition-duration: ${Lt};
    transition-delay: ${uo};
  }
  :host(:focus-within:active) .root:after {
    border-bottom-color: ${to};
  }
  :host([appearance='outline']:focus-within) .root {
    border: ${E} solid ${xt};
  }
  :host(:focus-within) .control {
    color: ${me};
  }
  :host(${y}) .root {
    background: ${K};
    border: ${E} solid ${Y};
  }
  :host(${y}) .control::placeholder,
  :host(${y}) ::slotted([slot='start']),
  :host(${y}) ::slotted([slot='end']) {
    color: ${R};
  }
  ::selection {
    color: ${it};
    background-color: ${Ga};
  }
  :host([control-size='small']) .control {
    font-size: ${st};
    font-weight: ${pe};
    line-height: ${Oe};
  }
  :host([control-size='small']) .root {
    height: 24px;
    gap: ${xe};
    padding: 0 ${ye};
  }
  :host([control-size='small']) ::slotted([slot='start']),
  :host([control-size='small']) ::slotted([slot='end']) {
    font-size: ${$e};
  }
  :host([control-size='large']) .control {
    font-size: ${$e};
    font-weight: ${pe};
    line-height: ${ve};
  }
  :host([control-size='large']) .root {
    height: 40px;
    gap: ${Dt};
    padding: 0 ${De};
  }
  :host([control-size='large']) ::slotted([slot='start']),
  :host([control-size='large']) ::slotted([slot='end']) {
    font-size: ${no};
  }
  :host([appearance='underline']) .root {
    background: ${K};
    border: 0;
    border-radius: 0;
    border-bottom: ${E} solid ${Ne};
  }
  :host([appearance='underline']:hover) .root {
    border-bottom-color: ${Xe};
  }
  :host([appearance='underline']:active) .root {
    border-bottom-color: ${Ue};
  }
  :host([appearance='underline']:focus-within) .root {
    border: 0;
    border-bottom-color: ${Ue};
  }
  :host([appearance='underline']${y}) .root {
    border-bottom-color: ${Y};
  }
  :host([appearance='filled-lighter']) .root,
  :host([appearance='filled-darker']) .root {
    border: ${E} solid ${Q};
    box-shadow: ${io};
  }
  :host([appearance='filled-lighter']) .root {
    background: ${oe};
  }
  :host([appearance='filled-darker']) .root {
    background: ${sr};
  }
  :host([appearance='filled-lighter']:hover) .root,
  :host([appearance='filled-darker']:hover) .root {
    border-color: ${Ht};
  }
  :host([appearance='filled-lighter']:active) .root,
  :host([appearance='filled-darker']:active) .root {
    border-color: ${Ht};
    background: ${sr};
  }
`;function Xc(t={}){return w`
    <template @keydown="${(e,r)=>e.keydownHandler(r.event)}">
      <label part="label" for="control" class="label" ${X("controlLabel")}>
        <slot ${Ie("defaultSlottedNodes")}></slot>
      </label>
      <div class="root" part="root">
        ${dt(t)}
        <input
          class="control"
          part="control"
          id="control"
          @change="${(e,r)=>e.changeHandler(r.event)}"
          @input="${(e,r)=>e.inputHandler(r.event)}"
          autocomplete="${e=>e.autocomplete}"
          ?disabled="${e=>e.disabled}"
          list="${e=>e.list}"
          maxlength="${e=>e.maxlength}"
          minlength="${e=>e.minlength}"
          ?multiple="${e=>e.multiple}"
          name="${e=>e.name}"
          pattern="${e=>e.pattern}"
          placeholder="${e=>e.placeholder}"
          ?readonly="${e=>e.readOnly}"
          ?required="${e=>e.required}"
          size="${e=>e.size}"
          spellcheck="${e=>e.spellcheck}"
          type="${e=>e.type}"
          value="${e=>e.value}"
          ${X("control")}
        />
        ${Rt(t)}
      </div>
    </template>
  `}var Fs=Xc();var As={name:$s,registry:b.registry,shadowOptions:{delegatesFocus:!0},styles:Ps,template:Fs};var O=class extends _{constructor(){super(...arguments),this.type=ws.text,this.dirtyValue=!1,this.committedValue="",this.isUserInput=!1,this.elementInternals=this.attachInternals()}currentValueChanged(e,r){this.value=r}defaultSlottedNodesChanged(e,r){D.enqueue(()=>{this.controlLabel&&(this.controlLabel.hidden=!r?.some(o=>o.nodeType===Node.ELEMENT_NODE||o.nodeType===Node.TEXT_NODE&&!!o.textContent?.trim()))})}initialValueChanged(){this.dirtyValue||(this.value=this.initialValue)}readOnlyChanged(){this.$fastController.isConnected&&(this.elementInternals.ariaReadOnly=`${!!this.readOnly}`)}requiredChanged(e,r){this.$fastController.isConnected&&(this.elementInternals.ariaRequired=`${!!r}`)}controlChanged(e,r){D.enqueue(()=>{this.$fastController.isConnected&&this.setValidity()})}static{this.formAssociated=!0}get validity(){return this.elementInternals.validity}get validationMessage(){return this.elementInternals.validationMessage||this.control.validationMessage}get value(){return x.track(this,"value"),this.currentValue}set value(e){this.currentValue=e,this.isUserInput||(this.committedValue=e??""),this.elementInternals&&this.control&&(this.control.value=e??"",this.setFormValue(e),this.setValidity(),x.notify(this,"value"))}get willValidate(){return this.elementInternals.willValidate}get form(){return this.elementInternals.form}changeHandler(e){return this.control.value!==this.committedValue&&this.emitChange(e),!0}emitChange(e){this.committedValue=this.control.value,this.setValidity(),this.$emit("change",e,{bubbles:!0,composed:!0})}checkValidity(){return this.elementInternals.checkValidity()}clickHandler(e){return e.target===this&&this.control?.click(),!0}connectedCallback(){super.connectedCallback(),this.setFormValue(this.value),this.setValidity(),Ee(this)}formResetCallback(){this.value=this.initialValue,this.dirtyValue=!1}implicitSubmit(){if(!this.elementInternals.form)return;if(this.elementInternals.form.elements.length===1){this.elementInternals.form.requestSubmit();return}let e=[...this.elementInternals.form.elements],r=e.find(n=>n.getAttribute("type")==="submit");if(r){r.click();return}e.filter(n=>Ns.includes(n.getAttribute("type")??"")).length>1||this.elementInternals.form.requestSubmit()}inputHandler(e){this.dirtyValue=!0,this.isUserInput=!0;try{this.value=this.control.value}finally{this.isUserInput=!1}return!0}keydownHandler(e){return e.key!=="Enter"||e.isComposing||e.keyCode===229||e.composedPath()[0]!==this.control||(this.control.value!==this.committedValue&&this.emitChange(),this.implicitSubmit()),!0}select(){this.control.select(),this.$emit("select")}setCustomValidity(e){this.elementInternals.setValidity({customError:!0},e),this.reportValidity()}reportValidity(){return this.elementInternals.reportValidity()}setFormValue(e,r){this.elementInternals?.setFormValue(e,e??r)}setValidity(e,r,o){if(this.elementInternals&&this.control){if(this.disabled){this.elementInternals.setValidity({});return}this.elementInternals.setValidity(e??this.control.validity,r??this.validationMessage,o??this.control)}}};l([d],O.prototype,"autocomplete",void 0);l([d({attribute:"current-value"})],O.prototype,"currentValue",void 0);l([S],O.prototype,"defaultSlottedNodes",void 0);l([d],O.prototype,"dirname",void 0);l([d({mode:"boolean"})],O.prototype,"disabled",void 0);l([d({attribute:"form"})],O.prototype,"formAttribute",void 0);l([d({attribute:"value",mode:"fromView"})],O.prototype,"initialValue",void 0);l([d],O.prototype,"list",void 0);l([d({converter:je})],O.prototype,"maxlength",void 0);l([d({converter:je})],O.prototype,"minlength",void 0);l([d({mode:"boolean"})],O.prototype,"multiple",void 0);l([d],O.prototype,"name",void 0);l([d],O.prototype,"pattern",void 0);l([d],O.prototype,"placeholder",void 0);l([d({attribute:"readonly",mode:"boolean"})],O.prototype,"readOnly",void 0);l([d({mode:"boolean"})],O.prototype,"required",void 0);l([d({converter:je})],O.prototype,"size",void 0);l([d({converter:{fromView:t=>typeof t=="string"?["true",""].includes(t.trim().toLowerCase()):t,toView:t=>t==null?null:t.toString()}})],O.prototype,"spellcheck",void 0);l([d],O.prototype,"type",void 0);l([S],O.prototype,"control",void 0);l([S],O.prototype,"controlLabel",void 0);var hr=class extends O{};zt(hr,ct);hr.define(As);var Uc="adoptedStyleSheets"in document,qc="CSSScopeRule"in window,Ts=new WeakMap,Cs=new Map,gr=new WeakMap,yn=new WeakMap,fr=new CSSStyleSheet;function Hs(t,e=document){if(!(!e||!Zc(e))){if(!Uc||e instanceof HTMLElement&&!e.shadowRoot&&!qc){let r=e===document?document.documentElement:e;nd(t,r);return}[document,document.documentElement,document.body].includes(e)?ed(t):td(t,e)}}var Kc=/^[a-zA-Z_-][a-zA-Z0-9_-]*$/;function Yc(t){return Kc.test(t)?t:""}var Qc=/(;|{|}|\/\*|\*\/|@import|url\s*\(|expression\s*\(|javascript:)/i;function Jc(t){return Qc.test(t)?"":t}function kn(t){let e=Ts.get(t);return e===void 0&&(e=Object.keys(t).reduce((r,o)=>{let n=Yc(o),a=Jc(t[o].toString());return n&&a?`${r}--${n}:${a};`:r},""),Ts.set(t,e)),e}function Zc(t){return[document,document.documentElement].includes(t)||t instanceof HTMLElement&&!!t.closest("body")}function ed(t){if(t===null){document.adoptedStyleSheets.includes(fr)&&fr.replaceSync("");return}fr.replaceSync(`
    html {
      ${kn(t)}
    }
  `),document.adoptedStyleSheets.includes(fr)||document.adoptedStyleSheets.push(fr)}function td(t,e){if(t===null){e.shadowRoot&&gr.has(e)?gr.get(e).replaceSync(""):(delete e.dataset.fluentTheme,Is(e));return}e.shadowRoot?rd(e).replaceSync(`
      :host {
        ${kn(t)}
      }
    `):(e.dataset.fluentTheme=od(kn(t)),Is(e))}function rd(t){if(!gr.has(t)){let e=new CSSStyleSheet;gr.set(t,e),t.shadowRoot?.adoptedStyleSheets.push(e)}return gr.get(t)}function od(t){let e=Cs.get(t);if(e===void 0){e=ge("fluent-theme-");let r=new CSSStyleSheet;Cs.set(t,e),r.replaceSync(`
      @scope ([data-fluent-theme="${e}"]) {
        :scope {
          ${t}
        }
      }
    `),document.adoptedStyleSheets.push(r)}return e}function nd(t,e){let r;if(t===null){if(!yn.has(e))return;r=yn.get(e)}else yn.set(e,t),r=t;for(let[o,n]of Object.entries(r))t===null?e.style.removeProperty(`--${o}`):e.style.setProperty(`--${o}`,n.toString())}var{userAgent:ad}=navigator,id=/\bAppleWebKit\/[\d+\.]+\b/.test(ad);function Is(t){if(!id)return;let e="visibility",r="hidden",o=t.style.getPropertyValue(e);t.style.setProperty(e,r),D.process(),t.style.setProperty(e,o)}var s={2:"#050505",4:"#0a0a0a",6:"#0f0f0f",8:"#141414",10:"#1a1a1a",12:"#1f1f1f",14:"#242424",16:"#292929",18:"#2e2e2e",20:"#333333",22:"#383838",24:"#3d3d3d",26:"#424242",28:"#474747",30:"#4d4d4d",32:"#525252",34:"#575757",36:"#5c5c5c",38:"#616161",40:"#666666",42:"#6b6b6b",44:"#707070",46:"#757575",48:"#7a7a7a",50:"#808080",52:"#858585",54:"#8a8a8a",56:"#8f8f8f",58:"#949494",60:"#999999",62:"#9e9e9e",64:"#a3a3a3",66:"#a8a8a8",68:"#adadad",70:"#b3b3b3",72:"#b8b8b8",74:"#bdbdbd",76:"#c2c2c2",78:"#c7c7c7",80:"#cccccc",82:"#d1d1d1",84:"#d6d6d6",86:"#dbdbdb",88:"#e0e0e0",90:"#e6e6e6",92:"#ebebeb",94:"#f0f0f0",96:"#f5f5f5",98:"#fafafa",99:"#fcfcfc"},U={5:"rgba(255, 255, 255, 0.05)",10:"rgba(255, 255, 255, 0.1)",20:"rgba(255, 255, 255, 0.2)",30:"rgba(255, 255, 255, 0.3)",40:"rgba(255, 255, 255, 0.4)",50:"rgba(255, 255, 255, 0.5)",60:"rgba(255, 255, 255, 0.6)",70:"rgba(255, 255, 255, 0.7)",80:"rgba(255, 255, 255, 0.8)",90:"rgba(255, 255, 255, 0.9)"},he={5:"rgba(0, 0, 0, 0.05)",10:"rgba(0, 0, 0, 0.1)",20:"rgba(0, 0, 0, 0.2)",30:"rgba(0, 0, 0, 0.3)",40:"rgba(0, 0, 0, 0.4)",50:"rgba(0, 0, 0, 0.5)",60:"rgba(0, 0, 0, 0.6)",70:"rgba(0, 0, 0, 0.7)",80:"rgba(0, 0, 0, 0.8)",90:"rgba(0, 0, 0, 0.9)"},Os={5:"rgba(26, 26, 26, 0.05)",10:"rgba(26, 26, 26, 0.1)",20:"rgba(26, 26, 26, 0.2)",30:"rgba(26, 26, 26, 0.3)",40:"rgba(26, 26, 26, 0.4)",50:"rgba(26, 26, 26, 0.5)",60:"rgba(26, 26, 26, 0.6)",70:"rgba(26, 26, 26, 0.7)",80:"rgba(26, 26, 26, 0.8)",90:"rgba(26, 26, 26, 0.9)"},Ds={5:"rgba(31, 31, 31, 0.05)",10:"rgba(31, 31, 31, 0.1)",20:"rgba(31, 31, 31, 0.2)",30:"rgba(31, 31, 31, 0.3)",40:"rgba(31, 31, 31, 0.4)",50:"rgba(31, 31, 31, 0.5)",60:"rgba(31, 31, 31, 0.6)",70:"rgba(31, 31, 31, 0.7)",80:"rgba(31, 31, 31, 0.8)",90:"rgba(31, 31, 31, 0.9)"},Sn={5:"rgba(36, 36, 36, 0.05)",10:"rgba(36, 36, 36, 0.1)",20:"rgba(36, 36, 36, 0.2)",30:"rgba(36, 36, 36, 0.3)",40:"rgba(36, 36, 36, 0.4)",50:"rgba(36, 36, 36, 0.5)",60:"rgba(36, 36, 36, 0.6)",70:"rgba(36, 36, 36, 0.7)",80:"rgba(36, 36, 36, 0.8)",90:"rgba(36, 36, 36, 0.9)"},m="#ffffff",Wt="#000000";var Es={shade50:"#130204",shade40:"#230308",shade30:"#420610",shade20:"#590815",shade10:"#690a19",primary:"#750b1c",tint10:"#861b2c",tint20:"#962f3f",tint30:"#ac4f5e",tint40:"#d69ca5",tint50:"#e9c7cd",tint60:"#f9f0f2"};var Bn={shade50:"#200205",shade40:"#3b0509",shade30:"#6e0811",shade20:"#960b18",shade10:"#b10e1c",primary:"#c50f1f",tint10:"#cc2635",tint20:"#d33f4c",tint30:"#dc626d",tint40:"#eeacb2",tint50:"#f6d1d5",tint60:"#fdf3f4"},Ls={shade50:"#210809",shade40:"#3f1011",shade30:"#751d1f",shade20:"#9f282b",shade10:"#bc2f32",primary:"#d13438",tint10:"#d7494c",tint20:"#dc5e62",tint30:"#e37d80",tint40:"#f1bbbc",tint50:"#f8dadb",tint60:"#fdf6f6"},Rs={shade50:"#230900",shade40:"#411200",shade30:"#7a2101",shade20:"#a62d01",shade10:"#c43501",primary:"#da3b01",tint10:"#de501c",tint20:"#e36537",tint30:"#e9835e",tint40:"#f4bfab",tint50:"#f9dcd1",tint60:"#fdf6f3"};var zs={shade50:"#200d03",shade40:"#3d1805",shade30:"#712d09",shade20:"#9a3d0c",shade10:"#b6480e",primary:"#ca5010",tint10:"#d06228",tint20:"#d77440",tint30:"#df8e64",tint40:"#efc4ad",tint50:"#f7dfd2",tint60:"#fdf7f4"},Ms={shade50:"#271002",shade40:"#4a1e04",shade30:"#8a3707",shade20:"#bc4b09",shade10:"#de590b",primary:"#f7630c",tint10:"#f87528",tint20:"#f98845",tint30:"#faa06b",tint40:"#fdcfb4",tint50:"#fee5d7",tint60:"#fff9f5"},_s={shade50:"#291600",shade40:"#4d2a00",shade30:"#8f4e00",shade20:"#c26a00",shade10:"#e67e00",primary:"#ff8c00",tint10:"#ff9a1f",tint20:"#ffa83d",tint30:"#ffba66",tint40:"#ffddb3",tint50:"#ffedd6",tint60:"#fffaf5"},Vs={shade50:"#251a00",shade40:"#463100",shade30:"#835b00",shade20:"#b27c00",shade10:"#d39300",primary:"#eaa300",tint10:"#edad1c",tint20:"#efb839",tint30:"#f2c661",tint40:"#f9e2ae",tint50:"#fcefd3",tint60:"#fefbf4"},js={shade50:"#282400",shade40:"#4c4400",shade30:"#817400",shade20:"#c0ad00",shade10:"#e4cc00",primary:"#fde300",tint10:"#fde61e",tint20:"#fdea3d",tint30:"#feee66",tint40:"#fef7b2",tint50:"#fffad6",tint60:"#fffef5"},Ws={shade50:"#1f1900",shade40:"#3a2f00",shade30:"#6c5700",shade20:"#937700",shade10:"#ae8c00",primary:"#c19c00",tint10:"#c8a718",tint20:"#d0b232",tint30:"#dac157",tint40:"#ecdfa5",tint50:"#f5eece",tint60:"#fdfbf2"},Gs={shade50:"#181202",shade40:"#2e2103",shade30:"#553e06",shade20:"#745408",shade10:"#89640a",primary:"#986f0b",tint10:"#a47d1e",tint20:"#b18c34",tint30:"#c1a256",tint40:"#e0cea2",tint50:"#efe4cb",tint60:"#fbf8f2"},Xs={shade50:"#170e07",shade40:"#2b1a0e",shade30:"#50301a",shade20:"#6c4123",shade10:"#804d29",primary:"#8e562e",tint10:"#9c663f",tint20:"#a97652",tint30:"#bb8f6f",tint40:"#ddc3b0",tint50:"#edded3",tint60:"#faf7f4"};var Us={shade50:"#0c1501",shade40:"#162702",shade30:"#294903",shade20:"#376304",shade10:"#427505",primary:"#498205",tint10:"#599116",tint20:"#6ba02b",tint30:"#85b44c",tint40:"#bdd99b",tint50:"#dbebc7",tint60:"#f6faf0"},qs={shade50:"#002111",shade40:"#003d20",shade30:"#00723b",shade20:"#009b51",shade10:"#00b85f",primary:"#00cc6a",tint10:"#19d279",tint20:"#34d889",tint30:"#5ae0a0",tint40:"#a8f0cd",tint50:"#cff7e4",tint60:"#f3fdf8"},Ks={shade50:"#031a02",shade40:"#063004",shade30:"#0b5a08",shade20:"#0e7a0b",shade10:"#11910d",primary:"#13a10e",tint10:"#27ac22",tint20:"#3db838",tint30:"#5ec75a",tint40:"#a7e3a5",tint50:"#cef0cd",tint60:"#f2fbf2"},wn={shade50:"#031403",shade40:"#052505",shade30:"#094509",shade20:"#0c5e0c",shade10:"#0e700e",primary:"#107c10",tint10:"#218c21",tint20:"#359b35",tint30:"#54b054",tint40:"#9fd89f",tint50:"#c9eac9",tint60:"#f1faf1"},Ys={shade50:"#021102",shade40:"#032003",shade30:"#063b06",shade20:"#085108",shade10:"#0a5f0a",primary:"#0b6a0b",tint10:"#1a7c1a",tint20:"#2d8e2d",tint30:"#4da64d",tint40:"#9ad29a",tint50:"#c6e7c6",tint60:"#f0f9f0"},Qs={shade50:"#001d1f",shade40:"#00373a",shade30:"#00666d",shade20:"#008b94",shade10:"#00a5af",primary:"#00b7c3",tint10:"#18bfca",tint20:"#32c8d1",tint30:"#58d3db",tint40:"#a6e9ed",tint50:"#cef3f5",tint60:"#f2fcfd"},Js={shade50:"#001516",shade40:"#012728",shade30:"#02494c",shade20:"#026467",shade10:"#037679",primary:"#038387",tint10:"#159195",tint20:"#2aa0a4",tint30:"#4cb4b7",tint40:"#9bd9db",tint50:"#c7ebec",tint60:"#f0fafa"};var Zs={shade50:"#000f12",shade40:"#001b22",shade30:"#00333f",shade20:"#004555",shade10:"#005265",primary:"#005b70",tint10:"#0f6c81",tint20:"#237d92",tint30:"#4496a9",tint40:"#94c8d4",tint50:"#c3e1e8",tint60:"#eff7f9"};var el={shade50:"#001322",shade40:"#002440",shade30:"#004377",shade20:"#005ba1",shade10:"#006cbf",primary:"#0078d4",tint10:"#1a86d9",tint20:"#3595de",tint30:"#5caae5",tint40:"#a9d3f2",tint50:"#d0e7f8",tint60:"#f3f9fd"},tl={shade50:"#000c16",shade40:"#00172a",shade30:"#002c4e",shade20:"#003b6a",shade10:"#00467e",primary:"#004e8c",tint10:"#125e9a",tint20:"#286fa8",tint30:"#4a89ba",tint40:"#9abfdc",tint50:"#c7dced",tint60:"#f0f6fa"};var rl={shade50:"#0d1126",shade40:"#182047",shade30:"#2c3c85",shade20:"#3c51b4",shade10:"#4760d5",primary:"#4f6bed",tint10:"#637cef",tint20:"#778df1",tint30:"#93a4f4",tint40:"#c8d1fa",tint50:"#e1e6fc",tint60:"#f7f9fe"},ol={shade50:"#00061d",shade40:"#000c36",shade30:"#001665",shade20:"#001e89",shade10:"#0023a2",primary:"#0027b4",tint10:"#173bbd",tint20:"#3050c6",tint30:"#546fd2",tint40:"#a3b2e8",tint50:"#ccd5f3",tint60:"#f2f4fc"},nl={shade50:"#120f25",shade40:"#221d46",shade30:"#3f3682",shade20:"#5649b0",shade10:"#6656d1",primary:"#7160e8",tint10:"#8172eb",tint20:"#9184ee",tint30:"#a79cf1",tint40:"#d2ccf8",tint50:"#e7e4fb",tint60:"#f9f8fe"},al={shade50:"#0f0717",shade40:"#1c0e2b",shade30:"#341a51",shade20:"#46236e",shade10:"#532982",primary:"#5c2e91",tint10:"#6b3f9e",tint20:"#7c52ab",tint30:"#9470bd",tint40:"#c6b1de",tint50:"#e0d3ed",tint60:"#f7f4fb"};var il={shade50:"#160418",shade40:"#29072e",shade30:"#4c0d55",shade20:"#671174",shade10:"#7a1589",primary:"#881798",tint10:"#952aa4",tint20:"#a33fb1",tint30:"#b55fc1",tint40:"#d9a7e0",tint50:"#eaceef",tint60:"#faf2fb"},sl={shade50:"#1f091d",shade40:"#3a1136",shade30:"#6d2064",shade20:"#932b88",shade10:"#af33a1",primary:"#c239b3",tint10:"#c94cbc",tint20:"#d161c4",tint30:"#da7ed0",tint40:"#edbbe7",tint50:"#f5daf2",tint60:"#fdf5fc"},ll={shade50:"#1c0b1f",shade40:"#35153a",shade30:"#63276d",shade20:"#863593",shade10:"#9f3faf",primary:"#b146c2",tint10:"#ba58c9",tint20:"#c36bd1",tint30:"#cf87da",tint40:"#e6bfed",tint50:"#f2dcf5",tint60:"#fcf6fd"},cl={shade50:"#24091b",shade40:"#441232",shade30:"#80215d",shade20:"#ad2d7e",shade10:"#cd3595",primary:"#e43ba6",tint10:"#e750b0",tint20:"#ea66ba",tint30:"#ef85c8",tint40:"#f7c0e3",tint50:"#fbddf0",tint60:"#fef6fb"};var dl={shade50:"#1f0013",shade40:"#390024",shade30:"#6b0043",shade20:"#91005a",shade10:"#ac006b",primary:"#bf0077",tint10:"#c71885",tint20:"#ce3293",tint30:"#d957a8",tint40:"#eca5d1",tint50:"#f5cee6",tint60:"#fcf2f9"},ul={shade50:"#13000c",shade40:"#240017",shade30:"#43002b",shade20:"#5a003b",shade10:"#6b0045",primary:"#77004d",tint10:"#87105d",tint20:"#98246f",tint30:"#ad4589",tint40:"#d696c0",tint50:"#e9c4dc",tint60:"#faf0f6"},pl={shade50:"#141313",shade40:"#252323",shade30:"#444241",shade20:"#5d5958",shade10:"#6e6968",primary:"#7a7574",tint10:"#8a8584",tint20:"#9a9594",tint30:"#afabaa",tint40:"#d7d4d4",tint50:"#eae8e8",tint60:"#faf9f9"},hl={shade50:"#0f0e0e",shade40:"#1c1b1a",shade30:"#343231",shade20:"#474443",shade10:"#54514f",primary:"#5d5a58",tint10:"#706d6b",tint20:"#84817e",tint30:"#9e9b99",tint40:"#cecccb",tint50:"#e5e4e3",tint60:"#f8f8f8"};var fl={shade50:"#111314",shade40:"#1f2426",shade30:"#3b4447",shade20:"#505c60",shade10:"#5f6d71",primary:"#69797e",tint10:"#79898d",tint20:"#89989d",tint30:"#a0adb2",tint40:"#cdd6d8",tint50:"#e4e9ea",tint60:"#f8f9fa"},gl={shade50:"#090a0b",shade40:"#111315",shade30:"#202427",shade20:"#2b3135",shade10:"#333a3f",primary:"#394146",tint10:"#4d565c",tint20:"#626c72",tint30:"#808a90",tint40:"#bcc3c7",tint50:"#dbdfe1",tint60:"#f6f7f8"};var N={red:Ls,green:wn,darkOrange:Rs,yellow:js,berry:sl,lightGreen:Ks,marigold:Vs},Le={darkRed:Es,cranberry:Bn,pumpkin:zs,peach:_s,gold:Ws,brass:Gs,brown:Xs,forest:Us,seafoam:qs,darkGreen:Ys,lightTeal:Qs,teal:Js,steel:Zs,blue:el,royalBlue:tl,cornflower:rl,navy:ol,lavender:nl,purple:al,grape:il,lilac:ll,pink:cl,magenta:dl,plum:ul,beige:pl,mink:hl,platinum:fl,anchor:gl},B={cranberry:Bn,green:wn,orange:Ms};var No=["red","green","darkOrange","yellow","berry","lightGreen","marigold"],$o=["darkRed","cranberry","pumpkin","peach","gold","brass","brown","forest","seafoam","darkGreen","lightTeal","teal","steel","blue","royalBlue","cornflower","navy","lavender","purple","grape","lilac","pink","magenta","plum","beige","mink","platinum","anchor"];var ee={success:"green",warning:"orange",danger:"cranberry"};var mr=No.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background1`]:N[e].tint60,[`colorPalette${r}Background2`]:N[e].tint40,[`colorPalette${r}Background3`]:N[e].primary,[`colorPalette${r}Foreground1`]:N[e].shade10,[`colorPalette${r}Foreground2`]:N[e].shade30,[`colorPalette${r}Foreground3`]:N[e].primary,[`colorPalette${r}BorderActive`]:N[e].primary,[`colorPalette${r}Border1`]:N[e].tint40,[`colorPalette${r}Border2`]:N[e].primary};return Object.assign(t,o)},{});mr.colorPaletteYellowForeground1=N.yellow.shade30;mr.colorPaletteRedForegroundInverted=N.red.tint20;mr.colorPaletteGreenForegroundInverted=N.green.tint20;mr.colorPaletteYellowForegroundInverted=N.yellow.tint40;var sd=$o.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background2`]:Le[e].tint40,[`colorPalette${r}Foreground2`]:Le[e].shade30,[`colorPalette${r}BorderActive`]:Le[e].primary};return Object.assign(t,o)},{}),ml={...mr,...sd},Bt=Object.entries(ee).reduce((t,[e,r])=>{let o=e.slice(0,1).toUpperCase()+e.slice(1),n={[`colorStatus${o}Background1`]:B[r].tint60,[`colorStatus${o}Background2`]:B[r].tint40,[`colorStatus${o}Background3`]:B[r].primary,[`colorStatus${o}Foreground1`]:B[r].shade10,[`colorStatus${o}Foreground2`]:B[r].shade30,[`colorStatus${o}Foreground3`]:B[r].primary,[`colorStatus${o}ForegroundInverted`]:B[r].tint30,[`colorStatus${o}BorderActive`]:B[r].primary,[`colorStatus${o}Border1`]:B[r].tint40,[`colorStatus${o}Border2`]:B[r].primary};return Object.assign(t,n)},{});Bt.colorStatusDangerBackground3Hover=B[ee.danger].shade10;Bt.colorStatusDangerBackground3Pressed=B[ee.danger].shade20;Bt.colorStatusWarningForeground1=B[ee.warning].shade20;Bt.colorStatusWarningForeground3=B[ee.warning].shade20;Bt.colorStatusWarningBorder2=B[ee.warning].shade20;var bl=t=>({colorNeutralForeground1:s[14],colorNeutralForeground1Hover:s[14],colorNeutralForeground1Pressed:s[14],colorNeutralForeground1Selected:s[14],colorNeutralForeground2:s[26],colorNeutralForeground2Hover:s[14],colorNeutralForeground2Pressed:s[14],colorNeutralForeground2Selected:s[14],colorNeutralForeground2BrandHover:t[80],colorNeutralForeground2BrandPressed:t[70],colorNeutralForeground2BrandSelected:t[80],colorNeutralForeground3:s[38],colorNeutralForeground3Hover:s[26],colorNeutralForeground3Pressed:s[26],colorNeutralForeground3Selected:s[26],colorNeutralForeground3BrandHover:t[80],colorNeutralForeground3BrandPressed:t[70],colorNeutralForeground3BrandSelected:t[80],colorNeutralForeground4:s[44],colorNeutralForeground5:s[38],colorNeutralForeground5Hover:s[14],colorNeutralForeground5Pressed:s[14],colorNeutralForeground5Selected:s[14],colorNeutralForegroundDisabled:s[74],colorNeutralForegroundInvertedDisabled:U[40],colorBrandForegroundLink:t[70],colorBrandForegroundLinkHover:t[60],colorBrandForegroundLinkPressed:t[40],colorBrandForegroundLinkSelected:t[70],colorNeutralForeground2Link:s[26],colorNeutralForeground2LinkHover:s[14],colorNeutralForeground2LinkPressed:s[14],colorNeutralForeground2LinkSelected:s[14],colorCompoundBrandForeground1:t[80],colorCompoundBrandForeground1Hover:t[70],colorCompoundBrandForeground1Pressed:t[60],colorBrandForeground1:t[80],colorBrandForeground2:t[70],colorBrandForeground2Hover:t[60],colorBrandForeground2Pressed:t[30],colorNeutralForeground1Static:s[14],colorNeutralForegroundStaticInverted:m,colorNeutralForegroundInverted:m,colorNeutralForegroundInvertedHover:m,colorNeutralForegroundInvertedPressed:m,colorNeutralForegroundInvertedSelected:m,colorNeutralForegroundInverted2:m,colorNeutralForegroundOnBrand:m,colorNeutralForegroundInvertedLink:m,colorNeutralForegroundInvertedLinkHover:m,colorNeutralForegroundInvertedLinkPressed:m,colorNeutralForegroundInvertedLinkSelected:m,colorBrandForegroundInverted:t[100],colorBrandForegroundInvertedHover:t[110],colorBrandForegroundInvertedPressed:t[100],colorBrandForegroundOnLight:t[80],colorBrandForegroundOnLightHover:t[70],colorBrandForegroundOnLightPressed:t[50],colorBrandForegroundOnLightSelected:t[60],colorNeutralBackground1:m,colorNeutralBackground1Hover:s[96],colorNeutralBackground1Pressed:s[88],colorNeutralBackground1Selected:s[92],colorNeutralBackground2:s[98],colorNeutralBackground2Hover:s[94],colorNeutralBackground2Pressed:s[86],colorNeutralBackground2Selected:s[90],colorNeutralBackground3:s[96],colorNeutralBackground3Hover:s[92],colorNeutralBackground3Pressed:s[84],colorNeutralBackground3Selected:s[88],colorNeutralBackground4:s[94],colorNeutralBackground4Hover:s[98],colorNeutralBackground4Pressed:s[96],colorNeutralBackground4Selected:m,colorNeutralBackground5:s[92],colorNeutralBackground5Hover:s[96],colorNeutralBackground5Pressed:s[94],colorNeutralBackground5Selected:s[98],colorNeutralBackground6:s[90],colorNeutralBackground7:"#00000000",colorNeutralBackground7Hover:s[92],colorNeutralBackground7Pressed:s[84],colorNeutralBackground7Selected:"#00000000",colorNeutralBackground8:s[99],colorNeutralBackgroundInverted:s[16],colorNeutralBackgroundInvertedHover:s[24],colorNeutralBackgroundInvertedPressed:s[12],colorNeutralBackgroundInvertedSelected:s[22],colorNeutralBackgroundStatic:s[20],colorNeutralBackgroundAlpha:U[50],colorNeutralBackgroundAlpha2:U[80],colorSubtleBackground:"transparent",colorSubtleBackgroundHover:s[96],colorSubtleBackgroundPressed:s[88],colorSubtleBackgroundSelected:s[92],colorSubtleBackgroundLightAlphaHover:U[70],colorSubtleBackgroundLightAlphaPressed:U[50],colorSubtleBackgroundLightAlphaSelected:"transparent",colorSubtleBackgroundInverted:"transparent",colorSubtleBackgroundInvertedHover:he[10],colorSubtleBackgroundInvertedPressed:he[30],colorSubtleBackgroundInvertedSelected:he[20],colorTransparentBackground:"transparent",colorTransparentBackgroundHover:"transparent",colorTransparentBackgroundPressed:"transparent",colorTransparentBackgroundSelected:"transparent",colorNeutralBackgroundDisabled:s[94],colorNeutralBackgroundDisabled2:m,colorNeutralBackgroundInvertedDisabled:U[10],colorNeutralStencil1:s[90],colorNeutralStencil2:s[98],colorNeutralStencil1Alpha:he[10],colorNeutralStencil2Alpha:he[5],colorBackgroundOverlay:he[40],colorScrollbarOverlay:he[50],colorBrandBackground:t[80],colorBrandBackgroundHover:t[70],colorBrandBackgroundPressed:t[40],colorBrandBackgroundSelected:t[60],colorCompoundBrandBackground:t[80],colorCompoundBrandBackgroundHover:t[70],colorCompoundBrandBackgroundPressed:t[60],colorBrandBackgroundStatic:t[80],colorBrandBackground2:t[160],colorBrandBackground2Hover:t[150],colorBrandBackground2Pressed:t[130],colorBrandBackground3Static:t[60],colorBrandBackground4Static:t[40],colorBrandBackgroundInverted:m,colorBrandBackgroundInvertedHover:t[160],colorBrandBackgroundInvertedPressed:t[140],colorBrandBackgroundInvertedSelected:t[150],colorNeutralCardBackground:s[98],colorNeutralCardBackgroundHover:m,colorNeutralCardBackgroundPressed:s[96],colorNeutralCardBackgroundSelected:s[92],colorNeutralCardBackgroundDisabled:s[94],colorNeutralStrokeAccessible:s[38],colorNeutralStrokeAccessibleHover:s[34],colorNeutralStrokeAccessiblePressed:s[30],colorNeutralStrokeAccessibleSelected:t[80],colorNeutralStroke1:s[82],colorNeutralStroke1Hover:s[78],colorNeutralStroke1Pressed:s[70],colorNeutralStroke1Selected:s[74],colorNeutralStroke2:s[88],colorNeutralStroke3:s[94],colorNeutralStroke4:s[92],colorNeutralStroke4Hover:s[88],colorNeutralStroke4Pressed:s[84],colorNeutralStroke4Selected:s[92],colorNeutralStrokeSubtle:s[88],colorNeutralStrokeOnBrand:m,colorNeutralStrokeOnBrand2:m,colorNeutralStrokeOnBrand2Hover:m,colorNeutralStrokeOnBrand2Pressed:m,colorNeutralStrokeOnBrand2Selected:m,colorBrandStroke1:t[80],colorBrandStroke2:t[140],colorBrandStroke2Hover:t[120],colorBrandStroke2Pressed:t[80],colorBrandStroke2Contrast:t[140],colorCompoundBrandStroke:t[80],colorCompoundBrandStrokeHover:t[70],colorCompoundBrandStrokePressed:t[60],colorNeutralStrokeDisabled:s[88],colorNeutralStrokeDisabled2:s[92],colorNeutralStrokeInvertedDisabled:U[40],colorTransparentStroke:"transparent",colorTransparentStrokeInteractive:"transparent",colorTransparentStrokeDisabled:"transparent",colorNeutralStrokeAlpha:he[5],colorNeutralStrokeAlpha2:U[20],colorStrokeFocus1:m,colorStrokeFocus2:Wt,colorNeutralShadowAmbient:"rgba(0,0,0,0.12)",colorNeutralShadowKey:"rgba(0,0,0,0.14)",colorNeutralShadowAmbientLighter:"rgba(0,0,0,0.06)",colorNeutralShadowKeyLighter:"rgba(0,0,0,0.07)",colorNeutralShadowAmbientDarker:"rgba(0,0,0,0.20)",colorNeutralShadowKeyDarker:"rgba(0,0,0,0.24)",colorBrandShadowAmbient:"rgba(0,0,0,0.30)",colorBrandShadowKey:"rgba(0,0,0,0.25)"});var br={borderRadiusNone:"0",borderRadiusSmall:"2px",borderRadiusMedium:"4px",borderRadiusLarge:"6px",borderRadiusXLarge:"8px",borderRadius2XLarge:"12px",borderRadius3XLarge:"16px",borderRadius4XLarge:"24px",borderRadius5XLarge:"32px",borderRadius6XLarge:"40px",borderRadiusCircular:"10000px"};var Po={curveAccelerateMax:"cubic-bezier(0.9,0.1,1,0.2)",curveAccelerateMid:"cubic-bezier(1,0,1,1)",curveAccelerateMin:"cubic-bezier(0.8,0,0.78,1)",curveDecelerateMax:"cubic-bezier(0.1,0.9,0.2,1)",curveDecelerateMid:"cubic-bezier(0,0,0,1)",curveDecelerateMin:"cubic-bezier(0.33,0,0.1,1)",curveEasyEaseMax:"cubic-bezier(0.8,0,0.2,1)",curveEasyEase:"cubic-bezier(0.33,0,0.67,1)",curveLinear:"cubic-bezier(0,0,1,1)"};var Fo={durationUltraFast:"50ms",durationFaster:"100ms",durationFast:"150ms",durationNormal:"200ms",durationGentle:"250ms",durationSlow:"300ms",durationSlower:"400ms",durationUltraSlow:"500ms"};var vr={fontSizeBase100:"10px",fontSizeBase200:"12px",fontSizeBase300:"14px",fontSizeBase400:"16px",fontSizeBase500:"20px",fontSizeBase600:"24px",fontSizeHero700:"28px",fontSizeHero800:"32px",fontSizeHero900:"40px",fontSizeHero1000:"68px"},xr={lineHeightBase100:"14px",lineHeightBase200:"16px",lineHeightBase300:"20px",lineHeightBase400:"22px",lineHeightBase500:"28px",lineHeightBase600:"32px",lineHeightHero700:"36px",lineHeightHero800:"40px",lineHeightHero900:"52px",lineHeightHero1000:"92px"},yr={fontWeightRegular:400,fontWeightMedium:500,fontWeightSemibold:600,fontWeightBold:700},kr={fontFamilyBase:"'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",fontFamilyMonospace:"Consolas, 'Courier New', Courier, monospace",fontFamilyNumeric:"Bahnschrift, 'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif"};var z={none:"0",xxs:"2px",xs:"4px",sNudge:"6px",s:"8px",mNudge:"10px",m:"12px",l:"16px",xl:"20px",xxl:"24px",xxxl:"32px"},Ao={spacingHorizontalNone:z.none,spacingHorizontalXXS:z.xxs,spacingHorizontalXS:z.xs,spacingHorizontalSNudge:z.sNudge,spacingHorizontalS:z.s,spacingHorizontalMNudge:z.mNudge,spacingHorizontalM:z.m,spacingHorizontalL:z.l,spacingHorizontalXL:z.xl,spacingHorizontalXXL:z.xxl,spacingHorizontalXXXL:z.xxxl},To={spacingVerticalNone:z.none,spacingVerticalXXS:z.xxs,spacingVerticalXS:z.xs,spacingVerticalSNudge:z.sNudge,spacingVerticalS:z.s,spacingVerticalMNudge:z.mNudge,spacingVerticalM:z.m,spacingVerticalL:z.l,spacingVerticalXL:z.xl,spacingVerticalXXL:z.xxl,spacingVerticalXXXL:z.xxxl};var Sr={strokeWidthThin:"1px",strokeWidthThick:"2px",strokeWidthThicker:"3px",strokeWidthThickest:"4px"};function Gt(t,e,r=""){return{[`shadow2${r}`]:`0 0 2px ${t}, 0 1px 2px ${e}`,[`shadow4${r}`]:`0 0 2px ${t}, 0 2px 4px ${e}`,[`shadow8${r}`]:`0 0 2px ${t}, 0 4px 8px ${e}`,[`shadow16${r}`]:`0 0 2px ${t}, 0 8px 16px ${e}`,[`shadow28${r}`]:`0 0 8px ${t}, 0 14px 28px ${e}`,[`shadow64${r}`]:`0 0 8px ${t}, 0 32px 64px ${e}`}}var vl=t=>{let e=bl(t);return{...br,...vr,...xr,...kr,...yr,...Sr,...Ao,...To,...Fo,...Po,...e,...ml,...Bt,...Gt(e.colorNeutralShadowAmbient,e.colorNeutralShadowKey),...Gt(e.colorBrandShadowAmbient,e.colorBrandShadowKey,"Brand")}};var Co={10:"#061724",20:"#082338",30:"#0a2e4a",40:"#0c3b5e",50:"#0e4775",60:"#0f548c",70:"#115ea3",80:"#0f6cbd",90:"#2886de",100:"#479ef5",110:"#62abf5",120:"#77b7f7",130:"#96c6fa",140:"#b4d6fa",150:"#cfe4fa",160:"#ebf3fc"};var Re=No.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background1`]:N[e].shade40,[`colorPalette${r}Background2`]:N[e].shade30,[`colorPalette${r}Background3`]:N[e].primary,[`colorPalette${r}Foreground1`]:N[e].tint30,[`colorPalette${r}Foreground2`]:N[e].tint40,[`colorPalette${r}Foreground3`]:N[e].tint20,[`colorPalette${r}BorderActive`]:N[e].tint30,[`colorPalette${r}Border1`]:N[e].primary,[`colorPalette${r}Border2`]:N[e].tint20};return Object.assign(t,o)},{});Re.colorPaletteRedForeground3=N.red.tint30;Re.colorPaletteRedBorder2=N.red.tint30;Re.colorPaletteGreenForeground3=N.green.tint40;Re.colorPaletteGreenBorder2=N.green.tint40;Re.colorPaletteDarkOrangeForeground3=N.darkOrange.tint30;Re.colorPaletteDarkOrangeBorder2=N.darkOrange.tint30;Re.colorPaletteRedForegroundInverted=N.red.primary;Re.colorPaletteGreenForegroundInverted=N.green.primary;Re.colorPaletteYellowForegroundInverted=N.yellow.shade30;var Nn=$o.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background2`]:Le[e].shade30,[`colorPalette${r}Foreground2`]:Le[e].tint40,[`colorPalette${r}BorderActive`]:Le[e].tint30};return Object.assign(t,o)},{});Nn.colorPaletteDarkRedBackground2=Le.darkRed.shade20;Nn.colorPalettePlumBackground2=Le.plum.shade20;var xl={...Re,...Nn},tt=Object.entries(ee).reduce((t,[e,r])=>{let o=e.slice(0,1).toUpperCase()+e.slice(1),n={[`colorStatus${o}Background1`]:B[r].shade40,[`colorStatus${o}Background2`]:B[r].shade30,[`colorStatus${o}Background3`]:B[r].primary,[`colorStatus${o}Foreground1`]:B[r].tint30,[`colorStatus${o}Foreground2`]:B[r].tint40,[`colorStatus${o}Foreground3`]:B[r].tint20,[`colorStatus${o}BorderActive`]:B[r].tint30,[`colorStatus${o}ForegroundInverted`]:B[r].shade10,[`colorStatus${o}Border1`]:B[r].primary,[`colorStatus${o}Border2`]:B[r].tint20};return Object.assign(t,n)},{});tt.colorStatusDangerBackground3Hover=B[ee.danger].shade10;tt.colorStatusDangerBackground3Pressed=B[ee.danger].shade20;tt.colorStatusDangerForeground3=B[ee.danger].tint40;tt.colorStatusDangerBorder2=B[ee.danger].tint30;tt.colorStatusSuccessForeground3=B[ee.success].tint40;tt.colorStatusSuccessBorder2=B[ee.success].tint40;tt.colorStatusWarningForegroundInverted=B[ee.warning].shade20;var Br=vl(Co);var yl=t=>({colorNeutralForeground1:m,colorNeutralForeground1Hover:m,colorNeutralForeground1Pressed:m,colorNeutralForeground1Selected:m,colorNeutralForeground2:s[84],colorNeutralForeground2Hover:m,colorNeutralForeground2Pressed:m,colorNeutralForeground2Selected:m,colorNeutralForeground2BrandHover:t[100],colorNeutralForeground2BrandPressed:t[90],colorNeutralForeground2BrandSelected:t[100],colorNeutralForeground3:s[68],colorNeutralForeground3Hover:s[84],colorNeutralForeground3Pressed:s[84],colorNeutralForeground3Selected:s[84],colorNeutralForeground3BrandHover:t[100],colorNeutralForeground3BrandPressed:t[90],colorNeutralForeground3BrandSelected:t[100],colorNeutralForeground4:s[60],colorNeutralForeground5:s[68],colorNeutralForeground5Hover:m,colorNeutralForeground5Pressed:m,colorNeutralForeground5Selected:m,colorNeutralForegroundDisabled:s[36],colorNeutralForegroundInvertedDisabled:U[40],colorBrandForegroundLink:t[100],colorBrandForegroundLinkHover:t[110],colorBrandForegroundLinkPressed:t[90],colorBrandForegroundLinkSelected:t[100],colorNeutralForeground2Link:s[84],colorNeutralForeground2LinkHover:m,colorNeutralForeground2LinkPressed:m,colorNeutralForeground2LinkSelected:m,colorCompoundBrandForeground1:t[100],colorCompoundBrandForeground1Hover:t[110],colorCompoundBrandForeground1Pressed:t[90],colorBrandForeground1:t[100],colorBrandForeground2:t[110],colorBrandForeground2Hover:t[130],colorBrandForeground2Pressed:t[160],colorNeutralForeground1Static:s[14],colorNeutralForegroundStaticInverted:m,colorNeutralForegroundInverted:s[14],colorNeutralForegroundInvertedHover:s[14],colorNeutralForegroundInvertedPressed:s[14],colorNeutralForegroundInvertedSelected:s[14],colorNeutralForegroundInverted2:s[14],colorNeutralForegroundOnBrand:m,colorNeutralForegroundInvertedLink:m,colorNeutralForegroundInvertedLinkHover:m,colorNeutralForegroundInvertedLinkPressed:m,colorNeutralForegroundInvertedLinkSelected:m,colorBrandForegroundInverted:t[80],colorBrandForegroundInvertedHover:t[70],colorBrandForegroundInvertedPressed:t[60],colorBrandForegroundOnLight:t[80],colorBrandForegroundOnLightHover:t[70],colorBrandForegroundOnLightPressed:t[50],colorBrandForegroundOnLightSelected:t[60],colorNeutralBackground1:s[16],colorNeutralBackground1Hover:s[24],colorNeutralBackground1Pressed:s[12],colorNeutralBackground1Selected:s[22],colorNeutralBackground2:s[12],colorNeutralBackground2Hover:s[20],colorNeutralBackground2Pressed:s[8],colorNeutralBackground2Selected:s[18],colorNeutralBackground3:s[8],colorNeutralBackground3Hover:s[16],colorNeutralBackground3Pressed:s[4],colorNeutralBackground3Selected:s[14],colorNeutralBackground4:s[4],colorNeutralBackground4Hover:s[12],colorNeutralBackground4Pressed:Wt,colorNeutralBackground4Selected:s[10],colorNeutralBackground5:Wt,colorNeutralBackground5Hover:s[8],colorNeutralBackground5Pressed:s[2],colorNeutralBackground5Selected:s[6],colorNeutralBackground6:s[20],colorNeutralBackground7:"#00000000",colorNeutralBackground7Hover:s[10],colorNeutralBackground7Pressed:s[4],colorNeutralBackground7Selected:"#00000000",colorNeutralBackground8:s[16],colorNeutralBackgroundInverted:m,colorNeutralBackgroundInvertedHover:s[96],colorNeutralBackgroundInvertedPressed:s[88],colorNeutralBackgroundInvertedSelected:s[92],colorNeutralBackgroundStatic:s[24],colorNeutralBackgroundAlpha:Os[50],colorNeutralBackgroundAlpha2:Ds[70],colorSubtleBackground:"transparent",colorSubtleBackgroundHover:s[22],colorSubtleBackgroundPressed:s[18],colorSubtleBackgroundSelected:s[20],colorSubtleBackgroundLightAlphaHover:Sn[80],colorSubtleBackgroundLightAlphaPressed:Sn[50],colorSubtleBackgroundLightAlphaSelected:"transparent",colorSubtleBackgroundInverted:"transparent",colorSubtleBackgroundInvertedHover:he[10],colorSubtleBackgroundInvertedPressed:he[30],colorSubtleBackgroundInvertedSelected:he[20],colorTransparentBackground:"transparent",colorTransparentBackgroundHover:"transparent",colorTransparentBackgroundPressed:"transparent",colorTransparentBackgroundSelected:"transparent",colorNeutralBackgroundDisabled:s[8],colorNeutralBackgroundDisabled2:s[16],colorNeutralBackgroundInvertedDisabled:U[10],colorNeutralStencil1:s[34],colorNeutralStencil2:s[20],colorNeutralStencil1Alpha:U[10],colorNeutralStencil2Alpha:U[5],colorBackgroundOverlay:he[50],colorScrollbarOverlay:U[60],colorBrandBackground:t[70],colorBrandBackgroundHover:t[80],colorBrandBackgroundPressed:t[40],colorBrandBackgroundSelected:t[60],colorCompoundBrandBackground:t[100],colorCompoundBrandBackgroundHover:t[110],colorCompoundBrandBackgroundPressed:t[90],colorBrandBackgroundStatic:t[80],colorBrandBackground2:t[20],colorBrandBackground2Hover:t[40],colorBrandBackground2Pressed:t[10],colorBrandBackground3Static:t[60],colorBrandBackground4Static:t[40],colorBrandBackgroundInverted:m,colorBrandBackgroundInvertedHover:t[160],colorBrandBackgroundInvertedPressed:t[140],colorBrandBackgroundInvertedSelected:t[150],colorNeutralCardBackground:s[20],colorNeutralCardBackgroundHover:s[24],colorNeutralCardBackgroundPressed:s[18],colorNeutralCardBackgroundSelected:s[22],colorNeutralCardBackgroundDisabled:s[8],colorNeutralStrokeAccessible:s[68],colorNeutralStrokeAccessibleHover:s[74],colorNeutralStrokeAccessiblePressed:s[70],colorNeutralStrokeAccessibleSelected:t[100],colorNeutralStroke1:s[40],colorNeutralStroke1Hover:s[46],colorNeutralStroke1Pressed:s[42],colorNeutralStroke1Selected:s[44],colorNeutralStroke2:s[32],colorNeutralStroke3:s[24],colorNeutralStroke4:s[24],colorNeutralStroke4Hover:s[18],colorNeutralStroke4Pressed:s[14],colorNeutralStroke4Selected:s[24],colorNeutralStrokeSubtle:s[4],colorNeutralStrokeOnBrand:s[16],colorNeutralStrokeOnBrand2:m,colorNeutralStrokeOnBrand2Hover:m,colorNeutralStrokeOnBrand2Pressed:m,colorNeutralStrokeOnBrand2Selected:m,colorBrandStroke1:t[100],colorBrandStroke2:t[50],colorBrandStroke2Hover:t[50],colorBrandStroke2Pressed:t[30],colorBrandStroke2Contrast:t[50],colorCompoundBrandStroke:t[100],colorCompoundBrandStrokeHover:t[110],colorCompoundBrandStrokePressed:t[90],colorNeutralStrokeDisabled:s[26],colorNeutralStrokeDisabled2:s[24],colorNeutralStrokeInvertedDisabled:U[40],colorTransparentStroke:"transparent",colorTransparentStrokeInteractive:"transparent",colorTransparentStrokeDisabled:"transparent",colorNeutralStrokeAlpha:U[10],colorNeutralStrokeAlpha2:U[20],colorStrokeFocus1:Wt,colorStrokeFocus2:m,colorNeutralShadowAmbient:"rgba(0,0,0,0.24)",colorNeutralShadowKey:"rgba(0,0,0,0.28)",colorNeutralShadowAmbientLighter:"rgba(0,0,0,0.12)",colorNeutralShadowKeyLighter:"rgba(0,0,0,0.14)",colorNeutralShadowAmbientDarker:"rgba(0,0,0,0.40)",colorNeutralShadowKeyDarker:"rgba(0,0,0,0.48)",colorBrandShadowAmbient:"rgba(0,0,0,0.30)",colorBrandShadowKey:"rgba(0,0,0,0.25)"});var kl=t=>{let e=yl(t);return{...br,...vr,...xr,...kr,...yr,...Sr,...Ao,...To,...Fo,...Po,...e,...xl,...tt,...Gt(e.colorNeutralShadowAmbient,e.colorNeutralShadowKey),...Gt(e.colorBrandShadowAmbient,e.colorBrandShadowKey,"Brand")}};var wr=kl(Co);var Io=matchMedia("(prefers-color-scheme: dark)");function Sl(){let t=Io.matches?"#4CC2FF":"#0067C0";Hs({...Io.matches?wr:Br,colorBrandBackground:t,colorCompoundBrandBackground:t,colorCompoundBrandForeground1:t,colorCompoundBrandStroke:t,...Io.matches?{colorNeutralForegroundOnBrand:"#000",colorNeutralForegroundInverted:"#000"}:{},fontFamilyBase:"'Segoe UI Variable', 'Segoe UI', sans-serif"})}Io.addEventListener("change",Sl);Sl();})();
