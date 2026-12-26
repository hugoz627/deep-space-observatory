"""预计算地理通道与原创周期地形。调用方式与输入出处见 README。"""
from pathlib import Path
import sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter, map_coordinates
import shapefile

out = Path(__file__).resolve().parents[1] / "src"
clip = lambda a: np.clip(a, 0, 1)


def geography(folder):
    # Natural Earth 地形晕渲、海岸多边形和聚落点。统一北向上。
    width, height = 6144, 3072
    raw = Image.open(folder / 'NE1_50M_SR_W/NE1_50M_SR_W.tif')
    r, g, b = np.array(raw.resize((width, height), Image.Resampling.LANCZOS), dtype=np.float32).transpose(2, 0, 1)
    mask = Image.new("L", (width*2, height*2))
    for shape in shapefile.Reader(str(folder/'ne_10m_land')).iterShapes():
        idx = list(shape.parts)+[len(shape.points)]
        for start, end in zip(idx, idx[1:]):
            points = [((x+180)*width/180, (90-y)*height/90) for x,y in shape.points[start:end]]
            ImageDraw.Draw(mask).polygon(points, fill=255)
    land = np.asarray(mask.resize((width, height), Image.Resampling.BOX))/255
    land *= 1-clip((b-r-21)/24)
    rock = .50+np.arctan((g-gaussian_filter(g, 7))/16)*.30
    dry = clip(.39+(r-g)*.032+(r-224)*.013)
    lamps = np.zeros_like(g)
    for place in shapefile.Reader(str(folder/'ne_10m_populated_places_simple')).iterRecords():
        x, y = round((180+place.longitude)*width/360), round((90-place.latitude)*height/180)
        power = clip((np.log10(max(place.pop_max, 1))-3)/4.5)
        lamps[min(y,height-1), x%width] += .35+power**3*1.7
    street = gaussian_filter(lamps, .82)*3+gaussian_filter(lamps, 2.9)*13+gaussian_filter(lamps, 8)*14
    data = np.stack([land*(.42+.56*dry), land*rock, clip(street)*land],axis=2)
    Image.fromarray(np.uint8(255*data)).save(out/'earth.webp', quality=95)


def talus(x, z, span, rocks, seed):
    # 多个倾斜破裂面相交，岩块有偏心的台顶、剖面和不等宽的碎屑裙。
    rng = np.random.default_rng(seed)
    n = len(x)
    stones = np.zeros_like(x)
    for cx, cz, r, height in rocks:
        a, b = int(n*(cx/span+.5)), int(n*(cz/span+.5))
        width = int(1.6*r*n/span)+2
        box = np.s_[max(0,b-width):b+width+1, max(0,a-width):a+width+1]
        u, v = (x[box]-cx)/r, (z[box]-cz)/r
        angle = rng.uniform(0, np.pi*2)
        j = u*np.cos(angle)-v*np.sin(angle)
        k = (u*np.sin(angle)+v*np.cos(angle))*rng.uniform(.97, 1.78)
        top = rng.uniform(.65, 1.1)+rng.uniform(-.5,.5)*j+rng.uniform(-.4,.4)*k
        d = np.maximum(np.abs(j)*.94, np.abs(k))
        d = np.maximum(d, np.abs(j*.91+k*.65)*rng.uniform(.68,1.15))
        d = np.maximum(d, np.abs(j*.67-k*.87+.18)*rng.uniform(.74,1.12))
        profile = np.minimum(top, (1-d)*rng.uniform(1.68,2.58))
        if r>.14:
            fault = k+.32*j+rng.uniform(-.46,.46)
            profile -= rng.uniform(.13,.32)*clip(fault*9)
            profile -= .09*np.exp(-((fault+.04)*22)**2)
            profile += .035*np.sin(15*j+4*k)*np.cos(11*k-3*j)
        profile = np.maximum(profile, .27*clip(1.22-d)**2)
        stones[box] = np.maximum(stones[box], profile*height)
    return stones


def foreground(scene, x, z):
    # 落点附近单独以八倍密度采样。细节向边缘减至零，边界不会接入对面的石块。
    rng = np.random.default_rng(41+scene)
    rocks = {
        1: [(-2,-3,1.1,.56),(1.3,-2,.55,.43),(2.5,-5,1.3,1.02),(.71,-.72,.23,.14)],
        2: [(-2,-3,1.1,.72),(1.3,-2,.61,.48),(2.5,-5,1.3,.84),(-.4,-1,.24,.17),(1,-.8,.16,.07)],
        8: [(-1.6,-2.4,.63,.31),(.96,-1.37,.31,.22),(-.22,-.91,.12,.077)],
        9: [(-2,-3,1.1,.29),(1.3,-2,.62,.17),(-.37,-1,.31,.068),(.62,-.74,.18,.087)]
    }[scene]
    for cx, cz, r, height in rocks.copy():
        for i in range(27):
            a = rng.uniform(0,2*np.pi)
            d = r*rng.uniform(.64,1.42)
            s = r*rng.uniform(.055,.235)
            rocks.append((cx+np.cos(a)*d, cz+np.sin(a)*d, s, s*height/r))
    for i in range(8200):
        cx, cz = rng.uniform(-6,6,2)
        r = .014+.082*rng.random()**5
        rocks.append((cx,cz,r,r*rng.uniform(.23,.72)))
    stones = talus(x,z,12,rocks,scene+64)
    erosion = gaussian_filter(rng.normal(size=x.shape),2.7)*.37+gaussian_filter(rng.normal(size=x.shape),.8)*.072
    stones += np.minimum(stones,.147)*erosion
    stones += .0019+.003*gaussian_filter(rng.normal(size=x.shape),.8)
    border = clip(6-np.maximum(np.abs(x),np.abs(z)))
    return np.maximum(0,stones)*border**2*(3-2*border)


