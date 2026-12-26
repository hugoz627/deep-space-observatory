// 逐级记住用户的环绕方向、镜距和时钟。卫星群可以从旧行星页直接进入。
let fromPlanet=0
const bookmarks=new Map()
const remember=p=>bookmarks.set(p.scene+'-'+p.anchor,copy(p))
function travelTo(index,back=false){
    if(move)stop()
    if(!back&&index!==state.anchor)remember(state)
    const n=system(id).nodes[index]
    const saved=bookmarks.get(id+'-'+index)
    const target=back&&saved?{...copy(saved),restore:true}:atlasPose(id,index)
    if(!target.restore)Object.assign(target,{time:state.time,days:state.days,speed:state.speed,air:state.air})
    $('story').hidden=true
    $('learn').setAttribute('aria-expanded',false)
    begin(state,target,height(state)<260?5.4:n.map?2.2:2.9,true)
}
function atlasUI(p){
    const sys=system(p.scene),n=nodeFor(p)
    const parent=n.parent?sys.nodes[n.parent]:null
    $('title').textContent=n.name
    $('catalog').textContent=n.en
    $('story').textContent=n.story+(n.star?sys.story+'光球与日冕为活动示意。':n.moon?'地表与落点为艺术想象。':n.kind<14?catalog[n.kind][2]:'')+
        (n.gas?'按大气飞行呈现，未设固体地表。':'')+' 资料核对 2026-12-26 · '+(sys===sol?'NASA / JPL':'NASA 档案等，详见 README')
    $('up').hidden=!n.index&&!fromPlanet
    $('up').textContent='‹ '+(fromPlanet&&(n.index===solarBodies[fromPlanet].group||!n.index)?'原行星':sys.nodes[n.up].name)
    const list=parent?[parent,...parent.children.map(i=>sys.nodes[i])]:
        sys.nodes.filter(m=>m.index&&!m.parent)
    $('target').replaceChildren(new Option(n.map?'选择天体 · '+list.length:'切换天体',''),...list.map(m=>new Option(
        (m.map?'↳ ':m.star?'✦ ':'')+m.name+(m.moon?' · '+m.en:'')+(m.kind===14?' · 矮行星':''),m.index)))
    if(!n.map)$('target').value=n.index
    const solarMap=sys===sol&&!n.index
    $('companions').hidden=!n.group&&!solarMap
    $('companions').textContent=solarMap?'日地月':n.group?'卫星轨道 · '+n.children.length:''
    $('refocus').textContent=n.map?'全景':n.star?'看光球':'聚焦'
    $('note').textContent=(n.kind===14?'矮行星 · 比例示意':n.moon?'潮汐锁定 · 回望落地时暂停':sys===sol?'天体放大 · 间距示意':'外观为艺术想象 · 比例示意')+' · 时间压缩'
    flightPanel(p)
}
function enterMoons(){
    const host=id
    const p=solarBodies[id]
    if(!p?.group)return
    stages[25].pose=atlasPose(25,p.group)
    setScene(25)
    fromPlanet=host
    atlasUI(state)
}
function skyLabels(){
    const sys=system(id),taken=[]
    const enabled=$('paths').getAttribute('aria-pressed')==='true'
    const obstacles=['nav','#settings','#flight','#route','#info','#director','#tools'].map(sel=>document.querySelector(sel).getBoundingClientRect())
    const tags=$('tags').children
    for(const el of tags)el.hidden=true
    if(!enabled)return
    for(const point of projections.sort((a,b)=>a.depth-b.depth)){
        const {x,y,width,i}=point
        const n=sys.nodes[i]
        if(i===state.anchor||width<1.5||width>95||n.moon&&width<4||height(state)<260)continue
        const el=tags[i],w=el.textContent.length*6.6+14
        const top=y-width-33
        if(x<w||x>innerWidth-w||top<3||top+33>innerHeight)continue
        if([...taken,...obstacles].some(r=>r.left<x+w&&r.right>x-w&&r.top<top+32&&r.bottom>top))continue
        if(projections.some(q=>q.i!==i&&Math.hypot(q.x-x,q.y-y)<q.width&&q.depth<point.depth))continue
        el.style.left=x+'px'
        el.style.top=top+'px'
        el.hidden=false
        taken.push({left:x-w,right:x+w,top,bottom:top+34})
    }
}
function setupRoute(){
    $('route').hidden=$('tags').hidden=!stellar(id)
    $('legacyMoons').hidden=!solarBodies[id]?.group||!isPlanet(id)
    if(!stellar(id))return
    $('tags').replaceChildren(...system(id).nodes.map(n=>{
        const b=document.createElement('button')
        b.textContent=n.name.replace(' 主星','').replace('巨蟹座 55 ','55 ').replace('开普勒-','K-')
        b.onclick=()=>travelTo(n.index)
        b.hidden=true
        return b
    }))
    atlasUI(state)
}
$('legacyMoons').onclick=enterMoons
$('target').onchange=e=>{if(e.target.value!=='')travelTo(Number(e.target.value))}
$('companions').onclick=()=>travelTo(nodeFor(move?.b||state).group??solarBodies[1].group)
$('up').onclick=()=>{
    const n=nodeFor(move?.b||state)
    if(fromPlanet&&(solarBodies[fromPlanet].group===n.index||!n.index))return setScene(fromPlanet)
    travelTo(n.up,true)
}
$('refocus').onclick=()=>{
    const n=nodeFor(move?.b||state)
    if(!n.star)return travelTo(n.index)
    const target={...atlasPose(id,n.index),time:state.time,speed:state.speed,days:state.days,distance:state.distance>2?1.69:4.48,pitch:.37}
    begin(state,target,2.8,true)
}
$('paths').onclick=()=>$('paths').setAttribute('aria-pressed',$('paths').getAttribute('aria-pressed')!=='true')
$('pause').onclick=()=>{
    if(move)stop()
    state.speed=goal.speed=goal.speed?0:1
    sync(goal)
}
$('collapse').onclick=()=>{
    const hidden=$('worlds').hidden=!$('worlds').hidden
    $('collapse').textContent=hidden?'＋':'−'
    $('collapse').setAttribute('aria-expanded',!hidden)
}
let press
canvas.addEventListener('pointerdown',e=>{press=pointers.size?null:[e.x,e.y]})
canvas.addEventListener('pointerup',e=>{
    if(!press||!stellar(id)||height(state)<260||Math.hypot(press[0]-e.x,press[1]-e.y)>5)return
    const match=projections.filter(p=>p.width>1&&Math.hypot(e.x-p.x,e.y-p.y)<Math.max(p.width,10)).sort((a,b)=>a.depth-b.depth)[0]
    if(match&&match.i!==state.anchor)travelTo(match.i)
})
