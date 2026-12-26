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
    # 多尺度孤石直接写入高度场，参与遮挡、阴影和镜头限高。
    for i in range(3600):
        cx,cz = rng.uniform(-48,48,2)
        r = .12+1.13*rng.random()**7
        if i < 5:
            cx,cz,r = [(-2,-3,1.1),(1.3,-2,.55),(2.5,-5,1.3),(-.4,-1,.22),(1,-.8,.16)][i]
        elif abs(cx)<2 and -4<cz<1:
            continue
        if abs(cx)>46 or abs(cz)>46:
            continue
        a,b = int((cx+48)*n/span), int((cz+48)*n/span)
        s = int(r*n/span)+2
        box = np.s_[b-s:b+s+1, a-s:a+s+1]
        u, v = (x[box]-cx)*rng.uniform(.86,1.48)/r, (z[box]-cz)/r
        angle = cx+cz
        j, k = u*np.cos(angle)-v*np.sin(angle), u*np.sin(angle)+v*np.cos(angle)
        d = np.maximum(np.maximum(np.abs(j), np.abs(k)), (np.abs(j)+np.abs(k))*.71)
        d = d*(1+.073*grain[box])
        h[box] += clip(1.34-d*1.42)*r*rng.uniform(.32,1.06)*(1+grain[box]*.21+.18*j)
    if scene==8:
        h = h*ramp(radius(0,0)/3)+2.62*(1-ramp(radius(0,0)/3))
    if scene==9:
        h *= 1-.71*ramp(1-radius(0,-4)/9)
    h = np.uint16(np.clip((h+12)*256,0,8191))
    # 红、绿合成定点高度，分通道过滤仍保持线性。
    img = Image.fromarray(np.uint8(np.stack((h//32,(h%32)*8,np.zeros_like(h)),axis=-1)))
    img.save(out/f'ground{scene}.webp',lossless=True)

if __name__ == '__main__':
    for i in (1,2,8,9):
        terrain(i)
    if len(sys.argv)>1:
        geography(Path(sys.argv[1]))
