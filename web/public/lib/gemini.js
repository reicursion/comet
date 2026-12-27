(()=>{var yt=()=>{};var Tt=function(e){let t=[],n=0;for(let s=0;s<e.length;s++){let i=e.charCodeAt(s);i<128?t[n++]=i:i<2048?(t[n++]=i>>6|192,t[n++]=i&63|128):(i&64512)===55296&&s+1<e.length&&(e.charCodeAt(s+1)&64512)===56320?(i=65536+((i&1023)<<10)+(e.charCodeAt(++s)&1023),t[n++]=i>>18|240,t[n++]=i>>12&63|128,t[n++]=i>>6&63|128,t[n++]=i&63|128):(t[n++]=i>>12|224,t[n++]=i>>6&63|128,t[n++]=i&63|128)}return t},$n=function(e){let t=[],n=0,s=0;for(;n<e.length;){let i=e[n++];if(i<128)t[s++]=String.fromCharCode(i);else if(i>191&&i<224){let r=e[n++];t[s++]=String.fromCharCode((i&31)<<6|r&63)}else if(i>239&&i<365){let r=e[n++],o=e[n++],a=e[n++],c=((i&7)<<18|(r&63)<<12|(o&63)<<6|a&63)-65536;t[s++]=String.fromCharCode(55296+(c>>10)),t[s++]=String.fromCharCode(56320+(c&1023))}else{let r=e[n++],o=e[n++];t[s++]=String.fromCharCode((i&15)<<12|(r&63)<<6|o&63)}}return t.join("")},ee={byteToCharMap_:null,charToByteMap_:null,byteToCharMapWebSafe_:null,charToByteMapWebSafe_:null,ENCODED_VALS_BASE:"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789",get ENCODED_VALS(){return this.ENCODED_VALS_BASE+"+/="},get ENCODED_VALS_WEBSAFE(){return this.ENCODED_VALS_BASE+"-_."},HAS_NATIVE_SUPPORT:typeof atob=="function",encodeByteArray(e,t){if(!Array.isArray(e))throw Error("encodeByteArray takes an array as a parameter");this.init_();let n=t?this.byteToCharMapWebSafe_:this.byteToCharMap_,s=[];for(let i=0;i<e.length;i+=3){let r=e[i],o=i+1<e.length,a=o?e[i+1]:0,c=i+2<e.length,l=c?e[i+2]:0,d=r>>2,h=(r&3)<<4|a>>4,p=(a&15)<<2|l>>6,w=l&63;c||(w=64,o||(p=64)),s.push(n[d],n[h],n[p],n[w])}return s.join("")},encodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?btoa(e):this.encodeByteArray(Tt(e),t)},decodeString(e,t){return this.HAS_NATIVE_SUPPORT&&!t?atob(e):$n(this.decodeStringToByteArray(e,t))},decodeStringToByteArray(e,t){this.init_();let n=t?this.charToByteMapWebSafe_:this.charToByteMap_,s=[];for(let i=0;i<e.length;){let r=n[e.charAt(i++)],a=i<e.length?n[e.charAt(i)]:0;++i;let l=i<e.length?n[e.charAt(i)]:64;++i;let h=i<e.length?n[e.charAt(i)]:64;if(++i,r==null||a==null||l==null||h==null)throw new Ce;let p=r<<2|a>>4;if(s.push(p),l!==64){let w=a<<4&240|l>>2;if(s.push(w),h!==64){let W=l<<6&192|h;s.push(W)}}}return s},init_(){if(!this.byteToCharMap_){this.byteToCharMap_={},this.charToByteMap_={},this.byteToCharMapWebSafe_={},this.charToByteMapWebSafe_={};for(let e=0;e<this.ENCODED_VALS.length;e++)this.byteToCharMap_[e]=this.ENCODED_VALS.charAt(e),this.charToByteMap_[this.byteToCharMap_[e]]=e,this.byteToCharMapWebSafe_[e]=this.ENCODED_VALS_WEBSAFE.charAt(e),this.charToByteMapWebSafe_[this.byteToCharMapWebSafe_[e]]=e,e>=this.ENCODED_VALS_BASE.length&&(this.charToByteMap_[this.ENCODED_VALS_WEBSAFE.charAt(e)]=e,this.charToByteMapWebSafe_[this.ENCODED_VALS.charAt(e)]=e)}}},Ce=class extends Error{constructor(){super(...arguments),this.name="DecodeBase64StringError"}},Gn=function(e){let t=Tt(e);return ee.encodeByteArray(t,!0)},Re=function(e){return Gn(e).replace(/\./g,"")},St=function(e){try{return ee.decodeString(e,!0)}catch(t){console.error("base64Decode failed: ",t)}return null};function L(e){return Ct(void 0,e)}function Ct(e,t){if(!(t instanceof Object))return t;switch(t.constructor){case Date:let n=t;return new Date(n.getTime());case Object:e===void 0&&(e={});break;case Array:e=[];break;default:return t}for(let n in t)!t.hasOwnProperty(n)||!Vn(n)||(e[n]=Ct(e[n],t[n]));return e}function Vn(e){return e!=="__proto__"}function j(){if(typeof self<"u")return self;if(typeof window<"u")return window;if(typeof global<"u")return global;throw new Error("Unable to locate global object.")}var Wn=()=>j().__FIREBASE_DEFAULTS__,jn=()=>{if(typeof process>"u"||typeof process.env>"u")return;let e=process.env.__FIREBASE_DEFAULTS__;if(e)return JSON.parse(e)},zn=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]|::1)$/i,qn=/^(?:(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)*localhost|127\.0\.0\.1|\[::1\]):(\d{1,5})$/i,wt=new Set;function Se(e){wt.has(e)||(wt.add(e),console.warn(`[@firebase/util] ${e}`))}function Kn(e){if(typeof e!="string")return!1;let t=qn.exec(e);if(!t)return!1;let n=Number(t[1]);return n>=1&&n<=65535}function Yn(e){if(!e||typeof e!="object"||Array.isArray(e))return;let t=e;if("forceEnvironment"in t&&(Se("Ignoring `forceEnvironment` in the __FIREBASE_DEFAULTS__ cookie."),delete t.forceEnvironment),"emulatorHosts"in t){let n=typeof location<"u"&&location?location.hostname:document.location?.hostname;if(!n||!zn.test(n))Se(`Ignoring \`emulatorHosts\` in the __FIREBASE_DEFAULTS__ cookie because '${n||"unknown"}' is not a loopback address, so the SDK will connect to production services. Call connect*Emulator() to use the emulators here.`),delete t.emulatorHosts;else if(!t.emulatorHosts||typeof t.emulatorHosts!="object"||Array.isArray(t.emulatorHosts))delete t.emulatorHosts;else{for(let s of Object.keys(t.emulatorHosts)){let i=t.emulatorHosts[s];Kn(i)||(Se(`Ignoring \`emulatorHosts.${s}\` in the __FIREBASE_DEFAULTS__ cookie because '${String(i)}' is not a loopback host, so '${s}' will connect to production. Call connect*Emulator() to use an emulator on another host.`),delete t.emulatorHosts[s])}Object.keys(t.emulatorHosts).length===0&&delete t.emulatorHosts}}return Object.keys(t).length>0?t:void 0}var Jn=()=>{if(typeof document>"u")return;let e;try{e=document.cookie.match(/__FIREBASE_DEFAULTS__=([^;]+)/)}catch{return}let t=e&&St(e[1]);return t?Yn(JSON.parse(t)):void 0},Xn=()=>{try{return yt()||Wn()||jn()||Jn()}catch(e){console.info(`Unable to get __FIREBASE_DEFAULTS__ due to: ${e}`);return}};var Oe=()=>Xn()?.config;var v=class{constructor(){this.reject=()=>{},this.resolve=()=>{},this.promise=new Promise((t,n)=>{this.resolve=t,this.reject=n})}wrapCallback(t){return(n,s)=>{n?this.reject(n):this.resolve(s),typeof t=="function"&&(this.promise.catch(()=>{}),t.length===1?t(n):t(n,s))}}};function Rt(){let e=typeof chrome=="object"?chrome.runtime:typeof browser=="object"?browser.runtime:void 0;return typeof e=="object"&&e.id!==void 0}function z(){try{return typeof indexedDB=="object"}catch{return!1}}function Ot(){return new Promise((e,t)=>{try{let n=!0,s="validate-browser-context-for-indexeddb-analytics-module",i=self.indexedDB.open(s);i.onsuccess=()=>{i.result.close(),n||self.indexedDB.deleteDatabase(s),e(!0)},i.onupgradeneeded=()=>{n=!1},i.onerror=()=>{t(i.error?.message||"")}}catch(n){t(n)}})}var Qn="FirebaseError",T=class e extends Error{constructor(t,n,s){super(n),this.code=t,this.customData=s,this.name=Qn,Object.setPrototypeOf(this,e.prototype),Error.captureStackTrace&&Error.captureStackTrace(this,U.prototype.create)}},U=class{constructor(t,n,s){this.service=t,this.serviceName=n,this.errors=s}create(t,...n){let s=n[0]||{},i=`${this.service}/${t}`,r=this.errors[t],o=r?Zn(r,s):"Error",a=`${this.serviceName}: ${o} (${i}).`;return new T(i,a,s)}};function Zn(e,t){try{let n=0,s="";for(;n<e.length;){let i=e.indexOf("{$",n);if(i===-1){s+=e.substring(n);break}let r=e.indexOf("}",i+2);if(r===-1){s+=e.substring(n);break}let o=e.substring(i+2,r),a=t[o];s+=e.substring(n,i)+(a!=null?String(a):`<${o}?>`),n=r+1}return s}catch{return e}}function te(e,t){if(e===t)return!0;let n=Object.keys(e),s=Object.keys(t);for(let i of n){if(!s.includes(i))return!1;let r=e[i],o=t[i];if(At(r)&&At(o)){if(!te(r,o))return!1}else if(r!==o)return!1}for(let i of s)if(!n.includes(i))return!1;return!0}function At(e){return e!==null&&typeof e=="object"}var es=1e3,ts=2,ns=14400*1e3,ss=.5;function It(e,t=es,n=ts){let s=t*Math.pow(n,e),i=Math.round(ss*s*(Math.random()-.5)*2);return Math.min(ns,s+i)}function ne(e){return e&&e._delegate?e._delegate:e}var A=class{constructor(t,n,s){this.name=t,this.instanceFactory=n,this.type=s,this.multipleInstances=!1,this.serviceProps={},this.instantiationMode="LAZY",this.onInstanceCreated=null}setInstantiationMode(t){return this.instantiationMode=t,this}setMultipleInstances(t){return this.multipleInstances=t,this}setServiceProps(t){return this.serviceProps=t,this}setInstanceCreatedCallback(t){return this.onInstanceCreated=t,this}};var H="[DEFAULT]";var Ie=class{constructor(t,n){this.name=t,this.container=n,this.component=null,this.instances=new Map,this.instancesDeferred=new Map,this.instancesOptions=new Map,this.onInitCallbacks=new Map}get(t){let n=this.normalizeInstanceIdentifier(t);if(!this.instancesDeferred.has(n)){let s=new v;if(this.instancesDeferred.set(n,s),this.isInitialized(n)||this.shouldAutoInitialize())try{let i=this.getOrInitializeService({instanceIdentifier:n});i&&s.resolve(i)}catch{}}return this.instancesDeferred.get(n).promise}getImmediate(t){let n=this.normalizeInstanceIdentifier(t?.identifier),s=t?.optional??!1;if(this.isInitialized(n)||this.shouldAutoInitialize())try{return this.getOrInitializeService({instanceIdentifier:n})}catch(i){if(s)return null;throw i}else{if(s)return null;throw Error(`Service ${this.name} is not available`)}}getComponent(){return this.component}setComponent(t){if(t.name!==this.name)throw Error(`Mismatching Component ${t.name} for Provider ${this.name}.`);if(this.component)throw Error(`Component for ${this.name} has already been provided`);if(this.component=t,!!this.shouldAutoInitialize()){if(rs(t))try{this.getOrInitializeService({instanceIdentifier:H})}catch{}for(let[n,s]of this.instancesDeferred.entries()){let i=this.normalizeInstanceIdentifier(n);try{let r=this.getOrInitializeService({instanceIdentifier:i});s.resolve(r)}catch{}}}}clearInstance(t=H){this.instancesDeferred.delete(t),this.instancesOptions.delete(t),this.instances.delete(t)}async delete(){let t=Array.from(this.instances.values());await Promise.all([...t.filter(n=>"INTERNAL"in n).map(n=>n.INTERNAL.delete()),...t.filter(n=>"_delete"in n).map(n=>n._delete())])}isComponentSet(){return this.component!=null}isInitialized(t=H){return this.instances.has(t)}getOptions(t=H){return this.instancesOptions.get(t)||{}}initialize(t={}){let{options:n={}}=t,s=this.normalizeInstanceIdentifier(t.instanceIdentifier);if(this.isInitialized(s))throw Error(`${this.name}(${s}) has already been initialized`);if(!this.isComponentSet())throw Error(`Component ${this.name} has not been registered yet`);let i=this.getOrInitializeService({instanceIdentifier:s,options:n});for(let[r,o]of this.instancesDeferred.entries()){let a=this.normalizeInstanceIdentifier(r);s===a&&o.resolve(i)}return i}onInit(t,n){let s=this.normalizeInstanceIdentifier(n),i=this.onInitCallbacks.get(s)??new Set;i.add(t),this.onInitCallbacks.set(s,i);let r=this.instances.get(s);return r&&t(r,s),()=>{i.delete(t)}}invokeOnInitCallbacks(t,n){let s=this.onInitCallbacks.get(n);if(s)for(let i of s)try{i(t,n)}catch{}}getOrInitializeService({instanceIdentifier:t,options:n={}}){let s=this.instances.get(t);if(!s&&this.component&&(s=this.component.instanceFactory(this.container,{instanceIdentifier:is(t),options:n}),this.instances.set(t,s),this.instancesOptions.set(t,n),this.invokeOnInitCallbacks(s,t),this.component.onInstanceCreated))try{this.component.onInstanceCreated(this.container,t,s)}catch{}return s||null}normalizeInstanceIdentifier(t=H){return this.component?this.component.multipleInstances?t:H:t}shouldAutoInitialize(){return!!this.component&&this.component.instantiationMode!=="EXPLICIT"}};function is(e){return e===H?void 0:e}function rs(e){return e.instantiationMode==="EAGER"}var se=class{constructor(t){this.name=t,this.providers=new Map}addComponent(t){let n=this.getProvider(t.name);if(n.isComponentSet())throw new Error(`Component ${t.name} has already been registered with ${this.name}`);n.setComponent(t)}addOrOverwriteComponent(t){this.getProvider(t.name).isComponentSet()&&this.providers.delete(t.name),this.addComponent(t)}getProvider(t){if(this.providers.has(t))return this.providers.get(t);let n=new Ie(t,this);return this.providers.set(t,n),n}getProviders(){return Array.from(this.providers.values())}};var vt;(function(e){e.LAZY="LAZY",e.EAGER="EAGER",e.EXPLICIT="EXPLICIT"})(vt||(vt={}));var kt;(function(e){e.PUBLIC="PUBLIC",e.PRIVATE="PRIVATE",e.VERSION="VERSION"})(kt||(kt={}));var os=[],g;(function(e){e[e.DEBUG=0]="DEBUG",e[e.VERBOSE=1]="VERBOSE",e[e.INFO=2]="INFO",e[e.WARN=3]="WARN",e[e.ERROR=4]="ERROR",e[e.SILENT=5]="SILENT"})(g||(g={}));var as={debug:g.DEBUG,verbose:g.VERBOSE,info:g.INFO,warn:g.WARN,error:g.ERROR,silent:g.SILENT},cs=g.INFO,ls={[g.DEBUG]:"log",[g.VERBOSE]:"log",[g.INFO]:"info",[g.WARN]:"warn",[g.ERROR]:"error"},us=(e,t,...n)=>{if(t<e.logLevel)return;let s=new Date().toISOString(),i=ls[t];if(i)console[i](`[${s}]  ${e.name}:`,...n);else throw new Error(`Attempted to log a message with an invalid logType (value: ${t})`)},P=class{constructor(t){this.name=t,this._logLevel=cs,this._logHandler=us,this._userLogHandler=null,os.push(this)}get logLevel(){return this._logLevel}set logLevel(t){if(!(t in g))throw new TypeError(`Invalid value "${t}" assigned to \`logLevel\``);this._logLevel=t}setLogLevel(t){this._logLevel=typeof t=="string"?as[t]:t}get logHandler(){return this._logHandler}set logHandler(t){if(typeof t!="function")throw new TypeError("Value assigned to `logHandler` must be a function");this._logHandler=t}get userLogHandler(){return this._userLogHandler}set userLogHandler(t){this._userLogHandler=t}debug(...t){this._userLogHandler&&this._userLogHandler(this,g.DEBUG,...t),this._logHandler(this,g.DEBUG,...t)}log(...t){this._userLogHandler&&this._userLogHandler(this,g.VERBOSE,...t),this._logHandler(this,g.VERBOSE,...t)}info(...t){this._userLogHandler&&this._userLogHandler(this,g.INFO,...t),this._logHandler(this,g.INFO,...t)}warn(...t){this._userLogHandler&&this._userLogHandler(this,g.WARN,...t),this._logHandler(this,g.WARN,...t)}error(...t){this._userLogHandler&&this._userLogHandler(this,g.ERROR,...t),this._logHandler(this,g.ERROR,...t)}};var ds=(e,t)=>t.some(n=>e instanceof n),Dt,Nt;function fs(){return Dt||(Dt=[IDBDatabase,IDBObjectStore,IDBIndex,IDBCursor,IDBTransaction])}function hs(){return Nt||(Nt=[IDBCursor.prototype.advance,IDBCursor.prototype.continue,IDBCursor.prototype.continuePrimaryKey])}var Lt=new WeakMap,ke=new WeakMap,Pt=new WeakMap,ve=new WeakMap,Ne=new WeakMap;function ps(e){let t=new Promise((n,s)=>{let i=()=>{e.removeEventListener("success",r),e.removeEventListener("error",o)},r=()=>{n(S(e.result)),i()},o=()=>{s(e.error),i()};e.addEventListener("success",r),e.addEventListener("error",o)});return t.then(n=>{n instanceof IDBCursor&&Lt.set(n,e)}).catch(()=>{}),Ne.set(t,e),t}function ms(e){if(ke.has(e))return;let t=new Promise((n,s)=>{let i=()=>{e.removeEventListener("complete",r),e.removeEventListener("error",o),e.removeEventListener("abort",o)},r=()=>{n(),i()},o=()=>{s(e.error||new DOMException("AbortError","AbortError")),i()};e.addEventListener("complete",r),e.addEventListener("error",o),e.addEventListener("abort",o)});ke.set(e,t)}var De={get(e,t,n){if(e instanceof IDBTransaction){if(t==="done")return ke.get(e);if(t==="objectStoreNames")return e.objectStoreNames||Pt.get(e);if(t==="store")return n.objectStoreNames[1]?void 0:n.objectStore(n.objectStoreNames[0])}return S(e[t])},set(e,t,n){return e[t]=n,!0},has(e,t){return e instanceof IDBTransaction&&(t==="done"||t==="store")?!0:t in e}};function Mt(e){De=e(De)}function gs(e){return e===IDBDatabase.prototype.transaction&&!("objectStoreNames"in IDBTransaction.prototype)?function(t,...n){let s=e.call(ie(this),t,...n);return Pt.set(s,t.sort?t.sort():[t]),S(s)}:hs().includes(e)?function(...t){return e.apply(ie(this),t),S(Lt.get(this))}:function(...t){return S(e.apply(ie(this),t))}}function Es(e){return typeof e=="function"?gs(e):(e instanceof IDBTransaction&&ms(e),ds(e,fs())?new Proxy(e,De):e)}function S(e){if(e instanceof IDBRequest)return ps(e);if(ve.has(e))return ve.get(e);let t=Es(e);return t!==e&&(ve.set(e,t),Ne.set(t,e)),t}var ie=e=>Ne.get(e);function Ft(e,t,{blocked:n,upgrade:s,blocking:i,terminated:r}={}){let o=indexedDB.open(e,t),a=S(o);return s&&o.addEventListener("upgradeneeded",c=>{s(S(o.result),c.oldVersion,c.newVersion,S(o.transaction),c)}),n&&o.addEventListener("blocked",c=>n(c.oldVersion,c.newVersion,c)),a.then(c=>{r&&c.addEventListener("close",()=>r()),i&&c.addEventListener("versionchange",l=>i(l.oldVersion,l.newVersion,l))}).catch(()=>{}),a}var _s=["get","getKey","getAll","getAllKeys","count"],bs=["put","add","delete","clear"],Le=new Map;function xt(e,t){if(!(e instanceof IDBDatabase&&!(t in e)&&typeof t=="string"))return;if(Le.get(t))return Le.get(t);let n=t.replace(/FromIndex$/,""),s=t!==n,i=bs.includes(n);if(!(n in(s?IDBIndex:IDBObjectStore).prototype)||!(i||_s.includes(n)))return;let r=async function(o,...a){let c=this.transaction(o,i?"readwrite":"readonly"),l=c.store;return s&&(l=l.index(a.shift())),(await Promise.all([l[n](...a),i&&c.done]))[0]};return Le.set(t,r),r}Mt(e=>({...e,get:(t,n,s)=>xt(t,n)||e.get(t,n,s),has:(t,n)=>!!xt(t,n)||e.has(t,n)}));var Me=class{constructor(t){this.container=t}getPlatformInfoString(){return this.container.getProviders().map(n=>{if(ys(n)){let s=n.getImmediate();return`${s.library}/${s.version}`}else return null}).filter(n=>n).join(" ")}};function ys(e){return e.getComponent()?.type==="VERSION"}var xe="@firebase/app",Ut="0.16.8";var R=new P("@firebase/app"),ws="@firebase/app-compat",As="@firebase/analytics-compat",Ts="@firebase/analytics",Ss="@firebase/app-check-compat",Cs="@firebase/app-check",Rs="@firebase/auth",Os="@firebase/auth-compat",Is="@firebase/crashlytics",vs="@firebase/database",ks="@firebase/data-connect",Ds="@firebase/database-compat",Ns="@firebase/functions",Ls="@firebase/functions-compat",Ps="@firebase/installations",Ms="@firebase/installations-compat",xs="@firebase/messaging",Fs="@firebase/messaging-compat",Us="@firebase/performance",Hs="@firebase/performance-compat",Bs="@firebase/remote-config",$s="@firebase/remote-config-compat",Gs="@firebase/storage",Vs="@firebase/storage-compat",Ws="@firebase/firestore",js="@firebase/ai",zs="@firebase/firestore-compat",qs="firebase";var Fe="[DEFAULT]",Ks={[xe]:"fire-core",[ws]:"fire-core-compat",[Ts]:"fire-analytics",[As]:"fire-analytics-compat",[Cs]:"fire-app-check",[Ss]:"fire-app-check-compat",[Rs]:"fire-auth",[Os]:"fire-auth-compat",[Is]:"fire-cls",[vs]:"fire-rtdb",[ks]:"fire-data-connect",[Ds]:"fire-rtdb-compat",[Ns]:"fire-fn",[Ls]:"fire-fn-compat",[Ps]:"fire-iid",[Ms]:"fire-iid-compat",[xs]:"fire-fcm",[Fs]:"fire-fcm-compat",[Us]:"fire-perf",[Hs]:"fire-perf-compat",[Bs]:"fire-rc",[$s]:"fire-rc-compat",[Gs]:"fire-gcs",[Vs]:"fire-gcs-compat",[Ws]:"fire-fst",[zs]:"fire-fst-compat",[js]:"fire-vertex","fire-js":"fire-js",[qs]:"fire-js-all"};var oe=new Map,Ys=new Map,Ue=new Map;function Ht(e,t){try{e.container.addComponent(t)}catch(n){R.debug(`Component ${t.name} failed to register with FirebaseApp ${e.name}`,n)}}function M(e){let t=e.name;if(Ue.has(t))return R.debug(`There were multiple attempts to register component ${t}.`),!1;Ue.set(t,e);for(let n of oe.values())Ht(n,e);for(let n of Ys.values())Ht(n,e);return!0}function K(e,t){let n=e.container.getProvider("heartbeat").getImmediate({optional:!0});return n&&n.triggerHeartbeat(),e.container.getProvider(t)}function Vt(e){return e==null?!1:e.settings!==void 0}var Js={"no-app":"No Firebase App '{$appName}' has been created - call initializeApp() first","bad-app-name":"Illegal App name: '{$appName}'","duplicate-app":"Firebase App named '{$appName}' already exists with different {$mismatchedParam}. Existing: '{$oldValue}'. New: '{$newValue}'.","app-deleted":"Firebase App named '{$appName}' already deleted","server-app-deleted":"Firebase Server App has been deleted","no-options":"Need to provide options, when not being deployed to hosting via source.","invalid-app-argument":"firebase.{$appName}() takes either no argument or a Firebase App instance.","invalid-log-argument":"First argument to `onLog` must be null or a function.","idb-open":"Error thrown when opening IndexedDB. Original error: {$originalErrorMessage}.","idb-get":"Error thrown when reading from IndexedDB. Original error: {$originalErrorMessage}.","idb-set":"Error thrown when writing to IndexedDB. Original error: {$originalErrorMessage}.","idb-delete":"Error thrown when deleting from IndexedDB. Original error: {$originalErrorMessage}.","finalization-registry-not-supported":"FirebaseServerApp deleteOnDeref field defined but the JS runtime does not support FinalizationRegistry.","invalid-server-app-environment":"FirebaseServerApp is not for use in browser environments."},k=new U("app","Firebase",Js);var He=class{constructor(t,n,s){this._isDeleted=!1,this._options={...t},this._config={...n},this._name=n.name,this._automaticDataCollectionEnabled=n.automaticDataCollectionEnabled,this._container=s,this.container.addComponent(new A("app",()=>this,"PUBLIC"))}get automaticDataCollectionEnabled(){return this.checkDestroyed(),this._automaticDataCollectionEnabled}set automaticDataCollectionEnabled(t){this.checkDestroyed(),this._automaticDataCollectionEnabled=t}get name(){return this.checkDestroyed(),this._name}get options(){return this.checkDestroyed(),this._options}get config(){return this.checkDestroyed(),this._config}get container(){return this._container}get isDeleted(){return this._isDeleted}set isDeleted(t){this._isDeleted=t}checkDestroyed(){if(this.isDeleted)throw k.create("app-deleted",{appName:this._name})}};function Ve(e,t={}){let n=e;typeof t!="object"&&(t={name:t});let s={name:Fe,automaticDataCollectionEnabled:!0,...t},i=s.name;if(typeof i!="string"||!i)throw k.create("bad-app-name",{appName:String(i)});if(n||(n=Oe()),!n)throw k.create("no-options");let r=oe.get(i);if(r)if(te(n,r.options)){if(te(s,r.config))return r;throw k.create("duplicate-app",{appName:i,mismatchedParam:"config",oldValue:JSON.stringify(r.config),newValue:JSON.stringify(s)})}else throw k.create("duplicate-app",{appName:i,mismatchedParam:"options",oldValue:JSON.stringify(r.options),newValue:JSON.stringify(n)});let o=new se(i);for(let c of Ue.values())o.addComponent(c);let a=new He(n,s,o);return oe.set(i,a),a}function ae(e=Fe){let t=oe.get(e);if(!t&&e===Fe&&Oe())return Ve();if(!t)throw k.create("no-app",{appName:e});return t}function C(e,t,n){let s=Ks[e]??e;n&&(s+=`-${n}`);let i=s.match(/\s|\//),r=t.match(/\s|\//);if(i||r){let o=[`Unable to register library "${s}" with version "${t}":`];i&&o.push(`library name "${s}" contains illegal characters (whitespace or "/")`),i&&r&&o.push("and"),r&&o.push(`version name "${t}" contains illegal characters (whitespace or "/")`),R.warn(o.join(" "));return}M(new A(`${s}-version`,()=>({library:s,version:t}),"VERSION"))}var Xs="firebase-heartbeat-database",Qs=1,q="firebase-heartbeat-store",Pe=null;function Wt(){return Pe||(Pe=Ft(Xs,Qs,{upgrade:(e,t)=>{switch(t){case 0:try{e.createObjectStore(q)}catch(n){console.warn(n)}}}}).catch(e=>{throw k.create("idb-open",{originalErrorMessage:e.message})})),Pe}async function Zs(e){try{let n=(await Wt()).transaction(q),s=await n.objectStore(q).get(jt(e));return await n.done,s}catch(t){if(t instanceof T)R.warn(t.message);else{let n=k.create("idb-get",{originalErrorMessage:t?.message});R.warn(n.message)}}}async function Bt(e,t){try{let s=(await Wt()).transaction(q,"readwrite");await s.objectStore(q).put(t,jt(e)),await s.done}catch(n){if(n instanceof T)R.warn(n.message);else{let s=k.create("idb-set",{originalErrorMessage:n?.message});R.warn(s.message)}}}function jt(e){return`${e.name}!${e.options.appId}`}var ei=1024,ti=30,Be=class{constructor(t){this.container=t,this._heartbeatsCache=null;let n=this.container.getProvider("app").getImmediate();this._storage=new $e(n),this._heartbeatsCachePromise=this._storage.read().then(s=>(this._heartbeatsCache=s,s))}async triggerHeartbeat(){try{let n=this.container.getProvider("platform-logger").getImmediate().getPlatformInfoString(),s=$t();if(this._heartbeatsCache?.heartbeats==null&&(this._heartbeatsCache=await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null)||this._heartbeatsCache.lastSentHeartbeatDate===s||this._heartbeatsCache.heartbeats.some(i=>i.date===s))return;if(this._heartbeatsCache.heartbeats.push({date:s,agent:n}),this._heartbeatsCache.heartbeats.length>ti){let i=si(this._heartbeatsCache.heartbeats);this._heartbeatsCache.heartbeats.splice(i,1)}return this._storage.overwrite(this._heartbeatsCache)}catch(t){R.warn(t)}}async getHeartbeatsHeader(){try{if(this._heartbeatsCache===null&&await this._heartbeatsCachePromise,this._heartbeatsCache?.heartbeats==null||this._heartbeatsCache.heartbeats.length===0)return"";let t=$t(),{heartbeatsToSend:n,unsentEntries:s}=ni(this._heartbeatsCache.heartbeats),i=Re(JSON.stringify({version:2,heartbeats:n}));return this._heartbeatsCache.lastSentHeartbeatDate=t,s.length>0?(this._heartbeatsCache.heartbeats=s,await this._storage.overwrite(this._heartbeatsCache)):(this._heartbeatsCache.heartbeats=[],this._storage.overwrite(this._heartbeatsCache)),i}catch(t){return R.warn(t),""}}};function $t(){return new Date().toISOString().substring(0,10)}function ni(e,t=ei){let n=[],s=e.slice();for(let i of e){let r=n.find(o=>o.agent===i.agent);if(r){if(r.dates.push(i.date),Gt(n)>t){r.dates.pop();break}}else if(n.push({agent:i.agent,dates:[i.date]}),Gt(n)>t){n.pop();break}s=s.slice(1)}return{heartbeatsToSend:n,unsentEntries:s}}var $e=class{constructor(t){this.app=t,this._canUseIndexedDBPromise=this.runIndexedDBEnvironmentCheck()}async runIndexedDBEnvironmentCheck(){return z()?Ot().then(()=>!0).catch(()=>!1):!1}async read(){if(await this._canUseIndexedDBPromise){let n=await Zs(this.app);return n?.heartbeats?n:{heartbeats:[]}}else return{heartbeats:[]}}async overwrite(t){if(await this._canUseIndexedDBPromise){let s=await this.read();return Bt(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:t.heartbeats})}else return}async add(t){if(await this._canUseIndexedDBPromise){let s=await this.read();return Bt(this.app,{lastSentHeartbeatDate:t.lastSentHeartbeatDate??s.lastSentHeartbeatDate,heartbeats:[...s.heartbeats,...t.heartbeats]})}else return}};function Gt(e){return Re(JSON.stringify({version:2,heartbeats:e})).length}function si(e){if(e.length===0)return-1;let t=0,n=e[0].date;for(let s=1;s<e.length;s++)e[s].date<n&&(n=e[s].date,t=s);return t}function ii(e){M(new A("platform-logger",t=>new Me(t),"PRIVATE")),M(new A("heartbeat",t=>new Be(t),"PRIVATE")),C(xe,Ut,e),C(xe,Ut,"esm2020"),C("fire-js","")}var Ge="firebase-js-sdk-policy",ri=["https://www.googletagmanager.com/gtag/js","https://apis.google.com/js/api.js","https://www.google.com/recaptcha/api.js","https://www.google.com/recaptcha/enterprise.js"],re,zt=!1;function qt(e){if(!ri.some(n=>e.startsWith(n)&&(e.length===n.length||e.charAt(n.length)==="?")))throw new TypeError(`Firebase: Refusing to load untrusted script URL: ${e}`);return e}function oi(){if(re===void 0){re=null;let e=typeof window<"u"?window.trustedTypes:void 0;if(e?.createPolicy)try{re=e.createPolicy(Ge,{createScriptURL:qt})}catch{zt=!0}}return re}function Kt(e,t){qt(t);let n=oi();if(n){e.src=n.createScriptURL(t);return}try{e.src=t}catch(s){throw zt&&R.error(`Unable to load ${t} because this page requires Trusted Types for scripts but does not allow the "${Ge}" Trusted Types policy. To fix this, add "${Ge}" to the trusted-types directive of the page's Content-Security-Policy.`),s}}ii("");var ai="firebase",ci="13.5.1";C(ai,ci,"app");var Yt="@firebase/ai",Ke="3.2.0";var V="AI",li="global",ui="firebasevertexai.googleapis.com",le="v1beta",Jt=Ke,di="gl-js",fi="hybrid",hi=180*1e3,pi="gemini-3.5-flash-lite";var f=class e extends T{constructor(t,n,s){let i=V,r=`${i}/${t}`,o=`${i}: ${n} (${r})`;super(t,o),this.code=t,this.customErrorData=s,Error.captureStackTrace&&Error.captureStackTrace(this,e),Object.setPrototypeOf(this,e.prototype),this.toString=()=>o}};var Xt=["user","model","function","system"];var sn={HARM_SEVERITY_NEGLIGIBLE:"HARM_SEVERITY_NEGLIGIBLE",HARM_SEVERITY_LOW:"HARM_SEVERITY_LOW",HARM_SEVERITY_MEDIUM:"HARM_SEVERITY_MEDIUM",HARM_SEVERITY_HIGH:"HARM_SEVERITY_HIGH",HARM_SEVERITY_UNSUPPORTED:"HARM_SEVERITY_UNSUPPORTED"};var b={STOP:"STOP",MAX_TOKENS:"MAX_TOKENS",SAFETY:"SAFETY",RECITATION:"RECITATION",OTHER:"OTHER",BLOCKLIST:"BLOCKLIST",PROHIBITED_CONTENT:"PROHIBITED_CONTENT",SPII:"SPII",MALFORMED_FUNCTION_CALL:"MALFORMED_FUNCTION_CALL",IMAGE_SAFETY:"IMAGE_SAFETY",IMAGE_PROHIBITED_CONTENT:"IMAGE_PROHIBITED_CONTENT",IMAGE_OTHER:"IMAGE_OTHER",NO_IMAGE:"NO_IMAGE",IMAGE_RECITATION:"IMAGE_RECITATION",LANGUAGE:"LANGUAGE",UNEXPECTED_TOOL_CALL:"UNEXPECTED_TOOL_CALL",TOO_MANY_TOOL_CALLS:"TOO_MANY_TOOL_CALLS",MISSING_THOUGHT_SIGNATURE:"MISSING_THOUGHT_SIGNATURE",MALFORMED_RESPONSE:"MALFORMED_RESPONSE"};var O={PREFER_ON_DEVICE:"prefer_on_device",ONLY_ON_DEVICE:"only_on_device",ONLY_IN_CLOUD:"only_in_cloud",PREFER_IN_CLOUD:"prefer_in_cloud"},Ye={ON_DEVICE:"on_device",IN_CLOUD:"in_cloud"};var u={ERROR:"error",REQUEST_ERROR:"request-error",RESPONSE_ERROR:"response-error",FETCH_ERROR:"fetch-error",SESSION_CLOSED:"session-closed",INVALID_CONTENT:"invalid-content",API_NOT_ENABLED:"api-not-enabled",ALREADY_INITIALIZED:"already-initialized",INVALID_SCHEMA:"invalid-schema",NO_API_KEY:"no-api-key",NO_APP_ID:"no-app-id",NO_MODEL:"no-model",NO_PROJECT_ID:"no-project-id",PARSE_FAILED:"parse-failed",UNSUPPORTED:"unsupported",DEVICE_MODEL_NOT_INITIALIZED:"device-model-not-initialized"};var D={AGENT_PLATFORM:"AGENT_PLATFORM",GOOGLE_AI:"GOOGLE_AI"};var ue=class{constructor(t){this.backendType=t}},$=class extends ue{constructor(){super(D.GOOGLE_AI)}_getModelPath(t,n){return`/${le}/projects/${t}/${n}`}_getTemplatePath(t,n){return`/${le}/projects/${t}/templates/${n}`}},de=class extends ue{constructor(t){super(D.AGENT_PLATFORM),this.location=li,t&&(this.location=t)}_getModelPath(t,n){return`/${le}/projects/${t}/locations/${this.location}/${n}`}_getTemplatePath(t,n){return`/${le}/projects/${t}/locations/${this.location}/templates/${n}`}};function mi(e){if(e instanceof $)return`${V}/googleai`;if(e instanceof de)return`${V}/agentplatform/${e.location}`;throw new f(u.ERROR,`Invalid backend: ${JSON.stringify(e.backendType)}`)}function gi(e){let t=e.split("/");if(t[0]!==V)throw new f(u.ERROR,`Invalid instance identifier, unknown prefix '${t[0]}'`);switch(t[1]){case"agentplatform":let s=t[2];if(!s)throw new f(u.ERROR,`Invalid instance identifier, unknown location '${e}'`);return new de(s);case"googleai":return new $;default:throw new f(u.ERROR,`Invalid instance identifier string: '${e}'`)}}var E=new P("@firebase/ai"),x;(function(e){e.UNAVAILABLE="unavailable",e.DOWNLOADABLE="downloadable",e.DOWNLOADING="downloading",e.AVAILABLE="available"})(x||(x={}));var rn={type:"text",languages:["en"]},We=[rn,{type:"image"}],je=[rn],fe=class e{constructor(t,n,s){this.languageModelProvider=t,this.mode=n,this.downloadPromise=null,this.downloadRequested=!1,this.onDeviceParams={createOptions:{expectedInputs:We,expectedOutputs:je}},s&&(this.onDeviceParams=s,this.onDeviceParams.createOptions?(this.onDeviceParams.createOptions.expectedInputs||(this.onDeviceParams.createOptions.expectedInputs=We),this.onDeviceParams.createOptions.expectedOutputs||(this.onDeviceParams.createOptions.expectedOutputs=je)):this.onDeviceParams.createOptions={expectedInputs:We,expectedOutputs:je})}async isAvailable(t){return await this.getOnDeviceStatus(t)==="available"}async getOnDeviceStatus(t,n={}){let s=await this.languageModelProvider?.availability(this.onDeviceParams.createOptions);if(s===x.DOWNLOADABLE||s===x.DOWNLOADING){if(!this.downloadRequested)return E.debug("On-device model needs to be downloaded, but initializeDeviceModel() has not been called."),"not-initialized";if(this.downloadPromise){if(!n.waitForDownload)return"download-in-progress";E.debug("Waiting for download of LanguageModel to complete.");try{await this.downloadPromise}catch(i){throw new f(u.ERROR,i.message)}}}else if(s!==x.AVAILABLE)return E.debug(`On-device inference unavailable because availability is "${s}".`),"unavailable";return e.isOnDeviceRequest(t)?"available":(E.debug("On-device inference unavailable because request is incompatible."),"request-not-supported")}async generateContent(t){let n=await this.createSession(),s=await Promise.all(t.contents.map(e.toLanguageModelMessage)),i=await n.prompt(s,this.onDeviceParams.promptOptions);return e.toResponse(i)}async generateContentStream(t){let n=await this.createSession(),s=await Promise.all(t.contents.map(e.toLanguageModelMessage)),i=n.promptStreaming(s,this.onDeviceParams.promptOptions);return e.toStreamResponse(i)}async countTokens(t){throw new f(u.REQUEST_ERROR,"Count Tokens is not yet available for on-device model.")}static isOnDeviceRequest(t){if(t.contents.length===0)return E.debug("Empty prompt rejected for on-device inference."),!1;for(let n of t.contents){if(n.parts.some(s=>"functionResponse"in s))return E.debug("Content with a function response part rejected for on-device inference."),!1;for(let s of n.parts)if("inlineData"in s&&s.inlineData&&e.SUPPORTED_MIME_TYPES.indexOf(s.inlineData.mimeType)===-1)return E.debug(`Unsupported mime type "${s.inlineData.mimeType}" rejected for on-device inference.`),!1}return!0}async downloadIfAvailable(t){let n=await this.languageModelProvider?.availability(this.onDeviceParams.createOptions);return(n===x.DOWNLOADABLE||n===x.DOWNLOADING)&&this.download(t),n}download(t){if(this.downloadPromise)return;let n={...this.onDeviceParams.createOptions};n&&!n.monitor&&t&&(n.monitor=i=>{i.addEventListener("downloadprogress",r=>{t(r.loaded)})}),this.downloadRequested=!0;let s=this.languageModelProvider?.create(n);s?.catch(()=>{this.downloadRequested=!1}),this.downloadPromise=s?.finally(()=>{this.downloadPromise=null})??null}static async toLanguageModelMessage(t){let n=await Promise.all(t.parts.map(e.toLanguageModelMessageContent));return{role:e.toLanguageModelMessageRole(t.role),content:n}}static async toLanguageModelMessageContent(t){if("text"in t&&typeof t.text=="string")return{type:"text",value:t.text};if("inlineData"in t&&t.inlineData){let s=await(await fetch(`data:${t.inlineData.mimeType};base64,${t.inlineData.data}`)).blob();return{type:"image",value:await createImageBitmap(s)}}throw new f(u.REQUEST_ERROR,"Processing of this Part type is not currently supported.")}static toLanguageModelMessageRole(t){return t==="model"?"assistant":"user"}async createSession(){if(!this.languageModelProvider)throw new f(u.UNSUPPORTED,"Chrome AI requested for unsupported browser version.");let t=await this.languageModelProvider.create(this.onDeviceParams.createOptions);return this.oldSession&&this.oldSession.destroy(),this.oldSession=t,t}static toResponse(t){return{json:async()=>({candidates:[{content:{parts:[{text:t}]}}]})}}static toStreamResponse(t){let n=new TextEncoder;return{body:t.pipeThrough(new TransformStream({transform(s,i){let r=JSON.stringify({candidates:[{content:{role:"model",parts:[{text:s}]}}]});i.enqueue(n.encode(`data: ${r}

`))}}))}}};fe.SUPPORTED_MIME_TYPES=["image/jpeg","image/png"];function Ei(e,t,n){let i=(t||j()).LanguageModel;if(i&&e)return new fe(i,e,n)}var Je=class{constructor(t,n,s,i,r){this.app=t,this.backend=n,this._authProvider=s,this._appCheckProvider=i,this.chromeAdapterFactory=r,this._auth=null,this._appCheck=null}get auth(){return!this._auth&&this._authProvider&&(this._auth=this._authProvider.getImmediate({optional:!0})),this._auth}get appCheck(){return!this._appCheck&&this._appCheckProvider&&(this._appCheck=this._appCheckProvider.getImmediate({optional:!0})),this._appCheck}_delete(){return Promise.resolve()}set options(t){this._options=t}get options(){return this._options}};function _i(e,{instanceIdentifier:t}){if(!t)throw new f(u.ERROR,"AIService instance identifier is undefined.");let n=gi(t),s=e.getProvider("app").getImmediate(),i=e.getProvider("auth-internal"),r=e.getProvider("app-check-internal");return new Je(s,n,i,r,Ei)}function bi(e){if(e.app?.options?.apiKey)if(e.app?.options?.projectId){if(!e.app?.options?.appId)throw new f(u.NO_APP_ID,'The "appId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid app ID.')}else throw new f(u.NO_PROJECT_ID,'The "projectId" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid project ID.');else throw new f(u.NO_API_KEY,'The "apiKey" field is empty in the local Firebase config. Firebase AI requires this field to contain a valid API key.');let t={apiKey:e.app.options.apiKey,project:e.app.options.projectId,appId:e.app.options.appId,automaticDataCollectionEnabled:e.app.automaticDataCollectionEnabled,backend:e.backend};if(Vt(e.app)&&e.app.settings.appCheckToken){let n=e.app.settings.appCheckToken;t.getAppCheckToken=()=>Promise.resolve({token:n})}else t.getAppCheckToken=async()=>{let n=e.appCheck;if(n)return e.options?.useLimitedUseAppCheckTokens?n.getLimitedUseToken():n.getToken()};return t.getAuthToken=async()=>{let n=e.auth;return n?n.getToken():null},t}var Xe=class e{constructor(t,n){this._apiSettings=bi(t),this.model=e.normalizeModelName(n,this._apiSettings.backend.backendType)}static normalizeModelName(t,n){return n===D.GOOGLE_AI?e.normalizeGoogleAIModelName(t):e.normalizeVertexAIModelName(t)}static normalizeGoogleAIModelName(t){return`models/${t}`}static normalizeVertexAIModelName(t){let n;return t.includes("/")?t.startsWith("models/")?n=`publishers/google/${t}`:n=t:n=`publishers/google/models/${t}`,n}};var yi="Timeout has expired.",ze="AbortError",Qe=class{constructor(t){this.params=t}toString(){let t=new URL(this.baseUrl);return t.pathname=this.pathname,t.search=this.queryParams.toString(),t.toString()}get pathname(){return this.params.templateId?`${this.params.apiSettings.backend._getTemplatePath(this.params.apiSettings.project,this.params.templateId)}:${this.params.task}`:`${this.params.apiSettings.backend._getModelPath(this.params.apiSettings.project,this.params.model)}:${this.params.task}`}get baseUrl(){return this.params.singleRequestOptions?.baseUrl??`https://${ui}`}get queryParams(){let t=new URLSearchParams;return this.params.stream&&t.set("alt","sse"),t}};function wi(e){let t=[];return t.push(`${di}/${Jt}`),t.push(`fire/${Jt}`),(e.params.apiSettings.inferenceMode===O.PREFER_ON_DEVICE||e.params.apiSettings.inferenceMode===O.PREFER_IN_CLOUD)&&t.push(fi),t.join(" ")}async function Ai(e){let t=new Headers;if(t.append("Content-Type","application/json"),t.append("x-goog-api-client",wi(e)),t.append("x-goog-api-key",e.params.apiSettings.apiKey),e.params.apiSettings.automaticDataCollectionEnabled&&t.append("X-Firebase-Appid",e.params.apiSettings.appId),e.params.apiSettings.getAppCheckToken){let n=await e.params.apiSettings.getAppCheckToken();n&&(t.append("X-Firebase-AppCheck",n.token),n.error&&E.warn(`Unable to obtain a valid App Check token: ${n.error.message}`))}if(e.params.apiSettings.getAuthToken){let n=await e.params.apiSettings.getAuthToken();n&&t.append("Authorization",`Firebase ${n.accessToken}`)}return t}async function st(e,t){let n=new Qe(e),s,i=e.singleRequestOptions?.signal,r=e.singleRequestOptions?.timeout!=null&&e.singleRequestOptions.timeout>=0?e.singleRequestOptions.timeout:hi,o=new AbortController,a=setTimeout(()=>{o.abort(new DOMException(yi,ze)),E.debug(`Aborting request to ${n} due to timeout (${r}ms)`)},r),c=AbortSignal.any(i?[i,o.signal]:[o.signal]);if(i&&i.aborted)throw clearTimeout(a),new DOMException(i.reason??"Aborted externally before fetch",ze);try{let l={method:"POST",headers:await Ai(n),signal:c,body:t};if(s=await fetch(n.toString(),l),!s.ok){let d="",h;try{let p=await s.json();d=p.error.message,p.error.details&&(d+=` ${JSON.stringify(p.error.details)}`,h=p.error.details)}catch{}throw s.status===403&&h&&h.some(p=>p.reason==="SERVICE_DISABLED")&&h.some(p=>p.links?.[0]?.description.includes("Google developers console API activation"))?new f(u.API_NOT_ENABLED,`The Firebase AI SDK requires the Firebase AI API ('firebasevertexai.googleapis.com') to be enabled in your Firebase project. Enable this API by visiting the Firebase Console at https://console.firebase.google.com/project/${n.params.apiSettings.project}/ailogic/ and clicking "Get started". If you enabled this API recently, wait a few minutes for the action to propagate to our systems and then retry.`,{status:s.status,statusText:s.statusText,errorDetails:h}):new f(u.FETCH_ERROR,`Error fetching from ${n}: [${s.status} ${s.statusText}] ${d}`,{status:s.status,statusText:s.statusText,errorDetails:h})}}catch(l){let d=l;throw l.code!==u.FETCH_ERROR&&l.code!==u.API_NOT_ENABLED&&l instanceof Error&&l.name!==ze&&(d=new f(u.ERROR,`Error fetching from ${n.toString()}: ${l.message}`),d.stack=l.stack),d}finally{clearTimeout(a)}return s}function ce(e){if(e.candidates&&e.candidates.length>0){if(e.candidates.length>1&&E.warn(`This response had ${e.candidates.length} candidates. Returning text from the first candidate only. Access response.candidates directly to use the other candidates.`),an(e.candidates[0]))throw new f(u.RESPONSE_ERROR,`Response error: ${B(e)}. Response body stored in error.response`,{response:e});return!0}else return!1}function I(e){return"type"in e&&e.type?e:e.text!==void 0?{...e,type:"text"}:e.inlineData!==void 0?{...e,type:"inlineData"}:e.functionCall!==void 0?{...e,type:"functionCall"}:e.functionResponse!==void 0?{...e,type:"functionResponse"}:e.fileData!==void 0?{...e,type:"fileData"}:e.executableCode!==void 0?{...e,type:"executableCode"}:e.codeExecutionResult!==void 0?{...e,type:"codeExecutionResult"}:e}function he(e,t=Ye.IN_CLOUD){if(e.candidates?.[0]&&!e.candidates[0].hasOwnProperty("index")&&(e.candidates[0].index=0),e.candidates)for(let s of e.candidates)s.content?.parts&&(s.content.parts=s.content.parts.map(I));let n=Ti(e);return n.inferenceSource=t,n}function Ti(e){return e.text=()=>{if(ce(e))return Qt(e,t=>!("thought"in t&&t.thought));if(e.promptFeedback)throw new f(u.RESPONSE_ERROR,`Text not available. ${B(e)}`,{response:e});return""},e.thoughtSummary=()=>{if(ce(e)){let t=Qt(e,n=>!!("thought"in n&&n.thought));return t===""?void 0:t}else if(e.promptFeedback)throw new f(u.RESPONSE_ERROR,`Thought summary not available. ${B(e)}`,{response:e})},e.inlineDataParts=()=>{if(ce(e))return Si(e);if(e.promptFeedback)throw new f(u.RESPONSE_ERROR,`Data not available. ${B(e)}`,{response:e})},e.functionCalls=()=>{if(ce(e))return on(e);if(e.promptFeedback)throw new f(u.RESPONSE_ERROR,`Function call not available. ${B(e)}`,{response:e})},e}function Qt(e,t){let n=[];if(e.candidates?.[0].content?.parts)for(let s of e.candidates?.[0].content?.parts){let i=I(s);i.type==="text"&&t(i)&&n.push(i.text)}return n.length>0?n.join(""):""}function on(e){if(!e)return;let t=[];if(e.candidates?.[0].content?.parts)for(let n of e.candidates?.[0].content?.parts){let s=I(n);s.type==="functionCall"&&t.push(s.functionCall)}if(t.length>0)return t}function Si(e){let t=[];if(e.candidates?.[0].content?.parts)for(let n of e.candidates?.[0].content?.parts){let s=I(n);s.type==="inlineData"&&t.push(s)}if(t.length>0)return t}var Ci=[b.RECITATION,b.SAFETY,b.BLOCKLIST,b.PROHIBITED_CONTENT,b.SPII,b.MALFORMED_FUNCTION_CALL,b.IMAGE_SAFETY,b.IMAGE_PROHIBITED_CONTENT,b.IMAGE_OTHER,b.NO_IMAGE,b.IMAGE_RECITATION,b.LANGUAGE,b.UNEXPECTED_TOOL_CALL,b.TOO_MANY_TOOL_CALLS,b.MISSING_THOUGHT_SIGNATURE,b.MALFORMED_RESPONSE];function an(e){return!!e.finishReason&&Ci.some(t=>t===e.finishReason)}function B(e){let t="";if((!e.candidates||e.candidates.length===0)&&e.promptFeedback)t+="Response was blocked",e.promptFeedback?.blockReason&&(t+=` due to ${e.promptFeedback.blockReason}`),e.promptFeedback?.blockReasonMessage&&(t+=`: ${e.promptFeedback.blockReasonMessage}`);else if(e.candidates?.[0]){let n=e.candidates[0];an(n)&&(t+=`Candidate was blocked due to ${n.finishReason}`,n.finishMessage&&(t+=`: ${n.finishMessage}`))}return t}function it(e){if(e!=null){if(typeof e=="string")return{role:"system",parts:[{type:"text",text:e}]};if(e.type==="text"||"text"in e&&typeof e.text=="string")return{role:"system",parts:[L(I(e))]};if(e.parts){let t=e.parts.map(n=>L(I(n)));return e.role?{...e,parts:t}:{role:"system",parts:t}}}}function Y(e){let t=[];if(typeof e=="string")t=[{type:"text",text:e}];else for(let n of e)typeof n=="string"?t.push({type:"text",text:n}):t.push(L(I(n)));return Ri(t)}function Ri(e){let t={role:"user",parts:[]},n=!1,s=!1;for(let i of e)i.type==="functionResponse"||"functionResponse"in i?s=!0:n=!0,t.parts.push(i);if(n&&s)throw new f(u.INVALID_CONTENT,"Within a single message, FunctionResponse cannot be mixed with other type of Part in the request for sending chat message.");if(!n&&!s)throw new f(u.INVALID_CONTENT,"No Content is provided for sending chat message.");return t}function qe(e){let t;if(e.contents){let n=e;t={...n,contents:n.contents.map(s=>({...s,parts:s.parts?s.parts.map(I):[]}))}}else t={contents:[Y(e)]};return e.systemInstruction&&(t.systemInstruction=it(e.systemInstruction)),t}function Oi(e){return e.parts&&Array.isArray(e.parts)?{...e,parts:e.parts.map(rt)}:e}function rt(e){let t;if("type"in e){let{type:n,...s}=e;t=s}else t=e;return t.functionResponse&&(t={...t,functionResponse:Oi(t.functionResponse)}),t}function ot(e){return e.parts?{...e,parts:e.parts.map(rt)}:e}function cn(e){return e==null||typeof e=="string"?e:"parts"in e&&Array.isArray(e.parts)?ot(e):rt(e)}function ln(e){let t={...e};return t.contents&&(t.contents=t.contents.map(ot)),t.systemInstruction&&(t.systemInstruction=cn(t.systemInstruction)),t}function Ii(e){let t={...e};return t.contents&&(t.contents=t.contents.map(ot)),t.systemInstruction&&(t.systemInstruction=cn(t.systemInstruction)),t}function un(e){if(e.safetySettings?.forEach(t=>{if(t.method)throw new f(u.UNSUPPORTED,"SafetySetting.method is not supported in the the Gemini Developer API. Please remove this property.")}),e.generationConfig?.topK){let t=Math.round(e.generationConfig.topK);t!==e.generationConfig.topK&&(E.warn("topK in GenerationConfig has been rounded to the nearest integer to match the format for requests to the Gemini Developer API."),e.generationConfig.topK=t)}return e}function at(e){return{candidates:e.candidates?ki(e.candidates):void 0,promptFeedback:e.promptFeedback?Di(e.promptFeedback):void 0,usageMetadata:e.usageMetadata}}function vi(e,t){return{generateContentRequest:{model:t,...e}}}function ki(e){let t=[],n;return t&&e.forEach(s=>{let i;if(s.citationMetadata&&(i={citations:s.citationMetadata.citationSources}),s.safetyRatings&&(n=s.safetyRatings.map(o=>({...o,severity:o.severity??sn.HARM_SEVERITY_UNSUPPORTED,probabilityScore:o.probabilityScore??0,severityScore:o.severityScore??0}))),s.content?.parts?.some(o=>"videoMetadata"in o&&o.videoMetadata))throw new f(u.UNSUPPORTED,"Part.videoMetadata is not supported in the Gemini Developer API. Please remove this property.");let r={index:s.index,content:s.content,finishReason:s.finishReason,finishMessage:s.finishMessage,safetyRatings:n,citationMetadata:i,groundingMetadata:s.groundingMetadata,urlContextMetadata:s.urlContextMetadata};t.push(r)}),t}function Di(e){let t=[];return(e.safetyRatings??[]).forEach(s=>{t.push({category:s.category,probability:s.probability,severity:s.severity??sn.HARM_SEVERITY_UNSUPPORTED,probabilityScore:s.probabilityScore??0,severityScore:s.severityScore??0,blocked:s.blocked})}),{blockReason:e.blockReason,safetyRatings:t,blockReasonMessage:e.blockReasonMessage}}var Zt=/^data\: (.*)(?:\n\n|\r\r|\r\n\r\n)/;async function Ni(e,t,n){let s=e.body.pipeThrough(new TextDecoderStream("utf8",{fatal:!0})),i=xi(s),[r,o]=i.tee(),{response:a,firstValue:c}=await Li(o,t,n);return{stream:Mi(r,t,n),response:a,firstValue:c}}async function Li(e,t,n){let[s,i]=e.tee(),r=s.getReader(),{value:o}=await r.read();return{firstValue:o,response:Pi(i,t,n)}}async function Pi(e,t,n){let s=[],i=e.getReader();for(;;){let{done:r,value:o}=await i.read();if(r){let a=Fi(s);return t.backend.backendType===D.GOOGLE_AI&&(a=at(a)),he(a,n)}s.push(o)}}async function*Mi(e,t,n){let s=e.getReader();for(;;){let{value:i,done:r}=await s.read();if(r)break;let o;t.backend.backendType===D.GOOGLE_AI?o=he(at(i),n):o=he(i,n);let a=o.candidates?.[0];!a?.content?.parts&&!a?.finishReason&&!a?.citationMetadata&&!a?.urlContextMetadata||(yield o)}}function xi(e){let t=e.getReader();return new ReadableStream({start(s){let i="";return r();function r(){return t.read().then(({value:o,done:a})=>{if(a){if(i.trim()){s.error(new f(u.PARSE_FAILED,"Failed to parse stream"));return}s.close();return}i+=o;let c=i.match(Zt),l;for(;c;){try{l=JSON.parse(c[1])}catch{s.error(new f(u.PARSE_FAILED,`Error parsing JSON response: "${c[1]}`));return}s.enqueue(l),i=i.substring(c[0].length),c=i.match(Zt)}return r()})}}})}function Fi(e){let n={promptFeedback:e[e.length-1]?.promptFeedback};for(let s of e)if(s.usageMetadata&&(n.usageMetadata={...n.usageMetadata,...s.usageMetadata}),s.candidates)for(let i of s.candidates){let r=i.index||0;n.candidates||(n.candidates=[]),n.candidates[r]||(n.candidates[r]={index:i.index}),n.candidates[r].citationMetadata=i.citationMetadata,n.candidates[r].finishReason=i.finishReason,n.candidates[r].finishMessage=i.finishMessage,n.candidates[r].safetyRatings=i.safetyRatings,n.candidates[r].groundingMetadata=i.groundingMetadata;let o=i.urlContextMetadata;if(typeof o=="object"&&o!==null&&Object.keys(o).length>0&&(n.candidates[r].urlContextMetadata=o),i.content){if(!i.content.parts)continue;n.candidates[r].content||(n.candidates[r].content={role:i.content.role||"user",parts:[]});for(let a of i.content.parts){if("text"in a&&a.text==="")continue;if(Object.keys(a).length===0)throw new f(u.INVALID_CONTENT,"Part should have at least one property, but there are none. This is likely caused by a malformed response from the backend.");let c=I({...a});Object.keys(c).length>0&&n.candidates[r].content.parts.push(c)}}}return n}var Ui=[u.FETCH_ERROR,u.ERROR,u.API_NOT_ENABLED];function Ze(){return new f(u.API_NOT_ENABLED,"Local LanguageModel API not available in this environment.")}async function dn(e,t,n,s,i){let r=async()=>({response:await s(),inferenceSource:Ye.ON_DEVICE}),o=async()=>({response:await i(),inferenceSource:Ye.IN_CLOUD}),a=async()=>n?n.isAvailable(e):!1;switch(t){case void 0:case O.ONLY_IN_CLOUD:return o();case O.ONLY_ON_DEVICE:{let c=n?await n.getOnDeviceStatus(e,{waitForDownload:!0}):"unavailable";switch(c){case"available":case"request-not-supported":return r();case"not-initialized":throw new f(u.DEVICE_MODEL_NOT_INITIALIZED,"The on-device model has not been downloaded. Call initializeDeviceModel() after a user interaction to start the download before making on-device requests.");case"unavailable":throw Ze();case"download-in-progress":throw new f(u.ERROR,"On-device model download is still in progress.");default:{let l=c;throw new f(u.ERROR,`Unexpected on-device status: ${l}`)}}}case O.PREFER_ON_DEVICE:return await a()?r():o();case O.PREFER_IN_CLOUD:try{return await o()}catch(c){if(c instanceof f&&Ui.includes(c.code)&&await a())return r();throw c}default:throw new f(u.ERROR,`Unexpected inference mode: ${t}`)}}async function Hi(e,t,n,s){return n=ln(n),e.backend.backendType===D.GOOGLE_AI&&(n=un(n)),st({task:"streamGenerateContent",model:t,apiSettings:e,stream:!0,singleRequestOptions:s},JSON.stringify(n))}async function fn(e,t,n,s,i){let r=await dn(n,e.inferenceMode,s,()=>s.generateContentStream(n),()=>Hi(e,t,n,i));return Ni(r.response,e,r.inferenceSource)}async function Bi(e,t,n,s){return n=ln(n),e.backend.backendType===D.GOOGLE_AI&&(n=un(n)),st({model:t,task:"generateContent",apiSettings:e,stream:!1,singleRequestOptions:s},JSON.stringify(n))}async function hn(e,t,n,s,i){let r=await dn(n,e.inferenceMode,s,()=>s.generateContent(n),()=>Bi(e,t,n,i)),o=await $i(r.response,e);return{response:he(o,r.inferenceSource)}}async function $i(e,t){let n=await e.json();return t.backend.backendType===D.GOOGLE_AI?at(n):n}var en="SILENT_ERROR",tn=10,et=class{constructor(t,n,s){this.params=n,this.requestOptions=s,this._history=[],this._sendPromise=Promise.resolve(),this._apiSettings=t}async getHistory(){return await this._sendPromise,L(this._history).map(t=>({...t,parts:t.parts?t.parts.map(I):[]}))}async _sendMessage(t,n){let s={};await this._sendPromise;let i=[];return this._sendPromise=this._sendPromise.then(async()=>{let r,o=0,a=this.requestOptions?.maxSequentialFunctionCalls??tn;do{let c;if(r){o++;let h=await this._callFunctionsAsNeeded(r);c=Y(h)}else c=Y(t);let l=this._formatRequest(c,[...i]);i.push(c);let d=await this._callGenerateContent(l,n);if(d)if(s=d,r=this._getCallableFunctionCalls(d.response),d.response.candidates&&d.response.candidates.length>0){let h={parts:d.response.candidates?.[0].content.parts||[],role:d.response.candidates?.[0].content.role||"model"};i.push(L(h))}else{let h=B(d.response);h&&E.warn(`sendMessage() was unsuccessful. ${h}. Inspect response object for details.`)}else r=void 0}while(r&&o<a);r&&o>=a&&E.warn(`Automatic function calling exceeded the limit of ${a} function calls. Returning last model response.`)}),await this._sendPromise,this._history=this._history.concat(i),s}async _sendMessageStream(t,n){await this._sendPromise;let s=[],r=(async()=>{let o,a=0,c=this.requestOptions?.maxSequentialFunctionCalls??tn,l;do{let d;if(o){a++;let p=await this._callFunctionsAsNeeded(o);d=Y(p)}else d=Y(t);let h=this._formatRequest(d,[...s]);if(s.push(d),l=await this._callGenerateContentStream(h,n),o=this._getCallableFunctionCalls(l.firstValue),o&&l.firstValue&&l.firstValue.candidates&&l.firstValue.candidates.length>0){let p={...l.firstValue.candidates[0].content};p.role||(p.role="model"),s.push(p)}}while(o&&a<c);return o&&a>=c&&E.warn(`Automatic function calling exceeded the limit of ${c} function calls. Returning last model response.`),{stream:l.stream,response:l.response}})();return this._sendPromise=this._sendPromise.then(async()=>r).catch(o=>{throw new Error(en)}).then(o=>o.response).then(o=>{if(o.candidates&&o.candidates.length>0){this._history=this._history.concat(s);let a={...o.candidates[0].content};a.role||(a.role="model"),this._history.push(L(a))}else{let a=B(o);a&&E.warn(`sendMessageStream() was unsuccessful. ${a}. Inspect response object for details.`)}}).catch(o=>{o.message!==en&&o.name!=="AbortError"&&E.error(o)}),r}_getCallableFunctionCalls(t){let n=this.params?.tools?.find(i=>i.functionDeclarations);if(!n?.functionDeclarations)return;let s=on(t);if(s){for(let i of s)if(!n.functionDeclarations?.some(o=>o.name===i.name&&typeof o.functionReference=="function"))return;return s}}async _callFunctionsAsNeeded(t){let n=[],s=[],i=this.params?.tools?.find(r=>r.functionDeclarations);if(i&&i.functionDeclarations){for(let o of t){let a=i.functionDeclarations.find(c=>c.name===o.name);if(a?.functionReference){let c=Promise.resolve(a.functionReference(o.args)).catch(l=>{let d=new f(u.ERROR,`Error in user-defined function "${a.name}": ${l.message}`);throw d.stack=l.stack,d});n.push({name:o.name,id:o.id,results:c}),s.push(c)}}await Promise.all(s);let r=[];for(let{name:o,id:a,results:c}of n){let l={name:o,response:await c};a&&(l.id=a),r.push({type:"functionResponse",functionResponse:l})}return r}else throw new f(u.REQUEST_ERROR,'No function declarations were provided in "tools".')}};var Gi=["text","inlineData","functionCall","functionResponse","thought","thoughtSignature"],Vi={user:["text","inlineData","functionResponse"],function:["functionResponse"],model:["text","functionCall","thought","thoughtSignature"],system:["text"]},nn={user:["model"],function:["model"],model:["user","function"],system:[]};function Wi(e){let t=null;for(let n of e){let{role:s,parts:i}=n;if(!t&&s!=="user")throw new f(u.INVALID_CONTENT,`First Content should be with role 'user', got ${s}`);if(!Xt.includes(s))throw new f(u.INVALID_CONTENT,`Each item should include role field. Got ${s} but valid roles are: ${JSON.stringify(Xt)}`);if(!Array.isArray(i))throw new f(u.INVALID_CONTENT,"Content should have 'parts' property with an array of Parts");if(i.length===0)throw new f(u.INVALID_CONTENT,"Each Content should have at least one part");let r={text:0,inlineData:0,functionCall:0,functionResponse:0,thought:0,thoughtSignature:0,fileData:0,executableCode:0,codeExecutionResult:0};for(let a of i){if(a.type)r[a.type]+=1;else for(let c of["text","inlineData","functionCall","functionResponse","fileData","executableCode","codeExecutionResult"])c in a&&(r[c]+=1);"thought"in a&&a.thought&&(r.thought+=1),"thoughtSignature"in a&&a.thoughtSignature&&(r.thoughtSignature+=1)}let o=Vi[s];for(let a of Gi)if(!o.includes(a)&&r[a]>0)throw new f(u.INVALID_CONTENT,`Content with role '${s}' can't contain '${a}' part`);if(t&&!nn[s].includes(t.role))throw new f(u.INVALID_CONTENT,`Content with role '${s}' can't follow '${t.role}'. Valid previous roles: ${JSON.stringify(nn)}`);t=n}}var tt=class extends et{constructor(t,n,s,i,r){super(t,i,r),this.model=n,this.chromeAdapter=s,this.params=i,this.requestOptions=r,i?.history&&(Wi(i.history),this._history=L(i.history)),this.params?.systemInstruction!=null&&(this.params={...this.params,systemInstruction:it(this.params.systemInstruction)})}_formatRequest(t,n){return{safetySettings:this.params?.safetySettings,generationConfig:this.params?.generationConfig,tools:this.params?.tools,toolConfig:this.params?.toolConfig,systemInstruction:this.params?.systemInstruction,contents:[...this._history,...n,t]}}_callGenerateContent(t,n){return hn(this._apiSettings,this.model,t,this.chromeAdapter,{...this.requestOptions,...n})}_callGenerateContentStream(t,n){return fn(this._apiSettings,this.model,t,this.chromeAdapter,{...this.requestOptions,...n})}async sendMessage(t,n){return this._sendMessage(t,n)}async sendMessageStream(t,n){return this._sendMessageStream(t,n)}};async function ji(e,t,n,s){n=Ii(n);let i="";if(e.backend.backendType===D.GOOGLE_AI){let o=vi(n,t);i=JSON.stringify(o)}else i=JSON.stringify(n);return(await st({model:t,task:"countTokens",apiSettings:e,stream:!1,singleRequestOptions:s},i)).json()}async function zi(e,t,n,s){if(e.inferenceMode===O.ONLY_ON_DEVICE)throw new f(u.UNSUPPORTED,"countTokens() is not supported for on-device models.");return ji(e,t,n,s)}var nt=class extends Xe{constructor(t,n,s,i){super(t,n.model),this.chromeAdapter=i,this.generationConfig=n.generationConfig||{},qi(this.generationConfig),this.safetySettings=n.safetySettings||[],this.tools=n.tools,this.toolConfig=n.toolConfig,this.systemInstruction=it(n.systemInstruction),this.requestOptions=s||{},i&&(this._apiSettings.inferenceMode=i.mode)}async initializeDeviceModel(t){let n=this._apiSettings.inferenceMode;if(!n||n===O.ONLY_IN_CLOUD)return;if(!this.chromeAdapter){if(n===O.ONLY_ON_DEVICE)throw Ze();return}if(await this.chromeAdapter.downloadIfAvailable(t)===x.UNAVAILABLE){let i=Ze();if(n===O.ONLY_ON_DEVICE)throw i;E.debug(i.message)}await this.chromeAdapter.downloadPromise}async generateContent(t,n){let s=qe(t);return hn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n})}async generateContentStream(t,n){let s=qe(t),{stream:i,response:r}=await fn(this._apiSettings,this.model,{generationConfig:this.generationConfig,safetySettings:this.safetySettings,tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,...s},this.chromeAdapter,{...this.requestOptions,...n});return{stream:i,response:r}}startChat(t){return new tt(this._apiSettings,this.model,this.chromeAdapter,{tools:this.tools,toolConfig:this.toolConfig,systemInstruction:this.systemInstruction,generationConfig:this.generationConfig,safetySettings:this.safetySettings,...t},this.requestOptions)}async countTokens(t,n){let s=qe(t);return zi(this._apiSettings,this.model,s,{...this.requestOptions,...n})}};function qi(e){if(e.thinkingConfig?.thinkingBudget!=null&&e.thinkingConfig?.thinkingLevel)throw new f(u.UNSUPPORTED,"Cannot set both thinkingBudget and thinkingLevel in a config.");if(e.responseSchema!=null&&e.responseJsonSchema!=null)throw new f(u.UNSUPPORTED,"Cannot set both responseSchema and responseJsonSchema in a config.");if((e.responseSchema!=null||e.responseJsonSchema!=null)&&e.responseMimeType!=="application/json"&&e.responseMimeType!=="text/x.enum")throw new f(u.UNSUPPORTED,'responseMimeType must be set to "application/json" or "text/x.enum" if responseSchema or responseJsonSchema are set.')}var Ki="audio-processor",mo=`
  class AudioProcessor extends AudioWorkletProcessor {
    constructor(options) {
      super();
      this.targetSampleRate = options.processorOptions.targetSampleRate;
      // 'sampleRate' is a global variable available inside the AudioWorkletGlobalScope,
      // representing the native sample rate of the AudioContext.
      this.inputSampleRate = sampleRate;
    }

    /**
     * This method is called by the browser's audio engine for each block of audio data.
     * Input is a single input, with a single channel (input[0][0]).
     */
    process(inputs) {
      const input = inputs[0];
      if (input && input.length > 0 && input[0].length > 0) {
        const pcmData = input[0]; // Float32Array of raw audio samples.
        
        // Simple linear interpolation for resampling.
        const resampled = new Float32Array(Math.round(pcmData.length * this.targetSampleRate / this.inputSampleRate));
        const ratio = pcmData.length / resampled.length;
        for (let i = 0; i < resampled.length; i++) {
          resampled[i] = pcmData[Math.floor(i * ratio)];
        }

        // Convert Float32 (-1, 1) samples to Int16 (-32768, 32767)
        const resampledInt16 = new Int16Array(resampled.length);
        for (let i = 0; i < resampled.length; i++) {
          const sample = Math.max(-1, Math.min(1, resampled[i]));
          if (sample < 0) {
            resampledInt16[i] = sample * 32768;
          } else {
            resampledInt16[i] = sample * 32767;
          }
        }
        
        this.port.postMessage(resampledInt16);
      }
      // Return true to keep the processor alive and processing the next audio block.
      return true;
    }
  }

  // Register the processor with a name that can be used to instantiate it from the main thread.
  registerProcessor('${Ki}', AudioProcessor);
`;function pn(e=ae(),t){e=ne(e);let n=K(e,V),s=t?.backend??new $,i=mi(s),r=n.getImmediate({identifier:i}),o=r.options;if(o){let a=t?.useLimitedUseAppCheckTokens,c=!!o.useLimitedUseAppCheckTokens;if(a!=null&&!!a!==c)throw new f(u.ALREADY_INITIALIZED,`getAI() has already been called for app "${e.name}" and this backend with useLimitedUseAppCheckTokens: ${c}. This option cannot be changed after the AI instance has been initialized. Pass the desired options to the first getAI() call for this app and backend, or omit useLimitedUseAppCheckTokens to reuse the existing instance.`);return r}return r.options={useLimitedUseAppCheckTokens:t?.useLimitedUseAppCheckTokens??!1},r}var Yi=["mode","onDeviceParams","inCloudParams"];function mn(e,t,n){let s=t,i;if(s.mode){for(let a of Object.keys(t))Yi.includes(a)||E.warn(`When a hybrid inference mode is specified (mode is currently set to ${s.mode}), "${a}" cannot be configured at the top level. Configuration for in-cloud and on-device must be done separately in inCloudParams and onDeviceParams. Configuration values set outside of inCloudParams and onDeviceParams will be ignored.`);i=s.inCloudParams||{model:pi}}else i=t;if(!i.model)throw new f(u.NO_MODEL,"Must provide a model name. Example: getGenerativeModel({ model: 'my-model-name' })");let r=e.chromeAdapterFactory?.(s.mode,typeof window>"u"?void 0:window,s.onDeviceParams),o=new nt(e,i,n,r);return o._apiSettings.inferenceMode=s.mode,o}function Ji(){M(new A(V,_i,"PUBLIC").setMultipleInstances(!0)),C(Yt,Ke),C(Yt,Ke,"esm2020")}Ji();var lt=new Map,An={activated:!1,tokenObservers:[]},Xi={initialized:!1,enabled:!1};function m(e){return lt.get(e)||{...An}}function Qi(e,t){return lt.set(e,t),lt.get(e)}function be(){return Xi}var Tn="https://content-firebaseappcheck.googleapis.com/v1";var Zi="exchangeRecaptchaEnterpriseToken",er="exchangeDebugToken",gn={RETRIAL_MIN_WAIT:30*1e3,RETRIAL_MAX_WAIT:960*1e3},Sn=60*1e3,tr=1440*60*1e3;var ut=class{constructor(t,n,s,i,r){if(this.operation=t,this.retryPolicy=n,this.getWaitDuration=s,this.lowerBound=i,this.upperBound=r,this.generation=0,this.running=!1,this.timeoutId=null,this.dueAt=null,this.nextErrorWaitInterval=i,i>r)throw new Error("Proactive refresh lower bound greater than upper bound!")}start(){this.stop(),this.nextErrorWaitInterval=this.lowerBound,this.running=!0,this.schedule(!0,this.generation)}stop(){this.running=!1,this.generation++,this.timeoutId!==null&&(clearTimeout(this.timeoutId),this.timeoutId=null),this.dueAt=null}isRunning(){return this.running}reschedule(){!this.running||this.timeoutId===null||(clearTimeout(this.timeoutId),this.timeoutId=null,this.dueAt=null,this.schedule(!0,this.generation))}syncTimer(t){if(!this.running||this.timeoutId===null||this.dueAt===null)return;t!==void 0&&t>this.dueAt&&(this.dueAt=t),clearTimeout(this.timeoutId);let n=this.dueAt-Date.now();if(n<=0){this.timeoutId=null,this.dueAt=null,this.run(this.generation);return}let s=this.generation;this.timeoutId=setTimeout(()=>{this.timeoutId=null,this.dueAt=null,this.run(s)},n)}isCurrentRun(t){return this.running&&t===this.generation}schedule(t,n){if(!this.isCurrentRun(n))return;let s=this.getNextRun(t);this.isCurrentRun(n)&&(this.dueAt=Date.now()+s,this.timeoutId=setTimeout(()=>{this.timeoutId=null,this.dueAt=null,this.run(n)},s))}async run(t){if(this.isCurrentRun(t))try{await this.operation(()=>this.isCurrentRun(t)),this.schedule(!0,t)}catch(n){if(!this.isCurrentRun(t))return;this.retryPolicy(n)?this.schedule(!1,t):t===this.generation&&this.stop()}}getNextRun(t){if(t)return this.nextErrorWaitInterval=this.lowerBound,this.getWaitDuration();{let n=this.nextErrorWaitInterval;return this.nextErrorWaitInterval*=2,this.nextErrorWaitInterval>this.upperBound&&(this.nextErrorWaitInterval=this.upperBound),Math.max(n,this.getWaitDuration(n))}}};var nr={"already-initialized":"You have already called initializeAppCheck() for FirebaseApp {$appName} with different options. To avoid this error, call initializeAppCheck() with the same options as when it was originally called. This will return the already initialized instance.","use-before-activation":"App Check is being used before initializeAppCheck() is called for FirebaseApp {$appName}. Call initializeAppCheck() before instantiating other Firebase services.","fetch-network-error":"Fetch failed to connect to a network. Check Internet connection. Original error: {$originalErrorMessage}.","fetch-parse-error":"Fetch client could not parse response. Original error: {$originalErrorMessage}.","fetch-status-error":"Fetch server returned an HTTP error status. HTTP status: {$httpStatus}.","storage-open":"Error thrown when opening storage. Original error: {$originalErrorMessage}.","storage-get":"Error thrown when reading from storage. Original error: {$originalErrorMessage}.","storage-set":"Error thrown when writing to storage. Original error: {$originalErrorMessage}.","recaptcha-error":"ReCAPTCHA error.","initial-throttle":"{$httpStatus} error. Attempts allowed again after {$time}",throttled:"Requests throttled due to previous {$httpStatus} error. Attempts allowed again after {$time}","exchange-timeout":"Timed out after {$timeoutMillis} ms waiting for an App Check token.","app-deleted":"This App Check instance was deleted with deleteApp()."},_=new U("appCheck","AppCheck",nr);function dt(e=!1){let t=e?self.grecaptcha?.enterprise:self.grecaptcha;return typeof t?.ready=="function"?t:void 0}function ge(e){return typeof e?.render=="function"&&typeof e?.execute=="function"}function pt(e){if(!m(e).activated)throw _.create("use-before-activation",{appName:e.name})}function X(){return _.create("exchange-timeout",{timeoutMillis:Sn})}function J(e){if(e?.aborted)throw X()}function ye(){return{document:typeof document<"u"?document:void 0,navigator:typeof navigator<"u"?navigator:void 0,window:typeof window<"u"?window:void 0,self:typeof self<"u"?self:void 0,location:typeof location<"u"?location:void 0,isBrowserExtension:Rt()}}function sr(e){let t=e.location?.protocol;return t==="http:"||t==="https:"||!!e.isBrowserExtension||!!e.navigator&&"connection"in e.navigator}function mt(e=ye()){return e.document?.visibilityState==="hidden"}function Q(e=ye()){return e.navigator?.onLine===!1&&sr(e)}function En(e=ye()){return mt(e)||Q(e)}function ir(e){if(e.window&&typeof e.window.addEventListener=="function"&&typeof e.window.removeEventListener=="function")return e.window;if(e.self&&typeof e.self.addEventListener=="function"&&typeof e.self.removeEventListener=="function")return e.self}function rr(e,t=ye()){let n=[];if(t.document&&typeof t.document.addEventListener=="function"&&typeof t.document.removeEventListener=="function"){let i=t.document;i.addEventListener("visibilitychange",e),n.push(()=>{i.removeEventListener("visibilitychange",e)})}let s=ir(t);return s&&(s.addEventListener("online",e),s.addEventListener("offline",e),n.push(()=>{s.removeEventListener("online",e),s.removeEventListener("offline",e)})),()=>{for(let i of n)i()}}function Cn(e){let t=Math.round(e/1e3),n=Math.floor(t/(3600*24)),s=Math.floor((t-n*3600*24)/3600),i=Math.floor((t-n*3600*24-s*3600)/60),r=t-n*3600*24-s*3600-i*60,o="";return n&&(o+=pe(n)+"d:"),s&&(o+=pe(s)+"h:"),o+=pe(i)+"m:"+pe(r)+"s",o}function pe(e){return e===0?"00":e>=10?e.toString():"0"+e}async function gt({url:e,body:t},n,s){let i={"Content-Type":"application/json"},r=n.getImmediate({optional:!0});if(r){let p=await r.getHeartbeatsHeader();p&&(i["X-Firebase-Client"]=p)}let o={method:"POST",body:JSON.stringify(t),headers:i,signal:s};J(s);let a;try{a=await fetch(e,o)}catch(p){throw _.create("fetch-network-error",{originalErrorMessage:p?.message})}if(a.status!==200)throw _.create("fetch-status-error",{httpStatus:a.status});let c;try{c=await a.json()}catch(p){throw _.create("fetch-parse-error",{originalErrorMessage:p?.message})}let l=c.ttl.match(/^([\d.]+)(s)$/);if(!l||!l[2]||isNaN(Number(l[1])))throw _.create("fetch-parse-error",{originalErrorMessage:`ttl field (timeToLive) is not in standard Protobuf Duration format: ${c.ttl}`});let d=Number(l[1])*1e3,h=Date.now();return{token:c.token,expireTimeMillis:h+d,issuedAtTimeMillis:h}}function or(e,t){let{projectId:n,appId:s,apiKey:i}=e.options;return{url:`${Tn}/projects/${n}/apps/${s}:${Zi}?key=${i}`,body:{recaptcha_enterprise_token:t}}}function Rn(e,t){let{projectId:n,appId:s,apiKey:i}=e.options;return{url:`${Tn}/projects/${n}/apps/${s}:${er}?key=${i}`,body:{debug_token:t}}}var ar="firebase-app-check-database",cr=1,Z="firebase-app-check-store",On="debug-token",me=null;function In(){return me||(me=new Promise((e,t)=>{try{let n=indexedDB.open(ar,cr);n.onsuccess=s=>{e(s.target.result)},n.onerror=s=>{t(_.create("storage-open",{originalErrorMessage:s.target.error?.message}))},n.onupgradeneeded=s=>{let i=s.target.result;s.oldVersion===0&&i.createObjectStore(Z,{keyPath:"compositeKey"})}}catch(n){t(_.create("storage-open",{originalErrorMessage:n?.message}))}}),me)}function lr(e){return kn(Dn(e))}function ur(e,t){return vn(Dn(e),t)}function dr(e){return vn(On,e)}function fr(){return kn(On)}async function vn(e,t){let s=(await In()).transaction(Z,"readwrite"),r=s.objectStore(Z).put({compositeKey:e,value:t});return new Promise((o,a)=>{r.onsuccess=l=>{o()};let c=l=>{a(_.create("storage-set",{originalErrorMessage:l.target.error?.message}))};s.onerror=c,s.onabort=c})}async function kn(e){let n=(await In()).transaction(Z,"readonly"),i=n.objectStore(Z).get(e);return new Promise((r,o)=>{i.onsuccess=c=>{let l=c.target.result;r(l?l.value:void 0)};let a=c=>{o(_.create("storage-get",{originalErrorMessage:c.target.error?.message}))};n.onerror=a,n.onabort=a})}function Dn(e){return`${e.options.appId}-${e.name}`}var F=new P("@firebase/app-check");async function Et(e){if(z()){let t;try{t=await lr(e)}catch(n){F.warn(`Failed to read token from IndexedDB. Error: ${n}`)}return t}}function hr(e,t){return z()?ur(e,t).catch(n=>{F.warn(`Failed to write token to IndexedDB. Error: ${n}`)}):Promise.resolve()}async function pr(e){let t;try{t=await fr()}catch{}if(t)return t;{let n=crypto.randomUUID(),s=`To use this token for app debugging, register it with your project.

Firebase App Check debug token: ${n}

`,i=e?.options.appId,r=e?.options.projectId;return r&&i?s+=`You can do so in the Firebase Console:
https://console.firebase.google.com/project/${r}/appcheck/apps?selectedAppId=${i}

Or using the Firebase CLI:
firebase appcheck:debugtokens:create ${n} --project ${r} --app ${i}

`:s+=`You will need to add it to your app's App Check settings in the Firebase Console for it to work.

`,s+=`Note: To keep your project secure, please revoke and delete this token using the
Firebase Console or the CLI (\`firebase appcheck:debugtokens:delete\`) when you finish debugging.

Warning: This debug token is a secret and should not be shared or uploaded to source code.

Debug Token Guide: https://firebase.google.com/docs/app-check/web/debug-provider
Firebase CLI install instructions: https://firebase.google.com/docs/cli
`,console.log(s),dr(n).catch(o=>F.warn(`Failed to persist debug token to IndexedDB. Error: ${o}`)),n}}function _t(){return be().enabled}async function bt(){let e=be();if(e.enabled&&e.token)return e.token.promise;throw Error(`
            Can't get debug token in production mode.
        `)}function mr(e){let t=j(),n=be();if(n.initialized=!0,typeof t.FIREBASE_APPCHECK_DEBUG_TOKEN!="string"&&t.FIREBASE_APPCHECK_DEBUG_TOKEN!==!0)return;n.enabled=!0;let s=new v;n.token=s,typeof t.FIREBASE_APPCHECK_DEBUG_TOKEN=="string"?s.resolve(t.FIREBASE_APPCHECK_DEBUG_TOKEN):s.resolve(pr(e))}var gr={error:"UNKNOWN_ERROR"};function Er(e){return ee.encodeString(JSON.stringify(e),!1)}function we(e,t,{fromExchange:n}){let s=m(e);s.deleted||(s.token=t,s.wasLastFailureWhenHiddenOrOffline=!1,n&&(s.allowRequestsAfter=void 0),Fn(e,{token:t.token}),s.tokenRefresher?.reschedule())}function Nn(e){if(e instanceof T&&(e.code==="appCheck/throttled"||e.code==="appCheck/initial-throttle")){let t=e.customData?.allowRequestsAfter;return{httpStatus:Number(e.customData?.httpStatus),allowRequestsAfter:typeof t=="number"?t:void 0}}}function Ln(e){let t=Nn(e);return t!==void 0&&(t.httpStatus===403||t.httpStatus===404)}function _r(e,t){let{token:n}=m(e);Fn(e,n&&y(n)?{token:n.token,internalError:t}:G(t))}function N(){return _.create("app-deleted")}function _n(e,t){let{app:n}=e,s=m(n),i=En(),r=new v,o=new AbortController,a=()=>{clearTimeout(c),s.inFlightExchange===d&&(s.inFlightExchange=void 0)},c=setTimeout(()=>{a(),r.reject(X()),o.abort()},Sn),l=()=>{a(),r.reject(N()),o.abort()},d={promise:r.promise.catch(h=>{if(a(),!s.deleted){let p=Nn(h);p?.allowRequestsAfter!==void 0&&(s.allowRequestsAfter=p.allowRequestsAfter);let w=Ln(h);_r(n,h),s.deleted||((d.onlineDuringExchange||i&&!En())&&!w&&!Q()&&s.tokenRefresher?.isRunning()?(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start()):p?.allowRequestsAfter!==void 0&&s.tokenRefresher?.syncTimer(p.allowRequestsAfter+1))}throw h}).finally(a),cancel:l};return s.inFlightExchange=d,(async()=>{try{let h=await t(o.signal);if(o.signal.aborted||s.deleted)return;a();let p=hr(n,h);if(we(n,h,{fromExchange:!0}),s.deleted){r.reject(N());return}let w=s.pendingWriteCancels??(s.pendingWriteCancels=new Set);w.add(l);try{await p}finally{w.delete(l)}if(o.signal.aborted||s.deleted){r.reject(N());return}r.resolve(h)}catch(h){r.reject(h)}})(),d.promise}async function Pn(e,t=!1,n=!1){let s=e.app;pt(s);let i=m(s);if(i.deleted)return G(N());i.tokenRefresher&&Ee(e);let r=i.token,o;if(r&&!y(r)&&(i.token=void 0,r=void 0),!r&&!t){if(i.cachedTokenPromise)await i.cachedTokenPromise,r=i.token&&y(i.token)?i.token:void 0;else if(!i.inFlightExchange){let c=await Et(s);if(i.deleted)return G(N());i.token&&y(i.token)?r=i.token:c&&y(c)&&(we(s,c,{fromExchange:!1}),r=c)}}if(i.deleted)return G(N());if(!t&&r&&y(r))return{token:r.token};try{let c=i.inFlightExchange?.promise;if(!c)if(_t()){let l=await bt();if(i.deleted)return G(N());c=i.inFlightExchange?.promise??_n(e,d=>gt(Rn(s,l),e.heartbeatServiceProvider,d))}else c=_n(e,l=>i.provider.getToken(!1,l));r=await c}catch(c){c.code==="appCheck/throttled"||c.code==="appCheck/initial-throttle"?F.warn(c.message):n&&!i.deleted&&F.error(c),o=c}if(i.deleted)return G(N());if(!o&&r)return{token:r.token};let a=i.token&&y(i.token)?i.token:r;return a&&y(a)?{token:a.token,internalError:o}:G(o)}async function br(e){let t=e.app;pt(t);let{provider:n,deleted:s}=m(t);if(s)throw N();if(_t()){let i=await bt(),r=Rn(t,i);r.body.limited_use=!0;let{token:o}=await gt(r,e.heartbeatServiceProvider);return{token:o}}else{let{token:i}=await n.getToken(!0);return{token:i}}}function Mn(e,t,n,s){let{app:i}=e,r=m(i);if(r.deleted)return;let o={next:n,error:s,type:t};if(r.tokenObservers=[...r.tokenObservers,o],r.token&&y(r.token)){let a=r.token;Promise.resolve().then(()=>{r.deleted||!r.tokenObservers.includes(o)||(n({token:a.token}),Ee(e))}).catch(()=>{})}Promise.resolve(r.cachedTokenPromise).then(()=>Ee(e))}function xn(e,t){let n=m(e),s=n.tokenObservers.filter(i=>i.next!==t);s.length===0&&n.tokenRefresher?.isRunning()&&n.tokenRefresher.stop(),n.tokenObservers=s}function yr(e){let t=m(e.app);t.deleted||t.eventListenersCleanup||(t.eventListenersCleanup=rr(n=>{let s=m(e.app),i=n?.type==="online"?"online":n?.type==="visibilitychange"&&!mt()?"visible":void 0;i==="online"&&s.inFlightExchange&&(s.inFlightExchange.onlineDuringExchange=!0),s.tokenRefresher&&Ee(e,{trigger:i})}))}function Ee(e,{trigger:t}={}){let{app:n}=e,s=m(n);if(s.deleted)return;if(!(!!s.isTokenAutoRefreshEnabled&&s.tokenObservers.length>0)){s.tokenRefresher?.isRunning()&&s.tokenRefresher.stop();return}if(s.tokenRefresher||(s.tokenRefresher=Ar(e)),Q()){s.tokenRefresher.isRunning()&&s.tokenRefresher.stop();return}s.tokenRefresher.isRunning()?t&&!s.inFlightExchange&&(t==="online"||s.wasLastFailureWhenHiddenOrOffline?(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start()):s.tokenRefresher.syncTimer()):(s.wasLastFailureWhenHiddenOrOffline=!1,s.tokenRefresher.start())}function wr(e){let t=m(e);if(t.deleted=!0,t.token=void 0,t.cachedTokenPromise=void 0,t.eventListenersCleanup?.(),t.eventListenersCleanup=void 0,t.tokenRefresher?.isRunning()&&t.tokenRefresher.stop(),t.tokenRefresher=void 0,t.inFlightExchange?.cancel(),t.pendingWriteCancels){for(let n of[...t.pendingWriteCancels])n();t.pendingWriteCancels.clear()}}function ct(e){let t=e.issuedAtTimeMillis+(e.expireTimeMillis-e.issuedAtTimeMillis)*.5+3e5,n=e.expireTimeMillis-300*1e3;return Math.min(t,n)}function Ar(e){let{app:t}=e;return new ut(async n=>{let s=m(t),i=()=>s.deleted||!n()?!0:Q()?(s.tokenRefresher?.stop(),!0):!!(s.token&&y(s.token)&&ct(s.token)>Date.now());if(i())return;if(!s.inFlightExchange){if(s.cachedTokenPromise){if(await s.cachedTokenPromise,i())return}else{let a=s.token,c=await Et(t);if(i())return;if(c&&y(c)){let l=ct(c)>Date.now();if((!s.token||!y(s.token)||l&&s.token===a&&c.expireTimeMillis>s.token.expireTimeMillis)&&(we(t,c,{fromExchange:!1}),l||i()))return}}if(s.allowRequestsAfter!==void 0&&Date.now()<=s.allowRequestsAfter)return}let r=await Pn(e,!0);if(s.deleted||!n())return;let o=r.error??r.internalError;if(o)throw o},n=>{let s=m(t);return Q()?(s.wasLastFailureWhenHiddenOrOffline=!1,!1):(s.wasLastFailureWhenHiddenOrOffline=Ln(n)?!1:mt(),!0)},n=>{let s=m(t),i=s.allowRequestsAfter!==void 0?Math.max(0,s.allowRequestsAfter+1-Date.now()):0;if(n!==void 0)return Math.max(n,i);let r=s.token?Math.max(0,ct(s.token)-Date.now()):0;return Math.max(i,r)},gn.RETRIAL_MIN_WAIT,gn.RETRIAL_MAX_WAIT)}function Fn(e,t){let n=m(e).tokenObservers;for(let s of n)try{if(s.type==="EXTERNAL"&&t.error!=null)s.error(t.error);else{if(s.type==="INTERNAL"&&(t.error!=null||t.internalError!=null))continue;s.next(t)}}catch{}}function y(e){return e.expireTimeMillis-Date.now()>0}function G(e){return{token:Er(gr),error:e}}var ft=class{constructor(t,n){this.app=t,this.heartbeatServiceProvider=n}_delete(){let{tokenObservers:t}=m(this.app);for(let n of t)xn(this.app,n.next);return wr(this.app),Promise.resolve()}};function Tr(e,t){return new ft(e,t)}function Sr(e){return{getToken:t=>Pn(e,t),getLimitedUseToken:()=>br(e),addTokenListener:t=>Mn(e,"INTERNAL",t),removeTokenListener:t=>xn(e.app,t)}}var Cr="@firebase/app-check",Rr="0.14.0";var Or="https://www.google.com/recaptcha/api.js",Ir="https://www.google.com/recaptcha/enterprise.js",vr="https://www.gstatic.com/recaptcha/",ht=new WeakMap;function kr(e,t){return Un(e,t,!0)}function Un(e,t,n,s=!1){let i=new v;i.promise.catch(()=>{});let r=m(e);r.reCAPTCHAState={initialized:i,siteKey:t,isEnterprise:n,successCount:0,errorCount:0,initFailed:!1};let o,a,c,l=()=>{ht.delete(i),a&&c&&(a.removeEventListener("error",c),c=void 0)},d=W=>{l(),m(e).reCAPTCHAState?.initialized===i&&(W&&o?.remove(),a?.remove()),o=void 0,a=void 0,Dr(e,i)};ht.set(i,()=>d(!0));let h=Nr(e),p=dt(n);if(s?ge(p):!!p)bn(e,t,n,p,h,i,l,()=>d(!0));else{let W=n?Ir+"?render=explicit":Or,Bn=new Set(Array.from(document.scripts));o=Mr(W,()=>{if(m(e).reCAPTCHAState?.initialized!==i||m(e).reCAPTCHAState?.initFailed){l();return}let Ae=dt(n);if(!Ae){d(!0);return}ge(Ae)||(a=Array.from(document.scripts).find(Te=>!Bn.has(Te)&&Te!==o&&Te.src.startsWith(vr)),a&&(c=()=>{d(!0)},a.addEventListener("error",c,{once:!0}))),bn(e,t,n,Ae,h,i,l,()=>d(!0))},()=>{d(!1)})}return i.promise}function Dr(e,t){let n=m(e).reCAPTCHAState;n?.initialized===t&&(n.initFailed=!0),t.reject(_.create("recaptcha-error"))}function bn(e,t,n,s,i,r,o,a){s.ready(()=>{let c=m(e).reCAPTCHAState;if(c?.initialized!==r||c.initFailed)return;let l=ge(s)?s:dt(n)??s;if(!ge(l)){a();return}try{Pr(e,t,l,i),o(),r.resolve(l)}catch(d){F.warn(`Failed to render reCAPTCHA widget: ${d?.message||d}`),a()}})}function yn(e,t,n){return t?t.aborted?(e.catch(()=>{}),Promise.reject(X())):new Promise((s,i)=>{let r=()=>{i(X()),n?.()};t.addEventListener("abort",r,{once:!0}),e.then(o=>{t.removeEventListener("abort",r),s(o)},o=>{t.removeEventListener("abort",r),i(o)})}):e}function Nr(e){let t=`fire_app_check_${e.name}`;if(!document.getElementById(t)){let n=document.createElement("div");n.id=t,n.style.display="none",(document.body||document.documentElement).appendChild(n)}return t}async function Lr(e,t){pt(e),J(t);let n=m(e).reCAPTCHAState;n.initFailed&&n.siteKey&&(Un(e,n.siteKey,!!n.isEnterprise,!0).catch(()=>{}),n=m(e).reCAPTCHAState);let s=n.initialized,i=await yn(s.promise,t,()=>{ht.get(s)?.()});J(t);let r=m(e).reCAPTCHAState,o=r.successCount??0,a=r.errorCount??0,c=await yn(new Promise((d,h)=>{let p=m(e).reCAPTCHAState;i.ready(()=>{if(t?.aborted){h(X());return}try{i.execute(p.widgetId,{action:"fire_app_check"}).then(d,w=>{h(_.create("recaptcha-error"))})}catch{h(_.create("recaptcha-error"))}})}),t);J(t);let l=m(e).reCAPTCHAState;if((l?.successCount??0)<=o||(l?.errorCount??0)!==a)throw l&&!l.hasWarnedOnRejectedToken&&(l.hasWarnedOnRejectedToken=!0,F.warn("reCAPTCHA did not report a successful attestation for this request; skipping the App Check token exchange.")),_.create("recaptcha-error");return l&&(l.hasWarnedOnRejectedToken=!1),c}function Pr(e,t,n,s){let i=n.render(s,{sitekey:t,size:"invisible",callback:()=>{let o=m(e).reCAPTCHAState;o&&(o.successCount=(o.successCount??0)+1)},"error-callback":()=>{let o=m(e).reCAPTCHAState;o&&(o.errorCount=(o.errorCount??0)+1)}}),r=m(e);r.reCAPTCHAState={...r.reCAPTCHAState,widgetId:i}}function Mr(e,t,n){let s=document.createElement("script");return Kt(s,e),s.onload=t,s.onerror=()=>{s.remove(),n()},document.head.appendChild(s),s}var _e=class e{constructor(t){this._siteKey=t,this._throttleData=null}async getToken(t=!1,n){Fr(this._throttleData);let s=await Lr(this._app,n);J(n);let i;try{let r=or(this._app,s);t&&(r.body.limited_use=!0),i=await gt(r,this._heartbeatServiceProvider,n)}catch(r){throw!n?.aborted&&r.code?.includes("fetch-status-error")?(this._throttleData=xr(Number(r.customData?.httpStatus),this._throttleData),_.create("initial-throttle",{time:Cn(this._throttleData.allowRequestsAfter-Date.now()),httpStatus:this._throttleData.httpStatus,allowRequestsAfter:this._throttleData.allowRequestsAfter})):r}return n?.aborted||(this._throttleData=null),i}initialize(t){this._app=t,this._heartbeatServiceProvider=K(t,"heartbeat"),kr(t,this._siteKey).catch(()=>{})}isEqual(t){return t instanceof e?this._siteKey===t._siteKey:!1}};function xr(e,t){if(e===404||e===403)return{backoffCount:1,allowRequestsAfter:Date.now()+tr,httpStatus:e};{let n=t?t.backoffCount:0,s=It(n,1e3,2);return{backoffCount:n+1,allowRequestsAfter:Date.now()+s,httpStatus:e}}}function Fr(e){if(e&&Date.now()-e.allowRequestsAfter<=0)throw _.create("throttled",{time:Cn(e.allowRequestsAfter-Date.now()),httpStatus:e.httpStatus,allowRequestsAfter:e.allowRequestsAfter})}function Hn(e=ae(),t){e=ne(e);let n=K(e,"app-check");if(be().initialized||mr(e),_t()&&bt().then(i=>{console.log(`Firebase App Check debug token: ${i}`)}),n.isInitialized()){let i=n.getImmediate(),r=n.getOptions();if(r&&!!r.isTokenAutoRefreshEnabled==!!t.isTokenAutoRefreshEnabled&&r.provider?.isEqual(t.provider))return i;throw _.create("already-initialized",{appName:e.name})}Ur(e,t.provider,t.isTokenAutoRefreshEnabled);let s=n.initialize({options:t});return yr(s),m(e).isTokenAutoRefreshEnabled&&Mn(s,"INTERNAL",()=>{}),s}function Ur(e,t,n=!1){let s=Qi(e,{...An});s.activated=!0,s.provider=t;let i=Et(e).then(r=>(!s.deleted&&!s.token&&r&&y(r)&&we(e,r,{fromExchange:!1}),r)).finally(()=>{s.cachedTokenPromise===i&&(s.cachedTokenPromise=void 0)});s.cachedTokenPromise=i,s.isTokenAutoRefreshEnabled=n&&e.automaticDataCollectionEnabled,!e.automaticDataCollectionEnabled&&n&&F.warn("`isTokenAutoRefreshEnabled` is true but `automaticDataCollectionEnabled` was set to false during `initializeApp()`. This blocks automatic token refresh."),s.provider.initialize(e)}var Hr="app-check",wn="app-check-internal";function Br(){M(new A(Hr,e=>{let t=e.getProvider("app").getImmediate(),n=e.getProvider("heartbeat");return Tr(t,n)},"PUBLIC").setInstantiationMode("EXPLICIT").setInstanceCreatedCallback((e,t,n)=>{e.getProvider(wn).initialize()})),M(new A(wn,e=>{let t=e.getProvider("app-check").getImmediate();return Sr(t)},"PUBLIC").setInstantiationMode("EXPLICIT")),C(Cr,Rr)}Br();window.GeminiKit={initializeApp:Ve,getAI:pn,getGenerativeModel:mn,GoogleAIBackend:$,initializeAppCheck:Hn,ReCaptchaEnterpriseProvider:_e};})();
/*! Bundled license information:

@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/util/dist/index.esm.js:
@firebase/logger/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/util/dist/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/component/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2023 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2019 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

firebase/app/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2020 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2024 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
  (**
   * @license
   * Copyright 2025 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/ai/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2026 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)

@firebase/app-check/dist/esm/index.esm.js:
@firebase/app-check/dist/esm/index.esm.js:
  (**
   * @license
   * Copyright 2021 Google LLC
   *
   * Licensed under the Apache License, Version 2.0 (the "License");
   * you may not use this file except in compliance with the License.
   * You may obtain a copy of the License at
   *
   *   http://www.apache.org/licenses/LICENSE-2.0
   *
   * Unless required by applicable law or agreed to in writing, software
   * distributed under the License is distributed on an "AS IS" BASIS,
   * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   * See the License for the specific language governing permissions and
   * limitations under the License.
   *)
*/
