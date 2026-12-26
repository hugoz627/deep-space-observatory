# 深空奇观 · Deep Space Observatory

双击根目录的 **[index.html](index.html)**，用启用图形加速的浏览器打开。文件可以单独拷走，支持断网和 `file://`。无需安装、构建、起服务或登录。GitHub 的源码预览不会运行页面，请先把 HTML 下载到本机。

## 从恒星系开始

**恒星系**展示恒星与绕行天体，默认打开太阳系。**知名恒星**展示六组名星及伴星。**星系**保留银河系等十二座星系。左侧分组旁的减号收起列表，窄屏横滑切换。旧版开场黑洞仍可按 **1** 直达。

- 试试首屏的 **日地月**。太阳在地球后方，城市灯火在背光面可见。拖动环绕，滚轮调距，点月球或用上方菜单，镜头就会跟随。点 **降落** 到近侧回望地球。卫星回望预设会平滑调整到侧光时刻并暂停，点 **继续** 可看母星相位和地表光照变化。
- 从太阳系点木星 → **卫星轨道** → 木卫二 → **降落**。再试土卫二，几乎沿环面看土星主环，细线和环影方向一致。退到卫星群后从上方俯看环带。原版行星页的地球、火星和四颗巨行星也有 **探索天然卫星** 入口。冥王星位于太阳系菜单的矮行星项。
- **返回轨道** 回到近观。顶部左箭头退到卫星群、母行星或系统，路径上有记录时恢复上级构图和公转时刻。可用卫星菜单直接切回母行星。**聚焦** 重置当前目标构图，**全景** 回到当前概览的预设距离，**R** 重置整套系统。点击标题旁的 i 查名称、数据与科普。
- 半人马座 α 的远伴星比邻星、巨蟹座 55 的 B 星、参宿七的 BC 伴星组有独立放大入口。开普勒-16 可同时看到内侧双星和外侧行星。选恒星后点 **看光球** 观察临边昏暗、亮区、暗斑与日冕，恒星没有降落操作。
- **暂停** 冻结系统时钟，**继续** 回到 1 倍。速度滑杆范围为 0–3 倍，顶栏显示当前换算值，例如「2 日/秒」代表现实一秒推进约两个模拟日。切换层次会改变步速。轨道线、投影名称可以一起关闭。拥挤或受遮挡的名称会避让或省略，菜单仍可选中。
- 同一套系统内可以跨目标拍摄。比如在木卫群记录 A，在木卫二冰面记录 B，再按空格。每次重播恢复 A 的时钟与跟随对象，按平滑变速积分。落地暂停的卫星镜头会转到 B 的回望时刻。普通动态镜头的 B 固定相对于目标的机位，行星相位、天气可能与手动记录时不同。建议跨层运镜至少 10 秒。

### 天体范围与尺度

18 个系统入口涵盖 30 个恒星或伴星目标、八大行星、矮行星冥王星、42 颗确认系外行星与 21 颗天然卫星，共 102 个可选实体。统计不重复计入原八大行星页和轨道概览。21 颗卫星是选集。参宿四伴星按目前证据示意，性质仍有待测定。未添加候选行星、假想系外卫星或虚构的生命迹象。

