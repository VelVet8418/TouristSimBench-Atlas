'use strict'

;(() => {
const $ = (q, parent = document) => parent.querySelector(q)
const all = (q, parent = document) => Array.from(parent.querySelectorAll(q))
const root = document.documentElement
const lang = () => root.lang === 'en'
const tr = (cn, en) => lang() ? en : cn
const reduce = matchMedia('(prefers-reduced-motion: reduce)')
const action = (name, fn) => all('[data-action="'+name+'"]').forEach(b => b.addEventListener('click', fn))
const put = (selector, value) => { $(selector).textContent = value }

// Both the site and the offline edition keep this story in volatile page memory.
// Preload each group together, so choosing a destination never requests just its photo.
const places = {
  market: {
    name:['函馆朝市','Morning market'], short:['朝市','Market'],
    scene:['摊贩撑起彩色的伞。','A canopy of colour.'],
    text:[
      ['伞把太阳剪成了好几种颜色。你在螃蟹摊前停下，我把傍晚的猜想写在车票背面。','The umbrellas cut the sunlight into colours. While you pause by the crabs, I write my guess on the back of a ticket.'],
      ['你看这碗里的鱼卵，像不像夜里一盏盏亮起来的灯？先别翻车票，等天黑。','Each bead of roe catches the light. Will the city shine like this tonight? Leave the ticket folded until dusk.']
    ],
    photo:[['彩伞下的海鲜摊和朝市街道','Colourful parasols over seafood stalls'],['一碗海胆、鱼卵和贝肉','A seafood bowl with sea urchin, roe and scallops']],
    next:[['走近摊位','Step closer'],['回到街上','Back to the street']]
  },
  slope: {
    name:['八幡坂','Hachiman-zaka'],short:['坡道','Slope'],
    scene:['路的尽头是海。','The road runs down to the sea.'],
    text:[
      ['在这条坡道上，走一步，海就大一点。我在你身后悄悄折好车票，里面有我对傍晚的猜想。','With every step down the hill, the sea gets a little bigger. Behind you I fold my ticket. My guess for tonight is inside.'],
      ['同一条路，换个季节。树叶落了，海还是那片海。要是换个季节来，你还会做同样的选择吗？','Another season on the same street. Fewer leaves, the same sea. Would you choose the same walk in autumn?']
    ],
    photo:[['盛夏，从八幡坂的林荫间看向函馆港','Summer foliage framing Hakodate Port from Hachiman-zaka'],['深秋的八幡坂与远处的港湾','The port seen down Hachiman-zaka in late autumn']],
    next:[['换到深秋','Visit in autumn'],['回到盛夏','Return to summer']]
  },
  summit: {
    name:['函馆山','Mt. Hakodate'],short:['山顶','Summit'],
    scene:['两片海，夹着一座发光的城。','A city of light between two seas.'],
    text:[
      ['从这里看，所有人的去向都汇成了一片光。你能从那片光里，认出早晨走过的路吗？','Up here, everyone’s journeys blend into one field of light. Can you pick out the road you took this morning?'],
      ['等到整座城亮起来，街道就像一条条金线。我们站得这样高，还是看不出每个人要去哪里。','Street by street, the city turns to gold thread. Even from here we can’t tell where each traveller is going.']
    ],
    photo:[['函馆山远眺雪后的市街与两侧海岸','Snowy streets and two coastlines from Mt. Hakodate'],['函馆山深夜长曝光的灯海','A long exposure of the lights below Mt. Hakodate']],
    next:[['等到更深的夜','Stay until dark'],['回看蓝调时刻','Return to blue hour']]
  },
  harbor: {
    name:['金森红砖仓库','Kanemori warehouses'],short:['港边','Harbour'],
    scene:['仓库的灯，落在水里。','Warehouse lights fall on the water.'],
    text:[
      ['这里离山顶很近，却看不见整座城。靠近一点，你能看到灯影随着水波散开。','The summit is close, but we’ve lost the wide view. Come closer and watch a single reflection break into ripples.'],
      ['绕过这排红砖墙，路灯亮了。人在山上只看得到一个光点，在这里却能走进它。','Around the brick wall, the streetlights come on. From the summit this would be a single point of light. Here we can walk right into it.']
    ],
    photo:[['金森红砖仓库之间的水道与灯影','Light reflected on the canal between the Kanemori warehouses'],['沿街亮起暖色轮廓灯的红砖仓库','Warm lights trace the rooflines of the red brick warehouses']],
    next:[['沿着码头走','Walk along the quay'],['回看水面','Look back at the water']]
  }
}
const credits = {
  "market-1": [
    "663highland",
    "https://commons.wikimedia.org/wiki/File:Hakodate_Asaichi_Hokkaido_Japan02s3.jpg",
    "CC BY 2.5",
    "by/2.5",
    "2012"
  ],
  "market-2": [
    "663highland",
    "https://commons.wikimedia.org/wiki/File:Hakodate_Asaichi_Hokkaido_Japan10bs.jpg",
    "CC BY 2.5",
    "by/2.5",
    "2012"
  ],
  "slope-1": [
    "くろふね",
    "https://commons.wikimedia.org/wiki/File:%E5%85%AB%E5%B9%A1%E5%9D%82%E3%81%8B%E3%82%89%E3%81%AE%E9%A2%A8%E6%99%AF20210723-IMG_5054.jpg",
    "CC BY 4.0",
    "by/4.0",
    "2021"
  ],
  "slope-2": [
    "くろふね",
    "https://commons.wikimedia.org/wiki/File:%E5%85%AB%E5%B9%A1%E5%9D%82%E3%81%8B%E3%82%89%E3%81%AE%E9%A2%A8%E6%99%AF20191102-IMG_6621.jpg",
    "CC BY 4.0",
    "by/4.0",
    "2019"
  ],
  "summit-1": [
    "洞内定晴",
    "https://commons.wikimedia.org/wiki/File:Hokkaido_Hakodate_night_view_xl.jpg",
    "CC BY 4.0",
    "by/4.0",
    ""
  ],
  "summit-2": [
    "MaedaAkihiko",
    "https://commons.wikimedia.org/wiki/File:Mount-Hakodate_Night-view.jpg",
    "CC BY-SA 4.0",
    "by-sa/4.0",
    "2022"
  ],
  "harbor-1": [
    "掬茶",
    "https://commons.wikimedia.org/wiki/File:Hakodate_Kanemori_Red_Brick_Warehouse_20231223b.jpg",
    "CC BY-SA 4.0",
    "by-sa/4.0",
    "2023"
  ],
  "harbor-2": [
    "663highland",
    "https://commons.wikimedia.org/wiki/File:Kanemori_Red_Brick_Warehouse_Hakodate_Hokkaido_pref_Japan12s5.jpg",
    "CC BY 2.5",
    "by/2.5",
    "2012"
  ]
}
const t = pair => pair[Number(lang())]
const story = {step:0,first:null,last:null,forecast:null,frame:0,amount:58}
const art = Object.fromEntries(all('[data-place]').map(b => [b.dataset.place, $('img', b)]))
const bank = Object.create(null)
const quayNight = new Image()
const endings = {
  'market-summit':{
    diary:['你说像不像早晨那碗鱼卵？我猜中了山顶，却猜不到你在看哪盏灯。','Like the roe in our breakfast bowl. I guessed the summit. Which light caught your eye?'],
    card:['早晨的一碗星星，夜里盛满了整座城。','This morning, a bowl of stars. Tonight, a whole city.']
  },
  'market-harbor':{
    diary:['我猜的是山顶。还好跟你来了，水里也有一碗摇晃的星星。','I guessed the summit. I’d have missed this bowl of stars rocking on the water.'],
    card:['港湾晃了晃，又盛出一碗星星。','The harbour rocked and served us a bowl of stars.']
  },
  'slope-summit':{
    diary:['早晨，路的尽头是海。到了山顶才看清，城的两边都是。','Our street led to the sea. From up here I can see the sea on both sides of town.'],
    card:['走到山顶才发现，两边都是海。','At the top, we found the sea on both sides.']
  },
  'slope-harbor':{
    diary:['我猜到了港口。却没猜到，走了这么远，你还会回头找那条坡道。','I guessed the harbour. I didn’t know you’d turn back to look for that hill.'],
    card:['早晨沿坡望海，傍晚在海边回望。','Downhill we looked for the sea. At dusk we looked back.']
  }
}
const ending=()=>endings[story.first+'-'+story.last]
function loadPhotographs(){
  if (bank['market-1']) return
  quayNight.fetchPriority='low'
  quayNight.src='assets/art/quay.webp'
  for (const key of Object.keys(credits)) {
    const img = new Image()
    img.decoding = 'async'
    img.fetchPriority = 'low'
    img.src = 'assets/photos/'+key+'.webp'
    bank[key] = img
  }
}
if ('IntersectionObserver' in window) {
  const near = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting) {loadPhotographs(); near.disconnect()}
  }, {rootMargin:'45% 0px'})
  near.observe($('#journey'))
} else loadPhotographs()
const lens = $('#lens'), scrubber = $('#develop')
function develop(number, animate=false) {
  story.amount=number
  scrubber.value=number
  scrubber.setAttribute('aria-valuetext',tr('实景 '+number+'%',number+'% photograph'))
  lens.style.setProperty('--reveal',number+'%')
  lens.dataset.limit = String(number === 0 || number === 100)
  lens.classList.remove('is-developing')
  if (animate && !reduce.matches) {
    void lens.offsetWidth
    lens.classList.add('is-developing')
  }
}
scrubber.addEventListener('input',e=>develop(+e.target.value))
// WebKit treats arrow keys on an RTL range differently. Move the visible edge with the key.
scrubber.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return
  e.preventDefault()
  develop(Math.min(100,Math.max(0,+scrubber.value+(e.key==='ArrowLeft'?1:-1))))
})
action('drawing',()=>develop(0))
action('reality',()=>develop(100))
function citation(label,href){
  const a=document.createElement('a')
  a.href=href
  a.textContent=label
  a.target='_blank'
  a.rel='noopener noreferrer'
  return a
}
function viewStop(reveal=false) {
  loadPhotographs()
  const stop=story.step===1 ? story.first : story.last
  const place=places[stop], frame=story.frame, key=stop+'-'+(frame+1)
  const image=bank[key]
  image.alt=t(place.photo[frame])
  const [author,url,license,code,year]=credits[key]
  const credit=$('#credit')
  credit.replaceChildren(
    tr('摄影 ','Photo '),citation(author,url),' · ',
    citation(license,'https://creativecommons.org/licenses/'+code+'/'),
    year ? ' · '+year : '',tr(' · 已缩放与转码',' · Resized and converted')
  )
  if(key==='summit-1')credit.append(' · ',citation('FIND/47','https://search.find47.jp/ja/i/iLKeL'))
  lens.classList.add('loading')
  $('.plate-back').replaceChildren(image)
  const ready=()=>{
    if(image.parentElement!==$('.plate-back'))return
    lens.classList.remove('loading')
    develop(story.amount,reveal)
  }
  image.decode().then(ready).catch(()=>{
    if(image.parentElement===$('.plate-back'))note(tr('照片暂时没能打开，仍可继续旅程。','Photo unavailable. You can keep walking.'))
  })
  $('.plate-front').replaceChildren(art[stop].cloneNode())
  put('#voice',t(place.text[frame]))
  put('#photo-change',t(place.next[frame]))
  put('.next-photo .counter',(frame+1)+' / 2')
  develop(story.amount,false)
}
action('exposure',()=>{
  story.frame=1-story.frame
  story.amount=100
  viewStop()
  if(!reduce.matches) $('.plate-back').animate([{opacity:.25},{opacity:1}],{duration:520})
  tone('page')
})
function setStage(refocus=false) {
  const {step,first,last,forecast}=story
  const choose=step===0||step===2
  const atStop=step===1||step===3
  const morning=step<2
  const final=step===4
  const aligns=forecast===last
  $('#itinerary').dataset.view=choose?'pick':atStop?'stop':'card'
  $('.walkers').style.setProperty('--offset', (step*25)+'%')
  const place=places[morning?first:last]
  const times=['07:40','08:00','17:10','18:00','20:30']
  const labels=[['出发','Depart'],['抵达','Arrive'],['选择','Choose'],['相遇','Arrive'],['回信','Postcard']]
  put('#step',times[step]+'  /  '+t(labels[step]))
  $('#choices').hidden=!choose
  $('#arrival').hidden=!atStop
  $('#souvenir').hidden=!final
  $('.skip-on').hidden=final
  $('[data-action=back]').hidden=step===0
  $('[data-action=restart]').hidden=step<2
  const title=$('#walk-title'),intro=$('#walk-intro')
  if(choose){
    all('.print').forEach(b=>{b.hidden=(['market','slope'].includes(b.dataset.place)!==morning)})
    title.textContent=morning ? tr('天刚亮，先去哪儿？','Where do we start?') : tr('天色渐暗，去哪里等灯亮？','Where do we wait for the lights?')
    intro.textContent=morning
      ? tr('我叫微光，是你的模拟旅伴。你选第一站，我来猜傍晚我们会在哪儿碰面。','I’m Glimmer, your simulated companion. Pick a first stop and I’ll guess where we’ll meet this evening.')
      : tr('早晨，我们一起去过'+t(places[first].name)+'。我的预测还封在车票里。现在，轮到你决定了。','We started at '+t(places[first].name)+'. My guess is sealed inside the ticket. Now it’s up to you.')
  }else if(atStop){
    title.textContent=t(place.name)
    intro.textContent=t(place.scene)
    put('#advance',morning?tr('走到傍晚','Walk on to dusk'):tr('拆开车票','Open the ticket'))
    $('#sealed b').textContent=morning?tr('傍晚见','See you at dusk'):tr('我们到了','We’ve arrived')
    $('#sealed div>span').textContent=morning?tr('预测已封好 · 抵达后拆开','Prediction sealed · Open on arrival'):tr('早晨的预测还在这里','My morning guess is still inside')
    viewStop(refocus)
  }else{
    title.textContent=aligns?tr('这一次，我们想到了一起。','This time, we thought alike.'):tr('我猜错了。幸好跟着你走了。','I guessed wrong. I’m glad I followed you.')
    intro.textContent=tr('从'+t(places[first].name)+'到'+t(places[last].name)+'，这是我们一起走过的函馆。','From '+t(places[first].name)+' to '+t(places[last].name)+', this was our day in Hakodate.')
    put('#forecast',tr('我猜，你会'+(forecast==='summit'?'去山顶。':'留在港边。'),forecast==='summit'?'I guessed the summit.':'I guessed the harbour.'))
    const direction=forecast==='summit'?tr('上山','the summit'):tr('去港边','the harbour')
    put('#explanation',tr('只因为早晨你选了'+t(places[first].short)+'，我就给“'+direction+'”分了 80% 的概率。你最后选了'+t(places[last].short)+'，这张票的 Brier 损失是 '+(aligns?'0.04':'0.64')+'。',
      'Just because you chose the '+t(places[first].short).toLowerCase()+', I gave '+direction+' an 80% chance. You chose the '+t(places[last].short).toLowerCase()+'. This ticket’s Brier loss is '+(aligns?'0.04.':'0.64.')))
    renderPostcard()
  }
  refreshTicket()
  if(refocus){
    const lane=$('#itinerary')
    lane.classList.remove('refresh')
    void lane.offsetWidth
    lane.classList.add('refresh')
    title.focus({preventScroll:true})
    const top=lane.getBoundingClientRect().top
    const mast=$('.ribbon').offsetHeight
    // Stop a previous chapter scroll before the new buttons become interactive.
    // WebKit can otherwise finish the old animation after the scene has changed.
    const target=(top<mast+35 || top>mast+120)?Math.max(0,scrollY+top-mast-44):scrollY
    window.scrollTo({top:target,behavior:'instant'})
  }
}
function move(step){
  story.step=step
  story.frame=0
  story.amount=58
  if(step===0){story.first=null;story.forecast=null;clearInscription()}
  if(step<3)story.last=null
  setStage(true)
  const spot=step<=1?story.first:story.last
  tone(step===4?'open':spot||'page')
}
all('.print').forEach(button=>button.addEventListener('click',()=>{
  const stop=button.dataset.place
  if(story.step===0){
    story.first=stop
    // The rule makes its prediction now. No evening response is known here.
    story.forecast=stop==='market'?'summit':'harbor'
    move(1)
  }else if(story.step===2){
    if(story.first+'-'+stop!==writtenFor)clearInscription()
    story.last=stop
    move(3)
  }
}))
action('advance',()=>{if(story.step===1||story.step===3)move(story.step+1)})
action('back',()=>move(Math.max(0,story.step-1)))
action('restart',()=>move(0))

