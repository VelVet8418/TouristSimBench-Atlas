/* Two Frames. Program logic under MIT. Original dialogue and art reserved.
   View two square details of an existing photograph. No device camera is used. */
'use strict'

function twoFrames({$,all,action,tr,reduce,voice,citation,places,credits,loadPhotographs,bank,current}){
  const box=$('#finder'), stage=$('.camera-stage',box), viewer=$('#whole-plate'), pick=$('#focus-pick')
  const original=$('#focus-image'), mask=$('#frame-mask'), send=$('#shutter')
  const prints=$('.prints-39'), sheets=all('.kept-print'), contacts=$('#contacts')
  const say=(id,txt)=>{ $(id,box).textContent=txt }
  const t=pair=>tr(...pair)
  const pad=i=>String(i).padStart(2,'0')
  // The centres below are fractions of the credited source photo. The
  // companion's frame is written in advance and does not depend on yours.
  const cards=[
    ['market-1',.323,.251,['彩伞下的朝市','Under the parasols'],
      ['我把伞上的几种颜色，都收进了这一格。','I tried to fit every colour of the parasol into my square.']],
    ['market-2',.636,.646,['朝市的海鲜饭','A market breakfast'],
      ['这一颗颗鱼卵，等到夜里会变成山下的灯吗？','I wonder if the city lights tonight will look like these little beads of roe.']],
    ['slope-1',.509,.562,['盛夏的八幡坂','The hill in summer'],
      ['我等树叶让出一条缝，把那一小片海装进来。','I waited for a gap in the trees, just wide enough for the sea.']],
    ['slope-2',.792,.312,['深秋的八幡坂','The hill in autumn'],
      ['树枝把蓝天分成了好多块。我选了这一块。','The branches divided the sky into little pieces. I kept this one.']],
    ['summit-1',.194,.617,['函馆山的暮色','Blue hour on the summit'],
      ['雪落在码头上，像有人把一张白纸搁在水边。','Snow on the pier looks like a sheet of paper laid by the water.']],
    ['summit-2',.728,.507,['山下的万家灯火','City lights below'],
      ['我沿着灯光找到了海湾的弧线。','I followed the lights until I found the curve of the bay.']],
    ['harbor-1',.663,.668,['金森仓库旁的水面','Water by the warehouses'],
      ['桥边的灯在水里留下了一条银色的小路。','The light by the bridge left a silver path across the water.']],
    ['harbor-2',.697,.408,['一排发亮的屋檐','Roofs traced in gold'],
      ['我想记住这条金线。晚风一吹，好像能把屋顶提起来。','That gold thread along the roof looks strong enough to lift it.']],
    ['car39-inside',.636,.758,['39 号电车里','Inside tram No. 39'],
      ['我选了地板上那一格阳光。把它带上，夜里就不冷了。','I picked a patch of sunshine on the floor to keep us warm tonight.']],
    ['car39-street',.308,.682,['街上的 39 号','No. 39 on the street'],
      ['白天也亮着一盏小灯。看起来，我们有点像。','One little lamp, still shining in daylight. A bit like me.']]
  ]
  // Remember only which plates Glimmer has already shown during this visit,
  // so an earlier detail can turn up in a later line. Never keep past crops.
  const together=new Set()
  const echoes=[
    ['market-1','market-2','原来早饭那碗鱼卵的颜色，伞上也有。','There’s the orange from our breakfast bowl, right here on the parasol.'],
    ['market-2','summit-2','我们从山上望见的灯，怎么都跑进了碗里？','How did all those lights from the summit end up in our bowl?'],
    ['slope-1','slope-2','还认得树枝间那片天吗？夏天只给我们留了一条缝。','Remember all that sky between the branches? Summer left us just a sliver.'],
    ['slope-2','slope-1','刚才我在树叶间找海。现在，我在找那两棵树。','I was looking for the sea between the leaves. Now I’m looking for those trees.'],
    ['summit-1','slope-1','在坡上只望见一小片蓝。现在，海把整座城都抱住了。','On the hill we saw a strip of blue. From here the sea wraps its arms around the city.'],
    ['summit-2','market-2','还记得早晨那碗鱼卵吗？我在海湾边又找到了一串。','Remember the roe in our breakfast bowl? I found another string of pearls along the bay.'],
    ['summit-2','summit-1','雪白的码头藏起来了。那一圈灯，还替它画着边。','The white pier has gone into hiding. Those lights still trace its edges.'],
    ['harbor-1','summit-2','山上看见的那一串灯，有一盏掉进了水里。','One of the lights we saw from the summit has fallen into the water.'],
    ['harbor-2','harbor-1','水里那条路，走着走着，就爬上了屋檐。','That little path of light on the water climbed all the way up to the eaves.'],
    ['car39-inside','car39-street','刚才看见的那抹红，进了车厢，变成了两条长椅。','That red we saw outside came in and settled on both benches.'],
    ['car39-street','car39-inside','车厢里那格阳光，像是被收进了车头这盏小灯里。','That patch of sunlight on the floor would fit neatly inside this little lamp.']
  ]
  function memory(){
    const echo=echoes.find(([now,then])=>now===key()&&together.has(then))
    return echo?tr(echo[2],echo[3]):t(cards[index][4])
  }
  const cars=[
    ['221.20','https://commons.wikimedia.org/wiki/File:Hakodate30_39inside01.JPG','',null,'2010',
      ['函馆市电木质车厢，红色长椅和地板上的阳光。','Sunlight between the red benches of a wooden tram.']],
    ['Kuroc622','https://commons.wikimedia.org/wiki/File:Hakodate_city_car_39_in_Komaba-syako_mae.jpg','CC0 1.0','https://creativecommons.org/publicdomain/zero/1.0/','2019',
      ['红色与奶油色相间的函馆市电，车顶有架空线。','A red and cream city tram beneath overhead wires.']]
  ]
  let index=0, mode='light', phase='choose', caller=null, showing=false
  let active=[.5,.5], saved=null, second=null, sx=.32, sy=.48
  let loadId=0, ready=false, drag=null
  let seen=false
  const wrapped=i=>(i+cards.length)%cards.length
  const key=()=>cards[index][0]
  function source(i){
    const id=cards[i][0]
    if(i>=8)return cars[i-8]
    const [who,url,lic,code,date]=credits[id]
    const [place,n]=id.split('-')
    return [who,url,lic,'https://creativecommons.org/licenses/'+code+'/',date,places[place].photo[n-1]]
  }
  function credit(){
    const [name,url,lic,terms,year]=source(index)
    const el=$('#camera-credit')
    el.replaceChildren(tr('摄影 ','Photo '),citation(name,url),' · ',
      terms?citation(lic,terms):tr('公有领域','Public domain'),
      year?' · '+year:'',tr(' · 缩放、转码与取景',' · Resized, converted & cropped'))
    if(key()==='summit-1')el.append(' · ',citation('FIND/47','https://search.find47.jp/ja/i/iLKeL'))
  }
  function pos(x,y){
    return [Math.min(1-sx/2,Math.max(sx/2,x)),Math.min(1-sy/2,Math.max(sy/2,y))]
  }
  function rectangle(el,point){
    el.style.left=(point[0]-sx/2)*100+'%'
    el.style.top=(point[1]-sy/2)*100+'%'
    el.style.width=sx*100+'%'
    el.style.height=sy*100+'%'
  }
  function description(p){
    const x=Math.round(p[0]*100),y=Math.round(p[1]*100)
    return tr('中心距左边 '+x+'%，距上方 '+y+'%。','Centre '+x+'% from left, '+y+'% from top.')
  }
  function point(x,y,announce=true){
    active=pos(x,y)
    rectangle(mask,active)
    if(announce)say('#focus-position',description(active))
  }
  function crop(el,xy){
    el.src=original.src
    el.style.width=100/sx+'%'
    el.style.height=100/sy+'%'
    el.style.left=(.5-xy[0]/sx)*100+'%'
    el.style.top=(.5-xy[1]/sy)*100+'%'
  }
  function develop(){
    for(const [i,p]of [saved,second].entries()){
      crop($('img',sheets[i]),p)
      rectangle($('#our-frames').children[i],p)
    }
  }
  function caption(){
    const dx=Math.abs(saved[0]-second[0]),dy=Math.abs(saved[1]-second[1])
    if(dx+dy<.000001)return tr('两个取景框，刚好重合。','The frames line up exactly.')
    if(dx>=sx||dy>=sy)return tr('同一站，两幅风景。','One stop. Two views.')
    if((1-dx/sx)*(1-dy/sy)>.6)return tr('原来，我们看得这么近。','We framed almost the same view.')
    return tr('有一小片，属于我们俩。','A piece of the view is ours.')
  }
  const thumbnails=[]
  function prime(){
    if(seen)return
    seen=true
    loadPhotographs()
    for(const [i,card] of cards.entries()){
      const img=new Image(),btn=document.createElement('button')
      img.alt=''
      img.draggable=false
      img.decoding='async'
      img.src=i<8?bank[card[0]].src:'assets/photos/'+card[0]+'.webp'
      btn.type='button'
      btn.append(img)
      btn.addEventListener('click',()=>{
        if(i!==index||!ready)select(i)
        else if(phase==='result')toggleFrames()
      })
      contacts.append(btn)
      thumbnails.push(btn)
    }
  }
  function scrollRoll(){
    if(!thumbnails.length||$('#roll').hidden)return
    const tile=thumbnails[index]
    contacts.scrollLeft=tile.offsetLeft-(contacts.clientWidth-tile.offsetWidth)/2
  }
  function language(){
    const solo=mode==='light', next=phase==='second', result=phase==='result'
    const title=t(cards[index][3]),alt=t(source(index)[5])
    const name=next?tr('第二位旅人','Second traveller'):tr('第一位旅人','First traveller')
    say('#focus-name',tr('两个人的相机','Two Frames'))
    say('#negative-number',pad(index+1)+' / '+cards.length)
    say('#shot-place',title)
    say('#with-light',tr('和微光','Glimmer'))
    say('#with-friend',tr('和朋友','A friend'))
    say('#pass-title',tr('把相机递给朋友。','Pass the camera.'))
    say('#pass-camera-note',tr('第一张藏好了。等你也按下快门，我们再一起看。','The first shot is tucked away. Take yours, then look at both together.'))
    say('#pass-ready span',tr('轮到我了','My turn'))
    say('.exposed',next?tr('第二张','Second shot'):
      solo?tr('你和微光','You and Glimmer'):tr('你和朋友','Two friends'))
    $('#with-light').setAttribute('aria-pressed',String(solo))
    $('#with-friend').setAttribute('aria-pressed',String(!solo))
    for(const [i,btn] of thumbnails.entries()){
      const text=pad(i+1)+' · '+t(cards[i][3])
      btn.title=text
      btn.setAttribute('aria-label',text)
      if(i===index)btn.setAttribute('aria-current','true')
      else btn.removeAttribute('aria-current')
    }
    original.alt=alt
    credit()
    say('#shutter b',solo?tr('按下快门','Take a shot'):next?tr('一起看照片','Reveal both'):tr('拍好，传给朋友','Take the first shot'))
    say('#recentre span',tr('回到中央','Centre'))
    say('#retake span',tr('重拍','Retake'))
    say('#camera-fault',tr('这张照片暂时打不开。请换一张，或收起相机继续走。','This photograph is unavailable. Try another or close the camera to keep walking.'))
    say('.camera-byline span',solo?tr('微光','Glimmer'):result?tr('两张相纸','Two prints'):name)
    say('#focus-limits',solo?tr('微光的取景已预设。只用图中风景，不调用设备相机。','Glimmer’s frame is preset. We use this photo, never your device camera.'):
      tr('同一台设备轮流取景。换图或收起相机就清空。','Take turns on this device. Change photos or close the camera to clear both shots.'))
    if(result){
      say('#frame-title',caption())
      const question=solo?tr('实线是你，虚线是我。是什么让你在这里停了下来？','The solid frame is yours, the dashed one mine. What caught your eye?'):
        tr('实线是第一张，虚线是第二张。指给对方看，刚才是什么吸引了你？','Solid for the first shot, dashed for the second. Show each other what caught your eye.')
      say('#camera-hint',showing?question:solo?memory():tr('先别说。猜猜看，对方想留住的是哪一个细节？','Before you say a word, can you guess what your friend wanted to keep?'))
      say('#lay-out span',showing?tr('再看两张相纸','See both prints'):tr('放回原图','Find both frames'))
      $('#lay-out').setAttribute('aria-pressed',String(showing))
      const tags=solo?[tr('你','You'),tr('微光','Glimmer')]:[tr('第一张','First shot'),tr('第二张','Second shot')]
      for(const [i,p] of [saved,second].entries()){
        $('b',sheets[i]).textContent=tags[i]
        $('img',sheets[i]).alt=tags[i]+' · '+alt+' '+description(p)
      }
      original.alt=alt+' '+tags[0]+' '+description(saved)+' '+tags[1]+' '+description(second)
      if(showing){
        const mark=tag=>{const span=document.createElement('span');span.textContent=tag;return span}
        $('.exposed',box).replaceChildren(...tags.map(mark))
      }
    }else if(phase!=='pass'){
      say('#frame-title',solo?tr('我拍好了。你想留住哪一角？','I’ve taken mine. What caught your eye?'):
        next?tr('这一次，你来取景。','Your turn to frame a shot.'):tr('你先拍，别让朋友看见。','You go first. Keep it a surprise.'))
      if(solo&&document.documentElement.lang==='zh-CN'){
        const title=$('#frame-title'),last=document.createElement('span')
        const [start,end]=title.textContent.split('。')
        last.textContent=end
        title.replaceChildren(start+'。',last)
      }
      say('#camera-hint',tr('轻点或拖动方框，再按快门。','Tap or drag the frame, then press the shutter.'))
      const tip=document.createElement('span')
      tip.textContent=tr('方向键取景，回车拍下。','Or use the arrow keys and Enter.')
      $('#camera-hint').append(tip)
      if(ready)say('#focus-position',description(active))
    }
  }
  function refocus(id){
    box.scrollTop=0
    $(id,box).focus({preventScroll:true})
  }
  function show(newPhase,renew=true){
    drag=null
    phase=newPhase
    box.dataset.phase=phase
    const pass=phase==='pass',result=phase==='result',before=phase==='choose'
    $('#pass-camera').hidden=!pass
    $('#composing').hidden=pass
    $('#camera-mode').hidden=!before
    $('.exposed').hidden=before
    $('#roll').hidden=!before&&!result
    $('#first-controls').hidden=result
    $('#after-shot').hidden=!result
    viewer.hidden=result&&!showing
    prints.hidden=!result||showing
    $('#our-frames').hidden=!result||!showing
    mask.hidden=pick.hidden=result||pass||!ready
    send.disabled=$('#recentre').disabled=!ready
    pick.disabled=result||pass||!ready
    say('#focus-position','')
    language()
    if(renew)refocus(pass?'#pass-title':result||!ready?'#frame-title':'#focus-pick')
    else if(ready&&before&&document.activeElement===$('#frame-title'))pick.focus({preventScroll:true})
    if(!pass)scrollRoll()
  }
  function hideFrames(){
    showing=false
    for(const e of [mask,...$('#our-frames').children,...sheets.map(s=>$('img',s))]){
      e.removeAttribute('style')
      if(e.localName==='img'){
        e.removeAttribute('src')
        e.alt=''
      }
    }
    say('#focus-position','')
    $('#lay-out').setAttribute('aria-pressed','false')
    original.alt=''
  }
  function start(){
    saved=null
    second=null
    hideFrames()
    point(.5,.5,false)
    show('choose')
  }
  async function select(i){
    if(phase==='second'||phase==='pass')return
    const n=++loadId
    index=wrapped(i)
    ready=false
    const fault=$('#camera-fault')
    fault.hidden=true
    stage.classList.add('camera-loading')
    // The whole photograph is shown. All revisions of the crop use its
    // natural aspect ratio, including after device rotation.
    viewer.style.setProperty('--format',index>=8?'1.333333':'1.5')
    original.src=thumbnails[index].firstElementChild.src
    start()
    try{
      await original.decode()
      if(n!==loadId||!box.open)return
      const aspect=original.naturalWidth/original.naturalHeight
      if(!(aspect>0))throw Error()
      viewer.style.setProperty('--format',String(aspect))
      sx=.48*Math.min(1,1/aspect)
      sy=.48*Math.min(1,aspect)
      ready=true
      stage.classList.remove('camera-loading')
      point(.5,.5,false)
      show('choose',false)
    }catch{
      if(n!==loadId||!box.open)return
      fault.hidden=false
    }finally{
      if(n===loadId)stage.classList.remove('camera-loading')
    }
  }
  function expose(){
    if(!ready||!box.open||(phase!=='choose'&&phase!=='second'))return
    voice(152,0,.045,.075,'triangle',.46)
    voice(439,.062,.118,.078,'triangle',.65)
    if(phase==='choose'){
      saved=active.slice()
      if(mode==='friend'){
        hideFrames()
        active=[.5,.5]
        show('pass')
        return
      }
      together.add(key())
      second=pos(cards[index][1],cards[index][2])
    }else second=active.slice()
    showing=false
    develop()
    show('result')
    for(const [i,k]of [392,587].entries())voice(k,.3+i*.22,1.08,.081)
  }
  function setMode(m){
    if(phase!=='choose')return
    if(m!==mode)together.clear()
    mode=m
    language()
    if(ready)pick.focus({preventScroll:true})
  }
  $('#with-light').addEventListener('click',()=>setMode('light'))
  $('#with-friend').addEventListener('click',()=>setMode('friend'))
  $('#pass-ready').addEventListener('click',()=>{
    if(phase!=='pass')return
    point(.5,.5,false)
    show('second')
    voice(392,0,.59,.06)
  })
  send.addEventListener('click',expose)
  function toggleFrames(){
    if(phase!=='result')return
    showing=!showing
    show('result',false)
    if(stage.getBoundingClientRect().top<0)stage.scrollIntoView({block:'nearest',behavior:'instant'})
    if(contacts.contains(document.activeElement))$('#lay-out').focus({preventScroll:true})
    voice(showing?523:440,0,.48,.064)
  }
  $('#lay-out').addEventListener('click',toggleFrames)
  $('#recentre').addEventListener('click',()=>{point(.5,.5);pick.focus({preventScroll:true})})
  $('#retake').addEventListener('click',start)
  $('#roll-left').addEventListener('click',()=>select(index-1))
  $('#roll-right').addEventListener('click',()=>select(index+1))
  contacts.addEventListener('keydown',e=>{
    if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
    const q=thumbnails.indexOf(e.target)
    if(q<0)return
    e.preventDefault()
    const n=e.key==='Home'?0:e.key==='End'?cards.length-1:wrapped(q+(e.key==='ArrowRight'?1:-1))
    thumbnails[n].focus()
  })
  function inPhoto(e){
    const a=pick.getBoundingClientRect()
    return [(e.clientX-a.left)/a.width,(e.clientY-a.top)/a.height]
  }
  function place(x,y){
    if(!drag||!ready||pick.disabled)return
    point(x+drag.dx,y+drag.dy,false)
  }
  function begin(x,y,id){
    if(!ready||pick.disabled)return
    // Drag inside the square without jumping to the grip point. A short tap
    // anywhere places the centre there instead.
    const inside=Math.abs(active[0]-x)<sx*.5&&Math.abs(active[1]-y)<sy*.5
    drag={id,x,y,dx:inside?active[0]-x:0,dy:inside?active[1]-y:0}
    if(!inside)place(x,y)
  }
  function end(x,y){
    if(!drag)return
    if(Math.hypot(x-drag.x,y-drag.y)<.012)point(x,y)
    else{place(x,y);say('#focus-position',description(active))}
    drag=null
  }
  pick.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    pick.setPointerCapture(e.pointerId)
    begin(...inPhoto(e),e.pointerId)
  })
  pick.addEventListener('pointermove',e=>{
    if(drag?.id===e.pointerId)place(...inPhoto(e))
  })
  pick.addEventListener('pointerup',e=>{
    if(drag?.id===e.pointerId)end(...inPhoto(e))
  })
  for(const name of ['pointercancel','lostpointercapture'])pick.addEventListener(name,e=>{
    if(drag?.id===e.pointerId)drag=null
  })
  pick.addEventListener('click',e=>{
    if(e.detail===0&&!e.pointerType)expose()
  })
  pick.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return
    const dir={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],Home:[0,0]}[e.key]
    if(!dir)return
    e.preventDefault()
    const v=e.shiftKey ? .09 : .024
    if(e.key==='Home')point(.5,.5)
    else point(active[0]+dir[0]*v,active[1]+dir[1]*v)
  })
  function open(source=null){
    if($('dialog[open]'))return
    prime()
    caller=source
    phase='choose'
    mode='light'
    box.showModal()
    const startAt=source?cards.findIndex(c=>c[0]===current()):0
    select(Math.max(0,startAt))
  }
  function close(){
    ++loadId
    ready=false
    drag=null
    saved=second=null
    together.clear()
    active=[.5,.5]
    hideFrames()
    box.close()
    original.removeAttribute('src')
    say('#camera-hint','')
    say('#frame-title','')
    say('.exposed','')
    if(caller?.isConnected)caller.focus({preventScroll:true})
    caller=null
    if(location.hash==='#two-frames'){
      try{history.replaceState(null,'',location.href.split('#')[0])}catch{/* local file */}
    }
  }
  $('#focus-close').addEventListener('click',close)
  box.addEventListener('cancel',e=>{e.preventDefault();close()})
  action('finder',e=>open(e.currentTarget))
  action('language',()=>{if(box.open)language()})
  window.addEventListener('blur',()=>{drag=null})
  window.addEventListener('resize',()=>{if(box.open)scrollRoll()})
  function entry(){
    if(location.hash==='#two-frames')open()
  }
  window.addEventListener('hashchange',entry)
  entry()
}
