const rad=Math.PI/180
const mix=(a,b,t)=>a+(b-a)*t
const ease=t=>t*t*(3-2*t)
const arc=(a,b,t)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*t
const copy=pose=>({...pose,focus:[...pose.focus],travel:[...pose.travel]})
const sizes=[10,6378.1,71492,695700].map(x=>x/695700)
const offsets=[-1.7,-1.2,-.65,.8]
const targets=['中子星','地球','木星','太阳']
const labels=['约 20 km','12,756.2 km','142,984 km','1,391,400 km']
const flying=id=>id===5||id===6
function initial(scene){
    const [distance,pitch,roll,light=-60]=[
        [9.32,.119,-.23],[4.33,.29,-.22,-79],[4.42,.17,.17,-60],
        [6.58,.31,-.33,-53],[11.8,.16,-.55],[1,0,-.2],[1,0,0],[4.56,0,0,-52]
    ][scene]
    return {scene,distance,pitch,roll,yaw:0,heading:0,tilt:0,light:light*rad,speed:1,air:1,
        angle:flying(scene)?64:38,focus:[0,0,0],time:0,anchor:-1,
        travel:[0,0,scene===5?-2.6:0]}
}
const stages=Array.from({length:8},(_,i)=>({pose:initial(i),A:null,B:null,duration:10}))
let id=0, state=stages[0].pose, goal=copy(state), move=null
const keys=new Set()
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
const projection=s=>{
    const aspect=innerWidth/innerHeight
    const fit= s.scene===7?1.57:s.scene===0?1.22:s.scene===3?1.39:.96
    return 2*Math.tan(s.angle*rad/2)*(flying(s.scene)?1:Math.max(1,fit/aspect))
}
function frameFor(s){
    // 虫洞的通道轴会随航向平滑转动，操纵时仍可看向侧壁。
    const route=camera({...s,yaw:s.yaw-s.heading,pitch:s.pitch-s.tilt})
    return {...camera(s),routeX:route.right,routeY:route.up,routeZ:route.front,scene:s.scene,light:s.light,air:s.air,time:s.time,
        view:projection(s),travel:s.travel}
}
function shortest(s){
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
    if(flying(id))goal.angle=clamp(goal.angle*Math.exp(amount),20,90)
    else{
        goal.distance=clamp(goal.distance*Math.exp(amount),shortest(goal),id===7?14:40)
        if(id===7)focusScale(goal,goal.distance,goal.anchor<0?0:goal.anchor)
    }
    protect(goal)
}
function dolly(a,b,t){
    const s=copy(a)
    for(const key of ['yaw','roll','light','heading','tilt'])s[key]=arc(a[key],b[key],t)
    for(const key of ['pitch','speed','air','angle'])s[key]=mix(a[key],b[key],t)
    s.focus=add(scale(a.focus,1-t),b.focus,t)
    s.travel=add(scale(a.travel,1-t),b.travel,t)
    s.distance=Math.exp(mix(Math.log(a.distance),Math.log(b.distance),t))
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
    const p=initial(id)
    if(which==='A')return p
    if(flying(id))p.travel[2]-=id===5?3:17
    else if(id===7)return focusScale(p,sizes[1]*4.5,1)
    else {
        p.yaw=id===3?-.59:.85
        p.distance*=[.75,.73,.71,.53,.66][id]
        p.pitch=id===3?.077:.41
    }
    p.roll+=.24
    return p
}
function begin(a,b,seconds,auto=false){
    keys.clear()
    move={a:copy(a),b:copy(b),seconds,start:null,auto}
    if(!auto)transport(true)
}
function stop(){
    move=null
    goal=copy(state)
    transport(false)
}
function advance(t,dt){
    if(move){
        if(move.start===null)move.start=t
        const {a,b,start,seconds}=move
        const f=clamp((t-start)/1000/seconds,0,1)
        state=f===1?copy(b):dolly(a,b,ease(f))
        // 解析积分平滑变速，录屏卡帧不会拖长镜头或改变相位。
        state.time=a.time+seconds*(a.speed*f+(b.speed-a.speed)*(f**3-.5*f**4))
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
        if(flying(id)){
            goal.travel=add(goal.travel,front,dt*((id===5?.29:1.76)*goal.speed+z*2))
            goal.travel=add(add(goal.travel,right,x*dt),up,y*dt)
            if(id===6){
                for(let i=0;i<2;i++)goal.travel[i]=clamp(goal.travel[i],-.75,.75)
            }
        }else{
            if(z)zoomBy(-z*dt*(id===7?1.6:.73))
            if(id===7){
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
    }
    stages[id].pose=state
}
