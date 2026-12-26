// 目录冻结于 2026-12-26。系外周期、半径或最低质量取 NASA 档案摘要，卫星用 JPL 平均轨道根数与物理参数。
// kind 1–12 沿用旧行星，14 冥王星，20–40 卫星，50–55 推想地貌，负值为光球类型。
const systems=[]
const stellar=i=>i>=25
const system=i=>systems[i-25]
const dayYear=365.25
const tau=2*Math.PI
const stellarTypes=['','黄矮星','橙矮星','红矮星','白色恒星','红超巨星','蓝超巨星','白矮星','黄超巨星','蓝白恒星','年轻伴星']
function family(name,en,story,period,extent=6){
    const root={name,en,story,r:extent,map:true,up:0,index:0}
    const sys={name,en,story,nodes:[root],period}
    systems.push(sys)
    return sys
}
function member(sys,props){
    const item={up:0,axis:0,period:0,phase:0,index:sys.nodes.length,...props}
    sys.nodes.push(item)
    return item
}
function star(sys,name,en,kind,r,axis=0,period=0,phase=0,story='',up=0){
    return member(sys,{name,en,kind:-kind,r,axis,period,phase,up,star:true,story:stellarTypes[kind]+'。'+story})
}
function pair(sys,a,b,sep,ratio,period,phase=1.29){
    const x=sep*ratio/(1+ratio)
    Object.assign(a,{axis:x,period,phase:phase+Math.PI})
    Object.assign(b,{axis:sep-x,period,phase})
}
const sol=family('太阳系','SOLAR SYSTEM','太阳系的八颗行星和矮行星冥王星。选中有卫星的行星后打开卫星轨道，比较公转与潮汐锁定。',87.97,10.6)
star(sol,'太阳','Sun · G2 V',1,1.07,0,0,0,'光球有效温度约 5772 K。太阳黑子比周围冷，拱形日珥与磁场活动有关。')
const solarBodies={}
;[
    ['水星','Mercury',8,2440,87.97,58.65,.144],
    ['金星','Venus',9,6052,224.7,-243,.18],
    ['地球','Earth',1,6371,365.256,.997,.213],
    ['火星','Mars',2,3390,686.98,1.026,.161],
    ['木星','Jupiter',10,69911,4332.59,.414,.433],
    ['土星','Saturn',3,58232,10759,.444,.359],
    ['天王星','Uranus',11,25362,30687,-.718,.245],
    ['海王星','Neptune',12,24622,60190,.671,.227],
    ['冥王星','Pluto',14,1188,90560,-6.387,.142]
].forEach(([name,en,kind,km,period,spin,r],i)=>{
    solarBodies[kind]=member(sol,{name,en,kind,km,period,spin,r,axis:2.06+i*1.03,phase:[1.3,-.58,2.12,-2.02,.39,-1.36,2.95,1.46,-.32][i],
        story:(kind===14?'矮行星。氮冰构成了明亮的斯普特尼克平原，冥卫一与它相互潮汐锁定。':'行星。')+
        '平均半径约 '+km+' 千米，公转约 '+period+' 天。',terrain:kind===14?31:kind,gas:[3,10,11,12].includes(kind)})
})
const moons=[
    [1,'月球','Moon',1737.4,384400,27.322,8,'月海是古代熔岩平原。月球自转与公转同步，地球始终悬在近侧的天空。'],
    [2,'火卫一','Phobos',11.08,9375,.3187,8,'不规则的近卫星，斯蒂克尼陨石坑占据了很大一片表面。公转比火星自转更快。'],
    [2,'火卫二','Deimos',6.2,23457,1.2625,9,'形状不规则。厚厚的松散沉积物填平了许多小坑。'],
    [10,'木卫一','Io',1821.5,421800,1.769,9,'潮汐加热驱动密集的火山活动，含硫沉积物铺出黄、红与黑色斑块。'],
    [10,'木卫二','Europa',1560.8,671100,3.551,30,'冰壳上长长的双脊彼此交错。磁场测量支持冰下存在导电的咸水海洋。'],
    [10,'木卫三','Ganymede',2631.2,1070400,7.155,31,'太阳系最大的卫星，暗老地块与较亮的沟槽地带相间，还有自身的磁场。'],
    [10,'木卫四','Callisto',2410.3,1882700,16.69,8,'古老暗地表密布明亮撞击痕迹。瓦尔哈拉盆地周围能看到多重同心环。'],
    [3,'土卫一','Mimas',198.2,186000,.94242,8,'巨大的赫歇尔撞击坑内有中央峰。'],
    [3,'土卫二','Enceladus',252.1,238400,1.3702,30,'南极虎纹裂隙喷出水蒸气和冰粒，补给了土星的 E 环。主环在这里几乎侧对着你。'],
    [3,'土卫三','Tethys',531.1,295000,1.8878,30,'大撞击坑奥德修斯与横贯冰面的伊萨卡峡谷都是标志性地貌。'],
    [3,'土卫四','Dione',561.4,377700,2.7369,31,'细丝般的亮纹是地壳拉伸形成的冰崖。'],
    [3,'土卫五','Rhea',763.5,527200,4.5175,8,'冰质表面留有许多古老的撞击盆地和放射状亮纹。'],
    [3,'土卫六','Titan · 泰坦',2574.8,1221900,15.9454,32,'厚重的橙色有机雾霾下，极区有液态甲烷和乙烷湖。为拍摄减薄了雾霾。'],
    [3,'土卫八','Iapetus',734.3,3561700,79.331,31,'迎向公转方向的一侧大面积变暗。明暗两区交界显著，赤道隆起一道山脊。'],
    [11,'天卫一','Ariel',578.9,190929,2.5204,30,'深切的峡谷与较平整的谷底显示冰壳曾经发生过改造。'],
    [11,'天卫二','Umbriel',584.7,265986,4.1442,8,'暗淡而古老的表面上，温达坑底的亮环格外醒目。'],
    [11,'天卫三','Titania',788.9,436298,8.7059,31,'天王星最大的卫星。长距离断层与裂谷穿过坑洼地面。'],
    [11,'天卫四','Oberon',761.4,583511,13.4632,8,'古老的撞击地貌中有些坑底被暗色物质覆盖。'],
    [11,'天卫五','Miranda',235.8,129846,1.4135,31,'在天王星五大卫星中最靠内。冠状地形、陡崖和条纹像拼接在一起。'],
    [12,'海卫一','Triton',1352.6,354800,5.877,30,'沿相对海王星自转相反的方向公转，可能是被捕获的天体。极区有氮霜与暗色喷迹。'],
    [14,'冥卫一','Charon · 卡戎',606,19600,6.3872,31,'同冥王星绕位于两者之间的共同质心运动。北极呈暗红色，赤道附近有巨型峡谷。']
]
moons.forEach(([host,name,en,km,axisKm,period,terrain,desc],i)=>{
    const parent=solarBodies[host]
    const node=member(sol,{name,en,km,axisKm,period,terrain,kind:i+20,moon:true,parent:parent.index,up:parent.index,
        phase:1.15+i*2.399,story:desc+' 平均半径约 '+km+' 千米，轨道半长轴约 '+axisKm+' 千米，公转约 '+period+' 天。'})
    ;(parent.children??=[]).push(node.index)
})
for(const p of Object.values(solarBodies)){
    if(!p.children)continue
    const list=p.children.map(i=>sol.nodes[i]).sort((a,b)=>a.period-b.period)
    p.children=list.map(n=>n.index)
    const group=member(sol,{name:p.name+'卫星群',en:p.en+' · Moons',map:true,parent:p.index,up:p.index,
        story:(p.kind===14?'双体共同质心在冥王星之外。':'选录 '+list.length+' 颗天然卫星。')+'距离与卫星大小为分级示意，近地回望按实际半径和均距估算视直径。'})
    p.group=group.index
    list.forEach((n,i)=>{n.up=p.group;n.axis=p.kind===14?12:3.32+1.29*i;n.r=p.kind===14?.51:.126+.25*Math.sqrt(n.km/2632)})
    group.r=p.kind===14?11.85:list.at(-1).axis+.54
}
// 系外行星按周期排列。最后一列为美术设定，未知半径不从质量外推。
function worldsOf(sys,host,rows,outer=5.3,inner=2){
    rows.forEach(([suffix,period,size,kind,alias=''],i)=>{
        const axis=rows.length===1?outer:mix(inner,outer,i/(rows.length-1))
        const gas=kind>=54
        const story='公转约 '+(period===19000?'52 年（按 16.4 au 估算）':period+' 天')+'。'+
            (typeof size==='number'?'半径约为地球的 '+size+' 倍。':size+'，半径未在此采用。')+
            ['火山岩原','风蚀峡谷','裂冰荒原','撞击高地','涡旋云海','层状云带'][kind-50]+'为艺术想象，成分与宜居性不能据此判断。'
        const name=(host?.prefix||sys.name)+' '+suffix
        const en=(host?.prefixEn||sys.en)+' '+suffix
        member(sys,{name,en:en+(alias?' · '+alias:''),story,host:host?.index||0,up:host?.hub||0,period,axis,kind,gas,
            phase:1.04+i*2.4,r:.19+.067*Math.sqrt(typeof size==='number'?size:gas?7:1),
            terrain:[9,2,30,8,10,12][kind-50]})
    })
}
const alpha=family('半人马座 α','α Centauri','南门二 A、B 约 80 年互绕一周。遥远的比邻星拥有自己的行星。这里只展示已确认的 d 和 b，排除候选 c 与 A 星候选。',80*dayYear,8)
const aa=star(alpha,'南门二 A','Rigil Kentaurus',1,1.03)
const ab=star(alpha,'南门二 B','Toliman',2,.76)
pair(alpha,aa,ab,4,.84,80*dayYear)
const prox=star(alpha,'比邻星','Proxima Cen',3,.48,7.15,550000*dayYear,1.61,'半人马座 α C。距我们约 4.24 光年，活动强烈。')
function subsystem(sys,host,name,en,story){
    host.hub=member(sys,{name,en,story,origin:host.index,map:true,r:3.77}).index
    host.up=host.hub
    host.prefix=host.name
    host.prefixEn=host.en
}
subsystem(alpha,prox,'比邻星行星系','Proxima Cen','仅 d、b 已确认。缩到远伴星附近后时钟切换到短周期。')
worldsOf(alpha,prox,[['d',5.12,'最低质量约为地球的 0.26 倍',53],['b',11.18,'最低质量约为地球的 1.06 倍',51]],3.16,1.55)
function single(name,en,kind,story,rows){
    const sys=family(name,en,story,rows[0][1],rows.length===1?4.92:rows.length>5?7.48:6)
    const host=star(sys,name+' 主星',en,kind,kind===3?.81:1.07)
    worldsOf(sys,host,rows,sys.nodes[0].r-.79)
}
single('TRAPPIST-1','TRAPPIST-1',3,'特拉比斯特一号，又名 2MASS J23062928-0502285。七颗地球大小的行星围绕超冷红矮星，周期构成近共振链。',[
    ['b',1.51,1.12,50],['c',2.42,1.10,53],['d',4.05,.79,51],['e',6.10,.92,51],['f',9.21,1.05,52],['g',12.35,1.13,52],['h',18.77,.76,53]])