// A 1,800 pixel keepsake, using only original illustrations. No photo or choice is sent anywhere.
const postcard=$('#postcard')
const dialog=$('#post-view')
const inscription=$('#inscription'), proof=$('#post-preview')
let pendingPost=Promise.resolve(), sequence=0, localSheet, writtenFor='', paintWords
function clearInscription(){
  writtenFor=''
  inscription.value=''
  paintWords=null
  for(const c of [postcard,proof])c.getContext('2d').clearRect(0,0,c.width,c.height)
  for(const c of [postcard,proof])c.setAttribute('aria-label',tr('函馆明信片','Hakodate postcard'))
}
inscription.addEventListener('input',()=>{
  writtenFor=story.first+'-'+story.last
  paintWords?.()
})
inscription.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();inscription.blur();$('[data-action=save]',dialog).focus()}
})
action('clear',()=>{
  inscription.value=''
  paintWords?.()
  inscription.focus()
})
const postKeys=['market','slope','summit','harbor']
function getSheet() {
  if(localSheet) return localSheet
  localSheet=new Promise((resolve,reject)=>{
    const script=document.createElement('script')
    script.src='assets/art/offline.js'
    script.onload=async()=>{
      const img=new Image()
      img.src=window.atlasProof
      try {await img.decode(); resolve(img)} catch(err){reject(err)}
    }
    script.onerror=reject
    document.head.append(script)
  })
  return localSheet
}
function renderPostcard() {
  paintWords=null
  const id=++sequence
  const {first,last}=story
  const useSheet=location.protocol==='file:'
  const provided = useSheet ? getSheet() : Promise.all(postKeys.map(key=>art[key].decode()))
  pendingPost=Promise.all([document.fonts.ready,provided]).then(([,sheet])=>{
    if(id!==sequence || story.step!==4) return
    const ctx=postcard.getContext('2d')
    const ink='#18384b',green='#186562',red='#a3422a',cream='#fffaf0'
    const S='Atlas, "Microsoft YaHei", sans-serif', B='Journal, Mincho, "Songti SC", serif'
    function type(words,x,y,style,color=ink,align='left'){
      ctx.fillStyle=color;ctx.font=style;ctx.textAlign=align;ctx.textBaseline='middle'
      ctx.fillText(words,x,y)
    }
    function line(points,color=ink,width=2) {
      ctx.strokeStyle=color;ctx.lineWidth=width;ctx.beginPath()
      for(const [x,y] of points)ctx.lineTo(x,y)
      ctx.stroke()
    }
    function ring(x,y,r,c=red,l=3) {
      ctx.strokeStyle=c;ctx.lineWidth=l;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.stroke()
    }
    function compass(x,y,r) {
      ctx.save()
      ctx.translate(x,y);ctx.fillStyle=red;ctx.beginPath()
      for(let j=0;j<8;j++){
        const q=(j%2?.31:1)*r
        ctx.lineTo(q*Math.cos(j*Math.PI/4),q*Math.sin(j*Math.PI/4))
      }
      ctx.closePath();ctx.fill();ctx.restore()
    }
    function draw(key,x) {
      const i=postKeys.indexOf(key)
      if(useSheet) ctx.drawImage(sheet,(i%2)*832,Math.floor(i/2)*520,832,520,x,267,794,496)
      else ctx.drawImage(art[key],x,267,794,496)
    }
    function mark(x,y,kind){
      ctx.save();ctx.translate(x,y);ctx.rotate(-.22);ctx.globalAlpha=.92
      ring(0,0,111,red,4);ring(0,0,101,red,2);ring(0,0,69,red,1.6)
      type('HAKODATE',0,-83,'680 21px '+S,red,'center')
      type('HOKKAIDO',0,85,'650 19px '+S,red,'center')
      type('41° 45′ N',0,42,'640 17px '+S,red,'center')
      compass(-86,0,10);compass(86,0,10);compass(25,-33,10)
      if(kind==='summit') {
        line([[-49,12],[-15,-32],[1,-13],[14,-23],[48,12],[-49,12]],red,4)
        line([[-24,-19],[-15,-14],[-8,-21]],red,3)
      }else{
        line([[-42,1],[-31,14],[26,14],[41,1],[-42,1]],red,3)
        line([[-21,1],[-13,-23],[3,-23],[9,1]],red,3)
        line([[14,-26],[14,0]],red,3)
      }
      for(let j=0;j<5;j++)line([[-80-j*14,23],[-63-j*14,20],[-48-j*14,24]],red,2.2)
      ctx.restore()
    }
    ctx.fillStyle='#f7efde';ctx.fillRect(0,0,1800,1190)
    const tint=ctx.createLinearGradient(0,15,1600,1140)
    tint.addColorStop(0,'#f9f1e4');tint.addColorStop(.5,'#fff9ea');tint.addColorStop(1,'#f3ebda')
    ctx.fillStyle=tint;ctx.fillRect(0,0,1800,1190)
    ctx.strokeStyle='#ccbea5';ctx.lineWidth=2;ctx.strokeRect(37,37,1726,1116)
    type(tr('函馆一日','One day in Hakodate'),92,148,'520 '+(lang()?91:100)+'px '+B)
    type(tr('A DAY IN HAKODATE   /   JAPAN','HOKKAIDO   /   JAPAN'),1693,109,'610 28px '+S,green,'right')
    type('41°45′ N    140°42′ E',1693,161,'500 30px '+S,green,'right')
    line([[96,221],[1704,221]],'#b3a993')
    draw(first,88);draw(last,918)
    for(const [x,clock,key] of [[92,'08:00',first],[924,'18:00',last]]){
      type(clock,x,845,'570 31px '+S,green)
      line([[x+120,845],[x+179,845]],green,2.5)
      type(t(places[key].name),x+204,842,'520 '+(lang()?45:51)+'px '+B)
    }
    line([[96,926],[1699,926]],'#b3a993')
    // Keep the type area blank until the overprint. The caption stays in the canvas or in the visitor’s PNG.
    type('TouristSimBench    /    Silicon Tourists',94,1087,'650 29px '+S)
    type('© TouristSimBench   ·   Personal souvenir',834,1087,'510 22px '+S,green)
    ctx.fillStyle=cream
    mark(1547,1000,last)
    const paper=ctx.getImageData(69,934,1260,109)
    inscription.placeholder=t(ending().card)
    paintWords=()=>{
      const phrase=inscription.value.trim()||t(ending().card)
      ctx.putImageData(paper,69,934)
      ctx.save()
      ctx.font='510 43px '+B
      const size=Math.min(43,Math.floor(43*1196/Math.max(1,ctx.measureText(phrase).width)))
      ctx.fillStyle=ink;ctx.font='510 '+Math.max(18,size)+'px '+B
      ctx.textBaseline='middle';ctx.textAlign='left'
      ctx.fillText(phrase,95,988,1196)
      ctx.restore()
      proof.getContext('2d').drawImage(postcard,0,0)
      const description=tr('函馆一日','A day in Hakodate')+' · '+t(places[first].name)+' → '+t(places[last].name)+' · '+phrase
      proof.setAttribute('aria-label',description)
      postcard.setAttribute('aria-label',description)
      $('.erase').disabled=!inscription.value
    }
    paintWords()
  }).catch(()=>{
    note(tr('明信片图片未能载入，请保持页面文件夹完整。','Keep the website files together so the postcard can load.'))
  })
  return pendingPost
}
action('peek',async()=>{
  await pendingPost
  if(!paintWords||story.step!==4)return
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
})
action('close',()=>dialog.close())
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()})
action('save',async()=>{
  await pendingPost
  if(!paintWords||story.step!==4)return
  const link=document.createElement('a')
  link.download='Hakodate-'+story.first+'-'+story.last+(lang()?'-en':'-zh')+'.png'
  link.href=postcard.toDataURL('image/png')
  link.click()
})

