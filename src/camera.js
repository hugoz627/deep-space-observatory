const rad=Math.PI/180
const ease=t=>t*t*(3-2*t)
const arc=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const copy=pose=>({...pose,focus:[...pose.focus],travel:[...pose.travel]})
const sizes=[10,6378.1,71492,695700].map(x=>x/695700)
const offsets=[-1.7,-1.2,-.65,.8]
const targets=['中子星','地球','木星','太阳']
const labels=['约 20 km','12,756.2 km','142,984 km','1,391,400 km']
const flying=id=>id===5||id===6
const planets=[8,9,1,2,10,3,11,12]
const isPlanet=i=>planets.includes(i)
const giant=i=>i===3||i>=10&&i<=12
const galaxy=i=>i>=13&&i<25
const smooth=(a,b,v)=>ease(clamp((v-a)/(b-a),0,1))
const height=s=>(s.distance-1)*6000
// 经度相对首镜中央经线。两条路线分别给出名称、经纬、局部东西和南北位置、航向。
const sites={
    1:[['峡湾海岸',-42,59,0,0,-18],['海湾上空',-38,58,-6,2,51]],
    2:[['水手谷 · 谷底',-21,-6,0,0,0],['层岩高台',-16,-7,8,3,-68]],
    3:[['北半球云塔',-19,29,0,0,-26],['环影下缘',-24,12,13,19,26]],
    8:[['撞击盆地',-21,14,0,0,4],['断崖坡脚',-25,17,-11,4,37]],
    9:[['火山岩原',-26,8,0,0,-9],['熔岩丘陵',-34,4,6,-4,-52]],
    10:[['大红斑边缘',-15,-18,0,0,-14],['赤道云带',-26,3,24,-8,-48]],
    11:[['极地薄霭',-32,41,0,0,-26],['高空卷云',-41,23,-16,12,33]],
    12:[['暗斑风墙',-17,-18,0,0,-21],['亮云急流',-32,4,14,-3,22]]
}
function destination(p){
    const s=copy(p)
    s.site=Math.round(s.site)
    const [,,,x,z,heading]=siteList(s)[s.site]
    if(stellar(s.scene)&&nodeFor(s).moon){
        const kind=nodeFor(s).kind
        const wide=kind===28||kind===21||kind===27
        Object.assign(s,{distance:1+.34/6000,roll:0,angle:wide?63:kind===20?25:kind===24?43:49,
            heading:heading*rad,tilt:wide?-.258:kind===20?-.056:-.151,travel:[x,0,z],speed:0,days:photoDay(s)})
        return s
    }
    Object.assign(s,{distance:1+(cloudsFor(s)?1:.34)/6000,roll:0,angle:66,
        heading:heading*rad,tilt:cloudsFor(s)?.34:s.scene===9?-.084:.094,travel:[x,0,z]})
    return s
}
function galaxyView(s,kind){
    const p=initial(s.scene)
    if(kind==='side')Object.assign(p,{pitch:.025,roll:0,distance:3.6})
    if(kind==='face')Object.assign(p,{pitch:1.54,roll:0})
    if(kind==='inside')Object.assign(p,{distance:.48,pitch:.076,angle:79,yaw:.55,roll:.15,focus:[.134,.016,-.106]})
    return {...p,air:s.air,speed:s.speed,time:s.time}
}
function planetFrame(s,site=sites[s.scene],terrain=s.scene,kind=s.scene,turnAngle=0){
    const h=height(s),gas=cloudsFor(s)
    const approach=1-smooth(Math.log(stellar(s.scene)?95:420),Math.log(13000),Math.log(h))
    const angle=k=>mix(site[0][k],(site[1]||site[0])[k],s.site)*rad+(k===1?turnAngle:0)
    const phase=arc(s.phase,0,approach)
    const yaw=(s.slew===undefined?arc(s.yaw,angle(1),approach):s.yaw+s.slew*approach)-phase
    let pitch=mix(s.pitch,angle(2),approach)
    // 环带径向范围内从环面一侧绕开。
    if(kind===3||kind===11){
        const safe=smooth(1.02,1.18,s.distance)*(1-smooth(2.32,2.65,s.distance))
        pitch=mix(pitch,Math.max(pitch,.044),safe)
    }
    if(stellar(s.scene))s.heading*=1-smooth(Math.log(1.5),Math.log(13000),Math.log(h))
    const {cos,sin}=Math
    const zenith=[sin(yaw)*cos(pitch),sin(pitch),cos(yaw)*cos(pitch)]
    const east=[cos(yaw),0,-sin(yaw)],north=cross(zenith,east)
    const along=add(scale(north,cos(s.heading)),east,sin(s.heading))
    const turn=1-smooth(-.75,Math.log(470),Math.log(h))
    const down=mix(Math.PI*.5,s.tilt,turn)
    const front=add(scale(along,cos(down)),zenith,-sin(down))
    const base=add(scale(east,cos(s.heading)),north,-sin(s.heading))
    const right=add(scale(base,cos(s.roll)),cross(base,front),sin(s.roll))
    const squash=kind===3?1.1:kind===10?1.063:1
    const radius=1/Math.hypot(zenith[0],zenith[1]*squash,zenith[2])
    // 远距沿用原轨道半径，低空才以扁球局部半径为高度基准。
    const eye=scale(zenith,mix(radius,1,smooth(850,3800,h))+h/6000)
    const drift=gas?42*Math.tanh(h*.61/42):16*Math.tanh(h*.19/16)
    const x=s.travel[0]-sin(s.heading)*drift,z=s.travel[2]+cos(s.heading)*drift
    const y=gas?13.2+Math.log(h)*4.6+h*.35:h+elevation(terrain,x,z)
    return {front,eye,up:cross(right,front),right,east,north,zenith,altitude:h,
        localEye:[x,y,z],phase:s.phase,scene:s.scene,light:s.light-phase,air:s.air,time:s.time,view:projection(s)}
}
function steer(s,dx,dy){
    if(landing(s)&&height(s)<1900){
        s.heading+=dx
        s.tilt=clamp(s.tilt+dy,-1.48,1.48)
    }else{
        s.yaw-=dx
        s.pitch=clamp(s.pitch+dy,-1.55,1.55)
    }
}