def terrain(scene):
    # 水平原点在中心。环形边界上构造不同尺度的岩层、丘陵和风化基底。
    rng = np.random.default_rng(10+scene)
    n, span = 1024, 96
    z, x = (np.indices((n,n))-n/2)*(span/n)
    def cloud(f):
        return map_coordinates(rng.normal(size=(f,f)), (z*f/span, x*f/span), mode='grid-wrap', order=3)
    def ramp(a):
        return clip(a)**2*(3-2*clip(a))
    def wave(p, freq=1):
        return np.sin(p*freq*np.pi*2/span)
    def radius(cx,cz):
        return np.hypot((x-cx+48)%96-48, (z-cz+48)%96-48)
    ridge = sum((.55-np.abs(cloud(4*2**i)))*.50**i for i in range(8))
    grain = sum(cloud(32*2**i)*.53**i for i in range(5))
    warp = cloud(6)*1.26+grain*.20
    if scene == 1:
        # 峡湾的水道通向群山。零高度是海平面。
        coast = np.abs(wave(x+6+wave(z,3)*2+warp*.5)*15)-5+3*wave(z+1,2)
        h = coast*.29 + grain*.10 + ramp((coast-1)/7)*(5+ridge*3.4+cloud(5)*2)
        h += ramp((-z-18)/16)*ramp((47+z)/8)*(6+ridge*2)
    if scene == 2:
        channel = np.abs(wave(x+2.4*wave(z,2)+warp*.48)*15)
        ledge = ramp((channel-4+grain*.28)/2)*3+ramp((channel-6)/3)*3.5
        h = ledge*(.88+.23*ridge+.045*grain+.18*cloud(5))
        ripple = x+wave(z,4)+wave(z,1)*4+warp*.14
        h += (.5+.5*wave(ripple,24))**2*.28 + grain*.061 + cloud(9)*.31
        h += ramp((radius(-1,-7)-8)/20)*ramp((cloud(6)+.12)*2)*3
    if scene == 8:
        h = (ridge*.69+grain*.08)*(.24+.76*ramp(radius(0,0)/12))+ramp((wave(x+warp*.26)+.54)*6)*2.6
        for i in range(110):
            cx,cz = rng.uniform(-48,48,2)
            r = rng.uniform(.5,5) if i else 10
            d = (radius(cx if i else 2,cz if i else -15)+grain*.023)/r
            h += r*(.15*np.exp(-((d-1)*6)**2)-.31*ramp((1-d)*1.4)+.08*np.exp(-(d*5)**2))
    if scene == 9:
        h = grain*.13+ridge*.42
        for cx,cz,r in [(-6,-23,17),(17,-31,14),(-27,-11,10),(22,7,9),(-18,30,16)]:
            d = (radius(cx,cz)+warp*.33)/r
            h += r*.64*(ramp(1-d)-.29*ramp(1-d*6))+ramp(1-d)*grain*.32
        h += .47*ramp((wave(x+wave(z,3)+warp*.3,5)+.4)*13)
    # 外围大块岩石随地势起伏，近处碎石由独立的细节通道叠加。
    rocks = []
    for i in range(3600):
        cx,cz = rng.uniform(-48,48,2)
        r = .12+1.13*rng.random()**7
        if i<5 or (abs(cx)<2 and -4<cz<1) or max(abs(cx),abs(cz))>46:
            continue
        # 维持原先的随机数次序，保留外围地标的分布，横截面由破裂面单独控制。
        _, amplitude = rng.uniform([.86,.32],[1.48,1.06])
        rocks.append((cx,cz,r,r*amplitude*.89))
    h += talus(x,z,span,rocks,100+scene)
    if scene==8:
        h = h*ramp(radius(0,0)/3)+2.62*(1-ramp(radius(0,0)/3))
    if scene==9:
        h *= 1-.71*ramp(1-radius(0,-4)/9)
    h = np.uint16(np.clip((h+12)*2048,0,65535))
    # 红绿合成 16 位基底，蓝色存放平方根压缩的近场高差，给小碎石更多精度。
    fine = np.rint(255*np.sqrt(clip(foreground(scene,x/8,z/8)/1.5)))
    img = Image.fromarray(np.uint8(np.stack((h//256,h%256,fine),axis=-1)))
    img.save(out/f'ground{scene}.webp',lossless=True)

if __name__ == '__main__':
    for i in (1,2,8,9):
        terrain(i)
    if len(sys.argv)>1:
        geography(Path(sys.argv[1]))