// A visitor may offer one of four routes. Nothing typed is read here.
// The four short labels are for surprise, not secrecy. A fragment stays off HTTP requests.
const tickets = new Map([
  ['41',['market','summit']], ['72',['market','harbor']],
  ['54',['slope','summit']], ['36',['slope','harbor']]
])
function readTicket(){
  const parts=/^#ticket-(\d\d)$/.exec(location.hash)
  return parts && tickets.get(parts[1]) || null
}
let companion=readTicket()
const offer=$('#offer'), lightbox=$('#lightbox'), inviteLink=$('#invite-link')
const lit=$('#lit'), align=$('#align')
let lamp=null, lampFrame=0, offerVersion=0, publication=0
function refreshTicket(){
  $('.question:not(.greeting)').hidden=!!companion
  $('.greeting').hidden=!companion
  $('#held').hidden=!companion || story.step!==0
  $('#together').hidden=!companion || story.step!==4
  publication++
  if(lamp){
    lamp=null
    grip=null
    put('.light-space','')
    cancelAnimationFrame(lampFrame)
    lit.getContext('2d').clearRect(0,0,lit.width,lit.height)
    lit.setAttribute('aria-label',tr('两张函馆同行票','Two tickets for Hakodate'))
    put('#light-result','')
  }
}
function detachCode(){
  if(readTicket()){
    try {history.replaceState(null,'',location.href.split('#')[0])} catch { /* Local file. */ }
  }
}
function rowText(route,small=false){
  return route.map(stop=>t(places[stop][small?'short':'name'])).join(' → ')
}
function ticketCode(first,last){
  for(const [code,stops] of tickets){
    if(stops[0]===first && stops[1]===last)return code
  }
}
action('offer',()=>{
  const code=ticketCode(story.first,story.last)
  if(!code||story.step!==4||offer.open)return
  put('#posted-from',t(places[story.first].short))
  put('#posted-to',t(places[story.last].short))
  inviteLink.value='https://velvet8418.github.io/TouristSimBench-Atlas/'+(lang()?'?lang=en':'')+'#ticket-'+code
  put('#copy-status','')
  offerVersion++
  offer.showModal()
  offer.scrollTop=0
})
inviteLink.addEventListener('click',()=>inviteLink.select())
action('copy-ticket',async()=>{
  if(!offer.open||!inviteLink.value)return
  const v=offerVersion
  try{
    await navigator.clipboard.writeText(inviteLink.value)
    if(offer.open&&v===offerVersion)put('#copy-status',tr('同行票链接已复制。','Ticket link copied.'))
  }catch{
    if(!offer.open||v!==offerVersion)return
    inviteLink.focus()
    inviteLink.select()
    put('#copy-status',tr('已选中链接，请手动复制。','Link selected. Copy it manually.'))
  }
})
function cleanOffer(){
  offerVersion++
  inviteLink.value=''
  for(const id of ['#posted-from','#posted-to','#copy-status'])put(id,'')
}
offer.addEventListener('close',()=>{if(!offer.open)cleanOffer()})
action('close-offer',()=>offer.close())
action('close-light',()=>lightbox.close())
for(const popup of [offer,lightbox])popup.addEventListener('click',e=>{if(e.target===popup)popup.close()})
action('pass-ticket',()=>{
  if(!offer.open||story.step!==4)return
  offer.close()
  cleanOffer()
  detachCode()
  companion=[story.first,story.last]
  for(const id of ['#forecast','#explanation','#credit','#voice','#photo-change'])put(id,'')
  $('.plate-back').replaceChildren()
  $('.plate-front').replaceChildren()
  inscription.placeholder=''
  move(0)
})
action('forget',()=>{
  detachCode()
  companion=null
  setStage(true)
})
addEventListener('hashchange',()=>{
  const incoming=readTicket()
  if(!incoming || companion===incoming)return
  if(lightbox.open)lightbox.close()
  if(offer.open)offer.close()
  companion=incoming
  refreshTicket()
})

