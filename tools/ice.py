"""重建卫星冰壳、沟槽和湖岸。复用原地形的轮廓采样与近地碎岩生成器。"""
from maps import out, np, clip, Image, map_coordinates, foreground, talus


def crust(scene):
    rng = np.random.default_rng(420 + scene)
    z, x = (np.indices((1024, 1024))-512)*96/1024

    def noise(n):
        return map_coordinates(rng.normal(size=(n, n)), (z*n/96, x*n/96),
                               mode='grid-wrap', order=3)

    def wave(s, k=1):
        return np.sin(s*k*np.pi/48)

    def ramp(t):
        return clip(t)**2*(3-2*clip(t))

    f = sum(noise(24*2**i)*.54**i for i in range(6))
    rough = sum((.6-abs(noise(5*2**i)))*.55**i for i in range(8))
    warp = .27*noise(8)+.075*f
    h = (.31*rough+.09*f)*(.25+.75*ramp(np.hypot(x,z)/9))
    if scene == 30:
        # 两条错动的冰板和缝旁隆起，近景连续到远方的褶皱。
        for i, (a,b,c) in enumerate([(3,1,8),(1,-4,-23),(2,-1,-38),(-1,2,-10)]):
            t = wave(a*x+b*z+c+wave(z,2)*2+warp*1.6)*5
            w = abs(t)+.04*f
            h += (1 if i==0 else .48)*(.56*np.exp(-((w-1.12)*2.5)**2)
                  -1.07*ramp((.8-w)*1.9)+.12*np.exp(-((w-1.74)*5)**2))
            h += .085*rough*ramp((2-w)*2)
        h += ramp((-z-13)/13)*ramp((46+z)/6)*(1.7+rough)
    elif scene == 31:
        t = x+wave(z,2)*1.9+warp*.58
        j = ramp((wave(z-x+warp,2)-.33)*7)
        h += (.8+.39*rough)*ramp((wave(t-4,3)+.35)*4)
        h += (.16+.12*rough)*ramp(wave(t,24)*1.18)+j*(.44+.3*rough)
        h += (1.5+1.2*rough)*ramp((wave(t+2,2)-.3)*4)
    else:
        t = wave(z+3+wave(x,2)*3+warp)*10
        h = .28*t+(.9*rough+.36*f)*ramp((t+.5)/4)
        h += (2.7+rough+noise(8))*ramp((abs(x)-11)/9)
        h += (3.6+rough)*ramp((-z-23)/7)*ramp((45+z)/6)
    rocks = []
    for _ in range(1950):
        cx, cz = rng.uniform(-46,46,2)
        if abs(cx)<3 and -6<cz<2:
            continue
        r = .1+.95*rng.random()**8
        rocks.append((cx,cz,r,r*rng.uniform(.22,.92)))
    h += talus(x,z,96,rocks,scene)
    h = np.uint16(np.clip((h+12)*2048,0,65535))
    fine = foreground({30:8,31:2,32:9}[scene],x/8,z/8)
    fine = np.rint(255*np.sqrt(clip(fine/1.5)))
    img = Image.fromarray(np.uint8(np.stack((h//256,h%256,fine),axis=-1)))
    img.save(out/f'ground{scene}.webp',lossless=True)


if __name__ == '__main__':
    for scene in (30,31,32):
        crust(scene)
