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
console.log('Offline catalogue and hierarchy checks passed')