function meeting(a,b){
  const am=a[0]===b[0],pm=a[1]===b[1]
  const stops=[am?a[0]:null,pm?a[1]:null].filter(Boolean)
  let title,lines
  if(am&&pm){
    title=tr('早晚，都在一起','Together at both stops')
    lines=tr(['两张票叠在一起，','光从同样的两个小孔里透出来。'],
             ['Two tickets, held together.','Light pours through the same two holes.'])
  }else if(am){
    title=tr('一起出发，各看一盏灯','The same morning, two evenings')
    lines=tr(['早晨并肩出发。入夜，一人看万家灯火，','一人看它们在水里晃。'],
             ['At dusk, one of us saw the city lights.','The other saw them sway on the water.'])
  }else if(pm){
    title=tr('在傍晚相遇','We met at dusk')
    lines=tr(['一个从朝市来，一个从坡上来。','天一暗，两张票盖上了同一枚章。'],
             ['One from the market, one down the hill.','At dusk, the same stamp on both tickets.'])
  }else{
    title=tr('不同的路，同一座城','Two paths, one city')
    lines=tr(['一个人站在山上数灯，','另一个人，正从灯下走过。'],
             ['One of us counted lights from the summit.','The other walked beneath one.'])
  }
  const summary=stops.length ? tr('同站 · ','Shared · ')+rowText(stops) : tr('两站都不同','No stops in common')
  return {stops,summary,title,lines}
}

// Paint two separately punched paper tickets. Their holes only light up when registered.
// All pictures here are original prints from the atlas. No photographs enter the PNG.
function proofTickets(own,peer,context,sheet){
  const result=meeting(own,peer)
  const W=1440,H=1720,tw=1320,th=536
  const ink='#122f42',warm='#b34125',cool='#076a6b',gold='#ffcf87',white='#fff8e9'
  const face='Atlas, "Microsoft YaHei", sans-serif',book='Journal, Mincho, "Songti SC", serif'
  const names=[tr('你','You'),tr('朋友','Friend')]
  const night=document.createElement('canvas')
  let c=context
  function layer(target){
    const cv=target||document.createElement('canvas')
    cv.width=target?W:tw
    cv.height=target?H:th
    c=cv.getContext('2d')
    return cv
  }
  function type(text,x,y,size,col=ink,style=book,align='center',width=W){
    c.fillStyle=col;c.font=(style===face?'650 ':'530 ')+size+'px '+style
    c.textAlign=align;c.textBaseline='middle'
    c.fillText(text,x,y,width)
  }
  function dot(x,y,r,col,stroke=null,wt=1){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2)
    if(col){c.fillStyle=col;c.fill()}
    if(stroke){c.strokeStyle=stroke;c.lineWidth=wt;c.stroke()}
  }
  function line(x1,y1,x2,y2,col,wt=2){
    c.beginPath();c.moveTo(x1,y1);c.lineTo(x2,y2)
    c.strokeStyle=col;c.lineWidth=wt;c.stroke()
  }
  function star(x,y,s,col){
    c.beginPath()
    for(let j=0;j<8;j++){
      const a=j*Math.PI/4,r=j%2===0?s:.26*s
      c.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*1.22)
    }
    c.closePath();c.fillStyle=col;c.fill()
  }
  function artAt(stop,x,y,w,h){
    const i=postKeys.indexOf(stop)
    if(sheet)c.drawImage(sheet,(i%2)*832,Math.floor(i/2)*520,832,520,x,y,w,h)
    else c.drawImage(art[stop],x,y,w,h)
  }
  function background(){
    layer(night)
    artAt('summit',0,124,W,900)
    artAt('harbor',0,836,W,900)
    const dark=c.createLinearGradient(0,0,0,H)
    for(const [v,z] of [[0,'#051729f7'],[.075,'#061b34ff'],[.19,'#092347b8'],[.29,'#03152ecc'],[.38,'#0c214788'],[.48,'#0d2843f6'],[.49,'#112844fa'],[.65,'#0d233c9e'],[.75,'#0b233ddf'],[1,'#061b33ff']])dark.addColorStop(v,z)
    c.fillStyle=dark;c.fillRect(0,0,W,H)
    for(let i=0;i<247;i++){
      const x=(i*301.371)%W,y=((i+17)*197.673)%H
      if(y>610&&y<1360)continue
      if(i%13===0)star(x,y,7,'#ffeeae91')
      else dot(x,y,1+i%4*.43,'#fffbed83')
    }
    c.strokeStyle='#efcf965f';c.lineWidth=2;c.strokeRect(25,25,W-50,H-50)
    star(87,85,15,gold)
    type('TouristSimBench',124,85,38,white,face,'left')
    type('HAKODATE    /    JAPAN',1360,85,31,gold,face,'right')
    line(77,140,1363,140,'#e7e0ce60')
    line(77,1584,1363,1584,'#e7e0ce60')
    type('© TouristSimBench    /    Silicon Tourists',79,1641,28,white,face,'left')
    type(tr('函馆同行票　·　双人纪念','TICKETS FOR TWO'),1363,1641,31,gold,lang()?face:book,'right')
    for(const [n,stops] of [own,peer].entries()){
      const y=n?1514:209
      const col=n?'#94ffed':'#ffb688'
      c.save();if(n)c.setLineDash([15,10])
      line(90,y,183,y,col,8);c.restore()
      type(names[n],212,y,49,col,book,'left')
      type(rowText(stops),1350,y,49,white,book,'right',930)
    }
  }
  const pins={market:[487,194],slope:[487,382],summit:[833,194],harbor:[833,382]}
  function paper(choice,role){
    const card=layer()
    const tint=role===1?'#e2f0e5':'#fff5df'
    // Scalloped stock, including a deeper semicircular notch on each side.
    c.fillStyle=tint;c.fillRect(0,0,tw,th)
    c.globalCompositeOperation='destination-out'
    for(const x of [0,tw]){
      for(let y=2;y<=th;y+=19)dot(x,y,6.2,'black')
      dot(x,th/2,29,'black')
    }
    c.globalCompositeOperation='source-over'
    c.strokeStyle=role===1?'#559492':'#af724e';c.lineWidth=2
    c.strokeRect(45,21,1230,494)
    type('08:00',82,71,36,ink,face,'left')
    type('18:00',1238,71,36,ink,face,'right')
    type('H K D    /    4 1 ° 4 5 ′   N',660,70,27,role===1?cool:warm,face)
    line(227,71,453,71,'#948974');line(867,71,1093,71,'#948974')
    for(const [stop,[x,y]] of Object.entries(pins)){
      const left=x<660
      const sx=left?79:1036
      c.fillStyle='#fdfbf1'
      c.fillRect(sx-7,y-72,219,144)
      artAt(stop,sx,y-64,205,128)
      c.strokeStyle='#162b3946';c.lineWidth=2;c.strokeRect(sx,y-64,205,128)
      type(t(places[stop].short),left?366:954,y,lang()?43:49,ink,book,'center',151)
      const on=choice.includes(stop)
      dot(x,y,34,null,on?role===1?cool:warm:'#b6ae9e',on?6:2)
      if(!on)dot(x,y,7,'#998e797d')
    }
    line(79,482,499,482,'#a8987b');line(821,482,1241,482,'#a8987b')
    type(role===2?'01   +   02':role===1?'02     /     02':'01     /     02',660,481,30,role===1?cool:warm,face)
    return card
  }
  function connect(stops,col,yOff,dash){
    const [x,y]=pins[stops[0]],[u,v]=pins[stops[1]]
    c.save()
    c.strokeStyle=col;c.lineCap='round';c.lineWidth=11
    if(dash)c.setLineDash([12,21])
    c.beginPath();c.moveTo(x+34,y+yOff)
    c.bezierCurveTo(x+145,y+yOff,u-145,v+yOff,u-34,v+yOff)
    c.stroke();c.restore()
  }
  function punch(stops,role){
    const base=paper(stops,role)
    const col=role?cool:warm
    connect(stops,col,0,role)
    for(const k of stops){
      const [x,y]=pins[k]
      dot(x,y,24,'#0a2537')
      dot(x,y,19,null,'#ffffff46',2)
    }
    return base
  }
  function stack(){
    const base=paper([],2)
    const same=result.stops.length===2
    connect(own,warm,same?-10:0,false)
    connect(peer,cool,same?10:0,true)
    for(const k of new Set(own.concat(peer))){
      const [x,y]=pins[k]
      if(result.stops.includes(k)){
        dot(x,y,36,ink)
        dot(x,y,29,'#f89c44')
        const light=c.createRadialGradient(x,y,1,x,y,83)
        light.addColorStop(0,'#fffef5');light.addColorStop(.23,'#fff2a6')
        light.addColorStop(.53,'#ffba3399');light.addColorStop(1,'#ffd52800')
        dot(x,y,83,light);star(x,y,45,'#fffef1')
      }else{
        const col=own.includes(k)?warm:cool
        dot(x,y,34,'#fff2da',col,6)
        dot(x,y,23,col)
      }
    }
    return base
  }
  background()
  const a=punch(own,0),b=punch(peer,1),joined=stack()
  c=context
  function stamp(slip,y){
    c.save()
    c.shadowColor='#0310238a';c.shadowBlur=25;c.shadowOffsetY=12
    c.drawImage(slip,60,Math.round(y));c.restore()
  }
  function draw(percent){
    c.save()
    c.drawImage(night,0,0)
    const k=percent/100
    const alpha=Math.max(0,(k-.91)/.09)
    const words=Math.min(1,Math.max(0,(k-.73)/.27))
    if(k<1){
      stamp(b,913-321*k)
      stamp(a,271+321*k)
    }
    if(alpha>0){
      c.globalAlpha=Math.min(1,alpha)
      stamp(joined,592)
    }
    if(words>0){
      c.globalAlpha=words
      type(result.title,720,381,lang()?76:80,white,book,'center',1224)
      type(result.summary,720,493,47,gold,book,'center',1230)
      star(720,1205,21,gold)
      for(let i=0;i<2;i++)type(result.lines[i],720,1294+i*78,lang()?53:55,white,book,'center',1258)
    }
    c.restore()
  }
  const desc=names[0]+' · '+rowText(own)+' / '+names[1]+' · '+rowText(peer)
  return {draw,result,desc}
}