const binary=family('开普勒-16','Kepler-16','双星约 41.08 天互绕，质量约为太阳的 0.69 与 0.20 倍。行星 b 在外侧环绕双星共同质心。',41.08)
pair(binary,star(binary,'开普勒-16 A','Kepler-16 A',2,.69),star(binary,'开普勒-16 B','Kepler-16 B',3,.342),2.58,.20/.69,41.08)
worldsOf(binary,null,[['b',228.78,8.45,55]])
single('开普勒-186','Kepler-186',3,'五颗凌日行星。最外侧的 f 位于估算宜居带，这并不能证明它有液态水。',[
    ['b',3.89,1.07,50],['c',7.27,1.25,51],['d',13.34,1.4,53],['e',22.41,1.27,51],['f',129.94,1.17,52]])
single('开普勒-452','Kepler-452',1,'b 的一年与地球相近。档案列为已确认，但其弱凌日信号的可靠性仍有讨论，地表性质未知。',[['b',384.84,1.63,51]])
single('开普勒-90','Kepler-90',1,'又名 KOI-351。八颗已确认行星中，编号 i 的行星按周期排第三。',[
    ['b',7.01,1.31,50],['c',8.72,1.19,53],['i',14.45,1.32,51],['d',59.74,2.87,55],['e',91.94,2.66,54],['f',124.91,2.88,55],['g',210.74,'质量约为地球的 15 倍',54],['h',331.6,'质量约为地球的 203 倍',55]])