- 总览按轨道顺序分配圆形示意轨道，放大天体、压缩距离。双星按近似质量比分配质心两侧的轨道，冥王星和冥卫一也绕外部共同质心运行。未完整测定的远伴星可能固定位置。未模拟轨道偏心、轨道面倾斜、章动、互扰和光行时，初始相位不是某天的星历。天王星、冥王星的卫星层随母体反向，海卫一相对海王星自转逆行。
- 同一层公转保留周期比。主星和多数系外天体的自转、耀斑与云流速度为演示设定。跨层、回望、回退可重新定时。卫星以同步自转近似，朝母星的经线锁定。双星行星的盘面合成两个方向的漫射光，云间以质心方向近似。为避免示意球穿镜，近景会缩小非目标的远处天体，过近遮挡可淡出。
- 卫星落地时过渡到实际半径和平均轨距之比，母行星在三维空间里接受光照，受地平线和环面遮挡。环厚度低于一像素时加宽细线。火卫采用扰动的三轴形状，临近地表过渡到局部高度场。行星轴倾、日照纬度、云影与地形均有艺术化处理，不模拟完整食季或地理坐标。原 **宇宙尺度** 页仍按后文的统一半径渲染。
- 所有系外近景是**艺术想象**。23 颗采用可探索的岩石或冰壳设想，19 颗采用深厚大气设想。这是拍摄路线分类，不能用来判定真实成分、表面、海洋或宜居性。地形与云场按类型复用，部分目标有相似构造。卫星喷流、火山、极冠、裂谷、湖岸、母星光照与恒星活动都是原创程序化表现。

### 资料与日期

核对日为 **2026-12-26**。离线目录不会自动更新。确认名单与取整数据按 [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/) 各系统概览的 Confirmed Planet，按公转周期从内到外排列。下表链接直达对应档案。半径和质量是观测推导或模型估计，径向速度的最低质量与半径分开注明。多解时取概览摘要，未列不确定度，不将质量换算成已知半径。

