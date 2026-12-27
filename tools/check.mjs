// 在构建后运行。检查离线目录、轨道层次、锁定与回望时刻，不依赖浏览器或外部数据。
import { readFileSync } from 'node:fs'
import { runInNewContext } from 'node:vm'
import assert from 'node:assert/strict'

const read = path => readFileSync(new URL('../' + path, import.meta.url), 'utf8')
const html = read('index.html')
assert.ok(!html.includes('@@') && !/<(?:script|img)[^>]*\bsrc=/i.test(html))
const modules = ['systems.js', 'orbits.js', 'camera.js'].map(name => read('src/' + name).trim())
for (const source of modules) assert.ok(html.includes(source))

const atlas = runInNewContext([
    'const mix=(a,b,t)=>a+(b-a)*t',
    'const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))',
    'const add=(a,b,s=1)=>a.map((x,i)=>x+b[i]*s)',
    'const scale=(a,s)=>a.map(x=>x*s)',
    ...modules,
    '({systems,atlasPose,moonAngle,angleAt,photoDay,destination,siteList,layout,dolly})'
].join('\n'))
const counts = [9,2,7,1,5,1,8,1,7,4,4,2,0,0,0,0,0,0]
assert.equal(atlas.systems.length, counts.length)
for (const [k, sys] of atlas.systems.entries()) {
    assert.equal(sys.nodes.filter(n => n.terrain && !n.moon).length, counts[k])
    // 全景保留各系统的可见行星。按默认 1 倍、60 帧计算弧长，避免整圈跳转被相同端点掩盖。
    const overview = atlas.atlasPose(k+25)
    const {bodies} = atlas.layout(overview)
    assert.equal(bodies.filter(b=>b.n.terrain&&!b.n.moon).length,overview.scene===26?0:counts[k])
    for (const {n,axis,r} of bodies) {
        if (!n.period) continue
        const step = axis * 2 * Math.PI * overview.rate / (60 * n.period)
        assert.ok(step<r, `Excessive orbit step in overview: ${n.en}`)
    }
    const hosts = new Map()
    for (const n of sys.nodes.slice(1)) {
        const ancestors = new Set()
        for (let p=n; p.index; p=sys.nodes[p.up]) {
            assert.ok(!ancestors.has(p))
            ancestors.add(p)
        }
        if (n.star) assert.ok(!n.terrain)
        if (!n.terrain) continue
        const pose = atlas.atlasPose(k+25,n.index)
        assert.ok(atlas.siteList(pose).length)
        assert.ok(Number.isFinite(atlas.destination(pose).distance))
        if (!n.moon) {
            const host=n.host||0
            assert.ok(n.period>(hosts.get(host)||0))
            hosts.set(host,n.period)
            continue
        }
        const planet=sys.nodes[n.parent]
        assert.ok(planet.children.includes(n.index))
        assert.equal(planet.group,n.up)
        const delta=atlas.moonAngle(n,n.period)-atlas.moonAngle(n,0)
        assert.ok(Math.abs(Math.abs(delta)-2*Math.PI)<1e-9)
        assert.equal(Math.sign(delta*planet.spin),n.en==='Triton'?-1:1)
        for (const days of [-13,0,879.5]) {
            const time=atlas.photoDay({...pose,days})
            const phase=atlas.angleAt(planet,time)-atlas.moonAngle(n,time)
            assert.ok(Math.cos(phase)<0 && Math.sin(phase)<0)
        }
    }
}
assert.equal(atlas.systems[0].nodes.filter(n=>n.moon).length,21)
assert.equal(atlas.systems.flatMap(s=>s.nodes).filter(n=>n.star).length,30)

