/* Original software under MIT. Illustrated story, graphics and prose reserved.
   This optional fictional epilogue runs entirely in the current document. */
'use strict'

function boardLastTram({$,all,tr,action,reduce,voice,film,citation,stops}) {
  const tram = $('#tram'), space = $('#cabins'), motion = $('#rail-motion')
  const heading = $('#task-line'), next = $('#rail-continue'), tip = $('#rail-tip')
  const veil = $('#mist'), extra = $('#answering'), pane = $('#rail-window')
  const n = i => String(i + 4).padStart(2,'0')
  const say = (key,s) => { $(key,tram).textContent = s }
  const two = pair => tr(...pair)
  const icon = id => '<svg aria-hidden="true" class="ic"><use href="#i-' + id + '"></use></svg>'
  // 1 means a morning at the market or an evening at the summit.
  // The other six travellers (01–03, 10–12) keep their tickets and all six hits.
  const evening = [1,1,0,1,0,0]
  const morning = [1,1,1,0,0,0]
  const pockets = [
    ['相机','camera'], ['一本书','book'], ['两个橘子','two mandarins'],
    ['速写本','sketchbook'], ['花束','flowers'], ['耳机','headphones']
  ]
  const archive = [
    {
      file:'car39-inside', when:'2010.09.27', by:'221.20',
      alt:['函馆市电 39 号的木质车厢，红色长椅旁洒着明亮的日光。','Sunlight on the floor between two red benches in the wooden interior of Hakodate tram No. 39.'],
      link:'https://commons.wikimedia.org/wiki/File:Hakodate30_39inside01.JPG',
      licence:['作者释入公有领域','Released into the public domain']
    },
    {
      file:'car39-street', when:'2019.06.15', by:'Kuroc622',
      alt:['奶油色窗框与红色车身，函馆市电 39 号驶在街道上。','Hakodate tram No. 39 in the street, its cream window frames above a red body.'],
      link:'https://commons.wikimedia.org/wiki/File:Hakodate_city_car_39_in_Komaba-syako_mae.jpg',
      licence:['CC0 1.0','CC0 1.0'], terms:'https://creativecommons.org/publicdomain/zero/1.0/'
    }
  ]
  let act = 'board', round = 'find', held = -1, photo = 0, riding = !reduce.matches
  let set = [], swapJob = [], grip = null, returnTo = null
  const pictures = []
  function warm() {
    if(pictures.length) return
    // Always load this entire set together, independently of any choice.
    for(const file of ['art/redcar','art/riders','art/from-tram',...archive.map(p=>'photos/'+p.file)]){
      const img = new Image()
      img.decoding = 'async'
      img.fetchPriority = 'low'
      img.src = 'assets/'+file+'.webp'
      pictures.push(img)
    }
  }
  if('IntersectionObserver' in window){
    const near = new IntersectionObserver(([entry])=>{
      if(entry.isIntersecting){warm(); near.disconnect()}
    },{rootMargin:'90% 0px'})
    near.observe($('.night-stop'))
  }
  function bell() {
    for(const lag of [0,.28]){
      for(const [pitch,vol] of [[824,.071],[1646,.028],[2107,.019],[3060,.009]]){
        voice(pitch,lag,1.54,vol,'sine',.993)
      }
    }
  }
  function tick(i,t=0) {
    voice([330,392,440,494,587,660][i],t,.58,.072)
    voice(123,t,.17,.047,'triangle',.61)
  }
  const count = () => 6 + evening.filter((stop,j)=>set[j] === stop).length
  function reset() {
    round = 'find'
    held = -1
    set = evening.map(p=>1-p)
    say('#rail-live','')
  }
  function makeSeat(i) {
    const b = document.createElement('button')
    b.type = 'button'
    b.className = 'rider'
    b.dataset.rider = String(i)
    b.innerHTML =
      '<span aria-hidden="true" class="face" style="background-position:'+i*20+'% bottom"></span>'+
      '<span aria-hidden="true" class="seat-id">'+n(i)+'</span>'+
      '<span aria-hidden="true" class="evening">'+icon(evening[i]?'mountain':'waves')+'<b></b></span>'+
      '<span aria-hidden="true" class="stub"><span class="stub-stripe"></span><b></b><span class="rail-check"></span></span>'
    return b
  }
  const seats = evening.map((_,i)=>makeSeat(i))
  for(const line of [seats.slice(0,3),seats.slice(3)]){
    const bench = document.createElement('div')
    bench.className = 'bench'
    bench.innerHTML = '<div class="outside" aria-hidden="true"><div class="moving-sea"></div><div class="passing"></div></div>'
    const trim = document.createElement('div')
    trim.className = 'handles'
    trim.setAttribute('aria-hidden','true')
    trim.innerHTML = '<i></i><i></i><i></i>'
    bench.append(...line,trim)
    space.append(bench)
  }

  function drawSeats() {
    const valid = round === 'true'
    const listening = round === 'listen'
    const ready = round === 'perfect'
    const total = count()
    const here = tr('傍晚','Evening')
    const label = tr('早票','Morning ticket')
    const help = tr('先点一张早票，再点另一张。也可以拖动换票。','Tap two morning tickets to swap them, or drag one onto another.')
    const partner = i=>i===2||i===3
    const name = i=>set[i]?tr('朝市','Market'):tr('坡道','Slope')
    space.dataset.round = round
    say('#rail-tally',String(total))
    $('#two-stories').hidden = !listening
    $('#rail-again').hidden = listening
    next.hidden = round==='find'
    tip.hidden = round!=='find'
    $('[data-rail=pane]', $('.car-footer')).hidden = valid
    for(const [i,b] of seats.entries()){
      const ok = set[i]===evening[i]
      const allowed = round==='find' || (listening && partner(i))
      const destination = evening[i]?tr('山顶','Summit'):tr('港边','Harbour')
      const call = ok?tr('猜中','hit'):tr('猜错','miss')
      b.disabled = !allowed
      b.dataset.ticket = set[i]?'market':'slope'
      b.dataset.match = ok?'yes':'no'
      b.setAttribute('aria-pressed',String(i===held))
      b.setAttribute('aria-label',[
        n(i),two(pockets[i]),here+' '+destination,label+' '+name(i),call,
        listening && partner(i)?tr('这张早票不对','Wrong morning ticket'):''
      ].filter(Boolean).join(' · '))
      $('.evening b',b).textContent = destination
      $('.stub b',b).textContent = name(i)
      $('.rail-check',b).textContent = ok?'✓':'×'
    }
    const lead = valid
      ? tr('票还对了。我猜错了两个人。','Right tickets. Two wrong guesses.')
      : listening?tr('听听他们怎么说。','Let’s hear their side.')
      : ready?tr('十二个，全中！……等等。','Twelve out of twelve! Wait…')
      : tr('能帮我拼个满分吗？','Can you get me a perfect score?')
    heading.textContent = lead
    say('.correct-board p',tr('微光猜中','Glimmer’s hits'))
    say('#task-clue', valid
      ? tr('拿别人的票才能拼出的满分，差点让我错过这两个故事。','That perfect score took two borrowed mornings. I almost missed their stories.')
      : listening?tr('06 和 07 都记得，清晨自己去了哪儿。','Numbers 06 and 07 remember exactly where they started.')
      : ready?tr('拿橘子的姑娘朝我们挥了挥手。她说，那张票不是她的。','The woman with the mandarins is waving at us. She says that ticket isn’t hers.')
      : tr('另六人我都猜中了。风吹乱了眼前这六张早票，帮我换一换？','I got the other six right. The wind mixed up these six morning tickets. Help me sort them out?'))
    say('#car-prompt',valid
      ? tr('那两个叉，是我猜错的。上山和去港边的仍然各有六人。','Those two crosses are my mistakes. Still six at the summit and six by the harbour.')
      : listening?tr('他们记得的早晨，和手里的票对得上吗？','Do the tickets match the mornings they remember?')
      : ready?tr('票上的 ✓ 只表示猜中了傍晚。','A tick means the evening guess fits.')
      : held<0?help
      : tr('拿起了 '+n(held)+' 的'+name(held)+'票。再选一张交换。','Holding '+n(held)+'’s '+name(held)+' ticket. Pick another one.'))
    say('#rail-continue span',ready?tr('听他们说','Hear their stories'):listening?
      tr('把票还给他们','Return their tickets'):tr('一起去窗边','Sit by the window'))
  }

  function quiet() {
    return reduce.matches || !riding || document.hidden
  }
  function cancelSwap() {
    swapJob.forEach(anim=>anim.cancel())
    swapJob = []
  }
  function exchange(i,j) {
    if(i===j||seats[i].disabled||seats[j].disabled)return
    cancelSwap()
    const previous = seats.map(b=>$('.stub',b).getBoundingClientRect())
    const confirm = round==='listen'
    const snapshot = set[i]
    set[i] = set[j]
    set[j] = snapshot
    held = -1
    if(confirm && set.every((value,k)=>value===morning[k])) round='true'
    else if(count()===12) round='perfect'
    drawSeats()
    if(!quiet()){
      for(const p of [i,j]){
        const el = $('.stub',seats[p]), from = previous[p===i?j:i]
        const to = el.getBoundingClientRect()
        const dx = from.left-to.left, dy = from.top-to.top
        const lift = p===i?-30:17
        swapJob.push(el.animate([
          {transform:'translate('+dx+'px,'+dy+'px)'},
          {transform:'translate('+dx*.46+'px,'+(dy*.46+lift)+'px) rotate('+(p===i?5:-5)+'deg)'},
          {transform:'none'}
        ],{duration:460,easing:'cubic-bezier(.23,.64,.24,1)'}))
      }
    }
    tick(i);tick(j,.1)
    if(round==='perfect')voice(784,.28,1.34,.053)
    say('#rail-live',tr(n(i)+' 和 '+n(j)+' 换了票。猜中 '+count()+' 人。',n(i)+' and '+n(j)+' swapped tickets. '+count()+' of 12 right.')+
        (round==='find'?'':heading.textContent+' '+$('#task-clue').textContent))
    if(round!=='find'){
      const h=heading.getBoundingClientRect(), btn=next.getBoundingClientRect()
      if(h.top<0 || h.bottom>tram.clientHeight || btn.bottom>tram.clientHeight){
        focusScene(heading)
      }else next.focus({preventScroll:true})
    }
  }
  function choose(i) {
    if(seats[i].disabled)return
    if(held===-1 || held===i){
      held = held===i?-1:i
      drawSeats()
      tick(i)
      say('#rail-live',$('#car-prompt').textContent)
    }else if(set[i]===set[held]){
      held=i
      drawSeats()
      const note = tr('两张票的早站一样。再选一种颜色的票。','Same morning stop. Choose a ticket of the other colour.')
      say('#car-prompt',note)
      say('#rail-live',note)
    }else exchange(held,i)
  }
  function fromPoint(x,y) {
    const b = document.elementFromPoint(x,y)?.closest('.rider')
    return b && !b.disabled?seats.indexOf(b):-1
  }
  function clearGrip() {
    if(!grip)return
    grip.b.classList.remove('held')
    grip.ghost?.remove()
    grip = null
    seats.forEach(b=>b.classList.remove('target'))
  }
  // Drag is an alternative to a pair of ordinary clicks. Keep every control
  // keyboard-operable and let scrolling begin on the portrait.
  // Pointer events and compatibility mouse events normally come in pairs.
  // Firefox can also emit a mouse-only stream when both inputs are present.
  let mouseOnly=null, lastPointer=null
  function pointFallback(node,start,move,end){
    node.addEventListener('pointerdown',e=>{
      lastPointer={x:e.clientX,y:e.clientY,at:performance.now()}
      start(e)
    })
    node.addEventListener('pointermove',move)
    node.addEventListener('pointerup',end)
    node.addEventListener('mousedown',e=>{
      if(e.button!==0)return
      if(lastPointer && performance.now()-lastPointer.at<700 &&
          Math.hypot(lastPointer.x-e.clientX,lastPointer.y-e.clientY)<2)return
      if(!node.contains(e.target))return
      mouseOnly={move,end}
      start(mousePoint(e))
    })
  }
  function mousePoint(e){
    return {pointerId:-1,pointerType:'mouse',isPrimary:true,button:e.button,
      clientX:e.clientX,clientY:e.clientY,target:e.target}
  }
  window.addEventListener('mousemove',e=>{
    if(mouseOnly)mouseOnly.move(mousePoint(e))
  })
  window.addEventListener('mouseup',e=>{
    if(mouseOnly){ mouseOnly.end(mousePoint(e));mouseOnly=null }
    lastPointer=null
  })
  window.addEventListener('blur',()=>{
    mouseOnly=null
    clearGrip()
    if(current)release()
  })
  let noClick = false, touch = null
  for(const [i,b] of seats.entries()){
    b.addEventListener('click',e=>{
      if(e.detail && noClick){ noClick=false;return }
      choose(i)
    })
    pointFallback(b,e=>{
      if(!e.isPrimary||e.button!==0||b.disabled)return
      clearGrip()
      noClick=false
      touch=e.pointerType==='touch'?{x:e.clientX,y:e.clientY,id:e.pointerId}:null
      if(!e.target.closest('.stub'))return
      if(e.pointerId!==-1)b.setPointerCapture(e.pointerId)
      grip={x:e.clientX,y:e.clientY,b,id:e.pointerId}
    },e=>{
      if(grip?.id!==e.pointerId||grip.b!==b)return
      const dx=e.clientX-grip.x, dy=e.clientY-grip.y
      if(!grip.ghost && Math.hypot(dx,dy)<7)return
      if(!grip.ghost){
        cancelSwap()
        const stub=$('.stub',b), box=stub.getBoundingClientRect()
        const copy=stub.cloneNode(true)
        copy.setAttribute('aria-hidden','true')
        copy.classList.add('rail-ghost')
        copy.dataset.ticket=b.dataset.ticket
        Object.assign(copy.style,{left:box.x+'px',top:box.y+'px',width:box.width+'px',height:box.height+'px'})
        tram.append(copy)
        grip.ghost=copy
        b.classList.add('held')
      }
      grip.ghost.style.transform='translate('+dx+'px,'+dy+'px) rotate(-4deg)'
      const j=fromPoint(e.clientX,e.clientY)
      seats.forEach((v,k)=>v.classList.toggle('target',k===j&&j!==i))
    },e=>{
      // Some mobile engines suppress a synthetic click following a drag.
      // A physical touch is handled here once. Keyboard clicks have detail 0.
      if(touch?.id===e.pointerId&&!grip?.ghost&&Math.hypot(e.clientX-touch.x,e.clientY-touch.y)<10){
        touch=null
        clearGrip()
        noClick=true
        choose(i)
        return
      }
      if(grip?.id!==e.pointerId||grip.b!==b)return
      const moved=!!grip.ghost, j=fromPoint(e.clientX,e.clientY)
      clearGrip()
      if(!moved)return
      noClick=true
      if(j<0||j===i)return
      if(set[j]!==set[i])exchange(i,j)
      else { held=i; choose(j) }
    })
    for(const type of ['pointercancel','lostpointercapture']){
      b.addEventListener(type,e=>{
        if(grip?.id===e.pointerId)clearGrip()
        if(touch?.id===e.pointerId)touch=null
      })
    }
    b.addEventListener('keydown',e=>{
      const offset={ArrowRight:1,ArrowLeft:-1,ArrowDown:3,ArrowUp:-3,Home:-i,End:5-i}[e.key]
      if(offset===undefined)return
      e.preventDefault()
      let j=(i+offset+6)%6
      if(seats[j].disabled)j=i===2?3:2
      seats[j].focus()
    })
  }
  tip.addEventListener('click',()=>{
    const a = evening.findIndex((p,i)=>p===1&&p!==set[i])
    const b = evening.findIndex((p,i)=>p===0&&p!==set[i])
    if(a>=0&&b>=0)exchange(a,b)
  })
  next.addEventListener('click',()=>{
    if(round==='perfect'){
      round='listen'
      drawSeats()
      voice(294,0,1.3,.096)
      say('#rail-live',$('#two-stories').innerText+' '+$('#car-prompt').innerText)
      focusScene(heading)
    }else if(round==='listen') exchange(2,3)
    else if(round==='true') go('pane')
  })
  $('#rail-again').addEventListener('click',()=>{
    cancelSwap()
    reset()
    drawSeats()
    focusScene(heading)
  })

  // Condensation is its own canvas over an illustration. The pointer never
  // touches a photo. Both travellers' marks are discarded on leaving the tram.
  const fog = veil.getContext('2d'), ink = extra.getContext('2d')
  let paths = [], current = null, writing = 0
  let width = 0, height = 0, density = 1
  function blank() {
    const bounds=pane.getBoundingClientRect()
    if(!bounds.width||!bounds.height)return
    width=bounds.width; height=bounds.height
    density=Math.min(2,devicePixelRatio||1,2260/width,1390/height)
    for(const c of [veil,extra]){
      c.width=Math.round(width*density)
      c.height=Math.round(height*density)
      c.getContext('2d').setTransform(density,0,0,density,0,0)
    }
    const shade=fog.createLinearGradient(0,0,0,height)
    shade.addColorStop(0,'rgba(167,199,202,.68)')
    shade.addColorStop(.43,'rgba(104,151,171,.71)')
    shade.addColorStop(1,'rgba(125,158,173,.86)')
    fog.fillStyle=shade
    fog.fillRect(0,0,width,height)
    let seed=392
    const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296
    fog.save()
    fog.globalCompositeOperation='source-atop'
    for(let i=0;i<350;i++){
      const x=width*rnd(), y=height*rnd(), r=6+rnd()*height*.25
      const g=fog.createRadialGradient(x,y,0,x,y,r)
      g.addColorStop(0,rnd()>.41?'#e4f8fd17':'#2243681a')
      g.addColorStop(1,'#bfe8ed00')
      fog.fillStyle=g;fog.fillRect(x-r,y-r,r*2,r*2)
    }
    for(let i=0;i<width*height/88;i++){
      const x=width*rnd(), y=height*rnd(), r=.15+2.7*rnd()**8
      fog.fillStyle='#25476369'
      fog.beginPath()
      fog.ellipse(x,y,r,r*1.33,0,0,Math.PI*2)
      fog.fill()
      fog.fillStyle='#eafcfbaa'
      fog.beginPath()
      fog.arc(x-.25*r,y+.6*r,r*.58,0,Math.PI*2)
      fog.fill()
    }
    fog.restore()
  }
  function wipe(a,b) {
    const thick=Math.max(19,Math.min(43,Math.min(width,height)*.095))
    fog.save()
    fog.globalCompositeOperation='destination-out'
    fog.lineCap='round'
    for(const [k,amount] of [[1.16,.24],[1,.88],[.86,1]]){
      fog.lineWidth=thick*k
      fog.strokeStyle='rgba(0,0,0,'+amount+')'
      fog.beginPath()
      fog.moveTo(a.x*width,a.y*height)
      fog.lineTo(b.x*width+.02,b.y*height+.02)
      fog.stroke()
    }
    fog.restore()
  }
  function shining(x,y,size) {
    ink.save()
    ink.translate(x,y);ink.scale(size,size)
    ink.shadowBlur=18*density
    ink.shadowColor='#8cffff'
    ink.fillStyle='#fffad5'
    ink.beginPath();ink.moveTo(0,-1.36)
    for(let j=0;j<4;j++){
      ink.quadraticCurveTo(.05,-.07,j%2?1.36:1,0)
      ink.rotate(Math.PI/2)
    }
    ink.fill()
    ink.restore()
  }
  function respond(p) {
    const a=p.marks.at(-1), b=p.marks[Math.max(0,p.marks.length-6)]
    let dx=(a.x-b.x)*width,dy=(a.y-b.y)*height
    const r=Math.hypot(dx,dy)||1
    dx=dx/r;dy=dy/r
    const extent=Math.min(width*.19,height*.28,105)
    const sign=a.x>.73?-1:a.x<.27?1:dx<-.25?-1:1
    const sy=a.y<.38?1:-1
    const destX=Math.max(13,Math.min(width-13,a.x*width+sign*extent*.82))
    const destY=Math.max(14,Math.min(height-14,a.y*height+sy*extent*.38))
    const pts=[]
    for(let i=0;i<=48;i++){
      const u=i/48,k=1-u
      const clamp=(v,m)=>Math.max(3,Math.min(m-3,v))
      const x=k*k*k*a.x*width+3*u*k*k*(a.x*width+dx*extent*.37)+3*u*u*k*(destX-sign*extent*.57)+u**3*destX
      const y=k*k*k*a.y*height+3*u*k*k*(a.y*height+dy*extent*.36)+3*u*u*k*(destY+sy*extent*.63)+u**3*destY
      pts.push({x:clamp(x,width)/width,y:clamp(y,height)/height})
    }
    return pts
  }
  function extend(p,to) {
    if(!p.reply)p.reply=respond(p)
    const target=Math.max(0,Math.min(48,to|0))
    if(target<=p.drawn)return
    ink.save()
    ink.lineCap='round'
    ink.shadowColor='#42ffff'
    ink.shadowBlur=7*density
    ink.strokeStyle='#bafff2'
    ink.lineWidth=1.8
    for(let i=p.drawn+1;i<=target;i++){
      const a=p.reply[i-1], b=p.reply[i]
      wipe(a,b)
      ink.beginPath()
      ink.moveTo(a.x*width,a.y*height)
      ink.lineTo(b.x*width,b.y*height)
      ink.stroke()
      if(i%9===4)shining(b.x*width,b.y*height+Math.cos(i)*9,2.9)
    }
    ink.restore()
    if(target===48)shining(p.reply.at(-1).x*width,p.reply.at(-1).y*height,10)
    p.drawn=target
  }

  function answer(now) {
    writing=0
    if(act!=='pane'||!tram.open||document.hidden)return
    let pending=false
    for(const p of paths){
      if(p===current||p.drawn>=48)continue
      extend(p,quiet()?48:(now-p.start-190)*.081)
      if(p.drawn<48)pending=true
    }
    if(pending)writing=requestAnimationFrame(answer)
    else if(paths.length&&!current)say('#rail-whisper',tr('你的笔画旁，多了一颗微光画的星。','Glimmer has added a star to your line.'))
  }
  function redraw() {
    if(!tram.open||act!=='pane')return
    blank()
    for(const p of paths){
      // Retain the shape of an existing drawing across device rotation.
      if(p.sw!==width||p.sh!==height){
        const scale=Math.min(width/p.sw,height/p.sh)
        const old=p.base||p.marks
        p.base=old
        p.marks=old.map(({x,y})=>({
          x:.5+(x-.5)*p.sw*scale/width,y:.5+(y-.5)*p.sh*scale/height
        }))
      }else if(p.base){
        p.marks=p.base
        p.base=null
      }
      let a=p.marks[0]
      for(const b of p.marks){wipe(a,b);a=b}
      const k=p.drawn
      p.drawn=0;p.reply=null
      extend(p,k)
    }
    cancelAnimationFrame(writing)
    answer(performance.now())
  }
  function erase() {
    cancelAnimationFrame(writing)
    writing=0;paths=[];current=null
    if(act==='pane' && tram.open)blank()
    else for(const c of [veil,extra]){c.width=0;c.height=0}
    say('#rail-whisper','')
  }
  function begin(id) {
    if(paths.length>=48){
      paths.shift()
      redraw()
    }
    current={id,marks:[],start:0,drawn:0,sw:width,sh:height}
    paths.push(current)
    say('#rail-whisper','')
  }
  function mark(b) {
    const a=current.marks.at(-1)||b
    if(a!==b && Math.hypot((b.x-a.x)*width,(b.y-a.y)*height)<1.8)return
    wipe(a,b)
    current.marks.push(b)
    if(current.marks.length>1600){
      current.marks=current.marks.filter((_,i)=>i%2===0)
    }
  }
  function release() {
    if(!current)return
    current.start=performance.now()
    current=null
    if(!writing)answer(performance.now())
  }
  function pointer(e) {
    const r=veil.getBoundingClientRect()
    const clamp=x=>Math.max(0,Math.min(1,x))
    return {x:clamp((e.clientX-r.left)/r.width),y:clamp((e.clientY-r.top)/r.height)}
  }
  pointFallback(veil,e=>{
    if(!e.isPrimary||e.button!==0||current)return
    if(e.pointerId!==-1)veil.setPointerCapture(e.pointerId)
    begin(e.pointerId)
    mark(pointer(e))
  },e=>{
    if(current?.id!==e.pointerId)return
    mark(pointer(e))
  },e=>{
    if(current?.id===e.pointerId){mark(pointer(e));release()}
  })
  for(const type of ['lostpointercapture','pointercancel']){
    veil.addEventListener(type,e=>{
      if(current?.id!==e.pointerId)return
      release()
    })
  }
  $('#trace-star').addEventListener('click',()=>{
    release()
    const size=Math.min(height*.33,width*.25), x0=width*.46,y0=height*.53
    begin('star')
    for(let i=0;i<=5;i++){
      const angle=i*4*Math.PI/5-Math.PI/2
      mark({x:(x0+Math.cos(angle)*size)/width,y:(y0+Math.sin(angle)*size)/height})
    }
    release()
    for(const [i,k] of [0,2,3,5].entries())tick(k,i*.13)
  })
  $('#fog').addEventListener('click',()=>{
    erase()
    say('#rail-whisper',tr('窗上又起了雾。','The glass has misted over again.'))
    voice(155,0,.62,.05,'sine',1.15)
  })
  // Keep canvas writes outside the resize observer's own layout pass.
  let pendingSize=0
  function sizePane(){
    if(pendingSize||!tram.open||act!=='pane')return
    pendingSize=requestAnimationFrame(()=>{
      pendingSize=0
      if(!tram.open||act!=='pane')return
      const rect=pane.getBoundingClientRect()
      if(rect.width && (Math.abs(width-rect.width)>.25||Math.abs(height-rect.height)>.25)){
        release()
        redraw()
      }
    })
  }
  if('ResizeObserver' in window)new ResizeObserver(sizePane).observe(pane)
  else window.addEventListener('resize',sizePane)

  function showPrint() {
    const rec=archive[photo], a=$('#real-tram')
    const b=$('#turn-photo')
    const file='assets/photos/'+rec.file+'.webp'
    if(a.getAttribute('src')!==file)a.src=file
    a.alt=two(rec.alt)
    const words=photo?tr('走进车里','Step inside'):tr('去车外看看','Step outside')
    say('#car-date',rec.when)
    say('#car-flip',words)
    b.setAttribute('aria-label',rec.when+' · '+a.alt+' · '+words)
    $('#car-credit').replaceChildren(tr('摄影 ','Photo '),citation(rec.by,rec.link),' · ',
      rec.terms?citation(two(rec.licence),rec.terms):two(rec.licence),
      tr(' · 缩放与转码',' · Resized & converted'))
  }
  $('#turn-photo').addEventListener('click',()=>{
    photo=1-photo
    showPrint()
    tick(photo?4:2)
    if(!quiet())$('#real-tram').animate([{opacity:.4},{opacity:1}],{duration:360})
  })
  function messages() {
    say('#tram-title',tr('末班电车','The Last Tram'))
    const [first,last]=stops()
    const invitation = first==='market'
      ?tr('从朝市走到现在，累了吧？靠窗的位子给你。','A long walk since the market. I saved you the window seat.')
      :first==='slope'
        ?tr('还记得早上那段坡吗？这回坐着看海，靠窗的位子给你。','Remember that hill this morning? Now we can watch the sea sitting down.')
        :tr('我是微光。别急着回去，我给你留了靠窗的位子。','I’m Glimmer. Stay a little longer. I saved you the window seat.')
    say('#next-to-me',invitation)
    const line=last==='summit'
      ?tr('从山顶往下看，车窗只有一个光点。坐进来，才发现这里能坐下我们俩。','From the summit, this window was one speck of light. There’s room inside for both of us.')
      :last==='harbor'
        ?tr('港边的灯落在了水里，车窗上的那一颗，是我们一起画的。','The harbour lights fell onto the water. The little star on the glass was ours.')
        :tr('要是明天再见，我想让你挑第一站。','If we meet again tomorrow, you pick our first stop.')
    say('#car-outro',last==='harbor'&&!paths.length
      ?tr('刚才我们看水里的灯。这一刻，想和你坐到车窗边晒晒太阳。','We watched the harbour lights in the water. Now let’s sit here in the sun.'):line)
    say('#rail-end span',last?tr('回到我的明信片','Back to my postcard'):tr('回到函馆之旅','Walk through Hakodate'))
    if(act==='seats')drawSeats()
    if(act==='album')showPrint()
  }
  function focusScene(el) {
    tram.scrollTop=0
    el.focus({preventScroll:true})
  }
  function motionState() {
    tram.classList.toggle('still',quiet())
    motion.hidden=reduce.matches
    motion.setAttribute('aria-pressed',String(!riding||reduce.matches))
    motion.setAttribute('aria-label',tr('暂停画面动态','Pause scenery'))
    if(quiet())cancelSwap()
    if(act==='pane'){
      cancelAnimationFrame(writing)
      answer(performance.now())
    }
  }
  function go(scene) {
    release();clearGrip();cancelSwap();cancelAnimationFrame(writing)
    writing=0
    act=scene
    tram.dataset.act=act
    for(const e of all('[data-scene]',tram))e.hidden=e.dataset.scene!==scene
    messages()
    motionState()
    if(act==='pane'){
      redraw()
      voice(220,0,2.4,.053);voice(329.63,.1,2.2,.043)
    }else if(act==='seats')bell()
    else if(act==='album')tick(5)
    focusScene($('[data-scene]:not([hidden]) h2',tram))
  }
  motion.addEventListener('click',()=>{
    riding=!riding
    motionState()
  })
  reduce.addEventListener('change',()=>{
    riding=!reduce.matches
    motionState()
  })
  document.addEventListener('visibilitychange',()=>{
    if(!tram.open)return
    if(document.hidden){
      release()
      clearGrip()
    }
    motionState()
  })
  tram.addEventListener('keydown',e=>{
    if(act==='album'&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){
      e.preventDefault()
      $('#turn-photo').click()
    }
  })
  function openNight(source) {
    if(tram.open)return
    const endFilm=film.open
    if(endFilm)film.close()
    if($('dialog[open]'))return
    warm()
    reset();photo=0
    returnTo=endFilm?$('[data-action=film]'):source
    tram.showModal()
    go('board')
  }
  function finishNight() {
    tram.close()
    if(location.hash==='#last-tram'){
      try{history.replaceState(null,'',location.href.split('#')[0])}catch{/* A local URL may be read-only. */}
    }
  }
  $('#rail-board').addEventListener('click',()=>go('seats'))
  $('#rail-album').addEventListener('click',()=>go('album'))
  for(const b of all('[data-rail]',tram))b.addEventListener('click',()=>go(b.dataset.rail))
  $('#tram-reset').addEventListener('click',()=>{
    reset();erase();photo=0
    go('board')
  })
  $('#get-off').addEventListener('click',finishNight)
  $('#rail-end').addEventListener('click',()=>{
    returnTo=null
    finishNight()
    const a=$('#walk-title')
    a.focus({preventScroll:true})
    a.scrollIntoView({block:'start',behavior:'instant'})
    window.scrollBy({top:-$('.ribbon').offsetHeight-24,behavior:'instant'})
  })
  tram.addEventListener('cancel',e=>{e.preventDefault();finishNight()})
  tram.addEventListener('close',()=>{
    if(tram.open)return
    erase();clearGrip();cancelSwap()
    if(returnTo?.isConnected)returnTo.focus({preventScroll:true})
    returnTo=null
  })
  action('language',()=>{if(tram.open)messages()})
  action('tram',e=>openNight(e.currentTarget))
  function locationChanged() {
    if(location.hash==='#last-tram')openNight(null)
  }
  window.addEventListener('hashchange',locationChanged)
  locationChanged()
}
