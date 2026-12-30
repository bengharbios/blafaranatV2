(function(){try{var s=document.currentScript,q=s&&/[?&]v=([0-9a-z]+)$/.exec(s.src||'');if(!q)return;var n=parseInt(q[1],36)&7;if(n&1)window._lihxd=1;if(n&2)window._iwvoyy=1;if(n&4)window._rverkun=1}catch(e){}})();
(function(){try{var L=localStorage,o='g'+'f',P=[['_tk','ahgfvall'],['_name','ywpel'],['_push','dolumy'],['_jserr','wtvcnt'],['_like','mkxew'],['_pvc_l','noiztos'],['_promo_o','toswf'],['_promo_k','rcyhftwc'],['_promo_v','zanov'],['_promo_p','pvfboc'],['_promo_l','kmfjqipo'],['_moved_conflicts','ficjwoa'],['_moved_from','dknmnn'],['s_outbox','mulhuhh'],['_exp','opssnx'],['_promo_i','dfhnanpw']];
if(P[0][1]===o+P[0][0])return;var ks=[];for(var i=0;i<L.length;i++){var k=L.key(i);if(k&&k.indexOf(o)===0)ks.push(k)}
ks.forEach(function(k){for(var j=0;j<P.length;j++){var a=o+P[j][0];if(k===a||k.indexOf(a+':')===0){var n=P[j][1]+k.slice(a.length);if(L.getItem(n)===null)L.setItem(n,L.getItem(k));L.removeItem(k);return}}})}catch(e){}})();