single('飞马座 51','51 Peg',1,'第一颗被发现围绕类太阳恒星运行的系外行星就属于这里。它只需约四天就绕完一周。',[['b',4.23,'档案质量约为地球的 194 倍',54,'Dimidium']])
const crab=family('巨蟹座 55','55 Cnc','又名 ρ¹ Cancri。主星 A 有五颗确认行星，远伴星 B 另有两颗，分别按公转周期排序。',.74,8.6)
const ca=star(crab,'巨蟹座 55 A','Copernicus',2,.94)
const cb=star(crab,'巨蟹座 55 B','55 Cnc B',3,.473,7.57,0,1.57)
subsystem(crab,cb,'55 B 行星系','55 Cnc B','远伴星是红矮星，径向速度观测给出了两颗行星的最低质量。')
worldsOf(crab,ca,[['e',.74,1.88,50,'Janssen'],['b',14.65,'最低质量约为地球的 276 倍',54,'Galileo'],['c',44.39,'最低质量约为地球的 56.6 倍',55,'Brahe'],['f',260.58,'最低质量约为地球的 48.5 倍',54,'Harriot'],['d',4799,'最低质量约为地球的 1214 倍',55,'Lipperhey']],5.43)
worldsOf(crab,cb,[['b',6.8,'最低质量约为地球的 3.5 倍',51],['c',33.75,'最低质量约为地球的 5.3 倍',55]],3.16,1.48)
single('HR 8799','HR 8799',4,'四颗年轻巨行星可直接成像。红外观测能追踪轨道弧段，周期和尺寸为模型估计。',[
    ['e',19000,13.11,54],['d',37000,13,55],['c',69000,13,54],['b',170000,13,55]])