function illuminateTickets(value,ring=false){
  if(!lamp)return
  const amount=Math.max(0,Math.min(100,Math.round(value)))
  align.value=String(amount)
  const label=amount===100?tr('已对齐','Aligned'):amount===0?tr('已分开','Apart'):amount+'%'
  align.setAttribute('aria-valuetext',label)
  lamp.draw(amount)
  const complete=amount===100,was=lightbox.classList.contains('registered')
  lightbox.classList.toggle('registered',complete)
  const phrase=complete?lamp.caption:''
  if($('#light-result').textContent!==phrase)put('#light-result',phrase)
  lit.setAttribute('aria-label',lamp.desc+(complete?' · '+phrase:''))
  if(complete&&!was&&ring)tone('open')
}
function shine(goal){
  cancelAnimationFrame(lampFrame)
  if(!lamp||!lightbox.open)return
  const from=Number(align.value)
  if(reduce.matches||from===goal)return illuminateTickets(goal,true)
  const t0=performance.now()
  function run(now){
    if(!lightbox.open||!lamp)return
    const t=Math.min(1,(now-t0)/850)
    illuminateTickets(from+(goal-from)*(.5-.5*Math.cos(Math.PI*t)),true)
    if(t<1)lampFrame=requestAnimationFrame(run)
  }
  lampFrame=requestAnimationFrame(run)
}
// Pull either piece of paper towards the other. The range and buttons offer the same action.
let grip=null,guardMouse=0
function holdTicket(y,id){
  if(grip||!lamp||!lightbox.open)return false
  const frame=lit.getBoundingClientRect()
  const pos=(y-frame.top)/frame.height
  if(pos<.13||pos>.86)return false
  cancelAnimationFrame(lampFrame)
  grip={id,start:y,from:Number(align.value),dy:(pos<.5?1:-1)*frame.height*321/1720}
  return true
}
function slideTicket(y,id){
  if(grip?.id===id)illuminateTickets(grip.from+100*(y-grip.start)/grip.dy,true)
}
function releaseTicket(y,id){
  if(grip?.id!==id)return
  const tap=Math.abs(y-grip.start)<4
  const toward=grip.from<50
  if(!tap)slideTicket(y,id)
  grip=null
  if(tap)shine(toward?100:0)
  else if(+align.value>=86)shine(100)
  else if(+align.value<=9)shine(0)
}
lit.addEventListener('pointerdown',e=>{
  if(e.button===0&&e.isPrimary&&holdTicket(e.clientY,e.pointerId)){
    e.preventDefault()
    lit.setPointerCapture(e.pointerId)
  }
})
lit.addEventListener('pointermove',e=>slideTicket(e.clientY,e.pointerId))
lit.addEventListener('pointerup',e=>{
  guardMouse=performance.now()+460
  releaseTicket(e.clientY,e.pointerId)
})
for(const event of ['lostpointercapture','pointercancel']){
  lit.addEventListener(event,e=>{if(grip?.id===e.pointerId)grip=null})
}
// Some touch-capable browsers dispatch mouse events without pointer events.
lit.addEventListener('mousedown',e=>{
  if(e.button===0&&performance.now()>=guardMouse&&holdTicket(e.clientY,'mouse'))e.preventDefault()
})
addEventListener('mousemove',e=>{if(grip?.id==='mouse')slideTicket(e.clientY,'mouse')})
addEventListener('mouseup',e=>{if(grip?.id==='mouse')releaseTicket(e.clientY,'mouse')})
addEventListener('blur',()=>{grip=null})
align.addEventListener('input',()=>{cancelAnimationFrame(lampFrame);illuminateTickets(Number(align.value),true)})
action('apart',()=>shine(0))
action('overlay',()=>shine(100))
lightbox.addEventListener('close',()=>{grip=null;cancelAnimationFrame(lampFrame)})
action('compare',async()=>{
  const v=++publication
  try {
    const ready=location.protocol==='file:'?getSheet():Promise.all(postKeys.map(k=>art[k].decode())).then(()=>null)
    const [,sheet]=await Promise.all([document.fonts.ready,ready])
    if(v!==publication||story.step!==4||!companion||lightbox.open)return
    lamp=proofTickets([story.first,story.last],companion,lit.getContext('2d'),sheet)
    lamp.caption=lamp.result.summary+' · '+lamp.result.lines.join(lang()?' ':'')
    put('.light-space',lamp.caption)
    illuminateTickets(0)
    lightbox.showModal()
    lightbox.scrollTop=0
    tone('page')
  }catch{
    note(tr('请检查插画文件能否打开，再试一次。','Check that the illustrated prints are available and try again.'))
  }
})
action('save-pair',()=>{
  if(!lamp||!lightbox.open)return
  cancelAnimationFrame(lampFrame)
  illuminateTickets(100)
  const link=document.createElement('a')
  link.href=lit.toDataURL('image/png')
  link.download='Hakodate-for-two-'+(lang()?'en':'zh')+'.png'
  link.click()
})