function initial(scene){
    if(stellar(scene))return atlasPose(scene)
    const [distance,pitch,roll,light=-60]=[
        [9.32,.119,-.23],[4.33,.29,-.22,-79],[4.42,.17,.17,-60],
        [6.58,.31,-.33,-53],[11.8,.16,-.55],[1,0,-.2],[1,0,0],[4.56,0,0,-52],
        [4.4,.21,-.21,-66],[4.4,.1,.18,-59],[4.47,-.09,-.16,-47],
        [5.87,.38,-1.31,-50],[4.35,-.13,.26,-49],
        [3.71,.87,-.24],[3.86,.31,.37],[3.64,1.04,-.16],[3.52,.91,-.33],
        [3.58,.55,.42],[4.05,1.11,.27],[3.78,1.21,-.23],[3.62,.115,-.13],
        [3.81,.29,.52],[3.84,.15,-.52],[3.64,.73,.44],[3.54,.16,.44]
    ][scene]
    return {scene,phase:0,site:0,distance,pitch,roll,yaw:0,heading:0,tilt:0,light:light*rad,speed:1,air:1,
        angle:flying(scene)?64:38,focus:[0,0,0],time:0,anchor:-1,
        travel:[0,0,scene===5?-2.6:0]}
}
const stages=Array.from({length:25+systems.length},(_,i)=>({pose:initial(i),A:null,B:null,duration:10}))
let id=0, state=stages[0].pose, goal=copy(state), move=null
const keys=new Set()
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const projection=s=>{
    const aspect=innerWidth/innerHeight
    const fit= s.scene===7?1.57:s.scene===0?1.22:s.scene===3?1.39:galaxy(s.scene)?1.28:.96
    return 2*Math.tan(s.angle*rad/2)*(flying(s.scene)?1:Math.max(1,fit/aspect))
}
function frameFor(s){
    if(stellar(s.scene))return atlasFrame(s)
    if(isPlanet(s.scene))return planetFrame(s)
    // 虫洞的通道轴会随航向平滑转动，操纵时仍可看向侧壁。
    const route=camera({...s,yaw:s.yaw-s.heading,pitch:s.pitch-s.tilt})
    return {...camera(s),routeX:route.right,routeY:route.up,routeZ:route.front,scene:s.scene,light:s.light,air:s.air,time:s.time,
        view:projection(s),travel:s.travel}
}
function shortest(s){
    if(landing(s))return 1+(cloudsFor(s)?.17:.27)/6000
    if(stellar(s.scene))return nodeFor(s).map?.34:1.16
    if(galaxy(s.scene))return .008
    if(s.scene===7)return (sizes[s.anchor]||sizes[0])*1.13
    return [1.53,1.085,1.085,2.38,.74,.01,.01][s.scene]+Math.hypot(...s.focus)
}
function protect(s){
    // 不让相机进入地表、视界或星环。尺度页按各球心单独检查。
    s.pitch=clamp(s.pitch,-1.55,1.55)
    s.distance=clamp(s.distance,shortest(s),s.scene===7?14:40)
    if(s.scene===7){
        const dir=scale(camera(s).front,-1)
        offsets.forEach((x,i)=>{
            const rel=add([x,0,0],s.focus,-1)
            const along=dot(rel,dir)
            const r=sizes[i]*1.08
            const delta=r*r-dot(rel,rel)+along*along
            if(delta>0&&Math.abs(s.distance-along)<Math.sqrt(delta))
                s.distance=along+Math.sqrt(delta)
        })
    }
    return s
}
function focusScale(s,distance,anchor){
    s.anchor=anchor
    const x=offsets[anchor]??0
    s.distance=distance
    const end=anchor===3?3.65:1.03
    s.focus=[x*(1-ease(clamp((distance-end)/(4.56-end),0,1))),0,0]
    return s
}
function zoomBy(amount){
    if(landing(goal)){
        goal.distance=1+height(goal)*Math.exp(amount*1.48)/6000
    }else if(flying(id))goal.angle=clamp(goal.angle*Math.exp(amount),20,90)
    else{
        goal.distance=clamp(goal.distance*Math.exp(amount),shortest(goal),id===7?14:40)
        if(id===7)focusScale(goal,goal.distance,goal.anchor<0?0:goal.anchor)
    }
    protect(goal)
}
function dolly(a,b,t){
    const s=copy(a)
    for(const key of ['yaw','roll','light','heading','tilt','phase'])s[key]=arc(a[key],b[key],t)
    for(const key of ['site','pitch','speed','air','angle'])s[key]=mix(a[key],b[key],t)
    s.focus=add(scale(a.focus,1-t),b.focus,t)
    s.travel=add(scale(a.travel,1-t),b.travel,t)
    s.distance=Math.exp(mix(Math.log(a.distance),Math.log(b.distance),t))
    if(stellar(s.scene))return atlasDolly(a,b,t,s)
    if(isPlanet(s.scene)){
        s.distance=1+Math.exp(mix(Math.log(height(a)),Math.log(height(b)),t))/6000
    }
    if(s.scene===7){
        // 跨天体先退到安全全景。同目标拉近时镜头始终追随该天体。
        if(a.anchor!==b.anchor && a.distance<4.55 && b.distance<4.55){
            const first=t<.5
            const mid=initial(7)
            mid.anchor=first?a.anchor:b.anchor
            return first?dolly(a,mid,ease(2*t)):dolly(mid,b,ease(2*t-1))
        }
        s.anchor=b.distance>=4.55?a.anchor:b.anchor
        focusScale(s,s.distance,s.anchor)
    }
    return protect(s)
}
function preset(which){
    if(stellar(id)){
        const p=atlasPose(id,state.anchor)
        p.site=Math.round(state.site)
        if(which==='A')return p
        if(landing(p))return destination(p)
        if(nodeFor(p).map)return atlasPose(id,system(id).nodes.find(n=>n.up===p.anchor&&!n.map).index)
        return {...p,distance:1.73,yaw:1.27,pitch:-.22}
    }
    const p=initial(id)
    if(isPlanet(id))p.site=Math.round(state.site)
    if(which==='A')return p
    if(isPlanet(id))return destination(p)
    if(galaxy(id))return galaxyView(p,'inside')
    if(flying(id))p.travel[2]-=id===5?3:17
    else if(id===7)return focusScale(p,sizes[1]*4.5,1)
    else {
        p.yaw=.85
        p.distance*=id===0?.75:.66
        p.pitch=.41
    }
    p.roll+=.24
    return p
}
function begin(a,b,seconds,auto=false){
    keys.clear()
    move={a:copy(a),b:copy(b),seconds,start:null,auto}
    if(stellar(id)){
        if(auto)transport(false)
        const photo=nodeFor(b).moon&&height(b)<1&&b.speed===0
        move.seek=photo||auto&&b.restore
        atlasUI(b)
    }
    if(!auto)transport(true)
}
function stop(){
    move=null
    goal=copy(state)
    if(stellar(id))goal.weights={[state.anchor]:1}
    transport(false)
    if(stellar(id))atlasUI(state)
}
function advance(t,dt){
    if(move){
        if(move.start===null)move.start=t
        const {a,b,start,seconds}=move
        const f=clamp((t-start)/1000/seconds,0,1)
        state=f===1?copy(b):dolly(a,b,ease(f))
        // 解析积分平滑变速，录屏卡帧不会拖长镜头或改变相位。
        state.time=a.time+seconds*(a.speed*f+(b.speed-a.speed)*(f**3-.5*f**4))
        if(stellar(id)){
            state.days=move.seek?mix(a.days,b.days,ease(f)):orbitTime(a,b,f,seconds)
            delete state.restore
        }
        if(!move.auto)$('progress').style.width=(f*100)+'%'
        if(f===1)stop()
    }else{
        const axis=(p,n)=>Number(keys.has(p))-Number(keys.has(n))
        const x=axis('d','a'),y=axis('e','q'),z=axis('w','s')
        if(id===6){
            goal.heading=arc(goal.heading,goal.yaw,1-Math.exp(-dt*1.36*goal.speed))
            goal.tilt=mix(goal.tilt,goal.pitch,1-Math.exp(-dt*1.36*goal.speed))
        }
        const {up,right,front}=camera(id===6?
            {...goal,yaw:goal.yaw-goal.heading,pitch:goal.pitch-goal.tilt}:goal)
        goal.roll+=axis('arrowright','arrowleft')*dt
        const k=1-Math.exp(-dt*13)
        if(landing(goal)){
            const h=height(goal)
            // 高空向前推进，接近地平线后把前进速度逐渐转到切平面。
            const push=smooth(cloudsFor(goal)?1.5:.58,12,h)
            if(z&&push>0)zoomBy(-z*dt*.99*push)
            if(h<100){
                const v=(cloudsFor(goal)?6.2:1.65)+Math.min(55,h)*.86
                const a=goal.heading
                goal.travel[0]+=(Math.cos(a)*x+Math.sin(a)*z*(1-push))*v*dt
                goal.travel[2]+=(Math.sin(a)*x-Math.cos(a)*z*(1-push))*v*dt
            }else if(h<1900)goal.heading+=x*dt
            else goal.yaw+=x*dt
            if(y)zoomBy(y*dt*1.13)
            if(!stellar(id))goal.phase+=goal.speed*dt*(id===9?-.015:.030)*smooth(13000,17000,h)
        }else if(flying(id)){
            goal.travel=add(goal.travel,front,dt*((id===5?.29:1.76)*goal.speed+z*2))
            goal.travel=add(add(goal.travel,right,x*dt),up,y*dt)
            if(id===6){
                for(let i=0;i<2;i++)goal.travel[i]=clamp(goal.travel[i],-.75,.75)
            }
        }else{
            if(z)zoomBy(-z*dt*(id===7?1.6:galaxy(id)?1.18:.73))
            if(id===7||stellar(id)){
                goal.yaw+=x*dt
                goal.pitch+=y*dt
            }else{
                const mag=dt*goal.distance*.21
                goal.focus=add(add(goal.focus,right,x*mag),up,y*mag)
                const r=Math.hypot(...goal.focus)
                if(r>1.1)goal.focus=scale(goal.focus,1.1/r)
            }
        }
        protect(goal)
        const phase=state.time+dt*goal.speed
        state=dolly(state,goal,k)
        state.time=phase
        goal.time=phase
        if(stellar(id))goal.days=state.days+=dt*goal.speed*goal.rate
    }
    stages[id].pose=state
}