| 系统 | 采用的行星 | 说明 |
| --- | --- | --- |
| [半人马座 α](https://exoplanetarchive.ipac.caltech.edu/overview/alf%20Cen) | 比邻星 d、b | 2 颗。排除 c、A 星候选与 B 星误报。参见 [ESO 近双星](https://www.eso.org/public/news/eso0307/) 与 [Kervella 等的远伴星轨道估计](https://arxiv.org/abs/1611.03495) |
| [TRAPPIST-1](https://exoplanetarchive.ipac.caltech.edu/overview/TRAPPIST-1) | b、c、d、e、f、g、h | 7 颗。[NASA 系统介绍](https://science.nasa.gov/exoplanets/trappist1/) |
| [开普勒-16](https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-16) | b | 1 颗。[NASA 环双星系统](https://science.nasa.gov/exoplanets/other-stars-other-worlds/kepler-16-b-almost-a-real-life-tatooine/) |
| [开普勒-186](https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-186) | b、c、d、e、f | 5 颗 |
| [开普勒-452](https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-452) | b | 1 颗。按档案状态纳入，弱信号的可靠性存在讨论 |
| [开普勒-90](https://exoplanetarchive.ipac.caltech.edu/overview/Kepler-90) | b、c、i、d、e、f、g、h | 8 颗。档案中另七颗以 KOI-351 列出 |
| [飞马座 51](https://exoplanetarchive.ipac.caltech.edu/overview/51%20Peg) | b | 1 颗 |
| [巨蟹座 55](https://exoplanetarchive.ipac.caltech.edu/overview/55%20Cnc) | A 的 e、b、c、f、d 和 B 的 b、c | 5 + 2 颗。B 星两颗见 Moutou 等 2026 |
| [HR 8799](https://exoplanetarchive.ipac.caltech.edu/overview/HR%208799) | e、d、c、b | 4 颗。直接成像轨道与半径有模型依赖，e 按约 16.4 au 和约 1.6 太阳质量用开普勒第三定律估算约 52 年 |
| [TOI-700](https://exoplanetarchive.ipac.caltech.edu/overview/TOI-700) | b、c、e、d | 4 颗 |
| [K2-18](https://exoplanetarchive.ipac.caltech.edu/overview/K2-18) | c、b | 2 颗 |

感谢由加州理工学院依据 NASA 合约在系外行星探索计划下运营的 NASA Exoplanet Archive。参见 [档案署名及 Christiansen 等 2025](https://exoplanetarchive.ipac.caltech.edu/docs/acknowledge.html)。仅手工摘取天体事实并自行撰写说明，未打包网站页面、插图、论文原文、机构徽标或整库。新增纹理和着色器均在本项目生成或编写。

- [太阳](https://science.nasa.gov/sun/facts/)、[JPL 行星物理参数](https://ssd.jpl.nasa.gov/planets/phys_par.html)、[JPL 卫星物理参数](https://ssd.jpl.nasa.gov/sats/phys_par/)及[平均轨道根数](https://ssd.jpl.nasa.gov/sats/elem/)。卫星给平均半径、轨道半长轴和近似周期。木卫采用[旅行者号资料](https://ntrs.nasa.gov/citations/19800009792)中的常用恒星周期约数，和 JPL 部分平均根数表略有差异。
- [月球与天然卫星概览](https://science.nasa.gov/solar-system/moons/facts/)、[火星](https://science.nasa.gov/mars/facts/)、[木卫二与轨道共振](https://science.nasa.gov/jupiter/jupiter-moons/europa/europa-facts/)、[土星卫星](https://science.nasa.gov/saturn/moons/)、[天王星卫星](https://science.nasa.gov/uranus/moons/)、[海卫一](https://science.nasa.gov/neptune/moons/triton/)、[冥王星与冥卫一](https://science.nasa.gov/dwarf-planets/pluto/facts/)。
- [天狼星白矮伴星](https://science.nasa.gov/asset/hubble/the-dog-star-sirius-and-its-tiny-companion/)、[织女星碎屑盘](https://science.nasa.gov/missions/hubble/nasas-hubble-webb-probe-surprisingly-smooth-disk-around-vega/)、[参宿四伴星的尾迹证据](https://science.nasa.gov/missions/hubble/nasa-hubble-helps-detect-wake-of-betelgeuses-elusive-companion-star/)、[参宿七多星层次及文献](https://en.wikipedia.org/wiki/Rigel)、[北极星三体](https://www.cfa.harvard.edu/news/polaris-north-star)、[心宿二大气](https://www.eso.org/public/news/eso1726/)、[心宿二 A、B 光谱讨论](https://www2.astro.uni-jena.de/images/stories/aiu/terra/neuh_betelgeuse_MNRAS_finall.pdf)。

## 从轨道飞到地表

除恒星系与知名恒星，还可从 **行星、星系、深空** 分组直达原有内容。黑洞、脉冲星、星云、虫洞和宇宙尺度在深空组。每个场景独立保留当前视角、光照和导演镜位。

- 在行星页右下角选一个地点，点 **降落** 或 **深入云层**。每颗行星有两条预设路线。自动飞行约 11 秒，点 **返回轨道** 返航。可在飞行中滚动、拖动画面或按移动键接管镜头。
- 手动下降时滚轮向前或按住 **Q**，向上滚回或按 **E** 升高。轨道上的 W / S 也可推近和拉远。进近会自动对准所选地点，在低空切换为沿地形飞行，鼠标拖动转头，W / S 前进后退，A / D 横移。右下角显示所在高度区间。
- 水星、金星、地球、火星可贴地探索。镜头随地形起伏，始终留出离地间隙。地球选「海湾上空」会悬停在海面上。木、土、天王、海王星只能在云层间飞行，没有可供站立的固体地表。Q 可以继续进入云团，E 升到云顶。
- 星系页支持 **正面、侧看、飞入、飞出**。拖动环绕，滚轮或 W / S 改变距离，A / D、Q / E 移动构图中心。银河系可点「标注太阳系」查看示意位置。相机进入星盘后，附近星团与背景星核移动速度不同。

## 拍一段十秒镜头

1. 按 **3** 打开火星，点 **A** 记录轨道。选「水手谷 · 谷底」，点降落，等落稳后用鼠标调整峡谷构图，再点 **B**。也可以在木星云间或星系内部设置终点。
2. 时长设为 **10** 秒。Shift 点击 A 召回起点。按 **F** 全屏，**H** 隐藏面板、标注、提示和网页光标，启动系统录屏，再按 **空格**。结束后保持纯净，空格可重播，H 恢复界面。
3. 若需黑色星空，按 **K**。地表大气、云海及发光物质仍会遮住背景。建议片头片尾各多录两秒，给浏览器全屏提示和系统录屏浮层留出时间。

每个场景都有默认 A/B，进入后可直接按空格。虚线框表示预设。保存镜位会覆盖该端预设，Shift 点击召回。时长可设 1 到 120 整秒。播放从 A 开始，操作相机和参数会接管镜头，H、F、K 不会停止。记录和参数仅在本次页面内保留。

## 操作速查

| 操作 | 效果 |
| --- | --- |
| 1 到 8 | 黑洞、地球、火星、土星、脉冲星、星云、虫洞、宇宙尺度 |
| 拖动、滚轮或双指捏合 | 旋转和调距，星云与虫洞内缩放改变视角 |
| W / S、A / D、Q / E | 前后、左右、降升，尺度页的横向和升降键控制绕行 |
| ← / →、R | 滚转、复位视角与参数，保留 A/B |
| 右上观测参数 | 可折叠。控制运动、氛围、视角和太阳方位，速度为零可暂停自动运动 |
| 标题旁的 i、右下角问号 | 展开科普，查看快捷键、实际绘制尺寸和帧率 |
| H、K、F、空格 | 隐藏界面、黑底、全屏、播放或停止 |
| 尺度页的天体名、滑杆、全景 | 飞向目标特写、连续调距、退回全景 |

## 行星与星系资料

以 [NASA 行星总览](https://science.nasa.gov/solar-system/planets/) 和各天体特征作为创作参考。NASA 链接仅供阅读，没有嵌入其照片或标志。

| 目标 | 观察重点与来源 |
| --- | --- |
| [水星](https://science.nasa.gov/mercury/facts/) / [金星](https://science.nasa.gov/venus/venus-facts/) | 撞击盆地与收缩陡崖、无可见大气的天空。硫酸云与火山平原。金星云的硫黄色经过艺术强化 |
| [地球](https://science.nasa.gov/earth/facts/) / [火星](https://science.nasa.gov/mars/facts/) | 海岸、山脉、云影、晨昏与城市。以水手谷为灵感的峡谷、沙丘和扬尘 |
| [木星](https://science.nasa.gov/jupiter/jupiter-facts/) / [土星](https://science.nasa.gov/saturn/facts/) | 分带气流、大红斑。主环、卡西尼环缝、环与行星的相互投影 |
| [天王星](https://science.nasa.gov/uranus/facts/) / [海王星](https://science.nasa.gov/neptune/facts/) | 高倾角与暗环。高速风、亮云和暗斑。暗斑参考历史风暴，颜色与尺寸有夸张 |

星系参考 [NASA 星系分类](https://science.nasa.gov/universe/galaxies/types/)、[哈勃梅西耶目录](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-messier-catalog/)、[半人马座 A](https://science.nasa.gov/photojournal/galaxy-centaurus-a/) 和 [哈勃星系资料](https://science.nasa.gov/mission/hubble/science/universe-uncovered/hubble-galaxies/)。

- 银河系的中央棒、仙女座 M31 的长盘与伴星系、三角座 M33 松散的恒星形成区。大麦哲伦云以偏心棒和不规则外缘为主，小麦哲伦云带有拉长的翼部。
- 涡状 M51 的双臂通向近邻，风车 M101 的多臂不对称，草帽 M104 的大核球被尘带横切。
- M87 的椭圆晕和单侧亮喷流、半人马座 A 的扭曲尘带与喷流、波德 M81 的亮核和旋臂、雪茄 M82 的星暴外流。

### 地理数据与许可

Made with Natural Earth. [Natural Earth 使用条款](https://www.naturalearthdata.com/about/terms-of-use/)将其矢量和栅格数据置于公有领域，允许修改、嵌入与公开再分发。感谢 Tom Patterson、Nathaniel Vaughn Kelso 和其他贡献者。

- [Natural Earth I with Shaded Relief and Water](https://www.naturalearthdata.com/downloads/50m-raster-data/50m-natural-earth-1/) 1:50m v3.2.0、[Land](https://www.naturalearthdata.com/downloads/10m-physical-vectors/10m-land/) 1:10m v5.1.1 和 [Populated Places · simple](https://www.naturalearthdata.com/downloads/10m-cultural-vectors/10m-populated-places/) 1:10m v5.1.2。
- 将地表色彩、海陆遮罩、晕渲对比度和按人口加权的聚落密度转换成 6144 × 3072 的三通道纹理。夜灯由聚落密度程序化合成。地图变换、色彩和海岸过滤会损失小岛、岸线与河湖细节。
- 其余纹理与星群分布由程序生成。局部地景依据地貌特征创作，两个路线落点共用同一片地形或天气场，无法任意点选全球坐标。地表地形在长距离漫游时会重复。高度、云厚、日照、速度和环带比例为拍摄调整，三维星系使用统计分布，星体位置、数量及喷流方向仅作示意。此工具不适用于定位、轨迹计算或科学测量。

## 尺度口径与资料

尺度页用太阳半径作为长度单位，天体按下表的半径放入同一透视场景，初始球心共面。拉近只移动相机，标识线独立绘制。全景下中子星远小于一个像素，隐藏界面后可能完全看不见。天体间距为排版示意，透视、边缘辉光和转动视角会影响屏幕上的表观直径。

| 天体 | 直径（千米） | 取值依据 |
| --- | ---: | --- |
| 中子星 | 约 20 | 假设质量约为太阳的 1.4 倍，取 [NASA 中子星示例](https://imagine.gsfc.nasa.gov/educators/programs/cosmictimes/guide/1993/gravitational_waves.html) |
| 地球 | 12,756.2 | [NASA 地球与木星对照表](https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html)的赤道半径 6,378.1 千米 |
| 木星 | 142,984 | [NASA 木星参数](https://nssdc.gsfc.nasa.gov/planetary/factsheet/jupiterfact.html)中 1 巴等压面的赤道半径 71,492 千米 |
| 太阳 | 1,391,400 | [NASA 太阳参数](https://nssdc.gsfc.nasa.gov/planetary/factsheet/sunfact.html)的体积平均半径 695,700 千米 |

以下资料只供查阅，页面运行时不会访问这些网站。

- [NASA 黑洞结构](https://science.nasa.gov/universe/black-holes/anatomy/)介绍了暗影、透镜、光子环与多普勒增亮。画面使用对数偏折近似和两次盘面求交，亮环、亮度、颜色与轨道周期经过艺术调整，不适合定量引力计算。
- [哈勃脉冲星说明](https://science.nasa.gov/mission/hubble/science/science-behind-the-discoveries/hubble-pulsars/)介绍了磁极辐射与自转。画面放慢自转，使用可视化的偶极场线和双锥束，未模拟真实辐射频谱。
- [哈勃星云资料](https://science.nasa.gov/mission/hubble/science/universe-uncovered/hubble-nebulae/)解释了星际气体和尘埃。[NASA 关于虫洞的问答](https://science.gsfc.nasa.gov/attic/cosmicopia.gsfc.nasa.gov/qa_sp_sl.html)讨论了理论上的时空通道。两处穿越场景均为原创想象，星野位置与颜色没有对应具体观测坐标。

## 渲染与兼容性

建议使用支持 WebGL 2 和 WebP 的桌面 Chrome 并启用图形加速。窄屏可横滑顶部场景列表。全屏受浏览器权限限制。键鼠适合低空探索，移动端触摸支持旋转、缩放和预设路线。较老设备、软件渲染或同时录屏可能掉帧。

- 用透视射线计算球体、扁球、环面与磁经面交点。星环细带按像素覆盖率过滤，行星使用多尺度地貌、法线、云影和散射近似。
- 在球面法线处建立东、天、南坐标系，按高度和投影半径平滑混合球面与局部着色。云层按视线积分密度、透射和定向光遮蔽。
- 四颗岩质行星的地形数据各含两幅 1024 × 1024 高度场。红绿通道保存跨度 96 个场景单位的 16 位地形，蓝通道以平方根编码默认落点附近跨度 12 的岩块和碎石高差，每轴采样密度提高八倍。加载时解码成浮点高度再插值，显卡支持浮点线性过滤时使用 RG32F，否则回退到 RG16F。镜头限高、地表求交和投影使用相同的两层数据。
- 射线在地表上下界之间二分细化，海岸先判断陆地遮挡再混合浅水与沙滩。近地轮廓按深度差补采样，细砂与岩层按投影宽度调节。地表是单值高度场，无法表示悬岩底面和洞穴。离开默认落点的精细区后保留基底和材质细节。低分辨率、快速横移或贴近陡坡时，细小轮廓仍可能闪动。
- 每座星系约 15.4 万个带位置、半径和颜色的三维粒子，分布包含恒星、星团与弥散光。用视线与尘盘的交点估算消光。支持浮点帧缓冲时采用半精度合成。只上传当前星系的粒子，访问过的星系缓存在内存。
- 根据设备像素比和帧间隔动态调节分辨率。常规视口上限约 400 万像素，星云和虫洞约 220 万。A/B 使用平滑时间曲线、短弧转角、对数距离和独立的低空位置。天气与星体运动从 A 的相位按速度积分，重复播放恢复相同起点，B 的动态云形可能与记录时不同。

## 源码与构建

运行 `node build.mjs` 直接使用已有资源生成根目录单文件，再运行 `node tools/check.mjs` 检查目录数量、层次、轨道次序和回望时刻。构建只依赖 Node.js 内置模块。

| 文件 | 职责 |
| --- | --- |
| `page.html`、`style.css`、`ui.html`、`app.js` | 分组导航、输入、飞行和导演面板、帧预算 |
| `systems.js`、`orbits.js`、`navigation.js` | 分层天体目录、参考系与公转时钟、跟拍和返回 |
| `orbitHeader.glsl`、`orrery.glsl`、`satellites.glsl` | 恒星系射线求交、光球、卫星和局部材质 |
| `camera.js`、`engine.js`、`atlas.js` | 镜位、轨迹、WebGL 资源、地形限高 |
| `core.glsl`、`sky.glsl`、`main.glsl`、`post.glsl` | 共享函数、星空、射线入口、后处理 |
| `planets.glsl`、`surface.glsl`、`earth.webp`、`ground*.webp` | 行星、地表、云海与地理通道 |
| `galaxy.js`、`stars.vert`、`stars.frag` | 三维星群生成、投影、尘带与光斑 |
| `hole.glsl`、`deep.glsl` | 黑洞、脉冲星、体积与尺度场景 |

如需重新生成纹理，可在带有 NumPy、SciPy、Pillow 和 pyshp 的 Python 3 环境中运行 `python3 tools/maps.py`。不附参数时只重建四幅原行星地形。在相同环境运行 `python3 tools/ice.py` 重建三幅卫星和系外共用的冰壳、沟槽、湖岸高度场。将上述三份 Natural Earth 数据解压至同一目录，保留 `NE1_50M_SR_W/NE1_50M_SR_W.tif`、`ne_10m_land.*` 和 `ne_10m_populated_places_simple.*`，再运行 `python3 tools/maps.py 数据目录` 即可同时重建地球底图。重新打包后方可在单文件中看到修改。

具体检查项见 [SPEC.md](SPEC.md)。