// Photo essay. A replay follows only the two places the reader visited.
const film=$('#film'), reel=$('#film-scene')
const memory={
  market:[
    ['我们在彩伞下停了脚。你看螃蟹，我在猜你。','Under the umbrellas, you watched the crabs. I tried to read you.'],
    ['你选了朝市。于是我在车票上写下了“山顶”。','You chose the market. So I wrote “summit” on my ticket.']
  ],
  slope:[
    ['你往坡下走。我跟在后面，看海一点点变宽。','You walked downhill. I followed as the sea grew wider.'],
    ['回望同一条路的秋天，我在车票上写下了“港边”。','The same hill, one autumn. I wrote “harbour” on my ticket.']
  ],
  harbor:[
    ['天黑了。你循着一线灯光，走到了水边。','Dusk fell. A line of lights led you to the water.'],
    ['有一盏灯，就是我们经过的那扇门。','One of those lights marks the very door we walked past.']
  ],
  summit:[
    ['缆车把我们送进了蓝色的傍晚。','The cable car carried us into the blue hour.'],
    ['你指着山下的灯，想找到早上出发的地方。','You pointed to the lights, looking for the place we started.']
  ]
}
let filmFrame=0, elapsed=0, filmClock=0, playId=0, paused=true, atEnd=false
const lengths=[5800,6100,5500,5850,7200]
const reelButtons=lengths.map((_,i)=>{
  const b=document.createElement('button')
  b.addEventListener('click',()=>frameAt(i))
  $('#film-bar').append(b)
  return b
})
function playState(){
  film.classList.toggle('frozen',paused)
  film.classList.toggle('finished',atEnd)
  $('[data-action=play]').setAttribute('aria-label',atEnd?tr('重新播放','Replay'):paused?tr('播放','Play'):tr('暂停','Pause'))
  $('[data-action=prev]').disabled=filmFrame===0
  $('[data-action=next]').disabled=filmFrame===4
  for(const [i,b]of reelButtons.entries()){
    b.setAttribute('aria-label',tr('跳到第 '+(i+1)+' 幕','Jump to scene '+(i+1)))
    if(filmFrame===i)b.setAttribute('aria-current','step')
    else b.removeAttribute('aria-current')
  }
}
function paintBar(){
  reelButtons.forEach((b,i)=>b.style.setProperty('--frame',i<filmFrame?1:i>filmFrame?0:Math.min(1,elapsed/lengths[i])))
}
function updateFrame(stamp){
  if(!film.open || paused)return
  elapsed+=Math.min(90,stamp-filmClock)
  filmClock=stamp
  paintBar()
  if(elapsed>=lengths[filmFrame]){
    if(filmFrame<4) frameAt(filmFrame+1)
    else{paused=true;atEnd=true;playState()}
    return
  }
  playId=requestAnimationFrame(updateFrame)
}
function resumeFilm(){
  cancelAnimationFrame(playId)
  playState();paintBar()
  if(!paused){
    filmClock=performance.now()
    playId=requestAnimationFrame(updateFrame)
  }
}
function frameAt(i){
  if(i<0||i>=lengths.length||!film.open)return
  atEnd=false;filmFrame=i;elapsed=0
  const end=i===4
  $('.ride-when-ready').hidden=!end
  const stop=i<2?story.first:story.last
  const key=stop+'-'+(i%2+1)
  const quay=end && stop==='harbor'
  const original=end?(quay?quayNight:$('.sky img')):bank[key]
  const picture=new Image()
  picture.src=original.currentSrc||original.src
  picture.alt=quay?tr('红砖仓库亮着灯，你和微光一起站在港边。','You and Glimmer by the harbour, facing the lights of the brick warehouses.'):end?original.alt:t(places[stop].photo[i%2])
  const scene=document.createElement('div')
  scene.className='scene'
  const x=quay?90:end?65:{market:62,slope:50,summit:45,harbor:45}[stop]
  picture.style.objectPosition=x+'% 50%'
  scene.style.setProperty('--origin',(quay?72:end?68:x)+'% 53%')
  scene.append(picture)
  while(reel.childElementCount>1)reel.firstElementChild.remove()
  reel.lastElementChild?.setAttribute('aria-hidden','true')
  reel.append(scene)
  const line=end?t(ending().diary):t(memory[stop][i%2])
  put('#film-line',line)
  put('#film-place',end?tr('写给同行的你','For my travelling companion'):t(places[stop].name)+'   /   '+tr('微光手记','Glimmer’s diary'))
  put('.film-no','0'+(i+1)+' / 05')
  const credit=$('#film-credit')
  if(end)credit.textContent=tr('原创插画 · TouristSimBench','Original illustration · TouristSimBench')
  else{
    const [author,url,license,code,year]=credits[key]
    credit.replaceChildren(citation(author,url),' · ',citation(license,'https://creativecommons.org/licenses/'+code+'/'),year?' · '+year:'',tr(' · 缩放、转码与取景',' · Resized, converted & framed'))
    if(key==='summit-1')credit.append(' · ',citation('FIND/47','https://search.find47.jp/ja/i/iLKeL'))
  }
  if(!reduce.matches) $('.film-script').animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:710,easing:'ease-out'})
  if(soundOn) {
    const chords=[[196,293.66,392,493.88],[164.81,246.94,329.63,440],[130.81,196,329.63,392],[146.83,220,293.66,369.99],[196,293.66,392,440,587.33]]
    chords[i].forEach((n,j)=>voice(n,j*.24,2.95,.082))
  }
  resumeFilm()
}
function toggleFilm(){
  if(atEnd){paused=false;frameAt(0);return}
  paused=!paused
  resumeFilm()
}
action('film',()=>{
  if(story.step!==4)return
  film.showModal()
  paused=reduce.matches
  frameAt(0)
  $('[data-action=play]').focus({preventScroll:true})
})
action('leave',()=>film.close())
action('prev',()=>frameAt(filmFrame-1))
action('next',()=>frameAt(filmFrame+1))
action('play',toggleFilm)
film.addEventListener('close',()=>{
  paused=true
  cancelAnimationFrame(playId)
  reel.replaceChildren()
})
film.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
    e.preventDefault()
    frameAt(filmFrame+(e.key==='ArrowRight'?1:-1))
  }
})
let touchStart=null
film.addEventListener('pointerdown',e=>{
  if(!e.target.closest('a,button')&&e.isPrimary)touchStart=[e.clientX,e.clientY]
})
film.addEventListener('pointercancel',()=>touchStart=null)
film.addEventListener('pointerup',e=>{
  if(!touchStart||!e.isPrimary)return
  const dx=e.clientX-touchStart[0],dy=e.clientY-touchStart[1]
  touchStart=null
  if(Math.abs(dx)>43&&Math.abs(dx)>1.5*Math.abs(dy))frameAt(filmFrame+(dx<0?1:-1))
  else if(Math.hypot(dx,dy)<8&&!e.target.closest('a,button'))toggleFilm()
})
document.addEventListener('visibilitychange',()=>{
  if(document.hidden && film.open){paused=true;resumeFilm()}
})
reduce.addEventListener('change',()=>{
  if(reduce.matches&&film.open){paused=true;resumeFilm()}
})

