(()=>{var k=Object.freeze({prefix:"fluent",shadowRootMode:"open",registry:globalThis.customElements});var Ot={submit:"submit",reset:"reset",button:"button"};var cn=`${k.prefix}-button`;var Ge=class{constructor(e,r,o=!1){this.evaluate=e,this.policy=r,this.isVolatile=o}};var E;(function(t){t[t.needsArrayObservation=1101]="needsArrayObservation",t[t.onlySetDOMPolicyOnce=1201]="onlySetDOMPolicyOnce",t[t.bindingInnerHTMLRequiresTrustedTypes=1202]="bindingInnerHTMLRequiresTrustedTypes",t[t.twoWayBindingRequiresObservables=1203]="twoWayBindingRequiresObservables",t[t.hostBindingWithoutHost=1204]="hostBindingWithoutHost",t[t.unsupportedBindingBehavior=1205]="unsupportedBindingBehavior",t[t.directCallToHTMLTagNotAllowed=1206]="directCallToHTMLTagNotAllowed",t[t.onlySetTemplatePolicyOnce=1207]="onlySetTemplatePolicyOnce",t[t.cannotSetTemplatePolicyAfterCompilation=1208]="cannotSetTemplatePolicyAfterCompilation",t[t.blockedByDOMPolicy=1209]="blockedByDOMPolicy",t[t.invalidHydrationAttributeMarker=1210]="invalidHydrationAttributeMarker",t[t.duplicateRenderInstruction=1211]="duplicateRenderInstruction",t[t.missingElementDefinition=1401]="missingElementDefinition",t[t.noRegistrationForContext=1501]="noRegistrationForContext",t[t.noFactoryForResolver=1502]="noFactoryForResolver",t[t.invalidResolverStrategy=1503]="invalidResolverStrategy",t[t.cannotAutoregisterDependency=1504]="cannotAutoregisterDependency",t[t.cannotResolveKey=1505]="cannotResolveKey",t[t.cannotConstructNativeFunction=1506]="cannotConstructNativeFunction",t[t.cannotJITRegisterNonConstructor=1507]="cannotJITRegisterNonConstructor",t[t.cannotJITRegisterIntrinsic=1508]="cannotJITRegisterIntrinsic",t[t.cannotJITRegisterInterface=1509]="cannotJITRegisterInterface",t[t.invalidResolver=1510]="invalidResolver",t[t.invalidKey=1511]="invalidKey",t[t.noDefaultResolver=1512]="noDefaultResolver",t[t.cyclicDependency=1513]="cyclicDependency",t[t.connectUpdateRequiresController=1514]="connectUpdateRequiresController"})(E||(E={}));var ke=t=>typeof t=="function",Z=t=>typeof t=="string",dn=()=>{};var Gs=Object.create(null),_={warn(t,e){},error(t,e){return new Error(`Error ${t}`)},addMessages(t){Object.assign(Gs,t)}};var un=Object.freeze([]);function pt(){let t=new Map;return Object.freeze({register(e){return t.has(e.type)?!1:(t.set(e.type,e),!0)},getByType(e){return t.get(e)},getForInstance(e){if(e!=null)return t.get(e.constructor)}})}function pr(){let t=new WeakMap;return function(e){let r=t.get(e);if(r===void 0){let o=Reflect.getPrototypeOf(e);for(;r===void 0&&o!==null;)r=t.get(o),o=Reflect.getPrototypeOf(o);r=r===void 0?[]:r.slice(0),t.set(e,r)}return r}}function re(t){t.prototype.toJSON=dn}var hr=class extends Ge{createObserver(){return this}bind(e){return this.evaluate(e.source,e.context)}};re(hr);function fr(t,e){return new hr(t,e)}var ht=class{constructor(e,r){this.sub1=void 0,this.sub2=void 0,this.spillover=void 0,this.subject=e,this.sub1=r}has(e){return this.spillover===void 0?this.sub1===e||this.sub2===e:this.spillover.indexOf(e)!==-1}subscribe(e){let r=this.spillover;if(r===void 0){if(this.has(e))return;if(this.sub1===void 0){this.sub1=e;return}if(this.sub2===void 0){this.sub2=e;return}this.spillover=[this.sub1,this.sub2,e],this.sub1=void 0,this.sub2=void 0}else r.indexOf(e)===-1&&r.push(e)}unsubscribe(e){let r=this.spillover;if(r===void 0)this.sub1===e?this.sub1=void 0:this.sub2===e&&(this.sub2=void 0);else{let o=r.indexOf(e);o!==-1&&r.splice(o,1)}}notify(e){let r=this.spillover,o=this.subject;if(r===void 0){let n=this.sub1,a=this.sub2;n!==void 0&&n.handleChange(o,e),a!==void 0&&a.handleChange(o,e)}else for(let n=0,a=r.length;n<a;++n)r[n].handleChange(o,e)}},ft=class{constructor(e){this.subscribers={},this.subjectSubscribers=null,this.subject=e}notify(e){var r,o;(r=this.subscribers[e])===null||r===void 0||r.notify(e),(o=this.subjectSubscribers)===null||o===void 0||o.notify(e)}subscribe(e,r){var o,n;let a;r?a=(o=this.subscribers[r])!==null&&o!==void 0?o:this.subscribers[r]=new ht(this.subject):a=(n=this.subjectSubscribers)!==null&&n!==void 0?n:this.subjectSubscribers=new ht(this.subject),a.subscribe(e)}unsubscribe(e,r){var o,n;r?(o=this.subscribers[r])===null||o===void 0||o.unsubscribe(e):(n=this.subjectSubscribers)===null||n===void 0||n.unsubscribe(e)}};var xe=[],go=[],Xs=globalThis.requestAnimationFrame,bo=!0;function qs(){if(go.length)throw go.shift()}function Us(t){try{t.call()}catch(e){if(bo)go.push(e),setTimeout(qs,0);else throw xe.length=0,e}}function mo(){let e=0;for(;e<xe.length;)if(Us(xe[e]),e++,e>1024){for(let r=0,o=xe.length-e;r<o;r++)xe[r]=xe[r+e];xe.length-=e,e=0}xe.length=0}function pn(t){xe.push(t),xe.length<2&&(bo?Xs(mo):mo())}var O=Object.freeze({enqueue:pn,next:()=>new Promise(pn),process:mo,setMode:t=>bo=t});var Xe=Object.freeze({unknown:void 0,coupled:1}),b=(()=>{let t=O.enqueue,e=/(:|&&|\|\||if|\?\.)/,r=new WeakMap,o,n=h=>{throw _.error(E.needsArrayObservation)};function a(h){var d;let m=(d=h.$fastController)!==null&&d!==void 0?d:r.get(h);return m===void 0&&(Array.isArray(h)?m=n(h):r.set(h,m=new ft(h))),m}let i=pr();class c{constructor(d){this.name=d,this.field=`_${d}`,this.callback=`${d}Changed`}getValue(d){return o!==void 0&&o.watch(d,this.name),d[this.field]}setValue(d,m){let S=this.field,$=d[S];if($!==m){d[S]=m;let I=d[this.callback];ke(I)&&I.call(d,$,m),a(d).notify(this.name)}}}class p extends ht{constructor(d,m,S=!1){super(d,m),this.expression=d,this.isVolatileBinding=S,this.needsRefresh=!0,this.needsQueue=!0,this.isAsync=!0,this.first=this,this.last=null,this.propertySource=void 0,this.propertyName=void 0,this.notifier=void 0,this.next=void 0}setMode(d){this.isAsync=this.needsQueue=d}bind(d){let m=this.observe(d.source,d.context);return!d.isBound&&this.requiresUnbind(d)&&d.onUnbind(this),m}requiresUnbind(d){return d.sourceLifetime!==Xe.coupled||this.first!==this.last||this.first.propertySource!==d.source}unbind(d){this.dispose()}observe(d,m){this.needsRefresh&&this.last!==null&&this.dispose();let S=o;o=this.needsRefresh?this:void 0,this.needsRefresh=this.isVolatileBinding;let $;try{$=this.expression(d,m)}finally{o=S}return $}disconnect(){this.dispose()}dispose(){if(this.last!==null){let d=this.first;for(;d!==void 0;)d.notifier.unsubscribe(this,d.propertyName),d=d.next;this.last=null,this.needsRefresh=this.needsQueue=this.isAsync}}watch(d,m){let S=this.last,$=a(d),I=S===null?this.first:{};if(I.propertySource=d,I.propertyName=m,I.notifier=$,$.subscribe(this,m),S!==null){if(!this.needsRefresh){let Te;o=void 0,Te=S.propertySource[S.propertyName],o=this,d===Te&&(this.needsRefresh=!0)}S.next=I}this.last=I}handleChange(){this.needsQueue?(this.needsQueue=!1,t(this)):this.isAsync||this.call()}call(){this.last!==null&&(this.needsQueue=this.isAsync,this.notify(this))}*records(){let d=this.first;for(;d!==void 0;)yield d,d=d.next}}return re(p),Object.freeze({setArrayObserverFactory(h){n=h},getNotifier:a,track(h,d){o&&o.watch(h,d)},trackVolatile(){o&&(o.needsRefresh=!0)},notify(h,d){a(h).notify(d)},defineProperty(h,d){Z(d)&&(d=new c(d)),i(h).push(d),Reflect.defineProperty(h,d.name,{enumerable:!0,get(){return d.getValue(this)},set(m){d.setValue(this,m)}})},getAccessors:i,binding(h,d,m=this.isVolatileBinding(h)){return new p(h,d,m)},isVolatileBinding(h){return e.test(h.toString())}})})();function B(t,e){b.defineProperty(t,e)}var hn=(()=>{let t=null;return{get(){return t},set(e){t=e}}})(),Ie=Object.freeze({default:{index:0,length:0,get event(){return Ie.getEvent()},eventDetail(){return this.event.detail},eventTarget(){return this.event.target}},getEvent(){return hn.get()},setEvent(t){hn.set(t)}});var vo=class extends Ge{createObserver(e){return b.binding(this.evaluate,e,this.isVolatile)}};function gr(t,e,r=b.isVolatileBinding(t)){return new vo(t,e,r)}var C=Object.freeze({none:0,attribute:1,booleanAttribute:2,property:3,content:4,tokenList:5,event:6});var Ks=/^[\u0000-\u0020\u007F]+|[\u0000-\u0020\u007F]+$/g,Ys=/[\u0000-\u0020\u007F]+/g,Qs=/^(?:javascript|vbscript|data):/;function yo(t){return t.replace(Ks,"")}function Js(t){try{return decodeURIComponent(t)}catch{return t}}function Zs(t){let e=yo(t);for(let r=0;r<3;++r){let o=Js(e);if(o===e)break;e=yo(o)}return e=e.replace(Ys,"").toLowerCase(),Qs.test(e)}function el(t){let e=yo(t);return Zs(e)?"":e}function Oe(t,e,r,o){return(n,a,i,...c)=>{i!=null&&(i=el(`${i}`)),o(n,a,i,...c)}}function f(t,e,r,o){throw _.error(E.blockedByDOMPolicy,{aspectName:r,tagName:t??"text"})}var tl={"a.href":Oe,"area.href":Oe,"embed.src":f,"form.action":Oe,"frame.src":Oe,"iframe.src":Oe,"iframe.srcdoc":f,"link.href":f,"object.data":f,"script.src":f,"script.text":f},rl={"button.formaction":Oe,"input.formaction":Oe,"object.codebase":f},ol={"button.formAction":Oe,"input.formAction":Oe,"object.codeBase":f,"script.innerText":f,"script.textContent":f,"style.innerText":f,"style.textContent":f};function nl(t,e,r){var o;let n=e===C.attribute?rl:e===C.property?ol:void 0;if(n){let a=`${t}.${r}`;return(o=n[a])!==null&&o!==void 0?o:tl[a]}}var al={onabort:f,onauxclick:f,onbeforeinput:f,onbeforematch:f,onblur:f,oncancel:f,oncanplay:f,oncanplaythrough:f,onchange:f,onclick:f,onclose:f,oncontextlost:f,oncontextmenu:f,oncontextrestored:f,oncopy:f,oncuechange:f,oncut:f,ondblclick:f,ondrag:f,ondragend:f,ondragenter:f,ondragleave:f,ondragover:f,ondragstart:f,ondrop:f,ondurationchange:f,onemptied:f,onended:f,onerror:f,onfocus:f,onformdata:f,oninput:f,oninvalid:f,onkeydown:f,onkeypress:f,onkeyup:f,onload:f,onloadeddata:f,onloadedmetadata:f,onloadstart:f,onmousedown:f,onmouseenter:f,onmouseleave:f,onmousemove:f,onmouseout:f,onmouseover:f,onmouseup:f,onpaste:f,onpause:f,onplay:f,onplaying:f,onprogress:f,onratechange:f,onreset:f,onresize:f,onscroll:f,onsecuritypolicyviolation:f,onseeked:f,onseeking:f,onselect:f,onslotchange:f,onstalled:f,onsubmit:f,onsuspend:f,ontimeupdate:f,ontoggle:f,onvolumechange:f,onwaiting:f,onwebkitanimationend:f,onwebkitanimationiteration:f,onwebkitanimationstart:f,onwebkittransitionend:f,onwheel:f};function il(t,e){if(t===C.property&&e==="innerHTML")return f;if(t===C.attribute||t===C.property||t===C.event)return al[e]}function fn(t,e,r,o){var n;let a=(n=nl((t??"").toLowerCase(),e,r))!==null&&n!==void 0?n:il(e,r);return a?a(t,e,r,o):o}var gn=t=>t,sl=globalThis.trustedTypes?globalThis.trustedTypes.createPolicy("fast-html",{createHTML:gn}):{createHTML:gn},mn=Object.freeze({createHTML(t){return sl.createHTML(t)},protect:fn}),ko=mn,De=Object.freeze({get policy(){return ko},setPolicy(t){if(ko!==mn)throw _.error(E.onlySetDOMPolicyOnce);ko=t},setAttribute(t,e,r){r==null?t.removeAttribute(e):t.setAttribute(e,r)},setBooleanAttribute(t,e,r){r?t.setAttribute(e,""):t.removeAttribute(e)}});var xo="boolean",bn="reflect",gt=Object.freeze({locate:pr()}),yn={toView(t){return t?"":null},fromView(t){return!!t}};function vn(t){if(t==null)return null;let e=t*1;return isNaN(e)?null:e}var Le={toView(t){let e=vn(t);return e&&e.toString()},fromView:vn},Dt=class t{constructor(e,r,o=r.toLowerCase(),n=bn,a){this.guards=new Set,this.Owner=e,this.name=r,this.attribute=o,this.mode=n,this.converter=a,this.fieldName=`_${r}`,this.callbackName=`${r}Changed`,this.hasCallback=this.callbackName in e.prototype,n===xo&&a===void 0&&(this.converter=yn)}setValue(e,r){let o=e[this.fieldName],n=this.converter;n!==void 0&&(r=n.fromView(r)),o!==r&&(e[this.fieldName]=r,this.tryReflectToAttribute(e),this.hasCallback&&e[this.callbackName](o,r),e.$fastController.notify(this.name))}getValue(e){return b.track(e,this.name),e[this.fieldName]}onAttributeChangedCallback(e,r){this.guards.has(e)||(this.guards.add(e),this.mode===xo?this.setValue(e,r!==null):this.setValue(e,r),this.guards.delete(e))}tryReflectToAttribute(e){let r=this.mode,o=this.guards;o.has(e)||r==="fromView"||O.enqueue(()=>{o.add(e);let n=e[this.fieldName];switch(r){case bn:{let a=this.converter;De.setAttribute(e,this.attribute,a!==void 0?a.toView(n):n);break}case xo:De.setBooleanAttribute(e,this.attribute,n);break}o.delete(e)})}static collect(e,...r){let o=[];r.push(gt.locate(e));for(let n=0,a=r.length;n<a;++n){let i=r[n];if(i!==void 0)for(let c=0,p=i.length;c<p;++c){let h=i[c];Z(h)?o.push(new t(e,h)):o.push(new t(e,h.property,h.attribute,h.mode,h.converter))}}return o}};function u(t,e){let r;function o(n,a){arguments.length>1&&(r.property=a),gt.locate(n.constructor).push(r)}if(arguments.length>1){r={},o(t,e);return}return r=t===void 0?{}:t,o}var So;function kn(t){return t.reduce((e,r)=>(r instanceof oe?e.push(...kn(r.styles)):e.push(r),e),[])}var oe=class t{get strategy(){return this._strategy===null&&(So||t.setDefaultStrategy(t.supportsAdoptedStyleSheets?ll():dl()),this.withStrategy(So)),this._strategy}constructor(e){this.styles=e,this.targets=new WeakSet,this._strategy=null}addStylesTo(e){this.strategy.addStylesTo(e),this.targets.add(e)}removeStylesFrom(e){this.strategy.removeStylesFrom(e),this.targets.delete(e)}isAttachedTo(e){return this.targets.has(e)}withStrategy(e){return this._strategy=new e(kn(this.styles)),this}static setDefaultStrategy(e){So=e}static normalize(e){return e===void 0?void 0:Array.isArray(e)?new t(e):e instanceof t?e:new t([e])}};oe.supportsAdoptedStyleSheets=Array.isArray(document.adoptedStyleSheets)&&"replace"in CSSStyleSheet.prototype;function ll(){let t=new Map;return class{constructor(r){this.sheets=r.map(o=>{if(o instanceof CSSStyleSheet)return o;let n=t.get(o);return n===void 0&&(n=new CSSStyleSheet,n.replaceSync(o),t.set(o,n)),n})}addStylesTo(r){let o=r;o.adoptedStyleSheets=[...o.adoptedStyleSheets,...this.sheets]}removeStylesFrom(r){let o=r;o.adoptedStyleSheets=o.adoptedStyleSheets.filter(n=>this.sheets.indexOf(n)===-1)}}}var cl=0;function dl(){return class{constructor(e){this.styles=e,this.styleClass=`fast-${++cl}`}addStylesTo(e){let r=e===document?document.body:e;for(let o=0;o<this.styles.length;o++){let n=document.createElement("style");n.innerHTML=this.styles[o],n.className=this.styleClass,r.append(n)}}removeStylesFrom(e){let r=e===document?document.body:e,o=r.querySelectorAll(`.${this.styleClass}`);for(let n=0,a=o.length;n<a;++n)r.removeChild(o[n])}}}var Bo={define(t,e,r,o,n){o.define(t,e,r)}};var ul={},xn=new WeakMap,wo=pt(),mr=new WeakMap,Sn=new WeakMap,mt=Object.freeze({register(t){if(!wo.register(t))return!1;let e=wn(t.registry);return Object.prototype.hasOwnProperty.call(e,t.name)||b.defineProperty(e,t.name),e[t.name]=t.type,!0},getByType:wo.getByType,getForInstance:wo.getForInstance,whenRegistered:pl});function wn(t=customElements){if(t===customElements)return ul;let e=xn.get(t);return e||(e={},xn.set(t,e)),e}function Bn(t){return t===void 0?void 0:mt.getByType(t)}function pl(t,e=customElements){let r=wn(e);Object.prototype.hasOwnProperty.call(r,t)||b.defineProperty(r,t);let o=Bn(r[t]);return o!==void 0?Promise.resolve(o):new Promise(n=>{let a=b.getNotifier(r),i={handleChange:()=>{let c=Bn(r[t]);c!==void 0&&(a.unsubscribe(i,t),n(c))}};a.subscribe(i,t)})}function Nn(t,e){if(Sn.has(e))return!1;let r=mr.get(t),o=r===void 0;r===void 0&&(r=new Set,mr.set(t,r));let n=new WeakRef(e);return r.add(n),Sn.set(e,n),o}function $n(t,e){let r=mr.get(t);if(r!==void 0){mr.delete(t);for(let o of r){let n=o.deref();n!==void 0&&e(n)}}}var Pn={mode:"open"},Fn={},An=new Set,vr=new WeakMap,br=new WeakMap,rt=new WeakMap,Cn=new WeakMap,hl=new WeakMap;function fl(t){return ke(t)}function gl(t){return typeof t?.then=="function"}function Tn(t,e){if(br.delete(t),t.template===void 0&&e!==void 0&&(t.template=e),t.template!==void 0)return rt.delete(t),vr.delete(t),t.template}function No(t,e=t.registry,r){if(!r?.length)return;let o=t,n=Cn.get(o);if(!n?.has(e)){n===void 0&&(n=new WeakSet,Cn.set(o,n)),n.add(e);for(let a of r)a(t)}}function yr(t){var e;return(e=hl.get(t))!==null&&e!==void 0?e:null}function $o(t){if(t.template!==void 0)return rt.delete(t),t.template;let e=br.get(t);if(e)return e;let r=vr.get(t);if(!r)return;rt.delete(t);let o;try{o=r(t)}catch(n){throw rt.set(t,n),n}if(gl(o)){let n=Promise.resolve(o).then(a=>Tn(t,a)).catch(a=>{throw br.delete(t),rt.set(t,a),a});return br.set(t,n),n}return Tn(t,o)}function ml(t,e){let r=t;if(e===void 0){rt.delete(r);return}rt.set(r,e)}var pe=class t{get isDefined(){return this.platformDefined}constructor(e,r=e.definition){var o;this.platformDefined=!1,Z(r)&&(r={name:r}),this.type=e,this.name=r.name,this.registry=(o=r.registry)!==null&&o!==void 0?o:customElements,fl(r.template)?vr.set(this,r.template):this.template=r.template;let n=e.prototype,a=Dt.collect(e,r.attributes),i=new Array(a.length),c={},p={};for(let h=0,d=a.length;h<d;++h){let m=a[h];i[h]=m.attribute,c[m.name]=m,p[m.attribute]=m,b.defineProperty(n,m)}Reflect.defineProperty(e,"observedAttributes",{value:i,enumerable:!0}),this.attributes=a,this.propertyLookup=c,this.attributeLookup=p,this.shadowOptions=r.shadowOptions===void 0?Pn:r.shadowOptions===null?void 0:Object.assign(Object.assign({},Pn),r.shadowOptions),this.elementOptions=r.elementOptions===void 0?Fn:Object.assign(Object.assign({},Fn),r.elementOptions),this.styles=oe.normalize(r.styles),this.schema=r.schema,mt.register(this)}define(e=this.registry,r){let o=this.type;if(!e.get(this.name)){if(No(this,e,r),this.template===void 0&&vr.has(this))return Promise.resolve().then(()=>$o(this)).then(a=>{if(a!==void 0&&!e.get(this.name)){let i=this.platformDefined;this.platformDefined=!0,Bo.define(this.name,o,this.elementOptions,e,i)}}).catch(a=>{ml(this,a),b.notify(this,"template")}),this;let n=this.platformDefined;this.platformDefined=!0,Bo.define(this.name,o,this.elementOptions,e,n)}return this}static compose(e,r){let o=An.has(e)||mt.getByType(e)?new t(class extends e{},r):new t(e,r);return Promise.resolve(o)}static registerBaseType(e){An.add(e)}};pe.getByType=mt.getByType;pe.getForInstance=mt.getForInstance;b.defineProperty(pe.prototype,"template");var bl={bubbles:!0,composed:!0,cancelable:!0},Po="isConnected",On=new WeakMap,Fo=Symbol("fast-late-attribute-observer");function kr(t){var e,r;return(r=(e=t.shadowRoot)!==null&&e!==void 0?e:On.get(t))!==null&&r!==void 0?r:null}var Hn,ne;(function(t){t[t.connecting=0]="connecting",t[t.connected=1]="connected",t[t.disconnecting=2]="disconnecting",t[t.disconnected=3]="disconnected"})(ne||(ne={}));var qe=class t{get isConnected(){return b.track(this,Po),this.stage===ne.connected}get context(){var e,r;return(r=(e=this.view)===null||e===void 0?void 0:e.context)!==null&&r!==void 0?r:Ie.default}get isBound(){var e,r;return(r=(e=this.view)===null||e===void 0?void 0:e.isBound)!==null&&r!==void 0?r:!1}get sourceLifetime(){var e;return(e=this.view)===null||e===void 0?void 0:e.sourceLifetime}get template(){var e;if(this._template===null){let r=this.definition;this.source.resolveTemplate?this._template=this.source.resolveTemplate():r.template&&(this._template=(e=r.template)!==null&&e!==void 0?e:null)}return this._template}set template(e){this._template!==e&&(this._template=e,this.needsInitialization||this.renderTemplate(e))}get shadowOptions(){return this._shadowRootOptions}set shadowOptions(e){if(this._shadowRootOptions===void 0&&e!==void 0){this._shadowRootOptions=e;let r=this.source.shadowRoot;r?this.hasExistingShadowRoot=!0:(r=this.source.attachShadow(e),e.mode==="closed"&&On.set(this.source,r))}}get mainStyles(){var e;if(this._mainStyles===null){let r=this.definition;this.source.resolveStyles?this._mainStyles=this.source.resolveStyles():r.styles&&(this._mainStyles=(e=r.styles)!==null&&e!==void 0?e:null)}return this._mainStyles}set mainStyles(e){this._mainStyles!==e&&(this._mainStyles!==null&&this.removeStyles(this._mainStyles),this._mainStyles=e,this.needsInitialization||this.addStyles(e))}constructor(e,r){this.boundObservables=null,this.needsInitialization=!0,this.hasExistingShadowRoot=!1,this.isPrerendered=new Promise(a=>{this._resolvePrerendered=a}),this.isHydrated=new Promise(a=>{this._resolveHydrated=a}),this._template=null,this.stage=ne.disconnected,this.guardBehaviorConnection=!1,this.behaviors=null,this.behaviorsConnected=!1,this._mainStyles=null,this.$fastController=this,this.view=null,this._notifier=new ft(e),this.source=e,this.definition=r,this.shadowOptions=r.shadowOptions;let o=Reflect.getPrototypeOf(e),n=o===null?[]:b.getAccessors(o);if(n.length>0){let a=this.boundObservables=Object.create(null);for(let i=0,c=n.length;i<c;++i){let p=n[i].name,h=e[p];h!==void 0&&(delete e[p],a[p]=h)}Object.keys(a).length===0&&(this.boundObservables=null)}this.captureBoundObservables()}get subject(){return this._notifier.subject}notify(e){this._notifier.notify(e)}subscribe(e,r){this._notifier.subscribe(e,r)}unsubscribe(e,r){this._notifier.unsubscribe(e,r)}onUnbind(e){var r;(r=this.view)===null||r===void 0||r.onUnbind(e)}addBehavior(e){var r,o;let n=(r=this.behaviors)!==null&&r!==void 0?r:this.behaviors=new Map,a=(o=n.get(e))!==null&&o!==void 0?o:0;a===0?(n.set(e,1),e.addedCallback&&e.addedCallback(this),e.connectedCallback&&!this.guardBehaviorConnection&&(this.stage===ne.connected||this.stage===ne.connecting)&&e.connectedCallback(this)):n.set(e,a+1)}removeBehavior(e,r=!1){let o=this.behaviors;if(o===null)return;let n=o.get(e);n!==void 0&&(n===1||r?(o.delete(e),e.disconnectedCallback&&this.stage!==ne.disconnected&&e.disconnectedCallback(this),e.removedCallback&&e.removedCallback(this)):o.set(e,n-1))}addStyles(e){var r;if(!e)return;let o=this.source;e instanceof HTMLElement?((r=kr(o))!==null&&r!==void 0?r:this.source).append(e):e.isAttachedTo(o)||e.addStylesTo(o)}removeStyles(e){var r;if(!e)return;let o=this.source;e instanceof HTMLElement?((r=kr(o))!==null&&r!==void 0?r:o).removeChild(e):e.isAttachedTo(o)&&e.removeStylesFrom(o)}connect(){this.stage===ne.disconnected&&(this.stage=ne.connecting,this.captureBoundObservables(),this.syncLateAttributes(),this.observeLateAttributes(),this.bindObservables(),this.connectBehaviors(),this.needsInitialization?(this.renderTemplate(this.template),this.addStyles(this.mainStyles),this.needsInitialization=!1):this.view!==null&&this.view.bind(this.source),this.stage=ne.connected,b.notify(this,Po))}bindObservables(){if(this.boundObservables!==null){let e=this.source,r=this.boundObservables,o=Object.keys(r);for(let n=0,a=o.length;n<a;++n){let i=o[n];e[i]=r[i]}this.boundObservables=null}}captureBoundObservables(){let e=this.source,r=Object.getOwnPropertyNames(e),o=a=>{let i=Reflect.getPrototypeOf(e);for(;i!==null;){let c=Reflect.getOwnPropertyDescriptor(i,a);if(c?.get||c?.set)return!0;i=Reflect.getPrototypeOf(i)}return!1},n=this.boundObservables;for(let a=0,i=r.length;a<i;++a){let p=r[a];if(!o(p))continue;let h=e[p];if(h===void 0){delete e[p];continue}delete e[p],(n??(n=this.boundObservables=Object.create(null)))[p]=h}}syncLateAttributes(){let e=yr(this.definition);if(e!==null)for(let r of Object.keys(e))this.source.hasAttribute(r)&&this.onAttributeChangedCallback(r,null,this.source.getAttribute(r))}observeLateAttributes(){let e=yr(this.definition);if(e===null)return;let r=this.source;r[Fo]===void 0&&(r[Fo]=new MutationObserver(o=>{let n=r.$fastController,a=yr(n.definition);if(a!==null)for(let i=0,c=o.length;i<c;++i){let p=o[i].attributeName;p===null||a[p]===void 0||n.onAttributeChangedCallback(p,null,r.getAttribute(p))}}),r[Fo].observe(r,{attributes:!0,attributeFilter:Object.keys(e)}))}connectBehaviors(){if(this.behaviorsConnected===!1){let e=this.behaviors;if(e!==null){this.guardBehaviorConnection=!0;for(let r of e.keys())r.connectedCallback&&r.connectedCallback(this);this.guardBehaviorConnection=!1}this.behaviorsConnected=!0}}disconnectBehaviors(){if(this.behaviorsConnected===!0){let e=this.behaviors;if(e!==null)for(let r of e.keys())r.disconnectedCallback&&r.disconnectedCallback(this);this.behaviorsConnected=!1}}disconnect(){this.stage===ne.connected&&(this.stage=ne.disconnecting,b.notify(this,Po),this.view!==null&&this.view.unbind(),this.disconnectBehaviors(),this.stage=ne.disconnected)}onAttributeChangedCallback(e,r,o){let n=this.definition.attributeLookup[e];n!==void 0&&n.onAttributeChangedCallback(this.source,o)}emit(e,r,o){return this.stage===ne.connected?this.source.dispatchEvent(new CustomEvent(e,Object.assign(Object.assign({detail:r},bl),o))):!1}renderTemplate(e){var r;let o=this.source,n=(r=kr(o))!==null&&r!==void 0?r:o;if(this.view!==null)this.view.dispose(),this.view=null;else if((!this.needsInitialization||this.hasExistingShadowRoot)&&(!this.hasExistingShadowRoot||!this.needsInitialization))for(let a=n.firstChild;a!==null;a=n.firstChild)n.removeChild(a);if(e){let a=this.hasExistingShadowRoot&&this.needsInitialization,i=!1;a&&t.hydrationHook&&(i=t.hydrationHook(this,e,o,n)),i||this.renderClientSide(e,o,n),this._resolvePrerendered(a),this._resolveHydrated(i)}else this.needsInitialization&&(this._resolvePrerendered(!1),this._resolveHydrated(!1))}renderClientSide(e,r,o){if(this.hasExistingShadowRoot){for(let n=o.firstChild;n!==null;n=o.firstChild)o.removeChild(n);this.hasExistingShadowRoot=!1}this.view=e.render(r,o,r),this.view.sourceLifetime=Xe.coupled}static forCustomElement(e,r=!1){let o=e.$fastController;if(o!==void 0&&!r)return o;let n=pe.getForInstance(e);if(n===void 0)throw _.error(E.missingElementDefinition);if(n.template===void 0&&Nn(n,e)){let a=b.getNotifier(n),i={handleChange:()=>{a.unsubscribe(i,"template"),$n(n,c=>{let p=c;t.forCustomElement(p,!0),p.isConnected&&p.$fastController.connect()})}};a.subscribe(i,"template")}return e.$fastController=new Hn(e,n)}static setStrategy(e){Hn=e}static installHydrationHook(e){t.hydrationHook=e}};qe.hydrationHook=null;re(qe);qe.setStrategy(qe);function xr(t){var e;return"adoptedStyleSheets"in t?t:(e=kr(t))!==null&&e!==void 0?e:t.getRootNode()}var Sr=class t{constructor(e){let r=t.styleSheetCache;this.sheets=e.map(o=>{if(o instanceof CSSStyleSheet)return o;let n=r.get(o);return n===void 0&&(n=new CSSStyleSheet,n.replaceSync(o),r.set(o,n)),n})}addStylesTo(e){Dn(xr(e),this.sheets)}removeStylesFrom(e){Ln(xr(e),this.sheets)}};Sr.styleSheetCache=new Map;var vl=0,yl=()=>`fast-${++vl}`;function In(t){return t===document?document.body:t}var Ao=class{constructor(e){this.styles=e,this.styleClass=yl()}addStylesTo(e){e=In(xr(e));let r=this.styles,o=this.styleClass;for(let n=0;n<r.length;n++){let a=document.createElement("style");a.innerHTML=r[n],a.className=o,e.append(a)}}removeStylesFrom(e){e=In(xr(e));let r=e.querySelectorAll(`.${this.styleClass}`);for(let o=0,n=r.length;o<n;++o)e.removeChild(r[o])}},Dn=(t,e)=>{t.adoptedStyleSheets=[...t.adoptedStyleSheets,...e]},Ln=(t,e)=>{t.adoptedStyleSheets=t.adoptedStyleSheets.filter(r=>e.indexOf(r)===-1)};if(oe.supportsAdoptedStyleSheets){try{document.adoptedStyleSheets.push(),document.adoptedStyleSheets.splice(),Dn=(t,e)=>{t.adoptedStyleSheets.push(...e)},Ln=(t,e)=>{for(let r of e){let o=t.adoptedStyleSheets.indexOf(r);o!==-1&&t.adoptedStyleSheets.splice(o,1)}}}catch{}oe.setDefaultStrategy(Sr)}else oe.setDefaultStrategy(Ao);function En(t){let e=class extends t{constructor(){super(),qe.forCustomElement(this)}$emit(r,o,n){return this.$fastController.emit(r,o,n)}connectedCallback(){this.$fastController.connect()}disconnectedCallback(){this.$fastController.disconnect()}attributeChangedCallback(r,o,n){this.$fastController.onAttributeChangedCallback(r,o,n)}};return pe.registerBaseType(e),e}function kl(t){return typeof t?.then=="function"}function xl(t,e,r){return Array.isArray(e)&&(r=e,e=void 0),(ke(t)?pe.compose(t,e):pe.compose(this,t)).then(n=>{No(n,n.registry,r);let a=$o(n);return kl(a)?a.then(()=>n.define().type):n.define().type})}function Sl(t){return En(t)}var X=Object.assign(En(HTMLElement),{from:Sl,define:xl});function Br(t,e,r){return Object.assign({},r,{get(){return b.trackVolatile(),r.get.apply(this)}})}var Co=pt(),To=Object.freeze({getForInstance:Co.getForInstance,getByType:Co.getByType,define(t){return Co.register({type:t}),t}});function Mn(t,e){let r=[],o="";for(let n=0,a=t.length-1;n<a;++n){o+=t[n];let i=e[n];To.getForInstance(i)!==void 0&&(i=i.createCSS()),i instanceof oe||i instanceof CSSStyleSheet?(o.trim()!==""&&(r.push(o),o=""),r.push(i)):o+=i}return o+=t[t.length-1],o.trim()!==""&&r.push(o),r}var y=((t,...e)=>new oe(Mn(t,e))),wr=class{constructor(e){this.value=e.length===0?"":e.length===1?e[0]:new oe(e)}createCSS(){return this.value}};To.define(wr);y.partial=(t,...e)=>new wr(Mn(t,e));var Ho=`fast-${Math.random().toString(36).substring(2,8)}`,Nr=`${Ho}{`,Lt=`}${Ho}`,Bl=Lt.length,wl=0,Et=()=>`${Ho}-${++wl}`,$r=Object.freeze({interpolation:t=>`${Nr}${t}${Lt}`,attribute:t=>`${Et()}="${Nr}${t}${Lt}"`,comment:t=>`<!--${Nr}${t}${Lt}-->`}),Mt=Object.freeze({parse(t,e){let r=t.split(Nr);if(r.length===1)return null;let o=[];for(let n=0,a=r.length;n<a;++n){let i=r[n],c=i.indexOf(Lt),p;if(c===-1)p=i;else{let h=i.substring(0,c);o.push(e[h]),p=i.substring(c+Bl)}p!==""&&o.push(p)}return o}});var Io=pt(),ee=Object.freeze({getForInstance:Io.getForInstance,getByType:Io.getByType,define(t,e){return e=e||{},e.type=t,Io.register(e),t},assignAspect(t,e){if(!e){t.aspectType=C.content;return}switch(t.sourceAspect=e,e[0]){case":":t.targetAspect=e.substring(1),t.aspectType=t.targetAspect==="classList"?C.tokenList:C.property;break;case"?":t.targetAspect=e.substring(1),t.aspectType=C.booleanAttribute;break;case"@":t.targetAspect=e.substring(1),t.aspectType=C.event;break;default:t.targetAspect=e,t.aspectType=C.attribute;break}}});var ot=class{constructor(e){this.options=e}createHTML(e){return $r.attribute(e(this))}createBehavior(){return this}};re(ot);var Nl=t=>t.nodeType===1,Oo=t=>t?e=>e.nodeType===1&&e.matches(t):Nl,zt=class extends ot{get id(){return this._id}set id(e){this._id=e,this._controllerProperty=`${e}-c`}bind(e){let r=e.targets[this.targetNodeId];r[this._controllerProperty]=e,this.updateTarget(e.source,this.computeNodes(r)),this.observe(r),e.onUnbind(this)}unbind(e){let r=e.targets[this.targetNodeId];this.updateTarget(e.source,un),this.disconnect(r),r[this._controllerProperty]=null}getSource(e){return e[this._controllerProperty].source}updateTarget(e,r){e[this.options.property]=r}computeNodes(e){let r=this.getNodes(e);return"filter"in this.options&&(r=r.filter(this.options.filter)),r}};var $l=Symbol(),_n=new WeakMap;function Pl(t){let e=Object.freeze(Object.assign(Object.assign({},t),{[$l]:!0}));return _n.set(e,e),e}function zn(t){return t.nodeType===Node.COMMENT_NODE}function Rn(t){let e=t.getAttribute("data-fe");if(e===null)return null;let r=e.trim();if(!/^\d+$/.test(r))throw _.error(E.invalidHydrationAttributeMarker,{value:e});let o=parseInt(r,10);if(o<1)throw _.error(E.invalidHydrationAttributeMarker,{value:e});return o}var bt=Pl({attributeMarkerName:"data-fe",contentBindingStartMarker(){return"fe:b"},contentBindingEndMarker(){return"fe:/b"},repeatStartMarker(){return"fe:r"},repeatEndMarker(){return"fe:/r"},elementBoundaryStartMarker(){return"fe:e"},elementBoundaryEndMarker(){return"fe:/e"},parseAttributeBindingCount:Rn,resolveAttributeBindings(t,e,r){let o=Rn(t);return o!==null?{factoryIndices:Array.from({length:o},(a,i)=>e+i),nextFactoryPointer:e+o,cleanup:()=>t.removeAttribute("data-fe")}:null},resolveContentBinding(t,e,r){return t==="fe:b"?{factoryIndices:[e],nextFactoryPointer:e+1}:null},isContentBindingStartMarker(t){return t==="fe:b"},isContentBindingEndMarker(t){return t==="fe:/b"},isRepeatViewStartMarker(t){return t==="fe:r"},isRepeatViewEndMarker(t){return t==="fe:/r"},isElementBoundaryStartMarker(t){return zn(t)&&t.data==="fe:e"},isElementBoundaryEndMarker(t){return zn(t)&&t.data==="fe:/e"}}),Fl=_n.get(bt);function Vn(){return Fl}var Rt=Symbol.for("fe-hydration");function Pr(t){return t[Rt]===Rt}var jn="unknown",Wn="content following `<!--fe:b-->` content binding marker",Gn="matching `<!--fe:/b-->` content binding close marker",Xn="matching `<!--fe:/e-->` element boundary close marker";function qn(t,e){let r=e?`: ${e}`:"";return`Hydration mismatch in <${t}>${r}. Install hydrationDebugger() from "@microsoft/fast-element/hydration.js" and pass it as enableHydration({ debugger: hydrationDebugger() }) for an "Expected / Received" report including the SSR HTML snippet.`}function Do(t){return`no more attribute bindings (template defines ${t})`}function Un(t){return`no more content bindings (template defines ${t})`}function Kn(t,e){let r=(t??jn).toLowerCase();return qn(r,e)}var Al={formatBindingMismatch(t,e,r,o){return{message:Kn(o,void 0)}},formatStructuralError(t,e,r){return{message:Kn(e,r)}}},Cl=Al;function Fr(){return Cl}function Ar(t){var e;return t?(e=t.getRootNode().host)===null||e===void 0?void 0:e.nodeName:void 0}var Lo,Eo,nu=(Lo=Object.getOwnPropertyDescriptor(Object.getPrototypeOf(customElements),"define"))===null||Lo===void 0?void 0:Lo.value,au=(Eo=Object.getOwnPropertyDescriptor(Array.prototype,Symbol.iterator))===null||Eo===void 0?void 0:Eo.value,Tl=new WeakMap;function Yn(t){return Tl.get(Object.getPrototypeOf(t))===!0}function Cr(t){return t.nodeType===8}function Hl(t){return t.nodeType===3}function Jn(t){return Cr(t)||Hl(t)?t.data.length:t.childNodes.length}var Zn=133;function Mo(t,e){let r=document.createRange();return r.setStart(t,0),r.setEnd(e,Jn(e)),r}function Qn(t,e,r=t){let o=Mo(t,e),n=o.startContainer===t?document.createTreeWalker(o.commonAncestorContainer,Zn):null,a=e.contains(r),i=!1;n!==null&&(n.currentNode=r);function c(p){if(n===null||!i&&p&&n.currentNode.contains(e))return null;let h=n.currentNode,d=p?n.nextSibling():n.nextNode();return i||!a||e.contains(d)?(d===e&&(a=!0),d):(n.currentNode=h,null)}return[c,()=>{if(n!==null&&!i&&(o.startContainer!==t||o.endContainer!==e||o.endOffset!==Jn(e)||n.currentNode!==t&&n.currentNode!==e&&!o.intersectsNode(n.currentNode))){let p=n.currentNode;n=document.createTreeWalker(n.root,n.whatToShow,{acceptNode:h=>o.comparePoint(h,0)===0?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}),n.currentNode=p,i=!0}}]}function ea(t,e){let r=t.parentNode;if(r===null||r!==e.parentNode||t!==e&&!(t.compareDocumentPosition(e)&Node.DOCUMENT_POSITION_FOLLOWING)){let[i,c]=Qn(t,e);return[i,c,()=>{}]}let o=t,n=null;function a(i=!1){if(n!==null)return n[0](i);if(i&&o===e)return null;let c=o;do if(i){if(c===e)return null;c=c.nextSibling}else{let p=c;for(c=c.firstChild;c===null;){if(p===e)return null;if(c=p.nextSibling,p=p.parentNode,p===r||p===null)break}}while(c!==null&&!(Zn&1<<c.nodeType-1));return c!==null&&(o=c),c}return[a,()=>n?.[1](),()=>{n??(n=Qn(t,e,o))}]}var _t=class extends Error{constructor(e,r,o,n,a){super(e),this.factories=r,this.node=o,this.expected=n,this.received=a}},ta=Element.prototype.removeAttribute,ra=Element.prototype.getAttribute,Il=Element.prototype.hasAttribute;function na(t,e,r){let o=t;for(;o!==null;){let n=Object.getOwnPropertyDescriptor(o,e);if(n!==void 0)return n.value===r;o=Object.getPrototypeOf(o)}return!1}function oa(t,e){return e?Il.call(t,"is")||!na(t,"removeAttribute",ta):t.localName.includes("-")||t.hasAttribute("is")||"attributeChangedCallback"in t||t.removeAttribute!==ta}function vt(t,e,r){let o=Fr().formatStructuralError(t,Ar(t),r);throw new _t(o.message,e,t,o.expected,o.received)}function aa(t,e,r){var o;let[n,a,i]=ea(t,e),c={},p={},h=Vn(),d=h===bt;h!==bt&&i();let m=Ll(r),S=m,$=t;for(;$!==null;){switch($.nodeType){case Node.ELEMENT_NODE:{let I=$,Te=d&&I.localName.includes("-"),ur=Te&&Yn(I);if((Te?!na(I,"getAttribute",ra):I.getAttribute!==ra)&&i(),d){let Ht=bt.parseAttributeBindingCount(I);if(Ht!==null){Ht>4294967295&&bt.resolveAttributeBindings(I,S,m);for(let It=0;It<Ht;It++){let ln=r[S++];ln||vt($,r,Do(r.length)),Vt(ln,$,c)}oa(I,ur)&&i(),I.removeAttribute("data-fe"),a()}break}let He=h.resolveAttributeBindings(I,S,m);if(He!==null){S=He.nextFactoryPointer;for(let Ht of He.factoryIndices){let It=r[Ht];It||vt($,r,Do(r.length)),Vt(It,$,c)}oa(I,!1)&&i(),(o=He.cleanup)===null||o===void 0||o.call(He),a()}break}case 8:{let I=$.data;if(d?I==="fe:e":h.isElementBoundaryStartMarker($))$.data="",Dl(n,r,$,h,d);else{let Te;if(d){if(I!=="fe:b")break;Te=S++}else{let He=h.resolveContentBinding(I,S,m);if(He===null)break;S=He.nextFactoryPointer,Te=He.factoryIndices[0]}let ur=r[Te];ur||vt($,r,Un(r.length)),Ol($,n,ur,r,c,p,h,d)}break}}$=n()}return{targets:c,boundaries:p}}function Ol(t,e,r,o,n,a,i,c){let p=e(!0);t.data="",p===null&&vt(t,o,Wn);let h=p,d=0;for(;p!==null;){if(Cr(p)){if(c?p.data==="fe:b":i.isContentBindingStartMarker(p.data))d++;else if(c?p.data==="fe:/b":i.isContentBindingEndMarker(p.data)){if(d===0)break;d--}}p=e(!0)}p===null&&vt(t,o,Gn),p.data="",p!==h&&p.previousSibling!==null&&(a[r.targetNodeId]={first:h,last:p.previousSibling}),Vt(r,p,n)}function Dl(t,e,r,o,n){let a=0,i=t(!0);for(;i!==null;){if(Cr(i)){if(n?i.data==="fe:e":o.isElementBoundaryStartMarker(i))i.data="",a++;else if((n?i.data==="fe:/e":o.isElementBoundaryEndMarker(i))&&(i.data="",a--===0))return}i=t(!0)}vt(r,e,Xn)}function Ll(t){let e=0;for(;e<t.length&&t[e].targetNodeId==="h";)e++;return e}function Vt(t,e,r){let o=t.targetNodeId;if(o===void 0)throw new Error("Factory could not be target to the node");r[o]=e}function yt(t,e){let r=t.parentNode,o=t,n;for(;o!==e;){if(n=o.nextSibling,!n)throw new Error(`Unmatched first/last child inside "${e.getRootNode().host.nodeName}".`);r.removeChild(o),o=n}r.removeChild(e)}var jt=class{constructor(){this.index=0,this.length=0}get event(){return Ie.getEvent()}get isEven(){return this.index%2===0}get isOdd(){return this.index%2!==0}get isFirst(){return this.index===0}get isInMiddle(){return!this.isFirst&&!this.isLast}get isLast(){return this.index===this.length-1}eventDetail(){return this.event.detail}eventTarget(){return this.event.target}},nt=class extends jt{constructor(e,r,o){super(),this.fragment=e,this.factories=r,this.targets=o,this.behaviors=null,this.unbindables=[],this.source=null,this.isBound=!1,this.sourceLifetime=Xe.unknown,this._skipAttrUpdates=!1,this.isPrerendered=Promise.resolve(!1),this.isHydrated=Promise.resolve(!1),this.context=this,this.firstChild=e.firstChild,this.lastChild=e.lastChild}appendTo(e){e.appendChild(this.fragment)}insertBefore(e){if(this.fragment.hasChildNodes())e.parentNode.insertBefore(this.fragment,e);else{let r=this.lastChild;if(e.previousSibling===r)return;let o=e.parentNode,n=this.firstChild,a;for(;n!==r;)a=n.nextSibling,o.insertBefore(n,e),n=a;o.insertBefore(r,e)}}remove(){let e=this.fragment,r=this.lastChild,o=this.firstChild,n;for(;o!==r;)n=o.nextSibling,e.appendChild(o),o=n;e.appendChild(r)}dispose(){yt(this.firstChild,this.lastChild),this.unbind()}onUnbind(e){this.unbindables.push(e)}bind(e,r=this){if(this.source===e&&this.context===r)return;let o=this.behaviors;if(o===null){this.source=e,this.context=r,this.behaviors=o=new Array(this.factories.length);let n=this.factories;for(let a=0,i=n.length;a<i;++a){let c=n[a].createBehavior();c.bind(this),o[a]=c}}else{this.source!==null&&this.evaluateUnbindables(),this.isBound=!1,this.source=e,this.context=r;for(let n=0,a=o.length;n<a;++n)o[n].bind(this)}this.isBound=!0}unbind(){!this.isBound||this.source===null||(this.evaluateUnbindables(),this.source=null,this.context=this,this.isBound=!1)}evaluateUnbindables(){let e=this.unbindables;for(let r=0,o=e.length;r<o;++r)e[r].unbind(this);e.length=0}static disposeContiguousBatch(e){if(e.length!==0){yt(e[0].firstChild,e[e.length-1].lastChild);for(let r=0,o=e.length;r<o;++r)e[r].unbind()}}};re(nt);b.defineProperty(nt.prototype,"index");b.defineProperty(nt.prototype,"length");var ia,at={unhydrated:"unhydrated",hydrating:"hydrating",hydrated:"hydrated"},zo=class extends Error{constructor(e,r,o,n,a,i){super(e),this.factory=r,this.fragment=o,this.templateString=n,this.expected=a,this.received=i}},Ro=class extends jt{get hydrationStage(){return this._hydrationStage}get targets(){return this._targets}get bindingViewBoundaries(){return this._bindingViewBoundaries}constructor(e,r,o,n){super(),this.firstChild=e,this.lastChild=r,this.sourceTemplate=o,this.hostBindingTarget=n,this[ia]=Rt,this.context=this,this.source=null,this.isBound=!1,this.sourceLifetime=Xe.unknown,this.unbindables=[],this.fragment=null,this.behaviors=null,this._hydrationStage=at.unhydrated,this._bindingViewBoundaries={},this._targets={},this.factories=o.compile().factories}insertBefore(e){if(this.fragment!==null)if(this.fragment.hasChildNodes())e.parentNode.insertBefore(this.fragment,e);else{let r=this.lastChild;if(e.previousSibling===r)return;let o=e.parentNode,n=this.firstChild,a;for(;n!==r;)a=n.nextSibling,o.insertBefore(n,e),n=a;o.insertBefore(r,e)}}appendTo(e){this.fragment!==null&&e.appendChild(this.fragment)}remove(){let e=this.fragment||(this.fragment=document.createDocumentFragment()),r=this.lastChild,o=this.firstChild,n;for(;o!==r;){if(n=o.nextSibling,!n)throw new Error(`Unmatched first/last child inside "${r.getRootNode().host.nodeName}".`);e.appendChild(o),o=n}e.appendChild(r)}bind(e,r=this){if(this.source===e&&this.context===r)return;this.hydrationStage!==at.hydrated&&(this._hydrationStage=at.hydrating);let o=this.behaviors;if(o===null){this.source=e,this.context=r;try{let{targets:a,boundaries:i}=aa(this.firstChild,this.lastChild,this.factories);this._targets=a,this._bindingViewBoundaries=i}catch(a){if(a instanceof _t){let i=this.sourceTemplate.html;typeof i!="string"&&(i=i.innerHTML),a.templateString=i}throw a}this.behaviors=o=new Array(this.factories.length);let n=this.factories;for(let a=0,i=n.length;a<i;++a){let c=n[a];if(c.targetNodeId==="h"&&this.hostBindingTarget&&Vt(c,this.hostBindingTarget,this._targets),c.targetNodeId in this.targets){let p=c.createBehavior();p.bind(this),o[a]=p}else{let p=this.sourceTemplate.html;typeof p!="string"&&(p=p.innerHTML);let h=Mo(this.firstChild,this.lastChild).cloneContents(),d=Fr().formatBindingMismatch(c,this.firstChild,this.lastChild,Ar(this.firstChild));throw new zo(d.message,c,h,p,d.expected,d.received)}}}else{this.source!==null&&this.evaluateUnbindables(),this.isBound=!1,this.source=e,this.context=r;for(let n=0,a=o.length;n<a;++n)o[n].bind(this)}this.isBound=!0,this._hydrationStage=at.hydrated}unbind(){!this.isBound||this.source===null||(this.evaluateUnbindables(),this.source=null,this.context=this,this.isBound=!1)}dispose(){yt(this.firstChild,this.lastChild),this.unbind()}onUnbind(e){this.unbindables.push(e)}evaluateUnbindables(){let e=this.unbindables;for(let r=0,o=e.length;r<o;++r)e[r].unbind(this);e.length=0}};ia=Rt;re(Ro);function El(t){return t.create!==void 0}function sa(t,e){if(t.nodeType!==8){t.textContent=e;return}let r=t.$fastText;r!==void 0&&(r.textContent=e),e===""?r?.remove():(r===void 0&&(t.$fastText=r=document.createTextNode(e)),r.parentNode!==t.parentNode&&t.parentNode.insertBefore(r,t))}function Ml(t,e,r,o){if(r==null&&(r=""),El(r)){sa(t,"");let n=t.$fastView;if(n===void 0)if(Pr(o)&&Pr(r)&&o.bindingViewBoundaries[this.targetNodeId]!==void 0&&o.hydrationStage!==at.hydrated){let a=o.bindingViewBoundaries[this.targetNodeId];n=r.hydrate(a.first,a.last)}else n=r.create();else t.$fastTemplate!==r&&(n.isComposed&&(n.remove(),n.unbind()),n=r.create());n.isComposed?n.needsBindOnly&&(n.needsBindOnly=!1,n.bind(o.source,o.context)):(n.isComposed=!0,n.bind(o.source,o.context),n.insertBefore(t),t.$fastView=n,t.$fastTemplate=r)}else{let n=t.$fastView;if(n!==void 0&&n.isComposed&&(n.isComposed=!1,n.remove(),n.needsBindOnly?n.needsBindOnly=!1:n.unbind()),n===void 0&&Pr(o)&&o.hydrationStage!==at.hydrated){let a=o.bindingViewBoundaries[this.targetNodeId];a!==void 0&&(t.nodeType===8&&a.first===a.last&&a.first.nodeType===3?t.$fastText=a.first:yt(a.first,a.last),delete o.bindingViewBoundaries[this.targetNodeId])}sa(t,r)}}function zl(t,e,r){var o;let n=`${this.id}-t`,a=(o=t[n])!==null&&o!==void 0?o:t[n]={v:0,cv:Object.create(null)},i=a.cv,c=a.v,p=t[e];if(r!=null&&r.length){let h=r.split(/\s+/);for(let d=0,m=h.length;d<m;++d){let S=h[d];S!==""&&(i[S]=c,p.add(S))}}if(a.v=c+1,c!==0){c-=1;for(let h in i)i[h]===c&&p.remove(h)}}var Rl={[C.attribute]:De.setAttribute,[C.booleanAttribute]:De.setBooleanAttribute,[C.property]:(t,e,r)=>t[e]=r,[C.content]:Ml,[C.tokenList]:zl,[C.event]:()=>{}},he=class{constructor(e){this.updateTarget=null,this.aspectType=C.content,this.dataBinding=e}createHTML(e){return $r.interpolation(e(this))}createBehavior(){var e;if(this.updateTarget===null){let r=Rl[this.aspectType],o=(e=this.dataBinding.policy)!==null&&e!==void 0?e:this.policy;if(!r)throw _.error(E.unsupportedBindingBehavior);this.data=`${this.id}-d`,this.updateTarget=o.protect(this.targetTagName,this.aspectType,this.targetAspect,r)}return this}bind(e){var r;let o=e.targets[this.targetNodeId];switch(this.aspectType){case C.event:o[this.data]=e,o.addEventListener(this.targetAspect,this,this.dataBinding.options);break;case C.content:e.onUnbind(this);default:{let n=(r=o[this.data])!==null&&r!==void 0?r:o[this.data]=this.dataBinding.createObserver(this,this);n.target=o,n.controller=e;let a=n.bind(e);if(e._skipAttrUpdates&&(this.aspectType===C.attribute||this.aspectType===C.booleanAttribute))break;this.updateTarget(o,this.targetAspect,a,e);break}}}unbind(e){let o=e.targets[this.targetNodeId].$fastView;o!==void 0&&o.isComposed&&(o.unbind(),o.needsBindOnly=!0)}handleEvent(e){let r=e.currentTarget[this.data];if(r.isBound){Ie.setEvent(e);let o=this.dataBinding.evaluate(r.source,r.context);Ie.setEvent(null),o!==!0&&e.preventDefault()}}handleChange(e,r){let o=r.controller;if(!o.isBound)return;let n=r.target;this.updateTarget(n,this.targetAspect,r.bind(o),o)}};ee.define(he,{aspected:!0});var ua=(t,e)=>`${t}.${e}`,la={},Se={index:0,node:null};function ca(t){t.startsWith("fast-")||_.warn(E.hostBindingWithoutHost,{name:t})}var _l=new Proxy(document.createElement("div"),{get(t,e){ca(e);let r=Reflect.get(t,e);return ke(r)?r.bind(t):r},set(t,e,r){return ca(e),Reflect.set(t,e,r)}}),_o=class{constructor(e,r,o){this.fragment=e,this.directives=r,this.policy=o,this.proto=null,this.nodeIds=new Set,this.descriptors={},this.factories=[]}addFactory(e,r,o,n,a){var i,c;this.nodeIds.has(o)||(this.nodeIds.add(o),this.addTargetDescriptor(r,o,n)),e.id=(i=e.id)!==null&&i!==void 0?i:Et(),e.targetNodeId=o,e.targetTagName=a,e.policy=(c=e.policy)!==null&&c!==void 0?c:this.policy,this.factories.push(e)}freeze(){return this.proto=Object.create(null,this.descriptors),this}addTargetDescriptor(e,r,o){let n=this.descriptors;if(r==="r"||r==="h"||n[r])return;if(!n[e]){let i=e.lastIndexOf("."),c=e.substring(0,i),p=parseInt(e.substring(i+1),10);this.addTargetDescriptor(c,e,p)}let a=la[r];if(!a){let i=`_${r}`;la[r]=a={get(){var c;return(c=this[i])!==null&&c!==void 0?c:this[i]=this[e].childNodes[o]}}}n[r]=a}createView(e){let r=this.fragment.cloneNode(!0),o=Object.create(this.proto);o.r=r,o.h=e??_l;for(let n of this.nodeIds)Reflect.get(o,n);return new nt(r,this.factories,o)}};function pa(t,e,r,o,n,a=!1){let i=r.attributes,c=t.directives;for(let p=0,h=i.length;p<h;++p){let d=i[p],m=d.value,S=Mt.parse(m,c),$=null;S===null?a&&($=new he(fr(()=>m,t.policy)),ee.assignAspect($,d.name)):$=Tr.aggregate(S,t.policy),$!==null&&(r.removeAttributeNode(d),p--,h--,t.addFactory($,e,o,n,r.tagName))}}function Vl(t,e,r,o,n){let a=Mt.parse(e.textContent,t.directives);if(a===null)return Se.node=e.nextSibling,Se.index=n+1,Se;let i,c=i=e;for(let p=0,h=a.length;p<h;++p){let d=a[p];if(p!==0&&(n++,o=ua(r,n),i=c.parentNode.insertBefore(document.createTextNode(""),c.nextSibling)),Z(d))i.textContent=d;else{if(ee.assignAspect(d),d instanceof he){let m=document.createComment("");i.parentNode.replaceChild(m,i),i=m}else i.textContent=" ";t.addFactory(d,r,o,n,null)}c=i}return Se.index=n+1,Se.node=c.nextSibling,Se}function ha(t,e,r){let o=0,n=e.firstChild;for(;n;){let a=jl(t,r,n,o);n=a.node,o=a.index}}function jl(t,e,r,o){let n=ua(e,o);switch(r.nodeType){case 1:pa(t,e,r,n,o),ha(t,r,n);break;case 3:return Vl(t,r,e,n,o);case 8:{let a=Mt.parse(r.data,t.directives);a!==null&&t.addFactory(Tr.aggregate(a),e,n,o,null);break}}return Se.index=o+1,Se.node=r.nextSibling,Se}function Wl(t,e){if(!t||t.nodeType!==8&&t.nodeType!==3)return!1;let r=Mt.parse(t.data,e);return r!==null&&(t.nodeType===8||!Z(r[0]))}var da="TEMPLATE",Tr={compile(t,e,r=De.policy){let o;if(Z(t)){o=document.createElement(da),o.innerHTML=r.createHTML(t);let i=o.content.firstElementChild;i!==null&&i.tagName===da&&(o=i)}else o=t;!o.content.firstChild&&!o.content.lastChild&&o.content.appendChild(document.createComment(""));let n=document.adoptNode(o.content),a=new _o(n,e,r);return pa(a,"",o,"h",0,!0),(Wl(n.firstChild,e)||n.childNodes.length===1&&Object.keys(e).length>0)&&n.insertBefore(document.createComment(""),n.firstChild),ha(a,n,"r"),Se.node=null,a.freeze()},setDefaultStrategy(t){this.compile=t},aggregate(t,e=De.policy){if(t.length===1)return t[0];let r,o=!1,n,a=t.length,i=t.map(h=>Z(h)?()=>h:(r=h.sourceAspect||r,o=o||h.dataBinding.isVolatile,n=n||h.dataBinding.policy,h.dataBinding.evaluate)),c=(h,d)=>{let m="";for(let S=0;S<a;++S)m+=i[S](h,d);return m},p=new he(gr(c,n??e,o));return ee.assignAspect(p,r),p}};var Wt=class extends ot{bind(e){e.source[this.options]=e.targets[this.targetNodeId]}};ee.define(Wt);var V=t=>new Wt(t);var Gl=/([ \x09\x0a\x0c\x0d])([^\0-\x1F\x7F-\x9F "'>=/]+)([ \x09\x0a\x0c\x0d]*=[ \x09\x0a\x0c\x0d]*(?:[^ \x09\x0a\x0c\x0d"'`<>=]*|"[^"]*|'[^']*))$/,Xl=Object.create(null),fe=class{constructor(e,r=Xl){this.html=e,this.factories=r}createHTML(e){let r=this.factories;for(let o in r)e(r[o]);return this.html}};fe.empty=new fe("");ee.define(fe);function ql(t,e,r,o=ee.getForInstance(t)){if(o.aspected){let n=Gl.exec(e);n!==null&&ee.assignAspect(t,n[2])}return t.createHTML(r)}var Gt=class t{constructor(e,r={},o){this.policy=o,this.result=null,this.html=e,this.factories=r}compile(){return this.result===null&&(this.result=Tr.compile(this.html,this.factories,this.policy)),this.result}inline(){return new fe(Z(this.html)?this.html:this.html.innerHTML,this.factories)}withPolicy(e){if(this.result)throw _.error(E.cannotSetTemplatePolicyAfterCompilation);if(this.policy)throw _.error(E.onlySetTemplatePolicyOnce);return this.policy=e,this}render(e,r,o){let n=this.create(o);return n.bind(e),n.appendTo(r),n}create(e){return this.compile().createView(e)}static create(e,r,o){let n="",a=Object.create(null),i=c=>{var p;let h=(p=c.id)!==null&&p!==void 0?p:c.id=Et();return a[h]=c,h};for(let c=0,p=e.length-1;c<p;++c){let h=e[c],d=r[c],m;if(n+=h,ke(d))d=new he(gr(d));else if(d instanceof Ge)d=new he(d);else if(!(m=ee.getForInstance(d))){let S=d;d=new he(fr(()=>S))}n+=ql(d,h,i,m)}return new t(n+e[e.length-1],a,o)}};re(Gt);var P=((t,...e)=>{if(Array.isArray(t)&&Array.isArray(t.raw))return Gt.create(t,e);throw _.error(E.directCallToHTMLTagNotAllowed)});P.partial=t=>new fe(t);var fa="slotchange",Xt=class extends zt{observe(e){e.addEventListener(fa,this)}disconnect(e){e.removeEventListener(fa,this)}getNodes(e){return e.assignedNodes(this.options)}handleEvent(e){let r=e.currentTarget;this.updateTarget(this.getSource(r),this.computeNodes(r))}};ee.define(Xt);function Ue(t){return Z(t)&&(t={property:t}),new Xt(t)}var Ul=":host([hidden]){display:none}";function W(t){return`${Ul}:host{display:${t}}`}var Ke="var(--colorNeutralForeground1)",ga="var(--colorNeutralForeground1Hover)",ma="var(--colorNeutralForeground1Pressed)";var qt="var(--colorNeutralForeground2)",Hr="var(--colorNeutralForeground2Hover)",Ir="var(--colorNeutralForeground2Pressed)";var Vo="var(--colorNeutralForeground2BrandHover)",jo="var(--colorNeutralForeground2BrandPressed)";var Ye="var(--colorNeutralForeground3)",ba="var(--colorNeutralForeground3Hover)",va="var(--colorNeutralForeground3Pressed)";var Or="var(--colorNeutralForeground4)";var ge="var(--colorNeutralForegroundDisabled)",ya="var(--colorBrandForegroundLink)",ka="var(--colorBrandForegroundLinkHover)",xa="var(--colorBrandForegroundLinkPressed)";var Sa="var(--colorNeutralForeground2Link)",Ba="var(--colorNeutralForeground2LinkHover)",wa="var(--colorNeutralForeground2LinkPressed)";var Dr="var(--colorNeutralForegroundOnBrand)",Qe="var(--colorNeutralForegroundInverted)",Na="var(--colorNeutralForegroundInvertedHover)",$a="var(--colorNeutralForegroundInvertedPressed)";var te="var(--colorNeutralBackground1)",Lr="var(--colorNeutralBackground1Hover)",Er="var(--colorNeutralBackground1Pressed)";var Ut="var(--colorNeutralBackground3)";var Mr="var(--colorNeutralBackground6)";var Pa="var(--colorNeutralBackgroundInverted)";var Fa="var(--colorSubtleBackground)",Aa="var(--colorSubtleBackgroundHover)",Ca="var(--colorSubtleBackgroundPressed)";var U="var(--colorTransparentBackground)",Wo="var(--colorTransparentBackgroundHover)",Go="var(--colorTransparentBackgroundPressed)";var Be="var(--colorNeutralBackgroundDisabled)";var Ta="var(--colorBrandBackground)",Ha="var(--colorBrandBackgroundHover)",Ia="var(--colorBrandBackgroundPressed)";var Ee="var(--colorCompoundBrandBackground)",it="var(--colorCompoundBrandBackgroundHover)",st="var(--colorCompoundBrandBackgroundPressed)";var me="var(--colorNeutralStrokeAccessible)",Me="var(--colorNeutralStrokeAccessibleHover)",ze="var(--colorNeutralStrokeAccessiblePressed)";var lt="var(--colorNeutralStroke1)",kt="var(--colorNeutralStroke1Hover)",xt="var(--colorNeutralStroke1Pressed)";var we="var(--colorCompoundBrandStroke)",Oa="var(--colorCompoundBrandStrokeHover)",zr="var(--colorCompoundBrandStrokePressed)",K="var(--colorNeutralStrokeDisabled)";var Y="var(--colorTransparentStroke)",St="var(--colorTransparentStrokeInteractive)";var Da="var(--colorStrokeFocus1)",se="var(--colorStrokeFocus2)";var La="var(--colorPaletteRedBackground3)";var Ea="var(--colorPaletteRedBorder2)";var Ma="var(--colorPaletteGreenBackground3)";var za="var(--colorPaletteDarkOrangeBackground3)";var Bt="var(--borderRadiusNone)",ct="var(--borderRadiusSmall)",j="var(--borderRadiusMedium)",Ra="var(--borderRadiusLarge)";var wt="var(--borderRadiusCircular)",T="var(--fontFamilyBase)";var Xo="var(--fontSizeBase100)",Je="var(--fontSizeBase200)",be="var(--fontSizeBase300)",Re="var(--fontSizeBase400)",Rr="var(--fontSizeBase500)",_r="var(--fontSizeBase600)",_a="var(--fontSizeHero700)",Va="var(--fontSizeHero800)",ja="var(--fontSizeHero900)",Wa="var(--fontSizeHero1000)",ae="var(--fontWeightRegular)";var le="var(--fontWeightSemibold)",Vr="var(--fontWeightBold)",qo="var(--lineHeightBase100)",Ne="var(--lineHeightBase200)",$e="var(--lineHeightBase300)",Pe="var(--lineHeightBase400)",Ga="var(--lineHeightBase500)",Xa="var(--lineHeightBase600)",qa="var(--lineHeightHero700)",Ua="var(--lineHeightHero800)",Ka="var(--lineHeightHero900)",Ya="var(--lineHeightHero1000)",jr="var(--shadow2)",Wr="var(--shadow4)";var Qa="var(--shadow16)";var D="var(--strokeWidthThin)",ve="var(--strokeWidthThick)";var de="var(--spacingHorizontalXXS)",_e="var(--spacingHorizontalXS)",Fe="var(--spacingHorizontalSNudge)",Nt="var(--spacingHorizontalS)",Gr="var(--spacingHorizontalMNudge)",$t="var(--spacingHorizontalM)",Ja="var(--spacingHorizontalL)";var Kt="var(--spacingVerticalXS)",Uo="var(--spacingVerticalSNudge)",Ko="var(--spacingVerticalS)";var Xr="var(--durationUltraFast)",Za="var(--durationFaster)";var Pt="var(--durationNormal)";var qr="var(--curveAccelerateMid)";var Ur="var(--curveDecelerateMid)";var Kr="var(--curveEasyEase)";var Kl=(t=":focus-visible")=>y`
  ${W("inline-flex")}

  :host {
    --icon-spacing: ${Fe};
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
    background-color: ${te};
    color: ${Ke};
    border: ${D} solid ${lt};
    padding: 0 ${$t};
    min-width: 96px;
    border-radius: ${j};
    font-size: ${be};
    font-family: ${T};
    font-weight: ${le};
    line-height: ${$e};
    transition-duration: ${Za};
    transition-property: background, border, color;
    transition-timing-function: ${Kr};
    cursor: pointer;
    user-select: none;
  }

  .content {
    display: inherit;
  }

  :host(:hover) {
    background-color: ${Lr};
    color: ${ga};
    border-color: ${kt};
  }

  :host(:hover:active) {
    background-color: ${Er};
    border-color: ${xt};
    color: ${ma};
    outline-style: none;
  }

  :host(${t}) {
    border-color: ${Y};
    outline: ${ve} solid ${Y};
    box-shadow: ${Wr}, 0 0 0 2px ${se};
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
    --icon-spacing: ${_e};
    min-height: 24px;
    min-width: 64px;
    padding: 0 ${Nt};
    border-radius: ${ct};
    font-size: ${Je};
    line-height: ${Ne};
    font-weight: ${ae};
  }

  :host([size='small'][icon-only]) {
    min-width: 24px;
    max-width: 24px;
  }

  :host([size='large']) {
    min-height: 40px;
    border-radius: ${Ra};
    padding: 0 ${Ja};
    font-size: ${Re};
    line-height: ${Pe};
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
    border-radius: ${wt};
  }

  :host(:is([shape='square'], [shape='square']${t})) {
    border-radius: ${Bt};
  }

  :host([appearance='primary']) {
    background-color: ${Ta};
    color: ${Dr};
    border-color: transparent;
  }

  :host([appearance='primary']:hover) {
    background-color: ${Ha};
  }

  :host([appearance='primary']:is(:hover, :hover:active):not(${t})) {
    border-color: transparent;
  }

  :host([appearance='primary']:is(:hover, :hover:active)) {
    color: ${Dr};
  }

  :host([appearance='primary']:hover:active) {
    background-color: ${Ia};
  }

  :host([appearance='primary']${t}) {
    border-color: ${Dr};
    box-shadow: ${jr}, 0 0 0 2px ${se};
  }

  :host([appearance='outline']) {
    background-color: ${U};
  }

  :host([appearance='outline']:hover) {
    background-color: ${Wo};
  }

  :host([appearance='outline']:hover:active) {
    background-color: ${Go};
  }

  :host([appearance='subtle']) {
    background-color: ${Fa};
    color: ${qt};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover) {
    background-color: ${Aa};
    color: ${Hr};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover:active) {
    background-color: ${Ca};
    color: ${Ir};
    border-color: transparent;
  }

  :host([appearance='subtle']:hover) ::slotted(svg) {
    fill: ${Vo};
  }

  :host([appearance='subtle']:hover:active) ::slotted(svg) {
    fill: ${jo};
  }

  :host([appearance='transparent']) {
    background-color: ${U};
    color: ${qt};
  }

  :host([appearance='transparent']:hover) {
    background-color: ${Wo};
    color: ${Vo};
  }

  :host([appearance='transparent']:hover:active) {
    background-color: ${Go};
    color: ${jo};
  }

  :host(:is([appearance='transparent'], [appearance='transparent']:is(:hover, :active))) {
    border-color: transparent;
  }
`,Yl=Kl(),ei=y`
  ${Yl}

  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable])),
  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable]):hover),
  :host(:is(:disabled, [disabled], [disabled-focusable], [appearance]:disabled, [appearance][disabled], [appearance][disabled-focusable]):hover:active) {
    background-color: ${Be};
    border-color: ${K};
    color: ${ge};
    cursor: not-allowed;
  }

  :host([appearance='primary']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='primary']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    border-color: transparent;
  }

  :host([appearance='outline']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='outline']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    background-color: ${U};
  }

  :host([appearance='subtle']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='subtle']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    background-color: ${U};
    border-color: transparent;
  }

  :host([appearance='transparent']:is(:disabled, [disabled], [disabled-focusable])),
  :host([appearance='transparent']:is(:disabled, [disabled], [disabled-focusable]):is(:hover, :hover:active)) {
    border-color: transparent;
    background-color: ${U};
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
`;function ue(t){return t?typeof t=="string"?new fe(t):"inline"in t?t.inline():t:fe.empty}var Ft=class{};function Yr(t){return P` <slot name="end" ${V("end")}>${ue(t.end)}</slot> `.inline()}function At(t){return P` <slot name="start" ${V("start")}>${ue(t.start)}</slot> `.inline()}function Ql(t={}){return P`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @keypress="${(e,r)=>e.keypressHandler(r.event)}"
    >
      ${At(t)}
      <span class="content" part="content">
        <slot ${Ue("defaultSlottedContent")}></slot>
      </span>
      ${Yr(t)}
    </template>
  `}var ti=Ql();var ri={name:cn,registry:k.registry,styles:ei,template:ti};function Qr(t,...e){let r=gt.locate(t);e.forEach(o=>{Object.getOwnPropertyNames(o.prototype).forEach(a=>{a!=="constructor"&&Object.defineProperty(t.prototype,a,Object.getOwnPropertyDescriptor(o.prototype,a))}),gt.locate(o).forEach(a=>r.push(a))})}function l(t,e,r,o){var n=arguments.length,a=n<3?e:o===null?o=Object.getOwnPropertyDescriptor(e,r):o,i;if(typeof Reflect=="object"&&typeof Reflect.decorate=="function")a=Reflect.decorate(t,e,r,o);else for(var c=t.length-1;c>=0;c--)(i=t[c])&&(a=(n<3?i(a):n>3?i(e,r,a):i(e,r))||a);return n>3&&a&&Object.defineProperty(e,r,a),a}function Ze(t){let e=t.ownerDocument;t?.isConnected&&t?.hasAttribute("autofocus")&&t?.checkVisibility?.({contentVisibilityAuto:!0,visibilityProperty:!0})&&[null,t,e.body,e.documentElement].includes(e.activeElement)&&O.enqueue(()=>{t.focus()})}var Q=class extends X{disabledChanged(){this.setTabIndex()}disabledFocusableChanged(e,r){this.elementInternals&&(this.elementInternals.ariaDisabled=`${!!r}`)}get form(){return this.elementInternals.form}static{this.formAssociated=!0}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}typeChanged(e,r){r!==Ot.submit&&(this.formSubmissionFallbackControl?.remove(),this.shadowRoot?.querySelector('slot[name="internal"]')?.remove())}clickHandler(e){if(e&&this.disabledFocusable){e.stopImmediatePropagation();return}return this.press(),!0}connectedCallback(){super.connectedCallback(),this.elementInternals.ariaDisabled=`${!!this.disabledFocusable}`,this.setTabIndex(),Ze(this)}constructor(){super(),this.disabledFocusable=!1,this.elementInternals=this.attachInternals(),this.elementInternals.role="button"}createAndInsertFormSubmissionFallbackControl(){let e=this.formSubmissionFallbackControlSlot??document.createElement("slot");e.setAttribute("name","internal"),this.shadowRoot?.appendChild(e),this.formSubmissionFallbackControlSlot=e;let r=this.formSubmissionFallbackControl??document.createElement("button");r.style.display="none",r.setAttribute("type","submit"),r.setAttribute("slot","internal"),this.formNoValidate&&r.toggleAttribute("formnovalidate",!0),this.elementInternals.form?.id&&r.setAttribute("form",this.elementInternals.form.id),this.name&&r.setAttribute("name",this.name),this.value&&r.setAttribute("value",this.value),this.formAction&&r.setAttribute("formaction",this.formAction??""),this.formEnctype&&r.setAttribute("formenctype",this.formEnctype??""),this.formMethod&&r.setAttribute("formmethod",this.formMethod??""),this.formTarget&&r.setAttribute("formtarget",this.formTarget??""),this.append(r),this.formSubmissionFallbackControl=r}formDisabledCallback(e){this.disabled=e}keypressHandler(e){if(e&&this.disabledFocusable){e.stopImmediatePropagation();return}if(e.key==="Enter"||e.key===" "){this.click();return}return!0}press(){switch(this.type){case Ot.reset:{this.resetForm();break}case Ot.submit:{this.submitForm();break}}}resetForm(){this.elementInternals.form?.reset()}setTabIndex(){if(this.disabled){this.removeAttribute("tabindex");return}this.tabIndex=Number(this.getAttribute("tabindex")??0)<0?-1:0}submitForm(){if(!(!this.elementInternals.form||this.disabled||this.type!==Ot.submit)){if(!this.name&&!this.formAction&&!this.formEnctype&&!this.formAttribute&&!this.formMethod&&!this.formNoValidate&&!this.formTarget){this.elementInternals.form.requestSubmit();return}try{this.elementInternals.setFormValue(this.value??""),this.elementInternals.form.requestSubmit(this)}catch{this.createAndInsertFormSubmissionFallbackControl(),this.elementInternals.setFormValue(null),this.elementInternals.form.requestSubmit(this.formSubmissionFallbackControl)}}}};l([B],Q.prototype,"defaultSlottedContent",void 0);l([u({mode:"boolean"})],Q.prototype,"disabled",void 0);l([u({attribute:"disabled-focusable",mode:"boolean"})],Q.prototype,"disabledFocusable",void 0);l([u({attribute:"formaction"})],Q.prototype,"formAction",void 0);l([u({attribute:"form"})],Q.prototype,"formAttribute",void 0);l([u({attribute:"formenctype"})],Q.prototype,"formEnctype",void 0);l([u({attribute:"formmethod"})],Q.prototype,"formMethod",void 0);l([u({attribute:"formnovalidate",mode:"boolean"})],Q.prototype,"formNoValidate",void 0);l([u({attribute:"formtarget"})],Q.prototype,"formTarget",void 0);l([u],Q.prototype,"name",void 0);l([u],Q.prototype,"type",void 0);l([u],Q.prototype,"value",void 0);var Yt=class extends Q{};Qr(Yt,Ft);Yt.define(ri);var oi=`${k.prefix}-checkbox`;var Yo=CSS.supports("anchor-name: --a"),ah="anchor"in HTMLElement.prototype,Qo=CSS.supports("selector(:state(g))");var ni=new Map;function F(t){return ni.get(t)??ni.set(t,Qo?`:state(${t})`:`[state--${t}]`).get(t)}function M(t,e,r){if(!(!e||!t)){if(!Qo){t.shadowRoot.host.toggleAttribute(`state--${e}`,r);return}if(r??!t.states.has(e)){t.states.add(e);return}t.states.delete(e)}}var dh=F("active"),uh=F("bad-input"),A=F("checked"),ph=F("custom-error"),ai=F("description"),hh=F("disabled"),v=":is([disabled], :disabled)",fh=F("error"),ii=F("flip-block"),si=F("focus-visible"),gh=F("has-message"),et=F("indeterminate"),dt=F("multiple"),li=F("open"),mh=F("pattern-mismatch"),ci=F("placeholder-shown"),bh=F("pressed"),vh=F("range-overflow"),yh=F("range-underflow"),kh=F("required"),Jr=F("selected"),xh=F("step-mismatch"),Sh=F("submenu"),Bh=F("too-long"),wh=F("too-short"),Nh=F("type-mismatch"),$h=F("user-invalid"),Ph=F("valid"),Fh=F("value-missing");var di=y`
  ${W("inline-flex")}

  :host {
    --size: 16px;
    background-color: ${te};
    border-radius: ${ct};
    border: ${D} solid ${me};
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
    border-color: ${Me};
  }

  :host(:active) {
    border-color: ${ze};
  }

  :host(${A}:hover) {
    background-color: ${it};
    border-color: ${Oa};
  }

  :host(${A}:active) {
    background-color: ${st};
    border-color: ${zr};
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
    border: ${ve} solid ${Y};
    border-radius: ${j};
  }

  :host(:not([slot='input']):focus-visible)::after {
    border-color: ${se};
  }

  .indeterminate-indicator,
  .checked-indicator {
    color: ${Qe};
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
  :host(${et}) {
    border-color: ${we};
  }

  :host(${A}),
  :host(${et}) .indeterminate-indicator {
    background-color: ${Ee};
  }

  :host(${et}) .indeterminate-indicator {
    border-radius: ${ct};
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
    border-radius: ${wt};
  }

  :host(${v}),
  :host(${v}${A}) {
    background-color: ${Be};
    border-color: ${K};
  }

  :host(${v}) {
    cursor: unset;
  }

  :host(${v}${et}) .indeterminate-indicator {
    background-color: ${K};
  }

  :host(${v}${A}) .checked-indicator {
    color: ${K};
  }

  @media (forced-colors: active) {
    :host {
      border-color: FieldText;
    }

    :host(:not([slot='input']:focus-visible))::after {
      border-color: Canvas;
    }

    :host(:not(${v}):hover),
    :host(${A}:not(${v}):hover),
    :host(:not([slot='input']):focus-visible)::after {
      border-color: Highlight;
    }

    .indeterminate-indicator,
    .checked-indicator {
      color: HighlightText;
    }

    :host(${A}),
    :host(${et}) .indeterminate-indicator {
      background-color: FieldText;
    }

    :host(${A}:not(${v}):hover),
    :host(${et}:not(${v}):hover) .indeterminate-indicator {
      background-color: Highlight;
    }

    :host(${v}) {
      border-color: GrayText;
    }

    :host(${v}${et}) .indeterminate-indicator {
      background-color: GrayText;
    }

    :host(${v}),
    :host(${v}${A}) .checked-indicator {
      color: GrayText;
    }
  }
`;var Jl=P.partial(`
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
`),Zl=P.partial(`
    <span class="indeterminate-indicator"></span>
`);function ec(t={}){return P`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @input="${(e,r)=>e.inputHandler(r.event)}"
      @keydown="${(e,r)=>e.keydownHandler(r.event)}"
      @keyup="${(e,r)=>e.keyupHandler(r.event)}"
    >
      <slot name="checked-indicator">${ue(t.checkedIndicator)}</slot>
      <slot name="indeterminate-indicator">${ue(t.indeterminateIndicator)}</slot>
    </template>
  `}var ui=ec({checkedIndicator:Jl,indeterminateIndicator:Zl});var pi={name:oi,registry:k.registry,styles:di,template:ui};var ce=class extends X{constructor(){super(...arguments),this.initialValue="on",this._keydownPressed=!1,this.dirtyChecked=!1,this.elementInternals=this.attachInternals(),this._validationFallbackMessage="",this._value=this.initialValue}get checked(){return b.track(this,"checked"),!!this._checked}set checked(e){this._checked=e,this.setFormValue(e?this.value:null),this.setValidity(),this.setAriaChecked(),M(this.elementInternals,"checked",e),b.notify(this,"checked")}disabledChanged(e,r){this.disabled?this.removeAttribute("tabindex"):this.tabIndex=Number(this.getAttribute("tabindex")??0)<0?-1:0,this.elementInternals.ariaDisabled=this.disabled?"true":"false",M(this.elementInternals,"disabled",this.disabled)}disabledAttributeChanged(e,r){this.disabled=!!r}initialCheckedChanged(e,r){this.dirtyChecked||(this.checked=!!r)}initialValueChanged(e,r){this._value=r}requiredChanged(e,r){this.elementInternals&&(this.setValidity(),this.elementInternals.ariaRequired=this.required?"true":"false")}get form(){return this.elementInternals.form}static{this.formAssociated=!0}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}get validationMessage(){if(this.elementInternals?.validationMessage)return this.elementInternals.validationMessage;if(!this._validationFallbackMessage){let e=document.createElement("input");e.type="checkbox",e.required=!0,e.checked=!1,this._validationFallbackMessage=e.validationMessage}return this._validationFallbackMessage}get validity(){return this.elementInternals.validity}get value(){return b.track(this,"value"),this._value}set value(e){this._value=e,this.elementInternals&&(this.setFormValue(e),this.setValidity()),b.notify(this,"value")}get willValidate(){return this.elementInternals.willValidate}checkValidity(){return this.elementInternals.checkValidity()}clickHandler(e){if(this.disabled)return;this.dirtyChecked=!0;let r=this.checked;return this.toggleChecked(),r!==this.checked&&(this.$emit("change"),this.$emit("input")),!0}connectedCallback(){super.connectedCallback(),this.disabled=!!this.disabledAttribute,this.setAriaChecked(),this.setValidity(),Ze(this)}inputHandler(e){return this.setFormValue(this.value),this.setValidity(),!0}keydownHandler(e){if(e.key!==" ")return!0;this._keydownPressed=!0}keyupHandler(e){if(!this._keydownPressed||e.key!==" ")return!0;this._keydownPressed=!1,this.click()}formResetCallback(){this.checked=this.initialChecked??!1,this.dirtyChecked=!1,this.setValidity()}reportValidity(){return this.elementInternals.reportValidity()}setAriaChecked(e=this.checked){this.elementInternals&&(this.elementInternals.ariaChecked=e?"true":"false")}setFormValue(e,r){this.elementInternals?.setFormValue(e,e??r)}setCustomValidity(e){this.elementInternals.setValidity({customError:!0},e),this.setValidity()}setValidity(e,r,o){if(this.elementInternals){if(this.disabled||!this.required){this.elementInternals.setValidity({});return}this.elementInternals.setValidity({valueMissing:!!this.required&&!this.checked,...e},r??this.validationMessage,o)}}toggleChecked(e=!this.checked){this.checked=e}};l([B],ce.prototype,"disabled",void 0);l([u({attribute:"disabled",mode:"boolean"})],ce.prototype,"disabledAttribute",void 0);l([u({attribute:"form"})],ce.prototype,"formAttribute",void 0);l([u({attribute:"checked",mode:"boolean"})],ce.prototype,"initialChecked",void 0);l([u({attribute:"value",mode:"fromView"})],ce.prototype,"initialValue",void 0);l([u],ce.prototype,"name",void 0);l([u({mode:"boolean"})],ce.prototype,"required",void 0);var Qt=class extends ce{indeterminateChanged(e,r){this.setAriaChecked(),M(this.elementInternals,"indeterminate",r)}constructor(){super(),this.elementInternals.role="checkbox"}setAriaChecked(e=this.checked){if(this.indeterminate){this.elementInternals.ariaChecked="mixed";return}super.setAriaChecked(e)}toggleChecked(e=!this.checked){this.indeterminate=!1,super.toggleChecked(e)}};l([B],Qt.prototype,"indeterminate",void 0);Qt.define(pi);var Zr={combobox:"combobox",dropdown:"dropdown",select:"select"},hi=`${k.prefix}-dropdown`;var eo=y.partial`
  font-family: ${T};
  font-size: ${be};
  line-height: ${$e};
  font-weight: ${ae};
`,af=y.partial`
  font-family: ${T};
  font-size: ${be};
  line-height: ${$e};
  font-weight: ${le};
`,sf=y.partial`
  font-family: ${T};
  font-size: ${be};
  line-height: ${$e};
  font-weight: ${Vr};
`,fi=y.partial`
  font-family: ${T};
  font-size: ${Re};
  line-height: ${Pe};
  font-weight: ${ae};
`,to=y.partial`
  font-family: ${T};
  font-size: ${Je};
  line-height: ${Ne};
  font-weight: ${ae};
`,lf=y.partial`
  font-family: ${T};
  font-size: ${Je};
  line-height: ${Ne};
  font-weight: ${le};
`,cf=y.partial`
  font-family: ${T};
  font-size: ${Je};
  line-height: ${Ne};
  font-weight: ${Vr};
`,df=y.partial`
  font-family: ${T};
  font-size: ${Xo};
  line-height: ${qo};
  font-weight: ${ae};
`,uf=y.partial`
  font-family: ${T};
  font-size: ${Xo};
  line-height: ${qo};
  font-weight: ${le};
`,pf=y.partial`
  font-family: ${T};
  font-size: ${Rr};
  line-height: ${Ga};
  font-weight: ${le};
`,hf=y.partial`
  font-family: ${T};
  font-size: ${Re};
  line-height: ${Pe};
  font-weight: ${le};
`,ff=y.partial`
  font-family: ${T};
  font-size: ${Re};
  line-height: ${Pe};
  font-weight: ${Vr};
`,gf=y.partial`
  font-family: ${T};
  font-size: ${Va};
  line-height: ${Ua};
  font-weight: ${le};
`,mf=y.partial`
  font-family: ${T};
  font-size: ${_a};
  line-height: ${qa};
  font-weight: ${le};
`,bf=y.partial`
  font-family: ${T};
  font-size: ${_r};
  line-height: ${Xa};
  font-weight: ${le};
`,vf=y.partial`
  font-family: ${T};
  font-size: ${ja};
  line-height: ${Ka};
  font-weight: ${le};
`,yf=y.partial`
  font-family: ${T};
  font-size: ${Wa};
  line-height: ${Ya};
  font-weight: ${le};
`;var gi=y`
  ${W("inline-flex")}

  :host {
    --_indicator-size: 20px;
    --_placeholder-color: ${Or};
    --_initial-display: attr(initial-display raw-string, attr(placeholder raw-string, none));

    box-sizing: border-box;
    color: ${Ke};
    cursor: pointer;
  }

  :host(${ci}) {
    color: var(--_placeholder-color);
  }

  .control {
    --control-border-color: ${lt};
    appearance: none;
    background-color: ${te};
    border-radius: ${j};
    border: ${D} solid ${Y};
    box-shadow: inset 0 0 0 ${D} var(--control-border-color);
    box-sizing: border-box;
    color: inherit;
    column-gap: ${de};
    display: inline-grid;
    grid-template-columns: 1fr var(--_indicator-size);
    justify-content: space-between;
    min-width: 160px;
    overflow: hidden;
    padding: ${Uo} ${Gr};
    white-space: normal;
    position: relative;
    text-align: start;
    width: 100%;
    z-index: 1;
    ${eo}
  }

  :host([size='small']) .control {
    column-gap: ${de};
    padding: ${Kt} ${Fe};
    ${to}
  }

  :host([size='large']) .control {
    column-gap: ${Nt};
    padding: ${Ko} ${$t};
    ${fi}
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
    color: ${Ye};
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
    background-color: ${me};
    height: ${D};
  }

  .control::after {
    background-color: ${we};
    height: ${ve};
    scale: 0 1;
    transition: scale ${Xr} ${Ur};
  }

  /**
  * focus-ring style uses lingering :focus-within selector due to platform limitations
  * TODO: Convert selector to \`:host(:has(:focus-visible)) .control\` when browser support increases
  * ISSUE: https://issues.chromium.org/issues/40062355
  */
  :host(:where(:focus-within)) .control {
    border-radius: ${j};
    box-shadow: inset 0 0 0 1px ${Da};
    outline: ${ve} solid ${se};
  }

  :host(:where(${li}, :focus-within)) .control::after {
    scale: 1 1;
    transition-duration: ${Pt};
    transition-timing-function: ${qr};
  }

  :host([appearance='transparent']) .control {
    --control-border-color: ${St};
    background-color: ${U};
    border-radius: ${Bt};
  }

  .control:hover {
    --control-border-color: ${kt};
  }

  .control:hover::before {
    background-color: ${Me};
  }

  .control:hover::after {
    background-color: ${it};
  }

  .control:active {
    --control-border-color: ${xt};
  }

  .control:active::before {
    background-color: ${ze};
  }

  .control:active::after {
    background-color: ${st};
  }

  :host([appearance='transparent']) .control:is(:hover, :active) {
    --control-border-color: ${St};
  }

  :host([appearance='transparent']) .control:hover::after {
    background-color: ${we};
  }

  :host([appearance='filled-darker']) .control {
    background-color: ${Ut};
  }

  :host(:where([appearance='filled-lighter'], [appearance='filled-darker'])) .control {
    --control-border-color: ${Y};
  }

  :host(:where([appearance='filled-lighter'], [appearance='filled-darker'])) .control:is(:hover, :active) {
    --control-border-color: ${Y};
  }

  :host(:where([appearance='filled-lighter'], [appearance='filled-darker'])) .control::before {
    background-color: initial;
  }

  :host(:where([appearance='filled-lighter'], [appearance='filled-darker'])) .control:is(:hover, :active)::after {
    background-color: ${we};
  }

  :host(${v}),
  :host(${v}) ::slotted(:where(button, input)) {
    cursor: not-allowed;
  }

  :host(${v}) .control::before,
  :host(${v}) .control::after {
    content: none;
  }

  :host(${v}) .control:is(*, :active, :hover),
  :host(${v}) :where(slot[name='indicator'] > *, ::slotted([slot='indicator'])) {
    --control-border-color: ${K};
    background-color: ${Be};
    color: ${ge};
  }

  ::slotted(:not([slot]):not([popover])),
  ::slotted([popover]:not(:popover-open)) {
    display: none;
  }

  @supports not (anchor-name: --anchor) {
    :host {
      --listbox-max-height: 50vh;
      --margin-offset: calc(${$e} + (${Uo} * 2) + ${D});
    }

    :host([size='small']) {
      --margin-offset: calc(${Ne} + (${Kt} * 2) + ${D});
    }

    :host([size='large']) {
      --margin-offset: calc(${Pe} + (${Ko} * 2) + ${D});
    }
  }

  @media (forced-colors: active) {
    :host(${v}) .control {
      border-color: GrayText;
    }
    :host(${v}) :where(slot[name='indicator'] > *, ::slotted([slot='indicator'])) {
      color: GrayText;
    }
  }
`;var tc=P`
  <svg class="chevron-down-20-regular" aria-hidden="true" slot="indicator" viewBox="0 0 20 20" ${V("indicator")}>
    <path
      d="M15.85 7.65a.5.5 0 0 1 0 .7l-5.46 5.49a.55.55 0 0 1-.78 0L4.15 8.35a.5.5 0 1 1 .7-.7L10 12.8l5.15-5.16a.5.5 0 0 1 .7 0"
      fill="currentColor"
    />
  </svg>
`,mi=P`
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
    ${V("control")}
  />
`,bi=P`
  <button
    aria-activedescendant="${t=>t.activeDescendant}"
    aria-controls="${t=>t.listbox?.id??null}"
    aria-expanded="${t=>!!t.open}"
    aria-haspopup="listbox"
    role="combobox"
    ?disabled="${t=>t.disabled}"
    type="button"
    slot="control"
    ${V("control")}
  >
    ${t=>t.displayValue}
  </button>
`;function rc(t={}){return P`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @focusout="${(e,r)=>e.focusoutHandler(r.event)}"
      @keydown="${(e,r)=>e.keydownHandler(r.event)}"
      @mousedown="${(e,r)=>e.mousedownHandler(r.event)}"
    >
      <div class="control">
        <slot name="control" ${V("controlSlot")}></slot>
        <slot name="indicator" ${V("indicatorSlot")}>${ue(t.indicator)}</slot>
      </div>
      <slot @slotchange="${(e,r)=>e.slotchangeHandler(r.event)}"></slot>
    </template>
  `}var vi=rc({indicator:tc});var yi={name:hi,registry:k.registry,styles:gi,template:vi};function Jo(t,e="-listbox"){return t?.nodeType!==Node.ELEMENT_NODE?!1:t.tagName.toLowerCase().endsWith(e)}var ki=`${k.prefix}-listbox`;function Ve(t,e="-option"){return t?.nodeType!==Node.ELEMENT_NODE?!1:t.tagName.toLowerCase().endsWith(e)}var xi=`${k.prefix}-option`;var Si={ltr:"ltr",rtl:"rtl"},Bi=t=>t.closest("[dir]")?.dir==="rtl"?Si.rtl:Si.ltr;function Zo(t){return t.closest("[lang]")?.lang??"en"}function wi(t,e){if("requestIdleCallback"in globalThis)return globalThis.requestIdleCallback(t,e);let r=Date.now();return setTimeout(()=>{t({didTimeout:e?.timeout?Date.now()-r>=e.timeout:!1,timeRemaining:()=>0})},e?.timeout??1)}function Jt(t,e,r){let o=r?.shallow??!1,n=r?.timeout??50,a=r?.idleCallback??!1,i=`${o?":scope > ":""}:not(:defined)`,c=p=>{if(t.querySelector(i)===null||p&&p.timeRemaining()<=0){a?wi(e,{timeout:n}):e();return}wi(c,{timeout:n})};c()}var oc=0;function ye(t="id-"){let e=`${t}${oc++}`;return document.getElementById(e)?ye(t):e}var z=class t extends X{static{this.elementIdentity="dropdown"}get activeDescendant(){if(this.open)return this.enabledOptions[this.activeIndex]?.id}activeIndexChanged(e,r){if(typeof r=="number"){let o=this.matches(":has(:focus-visible)")?r:-1;this.enabledOptions.forEach((n,a)=>{n.toggleAttribute("active",a===o)}),this.open&&this.enabledOptions[o]?.scrollIntoView({block:"nearest"})}}controlChanged(e,r){r&&(r.id=r.id||ye("input-"))}disabledChanged(e,r){this.listbox&&O.enqueue(()=>{this.options.forEach(o=>{o.disabled=o.disabledAttribute||this.disabled})})}get displayValue(){if(!this.$fastController.isConnected||!this.control||this.isCombobox&&this.multiple)return M(this.elementInternals,"placeholder-shown",!1),"";this.listFormatter=this.listFormatter??new Intl.ListFormat(Zo(this),{type:"conjunction",style:"narrow"});let e=this.listFormatter.format(this.selectedOptions.map(r=>r.text));return M(this.elementInternals,"placeholder-shown",!e),this.isCombobox?e:e||this.placeholder}listboxChanged(e,r){if(e&&b.getNotifier(this).unsubscribe(e),r){r.dropdown=this,r.popover="manual",r.tabIndex=-1;let o=b.getNotifier(this);if(o.subscribe(r),o.notify("multiple"),O.enqueue(()=>{this.options.forEach(n=>{n.disabled=n.disabledAttribute||this.disabled,n.name=this.name}),this.enabledOptions.filter(n=>n.defaultSelected).forEach((n,a)=>{n.selected=this.multiple||a===0}),this.setValidity()}),Yo){let n=this.style.getPropertyValue("anchor-name")||ye("--dropdown-anchor-");this.style.setProperty("anchor-name",n),this.listbox.style.setProperty("position-anchor",n)}}}multipleChanged(e,r){this.elementInternals.ariaMultiSelectable=r?"true":"false",M(this.elementInternals,"multiple",r),this.value=null}nameChanged(e,r){this.listbox&&O.enqueue(()=>{this.options.forEach(o=>{o.name=r})})}openChanged(e,r){M(this.elementInternals,"open",r),this.elementInternals.ariaExpanded=r?"true":"false",this.activeIndex=this.selectedIndex??-1,Yo||this.anchorPositionFallback(r)}typeChanged(e,r){this.$fastController.isConnected&&this.insertControl()}get enabledOptions(){return this.listbox?.enabledOptions??Array.from(this.querySelectorAll("*")).filter(e=>Ve(e)&&!e.disabled)}static{this.formAssociated=!0}get freeformOption(){return this.enabledOptions.find(e=>e.freeform)}get isCombobox(){return this.type===Zr.combobox}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}get options(){return this.listbox?.options??Array.from(this.querySelectorAll("*")).filter(e=>Ve(e))}get selectedIndex(){return this.enabledOptions.findIndex(e=>e.selected)??-1}get selectedOptions(){return this.listbox?.selectedOptions??[]}get validationMessage(){if(this.elementInternals.validationMessage)return this.elementInternals.validationMessage;if(!this._validationFallbackMessage){let e=document.createElement("input");e.type="radio",e.name="validation-message-fallback",e.required=!0,e.checked=!1,this._validationFallbackMessage=e.validationMessage}return!this.disabled&&this.required&&this.listbox.selectedOptions.length===0?this._validationFallbackMessage:""}get validity(){return this.elementInternals.validity}get value(){return b.notify(this,"value"),this.enabledOptions.find(e=>e.selected)?.value??null}set value(e){this.multiple||(this.selectOption(this.enabledOptions.findIndex(r=>r.value===e)),b.track(this,"value"))}get willValidate(){return this.elementInternals.willValidate}changeHandler(e){if(this===e.target)return!0;let r=this.isCombobox?this.enabledOptions.findIndex(o=>o.text===this.control.value):this.enabledOptions.indexOf(e.target);return this.selectOption(r,!0),!0}checkValidity(){return this.elementInternals.checkValidity()}clickHandler(e){if(this.disabled)return;let r=e.target;if(this.focus(),(r===this.control||e.composedPath().includes(this.indicator))&&!this.isCombobox)return this.listbox.togglePopover(),!0;if(!this.open)return this.listbox.showPopover(),!0;if(Ve(r)){if(r.disabled)return;this.selectOption(this.enabledOptions.indexOf(r),!0),this.multiple||(this.isCombobox&&(this.control.value=r.text,this.updateFreeformOption()),this.listbox.hidePopover())}return!0}constructor(){super(),this.activeIndex=0,this.id=ye("dropdown-"),this.required=!1,this.type=Zr.dropdown,this.repositionListbox=()=>{this.frameId&&cancelAnimationFrame(this.frameId),this.frameId=requestAnimationFrame(()=>{let e=this.getBoundingClientRect(),r=window.innerWidth-e.right,o=e.left;this.listbox.style.minWidth=`${e.width}px`,this.listbox.style.top=`${e.top}px`,o+e.width>window.innerWidth||Bi(this)==="rtl"&&r-e.width>0?(this.listbox.style.right=`${r}px`,this.listbox.style.left="unset"):(this.listbox.style.left=`${o}px`,this.listbox.style.right="unset")})},this.elementInternals=this.attachInternals(),this._insertingControl=!1,this.searchTimeoutMs=500,this.searchString="",this.elementInternals.role="presentation"}filterOptions(e,r=this.enabledOptions){return this.listCollator||(this.listCollator=new Intl.Collator(Zo(this),{usage:"search",sensitivity:"base"})),r.filter(o=>this.listCollator.compare(o.text.substring(0,Math.min(o.text.length,e.length)),e)===0)}focus(e){this.disabled||this.control.focus(e)}focusoutHandler(e){let r=e.relatedTarget;return this.open&&!this.contains(r)&&this.listbox.togglePopover(),!0}formResetCallback(){this.enabledOptions.forEach((e,r)=>{if(this.multiple){e.selected=!!e.defaultSelected;return}if(!e.defaultSelected){e.selected=!1;return}this.selectOption(r)}),this.setValidity()}getEnabledIndexInBounds(e,r=this.enabledOptions.length||0){return r===0?-1:(e+r)%r}inputHandler(e){this.open||this.listbox.showPopover(),this.updateFreeformOption();let r=this.control.value,o=this.enabledOptions.indexOf(this.filterOptions(r)[0]??null);return this.activeIndex=o,!0}insertControl(){if(!this._insertingControl){if(this._insertingControl=!0,this.controlSlot?.assignedNodes().forEach(e=>this.removeChild(e)),this.type===Zr.combobox){mi.render(this,this);return}bi.render(this,this),this._insertingControl=!1}}handleSearchCharacter(e){let r=this.searchString===e.repeat(this.searchString.length);this.searchString+=e;let o=this.searchString.length>1?this.filterOptions(this.searchString):[],n=!1;if(!o.length&&r&&(o=this.filterOptions(e),n=!0),o.length){let a=this.enabledOptions[this.activeIndex],i=o.indexOf(a),c=n?o[this.getEnabledIndexInBounds(i+1,o.length)]:i>=0?a:o[0];this.activeIndex=this.enabledOptions.indexOf(c)}clearTimeout(this.searchTimeout),this.searchTimeout=setTimeout(()=>{this.searchString="",this.searchTimeout=void 0},this.searchTimeoutMs)}keydownHandler(e){let r=0;switch(e.key){case"ArrowUp":{e.preventDefault(),r=-1;break}case"ArrowDown":{e.preventDefault(),r=1;break}case" ":case"Enter":case"Tab":{if(e.key===" "){if(this.isCombobox)break;e.preventDefault()}if(this.open){if(this.selectOption(this.activeIndex,!0),this.multiple)break;return this.listbox.hidePopover(),e.key==="Tab"}this.listbox.showPopover();break}case"Escape":{this.activeIndex=this.multiple?0:this.selectedIndex,this.listbox.hidePopover();break}}if(!r)return!this.isCombobox&&e.key.length===1&&e.key!==" "&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&(this.open||this.listbox.showPopover(),this.handleSearchCharacter(e.key)),!0;if(!this.open){this.listbox.showPopover();return}let o=this.activeIndex;o+=r;let n=this.getEnabledIndexInBounds(o);return n===0&&this.freeformOption?.hidden&&(n=this.getEnabledIndexInBounds(o+r)),this.activeIndex=n,!0}mousedownHandler(e){if(!(this.disabled||e.target===this.control&&!this.isCombobox))return!Ve(e.target)}reportValidity(){return this.elementInternals.reportValidity()}selectOption(e=this.selectedIndex,r=!1){this.listbox.selectOption(e),this.control&&(this.control.value=this.displayValue),this.setValidity(),this.updateFreeformOption(),r&&this.$emit("change")}setValidity(e,r,o){if(!this.elementInternals)return;if(this.disabled||!this.required){this.elementInternals.setValidity({});return}let n=this.required&&this.listbox.selectedOptions.length===0;this.elementInternals.setValidity({valueMissing:n,...e},r??this.validationMessage,o??this.control)}slotchangeHandler(e){let r=e.target;Jt(this,()=>{let o=r.assignedElements().find(n=>Jo(n));o&&(this.listbox=o)})}updateFreeformOption(e=this.control.value){if(this.freeformOption){if(e===""||this.filterOptions(e,this.enabledOptions.filter(r=>!r.freeform)).length){this.freeformOption.value="",this.freeformOption.selected=!1,this.freeformOption.hidden=!0;return}this.freeformOption.value=e,this.freeformOption.hidden=!1}}connectedCallback(){super.connectedCallback(),O.enqueue(()=>{this.insertControl()}),Ze(this)}disconnectedCallback(){t.AnchorPositionFallbackObserver?.disconnect(),this.debounceController?.abort(),this.searchTimeout&&(clearTimeout(this.searchTimeout),this.searchTimeout=void 0,this.searchString=""),super.disconnectedCallback()}anchorPositionFallback(e){if(t.AnchorPositionFallbackObserver||(t.AnchorPositionFallbackObserver=new IntersectionObserver(r=>{r.forEach(({boundingClientRect:o,isIntersecting:n,target:a})=>{if(Jo(a)){if(o.bottom>window.innerHeight){M(a.elementInternals,"flip-block",!0);return}o.top<0&&M(a.elementInternals,"flip-block",!1)}})},{threshold:1})),e){this.debounceController=new AbortController,t.AnchorPositionFallbackObserver.observe(this.listbox),window.addEventListener("scroll",this.repositionListbox,{passive:!0,capture:!0,signal:this.debounceController.signal}),window.addEventListener("resize",this.repositionListbox,{passive:!0,signal:this.debounceController.signal}),this.repositionListbox();return}t.AnchorPositionFallbackObserver.unobserve(this.listbox),this.debounceController?.abort(),this.frameId&&(cancelAnimationFrame(this.frameId),this.frameId=void 0)}};l([Br],z.prototype,"activeDescendant",null);l([B],z.prototype,"activeIndex",void 0);l([u({attribute:"aria-labelledby",mode:"fromView"})],z.prototype,"ariaLabelledBy",void 0);l([B],z.prototype,"control",void 0);l([u({mode:"boolean"})],z.prototype,"disabled",void 0);l([Br],z.prototype,"displayValue",null);l([u({attribute:"id"})],z.prototype,"id",void 0);l([B],z.prototype,"indicator",void 0);l([B],z.prototype,"indicatorSlot",void 0);l([u({attribute:"value",mode:"fromView"})],z.prototype,"initialValue",void 0);l([B],z.prototype,"listbox",void 0);l([u({mode:"boolean"})],z.prototype,"multiple",void 0);l([u],z.prototype,"name",void 0);l([B],z.prototype,"open",void 0);l([u],z.prototype,"placeholder",void 0);l([u({mode:"boolean"})],z.prototype,"required",void 0);l([u],z.prototype,"type",void 0);var ro=class extends z{};ro.define(yi);var Ni=new Map(Object.entries({controlAriaControls:["controlAriaControls","ariaControlsElements"],controlAriaDescribedby:["controlAriaDescribedby","ariaDescribedByElements"],controlAriaDetails:["controlAriaDetails","ariaDetailsElements"],controlAriaFlowto:["controlAriaFlowto","ariaFlowToElements"],controlAriaLabel:["controlAriaLabelledby","ariaLabelledByElements"],controlAriaLabelledby:["controlAriaLabelledby","ariaLabelledByElements"],controlAriaOwns:["controlAriaOwns","ariaOwnsElements"]}));var en={download:"download",href:"href",hreflang:"hreflang",ping:"ping",referrerpolicy:"referrerpolicy",rel:"rel",target:"target",type:"type"},lg=`${k.prefix}-anchor-button`;var $i=`${k.prefix}-link`;var Pi=y`
  ${W("inline")}

  :host {
    position: relative;
    box-sizing: border-box;
    background-color: transparent;
    color: ${ya};
    cursor: pointer;
    font-family: ${T};
    font-size: ${be};
    font-weight: ${ae};
    overflow: inherit;
    text-align: start;
    text-decoration: none;
    text-decoration-thickness: ${D};
    text-overflow: inherit;
    user-select: text;
  }

  :host(:hover) {
    outline: none;
    text-decoration-line: underline;
  }

  @media (hover: hover) {
    :host(:hover) {
      color: ${ka};
    }

    :host(:active) {
      color: ${xa};
    }

    :host([appearance='subtle']:hover) {
      color: ${Ba};
    }

    :host([appearance='subtle']:active) {
      color: ${wa};
    }
  }

  :host([appearance='subtle']) {
    color: ${Sa};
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

  :host(:is(:not(:defined):focus-within, ${si})) {
    outline-style: none;
    text-decoration-line: underline;
    text-decoration-style: double;
    text-decoration-color: ${se};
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
`;function nc(){return P`<template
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
      ${V("control")}
      ><slot></slot></a
  ></template>`}var Fi=nc();var Ai={name:$i,registry:k.registry,shadowOptions:{delegatesFocus:!0},styles:Pi,template:Fi};function Ci(t,e){let r=t.getRootNode();return r.nodeType===Node.DOCUMENT_NODE||r.nodeType===Node.DOCUMENT_FRAGMENT_NODE?r.getElementById(e):r.ownerDocument?.getElementById(e)??null}var R=class{};l([u({attribute:"aria-atomic"})],R.prototype,"ariaAtomic",void 0);l([u({attribute:"aria-busy"})],R.prototype,"ariaBusy",void 0);l([u({attribute:"aria-controls"})],R.prototype,"ariaControls",void 0);l([u({attribute:"aria-current"})],R.prototype,"ariaCurrent",void 0);l([u({attribute:"aria-describedby"})],R.prototype,"ariaDescribedby",void 0);l([u({attribute:"aria-details"})],R.prototype,"ariaDetails",void 0);l([u({attribute:"aria-disabled"})],R.prototype,"ariaDisabled",void 0);l([u({attribute:"aria-errormessage"})],R.prototype,"ariaErrormessage",void 0);l([u({attribute:"aria-flowto"})],R.prototype,"ariaFlowto",void 0);l([u({attribute:"aria-haspopup"})],R.prototype,"ariaHaspopup",void 0);l([u({attribute:"aria-hidden"})],R.prototype,"ariaHidden",void 0);l([u({attribute:"aria-invalid"})],R.prototype,"ariaInvalid",void 0);l([u({attribute:"aria-keyshortcuts"})],R.prototype,"ariaKeyshortcuts",void 0);l([u({attribute:"aria-label"})],R.prototype,"ariaLabel",void 0);l([u({attribute:"aria-labelledby"})],R.prototype,"ariaLabelledby",void 0);l([u({attribute:"aria-live"})],R.prototype,"ariaLive",void 0);l([u({attribute:"aria-owns"})],R.prototype,"ariaOwns",void 0);l([u({attribute:"aria-relevant"})],R.prototype,"ariaRelevant",void 0);l([u({attribute:"aria-roledescription"})],R.prototype,"ariaRoledescription",void 0);function Ti(t,e){return e?.trim().split(/\s+/).map(r=>Ci(t,r)).filter(r=>r!==null)??null}var N=class extends X{static{this.elementIdentity="link"}click(){if(this.control){this.control.click();return}super.click()}constructor(){super(),this.elementInternals=this.attachInternals(),this.$fastController.subscribe(this)}disconnectedCallback(){this.updateFocusVisibleState(!1),super.disconnectedCallback()}focusHandler(e){return this.updateFocusVisibleState(e.type!=="focusout"&&e.type!=="pointerdown"),!0}handleChange(e,r){if(!r)return;if(r==="control"){if(Object.values(en).forEach(i=>{this.syncControlAttribute(i)}),this.updateFocusVisibleState(),this.attributeQueue){let i=new Set(this.attributeQueue);this.attributeQueue?.clear(),i.forEach(c=>{this.$fastController.notify(c)})}return}if(r in en){this.syncControlAttribute(r);return}let o=Ni.get(r);if(!o)return;if(!this.control){(this.attributeQueue??=new Set).add(r);return}let[n,a]=o;this.control[a]=Ti(this,this[n])}syncControlAttribute(e){let r=this[e];r==null?this.control?.removeAttribute(e):this.control?.setAttribute(e,r)}updateFocusVisibleState(e=!0){M(this.elementInternals,"focus-visible",e&&this.control?.matches(":focus-visible"))}};l([B],N.prototype,"control",void 0);l([u({attribute:"control-aria-atomic",mode:"fromView"})],N.prototype,"controlAriaAtomic",void 0);l([u({attribute:"control-aria-braillelabel",mode:"fromView"})],N.prototype,"controlAriaBraillelabel",void 0);l([u({attribute:"control-aria-brailleroledescription",mode:"fromView"})],N.prototype,"controlAriaBrailleroledescription",void 0);l([u({attribute:"control-aria-busy",mode:"fromView"})],N.prototype,"controlAriaBusy",void 0);l([u({attribute:"control-aria-controls",mode:"fromView"})],N.prototype,"controlAriaControls",void 0);l([u({attribute:"control-aria-current",mode:"fromView"})],N.prototype,"controlAriaCurrent",void 0);l([u({attribute:"control-aria-describedby",mode:"fromView"})],N.prototype,"controlAriaDescribedby",void 0);l([u({attribute:"control-aria-description",mode:"fromView"})],N.prototype,"controlAriaDescription",void 0);l([u({attribute:"control-aria-details",mode:"fromView"})],N.prototype,"controlAriaDetails",void 0);l([u({attribute:"control-aria-flowto",mode:"fromView"})],N.prototype,"controlAriaFlowto",void 0);l([u({attribute:"control-aria-keyshortcuts",mode:"fromView"})],N.prototype,"controlAriaKeyshortcuts",void 0);l([u({attribute:"control-aria-label",mode:"fromView"})],N.prototype,"controlAriaLabel",void 0);l([u({attribute:"control-aria-labelledby",mode:"fromView"})],N.prototype,"controlAriaLabelledby",void 0);l([u({attribute:"control-aria-live",mode:"fromView"})],N.prototype,"controlAriaLive",void 0);l([u({attribute:"control-aria-owns",mode:"fromView"})],N.prototype,"controlAriaOwns",void 0);l([u({attribute:"control-aria-relevant",mode:"fromView"})],N.prototype,"controlAriaRelevant",void 0);l([u({attribute:"control-aria-roledescription",mode:"fromView"})],N.prototype,"controlAriaRoledescription",void 0);l([u],N.prototype,"download",void 0);l([u],N.prototype,"href",void 0);l([u],N.prototype,"hreflang",void 0);l([u],N.prototype,"ping",void 0);l([u],N.prototype,"referrerpolicy",void 0);l([u],N.prototype,"rel",void 0);l([u],N.prototype,"target",void 0);l([u],N.prototype,"type",void 0);var oo=class extends N{};oo.define(Ai);var Hi=y`
  ${W("inline-flex")}

  :host {
    background-color: ${te};
    border-radius: ${j};
    border: ${D} solid ${Y};
    box-shadow: ${Qa};
    box-sizing: border-box;
    flex-direction: column;
    margin: 0;
    min-inline-size: 160px;
    padding: ${_e};
    row-gap: ${de};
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

    :host([popover]${ii}) {
      margin-block-start: revert;
      translate: 0 -100%;
    }
  }
`;function ac(){return P`
    <template
      @beforetoggle="${(t,e)=>t.beforetoggleHandler(e.event)}"
      @click="${(t,e)=>t.clickHandler(e.event)}"
    >
      <slot ${V("defaultSlot")} @slotchange="${(t,e)=>t.slotchangeHandler(e.event)}"></slot>
    </template>
  `}var Ii=ac();var Oi={name:ki,registry:k.registry,styles:Hi,template:Ii};var je=class extends X{defaultSlotChanged(){this.slotchangeHandler()}multipleChanged(e,r){this.elementInternals.ariaMultiSelectable=r?"true":"false",M(this.elementInternals,"multiple",r),O.enqueue(()=>{this.options.forEach(o=>{o.multiple=!!r})})}optionsChanged(e,r){r?.forEach((o,n)=>{o.elementInternals.ariaPosInSet=`${n+1}`,o.elementInternals.ariaSetSize=`${r.length}`})}beforetoggleHandler(e){if(!this.dropdown)return!0;if(this.dropdown.disabled){this.dropdown.open=!1;return}return this.dropdown.open=e.newState==="open",!0}get enabledOptions(){return this.options?.filter(e=>!e.disabled)??Array.from(this.querySelectorAll("*")).filter(e=>Ve(e)&&!e.disabled)??[]}get selectedOptions(){return this.options?.filter(e=>e.selected)??[]}clickHandler(e){if(this.dropdown)return!0;let r=e.target;return Ve(r)&&this.selectOption(this.enabledOptions.indexOf(r)),!0}constructor(){super(),this.elementInternals=this.attachInternals(),this.elementInternals.role="listbox"}connectedCallback(){super.connectedCallback(),Jt(this,()=>{this.id=this.id||ye("listbox-")},{shallow:!0})}handleChange(e,r){if(r==="multiple"){this.multiple=e.multiple;return}}selectOption(e=this.selectedIndex){let r=this.selectedIndex;if(!this.multiple)this.enabledOptions.forEach((o,n)=>{let a=n===e;o.selected=a,a&&(r=n)});else{let o=this.enabledOptions[e];o&&(o.selected=!o.selected),r=e}this.selectedIndex=r}slotchangeHandler(e){Jt(this,()=>{if(this.defaultSlot){let r=this.defaultSlot.assignedElements().filter(o=>Ve(o));this.options=r}})}};l([B],je.prototype,"defaultSlot",void 0);l([B],je.prototype,"multiple",void 0);l([B],je.prototype,"options",void 0);l([B],je.prototype,"selectedIndex",void 0);l([B],je.prototype,"dropdown",void 0);je.define(Oi);var Di=y`
  ${W("inline-grid")}

  :host {
    -webkit-tap-highlight-color: transparent;
    ${eo}
    align-items: center;
    background-color: ${te};
    border-radius: ${j};
    box-sizing: border-box;
    color: ${qt};
    column-gap: ${_e};
    cursor: pointer;
    grid-template-areas: 'indicator start content';
    grid-template-columns: auto auto 1fr;
    min-height: 32px;
    padding: ${Fe};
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
    background-color: ${Lr};
    color: ${Hr};
  }

  :host(:active) {
    background-color: ${Er};
    color: ${Ir};
  }

  :host(${v}) {
    background-color: ${te};
    color: ${ge};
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

  :host(${Jr}) :is(slot[name='checked-indicator'] > *, ::slotted([slot='checked-indicator'])) {
    visibility: visible;
  }

  :host(${dt}) .checkmark-16-filled,
  :host(:not(${dt})) .checkmark-12-regular {
    display: none;
  }

  :host(${dt}) .checkmark-12-regular {
    background-color: ${te};
    border-radius: ${ct};
    border: ${D} solid ${me};
    box-sizing: border-box;
    cursor: pointer;
    fill: transparent;
    position: relative;
    visibility: visible;
    width: 16px;
  }

  :host(${dt}${Jr}) .checkmark-12-regular {
    background-color: ${Ee};
    border-color: ${we};
    fill: ${Qe};
  }

  :host(${v}${dt}) .checkmark-12-regular {
    border-color: ${K};
  }

  :host(${v}${dt}${Jr}) .checkmark-12-regular {
    background-color: ${Be};
  }

  :host([active]) {
    border: ${ve} solid ${se};
  }

  @supports (selector(:host(:has(*)))) {
    :host(:has([slot='start']:not([size='16']))) {
      column-gap: ${Fe};
    }
  }

  :host(${ai}) {
    column-gap: ${Fe};
    grid-template-areas:
      'indicator start content'
      'indicator start description';
  }

  ::slotted([slot='description']) {
    color: ${Ye};
    grid-area: description;
    ${to}
  }

  @media (forced-colors: active) {
    :host(${v}) {
      color: GrayText;
    }
  }
`;var ic=P.partial(`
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
`);function sc(t={}){return P`
    <slot name="checked-indicator">${ue(t.checkedIndicator)}</slot>
    ${At(t)}
    <div class="content" part="content">
      <slot ${Ue({property:"freeformOutputs",filter:Oo("output")})}></slot>
    </div>
    <div class="description" part="description">
      <slot name="description" ${Ue("descriptionSlot")}></slot>
    </div>
  `}var Li=sc({checkedIndicator:ic});var Ei={name:xi,registry:k.registry,styles:Di,template:Li};var q=class extends X{currentSelectedChanged(e,r){this.selected=!!r}defaultSelectedChanged(e,r){this.selected=!!r}descriptionSlotChanged(e,r){M(this.elementInternals,"description",!!r?.length)}disabledChanged(e,r){this.elementInternals.ariaDisabled=this.disabled?"true":"false",M(this.elementInternals,"disabled",this.disabled),this.setFormValue(!this.disabled&&this.selected?this.value:null)}disabledAttributeChanged(e,r){this.disabled=!!r}initialValueChanged(e,r){this._value=r}multipleChanged(e,r){M(this.elementInternals,"multiple",r),this.selected=!1}get form(){return this.elementInternals.form}static{this.formAssociated=!0}get labels(){return Object.freeze(Array.from(this.elementInternals.labels))}get selected(){return b.track(this,"selected"),!!this.currentSelected}set selected(e){this.currentSelected=e,O.enqueue(()=>{this.elementInternals&&(this.setFormValue(e?this.value:null),this.elementInternals.ariaSelected=e?"true":"false",M(this.elementInternals,"selected",e))}),b.notify(this,"selected")}get text(){return this.freeform?this.value.replace(/\s+/g," ").trim():(this.textAttribute??this.textContent)?.replace(/\s+/g," ").trim()??""}get value(){return b.track(this,"value"),this._value??this.text}set value(e){this._value=e,this.$fastController.isConnected&&(this.setFormValue(this.selected?e:null),this.freeformOutputs?.forEach(r=>{r.value=e}),b.notify(this,"value"))}connectedCallback(){super.connectedCallback(),this.freeform&&(this.value="",this.hidden=!0,this.selected=!1)}constructor(){super(),this.id=ye("option-"),this.initialValue="",this.multiple=!1,this.elementInternals=this.attachInternals(),this._value=this.initialValue,this.elementInternals.role="option"}setFormValue(e,r){if(this.disabled){this.elementInternals.setFormValue(null);return}this.elementInternals.setFormValue(e,e??r)}toggleSelected(e=!this.selected){this.selected=e}};l([u({attribute:"current-selected",mode:"boolean"})],q.prototype,"currentSelected",void 0);l([u({attribute:"selected",mode:"boolean"})],q.prototype,"defaultSelected",void 0);l([B],q.prototype,"descriptionSlot",void 0);l([B],q.prototype,"disabled",void 0);l([u({attribute:"disabled",mode:"boolean"})],q.prototype,"disabledAttribute",void 0);l([u({attribute:"form"})],q.prototype,"formAttribute",void 0);l([u({mode:"boolean"})],q.prototype,"freeform",void 0);l([u({attribute:"id"})],q.prototype,"id",void 0);l([u({attribute:"value",mode:"fromView"})],q.prototype,"initialValue",void 0);l([B],q.prototype,"multiple",void 0);l([u],q.prototype,"name",void 0);l([B],q.prototype,"start",void 0);l([u({attribute:"text",mode:"fromView"})],q.prototype,"textAttribute",void 0);q.define(Ei);var Mi=`${k.prefix}-progress-bar`;var zi=y`
  ${W("block")}

  :host {
    width: 100%;
    height: 2px;
    overflow-x: hidden;
    background-color: ${Mr};
    border-radius: ${j};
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
    border-radius: ${Bt};
  }

  .indicator {
    background-color: ${Ee};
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
      ${Mr} 0%,
      ${U} 50%,
      ${Mr} 100%
    );
    animation-name: indeterminate;
    animation-duration: 3s;
    animation-timing-function: linear;
    animation-iteration-count: infinite;
  }

  :host([validation-state='error']) .indicator {
    background-color: ${La};
  }

  :host([validation-state='warning']) .indicator {
    background-color: ${za};
  }

  :host([validation-state='success']) .indicator {
    background-color: ${Ma};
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
`;function lc(){return P` <div class="indicator" part="indicator" ${V("indicator")}></div> `}var Ri=lc();var _i={name:Mi,registry:k.registry,styles:zi,template:Ri};var tt=class extends X{indicatorChanged(){this.setIndicatorWidth()}valueChanged(e,r){this.elementInternals&&(this.elementInternals.ariaValueNow=typeof r=="number"?`${r}`:null),this.setIndicatorWidth()}minChanged(e,r){this.elementInternals&&(this.elementInternals.ariaValueMin=typeof r=="number"?`${r}`:null),this.setIndicatorWidth()}maxChanged(e,r){this.elementInternals&&(this.elementInternals.ariaValueMax=typeof r=="number"?`${r}`:null),this.setIndicatorWidth()}constructor(){super(),this.elementInternals=this.attachInternals(),this.elementInternals.role="progressbar"}setIndicatorWidth(){CSS.supports("width: attr(value type(<number>))")||O.enqueue(()=>{if(typeof this.value!="number"){this.indicator?.style.removeProperty("width");return}let e=this.min??0,r=this.max??100,o=this.value??0,n=r-e,a=n===0?0:Math.fround((o-e)/n*100);this.indicator?.style.setProperty("width",`${a}%`)})}};l([B],tt.prototype,"indicator",void 0);l([u({converter:Le})],tt.prototype,"value",void 0);l([u({converter:Le})],tt.prototype,"min",void 0);l([u({converter:Le})],tt.prototype,"max",void 0);var no=class extends tt{};no.define(_i);var Vi=`${k.prefix}-switch`;var ji=y`
  ${W("inline-flex")}

  :host {
    box-sizing: border-box;
    align-items: center;
    flex-direction: row;
    outline: none;
    user-select: none;
    contain: content;
    padding: 0 ${de};
    width: 40px;
    height: 20px;
    background-color: ${U};
    border: 1px solid ${me};
    border-radius: ${wt};
  }

  :host(:enabled) {
    cursor: pointer;
  }

  :host(:hover) {
    background: none;
    border-color: ${Me};
  }
  :host(:active) {
    border-color: ${ze};
  }
  :host(${v}),
  :host([readonly]) {
    border: 1px solid ${K};
    background-color: none;
    pointer: default;
  }
  :host(${A}) {
    background: ${Ee};
    border-color: ${Ee};
  }
  :host(${A}:hover) {
    background: ${it};
    border-color: ${it};
  }
  :host(${A}:active) {
    background: ${st};
    border-color: ${st};
  }
  :host(${A}${v}) {
    background: ${Be};
    border-color: ${K};
  }
  .checked-indicator {
    height: 14px;
    width: 14px;
    border-radius: 50%;
    margin-inline-start: 0;
    background-color: ${Ye};
    transition-duration: ${Pt};
    transition-timing-function: ${Kr};
    transition-property: margin-inline-start;
  }
  :host(${A}) .checked-indicator {
    background-color: ${Qe};
    margin-inline-start: calc(100% - 14px);
  }
  :host(${A}:hover) .checked-indicator {
    background: ${Na};
  }
  :host(${A}:active) .checked-indicator {
    background: ${$a};
  }
  :host(:hover) .checked-indicator {
    background-color: ${ba};
  }
  :host(:active) .checked-indicator {
    background-color: ${va};
  }
  :host(${v}) .checked-indicator,
  :host([readonly]) .checked-indicator {
    background: ${ge};
  }
  :host(${A}${v}) .checked-indicator {
    background: ${ge};
  }

  :host(:focus-visible) {
    outline: none;
  }

  :host(:not([slot='input']):focus-visible) {
    border-color: ${Y};
    outline: ${ve} solid ${Y};
    outline-offset: 1px;
    box-shadow: ${Wr}, 0 0 0 2px ${se};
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
    :host(${v}) .checked-indicator,
    :host(${A}${v}) .checked-indicator {
      background-color: GrayText;
    }
  }
`;function cc(t={}){return P`
    <template
      @click="${(e,r)=>e.clickHandler(r.event)}"
      @input="${(e,r)=>e.inputHandler(r.event)}"
      @keydown="${(e,r)=>e.keydownHandler(r.event)}"
      @keyup="${(e,r)=>e.keyupHandler(r.event)}"
    >
      <slot name="switch">${ue(t.switch)}</slot>
    </template>
  `}var Wi=cc({switch:'<span class="checked-indicator" part="checked-indicator"></span>'});var Gi={name:Vi,registry:k.registry,styles:ji,template:Wi};var ao=class extends ce{constructor(){super(),this.elementInternals.role="switch"}};ao.define(Gi);var Xi={email:"email",password:"password",tel:"tel",text:"text",url:"url"},qi=["date","datetime-local","email","month","number","password","search","tel","text","time","url","week"],Ui=`${k.prefix}-text-input`;var Ki=y`
  ${W("block")}

  :host {
    font-family: ${T};
    font-size: ${be};
    font-weight: ${ae};
    line-height: ${$e};
    max-width: 400px;
  }
  .label {
    display: flex;
    color: ${Ke};
    padding-bottom: ${Kt};
    flex-shrink: 0;
    padding-inline-end: ${_e};
  }

  .label[hidden],
  :host(:empty) .label {
    display: none;
  }

  .root {
    align-items: center;
    background-color: ${te};
    border: ${D} solid ${lt};
    border-bottom-color: ${me};
    border-radius: ${j};
    box-sizing: border-box;
    height: 32px;
    display: inline-flex;
    flex-direction: row;
    gap: ${de};
    padding: 0 ${Gr};
    position: relative;
    width: 100%;
  }

  :has(.control:user-invalid) {
    border-color: ${Ea};
  }

  .root::after {
    box-sizing: border-box;
    content: '';
    position: absolute;
    left: -1px;
    bottom: 0px;
    right: -1px;
    height: max(2px, ${j});
    border-radius: 0 0 ${j} ${j};
    border-bottom: 2px solid ${we};
    clip-path: inset(calc(100% - 2px) 1px 0px);
    transform: scaleX(0);
    transition-property: transform;
    transition-duration: ${Xr};
    transition-delay: ${qr};
  }
  .control {
    width: 100%;
    height: 100%;
    box-sizing: border-box;
    color: ${Ke};
    border-radius: ${j};
    background: ${U};
    font-family: ${T};
    font-weight: ${ae};
    font-size: ${be};
    border: none;
    vertical-align: center;
  }
  .control:focus-visible {
    outline: 0;
    border: 0;
  }
  .control::placeholder {
    color: ${Or};
  }
  :host ::slotted([slot='start']),
  :host ::slotted([slot='end']) {
    display: flex;
    align-items: center;
    justify-content: center;
    color: ${Ye};
    font-size: ${Rr};
  }
  :host ::slotted([slot='start']) {
    padding-right: ${de};
  }
  :host ::slotted([slot='end']) {
    padding-left: ${de};
    gap: ${_e};
  }
  :host(:hover) .root {
    border-color: ${kt};
    border-bottom-color: ${Me};
  }
  :host(:active) .root {
    border-color: ${xt};
  }
  :host(:focus-within) .root {
    outline: transparent solid 2px;
    border-bottom: 0;
  }
  :host(:focus-within) .root::after {
    transform: scaleX(1);
    transition-property: transform;
    transition-duration: ${Pt};
    transition-delay: ${Ur};
  }
  :host(:focus-within:active) .root:after {
    border-bottom-color: ${zr};
  }
  :host([appearance='outline']:focus-within) .root {
    border: ${D} solid ${lt};
  }
  :host(:focus-within) .control {
    color: ${Ke};
  }
  :host(${v}) .root {
    background: ${U};
    border: ${D} solid ${K};
  }
  :host(${v}) .control::placeholder,
  :host(${v}) ::slotted([slot='start']),
  :host(${v}) ::slotted([slot='end']) {
    color: ${ge};
  }
  ::selection {
    color: ${Qe};
    background-color: ${Pa};
  }
  :host([control-size='small']) .control {
    font-size: ${Je};
    font-weight: ${ae};
    line-height: ${Ne};
  }
  :host([control-size='small']) .root {
    height: 24px;
    gap: ${de};
    padding: 0 ${Fe};
  }
  :host([control-size='small']) ::slotted([slot='start']),
  :host([control-size='small']) ::slotted([slot='end']) {
    font-size: ${Re};
  }
  :host([control-size='large']) .control {
    font-size: ${Re};
    font-weight: ${ae};
    line-height: ${Pe};
  }
  :host([control-size='large']) .root {
    height: 40px;
    gap: ${Nt};
    padding: 0 ${$t};
  }
  :host([control-size='large']) ::slotted([slot='start']),
  :host([control-size='large']) ::slotted([slot='end']) {
    font-size: ${_r};
  }
  :host([appearance='underline']) .root {
    background: ${U};
    border: 0;
    border-radius: 0;
    border-bottom: ${D} solid ${me};
  }
  :host([appearance='underline']:hover) .root {
    border-bottom-color: ${Me};
  }
  :host([appearance='underline']:active) .root {
    border-bottom-color: ${ze};
  }
  :host([appearance='underline']:focus-within) .root {
    border: 0;
    border-bottom-color: ${ze};
  }
  :host([appearance='underline']${v}) .root {
    border-bottom-color: ${K};
  }
  :host([appearance='filled-lighter']) .root,
  :host([appearance='filled-darker']) .root {
    border: ${D} solid ${Y};
    box-shadow: ${jr};
  }
  :host([appearance='filled-lighter']) .root {
    background: ${te};
  }
  :host([appearance='filled-darker']) .root {
    background: ${Ut};
  }
  :host([appearance='filled-lighter']:hover) .root,
  :host([appearance='filled-darker']:hover) .root {
    border-color: ${St};
  }
  :host([appearance='filled-lighter']:active) .root,
  :host([appearance='filled-darker']:active) .root {
    border-color: ${St};
    background: ${Ut};
  }
`;function dc(t={}){return P`
    <template @keydown="${(e,r)=>e.keydownHandler(r.event)}">
      <label part="label" for="control" class="label" ${V("controlLabel")}>
        <slot ${Ue("defaultSlottedNodes")}></slot>
      </label>
      <div class="root" part="root">
        ${At(t)}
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
          ${V("control")}
        />
        ${Yr(t)}
      </div>
    </template>
  `}var Yi=dc();var Qi={name:Ui,registry:k.registry,shadowOptions:{delegatesFocus:!0},styles:Ki,template:Yi};var H=class extends X{constructor(){super(...arguments),this.type=Xi.text,this.dirtyValue=!1,this.committedValue="",this.isUserInput=!1,this.elementInternals=this.attachInternals()}currentValueChanged(e,r){this.value=r}defaultSlottedNodesChanged(e,r){O.enqueue(()=>{this.controlLabel&&(this.controlLabel.hidden=!r?.some(o=>o.nodeType===Node.ELEMENT_NODE||o.nodeType===Node.TEXT_NODE&&!!o.textContent?.trim()))})}initialValueChanged(){this.dirtyValue||(this.value=this.initialValue)}readOnlyChanged(){this.$fastController.isConnected&&(this.elementInternals.ariaReadOnly=`${!!this.readOnly}`)}requiredChanged(e,r){this.$fastController.isConnected&&(this.elementInternals.ariaRequired=`${!!r}`)}controlChanged(e,r){O.enqueue(()=>{this.$fastController.isConnected&&this.setValidity()})}static{this.formAssociated=!0}get validity(){return this.elementInternals.validity}get validationMessage(){return this.elementInternals.validationMessage||this.control.validationMessage}get value(){return b.track(this,"value"),this.currentValue}set value(e){this.currentValue=e,this.isUserInput||(this.committedValue=e??""),this.elementInternals&&this.control&&(this.control.value=e??"",this.setFormValue(e),this.setValidity(),b.notify(this,"value"))}get willValidate(){return this.elementInternals.willValidate}get form(){return this.elementInternals.form}changeHandler(e){return this.control.value!==this.committedValue&&this.emitChange(e),!0}emitChange(e){this.committedValue=this.control.value,this.setValidity(),this.$emit("change",e,{bubbles:!0,composed:!0})}checkValidity(){return this.elementInternals.checkValidity()}clickHandler(e){return e.target===this&&this.control?.click(),!0}connectedCallback(){super.connectedCallback(),this.setFormValue(this.value),this.setValidity(),Ze(this)}formResetCallback(){this.value=this.initialValue,this.dirtyValue=!1}implicitSubmit(){if(!this.elementInternals.form)return;if(this.elementInternals.form.elements.length===1){this.elementInternals.form.requestSubmit();return}let e=[...this.elementInternals.form.elements],r=e.find(n=>n.getAttribute("type")==="submit");if(r){r.click();return}e.filter(n=>qi.includes(n.getAttribute("type")??"")).length>1||this.elementInternals.form.requestSubmit()}inputHandler(e){this.dirtyValue=!0,this.isUserInput=!0;try{this.value=this.control.value}finally{this.isUserInput=!1}return!0}keydownHandler(e){return e.key!=="Enter"||e.isComposing||e.keyCode===229||e.composedPath()[0]!==this.control||(this.control.value!==this.committedValue&&this.emitChange(),this.implicitSubmit()),!0}select(){this.control.select(),this.$emit("select")}setCustomValidity(e){this.elementInternals.setValidity({customError:!0},e),this.reportValidity()}reportValidity(){return this.elementInternals.reportValidity()}setFormValue(e,r){this.elementInternals?.setFormValue(e,e??r)}setValidity(e,r,o){if(this.elementInternals&&this.control){if(this.disabled){this.elementInternals.setValidity({});return}this.elementInternals.setValidity(e??this.control.validity,r??this.validationMessage,o??this.control)}}};l([u],H.prototype,"autocomplete",void 0);l([u({attribute:"current-value"})],H.prototype,"currentValue",void 0);l([B],H.prototype,"defaultSlottedNodes",void 0);l([u],H.prototype,"dirname",void 0);l([u({mode:"boolean"})],H.prototype,"disabled",void 0);l([u({attribute:"form"})],H.prototype,"formAttribute",void 0);l([u({attribute:"value",mode:"fromView"})],H.prototype,"initialValue",void 0);l([u],H.prototype,"list",void 0);l([u({converter:Le})],H.prototype,"maxlength",void 0);l([u({converter:Le})],H.prototype,"minlength",void 0);l([u({mode:"boolean"})],H.prototype,"multiple",void 0);l([u],H.prototype,"name",void 0);l([u],H.prototype,"pattern",void 0);l([u],H.prototype,"placeholder",void 0);l([u({attribute:"readonly",mode:"boolean"})],H.prototype,"readOnly",void 0);l([u({mode:"boolean"})],H.prototype,"required",void 0);l([u({converter:Le})],H.prototype,"size",void 0);l([u({converter:{fromView:t=>typeof t=="string"?["true",""].includes(t.trim().toLowerCase()):t,toView:t=>t==null?null:t.toString()}})],H.prototype,"spellcheck",void 0);l([u],H.prototype,"type",void 0);l([B],H.prototype,"control",void 0);l([B],H.prototype,"controlLabel",void 0);var Zt=class extends H{};Qr(Zt,Ft);Zt.define(Qi);var uc="adoptedStyleSheets"in document,pc="CSSScopeRule"in window,Ji=new WeakMap,Zi=new Map,tr=new WeakMap,tn=new WeakMap,er=new CSSStyleSheet;function ts(t,e=document){if(!(!e||!bc(e))){if(!uc||e instanceof HTMLElement&&!e.shadowRoot&&!pc){let r=e===document?document.documentElement:e;Sc(t,r);return}[document,document.documentElement,document.body].includes(e)?vc(t):yc(t,e)}}var hc=/^[a-zA-Z_-][a-zA-Z0-9_-]*$/;function fc(t){return hc.test(t)?t:""}var gc=/(;|{|}|\/\*|\*\/|@import|url\s*\(|expression\s*\(|javascript:)/i;function mc(t){return gc.test(t)?"":t}function rn(t){let e=Ji.get(t);return e===void 0&&(e=Object.keys(t).reduce((r,o)=>{let n=fc(o),a=mc(t[o].toString());return n&&a?`${r}--${n}:${a};`:r},""),Ji.set(t,e)),e}function bc(t){return[document,document.documentElement].includes(t)||t instanceof HTMLElement&&!!t.closest("body")}function vc(t){if(t===null){document.adoptedStyleSheets.includes(er)&&er.replaceSync("");return}er.replaceSync(`
    html {
      ${rn(t)}
    }
  `),document.adoptedStyleSheets.includes(er)||document.adoptedStyleSheets.push(er)}function yc(t,e){if(t===null){e.shadowRoot&&tr.has(e)?tr.get(e).replaceSync(""):(delete e.dataset.fluentTheme,es(e));return}e.shadowRoot?kc(e).replaceSync(`
      :host {
        ${rn(t)}
      }
    `):(e.dataset.fluentTheme=xc(rn(t)),es(e))}function kc(t){if(!tr.has(t)){let e=new CSSStyleSheet;tr.set(t,e),t.shadowRoot?.adoptedStyleSheets.push(e)}return tr.get(t)}function xc(t){let e=Zi.get(t);if(e===void 0){e=ye("fluent-theme-");let r=new CSSStyleSheet;Zi.set(t,e),r.replaceSync(`
      @scope ([data-fluent-theme="${e}"]) {
        :scope {
          ${t}
        }
      }
    `),document.adoptedStyleSheets.push(r)}return e}function Sc(t,e){let r;if(t===null){if(!tn.has(e))return;r=tn.get(e)}else tn.set(e,t),r=t;for(let[o,n]of Object.entries(r))t===null?e.style.removeProperty(`--${o}`):e.style.setProperty(`--${o}`,n.toString())}var{userAgent:Bc}=navigator,wc=/\bAppleWebKit\/[\d+\.]+\b/.test(Bc);function es(t){if(!wc)return;let e="visibility",r="hidden",o=t.style.getPropertyValue(e);t.style.setProperty(e,r),O.process(),t.style.setProperty(e,o)}var s={2:"#050505",4:"#0a0a0a",6:"#0f0f0f",8:"#141414",10:"#1a1a1a",12:"#1f1f1f",14:"#242424",16:"#292929",18:"#2e2e2e",20:"#333333",22:"#383838",24:"#3d3d3d",26:"#424242",28:"#474747",30:"#4d4d4d",32:"#525252",34:"#575757",36:"#5c5c5c",38:"#616161",40:"#666666",42:"#6b6b6b",44:"#707070",46:"#757575",48:"#7a7a7a",50:"#808080",52:"#858585",54:"#8a8a8a",56:"#8f8f8f",58:"#949494",60:"#999999",62:"#9e9e9e",64:"#a3a3a3",66:"#a8a8a8",68:"#adadad",70:"#b3b3b3",72:"#b8b8b8",74:"#bdbdbd",76:"#c2c2c2",78:"#c7c7c7",80:"#cccccc",82:"#d1d1d1",84:"#d6d6d6",86:"#dbdbdb",88:"#e0e0e0",90:"#e6e6e6",92:"#ebebeb",94:"#f0f0f0",96:"#f5f5f5",98:"#fafafa",99:"#fcfcfc"},G={5:"rgba(255, 255, 255, 0.05)",10:"rgba(255, 255, 255, 0.1)",20:"rgba(255, 255, 255, 0.2)",30:"rgba(255, 255, 255, 0.3)",40:"rgba(255, 255, 255, 0.4)",50:"rgba(255, 255, 255, 0.5)",60:"rgba(255, 255, 255, 0.6)",70:"rgba(255, 255, 255, 0.7)",80:"rgba(255, 255, 255, 0.8)",90:"rgba(255, 255, 255, 0.9)"},ie={5:"rgba(0, 0, 0, 0.05)",10:"rgba(0, 0, 0, 0.1)",20:"rgba(0, 0, 0, 0.2)",30:"rgba(0, 0, 0, 0.3)",40:"rgba(0, 0, 0, 0.4)",50:"rgba(0, 0, 0, 0.5)",60:"rgba(0, 0, 0, 0.6)",70:"rgba(0, 0, 0, 0.7)",80:"rgba(0, 0, 0, 0.8)",90:"rgba(0, 0, 0, 0.9)"},rs={5:"rgba(26, 26, 26, 0.05)",10:"rgba(26, 26, 26, 0.1)",20:"rgba(26, 26, 26, 0.2)",30:"rgba(26, 26, 26, 0.3)",40:"rgba(26, 26, 26, 0.4)",50:"rgba(26, 26, 26, 0.5)",60:"rgba(26, 26, 26, 0.6)",70:"rgba(26, 26, 26, 0.7)",80:"rgba(26, 26, 26, 0.8)",90:"rgba(26, 26, 26, 0.9)"},os={5:"rgba(31, 31, 31, 0.05)",10:"rgba(31, 31, 31, 0.1)",20:"rgba(31, 31, 31, 0.2)",30:"rgba(31, 31, 31, 0.3)",40:"rgba(31, 31, 31, 0.4)",50:"rgba(31, 31, 31, 0.5)",60:"rgba(31, 31, 31, 0.6)",70:"rgba(31, 31, 31, 0.7)",80:"rgba(31, 31, 31, 0.8)",90:"rgba(31, 31, 31, 0.9)"},on={5:"rgba(36, 36, 36, 0.05)",10:"rgba(36, 36, 36, 0.1)",20:"rgba(36, 36, 36, 0.2)",30:"rgba(36, 36, 36, 0.3)",40:"rgba(36, 36, 36, 0.4)",50:"rgba(36, 36, 36, 0.5)",60:"rgba(36, 36, 36, 0.6)",70:"rgba(36, 36, 36, 0.7)",80:"rgba(36, 36, 36, 0.8)",90:"rgba(36, 36, 36, 0.9)"},g="#ffffff",Ct="#000000";var ns={shade50:"#130204",shade40:"#230308",shade30:"#420610",shade20:"#590815",shade10:"#690a19",primary:"#750b1c",tint10:"#861b2c",tint20:"#962f3f",tint30:"#ac4f5e",tint40:"#d69ca5",tint50:"#e9c7cd",tint60:"#f9f0f2"};var nn={shade50:"#200205",shade40:"#3b0509",shade30:"#6e0811",shade20:"#960b18",shade10:"#b10e1c",primary:"#c50f1f",tint10:"#cc2635",tint20:"#d33f4c",tint30:"#dc626d",tint40:"#eeacb2",tint50:"#f6d1d5",tint60:"#fdf3f4"},as={shade50:"#210809",shade40:"#3f1011",shade30:"#751d1f",shade20:"#9f282b",shade10:"#bc2f32",primary:"#d13438",tint10:"#d7494c",tint20:"#dc5e62",tint30:"#e37d80",tint40:"#f1bbbc",tint50:"#f8dadb",tint60:"#fdf6f6"},is={shade50:"#230900",shade40:"#411200",shade30:"#7a2101",shade20:"#a62d01",shade10:"#c43501",primary:"#da3b01",tint10:"#de501c",tint20:"#e36537",tint30:"#e9835e",tint40:"#f4bfab",tint50:"#f9dcd1",tint60:"#fdf6f3"};var ss={shade50:"#200d03",shade40:"#3d1805",shade30:"#712d09",shade20:"#9a3d0c",shade10:"#b6480e",primary:"#ca5010",tint10:"#d06228",tint20:"#d77440",tint30:"#df8e64",tint40:"#efc4ad",tint50:"#f7dfd2",tint60:"#fdf7f4"},ls={shade50:"#271002",shade40:"#4a1e04",shade30:"#8a3707",shade20:"#bc4b09",shade10:"#de590b",primary:"#f7630c",tint10:"#f87528",tint20:"#f98845",tint30:"#faa06b",tint40:"#fdcfb4",tint50:"#fee5d7",tint60:"#fff9f5"},cs={shade50:"#291600",shade40:"#4d2a00",shade30:"#8f4e00",shade20:"#c26a00",shade10:"#e67e00",primary:"#ff8c00",tint10:"#ff9a1f",tint20:"#ffa83d",tint30:"#ffba66",tint40:"#ffddb3",tint50:"#ffedd6",tint60:"#fffaf5"},ds={shade50:"#251a00",shade40:"#463100",shade30:"#835b00",shade20:"#b27c00",shade10:"#d39300",primary:"#eaa300",tint10:"#edad1c",tint20:"#efb839",tint30:"#f2c661",tint40:"#f9e2ae",tint50:"#fcefd3",tint60:"#fefbf4"},us={shade50:"#282400",shade40:"#4c4400",shade30:"#817400",shade20:"#c0ad00",shade10:"#e4cc00",primary:"#fde300",tint10:"#fde61e",tint20:"#fdea3d",tint30:"#feee66",tint40:"#fef7b2",tint50:"#fffad6",tint60:"#fffef5"},ps={shade50:"#1f1900",shade40:"#3a2f00",shade30:"#6c5700",shade20:"#937700",shade10:"#ae8c00",primary:"#c19c00",tint10:"#c8a718",tint20:"#d0b232",tint30:"#dac157",tint40:"#ecdfa5",tint50:"#f5eece",tint60:"#fdfbf2"},hs={shade50:"#181202",shade40:"#2e2103",shade30:"#553e06",shade20:"#745408",shade10:"#89640a",primary:"#986f0b",tint10:"#a47d1e",tint20:"#b18c34",tint30:"#c1a256",tint40:"#e0cea2",tint50:"#efe4cb",tint60:"#fbf8f2"},fs={shade50:"#170e07",shade40:"#2b1a0e",shade30:"#50301a",shade20:"#6c4123",shade10:"#804d29",primary:"#8e562e",tint10:"#9c663f",tint20:"#a97652",tint30:"#bb8f6f",tint40:"#ddc3b0",tint50:"#edded3",tint60:"#faf7f4"};var gs={shade50:"#0c1501",shade40:"#162702",shade30:"#294903",shade20:"#376304",shade10:"#427505",primary:"#498205",tint10:"#599116",tint20:"#6ba02b",tint30:"#85b44c",tint40:"#bdd99b",tint50:"#dbebc7",tint60:"#f6faf0"},ms={shade50:"#002111",shade40:"#003d20",shade30:"#00723b",shade20:"#009b51",shade10:"#00b85f",primary:"#00cc6a",tint10:"#19d279",tint20:"#34d889",tint30:"#5ae0a0",tint40:"#a8f0cd",tint50:"#cff7e4",tint60:"#f3fdf8"},bs={shade50:"#031a02",shade40:"#063004",shade30:"#0b5a08",shade20:"#0e7a0b",shade10:"#11910d",primary:"#13a10e",tint10:"#27ac22",tint20:"#3db838",tint30:"#5ec75a",tint40:"#a7e3a5",tint50:"#cef0cd",tint60:"#f2fbf2"},an={shade50:"#031403",shade40:"#052505",shade30:"#094509",shade20:"#0c5e0c",shade10:"#0e700e",primary:"#107c10",tint10:"#218c21",tint20:"#359b35",tint30:"#54b054",tint40:"#9fd89f",tint50:"#c9eac9",tint60:"#f1faf1"},vs={shade50:"#021102",shade40:"#032003",shade30:"#063b06",shade20:"#085108",shade10:"#0a5f0a",primary:"#0b6a0b",tint10:"#1a7c1a",tint20:"#2d8e2d",tint30:"#4da64d",tint40:"#9ad29a",tint50:"#c6e7c6",tint60:"#f0f9f0"},ys={shade50:"#001d1f",shade40:"#00373a",shade30:"#00666d",shade20:"#008b94",shade10:"#00a5af",primary:"#00b7c3",tint10:"#18bfca",tint20:"#32c8d1",tint30:"#58d3db",tint40:"#a6e9ed",tint50:"#cef3f5",tint60:"#f2fcfd"},ks={shade50:"#001516",shade40:"#012728",shade30:"#02494c",shade20:"#026467",shade10:"#037679",primary:"#038387",tint10:"#159195",tint20:"#2aa0a4",tint30:"#4cb4b7",tint40:"#9bd9db",tint50:"#c7ebec",tint60:"#f0fafa"};var xs={shade50:"#000f12",shade40:"#001b22",shade30:"#00333f",shade20:"#004555",shade10:"#005265",primary:"#005b70",tint10:"#0f6c81",tint20:"#237d92",tint30:"#4496a9",tint40:"#94c8d4",tint50:"#c3e1e8",tint60:"#eff7f9"};var Ss={shade50:"#001322",shade40:"#002440",shade30:"#004377",shade20:"#005ba1",shade10:"#006cbf",primary:"#0078d4",tint10:"#1a86d9",tint20:"#3595de",tint30:"#5caae5",tint40:"#a9d3f2",tint50:"#d0e7f8",tint60:"#f3f9fd"},Bs={shade50:"#000c16",shade40:"#00172a",shade30:"#002c4e",shade20:"#003b6a",shade10:"#00467e",primary:"#004e8c",tint10:"#125e9a",tint20:"#286fa8",tint30:"#4a89ba",tint40:"#9abfdc",tint50:"#c7dced",tint60:"#f0f6fa"};var ws={shade50:"#0d1126",shade40:"#182047",shade30:"#2c3c85",shade20:"#3c51b4",shade10:"#4760d5",primary:"#4f6bed",tint10:"#637cef",tint20:"#778df1",tint30:"#93a4f4",tint40:"#c8d1fa",tint50:"#e1e6fc",tint60:"#f7f9fe"},Ns={shade50:"#00061d",shade40:"#000c36",shade30:"#001665",shade20:"#001e89",shade10:"#0023a2",primary:"#0027b4",tint10:"#173bbd",tint20:"#3050c6",tint30:"#546fd2",tint40:"#a3b2e8",tint50:"#ccd5f3",tint60:"#f2f4fc"},$s={shade50:"#120f25",shade40:"#221d46",shade30:"#3f3682",shade20:"#5649b0",shade10:"#6656d1",primary:"#7160e8",tint10:"#8172eb",tint20:"#9184ee",tint30:"#a79cf1",tint40:"#d2ccf8",tint50:"#e7e4fb",tint60:"#f9f8fe"},Ps={shade50:"#0f0717",shade40:"#1c0e2b",shade30:"#341a51",shade20:"#46236e",shade10:"#532982",primary:"#5c2e91",tint10:"#6b3f9e",tint20:"#7c52ab",tint30:"#9470bd",tint40:"#c6b1de",tint50:"#e0d3ed",tint60:"#f7f4fb"};var Fs={shade50:"#160418",shade40:"#29072e",shade30:"#4c0d55",shade20:"#671174",shade10:"#7a1589",primary:"#881798",tint10:"#952aa4",tint20:"#a33fb1",tint30:"#b55fc1",tint40:"#d9a7e0",tint50:"#eaceef",tint60:"#faf2fb"},As={shade50:"#1f091d",shade40:"#3a1136",shade30:"#6d2064",shade20:"#932b88",shade10:"#af33a1",primary:"#c239b3",tint10:"#c94cbc",tint20:"#d161c4",tint30:"#da7ed0",tint40:"#edbbe7",tint50:"#f5daf2",tint60:"#fdf5fc"},Cs={shade50:"#1c0b1f",shade40:"#35153a",shade30:"#63276d",shade20:"#863593",shade10:"#9f3faf",primary:"#b146c2",tint10:"#ba58c9",tint20:"#c36bd1",tint30:"#cf87da",tint40:"#e6bfed",tint50:"#f2dcf5",tint60:"#fcf6fd"},Ts={shade50:"#24091b",shade40:"#441232",shade30:"#80215d",shade20:"#ad2d7e",shade10:"#cd3595",primary:"#e43ba6",tint10:"#e750b0",tint20:"#ea66ba",tint30:"#ef85c8",tint40:"#f7c0e3",tint50:"#fbddf0",tint60:"#fef6fb"};var Hs={shade50:"#1f0013",shade40:"#390024",shade30:"#6b0043",shade20:"#91005a",shade10:"#ac006b",primary:"#bf0077",tint10:"#c71885",tint20:"#ce3293",tint30:"#d957a8",tint40:"#eca5d1",tint50:"#f5cee6",tint60:"#fcf2f9"},Is={shade50:"#13000c",shade40:"#240017",shade30:"#43002b",shade20:"#5a003b",shade10:"#6b0045",primary:"#77004d",tint10:"#87105d",tint20:"#98246f",tint30:"#ad4589",tint40:"#d696c0",tint50:"#e9c4dc",tint60:"#faf0f6"},Os={shade50:"#141313",shade40:"#252323",shade30:"#444241",shade20:"#5d5958",shade10:"#6e6968",primary:"#7a7574",tint10:"#8a8584",tint20:"#9a9594",tint30:"#afabaa",tint40:"#d7d4d4",tint50:"#eae8e8",tint60:"#faf9f9"},Ds={shade50:"#0f0e0e",shade40:"#1c1b1a",shade30:"#343231",shade20:"#474443",shade10:"#54514f",primary:"#5d5a58",tint10:"#706d6b",tint20:"#84817e",tint30:"#9e9b99",tint40:"#cecccb",tint50:"#e5e4e3",tint60:"#f8f8f8"};var Ls={shade50:"#111314",shade40:"#1f2426",shade30:"#3b4447",shade20:"#505c60",shade10:"#5f6d71",primary:"#69797e",tint10:"#79898d",tint20:"#89989d",tint30:"#a0adb2",tint40:"#cdd6d8",tint50:"#e4e9ea",tint60:"#f8f9fa"},Es={shade50:"#090a0b",shade40:"#111315",shade30:"#202427",shade20:"#2b3135",shade10:"#333a3f",primary:"#394146",tint10:"#4d565c",tint20:"#626c72",tint30:"#808a90",tint40:"#bcc3c7",tint50:"#dbdfe1",tint60:"#f6f7f8"};var w={red:as,green:an,darkOrange:is,yellow:us,berry:As,lightGreen:bs,marigold:ds},Ae={darkRed:ns,cranberry:nn,pumpkin:ss,peach:cs,gold:ps,brass:hs,brown:fs,forest:gs,seafoam:ms,darkGreen:vs,lightTeal:ys,teal:ks,steel:xs,blue:Ss,royalBlue:Bs,cornflower:ws,navy:Ns,lavender:$s,purple:Ps,grape:Fs,lilac:Cs,pink:Ts,magenta:Hs,plum:Is,beige:Os,mink:Ds,platinum:Ls,anchor:Es},x={cranberry:nn,green:an,orange:ls};var io=["red","green","darkOrange","yellow","berry","lightGreen","marigold"],so=["darkRed","cranberry","pumpkin","peach","gold","brass","brown","forest","seafoam","darkGreen","lightTeal","teal","steel","blue","royalBlue","cornflower","navy","lavender","purple","grape","lilac","pink","magenta","plum","beige","mink","platinum","anchor"];var J={success:"green",warning:"orange",danger:"cranberry"};var rr=io.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background1`]:w[e].tint60,[`colorPalette${r}Background2`]:w[e].tint40,[`colorPalette${r}Background3`]:w[e].primary,[`colorPalette${r}Foreground1`]:w[e].shade10,[`colorPalette${r}Foreground2`]:w[e].shade30,[`colorPalette${r}Foreground3`]:w[e].primary,[`colorPalette${r}BorderActive`]:w[e].primary,[`colorPalette${r}Border1`]:w[e].tint40,[`colorPalette${r}Border2`]:w[e].primary};return Object.assign(t,o)},{});rr.colorPaletteYellowForeground1=w.yellow.shade30;rr.colorPaletteRedForegroundInverted=w.red.tint20;rr.colorPaletteGreenForegroundInverted=w.green.tint20;rr.colorPaletteYellowForegroundInverted=w.yellow.tint40;var Nc=so.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background2`]:Ae[e].tint40,[`colorPalette${r}Foreground2`]:Ae[e].shade30,[`colorPalette${r}BorderActive`]:Ae[e].primary};return Object.assign(t,o)},{}),Ms={...rr,...Nc},ut=Object.entries(J).reduce((t,[e,r])=>{let o=e.slice(0,1).toUpperCase()+e.slice(1),n={[`colorStatus${o}Background1`]:x[r].tint60,[`colorStatus${o}Background2`]:x[r].tint40,[`colorStatus${o}Background3`]:x[r].primary,[`colorStatus${o}Foreground1`]:x[r].shade10,[`colorStatus${o}Foreground2`]:x[r].shade30,[`colorStatus${o}Foreground3`]:x[r].primary,[`colorStatus${o}ForegroundInverted`]:x[r].tint30,[`colorStatus${o}BorderActive`]:x[r].primary,[`colorStatus${o}Border1`]:x[r].tint40,[`colorStatus${o}Border2`]:x[r].primary};return Object.assign(t,n)},{});ut.colorStatusDangerBackground3Hover=x[J.danger].shade10;ut.colorStatusDangerBackground3Pressed=x[J.danger].shade20;ut.colorStatusWarningForeground1=x[J.warning].shade20;ut.colorStatusWarningForeground3=x[J.warning].shade20;ut.colorStatusWarningBorder2=x[J.warning].shade20;var zs=t=>({colorNeutralForeground1:s[14],colorNeutralForeground1Hover:s[14],colorNeutralForeground1Pressed:s[14],colorNeutralForeground1Selected:s[14],colorNeutralForeground2:s[26],colorNeutralForeground2Hover:s[14],colorNeutralForeground2Pressed:s[14],colorNeutralForeground2Selected:s[14],colorNeutralForeground2BrandHover:t[80],colorNeutralForeground2BrandPressed:t[70],colorNeutralForeground2BrandSelected:t[80],colorNeutralForeground3:s[38],colorNeutralForeground3Hover:s[26],colorNeutralForeground3Pressed:s[26],colorNeutralForeground3Selected:s[26],colorNeutralForeground3BrandHover:t[80],colorNeutralForeground3BrandPressed:t[70],colorNeutralForeground3BrandSelected:t[80],colorNeutralForeground4:s[44],colorNeutralForeground5:s[38],colorNeutralForeground5Hover:s[14],colorNeutralForeground5Pressed:s[14],colorNeutralForeground5Selected:s[14],colorNeutralForegroundDisabled:s[74],colorNeutralForegroundInvertedDisabled:G[40],colorBrandForegroundLink:t[70],colorBrandForegroundLinkHover:t[60],colorBrandForegroundLinkPressed:t[40],colorBrandForegroundLinkSelected:t[70],colorNeutralForeground2Link:s[26],colorNeutralForeground2LinkHover:s[14],colorNeutralForeground2LinkPressed:s[14],colorNeutralForeground2LinkSelected:s[14],colorCompoundBrandForeground1:t[80],colorCompoundBrandForeground1Hover:t[70],colorCompoundBrandForeground1Pressed:t[60],colorBrandForeground1:t[80],colorBrandForeground2:t[70],colorBrandForeground2Hover:t[60],colorBrandForeground2Pressed:t[30],colorNeutralForeground1Static:s[14],colorNeutralForegroundStaticInverted:g,colorNeutralForegroundInverted:g,colorNeutralForegroundInvertedHover:g,colorNeutralForegroundInvertedPressed:g,colorNeutralForegroundInvertedSelected:g,colorNeutralForegroundInverted2:g,colorNeutralForegroundOnBrand:g,colorNeutralForegroundInvertedLink:g,colorNeutralForegroundInvertedLinkHover:g,colorNeutralForegroundInvertedLinkPressed:g,colorNeutralForegroundInvertedLinkSelected:g,colorBrandForegroundInverted:t[100],colorBrandForegroundInvertedHover:t[110],colorBrandForegroundInvertedPressed:t[100],colorBrandForegroundOnLight:t[80],colorBrandForegroundOnLightHover:t[70],colorBrandForegroundOnLightPressed:t[50],colorBrandForegroundOnLightSelected:t[60],colorNeutralBackground1:g,colorNeutralBackground1Hover:s[96],colorNeutralBackground1Pressed:s[88],colorNeutralBackground1Selected:s[92],colorNeutralBackground2:s[98],colorNeutralBackground2Hover:s[94],colorNeutralBackground2Pressed:s[86],colorNeutralBackground2Selected:s[90],colorNeutralBackground3:s[96],colorNeutralBackground3Hover:s[92],colorNeutralBackground3Pressed:s[84],colorNeutralBackground3Selected:s[88],colorNeutralBackground4:s[94],colorNeutralBackground4Hover:s[98],colorNeutralBackground4Pressed:s[96],colorNeutralBackground4Selected:g,colorNeutralBackground5:s[92],colorNeutralBackground5Hover:s[96],colorNeutralBackground5Pressed:s[94],colorNeutralBackground5Selected:s[98],colorNeutralBackground6:s[90],colorNeutralBackground7:"#00000000",colorNeutralBackground7Hover:s[92],colorNeutralBackground7Pressed:s[84],colorNeutralBackground7Selected:"#00000000",colorNeutralBackground8:s[99],colorNeutralBackgroundInverted:s[16],colorNeutralBackgroundInvertedHover:s[24],colorNeutralBackgroundInvertedPressed:s[12],colorNeutralBackgroundInvertedSelected:s[22],colorNeutralBackgroundStatic:s[20],colorNeutralBackgroundAlpha:G[50],colorNeutralBackgroundAlpha2:G[80],colorSubtleBackground:"transparent",colorSubtleBackgroundHover:s[96],colorSubtleBackgroundPressed:s[88],colorSubtleBackgroundSelected:s[92],colorSubtleBackgroundLightAlphaHover:G[70],colorSubtleBackgroundLightAlphaPressed:G[50],colorSubtleBackgroundLightAlphaSelected:"transparent",colorSubtleBackgroundInverted:"transparent",colorSubtleBackgroundInvertedHover:ie[10],colorSubtleBackgroundInvertedPressed:ie[30],colorSubtleBackgroundInvertedSelected:ie[20],colorTransparentBackground:"transparent",colorTransparentBackgroundHover:"transparent",colorTransparentBackgroundPressed:"transparent",colorTransparentBackgroundSelected:"transparent",colorNeutralBackgroundDisabled:s[94],colorNeutralBackgroundDisabled2:g,colorNeutralBackgroundInvertedDisabled:G[10],colorNeutralStencil1:s[90],colorNeutralStencil2:s[98],colorNeutralStencil1Alpha:ie[10],colorNeutralStencil2Alpha:ie[5],colorBackgroundOverlay:ie[40],colorScrollbarOverlay:ie[50],colorBrandBackground:t[80],colorBrandBackgroundHover:t[70],colorBrandBackgroundPressed:t[40],colorBrandBackgroundSelected:t[60],colorCompoundBrandBackground:t[80],colorCompoundBrandBackgroundHover:t[70],colorCompoundBrandBackgroundPressed:t[60],colorBrandBackgroundStatic:t[80],colorBrandBackground2:t[160],colorBrandBackground2Hover:t[150],colorBrandBackground2Pressed:t[130],colorBrandBackground3Static:t[60],colorBrandBackground4Static:t[40],colorBrandBackgroundInverted:g,colorBrandBackgroundInvertedHover:t[160],colorBrandBackgroundInvertedPressed:t[140],colorBrandBackgroundInvertedSelected:t[150],colorNeutralCardBackground:s[98],colorNeutralCardBackgroundHover:g,colorNeutralCardBackgroundPressed:s[96],colorNeutralCardBackgroundSelected:s[92],colorNeutralCardBackgroundDisabled:s[94],colorNeutralStrokeAccessible:s[38],colorNeutralStrokeAccessibleHover:s[34],colorNeutralStrokeAccessiblePressed:s[30],colorNeutralStrokeAccessibleSelected:t[80],colorNeutralStroke1:s[82],colorNeutralStroke1Hover:s[78],colorNeutralStroke1Pressed:s[70],colorNeutralStroke1Selected:s[74],colorNeutralStroke2:s[88],colorNeutralStroke3:s[94],colorNeutralStroke4:s[92],colorNeutralStroke4Hover:s[88],colorNeutralStroke4Pressed:s[84],colorNeutralStroke4Selected:s[92],colorNeutralStrokeSubtle:s[88],colorNeutralStrokeOnBrand:g,colorNeutralStrokeOnBrand2:g,colorNeutralStrokeOnBrand2Hover:g,colorNeutralStrokeOnBrand2Pressed:g,colorNeutralStrokeOnBrand2Selected:g,colorBrandStroke1:t[80],colorBrandStroke2:t[140],colorBrandStroke2Hover:t[120],colorBrandStroke2Pressed:t[80],colorBrandStroke2Contrast:t[140],colorCompoundBrandStroke:t[80],colorCompoundBrandStrokeHover:t[70],colorCompoundBrandStrokePressed:t[60],colorNeutralStrokeDisabled:s[88],colorNeutralStrokeDisabled2:s[92],colorNeutralStrokeInvertedDisabled:G[40],colorTransparentStroke:"transparent",colorTransparentStrokeInteractive:"transparent",colorTransparentStrokeDisabled:"transparent",colorNeutralStrokeAlpha:ie[5],colorNeutralStrokeAlpha2:G[20],colorStrokeFocus1:g,colorStrokeFocus2:Ct,colorNeutralShadowAmbient:"rgba(0,0,0,0.12)",colorNeutralShadowKey:"rgba(0,0,0,0.14)",colorNeutralShadowAmbientLighter:"rgba(0,0,0,0.06)",colorNeutralShadowKeyLighter:"rgba(0,0,0,0.07)",colorNeutralShadowAmbientDarker:"rgba(0,0,0,0.20)",colorNeutralShadowKeyDarker:"rgba(0,0,0,0.24)",colorBrandShadowAmbient:"rgba(0,0,0,0.30)",colorBrandShadowKey:"rgba(0,0,0,0.25)"});var or={borderRadiusNone:"0",borderRadiusSmall:"2px",borderRadiusMedium:"4px",borderRadiusLarge:"6px",borderRadiusXLarge:"8px",borderRadius2XLarge:"12px",borderRadius3XLarge:"16px",borderRadius4XLarge:"24px",borderRadius5XLarge:"32px",borderRadius6XLarge:"40px",borderRadiusCircular:"10000px"};var lo={curveAccelerateMax:"cubic-bezier(0.9,0.1,1,0.2)",curveAccelerateMid:"cubic-bezier(1,0,1,1)",curveAccelerateMin:"cubic-bezier(0.8,0,0.78,1)",curveDecelerateMax:"cubic-bezier(0.1,0.9,0.2,1)",curveDecelerateMid:"cubic-bezier(0,0,0,1)",curveDecelerateMin:"cubic-bezier(0.33,0,0.1,1)",curveEasyEaseMax:"cubic-bezier(0.8,0,0.2,1)",curveEasyEase:"cubic-bezier(0.33,0,0.67,1)",curveLinear:"cubic-bezier(0,0,1,1)"};var co={durationUltraFast:"50ms",durationFaster:"100ms",durationFast:"150ms",durationNormal:"200ms",durationGentle:"250ms",durationSlow:"300ms",durationSlower:"400ms",durationUltraSlow:"500ms"};var nr={fontSizeBase100:"10px",fontSizeBase200:"12px",fontSizeBase300:"14px",fontSizeBase400:"16px",fontSizeBase500:"20px",fontSizeBase600:"24px",fontSizeHero700:"28px",fontSizeHero800:"32px",fontSizeHero900:"40px",fontSizeHero1000:"68px"},ar={lineHeightBase100:"14px",lineHeightBase200:"16px",lineHeightBase300:"20px",lineHeightBase400:"22px",lineHeightBase500:"28px",lineHeightBase600:"32px",lineHeightHero700:"36px",lineHeightHero800:"40px",lineHeightHero900:"52px",lineHeightHero1000:"92px"},ir={fontWeightRegular:400,fontWeightMedium:500,fontWeightSemibold:600,fontWeightBold:700},sr={fontFamilyBase:"'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif",fontFamilyMonospace:"Consolas, 'Courier New', Courier, monospace",fontFamilyNumeric:"Bahnschrift, 'Segoe UI', 'Segoe UI Web (West European)', -apple-system, BlinkMacSystemFont, Roboto, 'Helvetica Neue', sans-serif"};var L={none:"0",xxs:"2px",xs:"4px",sNudge:"6px",s:"8px",mNudge:"10px",m:"12px",l:"16px",xl:"20px",xxl:"24px",xxxl:"32px"},uo={spacingHorizontalNone:L.none,spacingHorizontalXXS:L.xxs,spacingHorizontalXS:L.xs,spacingHorizontalSNudge:L.sNudge,spacingHorizontalS:L.s,spacingHorizontalMNudge:L.mNudge,spacingHorizontalM:L.m,spacingHorizontalL:L.l,spacingHorizontalXL:L.xl,spacingHorizontalXXL:L.xxl,spacingHorizontalXXXL:L.xxxl},po={spacingVerticalNone:L.none,spacingVerticalXXS:L.xxs,spacingVerticalXS:L.xs,spacingVerticalSNudge:L.sNudge,spacingVerticalS:L.s,spacingVerticalMNudge:L.mNudge,spacingVerticalM:L.m,spacingVerticalL:L.l,spacingVerticalXL:L.xl,spacingVerticalXXL:L.xxl,spacingVerticalXXXL:L.xxxl};var lr={strokeWidthThin:"1px",strokeWidthThick:"2px",strokeWidthThicker:"3px",strokeWidthThickest:"4px"};function Tt(t,e,r=""){return{[`shadow2${r}`]:`0 0 2px ${t}, 0 1px 2px ${e}`,[`shadow4${r}`]:`0 0 2px ${t}, 0 2px 4px ${e}`,[`shadow8${r}`]:`0 0 2px ${t}, 0 4px 8px ${e}`,[`shadow16${r}`]:`0 0 2px ${t}, 0 8px 16px ${e}`,[`shadow28${r}`]:`0 0 8px ${t}, 0 14px 28px ${e}`,[`shadow64${r}`]:`0 0 8px ${t}, 0 32px 64px ${e}`}}var Rs=t=>{let e=zs(t);return{...or,...nr,...ar,...sr,...ir,...lr,...uo,...po,...co,...lo,...e,...Ms,...ut,...Tt(e.colorNeutralShadowAmbient,e.colorNeutralShadowKey),...Tt(e.colorBrandShadowAmbient,e.colorBrandShadowKey,"Brand")}};var ho={10:"#061724",20:"#082338",30:"#0a2e4a",40:"#0c3b5e",50:"#0e4775",60:"#0f548c",70:"#115ea3",80:"#0f6cbd",90:"#2886de",100:"#479ef5",110:"#62abf5",120:"#77b7f7",130:"#96c6fa",140:"#b4d6fa",150:"#cfe4fa",160:"#ebf3fc"};var Ce=io.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background1`]:w[e].shade40,[`colorPalette${r}Background2`]:w[e].shade30,[`colorPalette${r}Background3`]:w[e].primary,[`colorPalette${r}Foreground1`]:w[e].tint30,[`colorPalette${r}Foreground2`]:w[e].tint40,[`colorPalette${r}Foreground3`]:w[e].tint20,[`colorPalette${r}BorderActive`]:w[e].tint30,[`colorPalette${r}Border1`]:w[e].primary,[`colorPalette${r}Border2`]:w[e].tint20};return Object.assign(t,o)},{});Ce.colorPaletteRedForeground3=w.red.tint30;Ce.colorPaletteRedBorder2=w.red.tint30;Ce.colorPaletteGreenForeground3=w.green.tint40;Ce.colorPaletteGreenBorder2=w.green.tint40;Ce.colorPaletteDarkOrangeForeground3=w.darkOrange.tint30;Ce.colorPaletteDarkOrangeBorder2=w.darkOrange.tint30;Ce.colorPaletteRedForegroundInverted=w.red.primary;Ce.colorPaletteGreenForegroundInverted=w.green.primary;Ce.colorPaletteYellowForegroundInverted=w.yellow.shade30;var sn=so.reduce((t,e)=>{let r=e.slice(0,1).toUpperCase()+e.slice(1),o={[`colorPalette${r}Background2`]:Ae[e].shade30,[`colorPalette${r}Foreground2`]:Ae[e].tint40,[`colorPalette${r}BorderActive`]:Ae[e].tint30};return Object.assign(t,o)},{});sn.colorPaletteDarkRedBackground2=Ae.darkRed.shade20;sn.colorPalettePlumBackground2=Ae.plum.shade20;var _s={...Ce,...sn},We=Object.entries(J).reduce((t,[e,r])=>{let o=e.slice(0,1).toUpperCase()+e.slice(1),n={[`colorStatus${o}Background1`]:x[r].shade40,[`colorStatus${o}Background2`]:x[r].shade30,[`colorStatus${o}Background3`]:x[r].primary,[`colorStatus${o}Foreground1`]:x[r].tint30,[`colorStatus${o}Foreground2`]:x[r].tint40,[`colorStatus${o}Foreground3`]:x[r].tint20,[`colorStatus${o}BorderActive`]:x[r].tint30,[`colorStatus${o}ForegroundInverted`]:x[r].shade10,[`colorStatus${o}Border1`]:x[r].primary,[`colorStatus${o}Border2`]:x[r].tint20};return Object.assign(t,n)},{});We.colorStatusDangerBackground3Hover=x[J.danger].shade10;We.colorStatusDangerBackground3Pressed=x[J.danger].shade20;We.colorStatusDangerForeground3=x[J.danger].tint40;We.colorStatusDangerBorder2=x[J.danger].tint30;We.colorStatusSuccessForeground3=x[J.success].tint40;We.colorStatusSuccessBorder2=x[J.success].tint40;We.colorStatusWarningForegroundInverted=x[J.warning].shade20;var cr=Rs(ho);var Vs=t=>({colorNeutralForeground1:g,colorNeutralForeground1Hover:g,colorNeutralForeground1Pressed:g,colorNeutralForeground1Selected:g,colorNeutralForeground2:s[84],colorNeutralForeground2Hover:g,colorNeutralForeground2Pressed:g,colorNeutralForeground2Selected:g,colorNeutralForeground2BrandHover:t[100],colorNeutralForeground2BrandPressed:t[90],colorNeutralForeground2BrandSelected:t[100],colorNeutralForeground3:s[68],colorNeutralForeground3Hover:s[84],colorNeutralForeground3Pressed:s[84],colorNeutralForeground3Selected:s[84],colorNeutralForeground3BrandHover:t[100],colorNeutralForeground3BrandPressed:t[90],colorNeutralForeground3BrandSelected:t[100],colorNeutralForeground4:s[60],colorNeutralForeground5:s[68],colorNeutralForeground5Hover:g,colorNeutralForeground5Pressed:g,colorNeutralForeground5Selected:g,colorNeutralForegroundDisabled:s[36],colorNeutralForegroundInvertedDisabled:G[40],colorBrandForegroundLink:t[100],colorBrandForegroundLinkHover:t[110],colorBrandForegroundLinkPressed:t[90],colorBrandForegroundLinkSelected:t[100],colorNeutralForeground2Link:s[84],colorNeutralForeground2LinkHover:g,colorNeutralForeground2LinkPressed:g,colorNeutralForeground2LinkSelected:g,colorCompoundBrandForeground1:t[100],colorCompoundBrandForeground1Hover:t[110],colorCompoundBrandForeground1Pressed:t[90],colorBrandForeground1:t[100],colorBrandForeground2:t[110],colorBrandForeground2Hover:t[130],colorBrandForeground2Pressed:t[160],colorNeutralForeground1Static:s[14],colorNeutralForegroundStaticInverted:g,colorNeutralForegroundInverted:s[14],colorNeutralForegroundInvertedHover:s[14],colorNeutralForegroundInvertedPressed:s[14],colorNeutralForegroundInvertedSelected:s[14],colorNeutralForegroundInverted2:s[14],colorNeutralForegroundOnBrand:g,colorNeutralForegroundInvertedLink:g,colorNeutralForegroundInvertedLinkHover:g,colorNeutralForegroundInvertedLinkPressed:g,colorNeutralForegroundInvertedLinkSelected:g,colorBrandForegroundInverted:t[80],colorBrandForegroundInvertedHover:t[70],colorBrandForegroundInvertedPressed:t[60],colorBrandForegroundOnLight:t[80],colorBrandForegroundOnLightHover:t[70],colorBrandForegroundOnLightPressed:t[50],colorBrandForegroundOnLightSelected:t[60],colorNeutralBackground1:s[16],colorNeutralBackground1Hover:s[24],colorNeutralBackground1Pressed:s[12],colorNeutralBackground1Selected:s[22],colorNeutralBackground2:s[12],colorNeutralBackground2Hover:s[20],colorNeutralBackground2Pressed:s[8],colorNeutralBackground2Selected:s[18],colorNeutralBackground3:s[8],colorNeutralBackground3Hover:s[16],colorNeutralBackground3Pressed:s[4],colorNeutralBackground3Selected:s[14],colorNeutralBackground4:s[4],colorNeutralBackground4Hover:s[12],colorNeutralBackground4Pressed:Ct,colorNeutralBackground4Selected:s[10],colorNeutralBackground5:Ct,colorNeutralBackground5Hover:s[8],colorNeutralBackground5Pressed:s[2],colorNeutralBackground5Selected:s[6],colorNeutralBackground6:s[20],colorNeutralBackground7:"#00000000",colorNeutralBackground7Hover:s[10],colorNeutralBackground7Pressed:s[4],colorNeutralBackground7Selected:"#00000000",colorNeutralBackground8:s[16],colorNeutralBackgroundInverted:g,colorNeutralBackgroundInvertedHover:s[96],colorNeutralBackgroundInvertedPressed:s[88],colorNeutralBackgroundInvertedSelected:s[92],colorNeutralBackgroundStatic:s[24],colorNeutralBackgroundAlpha:rs[50],colorNeutralBackgroundAlpha2:os[70],colorSubtleBackground:"transparent",colorSubtleBackgroundHover:s[22],colorSubtleBackgroundPressed:s[18],colorSubtleBackgroundSelected:s[20],colorSubtleBackgroundLightAlphaHover:on[80],colorSubtleBackgroundLightAlphaPressed:on[50],colorSubtleBackgroundLightAlphaSelected:"transparent",colorSubtleBackgroundInverted:"transparent",colorSubtleBackgroundInvertedHover:ie[10],colorSubtleBackgroundInvertedPressed:ie[30],colorSubtleBackgroundInvertedSelected:ie[20],colorTransparentBackground:"transparent",colorTransparentBackgroundHover:"transparent",colorTransparentBackgroundPressed:"transparent",colorTransparentBackgroundSelected:"transparent",colorNeutralBackgroundDisabled:s[8],colorNeutralBackgroundDisabled2:s[16],colorNeutralBackgroundInvertedDisabled:G[10],colorNeutralStencil1:s[34],colorNeutralStencil2:s[20],colorNeutralStencil1Alpha:G[10],colorNeutralStencil2Alpha:G[5],colorBackgroundOverlay:ie[50],colorScrollbarOverlay:G[60],colorBrandBackground:t[70],colorBrandBackgroundHover:t[80],colorBrandBackgroundPressed:t[40],colorBrandBackgroundSelected:t[60],colorCompoundBrandBackground:t[100],colorCompoundBrandBackgroundHover:t[110],colorCompoundBrandBackgroundPressed:t[90],colorBrandBackgroundStatic:t[80],colorBrandBackground2:t[20],colorBrandBackground2Hover:t[40],colorBrandBackground2Pressed:t[10],colorBrandBackground3Static:t[60],colorBrandBackground4Static:t[40],colorBrandBackgroundInverted:g,colorBrandBackgroundInvertedHover:t[160],colorBrandBackgroundInvertedPressed:t[140],colorBrandBackgroundInvertedSelected:t[150],colorNeutralCardBackground:s[20],colorNeutralCardBackgroundHover:s[24],colorNeutralCardBackgroundPressed:s[18],colorNeutralCardBackgroundSelected:s[22],colorNeutralCardBackgroundDisabled:s[8],colorNeutralStrokeAccessible:s[68],colorNeutralStrokeAccessibleHover:s[74],colorNeutralStrokeAccessiblePressed:s[70],colorNeutralStrokeAccessibleSelected:t[100],colorNeutralStroke1:s[40],colorNeutralStroke1Hover:s[46],colorNeutralStroke1Pressed:s[42],colorNeutralStroke1Selected:s[44],colorNeutralStroke2:s[32],colorNeutralStroke3:s[24],colorNeutralStroke4:s[24],colorNeutralStroke4Hover:s[18],colorNeutralStroke4Pressed:s[14],colorNeutralStroke4Selected:s[24],colorNeutralStrokeSubtle:s[4],colorNeutralStrokeOnBrand:s[16],colorNeutralStrokeOnBrand2:g,colorNeutralStrokeOnBrand2Hover:g,colorNeutralStrokeOnBrand2Pressed:g,colorNeutralStrokeOnBrand2Selected:g,colorBrandStroke1:t[100],colorBrandStroke2:t[50],colorBrandStroke2Hover:t[50],colorBrandStroke2Pressed:t[30],colorBrandStroke2Contrast:t[50],colorCompoundBrandStroke:t[100],colorCompoundBrandStrokeHover:t[110],colorCompoundBrandStrokePressed:t[90],colorNeutralStrokeDisabled:s[26],colorNeutralStrokeDisabled2:s[24],colorNeutralStrokeInvertedDisabled:G[40],colorTransparentStroke:"transparent",colorTransparentStrokeInteractive:"transparent",colorTransparentStrokeDisabled:"transparent",colorNeutralStrokeAlpha:G[10],colorNeutralStrokeAlpha2:G[20],colorStrokeFocus1:Ct,colorStrokeFocus2:g,colorNeutralShadowAmbient:"rgba(0,0,0,0.24)",colorNeutralShadowKey:"rgba(0,0,0,0.28)",colorNeutralShadowAmbientLighter:"rgba(0,0,0,0.12)",colorNeutralShadowKeyLighter:"rgba(0,0,0,0.14)",colorNeutralShadowAmbientDarker:"rgba(0,0,0,0.40)",colorNeutralShadowKeyDarker:"rgba(0,0,0,0.48)",colorBrandShadowAmbient:"rgba(0,0,0,0.30)",colorBrandShadowKey:"rgba(0,0,0,0.25)"});var js=t=>{let e=Vs(t);return{...or,...nr,...ar,...sr,...ir,...lr,...uo,...po,...co,...lo,...e,..._s,...We,...Tt(e.colorNeutralShadowAmbient,e.colorNeutralShadowKey),...Tt(e.colorBrandShadowAmbient,e.colorBrandShadowKey,"Brand")}};var dr=js(ho);var fo=matchMedia("(prefers-color-scheme: dark)");function Ws(){let t=fo.matches?"#4CC2FF":"#0067C0";ts({...fo.matches?dr:cr,colorBrandBackground:t,colorCompoundBrandBackground:t,colorCompoundBrandForeground1:t,colorCompoundBrandStroke:t,...fo.matches?{colorNeutralForegroundOnBrand:"#000",colorNeutralForegroundInverted:"#000"}:{},fontFamilyBase:"'Segoe UI Variable', 'Segoe UI', sans-serif"})}fo.addEventListener("change",Ws);Ws();})();
