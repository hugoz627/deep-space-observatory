const catalog=[
    ['黑洞','BLACK HOLE','吸积盘的光沿弯曲时空抵达视线。暗影上下的两道光弧，来自同一片盘面的背侧。','吸积盘转速'],
    ['地球','EARTH','自转让晨昏线扫过大陆。转向夜半球，沿海和河谷的聚落灯光会逐渐显现。','自转速度'],
    ['火星','MARS','风卷起富含氧化铁的细尘，为火星染上红色。低角度日光勾勒出撞击坑与沟谷。','自转速度'],
    ['土星','SATURN','无数冰粒各自绕土星运行。主环之间较宽的暗带是卡西尼环缝。试着从环面一侧转到另一侧。','自转速度'],
    ['脉冲星','PULSAR','中子星的磁轴偏离自转轴。每当辐射束扫过视线，我们就可能接收到一次脉冲。这里放慢了自转。','自转速度'],
    ['星云','NEBULA','星际气体和尘埃聚成云团。明亮气体之间，较冷的尘埃吸收了背景光。颜色为艺术模拟。','穿行速度'],
    ['虫洞','WORMHOLE','虫洞是假想的时空通道，目前没有观测证据。这里的螺旋光带是对穿越体验的想象。','穿行速度'],
    ['宇宙尺度','COSMIC SCALE','同一比例下比较直径。地球与木星取赤道直径，太阳取平均直径。中子星假设为 1.4 倍太阳质量、直径 20 千米。间距为示意。','自转速度'],
    ['水星','MERCURY','几乎没有大气，白昼也能看到黑色天幕。古老撞击留下巨大盆地，内部冷却收缩形成陡崖。'],
    ['金星','VENUS','硫酸云遮住炽热地表。穿过浓云，可见火山和广阔的熔岩平原。'],
    ['木星','JUPITER','相邻云带的气流方向不同。大红斑是持续多年的巨大反气旋。'],
    ['天王星','URANUS','自转轴几乎躺倒，细暗的星环环绕赤道。大气中的甲烷吸收红光。'],
    ['海王星','NEPTUNE','明亮的高空云快速掠过暗色风暴。旅行者二号见过的大暗斑已消失，这里重现类似结构。'],
    ['银河系','MILKY WAY','我们的太阳位于银河系的盘内，距中心约两万六千光年。这里从盘外观察中央棒和弯曲的旋臂。'],
    ['仙女座','M31','倾斜的恒星盘横跨长长的尘带。留意盘面两侧的小型伴星系。'],
    ['三角座','M33','核心较小，旋臂松散。粉红色光区代表年轻恒星照亮的气体。'],
    ['大麦哲伦云','LMC','偏心的恒星棒伸向不规则外缘。亮结勾勒出形成恒星的区域。'],
    ['小麦哲伦云','SMC','重力相互作用扰动了这座矮星系。年轻星群沿不规则的翼状结构散开。'],
    ['涡状星系','M51','两条清晰旋臂绕着星核，其中一条伸向较小的伴星系。'],
    ['风车星系','M101','疏展的多条旋臂并不对称。恒星诞生区点亮了外盘。'],
    ['草帽星系','M104','近侧视角下，富含尘埃的外盘横切明亮的中央核球。'],
    ['室女座 A','M87','庞大的椭圆星系。中心黑洞附近发出的高速喷流穿过恒星晕。'],
    ['半人马座 A','NGC 5128','宽阔而不平整的尘带横切星系，活动星系核向两端发出喷流。'],
    ['波德星系','M81','明亮而集中的核球外围，年轻的蓝色恒星勾勒出旋臂。'],
    ['雪茄星系','M82','密集的恒星形成活动推动热气体从狭长星盘的两侧向外流动。']
]
for(const sys of systems)catalog.push([sys.name,sys.en,sys.story,'公转与自转'])
const icons={
    tune:'M4 7h7m4 0h5M4 17h3m4 0h9M15 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
    up:'m6 15 6-6 6 6',
    info:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 11v6M12 7v.4',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3c-1 .5-1 1-1 2M12 17v.2',
    film:'M3 10h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10 2 6l18-4 1 4ZM7 5l3 3m3-4 3 3',
    arrow:'M3 12h17m-5-5 5 5-5 5',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
    play:'M5 4q0-2 2-1l13 8q1.5 1 0 2L7 21q-2 1-2-1Z',
    stop:'M5 5h14v14H5z',
    reset:'M4 10a8.5 8.5 0 1 1 .5 6M4 5v5h5',
    moon:'M21 14.5A9.5 9.5 0 0 1 9.5 3 9.5 9.5 0 1 0 21 14.5Z',
    eye:'M2 12q10-16 20 0-10 16-20 0M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    full:'M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5',
    close:'M5 5l14 14M19 5 5 19'
}
const svg=name=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+icons[name]+'"/></svg>'
document.querySelectorAll('[data-icon]').forEach(node=>node.innerHTML=svg(node.dataset.icon))
let black=false, timer
function notify(message){
    if(document.body.classList.contains('clean'))return
    clearTimeout(timer)
    $('toast').hidden=false
    $('toast').textContent=message
    timer=setTimeout(()=>$('toast').hidden=true,1600)
}
function transport(on){
    $('play').firstChild.innerHTML=svg(on?'stop':'play')
    $('play').lastChild.textContent=on?'停止':'运镜'
    $('duration').disabled=on
    $('progress').hidden=!on
    $('progress').style.width='0%'
}
function track(el){
    el.style.setProperty('--p',100*(el.value-el.min)/(el.max-el.min)+'%')
}
function sync(p){
    for(const name of ['light','speed','air','angle']){
        const input=$(name)
        input.value=name==='light'?Math.atan2(Math.sin(p.light),Math.cos(p.light))/rad:p[name]
        const x=Number(input.value)
        input.previousElementSibling.value=name==='speed'?x.toFixed(2)+'×':name==='air'?Math.round(x*100)+'%':x+'°'
        track(input)
    }
    if(id===7){
        $('zoom').value=1000*Math.log(p.distance/shortest(p))/Math.log(4.56/shortest(p))
        track($('zoom'))
    }
}
function setScene(index){
    if(move)stop()
    keys.clear()
    pointers.clear()
    if(id!==index){quality=1;since=performance.now();samples=0}
    fromPlanet=0
    id=index
    const current=stages[id]
    state=current.pose
    if(id===7)fold(true)
    else if(!compact.matches&&$('scaleBar').hidden===false)fold(false)
    goal=copy(state)
    const [name,en,story,motion]=catalog[id]
    $('catalog').innerHTML='<b>'+String(id+1).padStart(2,'0')+'</b>'+en
    $('title').textContent=name
    $('story').textContent=story+(giant(id)?' 没有可站立的固态地表，只可深入云层。':'')
    $('motion').textContent=motion||(galaxy(id)?'星盘转速':'自转速度')
    $('lightBox').hidden=!isPlanet(id)&&id!==7
    $('scaleBar').hidden=$('marks').hidden=id!==7
    $('duration').value=current.duration
    $('toast').hidden=true
    $('manual').hidden=true
    for(const key of ['A','B'])$(key).classList.toggle('saved',!!current[key])
    buttons.forEach((el,i)=>el.setAttribute('aria-current',i===id))
    showGroup(groups.findIndex(g=>g.includes(id)))
    buttons[id].scrollIntoView({block:'nearest',inline:'nearest'})
    setupRoute()
    if(!stellar(id))flightPanel()
    sync(state)
}
const groups=[systems.slice(0,12).map((_,i)=>25+i),systems.slice(12).map((_,i)=>37+i),planets,Array.from({length:12},(_,i)=>13+i),[0,4,5,6,7]]
const buttons=[]
function showGroup(g){
    if($('worlds').hidden)$('collapse').click()
    Array.from($('groups').children).forEach((el,i)=>el.setAttribute('aria-pressed',g===i))
    $('worlds').replaceChildren(...groups[g].map(i=>buttons[i]))
    $('worlds').scrollTop=0
    $('worlds').scrollLeft=0
}
function thumbnails(){
    catalog.forEach(([name],i)=>{
        const button=document.createElement('button')
        buttons.push(button)
        button.onclick=()=>setScene(i)
        button.title=name+(i<8?' · '+(i+1):'')
        const image=document.createElement('canvas')
        image.width=image.height=96
        if(stellar(i)){
            const sys=system(i)
            button.innerHTML='<span>'+name+'</span><em>'+(i===25?'21 卫星':i===26?'比邻星':i<37?sys.nodes.filter(n=>n.terrain).length+' 行星':sys.en.split(' · ')[0])+'</em>'
        }else if(galaxy(i)){
            button.innerHTML='<small>'+catalog[i][1]+'</small>'+name
        }else{
            const p=initial(i)
            p.angle=[35,32,32,42,31,60,67,55][i]||36
            if(i===7)p.focus[0]=.48
            paint({...frameFor(p),view:2*Math.tan(p.angle*rad/2),black:i!==5&&i!==6,detail:1},96,96)
            image.getContext('2d').drawImage(canvas,0,0)
            button.append(image,name)
        }
    })
    Array.from($('groups').children).slice(0,5).forEach((el,i)=>el.onclick=()=>showGroup(i))
}
function flightPanel(p=state){
    $('flight').hidden=!landing(p)
    $('views').hidden=!galaxy(id)
    $('locate').hidden=id!==13
    $('sunMark').hidden=true
    if(!landing(p))return
    $('land').textContent=cloudsFor(p)?'深入云层':'降落'
    $('site').replaceChildren(...siteList(p).map(([name],i)=>new Option(name,i)))
    $('site').value=Math.round(p.site)
    $('tips').textContent=cloudsFor(p)?'无固态地表 · WASD 飞行 · Q 降 E 升':'WASD 漫游 · Q 降 E 升 · 拖动转头'
}
function descend(){
    if(move&&stellar(id)&&(move.b.anchor!==state.anchor||Object.keys(state.weights).length>1)){
        // 用户在靠近途中就指定落点时，保留当前移动镜位作为起点。
        const orbit=copy(move.b)
        if(!landing(orbit))return
        orbit.site=Number($('site').value)
        remember(orbit)
        begin(state,destination(orbit),12,true)
        return
    }
    if(!landing(state))return
    if(stellar(id)&&height(state)>13000)remember(state)
    const site=Number($('site').value)
    const start=copy(state)
    if(height(state)>13000)start.site=site
    begin(start,destination({...start,site}),height(state)>1000?11:4,true)
}
$('land').onclick=descend
$('site').onchange=()=>{
    if(height(state)<13000||move)descend()
    else state.site=goal.site=Number($('site').value)
}
$('orbit').onclick=()=>{
    if(stellar(id)){
        const anchor=(move?.b||state).anchor
        const saved=bookmarks.get(id+'-'+anchor)
        return travelTo(anchor,saved&&height(saved)>1000)
    }
    const target={...initial(id),site:Math.round(state.site),light:state.light,speed:state.speed,air:state.air}
    begin(state,target,height(state)<260?9:4,true)
}
for(const el of $('views').children)el.onclick=()=>begin(state,galaxyView(state,el.id),el.id==='inside'?6:3,true)
function fold(collapsed){
    $('controls').hidden=collapsed
    $('fold').setAttribute('aria-expanded',!collapsed)
}
$('fold').onclick=()=>fold(!$('controls').hidden)
$('learn').onclick=()=>{
    $('story').hidden=!$('story').hidden
    $('learn').setAttribute('aria-expanded',!$('story').hidden)
    $('learn').title=$('learn').ariaLabel=$('story').hidden?'查看科普':'收起科普'
}
$('help').onclick=()=>$('manual').hidden=!$('manual').hidden
$('close').onclick=()=>$('manual').hidden=true
$('backdrop').onclick=()=>{
    black=!black
    $('backdrop').setAttribute('aria-pressed',black)
}
$('hide').onclick=()=>{
    document.activeElement.blur()
    document.body.classList.toggle('clean')
    sync(state)
    $('toast').hidden=$('manual').hidden=true
}
$('full').onclick=async()=>{
    try{
        if(document.fullscreenElement)await document.exitFullscreen()
        else await document.documentElement.requestFullscreen()
    }catch{notify('请使用浏览器的全屏功能')}
}
$('reset').onclick=()=>{
    if(move)stop()
    stages[id].pose=initial(id)
    setScene(id)
}
for(const name of ['light','speed','air','angle']){
    $(name).oninput=()=>{
        if(move)stop()
        goal[name]=Number($(name).value)*(name==='light'?rad:1)
        sync(goal)
    }
}
for(const key of ['A','B']){
    $(key).onclick=event=>{
        if(move)stop()
        if(event.shiftKey){
            state=copy(stages[id][key]||preset(key))
            if(stellar(id))atlasUI(state)
            else flightPanel()
            stages[id].pose=state
            goal=copy(state)
            sync(state)
            notify('已召回镜位 '+key)
        }else{
            stages[id][key]=copy(state)
            $(key).classList.add('saved')
            notify('已记录镜位 '+key)
        }
    }
}
$('duration').onchange=()=>{
    const n=clamp(Math.round(Number($('duration').value)||10),1,120)
    $('duration').value=stages[id].duration=n
}
$('play').onclick=()=>{
    if(move){stop();sync(state);return}
    const {A,B,duration}=stages[id]
    begin(A||preset('A'),B||preset('B'),duration)
}
function closeup(i){
    const target=focusScale(initial(7),i<0?4.56:i===3?3.65:4.56*sizes[i],i)
    if(move)stop()
    begin(state,target,i===0||state.distance<.02?3.5:2.1,true)
}
$('overview').onclick=()=>closeup(-1)
$('zoom').oninput=()=>{
    if(move)stop()
    if(goal.anchor<0)goal.anchor=0
    const min=shortest(goal)
    focusScale(goal,min*(4.56/min)**($('zoom').value/1000),goal.anchor)
}
targets.forEach((name,i)=>{
    const target=document.createElement('button')
    target.onclick=()=>closeup(i)
    target.textContent=name
    $('objects').append(target)
    const tag=target.cloneNode(true)
    tag.onclick=target.onclick
    tag.innerHTML+='<small>'+labels[i]+'</small>'
    tag.title='放大查看 · '+labels[i]
    $('marks').append(tag)
})
$('locate').onclick=()=>$('locate').setAttribute('aria-pressed',$('locate').getAttribute('aria-pressed')!=='true')
function locateSun({eye,up,right,front,view,time}){
    // 标注随星系粒子同步转动，半径与方位仅作示意。
    const a=time*.016+.74
    const v=add([.52*Math.cos(a),0,.52*Math.sin(a)],eye,-1)
    const depth=dot(v,front)
    const k=innerHeight/(depth*view)
    const x=innerWidth*.5+dot(v,right)*k,y=innerHeight*.5-dot(v,up)*k
    const label=$('sunMark')
    label.hidden=$('locate').getAttribute('aria-pressed')!=='true'||depth<.01||x<58||x>innerWidth-58||y<77||y>innerHeight
    label.style.left=x+'px'
    label.style.top=y+'px'
}
function mark({eye,up,right,front,view}){
    const w=innerWidth,h=innerHeight
    const taken=[]
    Array.from($('marks').children).forEach((el,i)=>{
        const v=add([offsets[i],0,0],eye,-1)
        const z=dot(v,front), unit=h/(z*view)
        const x=w/2+unit*dot(v,right),y=h/2-unit*dot(v,up)
        const below=w<=560&&i===1
        el.classList.toggle("below",below)
        const top=below?y+6+unit*sizes[i]:y-unit*sizes[i]-6
        el.hidden=z<=0||x<(w>860?176:14)||x>w-14||top<78||top>h-100||taken.some(a=>Math.abs(a-x)<(w<=560?25:64))
        if(el.hidden)return
        el.style.left=x+'px'
        el.style.top=top+'px'
        taken.push(x)
    })
}
const pointers=new Map()
function span(){
    const [a,b]=Array.from(pointers.values())
    return Math.hypot(a.x-b.x,a.y-b.y)
}
canvas.onpointerdown=e=>{
    if(move){stop();sync(state)}
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,e)
    $('manual').hidden=true
}
canvas.onlostpointercapture=e=>pointers.delete(e.pointerId)
canvas.onpointermove=e=>{
    const prev=pointers.get(e.pointerId)
    if(!prev||move)return
    if(pointers.size===2){
        const old=span()
        pointers.set(e.pointerId,e)
        zoomBy(Math.log((old+1)/(span()+1)))
    }else{
        steer(goal,(e.x-prev.x)*.005,(e.y-prev.y)*.005)
        pointers.set(e.pointerId,e)
    }
}
canvas.onwheel=e=>{
    e.preventDefault()
    if(move){stop();sync(state)}
    zoomBy(clamp(e.deltaY*(e.deltaMode?.038:.0012)*(id===7?2.6:1),-.53,.53))
}
window.onkeydown=e=>{
    if(e.metaKey||e.ctrlKey||e.altKey)return
    const key=e.key.toLowerCase()
    if(key==='escape')$('manual').hidden=true
    if(e.target===$('duration')&&key==='enter')e.target.blur()
    if(e.target.tagName==='SELECT'&&key.startsWith('arrow'))return
    if(e.target.tagName==='INPUT'&&['arrowleft','arrowright','arrowup','arrowdown'].includes(key))return
    if(e.target===$('duration')&&/^[0-9]$/.test(key))return
    const action={h:'hide',f:'full',k:'backdrop',r:'reset',' ':'play','?':'help'}[key]
    if(action){
        e.preventDefault()
        if(!e.repeat){
            if(e.target===$('duration'))e.target.blur()
            $(action).click()
        }
    }else if(!e.repeat&&/^[1-8]$/.test(key))setScene(Number(key)-1)
    else if(['w','a','s','d','q','e','arrowleft','arrowright'].includes(key)){
        e.preventDefault()
        if(move)stop()
        keys.add(key)
    }
}
window.onkeyup=e=>keys.delete(e.key.toLowerCase())
window.onblur=()=>keys.clear()
let quality=1, last=0, since=0, samples=0
function loop(t){
    const dt=Math.min((t-last)/1000,.1)
    last=t
    advance(t,dt)
    const values=frameFor(state)
    const cap=flying(id)?2200000:4000000
    const ratio=Math.min(devicePixelRatio,Math.sqrt(cap/(innerWidth*innerHeight)))*quality
    const w=Math.max(8,Math.round(innerWidth*ratio)),h=Math.max(8,Math.round(innerHeight*ratio))
    paint({...values,black,detail:quality},w,h)
    if(!document.body.classList.contains('clean')){
        if(id===7)mark(values)
        if(id===13)locateSun(values)
        if(stellar(id)){
            skyLabels()
            $('pause').textContent=state.speed?'暂停':'继续'
            const days=state.speed*state.rate
            $('rate').textContent=(days===0?'已暂停':days<.1?(days*1440).toPrecision(2)+' 分/秒':Number(days.toPrecision(3))+' 日/秒')
        }
        if(landing(state)){
            const h=height(state)
            if(move)$('site').value=Math.round(state.site)
            $('level').textContent=h>1500?'轨道':h>110?'高空':h>5?'下降区':cloudsFor(state)?'云间':'近地'
        }
        if(move||id===7)sync(state)
        else if(flying(id)&&!pointers.size)sync(goal)
    }
    samples++
    if(!since){since=t;samples=0}
    if(t-since>1200){
        const fps=1000*samples/(t-since)
        $('meter').textContent=w+' × '+h+'  ·  '+fps.toFixed()+' FPS'
        if(since&&!document.hidden){
            if(fps<42)quality=Math.max(.55,quality-.1)
            else if(fps>57)quality=Math.min(1,quality+.05)
        }
        since=t
        samples=0
    }
    requestAnimationFrame(loop)
}
const compact=matchMedia('(max-width: 860px), (max-height: 590px)')
compact.onchange=()=>fold(compact.matches)
fold(compact.matches)
canvas.onwebglcontextlost=e=>{e.preventDefault();document.body.classList.remove('clean');fail('显卡上下文已中断，请重新打开文件。')}
loadMaps().then(()=>{
    thumbnails()
    setScene(25)
    requestAnimationFrame(loop)
}).catch(error=>{console.error(error);fail('无法载入内嵌数据，请使用新版浏览器。')})