// Exact seven cases in benchmark/demo.py. Curves interpolate only the endpoint positions.
const slider=$('#swap'), paths=$('#threads'), trace=$('#traces')
const countForK=[1,36,225,400,225,36,1]
const ordinate=i=>14.5+(i%6)*27.6+Math.floor(i/6)*193
const strands=[]
let chosen=-1, drawId=0
function initThreads(){
  for(let i=0;i<12;i++){
    const color=i<6?'day':'blue'
    const line=document.createElementNS('http://www.w3.org/2000/svg','path')
    const b=document.createElement('button')
    const end=document.createElement('span')
    const label=String(i+1).padStart(2,'0')
    line.classList.add(color)
    b.className=color
    b.style.setProperty('--y',ordinate(i)/3.6+'%')
    b.textContent=label
    end.textContent=label
    end.className='endpoint '+color
    b.addEventListener('click',()=>{
      chosen=chosen===i?-1:i
      illuminate()
      tone('trace',i)
    })
    strands.push({line,b,end,y:ordinate(i)})
    paths.append(line)
    $('#starts').append(b)
    $('#stops').append(end)
  }
}
function slot(i){
  // The k pairs closest to the centre trade places, one person from each group.
  return Math.abs(i-5.5)<+slider.value ? 11-i:i
}
function illuminate(){
  trace.classList.toggle('is-lit',chosen!==-1)
  for(let i=0;i<12;i++){
    const {b,line,end}=strands[i]
    const lit=i===chosen
    b.setAttribute('aria-pressed',String(lit))
    line.classList.toggle('lit',lit)
    end.classList.toggle('lit',lit)
    if(lit)paths.append(line)
    const a=t(places[i<6?'market':'slope'].short)
    const z=t(places[slot(i)<6?'summit':'harbor'].short)
    const name=tr('旅客 '+(i+1),'Traveller '+(i+1))
    const hit=i===slot(i)?tr('猜对','Correct'):tr('猜错','Missed')
    b.setAttribute('aria-label',name+' · '+a+' → '+z+' · '+hit)
    if(lit)put('#traveller',name+'　'+a+' → '+z+'　·　'+hit+tr(' · 个人损失 ',' · Personal loss ')+(i===slot(i)?'0.04':'0.64'))
  }
  if(chosen===-1){
    const k=+slider.value, next=String(Math.max(1,6-k)).padStart(2,'0')
    put('#traveller', k===6
      ?tr('点 01，再少换一对，看看谁回到了原来的路线。','Select 01, then undo one swap to see who returns.')
      :tr('点 '+next+'，再多换一对，追踪个人损失的变化。','Select '+next+', then swap one more pair to track one person’s loss.'))
  }
}
function flow(animate){
  cancelAnimationFrame(drawId)
  const from=strands.map(item=>item.y)
  const duration=animate&&!reduce.matches?630:0
  const start=performance.now()
  const update=now=>{
    const f=duration ? Math.max(0,Math.min(1,(now-start)/duration)):1
    const eased=1-Math.pow(1-f,3)
    strands.forEach((s,i)=>{
      const y=ordinate(i)
      s.y=from[i]+(ordinate(slot(i))-from[i])*eased
      s.line.setAttribute('d','M 0 '+y+' C 187 '+y+' 213 '+s.y+' 400 '+s.y)
      s.end.style.setProperty('--y',s.y/3.6+'%')
      s.end.style.transition='none'
    })
    if(f<1)drawId=requestAnimationFrame(update)
  }
  update(start)
}
function score(k,animate=true){
  slider.value=k
  const n=+slider.value
  const hits=12-2*n
  const brier=(4+10*n)/100
  const label=tr(n+' 对',n+(n===1?' pair':' pairs'))
  put('#hits',hits)
  put('#brier',brier.toFixed(2))
  put('#ways',countForK[n])
  put('#swap-count',label)
  slider.setAttribute('aria-valuetext',label+tr('，猜对 '+hits+' 人',', '+hits+' correct'))
  slider.style.setProperty('--fill',n*100/6+'%')
  $('[data-action=less]').disabled=n===0
  $('[data-action=more]').disabled=n===6
  put('#narrative',n===0
    ?tr('两地各六人，微光猜对了所有人的去向。','Six at each stop. All twelve guesses are right.')
    :n===6?tr('两地依然各六人，却没有一人猜对。','Still six at each stop. Every single guess is wrong.')
    :tr('仍是六人上山、六人去港边。已有 '+(12-hits)+' 人被猜错。','Still six at each stop. Glimmer missed '+(12-hits)+' people.'))
  put('#vs-flat',tr('比人人报一半'+(brier<.25?'好 ':'差 '), (brier<.25?'Better':'Worse')+' than a flat 50% by ')+Math.abs(brier-.25).toFixed(2)+tr('。','.'))
  flow(animate)
  illuminate()
  if(animate)tone('trace',n)
}
slider.addEventListener('input',()=>score(+slider.value))
action('less',()=>score(+slider.value-1))
action('more',()=>score(+slider.value+1))
action('none',()=>score(0))
action('all',()=>score(6))
initThreads()

// The feasibility range is a result for one six-question design. Each dot is a count only.
const beads=Array.from({length:384},(_,i)=>{
  const dot=document.createElementNS('http://www.w3.org/2000/svg','circle')
  dot.setAttribute('cx',9+i%32*14.9)
  dot.setAttribute('cy',9+Math.floor(i/32)*15.1)
  dot.setAttribute('r',5.15)
  $('#dots').append(dot)
  return dot
})
function showCount(n){
  $('#feasible').value=n
  put('#compatible',n)
  beads.forEach((bead,i)=>bead.classList.toggle('set',i<n))
}
$('#feasible').addEventListener('input',e=>showCount(+e.target.value))
all('[data-count]').forEach(b=>b.addEventListener('click',()=>showCount(+b.dataset.count)))
showCount(149)
const tabs=all('[role=tab]')
function chooseTab(i,focus=false){
  tabs.forEach((tab,j)=>{
    const panel=document.getElementById(tab.getAttribute('aria-controls'))
    tab.setAttribute('aria-selected',String(j===i))
    tab.tabIndex=j===i?0:-1
    panel.hidden=j!==i
    panel.classList.toggle('enter',j===i)
  })
  if(focus)tabs[i].focus()
}
tabs.forEach((tab,i)=>{
  tab.addEventListener('click',()=>chooseTab(i))
  tab.addEventListener('keydown',e=>{
    const n=tabs.length,d={ArrowRight:(i+1)%n,ArrowLeft:(i-1+n)%n,Home:0,End:n-1}
    if(d[e.key]===undefined)return
    e.preventDefault()
    chooseTab(d[e.key],true)
  })
})
function deepLink(){
  const i=tabs.findIndex(b=>'#'+b.getAttribute('aria-controls')===location.hash)
  if(i>=0){
    chooseTab(i)
    if(document.readyState!=='loading')$('.tabs').scrollIntoView({block:'center',behavior:'instant'})
  }
  const detail=all('.refs details').find(s=>'#'+s.id===location.hash)
  if(detail)detail.open=true
}
chooseTab(0)
deepLink()
window.addEventListener('hashchange',deepLink)

// Local synthesis. The swell, foghorn, bell and tiny melodic cues are generated on demand.
let player,master,soundOn=false,musicTimer=0,transitionId=0
function note(message){
  put('.notice',message)
  clearTimeout(transitionId)
  transitionId=setTimeout(()=>put('.notice',''),4300)
}
function voice(hz,lag=0,length=.75,volume=.13,wave='sine',bend=1){
  if(!player||!soundOn || document.hidden)return
  const start=player.currentTime+lag
  const osc=player.createOscillator(),amp=player.createGain()
  osc.frequency.setValueAtTime(hz,start)
  osc.frequency.exponentialRampToValueAtTime(hz*bend,start+length)
  osc.type=wave
  amp.gain.setValueAtTime(0,start)
  amp.gain.linearRampToValueAtTime(volume,start+Math.min(.15,length*.12))
  amp.gain.exponentialRampToValueAtTime(.00005,start+length)
  osc.connect(amp).connect(master)
  osc.start(start);osc.stop(start+length+.02)
}
function foghorn(){
  voice(93.6,0,5.2,.28,'sine',1.012)
  voice(139.9,.05,4.6,.105,'sine',.993)
  voice(187.25,.18,4.5,.05)
}
function tone(key,i=0){
  if(!soundOn)return
  if(key==='harbor'){foghorn();return}
  if(key==='trace'){voice([294,330,392,440,494,587,660][i%7],0,.55,.065);return}
  const notes={slope:[987,987],market:[392,659,784],summit:[294,440,587],page:[523,587],open:[392,494,587,784],start:[294,440,587,659]}
  ;(notes[key]||notes.page).forEach((hz,j)=>{
    const d=j*(key==='slope'?.31:.15)
    voice(hz,d,1.34,.105)
    voice(hz*2.004,d,.75,.017)
  })
}
function sea(){
  const buffer=player.createBuffer(1,Math.floor(player.sampleRate*6),player.sampleRate)
  const data=buffer.getChannelData(0)
  let last=0
  for(let i=0;i<data.length;i++){
    last=(last+.042*(Math.random()*2-1))/1.023
    data[i]=last
  }
  const air=player.createBufferSource()
  air.buffer=buffer;air.loop=true
  const swell=player.createOscillator(),depth=player.createGain(), surf=player.createGain()
  swell.frequency.value=.108
  depth.gain.value=.39
  surf.gain.value=.63
  swell.connect(depth).connect(surf.gain)
  const water=player.createBiquadFilter()
  water.type='lowpass';water.frequency.value=1170
  air.connect(water).connect(surf).connect(master)
  air.start();swell.start()
}
async function sound(){
  try {
    const Engine=window.AudioContext||window.webkitAudioContext
    if(!Engine)throw Error('audio unavailable')
    if(!player){
      player=new Engine()
      master=player.createGain()
      master.gain.value=0
      master.connect(player.destination)
      sea()
    }
    soundOn=!soundOn
    clearInterval(musicTimer)
    if(soundOn){
      await player.resume()
      master.gain.setTargetAtTime(.48,player.currentTime,.12)
      tone('start')
      musicTimer=setInterval(foghorn,27500)
    }else{
      master.gain.setTargetAtTime(0,player.currentTime,.045)
      setTimeout(()=>{if(!soundOn)player.suspend()},330)
    }
  }catch{
    soundOn=false
    all('.sound').forEach(b=>{b.disabled=true})
    const alertBox=$('#tram[open] .tram-warning')
    if(alertBox){
      alertBox.hidden=false
      setTimeout(()=>{alertBox.hidden=true},4300)
    }else note(tr('当前浏览器不支持声景。','Sound is unavailable in this browser.'))
  }
  all('.sound').forEach(b=>b.setAttribute('aria-pressed',String(soundOn)))
}
action('audio',sound)
document.addEventListener('visibilitychange',()=>{
  if(!player||!soundOn)return
  if(document.hidden)player.suspend()
  else player.resume().catch(()=>{})
})

