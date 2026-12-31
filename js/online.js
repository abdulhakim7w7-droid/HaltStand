/* ===== Online rooms for the web version =====
   Browsers talk to each other directly (WebRTC, library: PeerJS). One player's browser is the "hub":
   everyone sends their data to it and it passes the data on. If the hub leaves, another player takes over.
   PeerJS's free public server is only used to find each other. To use your own PeerServer, set
   window.HS_PEER = {host:'my-server.example', port:443, path:'/', secure:true} before this file loads. */
const WebRooms=(()=>{
  const KEYS=['n','t','sk','lv','em','g','st','tk','tw','x'],MAX=8,SILENT=15000,GRACE=8000,wait=ms=>new Promise(r=>setTimeout(r,ms));
  const rid=()=>Array.from(crypto.getRandomValues(new Uint8Array(8)),b=>b.toString(16).padStart(2,'0')).join('');
  const clean=o=>{const r={};if(o&&typeof o==='object')for(const k of KEYS)if(Object.hasOwn(o,k))r[k]=o[k];return r};
  const small=o=>{const s=JSON.stringify(o);return s.length<=4096&&new TextEncoder().encode(s).length<=4096};
  const merge=(p,d)=>{const n={...p};for(const k in d)if(d[k]===null)delete n[k];else n[k]=d[k];return n};
  const fail=(type)=>Object.assign(new Error(type),{type});

  async function join(name,{create=false}={}){
    const hubId='haltstand-'+name,me=rid(),all=new Map([[me,{p:{}}]]),links=new Map(),subs=[];
    let peer=null,up=null,hub=false,dead=false,base=0,dirty={},flushT=0,noteT=0,busy=false,beat=Date.now();
    const list=()=>[...all].map(([id,e])=>({peer:id,isMe:id===me,sameTab:id===me,kind:'viewer',presence:e.p}));
    const note=()=>{if(!noteT)noteT=setTimeout(()=>{noteT=0;if(!dead)subs.forEach(s=>s[0]({peers:list()}))},0)};
    const put=(c,m)=>{try{if(c?.open)c.send(m)}catch(e){}};
    const cast=(m,not)=>{for(const [id,l] of links)if(id!==not)put(l.c,m)};
    const drop=id=>{if(id===me||!all.has(id))return;all.delete(id);if(hub)cast({t:'bye',id});note()};

    /* Open a connection to the signalling server; with an id this claims the hub role */
    const open=id=>new Promise((ok,no)=>{const p=id?new Peer(id,{...window.HS_PEER}):new Peer({...window.HS_PEER}),x=setTimeout(()=>{p.destroy();no(fail('network'))},12000);
      p.on('open',()=>{clearTimeout(x);ok(p)});p.on('error',e=>{if(!p.open&&!p.wasOpen){clearTimeout(x);p.destroy();no(e)}});p.once('open',()=>p.wasOpen=true)});
    const clear=()=>{const p=peer,u=up;peer=up=null;hub=false;links.clear();if(u)u.gone=true;if(p)p.destroy()};

    async function claim(){const p=await open(hubId);if(dead){p.destroy();throw fail('left')}clear();peer=p;hub=true;const now=Date.now();
      for(const [id,e] of all)if(id!==me)e.gone=now;
      p.on('connection',accept);
      p.on('disconnected',()=>{const again=()=>{if(peer!==p||dead||p.destroyed||!p.disconnected)return;try{p.reconnect()}catch(e){}setTimeout(again,3000)};setTimeout(again,500)});
      p.on('error',e=>{if(peer===p&&e.type==='unavailable-id'){clear();relink()}});note()}
    function accept(c){let id=null;const l={c,seen:Date.now()};
      c.on('data',m=>{l.seen=Date.now();if(!m||typeof m!=='object'||peer===null||!hub)return;
        if(!id){if(m.t!=='hi'||typeof m.id!=='string'||!/^[0-9a-f]{16}$/.test(m.id)||m.id===me)return;const p=clean(m.p);if(!small(p))return;
          if(!links.has(m.id)&&links.size>=MAX-1){put(c,{t:'full'});return void setTimeout(()=>c.close(),500)}
          id=m.id;const old=links.get(id);links.set(id,l);if(old)old.c.close();
          put(c,{t:'ok',ids:[...all.keys()],base:Math.max(0,...[...all].filter(([k])=>k!==id).map(([,e])=>+e.p.t||0))});
          for(const [k,e] of all)if(k!==id)put(c,{t:'p',id:k,p:e.p});
          all.set(id,{p});cast({t:'p',id,p},id);return note()}
        if(links.get(id)!==l)return;
        if(m.t==='d'){const d=clean(m.d),p=merge(all.get(id)?.p||{},d);if(!small(p))return;all.set(id,{p});cast({t:'d',id,d},id);note()}
        if(m.t==='bye'){links.delete(id);drop(id);c.close()}});
      const off=()=>{if(id&&links.get(id)===l){links.delete(id);const e=all.get(id);if(e)e.gone=Date.now()}};
      l.off=off;c.on('close',off);c.on('error',off)}

    /* Connect to the hub as a normal player */
    async function dial(){const p=await open();let c;
      try{await new Promise((ok,no)=>{const x=setTimeout(()=>no(fail('timeout')),14000),end=f=>v=>{clearTimeout(x);f(v)};ok=end(ok);no=end(no);
        p.on('error',no);c=p.connect(hubId,{reliable:true,serialization:'json'});const l={c,seen:Date.now()};let on=false;
        const lost=()=>{if(!on)return no(fail('closed'));if(up===l&&!l.gone){l.gone=true;relink()}};l.lost=lost;
        c.on('open',()=>put(c,{t:'hi',id:me,p:all.get(me).p}));c.on('close',lost);c.on('error',lost);
        c.on('data',m=>{l.seen=Date.now();if(!m||typeof m!=='object')return;
          if(m.t==='full')return no(fail('full'));
          if(m.t==='ok'&&!on&&Array.isArray(m.ids)){if(dead)return no(fail('left'));on=true;clear();peer=p;up=l;base=+m.base||0;for(const id of [...all.keys()])if(id!==me&&!m.ids.includes(id))all.delete(id);put(c,{t:'d',d:all.get(me).p});note();return ok()}
          if(!on||up!==l||m.id===me)return;
          if(m.t==='p'&&typeof m.id==='string'){all.set(m.id,{p:clean(m.p)});note()}
          if(m.t==='d'&&all.has(m.id)){all.set(m.id,{p:merge(all.get(m.id).p,clean(m.d))});note()}
          if(m.t==='bye'){all.delete(m.id);note()}
          if(m.t==='end'){all.delete(m.id);note();lost()}})})}
      catch(e){p.destroy();throw e}}

    /* Connection lost: the first one back becomes the new hub, the others connect to it */
    async function relink(){if(busy||dead)return;busy=true;const end=Date.now()+60000;
      await wait(100+350*[...all.keys()].sort().indexOf(me));
      while(!dead&&Date.now()<end){try{await claim();break}catch(e){}if(dead)break;try{await dial();break}catch(e){}await wait(400+Math.random()*600)}
      busy=false;if(!dead&&!hub&&(!up||up.gone)){stop();subs.forEach(s=>s[1]?.())}}

    const timer=setInterval(()=>{const now=Date.now(),slept=now-beat>7000;beat=now;
      if(slept){if(up)up.seen=Math.max(up.seen,now-SILENT+5000);for(const l of links.values())l.seen=Math.max(l.seen,now-SILENT+5000)}
      if(hub){cast({t:'pi'});for(const l of [...links.values()])if(now-l.seen>SILENT){l.off();l.c.close()}for(const [id,e] of [...all])if(e.gone&&now-e.gone>GRACE)drop(id)}
      else if(up&&!up.gone){put(up.c,{t:'pi'});if(now-up.seen>SILENT){const c=up.c;up.lost();c.close()}}},2500);
    const bye=()=>{if(hub)cast({t:'end',id:me});else put(up?.c,{t:'bye'})};
    const stop=()=>{dead=true;clearInterval(timer);removeEventListener('pagehide',hide);setTimeout(clear,250)};
    const hide=()=>{bye();clear()};addEventListener('pagehide',hide);
    const flush=()=>{flushT=0;const d=dirty;dirty={};if(hub)cast({t:'d',id:me,d});else if(up&&!up.gone)put(up.c,{t:'d',d})};

    try{if(create)await claim();
      else for(const end=Date.now()+30000;;){try{await dial();break}catch(e){if(e.type==='full'||Date.now()>end)throw e;await wait(1200)}}}
    catch(e){stop();throw e}
    return{name,peers:list,
      presence:async d=>{d=clean(d);if(Number.isFinite(d.t))d.t=Math.max(d.t,base+1);const p=merge(all.get(me).p,d);if(!small(p))throw fail('too_big');all.get(me).p=JSON.parse(JSON.stringify(p));Object.assign(dirty,d);if(!flushT)flushT=setTimeout(flush,40);note()},
      onPeers:(h,lost)=>{const s=[h,lost];subs.push(s);note();return()=>subs.splice(subs.indexOf(s),1)},
      leave:async()=>{if(dead)return;bye();stop()}}}
  return{join}})();