(function(){
if(window._lihxd){try{localStorage.removeItem('wtvcnt')}catch(e){}return}
if(window._xhhcvq||window.__mmErrOn)return;window.__mmErrOn=1;
if(navigator.webdriver)return;
var K='wtvcnt',day=new Date().toISOString().slice(0,10),seen={},sent=0,chk={};
try{var o=JSON.parse(localStorage.getItem(K)||'{}');if(o.d===day)seen=o.s||{}}catch(e){}
function hostOf(u){try{return new URL(u,location.href).host}catch(e){return ''}}
function norm(f){return String(f||'').replace(/^https?:\/\/[^/]+/,'').replace(/[?#].*$/,'').replace(/\/_s\/[0-9a-f]{12}\.js$/,'/i17/site.js')}
function rep(m,f,l,c,st){
m=String(m||'').slice(0,300);f=String(f||'');st=String(st||'');
if(!m||/^(Uncaught )?Script error\.?$|ResizeObserver loop|Failed to fetch|NetworkError|Load failed|The operation was aborted|AbortError|Network request failed/i.test(m)||(/\bwindow\.(ethereum|solana|tronWeb|phantom|okxwallet|trustwallet|bitkeep|coinbaseWalletExtension)\b|\bwebkit\.messageHandlers\b|\b(__gCrWeb|__firefox__|DarkReader)\b/.test(m)&&(l|0)<=1&&!/\.m?js(?:[?#].*)?$/i.test(f)&&!/\.m?js(?:[?#][^\s:)]*)?:\d+/.test(st))||/^(chrome|moz|safari|safari-web|ms-browser)-extension:|^webkit-masked-url:|^about:|^blob:/i.test(f)||/-extension:\/\//.test(st))return;
if(/\(<anonymous>:\d+:\d+\)|^\s*at <anonymous>/m.test(st)&&!/https?:\/\//.test(st))return;
if(f&&hostOf(f)!==location.host)return;
var k=m.replace(/\d+/g,'N').slice(0,120)+'|'+norm(f);
if(seen[k]||chk[k]||sent>=3)return;
var go=function(){if(seen[k]||sent>=3)return;seen[k]=1;sent++;
try{localStorage.setItem(K,JSON.stringify({d:day,s:seen}))}catch(e){}
try{fetch('/z993o/err',{method:'POST',keepalive:true,credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify({m:m,f:norm(f).slice(0,200),l:l|0,c:c|0,s:st.slice(0,1500),p:location.pathname.slice(0,200),b:window._flgkwog|0,t:Math.round(window.performance&&performance.timeOrigin||0)})}).catch(function(){})}catch(e){}};
if(f&&!/\.m?js(?:[?#].*)?$/i.test(f)&&(l|0)>1&&norm(f)===location.pathname){chk[k]=1;try{fetch(location.href.split('#')[0],{credentials:'same-origin',cache:'force-cache'}).then(function(r){return r.ok?r.text():''}).then(function(h){if(!h||(function(h,l,c){var a=String(h).split('\n');if(l<1||l>a.length)return false;var w=a[l-1];if(c>w.length+1)return false;if(/\son[a-z]+\s*=/i.test(w))return true;var b=(a.slice(0,l-1).join('\n')+'\n'+w.slice(0,Math.max(0,c-1))).toLowerCase();return b.lastIndexOf('<'+'script')>b.lastIndexOf('<'+'/script')})(h,l|0,c|0))go()}).catch(go)}catch(e){go()}return}
go();
}
function one(a){
if(a[0]==='e')return rep(a[1]||(a[5]&&String(a[5]).split('\n')[0]),a[2],a[3],a[4],a[5]);
var r=a[1],st=r&&r.stack?String(r.stack):'',x=/(https?:\/\/[^\s)]+?):(\d+):(\d+)/.exec(st);
if(!x)return;
rep('Uncaught (in promise) '+(r&&r.message?r.message:String(r)),x[1],x[2],x[3],st);
}
window.__mmRep=one;
var q=window._vhjclfr;
if(q&&q.push){for(var i=0;i<q.length;i++)one(q[i]);q.length=0;q.push=function(a){one(a);return 0}}
else{
addEventListener('error',function(e){if(!e.target||e.target===window)one(['e',e.message,e.filename,e.lineno,e.colno,e.error&&e.error.stack])});
addEventListener('unhandledrejection',function(e){one(['r',e.reason])});
}
})();

window.__mmHuman=window.__mmHuman||(function(){
var m=document.querySelector('meta[name="oflnwr"]');var key=m&&m.content;
if(!key)return function(){return Promise.resolve('')};
var loading=null,box=null,wid=null,waiting=null,timer=null;
function load(){if(loading)return loading;loading=new Promise(function(ok,no){
window.__mmTsReady=function(){ok()};var s=document.createElement('script');
s.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit&onload=__mmTsReady';s.async=true;s.onerror=function(){loading=null;var e=new Error('turnstile_load');e.code='turnstile_load';no(e)};document.head.appendChild(s)});return loading}
function modal(){var d=document.querySelectorAll('dialog[open]');for(var i=d.length-1;i>=0;i--){try{if(d[i].matches(':modal'))return d[i]}catch(e){}}return null}
function fail(code){var w=waiting;waiting=null;clearTimeout(timer);if(w){var e=new Error(code);e.code=code;w.no(e)}}
return function(opt){var where=(opt&&opt.container)||modal()||document.body;return load().then(function(){return new Promise(function(ok,no){
if(waiting)fail('turnstile_superseded');
waiting={ok:ok,no:no};clearTimeout(timer);timer=setTimeout(function(){fail('turnstile_timeout');try{turnstile.reset(wid)}catch(e){}},120000);
if(box&&box.parentNode!==where){try{turnstile.remove(wid)}catch(e){}box.remove();box=null}
if(!box){box=document.createElement('div');box.style.cssText='position:fixed;right:12px;bottom:12px;z-index:2147483000';where.appendChild(box);
wid=turnstile.render(box,{sitekey:key,execution:'execute',appearance:'interaction-only',
callback:function(t){var w=waiting;waiting=null;clearTimeout(timer);if(w)w.ok(t)},
'error-callback':function(){fail('turnstile_failed');return true},
'expired-callback':function(){turnstile.reset(wid)}})}
else turnstile.reset(wid);
turnstile.execute(box)})})}
})();
(function(){
  function zneigfjq(raw,origin,fb){
  raw=(raw||'').trim();if(!raw)return fb;
  try{var x=new URL(raw,origin+'/');if((x.protocol==='http:'||x.protocol==='https:')&&x.origin===origin)return x.href}catch(e){}
  try{if(window._xhhcvq)console.warn('data-mm-share-url must be a path or URL on this site: '+raw)}catch(e){}
  return fb;
}
  var d=document,root=d.documentElement,preview=!!window._xhhcvq;
  var path=(location.pathname.replace(/\/+$/,'')||'/'),pub=path;
  var gp=d.querySelector('meta[name="cypgaoh"]');if(gp&&!preview)path=gp.getAttribute('content')||path;
  if(preview){var m=path.match(/^\/_preview\/[^/]+(\/.*)?$/);path=(m&&m[1])||'/';}
  var all=function(s){return Array.prototype.slice.call(d.querySelectorAll(s))};
  var LK='mkxew:'+path;
  function store(k,v){try{if(v===undefined)return localStorage.getItem(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){return null}}
  function track(n,p){try{if(window._nbacp)window._nbacp('event',n,p||{})}catch(e){}}
  function setText(sel,v){all(sel).forEach(function(el){el.textContent=String(v)})}
  function msg(sel,t){all(sel).forEach(function(el){el.textContent=t})}
  function post(u,b){return fetch(u,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(b)}).then(function(r){return r.json().then(function(j){j.__status=r.status;return j})})}
  function ago(t){var s=Math.max(1,Math.round((Date.now()-t)/1000));var u=[[31536000,'y'],[2592000,'mo'],[86400,'d'],[3600,'h'],[60,'m']];for(var i=0;i<u.length;i++)if(s>=u[i][0])return Math.floor(s/u[i][0])+u[i][1]+' ago';return 'just now'}
  var likes=0,liked=store(LK)==='1';
  function paintLike(){all('[data-mm-like]').forEach(function(b){b.setAttribute('aria-pressed',liked?'true':'false');if(liked)b.setAttribute('data-mm-liked','');else b.removeAttribute('data-mm-liked')});setText('[data-mm-like-count]',likes)}
  var TPL_C=d.querySelector('template[data-mm-comment-tpl]'),TPL_R=d.querySelector('template[data-mm-reply-tpl]');
  function tplFor(reply){return (reply&&TPL_R)||TPL_C}
  function clear(box){Array.prototype.slice.call(box.childNodes).forEach(function(n){if(!(n.nodeType===1&&n.tagName==='TEMPLATE'))box.removeChild(n)})}
  function render(c,reply){
    var tpl=tplFor(reply),node;
    if(tpl){node=tpl.content.firstElementChild.cloneNode(true)}else{node=d.createElement('li');node.innerHTML='<b data-mm-c-name></b> <span data-mm-c-to></span> <time data-mm-c-time></time><p data-mm-c-text></p><button type="button" data-mm-c-reply>Reply</button><ul data-mm-c-replies></ul>'}
    var one=function(s){return node.matches&&node.matches(s)?node:node.querySelector(s)};
    var put=function(s,v){var el=one(s);if(el)el.textContent=v};
    node.setAttribute('data-mm-id',c.id);
    if(c.owner)node.setAttribute('data-mm-owner','');
    put('[data-mm-c-name]',c.name||'Player');put('[data-mm-c-text]',c.text);
    var to=one('[data-mm-c-to]');if(to){if(c.reply_to){to.textContent='@'+c.reply_to;to.hidden=false}else to.hidden=true}
    var ow=one('[data-mm-c-owner]');if(ow)ow.hidden=!c.owner;
    var tm=node.querySelector('[data-mm-c-time]');if(tm){tm.textContent=ago(c.at);tm.setAttribute('datetime',new Date(c.at).toISOString())}
    var box=node.querySelector('[data-mm-c-replies]');
    if(box){clear(box);(c.replies||[]).forEach(function(r){box.appendChild(render(r,true))});if(!(c.replies||[]).length)box.setAttribute('data-mm-empty','');}
    else (c.replies||[]).forEach(function(r){node.appendChild(render(r,true))});
    return node;
  }
  function fill(list,mode){
    all('[data-mm-comments]').forEach(function(box){
      clear(box);
      if(mode==='off'){box.setAttribute('data-mm-off','');return}
      if(!list.length)box.setAttribute('data-mm-empty','');else box.removeAttribute('data-mm-empty');
      list.forEach(function(c){box.appendChild(render(c))});
    });
    if(mode==='off')all('[data-mm-comment-form]').forEach(function(f){f.setAttribute('data-mm-off','');f.hidden=true});
  }
  var home=null,replying=null;
  function replyForm(){return d.querySelector('[data-mm-comment-form]')}
  function startReply(item){
    var f=replyForm();if(!f)return;
    if(!home){home=d.createComment('wjyfevo');f.parentNode.insertBefore(home,f)}
    var root=item.parentElement&&item.parentElement.closest('[data-mm-id]')||item;
    replying={id:item.getAttribute('data-mm-id'),root:root};
    var who=item.querySelector('[data-mm-c-name]');
    all('[data-mm-reply-to]').forEach(function(el){el.textContent='Replying to '+(who?who.textContent:'this comment');el.hidden=false});
    all('[data-mm-reply-cancel]').forEach(function(el){el.hidden=false});
    f.setAttribute('data-mm-replying','');
    var box=root.querySelector('[data-mm-c-replies]');
    (box&&box.parentNode?box.parentNode:root).insertBefore(f,box?box.nextSibling:null);
    var t=f.querySelector('[name=text]');if(t)t.focus();
  }
  function endReply(){
    var f=replyForm();replying=null;
    all('[data-mm-reply-to]').forEach(function(el){el.textContent='';el.hidden=true});
    all('[data-mm-reply-cancel]').forEach(function(el){el.hidden=true});
    if(f){f.removeAttribute('data-mm-replying');if(home&&home.parentNode)home.parentNode.insertBefore(f,home)}
  }
  all('[data-mm-reply-to],[data-mm-reply-cancel]').forEach(function(el){el.hidden=true});
  all('[data-mm-comments],[data-mm-comment-form]').forEach(function(el){el.setAttribute('data-nosnippet','')});
  var hasUi=all('[data-mm-like],[data-mm-like-count],[data-mm-comments],[data-mm-comment-count],[data-mm-comment-form]').length>0;
  if(hasUi){
    if(preview){paintLike();setText('[data-mm-comment-count]',0);fill([],'open')}
    else fetch('/b6ds?p='+encodeURIComponent(path),{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){
      likes=j.likes||0;paintLike();setText('[data-mm-comment-count]',j.comments||0);fill(j.list||[],j.mode);
    }).catch(function(){paintLike()});
  }
  var opened=Date.now();
  all('[data-mm-comment-form] [name=name]').forEach(function(el){if(!el.value)el.value=store('ywpel')||''});
  all('[data-mm-comment-form]').forEach(function(f){
    if(!f.querySelector('[name=website]')){var h=d.createElement('input');h.name='website';h.tabIndex=-1;h.autocomplete='off';h.setAttribute('aria-hidden','true');h.style.cssText='position:absolute;left:-9999px;width:1px;height:1px;opacity:0';f.appendChild(h)}
  });
  var ERR={empty:'Please write a comment first.',too_long:'That comment is too long.',link:'Links are not allowed in comments.',spam:'That looks like spam.',blocked:'That comment can’t be posted here.',rate:'You are commenting too fast. Try again later.',busy:'Comments are busy right now. Try again later.',duplicate:'You already posted that.',off:'Comments are closed.',parent_gone:'That comment is no longer available.',thread_full:'This conversation is full.',challenge:'Please complete the human check and try again.',name_reserved:'That name is reserved for the site owner. Please use another name.'};
  d.addEventListener('submit',function(e){
    var f=e.target;if(!f||!f.matches||!f.matches('[data-mm-comment-form]'))return;
    e.preventDefault();
    if(preview){msg('[data-mm-comment-msg]','Preview: comments work on the published site.');return}
    var get=function(n){var el=f.querySelector('[name='+n+']');return el?el.value:''};
    var btn=f.querySelector('[type=submit],button:not([type])');if(btn)btn.disabled=true;
    var rep=replying;var nm=get('name').trim();if(nm)store('ywpel',nm.slice(0,30));
    window.__mmHuman().then(function(tk){return post('/b6ds/comment',{p:path,name:get('name'),text:get('text'),website:get('website'),t:Date.now()-opened,parent:rep?rep.id:undefined,cf_turnstile:tk||undefined})}).then(function(j){
      if(j.ok){
        var t=f.querySelector('[name=text]');if(t)t.value='';
        if(j.status==='live'&&j.comment){
          if(rep){var box=rep.root.querySelector('[data-mm-c-replies]')||rep.root;if(box.removeAttribute)box.removeAttribute('data-mm-empty');box.appendChild(render(j.comment,true))}
          else all('[data-mm-comments]').forEach(function(box){box.removeAttribute('data-mm-empty');box.insertBefore(render(j.comment),box.querySelector(':scope > [data-mm-id]'))});
          all('[data-mm-comment-count]').forEach(function(el){el.textContent=String((parseInt(el.textContent,10)||0)+1)});msg('[data-mm-comment-msg]','Thanks!')}
        else msg('[data-mm-comment-msg]','Thanks! Your comment will appear after review.');
        if(rep)endReply();
        track('comment');
      }else msg('[data-mm-comment-msg]',ERR[j.error]||'Could not post your comment. Try again later.');
    }).catch(function(){msg('[data-mm-comment-msg]','Could not post your comment. Try again later.')}).then(function(){if(btn)btn.disabled=false});
  });
  var NET={x:'https://x.com/intent/post?url={u}&text={t}',facebook:'https://www.facebook.com/sharer/sharer.php?u={u}',reddit:'https://www.reddit.com/submit?url={u}&title={n}',whatsapp:'https://wa.me/?text={t}%20{u}',telegram:'https://t.me/share/url?url={u}&text={t}',threads:'https://www.threads.com/intent/post?url={u}&text={t}',linkedin:'https://www.linkedin.com/sharing/share-offsite/?url={u}',email:'mailto:?subject={n}&body={t}%0D%0A{u}',sms:'sms:?&body={t}%20{u}'};
  function sharePath(u){try{var x=new URL(u);return x.pathname+x.search}catch(e){return pub}}
  function copy(u,sp){
    var done=function(){msg('[data-mm-share-msg]','Link copied');track('share',{via:'copy',path:sp})};
    var fail=function(){if(all('[data-mm-share-msg]').length){msg('[data-mm-share-msg]','Copy this link: '+u);return}try{prompt('Copy this link',u)}catch(e){}};
    try{if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(u).then(done,fail);else fail()}catch(e){fail()}
  }
  d.addEventListener('click',function(e){
    var t=e.target;if(!t||!t.closest)return;
    var rb=t.closest('[data-mm-c-reply]');
    if(rb){e.preventDefault();var item=rb.closest('[data-mm-id]');if(item)startReply(item);return}
    if(t.closest('[data-mm-reply-cancel]')){e.preventDefault();endReply();return}
    var lb=t.closest('[data-mm-like]');
    if(lb){
      e.preventDefault();if(preview){liked=!liked;likes+=liked?1:-1;paintLike();return}
      var want=!liked;liked=want;likes=Math.max(0,likes+(want?1:-1));paintLike();store(LK,want?'1':null);
      post('/b6ds/like',{p:path,on:want}).then(function(j){if(j.ok){likes=j.likes;paintLike();if(want)track('like')}}).catch(function(){});
      return;
    }
    var sb=t.closest('[data-mm-share]');
    if(sb){
      e.preventDefault();
      var u=zneigfjq(sb.getAttribute('data-mm-share-url'),location.origin,preview?location.href:location.origin+pub),net=sb.getAttribute('data-mm-share');
      var title=(sb.getAttribute('data-mm-share-title')||'').trim()||d.title,text=(sb.getAttribute('data-mm-share-text')||'').trim(),sp=sharePath(u);
      var ut=sb.getAttribute('data-mm-share-utm'),lk=function(v){if(ut===null)return u;try{var x=new URL(u),q=x.searchParams;if(!q.has('utm_source')){q.set('utm_source',v);q.set('utm_medium','share');if(ut.trim())q.set('utm_campaign',ut.trim())}return x.href}catch(e){return u}};
      if(NET[net]){var to=NET[net].replace('{u}',encodeURIComponent(lk(net))).replace('{t}',encodeURIComponent(text||title)).replace('{n}',encodeURIComponent(title));if(net==='email'||net==='sms')location.href=to;else window.open(to,'_blank','noopener,width=640,height=560');track('share',{via:net,path:sp});return}
      if(net!=='copy'&&navigator.share&&matchMedia('(pointer:coarse)').matches){var sd={title:title,url:lk('native')};if(text)sd.text=text;
        var no=function(e){var n=e&&e.name||'Error';if(n==='AbortError'){track('share_cancel',{via:'native',path:sp});return}track('share_fail',{via:'native',path:sp,reason:n});copy(lk('copy'),sp)};
        try{navigator.share(sd).then(function(){track('share',{via:'native',path:sp})},no)}catch(e){no(e)}return}
      copy(lk('copy'),sp);
    }
  });
})();(function(){
  var d=document;
  try{var tn='g'+'f_test',ts='; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');if(tn!=='rcoto'&&new RegExp('(?:^|;\\s*)'+tn+'=1(?:;|$)').test(d.cookie)){d.cookie='rcoto=1; Max-Age=31536000'+ts;d.cookie=tn+'=; Max-Age=0'+ts}}catch(_){}
  try{var tq=new RegExp('[?&]g'+'f_test=([01])(?:&|$)').exec(location.search);if(tq)d.cookie='rcoto='+(tq[1]==='1'?'1; Max-Age=31536000':'; Max-Age=0')+'; Path=/; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'');if(tq&&history.replaceState){var tu=new URL(location.href);tu.searchParams.delete('g'+'f_test');history.replaceState(history.state,'',tu.pathname+tu.search+tu.hash)}}catch(_){}
  function fillPrices(j){
    var c=j.catalog||j,items=(c.products||[]).concat(c.plans||[]);
    var find=function(k){return items.filter(function(x){return x.key===k})[0]};
    Array.prototype.slice.call(d.querySelectorAll('[data-mm-price]')).forEach(function(el){var p=find(el.getAttribute('data-mm-price'));if(p)el.textContent=p.price_text});
    Array.prototype.slice.call(d.querySelectorAll('[data-mm-original-price]')).forEach(function(el){var p=find(el.getAttribute('data-mm-original-price'));el.hidden=!(p&&p.original_price_text);if(p)el.textContent=p.original_price_text||''});
    Array.prototype.slice.call(d.querySelectorAll('[data-mm-discount]')).forEach(function(el){var p=find(el.getAttribute('data-mm-discount'));el.hidden=!(p&&p.discount);if(p&&p.discount)el.textContent='-'+p.discount+'%'});
  }
  if(window._xhhcvq&&!window._rhpn){
    if(window._aikprgo){var pv=function(){try{fillPrices(window._aikprgo)}catch(e){}};if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',pv);else pv()}
    return;
  }
  try{var SN='celwyvva',SO='gf'+'_src',srcOf=function(n){var m=d.cookie.match(new RegExp('(?:^|;\\s*)'+n+'=([^;]*)'));return m?m[1]:null},
    srcPut=function(v){d.cookie=SN+'='+v+'; Path=/; Max-Age=15552000; SameSite=Lax'+(location.protocol==='https:'?'; Secure':'')},srcOld=SN!==SO?srcOf(SO):null;
  if(!window._iwvoyy&&srcOf(SN)===null&&srcOld!==null)srcPut(srcOld);
  else if(!window._iwvoyy&&srcOf(SN)===null){var q=new URLSearchParams(location.search),cut=function(x){return String(x||'').slice(0,120)},rf='';
    try{if(d.referrer){var ru=new URL(d.referrer);if(ru.host!==location.host)rf=ru.host+ru.pathname}}catch(e){}
    var ad=q.get('gclid')?'google-ads':q.get('fbclid')?'facebook-ads':q.get('msclkid')?'bing-ads':q.get('ttclid')?'tiktok-ads':'';
    var sv={r:cut(rf),l:cut(location.pathname),s:cut(q.get('utm_source')||ad),m:cut(q.get('utm_medium')),c:cut(q.get('utm_campaign')),k:cut(q.get('utm_term')||q.get('keyword')),t:Math.floor(Date.now()/1000)};
    srcPut(encodeURIComponent(JSON.stringify(sv)))}}catch(e){}
  var all=function(s){return Array.prototype.slice.call(d.querySelectorAll(s))};
  var here=function(){return location.pathname+location.search};
  function getJ(u){return fetch(u,{credentials:'same-origin'}).then(function(r){return r.json().then(function(j){if(!r.ok){var e=new Error(j.message||j.error||('HTTP '+r.status));e.code=j.error;e.status=r.status;throw e}return j})})}
  function postJ(u,b){return fetch(u,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(b||{})}).then(function(r){return r.json().then(function(j){if(!r.ok){var e=new Error(j.message||j.error||('HTTP '+r.status));e.code=j.error;e.status=r.status;if(j.reason)e.reason=j.reason;if(j.retry_after)e.retry_after=j.retry_after;if(j.use)e.use=j.use;throw e}return j})})}
  var PVK='atkxg',pvMem=null;
  function pvGet(){try{return sessionStorage.getItem(PVK)}catch(e){return pvMem}}
  function pvSet(v){pvMem=v;try{if(v===null)sessionStorage.removeItem(PVK);else sessionStorage.setItem(PVK,v)}catch(e){}}
  function pvOn(){return !window._rverkun&&typeof window._nbacp==='function'}
  function pvId(s){if(!pvOn())return;var m=s&&s.logged_in&&s.member||null,id=m&&m.id?String(m.id):'';if(pvGet()===(id||'-'))return;pvSet(id||'-');if(id)try{window._nbacp('identify',id)}catch(e){}}
  var meP=null;
  function me(fresh){if(!meP||fresh)meP=getJ('/or1/me?next='+encodeURIComponent(here())).then(function(s){pvId(s);return s},function(e){if(e.status===404)pvId(null);return {logged_in:false,off:e.status===404}});return meP}
  function login(p){pvSet(null);location.href='/or1/'+(p==='shopify'?'shopify':'google')+'/start?next='+encodeURIComponent(here())}
  function logout(){return postJ('/or1/logout').then(function(){pvSet('-');location.reload()})}
  function deleteAccount(c){if(c!=='DELETE'){var e=new Error('Pass "DELETE" to confirm.');e.code='confirm_required';return Promise.reject(e)}return postJ('/or1/delete',{confirm:'DELETE'}).then(function(j){meP=null;return j})}
  function paint(s){
    try{d.dispatchEvent(new CustomEvent('mm:me',{detail:s}))}catch(e){}
    all('[data-mm-if-member]').forEach(function(el){el.hidden=!s.logged_in});
    all('[data-mm-if-guest]').forEach(function(el){el.hidden=!!s.logged_in});
    if(s.off)all('[data-mm-login],[data-mm-buy],[data-mm-subscribe],[data-mm-checkin]').forEach(function(el){el.hidden=true});
    var m=s.member||{};
    all('[data-mm-member-name]').forEach(function(el){el.textContent=m.name||''});
    all('[data-mm-member-email]').forEach(function(el){el.textContent=m.email||''});
    all('img[data-mm-member-avatar]').forEach(function(el){if(m.avatar)el.src=m.avatar;el.hidden=!m.avatar});
    var pz=s.paused||{};
    all('[data-mm-if-open]').forEach(function(el){el.hidden=!!pz[el.getAttribute('data-mm-if-open')]});
    all('[data-mm-if-paused]').forEach(function(el){el.hidden=!pz[el.getAttribute('data-mm-if-paused')]});
    if(pz.pay)all('[data-mm-buy],[data-mm-subscribe]').forEach(function(el){el.hidden=true});
    var cd=s.credits_detail||{};
    all('[data-mm-credits]').forEach(function(el){var b=el.getAttribute('data-mm-credits');el.textContent=String((b&&b in cd?cd[b]:s.credits)||0)});
    var plan=s.plan||null,lv=s.level||0,fs=s.features||[];
    all('[data-mm-plan-name]').forEach(function(el){el.textContent=plan?plan.name:''});
    all('[data-mm-plan-end]').forEach(function(el){el.textContent=plan&&plan.period_end?new Date(plan.period_end).toISOString().slice(0,10):''});
    all('[data-mm-if-subscribed]').forEach(function(el){el.hidden=!plan});
    all('[data-mm-if-free]').forEach(function(el){el.hidden=!!plan});
    all('[data-mm-if-level]').forEach(function(el){el.hidden=lv<Number(el.getAttribute('data-mm-if-level')||0)});
    all('[data-mm-if-feature]').forEach(function(el){el.hidden=fs.indexOf(el.getAttribute('data-mm-if-feature'))<0});
    all('[data-mm-cancel]').forEach(function(el){el.hidden=!(plan&&plan.renews&&!plan.manual)});
    all('[data-mm-resume]').forEach(function(el){el.hidden=!(plan&&!plan.renews&&!plan.manual)});
    all('[data-mm-manage]').forEach(function(el){el.hidden=!(plan&&plan.manage)});
    all('[data-mm-checkin]').forEach(function(el){
      if(s.off||(s.logged_in?!s.checkin:s.checkin_on===false)){el.hidden=true;return}
      var done=!!(s.checkin&&!s.checkin.available);el.disabled=done;
      if(done)el.setAttribute('data-mm-done','');else el.removeAttribute('data-mm-done');
    });
    paintFirstBonus(s);
  }
  function paintFirstBonus(s){
    if(!d.querySelector('[data-mm-first-bonus],[data-mm-if-first-bonus]'))return;
    loadCatalog().then(function(j){
      var c=j.catalog||j,ps=c.products||[],ok=s.first_bonus_packs||[];
      var n=function(k){var p=ps.filter(function(x){return x.key===k})[0];return p&&p.first_bonus||0};
      all('[data-mm-first-bonus]').forEach(function(el){var v=n(el.getAttribute('data-mm-first-bonus'));el.textContent=v?String(v):'';el.hidden=!v});
      all('[data-mm-if-first-bonus]').forEach(function(el){var k=el.getAttribute('data-mm-if-first-bonus');el.hidden=!!s.off||!n(k)||(!!s.logged_in&&ok.indexOf(k)<0)});
    });
  }
  function refresh(){return me(true).then(function(s){paint(s);return s})}
  var catalog=null;
  function loadCatalog(){if(!catalog)catalog=getJ('/fb6/products').catch(function(){return {products:[],plans:[]}});return catalog}
  function listProducts(o){return loadCatalog().then(function(j){return o&&o.all?((j.catalog||{}).products||j.products||[]):(j.products||[])})}
  function listPlans(o){return loadCatalog().then(function(j){return o&&o.all?((j.catalog||{}).plans||j.plans||[]):(j.plans||[])})}
  var COK='checkout_from';
  function coEv(n,p,x){var q={};for(var k in p)q[k]=p[k];if(x)q.code=String(x).slice(0,40);try{if(window._nbacp)window._nbacp('event',n,q)}catch(e){}}
  function coP(b,j){var p={product:b.plan||b.product||'',type:b.plan?'sub':'pack'},v=j&&j.provider||b.provider;if(v)p.provider=v;return p}
  function coGo(b,j,leave){var p=coP(b,j);coEv('pay_page_open',p);if(leave)try{sessionStorage.setItem(COK,JSON.stringify(p))}catch(e){}}
  function coErr(b,e){if(e.code!=='login_required')coEv('pay_page_error',coP(b),e.code||(e.status?'http_'+e.status:'network'))}
  function coBack(){var p=null;try{p=JSON.parse(sessionStorage.getItem(COK));if(p)sessionStorage.removeItem(COK)}catch(e){}return p}
  function checkout(body,guest,w,s0){
    body.next=here();
    var away=function(u){if(w&&!w.closed){try{w.location.href=u;return}catch(e){}}location.href=u};
    var shut=function(){if(w&&!w.closed)try{w.close()}catch(e){}};
    return (s0?Promise.resolve(s0):me()).then(function(s){
      if(!s.logged_in&&!guest){shut();login();return}
      return postJ('/fb6/checkout',body).catch(function(e){shut();if(e.code==='login_required'&&!s.logged_in){login();return null}coErr(body,e);throw e}).then(function(j){
        if(!j)return;meP=null;
        if(j.url||j.qr)coGo(body,j,j.url&&!(w&&!w.closed));
        if(j.url)away(j.url);
        else if(j.qr){shut();var stop=waitPaid(j.order);document.dispatchEvent(new CustomEvent('mm:pay-qr',{detail:{order:j.order,provider:j.provider,qr:j.qr,expires_at:j.expires_at,stop:stop}}))}
        else shut();
        return j});
    });
  }
  function blankTab(o){if(!(o&&o.newTab))return null;try{return window.open('about:blank','_blank')}catch(e){return null}}
  function payStatus(order){return getJ('/fb6/order/'+encodeURIComponent(order))}
  function waitPaid(order){var n=0,t=setInterval(function(){if(++n>150){clearInterval(t);return}payStatus(order).then(function(s){if(s.status==='paid'){clearInterval(t);document.dispatchEvent(new CustomEvent('mm:pay-done',{detail:s}));location.href=s.next||(location.pathname+'?paid=1')}else if(s.status==='canceled'){clearInterval(t);document.dispatchEvent(new CustomEvent('mm:pay-done',{detail:s}))}}).catch(function(){})},4000);return function(){clearInterval(t)}}
  function buy(key,provider,opts){var w=blankTab(opts);return Promise.all([me(),loadCatalog()]).then(function(r){var p=(r[1].products||[]).filter(function(x){return x.key===key})[0];return checkout({product:key,provider:provider||''},!!(p&&p.guest),w,r[0])},function(e){if(w&&!w.closed)try{w.close()}catch(x){}throw e})}
  var SBZ_SDK='https://checkout.subotiz.com/static/subotiz/v0/subotiz.js',sdkP={},embedCur=null;
  function loadSdk(u){if(!sdkP[u])sdkP[u]=new Promise(function(ok,no){if(window.Subotiz)return ok();var t=document.createElement('script');t.src=u;t.async=true;t.onload=function(){window.Subotiz?ok():no(new Error('sdk'))};t.onerror=function(){no(new Error('sdk'))};document.head.appendChild(t)}).catch(function(e){delete sdkP[u];throw e});return sdkP[u]}
  function dropEmbed(){var c=embedCur;embedCur=null;if(c)try{c.destroy()}catch(e){}}
  function mount(sel,what,opts){
    var o=opts||{},w=what||{},body={provider:w.provider||'',embed:true};if(w.plan)body.plan=w.plan;else body.product=w.product;
    var guestOk=false;
    var fail=function(){var e=new Error('The payment form could not be loaded.');e.code='embed_failed';return Promise.reject(e)};
    var hosted=function(s0){if(o.fallback===false)return fail();var b={provider:w.provider||''};if(w.plan)b.plan=w.plan;else b.product=w.product;return checkout(b,guestOk,null,s0)};
    dropEmbed();
    var hasEl=!!document.querySelector(sel);
    return Promise.all([me(),loadCatalog(),hasEl?loadSdk(SBZ_SDK).then(function(){return true},function(){return false}):false]).then(function(r){
      if(!w.plan){var p=(r[1].products||[]).filter(function(x){return x.key===w.product})[0];guestOk=!!(p&&p.guest)}
      if(!r[0].logged_in&&(w.plan||!guestOk)){login();return null}
      if(!r[2]){coErr(body,{code:'embed_failed'});return hosted(r[0])}
      body.next=here();
      return postJ('/fb6/checkout',body).catch(function(e){coErr(body,e);throw e}).then(function(j){
        meP=null;
        if(!j.embed){if(j.url){coGo(body,j,1);location.href=j.url}return j}
        return loadSdk(j.embed.sdk||SBZ_SDK).then(function(){
          return window.Subotiz().initEmbeddedCheckout({fetchSessionId:function(){return Promise.resolve(j.embed.session_id)},environment:j.embed.environment,
            onComplete:function(){document.dispatchEvent(new CustomEvent('mm:pay-complete',{detail:{order:j.order}}));location.href='/fb6/subotiz/return?order='+encodeURIComponent(j.order)}});
        }).then(function(c){
          if(!document.querySelector(sel)){try{c.destroy()}catch(e){}throw new Error('gone')}
          embedCur=c;c.mount(sel);coGo(body,j);
          return {order:j.order,provider:j.provider,embedded:true,unmount:function(){if(embedCur===c)dropEmbed();else try{c.destroy()}catch(e){}}};
        }).catch(function(){coErr(body,{code:'embed_failed'});return hosted()});
      });
    });
  }
  function restore(email){return postJ('/or1/guest/restore',{email:String(email||'')}).then(function(j){return {ok:!!j.ok}})}
  function human(p,b){return humanTk().then(function(tk){if(tk)b.cf_turnstile=tk;return postJ(p,b)}).catch(function(e){if(e&&e.code==='challenge'&&!b.cf_turnstile)throw unpub();throw e})}
  function emIn(j){if(j&&j.logged_in){pvSet(null);return refresh().then(function(){return j})}return j}
  var email={
    signup:function(e,p,o){o=o||{};return human('/or1/email/signup',{email:String(e||''),password:String(p||''),name:o.name,next:o.next||here()}).then(emIn)},
    login:function(e,p){return postJ('/or1/email/login',{email:String(e||''),password:String(p||'')}).then(emIn)},
    forgot:function(e){return human('/or1/email/forgot',{email:String(e||'')}).then(function(j){return {ok:!!j.ok}})},
    verify:function(){return postJ('/or1/email/verify/send',{next:here()})},
    password:function(o,p){return postJ('/or1/email/password',{old:String(o||''),password:String(p||'')})}
  };
  function change(key){return subAction('change',key)}
  function subscribe(key,provider,opts){var w=blankTab(opts);return me().then(function(s){if(s.plan&&s.plan.key!==key){if(w&&!w.closed)try{w.close()}catch(e){}return change(key)}return checkout({plan:key,provider:provider||''},false,w,s)})}
  function subAction(a,plan){return postJ('/fb6/subscription',{action:a,plan:plan||''}).then(function(j){return refresh().then(function(){return j})})}
  function manage(){return postJ('/fb6/portal',{next:here()}).then(function(j){if(j.url)location.href=j.url;return j})}
  function humanTk(){return window.__mmHuman?window.__mmHuman():Promise.resolve('')}
  function checkin(){return me().then(function(s){if(!s.logged_in){login();return}
    var need=s.checkin&&s.checkin.human,first=need?humanTk():Promise.resolve('');
    return first.then(function(tk){if(need&&!tk)throw unpub();return postJ('/or1/checkin',tk?{cf_turnstile:tk}:{})}).catch(function(e){if(e&&e.code==='challenge'&&window.__mmHuman)return humanTk().then(function(tk){if(!tk)throw unpub();return postJ('/or1/checkin',{cf_turnstile:tk})});throw e}).then(function(j){return refresh().then(function(){return j})})})}
  function unpub(){var e=new Error('The human check is not ready on this page yet. Please try again later.');e.code='turnstile_unpublished';return e}
  var geoP=null;
  function geo(){if(!geoP)geoP=fetch('/u745/geo',{credentials:'same-origin'}).then(function(r){return r.json()}).catch(function(e){geoP=null;throw e});return geoP}
  function variants(tool){return getJ('/s3001/variants?tool='+encodeURIComponent(tool)).then(function(j){return j.variants||[]})}
  function aiFetch(u,init){return fetch(u,init).catch(function(){var e=new Error('Network error, please try again.');e.code='network';throw e}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok){var e=new Error(j.message||j.error||('HTTP '+r.status));e.code=j.error||'http_'+r.status;e.status=r.status;['retry_after','limit','max','max_mb'].forEach(function(k){if(j[k]!==undefined)e[k]=j[k]});throw e}return j})})}
  function upload(file,opts){
    var fail=function(code,msg,status){var e=new Error(msg);e.code=code;if(status)e.status=status;return Promise.reject(e)};
    if(!file||typeof file.size!=='number')return fail('bad_request','Pick an image file.');
    if(file.type&&['image/jpeg','image/png','image/webp'].indexOf(file.type)<0)return fail('bad_type','Only JPEG, PNG or WebP images are accepted.');
    if(file.size>20*1024*1024)return fail('too_large','Images must be 20 MB or smaller.');
    var pair=opts&&opts.pair;
    var human=pair||!window.__mmHuman?Promise.resolve(''):me().catch(function(){return null}).then(function(s){if(s&&s.logged_in)return '';
      return new Promise(function(ok,no){var t=setTimeout(function(){no(new Error('timeout'))},120000);window.__mmHuman().then(function(v){clearTimeout(t);ok(v)},function(e){clearTimeout(t);no(e)})}).catch(function(e){
        var m=String(e&&e.message||''),x=new Error('The human check could not finish. Please try again.');x.code='turnstile_failed';x.reason=m==='turnstile_load'?'load':m==='timeout'?'timeout':'error';throw x})});
    return human.then(function(tk){
      var fd=new FormData();if(pair)fd.append('pair',String(pair));if(tk)fd.append('cf_turnstile',tk);fd.append('file',file,file.name||'image');
      return aiFetch('/s3001/upload',{method:'POST',credentials:'same-origin',body:fd}).then(function(j){return j.upload})
    })
  }
  function jobs(opts){var o=opts||{},q=[];if(o.tool)q.push('tool='+encodeURIComponent(o.tool));if(o.limit)q.push('limit='+encodeURIComponent(o.limit));if(o.before)q.push('before='+encodeURIComponent(o.before));
    return getJ('/s3001/jobs'+(q.length?'?'+q.join('&'):'')).then(function(j){return j.jobs||[]}).catch(function(e){if(e.status===401||e.status===404)return [];throw e})}
  function skip(id){return postJ('/s3001/skip',{job:id}).then(function(j){if(typeof j.credits==='number')all('[data-mm-credits]').forEach(function(el){el.textContent=String(j.credits)});return j.job})}
  function pair(opts){var b={};if(opts&&opts.max!=null)b.max=opts.max;return aiFetch('/s3001/pair',{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(b)}).then(function(j){return j.pair})}
  function pairStatus(code){return aiFetch('/s3001/pair/'+encodeURIComponent(code),{credentials:'same-origin',cache:'no-store'}).then(function(j){return j.pair})}
  function pairCancel(code){return aiFetch('/s3001/pair/'+encodeURIComponent(code),{method:'DELETE',credentials:'same-origin'}).then(function(j){return {ok:!!j.ok}})}
  function run(tool,input,onUpdate,opts){
    var k='';try{var rb=crypto.getRandomValues(new Uint8Array(12));for(var ri=0;ri<rb.length;ri++)k+=('0'+rb[ri].toString(16)).slice(-2)}catch(x){k=String(Date.now())+String(Math.random()).slice(2,10)}
    return postJ('/s3001/run',{tool:tool,input:input||{},variant:opts&&opts.variant||undefined,k:k}).then(function(j){
      var id=j.job&&j.job.id;if(!id)throw new Error('no job');
      if(onUpdate)try{onUpdate(j.job)}catch(e){}
      if(typeof j.credits==='number')all('[data-mm-credits]').forEach(function(el){el.textContent=String(j.credits)});
      return new Promise(function(res,rej){
        var tries=0;
        (function tick(){
          tries++;
          getJ('/s3001/job/'+encodeURIComponent(id)).then(function(r){
            var job=r.job;if(onUpdate)try{onUpdate(job)}catch(e){}
            if(job.status==='succeeded')return res(job);
            if(job.status==='failed'||job.status==='canceled'){var e=new Error(job.message||job.error||'failed');e.code=job.error_code||('job_'+job.status);e.reason=job.error_reason||'';e.job=job;if(typeof r.credits==='number')all('[data-mm-credits]').forEach(function(el){el.textContent=String(r.credits)});return rej(e)}
            setTimeout(tick,tries<10?2000:5000);
          }).catch(function(e){if(tries>360)return rej(e);setTimeout(tick,5000)});
        })();
      });
    });
  }
  function credits(){return getJ('/or1/credits').then(function(j){return j.history||[]})}
  credits.spend=function(key,amount,note,opts){
    var b={key:String(key||''),amount:Number(amount)};if(note)b.note=String(note);if(opts&&opts.expected_account)b.expected_account=String(opts.expected_account);
    var fx=opts&&(opts.effect||((opts.rec||opts.score)?{rec:opts.rec,score:opts.score}:null));if(fx)b.effect=fx;
    var go=function(n){return postJ('/or1/credits/spend',b).catch(function(e){if(e.code==='spend_pending'&&n<3)return new Promise(function(r){setTimeout(r,1000)}).then(function(){return go(n+1)});throw e})};
    return go(0).then(function(j){
      if(typeof j.credits==='number')all('[data-mm-credits]').forEach(function(el){if(!el.getAttribute('data-mm-credits'))el.textContent=String(j.credits)});
      if(!j.already)refresh();
      var o={key:j.key,amount:j.amount,already:!!j.already,at:j.at,credits:j.credits};if(j.effect)o.effect=j.effect;return o}).catch(function(e){if(e.code==='effect_failed')refresh();throw e});
  };
  credits.status=function(key){return getJ('/or1/credits/status?key='+encodeURIComponent(String(key||'')))};
  credits.unlocked=function(keys){
    var q=keys==null?'':'?keys='+encodeURIComponent([].concat(keys).join(','));
    return getJ('/or1/credits/unlocked'+q).then(function(j){return j.unlocked||{}}).catch(function(e){if(e.status===401||e.status===404)return {};throw e});
  };
  function orders(opts){var q=[];if(opts&&opts.all)q.push('all=1');if(opts&&opts.limit)q.push('limit='+Number(opts.limit));return getJ('/or1/orders'+(q.length?'?'+q.join('&'):'')).then(function(j){return j.orders||[]})}
  function expSeen(key){return !!(window.__mmExpSeen&&window.__mmExpSeen(key))}
  function expCurrent(){var x=window.__mmExp;return x?{experiment:x.experiment,variant:x.variant,exposure:x.manual?'manual':'auto'}:null}
  window._crozo={geo:geo,experiment:{seen:expSeen,current:expCurrent},adfree:function(){var e=document.documentElement;return !!(e&&e.hasAttribute&&e.hasAttribute('data-mm-adfree'))},me:function(){return me()},login:login,email:email,restore:restore,logout:logout,deleteAccount:deleteAccount,refresh:refresh,checkin:checkin,credits:credits,orders:orders,ai:{run:run,variants:variants,jobs:jobs,skip:skip,upload:upload,pair:pair,pairStatus:pairStatus,pairCancel:pairCancel},pay:{products:listProducts,plans:listPlans,buy:buy,mount:mount,status:payStatus,subscribe:subscribe,cancel:function(){return subAction('cancel')},resume:function(){return subAction('resume')},change:change,manage:manage}};
  var ACTS='[data-mm-login],[data-mm-logout],[data-mm-buy],[data-mm-subscribe],[data-mm-cancel],[data-mm-resume],[data-mm-manage],[data-mm-checkin]';
  d.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest(ACTS):null;if(!t)return;
    e.preventDefault();
    if(t.hasAttribute('data-mm-login'))return login(t.getAttribute('data-mm-login'));
    if(t.hasAttribute('data-mm-logout'))return logout();
    if(t.disabled||t.getAttribute('aria-busy')==='true')return;
    var p=t.getAttribute('data-mm-provider');var job=null;var nt={newTab:t.hasAttribute('data-mm-new-tab')};
    if(t.hasAttribute('data-mm-buy'))job=buy(t.getAttribute('data-mm-buy'),p,nt);
    else if(t.hasAttribute('data-mm-subscribe'))job=subscribe(t.getAttribute('data-mm-subscribe'),p,nt);
    else if(t.hasAttribute('data-mm-cancel'))job=subAction('cancel');
    else if(t.hasAttribute('data-mm-resume'))job=subAction('resume');
    else if(t.hasAttribute('data-mm-manage'))job=manage();
    else if(t.hasAttribute('data-mm-checkin'))job=checkin();
    if(!job)return;
    t.setAttribute('aria-busy','true');
    job.then(function(){t.removeAttribute('aria-busy')},function(err){t.removeAttribute('aria-busy');alert(err.message)});
  });
  function payBack(){
    if(typeof URLSearchParams==='undefined'){coBack();return}
    var q=new URLSearchParams(location.search);var paid=q.get('paid')==='1',fail=q.get('payment')==='failed',hasFail=fail&&!!d.querySelector('[data-mm-if-failed]'),pend=q.get('payment')==='pending'||(fail&&!hasFail);
    all('[data-mm-if-paid]').forEach(function(el){el.hidden=!paid});
    all('[data-mm-if-pending]').forEach(function(el){el.hidden=!pend});
    all('[data-mm-if-failed]').forEach(function(el){el.hidden=!hasFail});
    if(paid||pend||fail){pvSet(null);var co=coBack();if(fail)coEv('pay_page_error',co||{},'payment_failed')}
    if((paid||pend||fail)&&history.replaceState){q.delete('paid');q.delete('payment');var rest=q.toString();history.replaceState(history.state,'',location.pathname+(rest?'?'+rest:'')+location.hash)}
  }
  function boot(){
    payBack();
    if(d.querySelector('[data-mm-login],[data-mm-logout],[data-mm-if-member],[data-mm-if-guest],[data-mm-member-name],[data-mm-member-email],[data-mm-member-avatar],[data-mm-credits],[data-mm-checkin],[data-mm-plan-name],[data-mm-plan-end],[data-mm-if-open],[data-mm-if-paused],[data-mm-buy],[data-mm-subscribe],[data-mm-if-subscribed],[data-mm-if-free],[data-mm-if-level],[data-mm-if-feature],[data-mm-cancel],[data-mm-resume],[data-mm-manage],[data-mm-first-bonus],[data-mm-if-first-bonus]'))me().then(paint);
    var priced=all('[data-mm-price],[data-mm-original-price],[data-mm-discount]');
    if(priced.length)loadCatalog().then(fillPrices);
    if(pvOn()&&pvGet()===null)me();
  }
  window.addEventListener('load',function(){if(pvOn()&&pvGet()===null)me()});
  window.addEventListener('pageshow',function(){var p=coBack();if(p)coEv('pay_page_cancel',p)});
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})();(function(){
  var d=document,w=window,nav=navigator,preview=!!w._xhhcvq,G=window._crozo=window._crozo||{};
  var all=function(s){return Array.prototype.slice.call(d.querySelectorAll(s))};
  var zh=/^zh/i.test(d.documentElement.lang||'');
  var TEXT=zh?{"denied":"\u901a\u77e5\u88ab\u6d4f\u89c8\u5668\u62e6\u4f4f\u4e86\uff1a\u5230\u6d4f\u89c8\u5668\u7684\u7f51\u7ad9\u8bbe\u7f6e\u91cc\u5141\u8bb8\u672c\u7ad9\u53d1\u901a\u77e5\uff0c\u518d\u70b9\u4e00\u6b21","unsupported":"\u8fd9\u4e2a\u6d4f\u89c8\u5668\u6536\u4e0d\u4e86\u901a\u77e5","rate":"\u64cd\u4f5c\u592a\u9891\u7e41\u4e86\uff0c\u660e\u5929\u518d\u8bd5","bad_email":"\u90ae\u7bb1\u5730\u5740\u597d\u50cf\u4e0d\u5bf9","not_ready":"\u90ae\u4ef6\u8ba2\u9605\u6682\u65f6\u8fd8\u4e0d\u80fd\u7528","busy":"\u4eca\u5929\u8ba2\u9605\u7684\u4eba\u592a\u591a\u4e86\uff0c\u660e\u5929\u518d\u8bd5","challenge":"\u8bf7\u5148\u5b8c\u6210\u4eba\u673a\u9a8c\u8bc1\u518d\u63d0\u4ea4","send_failed":"\u786e\u8ba4\u4fe1\u6ca1\u53d1\u51fa\u53bb\uff0c\u8fc7\u4e00\u4f1a\u513f\u518d\u8bd5","network":"\u7f51\u7edc\u4e0d\u901a\uff0c\u8fc7\u4e00\u4f1a\u513f\u518d\u8bd5","ok":"\u786e\u8ba4\u4fe1\u5df2\u7ecf\u53d1\u5230\u4f60\u7684\u90ae\u7bb1\uff0c\u70b9\u4fe1\u91cc\u7684\u6309\u94ae\u5c31\u8ba2\u597d\u4e86\uff08\u6ca1\u6536\u5230\u7684\u8bdd\u770b\u770b\u5783\u573e\u90ae\u4ef6\uff09","throttled":"\u4e0d\u4e45\u524d\u5df2\u7ecf\u7ed9\u8fd9\u4e2a\u90ae\u7bb1\u53d1\u8fc7\u786e\u8ba4\u4fe1\u4e86\uff0c\u5148\u53bb\u90ae\u7bb1\u91cc\u627e\u627e\uff08\u4e5f\u770b\u770b\u5783\u573e\u90ae\u4ef6\uff09\uff1b\u6ca1\u6709\u7684\u8bdd\u660e\u5929\u518d\u8bd5","other":"\u51fa\u4e86\u70b9\u95ee\u9898\uff0c\u8fc7\u4e00\u4f1a\u513f\u518d\u8bd5"}:{"denied":"Notifications are blocked. Allow them for this site in your browser settings, then tap again.","unsupported":"This browser can't receive notifications.","rate":"Too many tries. Please try again tomorrow.","bad_email":"That doesn't look like an email address.","not_ready":"Email updates aren't available yet.","busy":"Too many sign-ups today. Please try again tomorrow.","challenge":"Please complete the check and try again.","send_failed":"We couldn't send the confirmation email. Please try again later.","network":"You seem to be offline. Please try again.","ok":"Check your inbox and tap the button in the email to confirm (look in spam if it is not there).","throttled":"We already sent a confirmation email to this address recently. Check your inbox and spam folder, or try again tomorrow.","other":"Something went wrong. Please try again later."};
  function err(code){var e=new Error(TEXT[code==='bad_subscription'?'unsupported':code]||TEXT.other);e.code=code;return e}
  function post(u,b){return fetch(u,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(b||{})}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok||j.error){var e=err(j.error||'other');e.status=r.status;throw e}return j})},function(){throw err('network')})}
  function tz(){try{return Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){return ''}}
  function hasManifest(){return !!d.querySelector('link[rel="manifest"][href="/manifest.webmanifest"]')}
  function standalone(){return !!((w.matchMedia&&w.matchMedia('(display-mode: standalone)').matches)||nav.standalone)}
  function isIos(){var u=nav.userAgent||'';return /iPhone|iPad|iPod/.test(u)||(/Macintosh/.test(u)&&nav.maxTouchPoints>1)}
  var bip=null,installed=false;
  w.addEventListener('beforeinstallprompt',function(e){bip=e;if(d.querySelector('[data-mm-install]'))e.preventDefault();paint()});
  w.addEventListener('appinstalled',function(){installed=true;bip=null;paint()});
  function installState(){if(installed||standalone())return 'installed';if(bip)return 'prompt';if(isIos())return 'ios';return 'unavailable'}
  function install(){var s=installState();if(s!=='prompt')return Promise.resolve(s);var e=bip;bip=null;return Promise.resolve(e.prompt()).then(function(){return e.userChoice}).then(function(c){var r=c&&c.outcome==='accepted'?'accepted':'dismissed';if(r==='accepted')installed=true;paint();return r})}
  function pushOk(){return 'serviceWorker' in nav&&'PushManager' in w&&'Notification' in w}
  function reg(){return nav.serviceWorker.register('/d0n.js',{scope:'/'}).then(function(){return nav.serviceWorker.ready})}
  function u8(s){var p=s.replace(/-/g,'+').replace(/_/g,'/');p+='==='.slice((p.length+3)%4);var b=atob(p),o=new Uint8Array(b.length);for(var i=0;i<b.length;i++)o[i]=b.charCodeAt(i);return o}
  function sameKey(a,b){if(!a)return true;a=new Uint8Array(a);if(a.length!==b.length)return false;for(var i=0;i<a.length;i++)if(a[i]!==b[i])return false;return true}
  var LS='dolumy';
  function saved(){try{return JSON.parse(localStorage.getItem(LS)||'[]')||[]}catch(e){return []}}
  function save(t){try{localStorage.setItem(LS,JSON.stringify(t||[]))}catch(e){}}
  function permission(){return new Promise(function(ok){if(Notification.permission!=='default')return ok(Notification.permission);var r=Notification.requestPermission(ok);if(r&&r.then)r.then(ok)})}
  function pushSubscribe(topic){
    topic=String(topic||'default');
    if(preview){var t=saved();if(t.indexOf(topic)<0)t.push(topic);save(t);paint();return Promise.resolve({topics:t,preview:true})}
    if(!pushOk())return Promise.reject(err(isIos()&&!standalone()?'install_first':'unsupported'));
    return permission().then(function(p){if(p!=='granted')throw err('denied')}).then(function(){return Promise.all([reg(),fetch('/e8sp/key').then(function(r){return r.json()},function(){throw err('network')})])}).then(function(x){
      var r=x[0],key=x[1]&&x[1].key;if(!key)throw err('unavailable');var k=u8(key);
      return r.pushManager.getSubscription().then(function(s){if(s&&!sameKey(s.options&&s.options.applicationServerKey,k))return s.unsubscribe().then(function(){return null});return s}).then(function(s){return s||r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:k})});
    }).then(null,function(e){throw typeof e.code==='string'?e:friendly(e)}).then(function(s){return post('/e8sp/push',{sub:s.toJSON(),topic:topic,tz:tz()})}).then(function(j){save(j.topics);paint();return {topics:j.topics||[]}});
  }
  function friendly(e){var x=err(Notification.permission==='denied'?'denied':'unsupported');x.cause=e;return x}
  function current(){if(!pushOk())return Promise.resolve(null);return nav.serviceWorker.getRegistration('/').then(function(r){return r?r.pushManager.getSubscription():null})}
  function pushUnsubscribe(topic){
    if(preview){var t=topic?saved().filter(function(x){return x!==topic}):[];save(t);paint();return Promise.resolve({topics:t,preview:true})}
    return current().then(function(s){
      if(!s){save([]);paint();return {topics:[]}}
      return post('/e8sp/push/off',{endpoint:s.endpoint,topic:topic||undefined}).then(function(j){var t=j.topics||[];save(t);return (t.length?Promise.resolve():s.unsubscribe().catch(function(){})).then(function(){paint();return {topics:t}})});
    });
  }
  function pushStatus(){
    var out={supported:pushOk(),permission:'Notification' in w?Notification.permission:'unsupported',topics:[]};
    if(preview){out.topics=saved();return Promise.resolve(out)}
    if(!out.supported)return Promise.resolve(out);
    return current().then(function(s){if(!s){save([]);return out}return post('/e8sp/push/state',{endpoint:s.endpoint}).then(function(j){save(j.topics);out.topics=j.topics||[];return out},function(){out.topics=saved();return out})});
  }
  var opened=Date.now();
  function subscribe(email,topic,extra){
    if(preview)return Promise.resolve({status:'pending',preview:true});
    return (w.__mmHuman?w.__mmHuman():Promise.resolve('')).then(function(tk){return post('/e8sp/email',{email:String(email||''),topic:String(topic||'default'),tz:tz(),t:Date.now()-opened,website:(extra&&extra.website)||undefined,cf_turnstile:tk||undefined})}).then(function(j){var r={status:j.status||'pending'};if(j.retry_after)r.retry_after=j.retry_after;return r});
  }
  var R={install:install,installState:installState,push:{subscribe:pushSubscribe,unsubscribe:pushUnsubscribe,status:pushStatus},subscribe:subscribe};
  for(var k in R)G[k]=R[k];
  function iosHint(){all('[data-mm-install-ios]').forEach(function(x){x.hidden=false})}
  function paint(){
    var st=installState();
    all('[data-mm-install]').forEach(function(el){el.hidden=!(st==='prompt'||st==='ios')});
    var on=saved(),can=pushOk()||(isIos()&&!standalone());
    all('[data-mm-push]').forEach(function(el){var t=el.getAttribute('data-mm-push')||'default',yes=on.indexOf(t)>=0;el.hidden=!can;el.setAttribute('aria-pressed',yes?'true':'false');if(yes)el.setAttribute('data-mm-done','');else el.removeAttribute('data-mm-done')});
  }
  function say(box,text,fallback){if(box){box.textContent=text;box.hidden=false}else if(fallback)alert(text)}
  d.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target.closest('[data-mm-install],[data-mm-push]'):null;if(!t)return;
    e.preventDefault();if(t.getAttribute('aria-busy')==='true')return;
    if(t.hasAttribute('data-mm-install')){install().then(function(r){if(r==='ios')iosHint()});return}
    var topic=t.getAttribute('data-mm-push')||'default',on=saved().indexOf(topic)>=0;
    t.setAttribute('aria-busy','true');
    (on?pushUnsubscribe(topic):pushSubscribe(topic)).then(function(){t.removeAttribute('aria-busy');var b=d.querySelector('[data-mm-push-msg]');if(b)b.hidden=true},function(er){t.removeAttribute('aria-busy');if(er.code==='install_first')return iosHint();say(d.querySelector('[data-mm-push-msg]'),er.message,true)});
  });
  d.addEventListener('submit',function(e){
    var f=e.target&&e.target.closest?e.target.closest('form[data-mm-newsletter]'):null;if(!f)return;
    e.preventDefault();if(f.getAttribute('aria-busy')==='true')return;
    var em=f.querySelector('[name="email"]'),hp=f.querySelector('[name="website"]'),btn=f.querySelector('[type="submit"],button'),box=f.querySelector('[data-mm-newsletter-msg]');
    f.setAttribute('aria-busy','true');if(btn)btn.disabled=true;
    subscribe(em?em.value:'',f.getAttribute('data-mm-newsletter')||'default',{website:hp&&hp.value}).then(function(r){
      f.removeAttribute('aria-busy');if(btn)btn.disabled=false;
      if(r&&r.status==='throttled'){say(box,TEXT.throttled,true);return}
      f.setAttribute('data-mm-done','');
      Array.prototype.slice.call(f.querySelectorAll('[data-mm-newsletter-done]')).forEach(function(x){x.hidden=false});say(box,TEXT.ok,false);
    },function(er){f.removeAttribute('aria-busy');if(btn)btn.disabled=false;say(box,er.message,true)});
  });
  function boot(){
    paint();
    if(preview||!('serviceWorker' in nav))return;
    var later=function(f){try{var p=f();if(p&&typeof p.then==='function')p.then(null,function(){})}catch(e){}};
    var regLater=function(){later(function(){return nav.serviceWorker.register('/d0n.js',{scope:'/'})})};
    if(hasManifest()){if(d.readyState==='complete')regLater();else w.addEventListener('load',regLater)}
    else if(nav.serviceWorker.controller)later(function(){var g=nav.serviceWorker.getRegistration('/');return g&&typeof g.then==='function'?g.then(function(r){if(!r||!r.active||!r.pushManager||!(function(u,p){return u.slice(-p.length)===p||/\/_sw\.js$/.test(u)})(String(r.active.scriptURL),'/d0n.js'))return;return r.pushManager.getSubscription().then(function(s){if(!s)return r.unregister()})}):g});
    if(saved().length)pushStatus().then(paint).catch(function(){});
  }
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})();(function(){
  var d=document,w=window,C=w.__mmShop||null,preview=!!w._xhhcvq,G=window._crozo=window._crozo||{};
  var all=function(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))};
  var zh=/^zh/i.test(d.documentElement.lang||'');
  var TEXT=zh?{"network":"\u7f51\u7edc\u4e0d\u901a\uff0c\u8fc7\u4e00\u4f1a\u513f\u518d\u8bd5","sold_out":"\u8fd9\u4e00\u6b3e\u5356\u5b8c\u4e86","empty_cart":"\u8d2d\u7269\u8f66\u8fd8\u662f\u7a7a\u7684","not_configured":"\u5546\u5e97\u8fd8\u6ca1\u5f00\u901a","not_supported":"\u4f18\u60e0\u7801\u8bf7\u5728\u7ed3\u8d26\u9875\u586b","other":"\u51fa\u4e86\u70b9\u95ee\u9898\uff0c\u8fc7\u4e00\u4f1a\u513f\u518d\u8bd5"}:{"network":"You seem to be offline. Please try again.","sold_out":"This option is sold out.","empty_cart":"Your cart is empty.","not_configured":"The shop is not available yet.","not_supported":"Please enter the code at checkout.","other":"Something went wrong. Please try again later."};
  function err(code,msg){var e=new Error(msg||TEXT[code]||TEXT.other);e.code=code;return e}
  var LS=C?'shopify_cart:'+C.s:'';
  function money(m){if(!m)return '';var n=Number(m.amount);if(!isFinite(n))return '';try{return new Intl.NumberFormat(d.documentElement.lang||undefined,{style:'currency',currency:m.currencyCode}).format(n)}catch(e){return m.amount+' '+m.currencyCode}}
  function q(query,vars){
    if(!C)return Promise.reject(err('not_configured'));
    var h={'content-type':'application/json'};if(C.t)h['X-Shopify-Storefront-Access-Token']=C.t;
    return fetch('https://'+C.s+'/api/'+C.v+'/graphql.json',{method:'POST',headers:h,body:JSON.stringify({query:query,variables:vars||{}})}).then(function(r){
      return r.json().catch(function(){return {}}).then(function(j){
        if(!r.ok||(j.errors&&j.errors.length)){var m=j.errors&&j.errors[0]&&j.errors[0].message;var e=err('shopify_error',m||('HTTP '+r.status));e.status=r.status;throw e}
        return j.data||{};
      });
    },function(){throw err('network')});
  }
  function gid(v){v=String(v||'').trim();return /^\d+$/.test(v)?'gid://shopify/ProductVariant/'+v:v}
  var CART='id checkoutUrl totalQuantity cost{subtotalAmount{amount currencyCode} totalAmount{amount currencyCode}} lines(first:100){nodes{id quantity cost{totalAmount{amount currencyCode}} merchandise{... on ProductVariant{id title price{amount currencyCode} image{url altText} product{handle title}}}}}';
  function shape(c){
    if(!c)return {id:'',count:0,subtotal:'',subtotal_text:'',total:'',total_text:'',currency:'',checkout_url:'',lines:[]};
    var st=c.cost&&c.cost.subtotalAmount,tt=c.cost&&c.cost.totalAmount;
    return {id:c.id,count:c.totalQuantity||0,subtotal:st?st.amount:'',subtotal_text:money(st),total:tt?tt.amount:'',total_text:money(tt),currency:st?st.currencyCode:'',checkout_url:c.checkoutUrl||'',
      lines:((c.lines&&c.lines.nodes)||[]).map(function(l){var m=l.merchandise||{},p=m.product||{},lt=l.cost&&l.cost.totalAmount;
        return {id:l.id,quantity:l.quantity,variant_id:m.id||'',variant_title:m.title||'',product_handle:p.handle||'',product_title:p.title||'',url:p.handle?'/products/'+p.handle:'',image:m.image?{url:m.image.url,alt:m.image.altText||''}:null,price:m.price?m.price.amount:'',price_text:money(m.price),total:lt?lt.amount:'',total_text:money(lt)}})};
  }
  function savedId(){try{return localStorage.getItem(LS)||''}catch(e){return ''}}
  function saveId(id){try{if(id)localStorage.setItem(LS,id);else localStorage.removeItem(LS)}catch(e){}}
  var current=null,subs=[];
  function emit(c){current=c;paint(c);subs.slice().forEach(function(f){try{f(c)}catch(e){}});return c}
  var loading=null;
  function cart(){
    if(!C)return Promise.reject(err('not_configured'));
    if(current)return Promise.resolve(current);
    if(loading)return loading;
    var id=savedId();
    if(!id)return Promise.resolve(emit(shape(null)));
    loading=q('query($id:ID!){cart(id:$id){'+CART+'}}',{id:id}).then(function(r){loading=null;if(!r.cart)saveId('');return emit(shape(r.cart))},function(e){loading=null;throw e});
    return loading;
  }
  function done(r,key){var p=r[key]||{};var ue=p.userErrors||[];if(ue.length){var e=err('cart_error',ue[0].message);e.errors=ue;throw e}if(p.cart&&p.cart.id)saveId(p.cart.id);return emit(shape(p.cart))}
  function create(lines){return q('mutation($l:[CartLineInput!]){cartCreate(input:{lines:$l}){cart{'+CART+'} userErrors{field message code}}}',{l:lines}).then(function(r){return done(r,'cartCreate')})}
  function add(variant,qty){
    if(!C)return Promise.reject(err('not_configured'));
    var n=Math.max(1,parseInt(qty,10)||1),lines=[{merchandiseId:gid(variant),quantity:n}];
    if(!gid(variant))return Promise.reject(err('sold_out'));
    if(preview)return Promise.resolve(current||shape(null));
    var id=savedId();
    if(!id)return create(lines);
    return q('mutation($id:ID!,$l:[CartLineInput!]!){cartLinesAdd(cartId:$id,lines:$l){cart{'+CART+'} userErrors{field message code}}}',{id:id,l:lines}).then(function(r){
      var p=r.cartLinesAdd;if(!p||!p.cart){saveId('');return create(lines)}return done(r,'cartLinesAdd');
    });
  }
  function update(line,qty){
    if(!C)return Promise.reject(err('not_configured'));
    if(preview)return Promise.resolve(current||shape(null));
    var id=savedId();if(!id)return Promise.resolve(emit(shape(null)));
    var n=Math.max(0,parseInt(qty,10)||0);
    if(!n)return remove(line);
    return q('mutation($id:ID!,$l:[CartLineUpdateInput!]!){cartLinesUpdate(cartId:$id,lines:$l){cart{'+CART+'} userErrors{field message code}}}',{id:id,l:[{id:line,quantity:n}]}).then(function(r){return done(r,'cartLinesUpdate')});
  }
  function remove(line){
    if(!C)return Promise.reject(err('not_configured'));
    if(preview)return Promise.resolve(current||shape(null));
    var id=savedId();if(!id)return Promise.resolve(emit(shape(null)));
    return q('mutation($id:ID!,$l:[ID!]){cartLinesRemove(cartId:$id,lineIds:$l){cart{'+CART+'} userErrors{field message code}}}',{id:id,l:[line]}).then(function(r){return done(r,'cartLinesRemove')});
  }
  function checkout(){
    if(!C)return Promise.reject(err('not_configured'));
    current=null;
    return cart().then(function(c){
      if(!c.count||!c.checkout_url)throw err('empty_cart');
      if(preview)return c;
      var u=c.checkout_url,x=null;
      try{x=new URL(u)}catch(e){}
      if(!x||x.protocol!=='https:')throw err('shopify_error','Bad checkout URL');
      if(x.host===location.host){x.host=C.s;u=x.href}else u=x.href;
      var who=C.l&&typeof G.me==='function'?G.me().then(function(s){return s&&s.logged_in&&s.member&&s.member.shopify_account},function(){return false}):Promise.resolve(false);
      return who.then(function(yes){if(yes){var y=new URL(u);y.searchParams.set('sso','silent');u=y.href}location.href=u;return c});
    });
  }
  var PROD='query($h:String!){product(handle:$h){handle title availableForSale variants(first:100){nodes{id title availableForSale price{amount currencyCode} compareAtPrice{amount currencyCode} selectedOptions{name value}}}}}';
  function product(h){
    return q(PROD,{h:String(h||'')}).then(function(r){var p=r.product;if(!p)return null;
      return {handle:p.handle,title:p.title,available:!!p.availableForSale,variants:((p.variants&&p.variants.nodes)||[]).map(function(v){var o={};(v.selectedOptions||[]).forEach(function(s){o[s.name]=s.value});
        var cmp=v.compareAtPrice&&Number(v.compareAtPrice.amount)>Number(v.price&&v.price.amount||0);
        return {id:v.id,title:v.title,available:!!v.availableForSale,price:v.price?v.price.amount:'',price_text:money(v.price),compare_at_price:v.compareAtPrice?v.compareAtPrice.amount:'',compare_at_price_text:cmp?money(v.compareAtPrice):'',options:o}})}});
  }
  function clear(){if(!C)return Promise.reject(err('not_configured'));if(preview)return Promise.resolve(current||shape(null));saveId('');return Promise.resolve(emit(shape(null)))}
  var late;
  if(C&&C.w){
    var W=null,Q=[];late=function(n){return function(){var a=arguments;if(W)return W[n].apply(null,a);return new Promise(function(ok,no){Q.push(function(){W[n].apply(null,a).then(ok,no)});setTimeout(function(){no(err('shop_busy'))},15000)})}};
    cart=late('cart');add=late('add');update=late('update');remove=late('remove');clear=late('clear');checkout=late('checkout');product=late('product');q=late('query');savedId=function(){return true};
    w.__mmShopKit=function(f){W=f({c:C,err:err,emit:emit,preview:preview,zh:zh});Q.splice(0).forEach(function(g){g()})};
  }
  function none(){return Promise.reject(err(C?'not_supported':'not_configured'))}
  function onChange(f){if(typeof f==='function'){subs.push(f);if(current)try{f(current)}catch(e){}}}
  G.shop={cart:cart,add:add,update:update,remove:remove,checkout:checkout,product:product,query:q,onChange:onChange,clear:clear};
  G.shop.coupon=late?late('coupon'):none;G.shop.couponRemove=late?late('couponRemove'):none;
  function show(el,on){if(on)el.removeAttribute('hidden');else el.setAttribute('hidden','')}
  function paint(c){
    all('[data-mm-shop-count]').forEach(function(el){el.textContent=String(c.count)});
    all('[data-mm-shop-subtotal]').forEach(function(el){el.textContent=c.subtotal_text});
    all('[data-mm-shop-if-items]').forEach(function(el){show(el,c.count>0)});
    all('[data-mm-shop-if-empty]').forEach(function(el){show(el,!c.count)});
    all('[data-mm-shop-checkout]').forEach(function(el){if(c.count)el.removeAttribute('disabled');else el.setAttribute('disabled','')});
  }
  function say(near,e){
    var box=(near&&near.closest&&near.closest('[data-mm-shop-product]'))||d,M='[data-mm-shop-msg]',m=near&&near.querySelector(M)||box.querySelector(M)||d.querySelector(M);
    var t=(e&&e.message)||TEXT.other;
    if(m){m.textContent=t;m.removeAttribute('hidden')}else alert(t);
  }
  function chosen(box){
    if(!box)return null;
    var s=box.querySelector('select[data-mm-shop-variant]');if(s&&s.value)return s.value;
    var r=box.querySelector('input[data-mm-shop-variant]:checked');if(r&&r.value)return r.value;
    var data=box.__mmShopData;if(data){var a=data.variants.filter(function(v){return v.available})[0]||data.variants[0];if(a)return a.id}
    return null;
  }
  function refresh(box){
    var data=box.__mmShopData,id=chosen(box),v=null;
    if(data)v=data.variants.filter(function(x){return x.id===id})[0]||data.variants[0]||null;
    var soldout=!data||!v||!v.available;
    if(soldout)box.setAttribute('data-mm-soldout','');else box.removeAttribute('data-mm-soldout');
    all('[data-mm-shop-add]',box).forEach(function(b){if(soldout)b.setAttribute('disabled','');else b.removeAttribute('disabled')});
    if(!v)return;
    all('[data-mm-shop-price]',box).forEach(function(el){el.textContent=v.price_text});
    all('[data-mm-shop-compare]',box).forEach(function(el){el.textContent=v.compare_at_price_text;show(el,!!v.compare_at_price_text)});
  }
  function boot(){
    if(!C){all('[data-mm-shop-add],[data-mm-shop-checkout]').forEach(function(b){b.setAttribute('disabled','')});return}
    all('[data-mm-shop-product]').forEach(function(box){
      var h=box.getAttribute('data-mm-shop-product');if(!h)return;
      product(h).then(function(p){box.__mmShopData=p;
        var s=box.querySelector('select[data-mm-shop-variant]');
        if(p&&s){var cur=p.variants.filter(function(v){return v.id===s.value})[0],ok=p.variants.filter(function(v){return v.available})[0];if((!cur||!cur.available)&&ok)s.value=ok.id}
        refresh(box)}).catch(function(){});
      box.addEventListener('change',function(e){if(e.target&&e.target.hasAttribute&&e.target.hasAttribute('data-mm-shop-variant'))refresh(box)});
    });
    if(d.querySelector('[data-mm-shop-count],[data-mm-shop-subtotal],[data-mm-shop-if-items],[data-mm-shop-if-empty],[data-mm-shop-checkout]')||savedId())cart().catch(function(){});
  }
  d.addEventListener('click',function(e){
    var t=e.target&&e.target.closest?e.target:null;if(!t)return;
    var b=t.closest('[data-mm-shop-add]');
    if(b){
      e.preventDefault();if(b.hasAttribute('disabled')||b.getAttribute('aria-busy')==='true')return;
      var box=b.closest('[data-mm-shop-product]'),v=b.getAttribute('data-mm-shop-add')||chosen(box);
      var n=b.getAttribute('data-mm-shop-qty');if(!n&&box){var qi=box.querySelector('input[data-mm-shop-qty]');if(qi)n=qi.value}
      b.setAttribute('aria-busy','true');
      add(v,n).then(function(){
        b.removeAttribute('aria-busy');b.setAttribute('data-mm-done','');setTimeout(function(){b.removeAttribute('data-mm-done')},2000);
        if(b.getAttribute('data-mm-shop-then')==='checkout')return checkout();
      }).catch(function(x){b.removeAttribute('aria-busy');say(b,x)});
      return;
    }
    var c=t.closest('[data-mm-shop-checkout]');
    if(c){e.preventDefault();if(c.hasAttribute('disabled'))return;checkout().catch(function(x){say(c,x)})}
  });
  d.addEventListener('submit',function(e){
    var f=e.target;if(!f.matches||!f.matches('form[data-mm-shop-coupon]'))return;
    e.preventDefault();(late?late('form')(f):none()).catch(function(x){say(f,x)});
  });
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot);else boot();
})();(function(){
  var d=document,w=window,preview=!!w._xhhcvq,G=window._crozo=window._crozo||{};
  var all=function(s){return Array.prototype.slice.call(d.querySelectorAll(s))};
  var zh=/^zh/i.test(d.documentElement.lang||'');
  var TEXT=zh?{"empty":"\u5148\u5199\u4e0b\u4f60\u7684\u95ee\u9898","too_long":"\u5185\u5bb9\u592a\u957f\u4e86\uff0c\u6700\u591a 4000 \u5b57","bad_email":"\u90ae\u7bb1\u5730\u5740\u597d\u50cf\u4e0d\u5bf9","rate":"\u4eca\u5929\u63d0\u4ea4\u5f97\u592a\u591a\u4e86\uff0c\u660e\u5929\u518d\u8bd5","busy":"\u73b0\u5728\u63d0\u4ea4\u7684\u4eba\u592a\u591a\u4e86\uff0c\u8fc7\u4e00\u4f1a\u513f\u518d\u8bd5","challenge":"\u8bf7\u5148\u5b8c\u6210\u4eba\u673a\u9a8c\u8bc1\u518d\u63d0\u4ea4","not_found":"\u8fd9\u4e2a\u5de5\u5355\u627e\u4e0d\u5230\u4e86","network":"\u7f51\u7edc\u4e0d\u901a\uff0c\u8fc7\u4e00\u4f1a\u513f\u518d\u8bd5","other":"\u51fa\u4e86\u70b9\u95ee\u9898\uff0c\u8fc7\u4e00\u4f1a\u513f\u518d\u8bd5","ok":"\u5df2\u7ecf\u6536\u5230\uff0c\u56de\u590d\u4f1a\u663e\u793a\u5728\u8fd9\u4e2a\u9875\u9762\u4e0a\u7684\u300c\u6211\u7684\u5de5\u5355\u300d\u91cc","me":"\u6211","site":"\u56de\u590d","open":"\u7b49\u5f85\u56de\u590d","answered":"\u5df2\u56de\u590d","closed":"\u5df2\u5904\u7406","reply":"\u8ffd\u95ee","send":"\u53d1\u9001","empty_list":"\u8fd8\u6ca1\u6709\u63d0\u4ea4\u8fc7\u5de5\u5355"}:{"empty":"Please describe your question first.","too_long":"That is too long (4000 characters max).","bad_email":"That doesn't look like an email address.","rate":"Too many requests today. Please try again tomorrow.","busy":"We are getting a lot of requests. Please try again in a while.","challenge":"Please complete the check and try again.","not_found":"This ticket could not be found.","network":"You seem to be offline. Please try again.","other":"Something went wrong. Please try again later.","ok":"Got it. Our reply will show up under \"My tickets\" on this site.","me":"You","site":"Reply","open":"Waiting for reply","answered":"Answered","closed":"Closed","reply":"Add a message","send":"Send","empty_list":"No tickets yet."};
  var opened=Date.now(),last=null,seenSent=false;
  var path=(location.pathname.replace(/\/+$/,'')||'/');
  function err(code){var e=new Error(TEXT[code]||TEXT.other);e.code=code;return e}
  function req(m,b){return fetch('/b0j8k'+(m==='SEEN'?'?seen=1':''),m==='POST'?{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:JSON.stringify(b||{})}:{credentials:'same-origin'}).then(function(r){return r.json().catch(function(){return {}}).then(function(j){if(!r.ok||j.error){var e=err(j.error||'other');e.status=r.status;throw e}return j})},function(){throw err('network')})}
  function human(){return w.__mmHuman?w.__mmHuman().catch(function(){return ''}):Promise.resolve('')}
  function emit(j){last=j;try{d.dispatchEvent(new CustomEvent('mm:tickets',{detail:j}))}catch(e){}paint()}
  function list(){if(preview){var j={tickets:[],unread:0,preview:true};emit(j);return Promise.resolve(j)}return req('GET').then(function(j){emit(j);return j})}
  function seen(){if(preview||!last||!last.unread)return Promise.resolve(last);return req('SEEN').then(function(j){emit(j);return j})}
  function send(o){o=o||{};var text=String(o.text||'').trim();if(text.length<2)return Promise.reject(err('empty'));
    if(preview)return Promise.resolve({ok:true,ticket:null,preview:true});
    return human().then(function(tk){return req('POST',{text:text,subject:o.subject||'',email:o.email||'',name:o.name||'',thread:o.thread||'',p:path,website:o.website||'',t:Date.now()-opened,cf_turnstile:tk||undefined})}).then(function(j){if(j&&j.ticket)mark();return list().then(function(){return j},function(){return j})})}
  G.ticket={send:send,list:list,seen:seen};
  function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e}
  function when(t){try{return new Date(t).toLocaleString()}catch(e){return ''}}
  function paintBadge(){var n=last?last.unread||0:0;all('[data-mm-ticket-badge]').forEach(function(b){if(n){b.hidden=false;b.textContent=String(n)}else b.hidden=true})}
  function paintList(){all('[data-mm-tickets]').forEach(function(box){
    var ts=(last&&last.tickets)||[];box.textContent='';
    if(!ts.length){box.setAttribute('data-mm-empty','');box.appendChild(el('p','mm-ticket-empty',TEXT.empty_list));return}
    box.removeAttribute('data-mm-empty');
    ts.forEach(function(t){
      var c=el('div','mm-ticket');c.setAttribute('data-status',t.status);c.setAttribute('data-id',t.id);if(t.unread)c.setAttribute('data-mm-unread','');
      var h=el('div','mm-ticket-head');h.appendChild(el('b','mm-ticket-subject',t.subject||''));h.appendChild(el('span','mm-ticket-status',TEXT[t.status]||t.status));c.appendChild(h);
      (t.messages||[]).forEach(function(m){var x=el('div','mm-ticket-msg');x.setAttribute('data-from',m.from);x.appendChild(el('div','mm-ticket-who',(m.from==='me'?TEXT.me:TEXT.site)+' · '+when(m.at)));var p=el('div','mm-ticket-text',m.text);p.style.whiteSpace='pre-wrap';x.appendChild(p);c.appendChild(x)});
      var f=el('form','mm-ticket-reply');var ta=el('textarea');ta.name='text';ta.rows=2;ta.placeholder=TEXT.reply;var bt=el('button',null,TEXT.send);bt.type='submit';var ms=el('div','mm-ticket-note');
      f.appendChild(ta);f.appendChild(bt);f.appendChild(ms);
      f.addEventListener('submit',function(e){e.preventDefault();bt.disabled=true;send({text:ta.value,thread:t.id}).then(function(){},function(x){ms.textContent=x.message;bt.disabled=false})});
      c.appendChild(f);box.appendChild(c)})
  })}
  function paint(){paintBadge();paintList();watchSeen()}
  var io=null;
  function watchSeen(){if(!last||!last.unread||seenSent)return;var boxes=all('[data-mm-tickets]');if(!boxes.length)return;
    if(!('IntersectionObserver' in w)){seenSent=true;seen();return}
    if(io)io.disconnect();io=new IntersectionObserver(function(es){if(es.some(function(x){return x.isIntersecting})){io.disconnect();seenSent=true;seen().then(function(){seenSent=false},function(){seenSent=false})}});boxes.forEach(function(b){io.observe(b)})}
  function bindForms(){all('form[data-mm-ticket]').forEach(function(f){if(f.__mmT)return;f.__mmT=1;
    if(!f.querySelector('[name="website"]')){var hp=d.createElement('input');hp.name='website';hp.tabIndex=-1;hp.autocomplete='off';hp.setAttribute('aria-hidden','true');hp.style.cssText='position:absolute;left:-9999px;width:1px;height:1px;opacity:0';f.appendChild(hp)}
    var v=function(n){var x=f.querySelector('[name="'+n+'"]');return x?x.value:''};
    var say=function(t){var m=f.querySelectorAll('[data-mm-ticket-msg]');for(var i=0;i<m.length;i++)m[i].textContent=t;if(!m.length&&t&&t!==TEXT.ok)alert(t)};
    f.addEventListener('submit',function(e){e.preventDefault();var b=f.querySelector('[type="submit"]');if(b)b.disabled=true;
      send({text:v('text'),subject:v('subject'),email:v('email'),name:v('name'),website:v('website')}).then(function(){f.reset();f.setAttribute('data-mm-done','');say(TEXT.ok);if(b)b.disabled=false},function(x){say(x.message);if(b)b.disabled=false})})})}
  var TK='ahgfvall';
  function had(){try{return localStorage.getItem(TK)==='1'}catch(e){return false}}
  function mark(){try{localStorage.setItem(TK,'1')}catch(e){}}
  function start(){bindForms();if(d.querySelector('[data-mm-tickets]')||(had()&&d.querySelector('[data-mm-ticket-badge]')))list().then(function(j){if(j&&j.tickets&&j.tickets.length)mark()},function(){})}
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',start);else start();
})();(function(){
  var d=document,w=window,preview=!!w._xhhcvq,G=window._crozo=window._crozo||{};
  var RE=/^[a-z][a-z0-9_]{0,23}\.c\d(?:\.i\d)?$/,KEY=/^[a-z][a-z0-9_]{0,23}$/;
  var day=new Date().toISOString().slice(0,10),cache={},popped={},pop=null;
  var mem={};
  function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v);return null}catch(e){}
    try{if(v===undefined)return sessionStorage.getItem(k);sessionStorage.setItem(k,v);return null}catch(e){}
    if(v===undefined)return mem.hasOwnProperty(k)?mem[k]:null;mem[k]=v;return null}
  function stickyMap(){try{return JSON.parse(ls('rcyhftwc')||'{}')||{}}catch(e){return {}}}
  function track(n,p){try{window._nbacp=window._nbacp||function(){(window._nbacp.q=window._nbacp.q||[]).push(arguments)};window._nbacp('event',n,p||{})}catch(e){}}
  function emit(x){try{d.dispatchEvent(new CustomEvent('mm:promo',{detail:x}))}catch(e){}}
  function beacon(path,b){var s=JSON.stringify(b);try{if(navigator.sendBeacon&&navigator.sendBeacon(path,new Blob([s],{type:'application/json'})))return}catch(e){}
    try{fetch(path,{method:'POST',headers:{'content-type':'application/json'},credentials:'same-origin',body:s,keepalive:true}).catch(function(){})}catch(e){}}
  var away=null;
  function get(slot){
    if(away&&slot===away.slot)return Promise.resolve({state:'placement',slot:slot});
    return cache[slot]||(cache[slot]=ask(slot))}
  function ask(slot){
    if(preview||!KEY.test(slot))return Promise.resolve({state:preview?'preview':'off',slot:slot});
    var k=stickyMap()[slot]||'',o=ls('toswf:'+slot)!==day;
    return fetch('/z993o/promo?s='+slot+'&k='+encodeURIComponent(k)+(o?'&o=1':''),{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(j){
      j=j||{};
      if(o&&(j.state==='show'||j.state==='holdout')){if(!j.counted)beacon('/z993o/promo/ev',{s:slot,e:'open'});ls('toswf:'+slot,day);track('exposure',{experiment:'promo_'+slot,variant:j.state==='show'?'exposed':'holdout'})}
      if(j.state==='show'&&RE.test(j.combo||'')){var m=stickyMap();m[slot]=j.combo;ls('rcyhftwc',JSON.stringify(m))}
      return j},function(){return {state:'error',slot:slot}})}
  var css=0;
  function style(){if(css)return;css=1;var s=d.createElement('style');s.textContent=':where(.mm-promo-link){display:flex;gap:.75em;align-items:center;text-decoration:none;color:inherit}:where(.mm-promo-img){width:96px;height:72px;object-fit:cover;border-radius:6px;flex:none}:where(.mm-promo-body){display:flex;flex-direction:column;gap:.2em;min-width:0}:where(.mm-promo-cta){font-weight:600}:where(.mm-promo-inline .mm-promo-link){display:inline}:where(.mm-promo-inline .mm-promo-text){margin:0 .4em}:where(.mm-promo-popup){position:fixed;inset:0;z-index:2147483000;display:flex;align-items:center;justify-content:center}:where(.mm-promo-backdrop){position:absolute;inset:0;background:rgba(0,0,0,.45)}:where(.mm-promo-box){position:relative;background:#fff;color:#111;max-width:min(420px,92vw);padding:1.25em;border-radius:12px;box-shadow:0 10px 40px rgba(0,0,0,.3)}:where(.mm-promo-close){position:absolute;top:.25em;right:.4em;border:0;background:none;font-size:1.5em;line-height:1;cursor:pointer;color:inherit}';(d.head||d.documentElement).appendChild(s)}
  function el(tag,cls,txt){var e=d.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e}
  function pvHit(u){try{if(navigator.sendBeacon&&navigator.sendBeacon(u))return}catch(e){}try{fetch(u,{method:'POST',keepalive:true,mode:'no-cors',credentials:'omit'}).catch(function(){})}catch(e){}}
  function adFrame(j){var f=el('iframe','mm-promo-ad');f.setAttribute('sandbox','allow-scripts allow-popups allow-popups-to-escape-sandbox');f.setAttribute('title','Ad');f.setAttribute('referrerpolicy','strict-origin-when-cross-origin');
    f.setAttribute('scrolling','no');f.style.cssText='border:0;width:100%;display:block;height:'+(j.placement==='inline'?'90px':'250px');
    f.srcdoc='<!doctype html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;padding:0;overflow:hidden}</style></head><body>'+String(j.ad_code||'')+'</body></html>';return f}
  function creative(j,inline){
    if(j.ad_code)return adFrame(j);
    var a=el('a','mm-promo-link');a.href=j.url;a.setAttribute('data-mm-promo-combo',j.combo);a.rel=j.source==='pvearn'?'sponsored noopener':'noopener';if(j.source==='pvearn')a.target='_blank';
    if(j.video&&!inline){var v=el('video','mm-promo-img mm-promo-video');v.src=j.video;if(j.image)v.poster=j.image;v.muted=true;v.defaultMuted=true;v.autoplay=true;v.loop=true;v.playsInline=true;v.preload='metadata';v.setAttribute('muted','');v.setAttribute('playsinline','');a.appendChild(v)}
    else if(j.image&&!inline){var i=el('img','mm-promo-img');i.src=j.image;i.alt='';i.loading='lazy';a.appendChild(i)}
    var b=el('span','mm-promo-body');b.appendChild(el('b','mm-promo-title',j.title));if(j.text)b.appendChild(el('span','mm-promo-text',j.text));if(j.cta)b.appendChild(el('span','mm-promo-cta',j.cta));a.appendChild(b);
    var sent=0;function click(){if(sent)return;sent=1;beacon('/z993o/promo/ev',{s:j.slot,c:j.combo,e:'click'});setTimeout(function(){sent=0},800)}
    a.addEventListener('click',click);a.addEventListener('auxclick',function(e){if(e.button===1)click()});
    return a}
  function seen(node,j){
    var k='zanov:'+j.slot+':'+j.combo;if(ls(k)===day&&!j.imp)return;
    var fire=function(){if(j.imp){var u=j.imp;j.imp='';pvHit(u)}if(ls(k)===day)return;ls(k,day);beacon('/z993o/promo/ev',{s:j.slot,c:j.combo,e:'view'})};
    if('IntersectionObserver' in w){var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++)if(es[i].isIntersecting&&es[i].intersectionRatio>=0.5){io.disconnect();fire();return}},{threshold:0.5});io.observe(node);return}
    var chk=function(){var r=node.getBoundingClientRect(),h=w.innerHeight||d.documentElement.clientHeight,vw=w.innerWidth||d.documentElement.clientWidth;
      if(!r.height||!r.width)return false;var vis=Math.max(0,Math.min(r.bottom,h)-Math.max(r.top,0))*Math.max(0,Math.min(r.right,vw)-Math.max(r.left,0));
      if(vis>=0.5*r.width*r.height){w.removeEventListener('scroll',chk);fire();return true}return false};
    if(!chk())w.addEventListener('scroll',chk,{passive:true})}
  function fill(box){
    if(box.__mmP)return;box.__mmP=1;if(box.getAttribute('data-mm-promo-state')==='link')return;var slot=box.getAttribute('data-mm-promo')||'';
    get(slot).then(function(j){
      var st=j.state||'error';if(st==='show'&&j.placement==='popup')st='placement';
      box.setAttribute('data-mm-promo-state',st);
      if(st==='preview'){box.textContent='promo: '+slot;return}
      if(st==='link'&&j.html){box.innerHTML=j.html;box.hidden=false;box.removeAttribute('data-mm-empty');box.setAttribute('data-mm-promo-source','pvearn');return}
      if(st!=='show'){box.hidden=true;box.setAttribute('data-mm-empty','');return}
      style();box.textContent='';box.classList.add('mm-promo','mm-promo-'+j.placement);box.hidden=false;box.removeAttribute('data-mm-empty');box.setAttribute('data-mm-promo-source',j.source||'own');
      box.appendChild(creative(j,j.placement==='inline'));seen(box,j);emit({slot:slot,state:'show',combo:j.combo,action:'show'})})}
  function lazy(box){if(box.__mmP||box.__mmL)return;if(!('IntersectionObserver' in w)){fill(box);return}box.__mmL=1;var io=new IntersectionObserver(function(es){for(var i=0;i<es.length;i++)if(es[i].isIntersecting){io.disconnect();fill(box);return}},{rootMargin:'200px 0px'});io.observe(box)}
  function scan(){Array.prototype.slice.call(d.querySelectorAll('[data-mm-promo]')).forEach(lazy)}
  function close(){if(!pop)return;var p=pop;pop=null;if(p.node.parentNode)p.node.parentNode.removeChild(p.node);d.removeEventListener('keydown',p.key,!!p.done);if(p.done)p.done();emit({slot:p.slot,state:'show',combo:p.combo,action:'close'})}
  function show(slot){
    slot=String(slot||'');
    if(popped[slot])return Promise.resolve({shown:false,state:'done',combo:''});popped[slot]=1;
    return get(slot).then(function(j){
      var st=j.state||'error';if(st==='show'&&j.placement!=='popup')st='placement';
      if(st!=='show'||pop)return {shown:false,state:pop?'busy':st,combo:''};
      var ck='pvfboc:'+slot,cv=String(ls(ck)||'').split('|'),cn=cv[0]===day?(+cv[1]||0):0,cap=Math.max(1,+j.per_day||1);
      if(cn>=cap)return {shown:false,state:'capped',combo:''};
      ls(ck,day+'|'+(cn+1));
      style();var n=el('div','mm-promo mm-promo-popup');n.setAttribute('role','dialog');n.setAttribute('aria-modal','true');n.setAttribute('data-mm-promo-slot',slot);n.setAttribute('data-mm-promo-state','show');n.setAttribute('data-mm-promo-source',j.source||'own');
      var bg=el('div','mm-promo-backdrop'),box=el('div','mm-promo-box'),x=el('button','mm-promo-close','\u00d7');x.type='button';x.setAttribute('aria-label','Close');
      bg.addEventListener('click',close);x.addEventListener('click',close);
      box.appendChild(x);box.appendChild(creative(j,false));n.appendChild(bg);n.appendChild(box);d.body.appendChild(n);
      var key=function(e){if(e.key==='Escape')close()};d.addEventListener('keydown',key);
      pop={node:n,key:key,slot:slot,combo:j.combo};seen(box,j);emit({slot:slot,state:'show',combo:j.combo,action:'show'});
      return {shown:true,state:'show',combo:j.combo}})}
  var left=0,trips=0,gone=0,wait=0,paying=0,icss=0,IK='dfhnanpw';
  function today(){return new Date().toISOString().slice(0,10)}
  function room(max){try{var s=(localStorage.getItem(IK)||'').split('|'),t=Date.now(),at=+s[2]||0,n=s[0]===today()?(+s[1]||0):0;
    if(at>t){localStorage.setItem(IK,s[0]+'|'+s[1]+'|'+t);return -1}
    return t-at<180000||n>=max?-1:n}catch(e){return -1}}
  function note(n){try{var v=today()+'|'+n+'|'+Date.now();localStorage.setItem(IK,v);return localStorage.getItem(IK)===v}catch(e){return false}}
  function vis(e){return e.getClientRects().length>0&&w.getComputedStyle(e).visibility!=='hidden'}
  function open(e){if(e.closest&&e.closest('[aria-hidden=true]'))return false;
    if(e.checkVisibility&&!e.checkVisibility({opacityProperty:true,visibilityProperty:true}))return false;
    var r=e.getBoundingClientRect();return r.right>0&&r.bottom>0&&r.left<w.innerWidth&&r.top<w.innerHeight}
  function any(sel,f){var a=d.querySelectorAll(sel);for(var i=0;i<a.length;i++)if(vis(a[i])&&(!f||f(a[i])))return true;return false}
  function covered(){var W=w.innerWidth,H=w.innerHeight,ys=[0.25,0.5,0.75];
    for(var i=0;i<3;i++)for(var e=d.elementFromPoint(W/2,H*ys[i]);e&&e!==d.body&&e!==d.documentElement;e=e.parentElement){
      var c=w.getComputedStyle(e);if(c.position!=='fixed'||+c.zIndex<0)continue;
      var r=e.getBoundingClientRect();if(r.width>=W*0.6&&r.height>=H*0.6)return true}
    return false}
  var TYPE=/^(?:text|search|email|tel|url|password|number|date|datetime-local|month|time|week)$/;
  function shifted(){var c=w.getComputedStyle(d.documentElement),on=function(v){return !!v&&v!=='none'};
    return on(c.transform)||on(c.translate)||on(c.rotate)||on(c.scale)||on(c.filter)||on(c.backdropFilter)||on(c.webkitBackdropFilter)||on(c.perspective)||/paint|layout|strict|content/.test(c.contain||'')||/transform|translate|rotate|scale|filter|perspective|contain/.test(c.willChange||'')||/size/.test(c.containerType||'')}
  function busy(){
    if(pop||paying||af()||d.fullscreenElement||d.webkitFullscreenElement||d.pointerLockElement)return true;
    if(w.adsbygoogle||w.googletag||location.hash.indexOf('google_vignette')>=0||d.querySelector('ins.adsbygoogle,script[src*="googlesyndication.com"],script[src*="googletagservices.com"],script[src*="securepubads.g.doubleclick.net"]'))return true;
    var a=d.activeElement;
    if(a&&(a.isContentEditable||a.tagName==='TEXTAREA'||a.tagName==='SELECT'||(a.tagName==='INPUT'&&TYPE.test(a.type))||(a.tagName==='IFRAME'&&!(a.closest&&a.closest('[data-mm-frame]')))))return true;
    if(any('input,textarea',function(e){return (e.tagName==='TEXTAREA'||TYPE.test(e.type))&&e.value!==e.defaultValue}))return true;
    if(any('input[type=password],input[autocomplete=one-time-code],dialog[open],[role=dialog],[role=alertdialog],[aria-modal=true]',open))return true;
    return covered()||shifted()}
  function back(){
    var t=Date.now(),k=trips;if(t<wait||busy()||room(away.max)<0)return;
    wait=t+60000;
    ask(away.slot).then(function(j){
      if(j.state==='empty'&&+j.retry_s>0)wait=Date.now()+Math.min(60,Math.max(1,+j.retry_s))*1000;
      if(j.state!=='show'||j.placement!=='interstitial'||j.source!=='pvearn'||!j.url||!j.image||Date.now()-t>3000||trips!==k)return;
      var im=new Image(),end=0,late=setTimeout(function(){end=1;im.src=''},3000);
      im.onerror=function(){end=1;clearTimeout(late)};
      im.onload=function(){if(end)return;end=1;clearTimeout(late);
      if(trips!==k||d.visibilityState!=='visible'||busy())return;
      var n=room(Math.min(away.max,+j.per_day||away.max));if(n<0||!note(n+1))return;
      inter(j,n+1)};
      im.src=j.image})}
  function istyle(){if(icss)return;icss=1;var s=d.createElement('style');s.textContent=':where(.mm-promo-interstitial .mm-promo-backdrop){background:rgba(0,0,0,.6)}:where(.mm-promo-scroll){overflow:auto;padding:0 1.25em 1.25em}:where(.mm-promo-tag){display:block;height:52px;line-height:52px;font-size:12px;opacity:.7}:where(.mm-promo-interstitial .mm-promo-link){flex-direction:column;align-items:stretch;text-align:center}:where(.mm-promo-interstitial .mm-promo-img){width:100%;height:auto;max-height:45vh;object-fit:contain}:where(.mm-promo-interstitial .mm-promo-title){font-size:1.25em}:where(.mm-promo-interstitial .mm-promo-cta){margin-top:.5em;padding:.8em 1em;border-radius:8px;background:#1f2937;color:#fff}:where(.mm-promo-interstitial) :focus-visible{outline:3px solid #2563eb;outline-offset:-3px}';(d.head||d.documentElement).appendChild(s)}
  function reach(x){var r=x.getBoundingClientRect(),e=d.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
    return r.width>=44&&r.height>=44&&r.left>=0&&r.top>=0&&r.right<=w.innerWidth+1&&r.bottom<=w.innerHeight+1&&!!e&&(e===x||x.contains(e))}
  function inter(j,n){
    style();istyle();
    var root=d.documentElement,was=d.activeElement,X=w.pageXOffset,Y=w.pageYOffset,ov=root.style.getPropertyValue('overflow'),op=root.style.getPropertyPriority('overflow'),pr=d.body.style.paddingRight,bar=w.innerWidth-root.clientWidth,t0=Date.now();
    var node=el('div','mm-promo mm-promo-interstitial'),bg=el('div','mm-promo-backdrop'),box=el('div','mm-promo-box'),x=el('button','mm-promo-close','\u00d7'),sc=el('div','mm-promo-scroll'),a=creative(j,false);
    node.setAttribute('role','dialog');node.setAttribute('aria-modal','true');node.setAttribute('aria-label','Ad: '+j.title);node.setAttribute('data-mm-promo-slot',away.slot);node.setAttribute('data-mm-promo-state','show');node.setAttribute('data-mm-promo-source','pvearn');
    var solid='visibility:visible!important;opacity:1!important;transform:none!important;filter:none!important;clip-path:none!important;animation:none!important;transition:none!important;pointer-events:auto!important;margin:0!important;box-sizing:border-box!important;';
    node.style.cssText=solid+'position:fixed!important;top:0!important;right:0!important;bottom:0!important;left:0!important;width:auto!important;height:auto!important;max-width:none!important;max-height:none!important;z-index:2147483000!important;display:flex!important;align-items:center!important;justify-content:center!important;padding:max(16px,env(safe-area-inset-top)) max(16px,env(safe-area-inset-right)) max(16px,env(safe-area-inset-bottom)) max(16px,env(safe-area-inset-left))';
    node.style.fontFamily=w.getComputedStyle(d.body).fontFamily;
    bg.style.cssText=solid+'position:absolute!important;top:0!important;right:0!important;bottom:0!important;left:0!important;display:block!important';
    box.style.cssText=solid+'position:relative!important;top:auto!important;right:auto!important;bottom:auto!important;left:auto!important;display:flex!important;flex-direction:column!important;width:min(480px,90vw)!important;min-width:0!important;max-width:none!important;height:auto!important;min-height:52px!important;max-height:100%!important;padding:0!important';
    x.type='button';x.setAttribute('aria-label','Close');
    x.style.cssText=solid+'position:absolute!important;top:2px!important;right:2px!important;left:auto!important;bottom:auto!important;width:48px!important;height:48px!important;min-width:48px!important;min-height:48px!important;max-width:none!important;max-height:none!important;padding:0!important;border:0!important;border-radius:8px!important;display:flex!important;align-items:center!important;justify-content:center!important;color:#111!important;background:#fff!important;font-size:32px!important;line-height:1!important;text-indent:0!important;z-index:2!important;cursor:pointer';
    x.addEventListener('click',close);bg.addEventListener('click',close);node.addEventListener('click',function(e){if(e.target===node)close()});
    node.addEventListener('click',function(e){if(!a.contains(e.target))return;if(Date.now()-t0<500){e.preventDefault();e.stopPropagation()}else setTimeout(close,0)},true);
    sc.appendChild(el('span','mm-promo-tag','Ad'));sc.appendChild(a);box.appendChild(x);box.appendChild(sc);node.appendChild(bg);node.appendChild(box);
    root.appendChild(node);
    if(!reach(x)){root.removeChild(node);return}
    root.style.setProperty('overflow','hidden','important');if(bar>0)d.body.style.paddingRight=((parseFloat(w.getComputedStyle(d.body).paddingRight)||0)+bar)+'px';
    var key=function(e){if(e.key==='Escape'||e.key==='Esc'){e.preventDefault();e.stopPropagation();close()}else if(e.key==='Tab'){e.preventDefault();e.stopPropagation();(d.activeElement===x?a:x).focus()}};
    d.addEventListener('keydown',key,true);
    pop={node:node,key:key,slot:away.slot,combo:j.combo,done:function(){
      if(ov)root.style.setProperty('overflow',ov,op);else root.style.removeProperty('overflow');d.body.style.paddingRight=pr;
      if(was&&was!==d.body&&was.focus&&d.contains(was))try{was.focus({preventScroll:true})}catch(e){}
      if(w.pageXOffset!==X||w.pageYOffset!==Y)try{w.scrollTo({left:X,top:Y,behavior:'instant'})}catch(e){w.scrollTo(X,Y)}
      var s=(ls(IK)||'').split('|');note(Math.max(n,s[0]===today()?(+s[1]||0):0))}};
    try{x.focus({preventScroll:true})}catch(e){x.focus()}
    var pic=a.querySelector('.mm-promo-img'),did=0,go1=function(){if(!did&&pop&&pop.node===node){did=1;seen(box,j)}};
    if(pic&&pic.tagName==='VIDEO'&&pic.poster){var cv=new Image();cv.onload=go1;cv.src=pic.poster}
    if(!pic||(pic.tagName==='IMG'?pic.complete&&pic.naturalWidth>0:pic.readyState>=2))go1();else{pic.loading='eager';pic.addEventListener(pic.tagName==='IMG'?'load':'loadeddata',go1,{once:true})}
    emit({slot:away.slot,state:'show',combo:j.combo,action:'show'})}
  function leave(){
    var e=d.querySelectorAll('[data-mm-promo-away]')[0],m=e&&/^([a-z][a-z0-9_]{0,23}) (\d{1,2})$/.exec(e.getAttribute('data-mm-promo-away')||'');
    if(!m||preview||af())return;
    away={slot:m[1],max:+m[2]};
    d.addEventListener('visibilitychange',function(){
      if(d.visibilityState==='hidden'){trips++;left=gone?0:Date.now();return}
      var t=left;left=0;if(t&&Date.now()-t>=10000)back()});
    w.addEventListener('pagehide',function(){gone=1;left=0;if(pop&&pop.done)close()});
    w.addEventListener('pageshow',function(){gone=0;left=0});
    d.addEventListener('mm:pay-qr',function(){paying=1});d.addEventListener('mm:pay-done',function(){paying=0})}
  function af(){var e=d.documentElement;return !!(e&&e.hasAttribute&&e.hasAttribute('data-mm-adfree'))}
  G.promo={show:function(slot){return af()?Promise.resolve({state:'adfree',slot:slot}):show(slot)},close:close,scan:function(){if(!af())scan()}};
  function pvLand(){if(preview)return;try{var pc=new URLSearchParams(location.search).get('pv_click')||'';if(!/^clk_[A-Za-z0-9_-]{4,80}$/.test(pc))return;
    var k='noiztos:'+pc;if(ls(k)===day)return;ls(k,day);beacon('/z993o/promo/pvearn-land',{c:pc})}catch(e){}}
  function land(){pvLand();if(preview||w._iwvoyy)return;try{var q=new URLSearchParams(location.search),c=q.get('utm_content')||'',src=q.get('utm_source')||'',cp=q.get('utm_campaign')||'';
    if(!RE.test(c)||!src||!KEY.test(cp))return;var k='kmfjqipo:'+src+':'+c;if(ls(k)===day)return;ls(k,day);
    beacon('/z993o/promo/land',{src:src,m:q.get('utm_medium')||'',cp:cp,c:c})}catch(e){}}
  function start(){if(af())return land();scan();land()}
  function go(){leave();start()}
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',go);else go();
})();
(function(w,o,keep){
var n='G'+'F';
if(!keep||!o||n in w)return;
var told=0;
try{Object.defineProperty(w,n,{configurable:true,get:function(){
if(!told){told=1;try{var q=w.__mmRep,st=String(new Error().stack||''),re=/(https?:\/\/[^\s)]+?):(\d+):(\d+)/g,a=re.exec(st),b=re.exec(st);
if(q&&a&&b)q(['e','Old global name used: '+n,b[1],+b[2],+b[3],st])}catch(e){}}
return o},set:function(v){Object.defineProperty(w,n,{configurable:true,writable:true,value:v})}})}catch(e){}
})(window,window._crozo,1);
(function(){
  var frame=document.querySelector('[data-mm-frame]');
  if(!frame)return;
  var started=false,t0=0,touched=false,f=null;
  var gm=frame.getAttribute('data-mm-game')?null:document.querySelector('meta[name="ljgcejt"]');
  var gid=(gm?gm.getAttribute('content'):frame.getAttribute('data-mm-game'))||'';
  if(1&&gid)gid=gid.charAt(0)==='.'?gid.slice(1):'g'+'_'+gid;
  var base={game:gid,title:(frame.getAttribute('data-mm-title')||'').slice(0,80),path:location.pathname};
  function track(name,props){
    var p={},k;for(k in base)p[k]=base[k];if(props)for(k in props)p[k]=props[k];
    try{if(window._nbacp)window._nbacp('event',name,p)}catch(e){}
  }
  function each(sel,fn){Array.prototype.forEach.call(frame.querySelectorAll(sel),fn)}
  each('[data-mm-loading]',function(el){el.hidden=true});
  function emit(name,detail){try{frame.dispatchEvent(new CustomEvent(name,{detail:detail||{}}))}catch(e){}}
  var slowTimer=0;
  function watchSlow(){
    clearTimeout(slowTimer);
    var sec=Number(frame.getAttribute('data-mm-timeout'))||15;sec=Math.min(60,Math.max(3,sec));
    slowTimer=setTimeout(function(){if(f&&!f.__mmLoaded){frame.setAttribute('data-mm-slow','');emit('mm:frame-timeout',{ms:Date.now()-t0})}},sec*1000);
  }
  var ALLOW_OK=' fullscreen autoplay gamepad accelerometer gyroscope magnetometer encrypted-media picture-in-picture clipboard-write web-share screen-wake-lock storage-access attribution-reporting xr-spatial-tracking keyboard-map midi ';
  function allowList(){
    var out=['fullscreen','autoplay','gamepad','accelerometer','gyroscope'];
    String(frame.getAttribute('data-mm-allow')||'').split(/[;,]/).forEach(function(t){
      t=t.trim().toLowerCase().split(' ')[0];
      if(t&&ALLOW_OK.indexOf(' '+t+' ')>=0&&out.indexOf(t)<0)out.push(t);
    });
    return out.join('; ');
  }
  var reduce=false;
  try{reduce=!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)}catch(e){}
  var LOADER_FADE=150,GAME_FADE=reduce?150:250,loaded=false;
  function afterFade(el,ms,fn){
    var done=false;
    function go(e){
      if(done||(e&&(e.target!==el||(e.propertyName&&e.propertyName!=='opacity'))))return;
      done=true;el.removeEventListener('transitionend',go);fn();
    }
    el.addEventListener('transitionend',go);
    setTimeout(function(){go()},ms+100);
  }
  function ready(f){
    if(loaded)return;loaded=true;
    f.style.opacity='1';
    track('play_loaded',{ms:Date.now()-t0});
    afterFade(f,GAME_FADE,function(){
      frame.setAttribute('data-mm-state','playing');
      each('[data-mm-loading]',function(el){el.hidden=true});
    });
  }
  function interact(){
    if(touched||!f)return;
    setTimeout(function(){
      if(touched||!f||document.activeElement!==f)return;
      touched=true;track('play_interact',{ms:Date.now()-t0});
    },0);
  }
  window.addEventListener('blur',interact);
  function start(auto){
    if(started)return;started=true;t0=Date.now();
    var src=frame.getAttribute('data-mm-src');
    if(!src)return;
    frame.setAttribute('data-mm-state','loading');
    document.documentElement.setAttribute('data-mm-playing','');
    each('[data-mm-loading]',function(el){el.style.opacity='0';el.style.transition='opacity '+LOADER_FADE+'ms';el.hidden=false});
    each('[data-mm-loading]',function(el){void el.offsetWidth;el.style.opacity='1'});
    function hideCover(){each('[data-mm-cover]',function(el){el.hidden=true})}
    var l=frame.querySelectorAll('[data-mm-loading]')[0];
    if(l)afterFade(l,LOADER_FADE,hideCover);else hideCover();
    f=document.createElement('iframe');
    f.src=src;f.title=frame.getAttribute('data-mm-title')||document.title;
    f.setAttribute('allow',allowList());
    f.setAttribute('allowfullscreen','');
    f.setAttribute('loading','eager');
    f.style.cssText='position:absolute;inset:0;width:100%;height:100%;border:0;display:block;opacity:0;transition:opacity '+GAME_FADE+'ms';
    if(getComputedStyle(frame).position==='static')frame.style.position='relative';
    f.addEventListener('load',function(){f.__mmLoaded=true;clearTimeout(slowTimer);frame.removeAttribute('data-mm-slow');ready(f);emit('mm:frame-loaded',{ms:Date.now()-t0})});
    f.addEventListener('error',function(){emit('mm:frame-error',{ms:Date.now()-t0})});
    watchSlow();
    setTimeout(function(){ready(f)},20000);
    frame.appendChild(f);
    track('play_start',auto===true?{auto:true}:null);
    setTimeout(function(){track('play_60s')},60000);
  }
  function retry(){
    if(!started||!f){start();return}
    f.__mmLoaded=false;t0=Date.now();frame.removeAttribute('data-mm-slow');
    var src=frame.getAttribute('data-mm-src');if(src)f.src=src;
    watchSlow();
  }
  frame.hshqii=frame['gf'+'Retry']=retry;
  function fsElement(){
    return document.fullscreenElement||document.webkitFullscreenElement||null;
  }
  function inFs(){
    var el=fsElement();
    return !!(el&&(el===frame||(frame.contains&&frame.contains(el))));
  }
  function markFs(on){
    if(on){frame.setAttribute('data-mm-fs','1');document.documentElement.setAttribute('data-mm-fs','1')}
    else{frame.removeAttribute('data-mm-fs');document.documentElement.removeAttribute('data-mm-fs')}
    each('[data-mm-exit-fullscreen]',function(el){el.hidden=!on});
  }
  function exitFs(){
    var fn=document.exitFullscreen||document.webkitExitFullscreen||document.webkitCancelFullScreen;
    if(fn){try{var p=fn.call(document);if(p&&p.catch)p.catch(function(){})}catch(e){}}
    if(screen.orientation&&screen.orientation.unlock){try{var u=screen.orientation.unlock();if(u&&u.catch)u.catch(function(){})}catch(e){}}
  }
  function enterFs(){
    var fn=frame.requestFullscreen||frame.webkitRequestFullscreen;
    if(fn){try{var p=fn.call(frame);if(p&&p.catch)p.catch(function(){})}catch(e){}}
    if(screen.orientation&&screen.orientation.lock){try{screen.orientation.lock('landscape').catch(function(){})}catch(e){}}
    track('fullscreen');
  }
  function fullscreen(){
    start();
    if(inFs()){exitFs();return}
    enterFs();
  }
  function syncFs(){markFs(inFs())}
  document.addEventListener('fullscreenchange',syncFs);
  document.addEventListener('webkitfullscreenchange',syncFs);
  document.addEventListener('keydown',function(e){
    if(!e||(e.key!=='Escape'&&e.key!=='Esc')||!inFs())return;
    exitFs();
  });
  each('[data-mm-exit-fullscreen]',function(el){el.hidden=true});
  document.addEventListener('click',function(e){
    var t=e.target;
    if(!t||!t.closest)return;
    if(t.closest('[data-mm-exit-fullscreen]')){e.preventDefault();exitFs();return}
    if(t.closest('[data-mm-fullscreen]')){e.preventDefault();fullscreen();return}
    if(t.closest('[data-mm-retry]')){e.preventDefault();retry();return}
    if(t.closest('[data-mm-play]')){e.preventDefault();start()}
  });
  if(frame.hasAttribute('data-mm-autoload'))start(true);
})();