// 全景和南门二近景只显示恒星，进入比邻星行星系、母星或任一行星后才显示子行星。
const visible = pose => Array.from(atlas.layout(pose).bodies, b=>b.n.name)
const stars = ['南门二 A','南门二 B','比邻星']
const local = [...stars,'比邻星 d','比邻星 b']
const wide = atlas.atlasPose(26)
for (const i of [0,1,2]) assert.deepEqual(visible(atlas.atlasPose(26,i)),stars)
for (const i of [3,4,5,6]) {
    const target = atlas.atlasPose(26,i)
    assert.deepEqual(visible(target),local)
    // 跨层运镜中，尚未显示的目标也需要参与焦点插值。
    for (const [a,b] of [[wide,target],[target,wide]]) {
        for (const t of [.25,.75]) {
            const pose = atlas.dolly(a,b,t)
            const {focus,base} = atlas.layout(pose)
            assert.ok(focus.every(Number.isFinite) && base>0)
            assert.deepEqual(visible(pose),pose.anchor===0?stars:local)
        }
    }
}

assert.equal(visible(atlas.atlasPose(33)).length,9) // 巨蟹座 55 的两组行星全景均可见

// 把浏览器里发生闪断和遮星的投影送入实际的名称布局，矩形尺寸以 CSS 像素计。
const navigation = read('src/navigation.js').trim()
assert.ok(html.includes(navigation))
function labelView(scene, labels, panel={left:0,right:0,top:0,bottom:0}) {
    const children = Array.from(atlas.systems[scene-25].nodes, ({index}) => {
        const [textContent,width=0,height=21] = labels[index] || []
        return {textContent,style:{},getBoundingClientRect:()=>({width,height})}
    })
    const env = {
        id:scene, state:atlas.atlasPose(scene), innerWidth:1440, innerHeight:900,
        system:i=>atlas.systems[i-25], height:s=>(s.distance-1)*6000,
        canvas:{addEventListener(){}}, document:{querySelector:()=>({getBoundingClientRect:()=>panel})},
        $:key=>key==='tags'?{children}:{getAttribute:()=>'true'}
    }
    const render = runInNewContext(navigation+'\nskyLabels',env)
    return (points,now=0) => {
        env.projections=points
        render(now)
        return children.flatMap((el,i)=>el.hidden?[]:[i])
    }
}
function labelsAt(scene, points, labels) {
    return labelView(scene,labels)(points)
}
// 开普勒-186 c 平滑掠过主星名称的避让边界，两个按钮始终相距五十多像素。
for (const [x,y] of [[613.05,383.49],[612.85,383.60],[612.65,383.71]]) {
    assert.deepEqual(labelsAt(29,[
        {i:1,x:720,y:450,width:49.42,depth:3.57},
        {i:3,x,y,width:14.98,depth:3.85}
    ],{1:['K-186',49],3:['K-186 c',60]}),[1,3])
}
// 参宿七 Ba 经过 Bb 下方时，不能把名称压在另一颗星上。错开后两者均可标注。
for (const x of [957,840]) {
    assert.deepEqual(labelsAt(40,[
        {i:3,x,y:440,width:17,depth:3.53},
        {i:4,x:965,y:400,width:15,depth:3.67}
    ],{3:['参宿七 Ba',70,23],4:['参宿七 Bb',71,23]}),x===957?[4]:[3,4])
}
// 水星位于太阳前方时，即便太阳自身不显示名称，也要避开星盘。
assert.deepEqual(labelsAt(25,[
    {i:1,x:720,y:450,width:100,depth:5.6},
    {i:2,x:715,y:479,width:3.26,depth:5.45}
],{1:['太阳',39,23],2:['水星',39,23]}),[])
// 从 55 B 局部看 55 e 掠过左侧菜单，短暂露出时不闪现，持续离开后恢复。
const edge = labelView(33,{4:['55 e',41]},{left:35,right:255,top:160,bottom:720})
const pass = (x,t) => edge([{i:4,x,y:480,width:22,depth:4}],t)
assert.deepEqual(pass(270,0),[])
assert.deepEqual(pass(290,150),[])
assert.deepEqual(pass(270,170),[])
assert.deepEqual(pass(310,450),[4])
console.log('Offline catalogue, hierarchy and label checks passed')
