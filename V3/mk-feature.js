/* MK Projects Hub · featured artwork component · no module loader or network requests.
   <mk-feature></mk-feature> then set .items = [{title, url, image, color}, ...] (three records).
   Use the real catalog for URLs. A tap on the front cover opens its link.
   A rear cover or arrow selects a work. Native links remain available without motion. */
(function () {
  'use strict';
  if (!window.customElements || customElements.get('mk-feature')) return;
  const tau = 2 * Math.PI / 3;
  const clamp = (x,min,max) => Math.max(min,Math.min(max,x));
  const circle = x => (x % 3 + 3) % 3;
  const ease = p => p < .5 ? 4*p*p*p : 1 - Math.pow(-2*p+2,3)/2;
  const arrow = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>';
  class MKFeature extends HTMLElement {
    constructor() {
      super();
      const root=this.attachShadow({mode:'open'});
      root.innerHTML=`
        <style>
          :host{display:block;position:relative;isolation:isolate;direction:ltr;color:#f6f4ef;--edge:#ffffff29;--accent:#e6c588;font-family:'Plus Jakarta Sans',Inter,Arial,sans-serif}
          *{box-sizing:border-box}
          .space{position:relative;aspect-ratio:2.01;touch-action:pan-y pinch-zoom;user-select:none;-webkit-user-select:none}
          .light{position:absolute;inset:0 -2%;pointer-events:none;mask-image:radial-gradient(ellipse closest-side,black,transparent);opacity:.22}
          .work{display:block;position:absolute;top:50%;left:50%;width:60.5%;aspect-ratio:1.6;border-radius:clamp(10px,1.35vw,21px);background:#111317;color:white;text-decoration:none;outline-offset:5px;cursor:pointer;backface-visibility:hidden;box-shadow:0 1px 0 #ffffff5e,0 3px 0 #27282a,0 4px 0 #080809,0 14px 28px -10px #0009,0 28px 54px -20px #000b}
          img,.glint{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;border-radius:inherit;pointer-events:none}
          .glint{box-shadow:inset 0 0 0 1px #ffffff32,inset 1px 1px 1px #ffffff47}
          .work:focus-visible,button:focus-visible,a:focus-visible{outline:2px solid var(--accent);outline-offset:4px}
          .caption{display:flex;position:relative;align-items:center;justify-content:center;gap:clamp(5px,1vw,20px);padding-top:4px}
          button{flex:0 0 auto;width:44px;height:44px;background:transparent;border:1px solid var(--edge);color:inherit;display:grid;place-items:center;border-radius:50%;cursor:pointer;transition:background .18s,color .18s}
          button:first-child svg{transform:rotate(180deg)}
          .name{display:flex;align-items:center;justify-content:center;font-size:clamp(13px,1.15vw,19px);line-height:1.32;letter-spacing:-.025em;font-weight:600;text-decoration:none;color:inherit;min-height:44px;width:min(20em,67%);text-align:center;gap:9px}
          .name svg{color:var(--accent);transform:rotate(-45deg);width:17px;flex-shrink:0}
          @media(hover:hover){button:hover{background:#f8f4ea;color:#101116}.name:hover{color:var(--accent)}}
          @media(max-width:600px){.work{width:66%}.space{aspect-ratio:1.85}.caption{gap:5px}.name{width:65%;font-size:13px}}
          @media(prefers-reduced-motion:reduce){button{transition:none}}
        </style>
        <section aria-label="مشاريع مختارة" aria-roledescription="معرض">
          <div class="space"></div>
          <div class="caption"><button type="button" aria-label="إظهار المشروع على اليسار">${arrow}</button>
            <a class="name" lang="en" dir="ltr"><span aria-live="polite" aria-atomic="true"></span>${arrow}</a>
            <button type="button" aria-label="إظهار المشروع على اليمين">${arrow}</button></div>
        </section>`;
      this.space=root.querySelector('.space');
      this.label=root.querySelector('.name');
      this.labelText=this.label.querySelector('span');
      this.reduce=matchMedia('(prefers-reduced-motion: reduce)');
      this.shift=0; this.index=0; this.w=0; this.x=this.y=this.tx=this.ty=0;
      this.size=new ResizeObserver(()=>this.resize());
      this.tick=this.tick.bind(this);
      this.motionChange=()=>{
        if(!this.reduce.matches || !this.cards)return;
        this.enter=null;this.x=this.y=this.tx=this.ty=0;
        const a=this.anim;
        if(a)this.shift=circle(a.from+a.d);
        this.anim=null;this.pending=0;
        this.sync(this.shift);this.draw(this.shift,1);
      };
      root.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>this.select(i?1:-1));
      this.space.onpointermove=e=>{
        if(this.reduce.matches || e.pointerType!=='mouse' || this.anim) return;
        const box=this.space.getBoundingClientRect();
        this.tx=clamp((e.clientX-box.left)/box.width*2-1,-1,1);
        this.ty=clamp((e.clientY-box.top)/box.height*2-1,-1,1);
        this.start();
      };
      this.space.onpointerleave=()=>{this.tx=this.ty=0;this.start()};
      this.space.onpointerdown=e=>{this.noClick=false;this.down=e.pointerType==='mouse'?null:[e.clientX,e.clientY]};
      this.space.onpointercancel=()=>{this.down=null};
      this.space.onpointerup=e=>{
        if(!this.down)return;
        const dx=e.clientX-this.down[0],dy=e.clientY-this.down[1];this.down=null;
        if(Math.abs(dx)>36 && Math.abs(dx)>1.4*Math.abs(dy)){this.noClick=true;this.select(dx<0?1:-1)}
      };
    }
    connectedCallback(){this.reduce.addEventListener?.("change",this.motionChange);this.size.observe(this);this.resize();if(this.cards)this.start()}
    disconnectedCallback(){this.reduce.removeEventListener?.("change",this.motionChange);this.size.disconnect();cancelAnimationFrame(this.raf);this.raf=0}
    set items(data){
      if(!Array.isArray(data)||data.length!==3||data.some(x=>!x.title||!x.image||!/^https?:\/\//i.test(x.url)))throw Error('Provide exactly three featured records with title, image and HTTP(S) url.');
      this.data=data;this.space.replaceChildren();this.index=0;this.shift=0;this.anim=null;this.pending=0;
      this.cards=data.map((item,i)=>{
        const glow=document.createElement('div');glow.className='light';glow.style.background=item.color||'#bbb';
        const el=document.createElement('a');el.className='work';el.draggable=false;
        const im=document.createElement('img');im.alt='';im.draggable=false;im.fetchPriority=i===0?'high':'auto';im.src=item.image;
        const gloss=document.createElement('span');gloss.className='glint';
        el.append(im,gloss);this.space.append(glow,el);
        el.onclick=e=>{
          if(this.noClick&&e.detail){e.preventDefault();this.noClick=false;return}
          if(this.anim || i!==this.index){e.preventDefault();if(!this.anim)this.select(circle(i-this.index)===1?1:-1)}
        };
        el.onkeydown=e=>{if(el.getAttribute('role')==='button'&&(e.key===' '||e.key==='Enter')){e.preventDefault();el.click()}};
        return {el,gloss,glow};
      });
      this.sync(0);
      this.enter=this.reduce.matches?null:performance.now();
      this.resize();this.start();
    }
    sync(index){
      this.index=index;const current=this.data[index];
      this.labelText.textContent=current.title;this.label.href=current.url;
      this.cards.forEach(({el},i)=>{
        const active=i===index, name=this.data[i].title;
        el.tabIndex=0;el.setAttribute('aria-label',(active?'فتح مشروع ':'عرض غلاف ')+name);
        if(active){el.removeAttribute('role');el.href=this.data[i].url}
        else{el.removeAttribute('href');el.setAttribute('role','button')}
      });
    }
    resize(){this.w=this.space.clientWidth;this.space.style.setProperty('--perspective',this.w*1.52+'px');if(this.cards)this.draw(this.shift,this.enter==null?1:0)}
    select(d){
      if(!this.cards)return;
      if(this.anim){this.pending=d;return}
      this.enter=null;this.x=this.y=this.tx=this.ty=0;
      if(this.reduce.matches){this.shift=circle(this.shift+d);this.sync(this.shift);this.draw(this.shift,1);return}
      this.anim={from:this.shift,d,time:performance.now()};this.start();
    }
    start(){if(!this.raf && this.isConnected && this.cards)this.raf=requestAnimationFrame(this.tick)}
    tick(t){
      this.raf=0;
      const a=this.anim;
      if(a){
        const p=clamp((t-a.time)/720,0,1);
        this.shift=a.from+a.d*ease(p);
        const nearest=circle(Math.round(this.shift));
        if(this.index!==nearest)this.sync(nearest);
        if(p>=1){this.shift=nearest;this.anim=null;if(this.pending){const d=this.pending;this.pending=0;this.select(d)}}
      }
      let enter=1;
      if(this.enter!=null){
        const p=clamp((t-this.enter)/960,0,1);
        enter=1-Math.pow(1-p,4);if(p>=1)this.enter=null;
      }
      this.x+=(this.tx-this.x)*.13;this.y+=(this.ty-this.y)*.13;
      this.draw(this.shift,enter);
      if(this.anim || this.enter!=null || Math.abs(this.tx-this.x)+Math.abs(this.ty-this.y)>.001)this.start();
    }
    draw(turn,fan){
      const w=this.w;
      if(!w)return;
      const small=w<430;
      this.cards.forEach(({el,gloss,glow},i)=>{
        const theta=(i-turn)*tau, s=Math.sin(theta),c=Math.cos(theta), depth=(1-c)/1.5;
        const lead=Math.max(0,c), spread=(small ? .312 : .358)-.115*(c+.5);
        const x=w*(s*spread*(.08+.92*fan)+this.x*(.012+.012*c));
        const y=w*(.006*depth+.042*(1-fan)+this.y*(.007+.005*c));
        const z=w*(-.38*depth-.09*(1-fan));
        const yaw=-s*31*fan+this.x*4.3, tilt=2*depth-this.y*3.8+(1-fan)*9;
        el.style.transform='translate(-50%,-50%) perspective(var(--perspective,1200px)) translate3d('+x+'px,'+y+'px,'+z+'px) rotateY('+yaw+'deg) rotateX('+tilt+'deg) rotateZ('+(s*4.1*fan)+'deg)';
        el.style.zIndex=String(Math.round(1000+990*c));
        const shade=clamp(.29*depth,0,.65),shine=clamp(.085+.045*s+.05*this.x,.02,.2);
        gloss.style.background='linear-gradient(118deg,rgba(255,255,255,'+shine+'),transparent '+(22+this.x*14+12*s)+'%),rgba(3,4,6,'+shade+')';
        glow.style.opacity=String(lead*.23);
      });
      this.label.style.opacity=String(1-.94*Math.pow(Math.sin(Math.PI*turn),4));
      this.label.style.transform='translateY('+(-5*Math.sin(2*Math.PI*turn))+'px)';
    }
  }
  customElements.define('mk-feature',MKFeature);
})();
