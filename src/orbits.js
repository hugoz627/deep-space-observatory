// 用天体半径表达镜距。切换目标时同时混合焦点与单位，所有位置在上传前重定位到焦点。
const nodeFor=s=>system(s.scene).nodes[s.anchor]
const landing=s=>stellar(s.scene)?!!nodeFor(s).terrain:isPlanet(s.scene)
const cloudsFor=s=>stellar(s.scene)?nodeFor(s).gas:giant(s.scene)
const siteList=s=>{
    if(!stellar(s.scene))return sites[s.scene]
    const n=nodeFor(s)
    if(sites[n.kind])return sites[n.kind]
    if(n.moon){
        // 由母星目标高度角和方位角反解近侧落点。不同地形在无山脊遮挡的方向取景。
        const [e,b,heading]=[
            [9,106,96],[30,112,123],[17,139,128],[19,128,116],[16,128,114],[17,27,13],[14,150,160],
            [29,65,53],[23,39,30],[19,54,44],[18,35,19],[15,70,57],[12,44,36],[13,34,24],
            [18,143,133],[17,143,153],[16,35,22],[15,122,112],[19,39,24],[18,123,115],[17,29,17]
        ][n.kind-20]
        const lon=-Math.asin(Math.cos(e*rad)*Math.sin(b*rad))
        const lat=-Math.atan2(Math.cos(e*rad)*Math.cos(b*rad),Math.sin(e*rad))
        const [x,z]=({22:[1.5,-2],25:[-3,1],30:[3,.5],33:[3,-3],34:[0,3.5],35:[1.5,-2],36:[3,1],38:[3.5,0],40:[-3,1]})[n.kind]||[0,0]
        return [['回望'+sol.nodes[n.parent].name,lon/rad,lat/rad,x,z,heading]]
    }
    if(n.kind===14)return [['氮冰平原',-28,8,-3,1,10]]
    // 同类地貌共享高度场，按目标选择不同方向、岩层和云室。
    const seed=s.scene*3.17+n.index
    const sample=Math.abs((s.scene*5+n.index)%4)
    const routes={
        50:[[0,0,-9],[1,-2,52],[-1,1,18],[2,0,116]],
        51:[[0,0,0],[2,1,25],[-1,-2,-12],[0,2,-163]],
        52:[[0,0,9],[1,-1,79],[0,2,116],[-1,1,-43]],
        53:[[0,0,-13],[1,0,102],[-1,2,-64],[2,1,157]]
    }
    const point=n.gas?[17*Math.sin(seed),18*Math.cos(seed),47*Math.sin(seed*1.34)]:routes[n.kind][sample]
    return [[n.gas?'假想云层':'假想地表',-28,8,...point]]
}
function atlasPose(scene,index=0){
    const sys=system(scene),n=sys.nodes[index]
    const hub=sys.nodes[n.up]
    const local=n.parent?sys.nodes[n.parent]:null
    const fastest=local?sys.nodes[local.children[0]].period:
        (hub.origin||n.origin)?sys.nodes.find(p=>p.host===(hub.origin||n.origin)).period:sys.period
    const rate=n.moon?n.period/320:n.map?fastest/34:local?fastest/55:
        sys===sol?Math.min(Math.abs(n.spin||25)/43,1):fastest/68
    const triad=sys===sol&&n.index===solarBodies[1].group
    return {scene,anchor:index,weights:{[index]:1},phase:0,site:0,distance:n.map?3.57:n.kind===3?6.6:n.kind===11?5.9:4.48,
        pitch:triad?.148:n.map?.665:n.kind===3?.291:n.star?.16:.13,roll:n.map?-.085:n.moon?.107:-.15,
        yaw:triad?.265:n.map?0:n.moon?.86:0,heading:0,tilt:0,light:0,speed:1,rate,days:0,air:1,
        angle:38,focus:[0,0,0],time:0,travel:[0,0,0]}
}
function atlasDolly(a,b,t,s){
    const same=a.anchor===b.anchor&&Object.keys(a.weights).length===1
    s.anchor=same||t<.5?a.anchor:b.anchor
    s.rate=mix(a.rate,b.rate,t)
    // 短弧的分支由起点决定，公转跨过 ±π 时不能临时换向。
    s.epoch=a.days
    s.arrive=b.yaw
    s.endDays=b.days
    let f=t
    const leftBase=landing(a)?1:0,rightBase=landing(b)?1:0
    if(!same){
        const fromLow=a.distance<3.3,toLow=b.distance<3.3
        const start=fromLow?(toLow?.34:.64):0,end=toLow?(fromLow?.66:.36):1
        f=smooth(start,end,t)
        const left=Math.max(3.3,a.distance),right=Math.max(3.3,b.distance)
        s.distance=t<start?leftBase+Math.exp(mix(Math.log(a.distance-leftBase),Math.log(left-leftBase),t/start)):
            t>end?rightBase+Math.exp(mix(Math.log(right-rightBase),Math.log(b.distance-rightBase),(t-end)/(1-end))):mix(left,right,f)
        s.anchor=t<start?a.anchor:t>end?b.anchor:f<.5?a.anchor:b.anchor
    }else s.distance=leftBase+Math.exp(mix(Math.log(a.distance-leftBase),Math.log(b.distance-leftBase),t))
    s.weights={}
    for(const key of new Set([...Object.keys(a.weights),...Object.keys(b.weights)])){
        const w=mix(a.weights[key]||0,b.weights[key]||0,f)
        if(w>1e-10)s.weights[key]=w
    }
    return s
}
// 平滑变速的乘积解析积分，飞行途中与起点共用同一天数基准。
function orbitTime(a,b,f,seconds){
    const ds=b.speed-a.speed,dr=b.rate-a.rate
    // 离开长周期系统时直接按较慢的日尺度跟拍，避免比邻星行星在推近途中转过几百圈。
    if(Math.max(a.rate,b.rate)>10*Math.min(a.rate,b.rate))
        return a.days+seconds*Math.min(a.rate,b.rate)*(a.speed*f+ds*(f**3-.5*f**4))
    return a.days+seconds*(a.speed*a.rate*f+(ds*a.rate+dr*a.speed)*(f**3-.5*f**4)+
        ds*dr*(1.8*f**5-2*f**6+4*f**7/7))
}
const unit=v=>scale(v,1/(Math.hypot(...v)||1))
const angleOf=v=>Math.atan2(v[0],v[2])
const axisVector=a=>[Math.sin(a),0,Math.cos(a)]
const angleAt=(node,days)=>node.phase+(node.period?tau*days/node.period:0)
const sense=p=>[11,14].includes(p.kind)?-1:1
function moonAngle(n,days){
    return angleAt(n,days)*sense(sol.nodes[n.parent])*(n.kind===39?-1:1)
}
function photoDay(s){
    const n=nodeFor(s),p=sol.nodes[n.parent]
    // 选临近的侧光时刻，朝向母星的地平线和母星盘面均有光。
    const angle=angleAt(p,s.days)-moonAngle(n,s.days)
    const delta=arc(angle,n.terrain===31?-1.77:n.kind===20?-2.37:-2.08,1)-angle
    return s.days+delta/(tau/p.period-(moonAngle(n,1)-moonAngle(n,0)))
}
function layout(s){
    const sys=system(s.scene),nodes=sys.nodes
    const weight=i=>s.weights[i]||0
    const positions=[],bodies=[]
    const zero=[0,0,0]
    positions[0]={center:zero,r:nodes[0].r,turn:0}
    for(const n of nodes.slice(1)){
        if(n.moon||n.map&&n.parent)continue
        const orbit=angleAt(n,s.days)
        const origin=n.origin||n.host||(sys===rigel?n.up:0)
        const center=positions[origin].center
        let axis=n.axis,r=n.r
        if(n.host&&nodes[n.host].hub){
            const local=weight(nodes[n.host].hub)+weight(n.host)+nodes.reduce((w,m)=>w+(m.host===n.host?weight(m.index):0),0)
            const size=mix(.27,1,local)
            axis*=size
            r*=size
            // 全景时钟下比邻星的行星每秒绕行数十圈，镜头转入局部层级后再逐渐显现。
            if(nodes[n.host]===prox)r*=smooth(.5,1,local)
        }
        if(n.hub){
            const local=weight(n.hub)+weight(n.index)+nodes.reduce((w,m)=>w+(m.host===n.index?weight(m.index):0),0)
            r*=mix(.53,1,local)
        }
        const pos=add(center,axisVector(orbit),axis)
        const sun=unit(add(center,pos,-1))
        const turn=n.star||n.map?0:angleOf(sun)+.94
        let spin=n.spin?tau*s.days/n.spin:n.star?s.time*(n.kind===-5?.027:.079):turn+s.time*.041
        const body={n,center:pos,r,axis,origin:center,turn,sun,spin}
        positions[n.index]=body
        // 运镜仍需目标位置，零半径的天体不参与渲染、轨迹、标注和拾取。
        if(n.map||r===0)continue
        bodies.push(body)
        if(!n.group)continue
        const local=weight(n.group)+n.children.reduce((a,i)=>a+weight(i),0)
        const shrink=1/(1+local*7)
        body.r*=shrink
        positions[n.group]={center:[...pos],r:nodes[n.group].r*body.r,turn:n.kind===1?angleOf(sun)+Math.PI:angleOf(sun)+.81}
        const show=local>0||weight(n.index)>0||n.kind===1
        if(!show)continue
        for(const i of n.children){
            const m=nodes[i],a=moonAngle(m,s.days),dir=axisVector(a)
            const real=m.axisKm/n.km
            const zoom=smooth(.88,1,local)*(1-smooth(1.38,3.55,s.distance))
            const emerge=smooth(0,.42,weight(n.index)+local)
            const spacing=mix(n.kind===1?1.87:1,n.kind===14?mix(3.42,m.axis,local):m.axis,emerge)
            const size=mix(n.kind===1?.236:0,m.r,emerge)
            const dist=mix(spacing,real,zoom)*body.r
            const radius=mix(size,m.km/n.km,zoom)*body.r
            if(n.kind===14){
                body.center=add(pos,dir,-dist*.1086)
                body.spin=a
                body.origin=pos
                body.axis=dist*.1086
            }
            const moon={n:m,r:radius,origin:n.kind===14?pos:body.center,axis:n.kind===14?dist*.8914:dist,center:add(body.center,dir,dist),sun,spin:a+Math.PI,turn:angleOf(sun)}
            positions[i]=moon
            if(radius>0)bodies.push(moon)
        }
    }
    let focus=zero,base=0,turn=0,prior=0,drift=0
    for(const [i,w] of Object.entries(s.weights)){
        const pos=positions[i]
        focus=add(focus,pos.center,w)
        base+=w*pos.r
        const n=nodes[i],host=n.parent?nodes[n.parent]:n
        const phase=n.star||n.map&&!n.parent?0:tau*(s.days-(s.epoch??s.days))/host.period
        const delta=pos.turn-phase-turn
        // 反向共线时任选其一后保持，不受浮点舍入引起的正负号翻转影响。
        turn+=(Math.cos(delta)<-.9999999999?Math.PI:Math.atan2(Math.sin(delta),Math.cos(delta)))*w/(prior+w)
        drift+=w*phase
        prior+=w
    }
    return {bodies,focus,base,turn:turn+drift,positions}
}
let projections=[]
function atlasFrame(s){
    const {bodies,focus,base,turn,positions}=layout(s)
    const n=nodeFor(s),sys=system(s.scene)
    const close=landing(s)&&height(s)<13000&&Object.keys(s.weights).length===1
    const target=positions[s.anchor]
    const h=close?height(s):99999
    const blend=close?1-smooth(Math.log(420),Math.log(13000),Math.log(h)):0
    const angle=s.yaw+turn
    const groundTurn=n.moon?target.spin:turn
    let slew
    if(n.moon&&close){
        const epoch=s.endDays??s.days
        const change=moonAngle(n,s.days)-moonAngle(n,epoch)-tau*(s.days-epoch)/sys.nodes[n.parent].period-s.yaw+(s.arrive??s.yaw)
        const delta=groundTurn-angle+siteList(s)[0][1]*rad
        slew=arc(0,delta-change,1)+change
    }
    const values=close?planetFrame({...s,yaw:angle,phase:0,slew},siteList(s),n.terrain,n.kind,groundTurn):
        {...camera({...s,yaw:angle,focus:[0,0,0]}),view:projection(s),scene:s.scene,time:s.time,air:s.air}
    // 避免镜头在大范围过渡或自由观察时穿过同伴星。
    for(const body of bodies){
        body.pos=scale(add(body.center,focus,-1),1/base)
        body.radius=body.r/base
        if(!n.map||body===target&&close)continue
        const delta=add(values.eye,body.pos,-1),min=body.radius*1.08
        if(Math.hypot(...delta)<min)values.eye=add(body.pos,unit(delta),min)
    }
    const packed=[],paths=[],lights=[],meta=[]
    projections=[]
    const hud=!document.body.classList.contains('clean')&&$('paths').getAttribute('aria-pressed')==='true'
    for(const b of bodies){
        const {n:m,pos}=b
        let radius=b.radius
        // 近景逐渐压低远处示意球的视直径，卫星地面保留母体和真实尺度的同伴。
        if(s.scene===25&&n.index>0){
            const local=n.parent||n.index
            const family=m.index===local||m.parent===local
            if(!family){
                const near=smooth(.42,1,s.weights[n.index]||0)
                radius*=mix(1,m.star?(n.index===solarBodies[1].group?.189:.062):.016,near)
            }
        }
        if(!n.map&&b!==target){
            const toEye=add(values.eye,pos,-1)
            const ratio=Math.hypot(...toEye)/radius
            if(ratio<2.8)radius*=smooth(1.06,2.8,ratio)
            const z=-dot(toEye,values.front)
            if(z>0&&z<s.distance&&h>1000){
                const impact=Math.hypot(...add(toEye,values.front,z))
                const safe=smooth(.38,1.15,impact/Math.max(.01,radius))
                radius*=mix(1,safe,smooth(.42,.95,s.weights[n.index]||0))
            }
        }
        if(radius<.00004)continue
        const v=add(pos,values.eye,-1),depth=dot(v,values.front)
        const pixels=innerHeight/(depth*values.view)
        const width=radius*pixels
        if(depth>0)projections.push({i:m.index,x:innerWidth/2+dot(v,values.right)*pixels,y:innerHeight/2-dot(v,values.up)*pixels,width,depth})
        let sun=b.sun
        if(m.moon||m.children){
            const kind=m.moon?sys.nodes[m.parent].kind:m.kind
            sun=unit([sun[0],kind===3?-.32:kind===11||kind===14?-.12:.095,sun[2]])
        }
        if(b===target)values.starLight=sun
        if(b===target&&close&&!m.moon)b.spin=arc(b.spin,turn,blend)
        const mode=m.kind===21||m.kind===22?1-(b===target?blend:0):sys===vega?2:0
        packed.push(...pos,radius)
        lights.push(...sun,b.spin%tau)
        meta.push(m.kind,m.index+(s.scene-25)*3.17,mode,b===target?1:0)
        const path=hud&&(n.map||n.group&&m.moon)&&b.axis&&m.period&&(m.moon?n.parent===m.parent||s.anchor===m.parent:(n.parent===m.index&&m.kind===14||!n.parent)&&(!m.host||!sys.nodes[m.host].hub||n.up===sys.nodes[m.host].hub||n.origin))
        paths.push(...scale(add(b.origin,focus,-1),1/base),path?b.axis/base:0)
    }
    return {...values,altitude:h,focusKind:n.kind||0,landMap:close?n.terrain:0,
        count:packed.length/4,orbits:new Float32Array(paths),balls:new Float32Array(packed),rays:new Float32Array(lights),types:new Float32Array(meta),
        second:sys===binary?1:0,stellarHue:sys.nodes[n.host||1].kind||0,objectId:n.index+(s.scene-25)*3.17}
}