// A quiet sky: most of the stars stay fixed. The brighter traces answer the pointer.
function sky(){
  const box=$('.hero'),canvas=$('#fireflies'),ctx=canvas.getContext('2d')
  if(!ctx)return
  let w,h,frame=0,seen=true,cx,cy,scale,offsetX,offsetY,portrait=false,last=-1,mx=-400,my=-400
  const particles=Array.from({length:161},(_,i)=>({
    u:Math.sin(19*i+1)*.5+.5,v:Math.cos(i*1.129+3)*.5+.5,
    t:i*2.637,r:.4+(i%5)*.28,speed:.22+(i%8)/10
  }))
  function fit(){
    w=box.clientWidth;h=box.clientHeight
    const ratio=Math.min(2,window.devicePixelRatio||1)
    canvas.width=w*ratio;canvas.height=h*ratio;ctx.setTransform(ratio,0,0,ratio,0,0)
    portrait=matchMedia('(max-aspect-ratio:11/10)').matches
    const iw=portrait?1146:1920,ih=portrait?1972:1200
    const position=getComputedStyle($('.sky img')).objectPosition.split(' ').map(parseFloat)
    scale=Math.max(w/iw,h/ih)
    offsetX=(w-iw*scale)*position[0]/100
    offsetY=(h-ih*scale)*position[1]/100
    cx=offsetX+scale*(portrait?826:1600)
    cy=offsetY+scale*(portrait?1250:480)
  }
  function point(x,y,r,opacity,warm){
    ctx.globalAlpha=Math.min(1,opacity)
    ctx.fillStyle=warm?'#ffecb3':'#a0fff8'
    ctx.beginPath();ctx.arc(x,y,r,0,2*Math.PI);ctx.fill()
  }
  function paint(now){
    if(now-last>=40){
      last=now
      ctx.clearRect(0,0,w,h)
      const t=now/1000
      for(let i=0;i<particles.length;i++){
        const p=particles[i]
        let x=p.u*w,y=p.v*h*.4,size=p.r,alpha=(Math.cos(t*p.speed+p.t)+1)*.31
        if(i<102){
          const life=(p.u+t*.039*(p.speed+.45))%1
          x=cx+scale*((p.v-.5)*240+250*life+20*Math.sin(t*.35+p.t))
          y=cy+scale*(Math.sin(p.t*5)*113+84-life*356+18*Math.cos(t*.58+p.t))
          alpha*=Math.sin(life*Math.PI)*1.5
          size*=1.26
        }else if(i<128){
          x=offsetX+scale*(portrait?31+p.u*240:435+p.u*596)
          y=offsetY+scale*((portrait?772:0)+630+243*p.v)
        }
        const approach=Math.max(0,1-Math.hypot(x-mx,y-my)/107)
        const radius=Math.max(.35,size*Math.min(1.32,w/1370+.32))
        point(x,y,radius*(1+approach),alpha+approach*.48,i%3===2||i>=102)
        if(i<115)point(x,y,radius*3,alpha*.087+approach*.05,i%3===2)
      }
      ctx.globalAlpha=1
    }
    frame=requestAnimationFrame(paint)
  }
  function resume(){
    cancelAnimationFrame(frame)
    if(!reduce.matches && !document.hidden && seen)frame=requestAnimationFrame(paint)
    else ctx.clearRect(0,0,w,h)
  }
  box.addEventListener('pointermove',e=>{mx=e.clientX;my=e.clientY-box.getBoundingClientRect().top})
  box.addEventListener('pointerleave',()=>{mx=-400})
  let sizing=0
  function sizeSky(){
    if(!sizing)sizing=requestAnimationFrame(()=>{sizing=0;fit()})
  }
  if('ResizeObserver' in window)new ResizeObserver(sizeSky).observe(box)
  else window.addEventListener('resize',sizeSky)
  if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{seen=entry.isIntersecting;resume()}).observe(box)
  reduce.addEventListener('change',resume)
  document.addEventListener('visibilitychange',resume)
  fit();resume()
}
const mast=$('.mast'),menu=$('.menu')
function menuOpen(v){
  mast.classList.toggle('open',v)
  menu.setAttribute('aria-expanded',String(v))
}
action('menu',()=>{menuOpen(!mast.classList.contains('open'));if(mast.classList.contains('open'))$('#nav a').focus({preventScroll:true})})
document.addEventListener('click',e=>{if(!menu.contains(e.target))menuOpen(false)})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&mast.classList.contains('open')){menuOpen(false);menu.focus()}
})
mast.addEventListener('focusout',e=>{if(!mast.contains(e.relatedTarget))menuOpen(false)})
function refreshLabels() {
  document.title=tr('硅基游客 · 和 AI 同游函馆 | TouristSimBench','Silicon Tourists · A day in Hakodate | TouristSimBench')
  for(const [selector,key] of [['[data-label-en]','aria-label'],['[data-alt-en]','alt']]){
    all(selector).forEach(node=>{
      if(!node.dataset.local)node.dataset.local=node.getAttribute(key)
      node.setAttribute(key,tr(node.dataset.local,key==='alt'?node.dataset.altEn:node.dataset.labelEn))
    })
  }
  setStage()
  score(+slider.value,false)
}
action('language',()=>{
  const locationInStory=all('.chapter').find(s=>s.getBoundingClientRect().top<window.innerHeight*.38 && s.getBoundingClientRect().bottom>0)
  const old=locationInStory?.getBoundingClientRect().top
  root.lang=lang()?'zh-CN':'en'
  const u=new URL(location.href)
  if(lang())u.searchParams.set('lang','en')
  else u.searchParams.delete('lang')
  try{history.replaceState(null,'',u)}catch{/* Local files may disallow changing the query. */}
  refreshLabels()
  if(locationInStory)window.scrollBy({top:locationInStory.getBoundingClientRect().top-old,behavior:'instant'})
})
// Four notes written for the walk. Visitors may open the public forum
// themselves. No choices, ticket, text or drawings are attached to the links.
const portNotes=[
  [['末班电车','The last tram'],['靠窗坐。画完最后一笔，先别走。','Take the window seat. When you finish the last stroke, stay a little longer.']],
  [['八幡坂','Hachiman-zaka'],['站在坡顶，等树叶落一次。只要一眨眼。','Wait at the top of the hill for the leaves to fall. It only takes a blink.']],
  [['函馆朝市','Morning market'],['早饭端上来时，低头找一找函馆的夜景。','When breakfast arrives, look down. You might find the city at night in your bowl.']],
  [['39 号电车','Tram No. 39'],['如果听见有人欢呼满分，先听听拿橘子的姑娘怎么说。','If you hear someone celebrating a perfect score, listen to the woman with the mandarins.']]
]
let letterIndex=0
const nextLetter=$('#turn-note')
nextLetter.disabled=false
nextLetter.addEventListener('click',()=>{
  letterIndex=(letterIndex+1)%portNotes.length
  const [where,line]=portNotes[letterIndex]
  for(const [i,locale] of ['zh','en'].entries()){
    put('.note-place .'+locale,where[i])
    put('#sealed-note blockquote .'+locale,line[i])
  }
  put('#post-no',String(letterIndex+1).padStart(2,'0')+' / 04')
  const letter=$('#sealed-note'),bounds=letter.getBoundingClientRect()
  if(bounds.bottom>innerHeight-12||bounds.top<66){
    letter.scrollIntoView({block:'nearest',behavior:'instant'})
  }
  if(!reduce.matches){
    const el=$('#post-office')
    el.classList.remove('unseal')
    void el.offsetWidth
    el.classList.add('unseal')
  }
  tone('page')
})

function index(){
  let current=all('.index a')[0]
  for(const el of all('.index a')){
    if($(el.hash).getBoundingClientRect().top<innerHeight*.45)current=el
    el.removeAttribute('aria-current')
  }
  if(current)current.setAttribute('aria-current','location')
  const h=$('.hero').offsetHeight
  $('.thread').style.setProperty('--read',Math.max(0,Math.min(1,(scrollY-h)/Math.max(1,root.scrollHeight-innerHeight-h))))
}
let ticking=false
addEventListener('scroll',()=>{if(ticking)return;ticking=true;requestAnimationFrame(()=>{ticking=false;index()})},{passive:true})
addEventListener('resize',index)
refreshLabels()
sky()
index()

if(typeof twoFrames==='function'){
  twoFrames({$,all,action,tr,reduce,voice,citation,places,credits,loadPhotographs,bank,
    current:()=>[1,3].includes(story.step)?(story.step===1?story.first:story.last)+'-'+(story.frame+1):null})
}
if(typeof boardLastTram==='function'){
  boardLastTram({$,all,tr,action,reduce,voice,film,citation,
    stops:()=>story.step===4?[story.first,story.last]:[]})
}

})()
