
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s));}
function val(id){var e=document.getElementById(id);return e?e.value:'';}
function tab(t,keep){
 $$('.tabs button').forEach(function(b){var on=b.getAttribute('data-t')==t;b.classList.toggle('on',on);b.setAttribute('aria-selected',on?'true':'false');});
 $$('.pane').forEach(function(p){p.classList.toggle('on',p.id=='p-'+t);});
 document.body.setAttribute('data-tab',t);
 if(!keep&&history.replaceState)history.replaceState(null,'','#'+t);
}
function filt(){
 var q=(val('q')||'').toLowerCase().trim(),v=val('fv'),s=val('fs'),c=val('fc'),act=!!(q||v||s||c);
 ['ov','kr','gm'].forEach(function(t){
  var n=0;
  $$('#p-'+t+' .grp').forEach(function(g){
   var k=0,rows=$$('.row',g);
   rows.forEach(function(r){
    var ok=(!q||r.textContent.toLowerCase().indexOf(q)>=0||(r.getAttribute('data-q')||'').toLowerCase().indexOf(q)>=0)
     &&(t=='gm'||((!v||r.getAttribute('data-v')==v)&&(!s||r.getAttribute('data-s')==s)))&&(!c||g.getAttribute('data-c')==c);
    r.style.display=ok?'':'none';if(ok)k++;});
   var show=rows.length?k>0:(!act||(c&&g.getAttribute('data-c')==c&&!q));
   g.style.display=show?'':'none';
   var cc=g.querySelector('.grp-hd .c');if(cc)cc.textContent=k+'건';n+=k;});
  var b=document.querySelector('.tabs button[data-t='+t+'] .n');if(b)b.textContent=n;
 });
 $$('.after-list').forEach(function(e){e.style.display=act?'none':'';});
}
function go(t,c){
 tab(t,true);if(history.replaceState)history.replaceState(null,'','#'+t+(c?'-'+c:''));
 var g=c?document.getElementById(t+'-'+c):document.getElementById('explore');
 if(g){g.scrollIntoView({behavior:'smooth',block:'start'});if(c){g.classList.add('flash');setTimeout(function(){g.classList.remove('flash');},1600);}}
 return false;
}
function init(){
 var h=(location.hash||'').slice(1),m=h.match(/^(ov|kr|gm)(?:-(c\d))?$/);
 tab(m?m[1]:'ov',true);filt();
 if(m&&m[2]){var g=document.getElementById(m[1]+'-'+m[2]);if(g)setTimeout(function(){g.scrollIntoView();},30);}
 else if(m){var e=document.getElementById('explore');if(e)setTimeout(function(){e.scrollIntoView();},30);}
}
// (04판: 목록 파일마다 갈래 1개 — 해시 변경 시 탭 전환 없음)
function filt2(){
 var q=(val('q2')||'').toLowerCase(),k=val('k2'),n=0;
 $$('#src tbody tr').forEach(function(tr){var ok=(!q||tr.textContent.toLowerCase().indexOf(q)>=0)&&(!k||tr.getAttribute('data-k')==k);tr.style.display=ok?'':'none';if(ok)n++;});
 var c=document.getElementById('cnt2');if(c)c.textContent=n+'건';
}
function yt(b){
 var m=b.parentNode,id=m.getAttribute('data-yt');
 m.innerHTML='<iframe src="https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0" title="공식 영상" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
}

function initL(t){
 document.body.setAttribute('data-tab',t);filt();
 var h=(location.hash||'').slice(1),g=h?document.getElementById(h):null;
 if(g){setTimeout(function(){g.scrollIntoView();g.classList.add('flash');setTimeout(function(){g.classList.remove('flash');},1600);},30);}
}
window.addEventListener('hashchange',function(){var h=(location.hash||'').slice(1),g=h?document.getElementById(h):null;if(g&&g.classList.contains('grp')){g.classList.add('flash');setTimeout(function(){g.classList.remove('flash');},1600);}});

// (07판: 사례 상세 화면을 열면 동봉 영상을 따로 누르지 않아도 자동 재생 — 무음·playsinline, 화면 밖·다른 탭이면 일시정지)
(function(){
 var started=(typeof WeakSet=='function')?new WeakSet():null;
 function mark(v){if(started)started.add(v);else v.setAttribute('data-ap','1');}
 function wasStarted(v){return started?started.has(v):v.getAttribute('data-ap')=='1';}
 function tryPlay(v){
  if(document.hidden)return;
  if(!wasStarted(v)){v.muted=true;v.defaultMuted=true;mark(v);}
  v.playsInline=true;
  if(v.getAttribute('preload')=='none'){v.setAttribute('preload','auto');try{v.load();}catch(e){}}
  if(v.ended)return;
  var p=v.play();if(p&&p.catch)p.catch(function(){});
 }
 function inView(v){
  var r=v.getBoundingClientRect(),h=window.innerHeight||document.documentElement.clientHeight,w=window.innerWidth||document.documentElement.clientWidth;
  if(!r.width||!r.height)return false;
  var ih=Math.min(r.bottom,h)-Math.max(r.top,0),iw=Math.min(r.right,w)-Math.max(r.left,0);
  return ih>0&&iw>0&&(ih*iw)>=0.25*(r.width*r.height);
 }
 function setup(){
  var vids=$$('video');if(!vids.length)return;
  vids.forEach(function(v){v.muted=true;v.defaultMuted=true;v.playsInline=true;v.setAttribute('playsinline','');});
  if(window.IntersectionObserver){
   var io=new IntersectionObserver(function(es){
    es.forEach(function(e){
     var v=e.target;
     if(e.isIntersecting&&e.intersectionRatio>=0.25)tryPlay(v);
     else if(!v.paused)v.pause();
    });
   },{threshold:[0,0.25,0.5,1]});
   vids.forEach(function(v){io.observe(v);});
  }else{
   var chk=function(){vids.forEach(function(v){if(inView(v))tryPlay(v);else if(!v.paused)v.pause();});};
   chk();window.addEventListener('scroll',chk,false);window.addEventListener('resize',chk,false);
  }
  document.addEventListener('visibilitychange',function(){
   if(document.hidden)vids.forEach(function(v){if(!v.paused)v.pause();});
   else vids.forEach(function(v){if(inView(v))tryPlay(v);});
  });
  window.addEventListener('pagehide',function(){vids.forEach(function(v){if(!v.paused)v.pause();});});
  window.addEventListener('pageshow',function(e){if(e.persisted)vids.forEach(function(v){if(inView(v))tryPlay(v);});});
 }
 if(document.readyState=='loading')document.addEventListener('DOMContentLoaded',setup);else setup();
})();