single('TOI-700','TOI-700',3,'凌日巡天发现的四行星系统。按轨道从内到外是 b、c、e、d。',[
    ['b',9.98,.96,53],['c',16.05,2.54,54],['e',27.81,.92,51],['d',37.42,1.15,52]])
single('K2-18','K2-18',3,'内侧 c 来自径向速度观测，外侧 b 可凌日。对 b 大气的解释仍在研究，未确定有海洋或生命。',[
    ['c',8.96,'最低质量约为地球的 7.51 倍',55],['b',32.94,2.37,54]])
const dog=family('天狼星','Sirius · α CMa','天狼星 A 与白矮星 B 相互绕行约 50 年。B 是恒星演化留下的致密星核，画面大幅放大。',50*dayYear,4.3)
pair(dog,star(dog,'天狼星 A','Sirius A',4,1.18),star(dog,'天狼星 B','Sirius B',7,.254),4.53,.49,dog.period)
const vega=family('织女星','Vega · α Lyr','自转极快，赤道膨出。薄薄的碎屑盘围绕恒星，未加入任何未确认行星。',1,3.45)
star(vega,'织女星','Vega',4,1.23)
const bet=family('参宿四','Betelgeuse · α Ori','不规则的巨大对流胞改变光度。约六年的长周期与近伴星 Siwarha 的证据有关，伴星性质仍在研究。',2100,4.3)
pair(bet,star(bet,'参宿四','Betelgeuse',5,1.56),star(bet,'参宿四伴星','Siwarha',10,.155,0,0,0,'类型、质量及轨道仍不确定。'),3.48,.065,bet.period)
const rigel=family('参宿七','Rigel · β Ori','蓝超巨星 A 远处的伴星组包含 B 与 C，B 又是分光双星 Ba、Bb。外层仅示意层级，未设未知公转速度。',9.86,6.9)
star(rigel,'参宿七 A','Rigel A',6,1.86)
const bc=member(rigel,{name:'参宿七 BC',en:'Rigel BC',map:true,r:2.48,axis:4.6,phase:1.62,story:'放大远伴星组，观察 B 内部的近双星与外侧 C。'})
const ra=star(rigel,'参宿七 Ba','Rigel Ba',9,.32,0,0,0,'',bc.index)
const rb=star(rigel,'参宿七 Bb','Rigel Bb',9,.29,0,0,0,'',bc.index)
pair(rigel,ra,rb,1.28,.8,9.86)
star(rigel,'参宿七 C','Rigel C',9,.31,2.05,0,1.24,'',bc.index)
const pole=family('北极星','Polaris · α UMi','勾陈一。造父变星 Aa 与 Ab 组成约 29.6 年的近双星，远伴星 B 的间隔在这里大幅压缩。',29.59*dayYear,6.8)
pair(pole,star(pole,'北极星 Aa','Polaris Aa',8,1.15),star(pole,'北极星 Ab','Polaris Ab',4,.39),3.45,.25,pole.period)
star(pole,'北极星 B','Polaris B',4,.37,5.91,0,-1.41)
const ant=family('心宿二','Antares · α Sco','红超巨星与蓝白色伴星对照鲜明。两星间的视距很小，真实空间间距与轨道有不确定性，此处固定相对位置。',180,4.8)
star(ant,'心宿二 A','Antares A',5,1.66)
star(ant,'心宿二 B','Antares B',9,.43,4,0,1.35)
