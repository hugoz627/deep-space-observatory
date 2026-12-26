// 大尺度和小尺度用相同的太阳方位。行星固连坐标下转动相机与太阳。
vec3 solar(){
#ifdef ORBITAL
    return starLight;
#else
    return normalize(vec3(sin(light),scene==3?-.28:.32,cos(light)));
#endif
}
float clouds(vec3 p){
    p=spin(p,.49*fb(p*3.)+.18*sin(10.*p.y));
    p.y+=.22*(fb(p*7.)-.5);
    float density=.65*fb(p*vec3(8.,18.,8.))+.35*fb(p*67.);
    return S(.47,.707,density);
}
vec3 earth(vec3 n,vec3 d,vec3 sun,float t){
    vec3 p=spin(n,(scene==7?t*.064:0.)-.84);
    float mu=dot(n,sun), day=S(-.10,.29,mu), rim=1.+dot(n,d);
    vec2 uv=polar(p);
    uv.y=1.-uv.y;
    float lod=clamp(log2(length(fwidth(p))*730.),0.,6.);
    vec3 map=textureLod(atlas,uv,lod).rgb;
    float land=S(.07,.36,map.r);
    float hills=fb(p*71.),rough=fb(p*550.);
    float lat=abs(n.y)+.10*(hills-.5);
    float sand=S(.63,.89,map.r+.087*(hills-.5));
    vec3 terrain=mix(vec3(.072,.208,.112),vec3(.83,.58,.32),sand);
    terrain=mix(terrain,vec3(.4,.322,.23),.35*S(.45,.76,lat));
    terrain=mix(terrain,vec3(.81,.863,.9),S(.84,.99,lat+.096*(rough-.42)));
    terrain*=clamp(.17+map.g*1.6+.7*(rough-.46),.32,1.56);
    vec3 sea=vec3(.009,.063,.151)+vec3(.037,.197,.183)*textureLod(atlas,uv,4.).r;
    float glint=sat(dot(reflect(d,n),sun));
    sea+=vec3(1.,.87,.67)*(1.13*pow(glint,156.)+.245*pow(glint,25.))*(.36+rough);
    vec3 ground=mix(sea,terrain,land);
    ground=mix(ground,vec3(.81,.887,.98),S(.975,1.01,lat));
    float cloudAngle=t*.004+.25;
    float cloud=clouds(spin(normalize(n-.006*d),cloudAngle));
    float shade=clouds(spin(normalize(n+sun*.012),cloudAngle));
    float wisps=S(.54,.72,fb(spin(n,cloudAngle+.09)*vec3(40.,130.,40.)))*.39;
    cloud=sat(cloud+wisps);
    vec3 c=mix(ground*(1.-.55*shade),vec3(.92,.951,.99)*(.66+.37*cloud),cloud);
    c*=sqrt(sat(mu+.084))*(.55+.58*day);
    c+=vec3(.014,.028,.057)*(.37+.61*cloud);
    float lights=map.b*(.55+1.1*S(.41,.69,rough))+.39*textureLod(atlas,uv,3.).b;
    c+=vec3(1.,.59,.229)*land*lights*1.69*(1.-S(-.29,-.04,mu))*(1.-cloud*.77);
    c+=vec3(.99,.23,.035)*bell((mu+.016)*13.)*.19*(.32+cloud)*air;
    return c+vec3(.065,.27,.72)*(.081+pow(rim,2.)*.69)*day*air;
}
float crater(vec3 p,float k){
    vec3 cell=floor(p*k),center=fract(p*k)-.5;
    float m=noise3(cell*3.);
    float x=length(center)/(.085+.305*m);
    return (bell((x-1.)*6.)*.43-(1.-S(.3,1.,x))+.24*bell(x*7.))*S(.28,.88,m);
}
float relief(vec3 p){
    float f=fb(p*9.)+.24*fb(p*91.);
    if(scene==8){
        float r=length(p-vec3(-.35,.23,.907));
        return f*.47+.18*bell((r-.275)*48.)-.25*bell(r*6.)+.48*crater(p,5.)+
           .24*crater(p,12.)+.112*crater(p,35.)+.038*crater(p,94.);
    }
    float channel=p.y+.12+.038*sin(p.x*7.)+.045*(mist(p*24.)-.5);
    float depth=(1.-S(.013,.039,abs(channel))+.46*bell((channel-.047)*77.))*bell((p.x+.23)*2.85);
    return f+.184*crater(p,8.)+.089*crater(p,23.)+.051*crater(p,53.)-.43*depth;
}
vec3 rockWorld(vec3 n,vec3 d,vec3 sun){
    float h=relief(n);
    vec2 e=vec2(.0018,0.);
    vec3 slope=vec3(relief(n+e.xyy),relief(n+e.yxy),relief(n+e.yyx))-h;
    vec3 bump=normalize(n-slope*(scene==8?8.:5.5));
    float mu=dot(n,sun), ndl=dot(bump,sun);
    float mineral=fb(n*4.+3.)*.64+.36*h;
    vec3 stone=mix(vec3(.225,.11,.088),vec3(.806,.342,.167),S(.35,.59,mineral));
    stone=mix(stone,vec3(.95,.621,.46),S(.57,.76,mineral));
    stone*=sat(h*.79+.40);
    stone=mix(stone,vec3(.98,.84,.77),S(.955,.99,abs(n.y)+.064*(h-.5)));
    if(scene==8)stone=mix(vec3(.264,.249,.269),vec3(.91,.84,.74),S(.07,.52,h));
    float haze=S(.39,.72,fb(spin(n,time*.007+.19*fb(n*5.))*vec3(6.,19.,6.)));
    vec3 c=stone*sqrt(sat(.25*mu+.75*ndl+.033));
    if(scene==2)c+=vec3(.77,.44,.25)*(.117*haze+.24*pow(1.+dot(n,d),2.))*air;
    float dune=fb(n*619.+mist(n*104.)*3.);
    float grit=fb(n*3101.);
    float lower=1.-S(100.,2900.,altitude);
    c*=1.+lower*(1.24*(dune-.5)+.53*(grit-.5));
    c+=lower*vec3(.159,.066,.027)*(scene==2?1.:.31);
    return c*S(-.109,.091,mu)+stone*vec3(.041,.056,.08);
}
// 用径向像素足迹滤掉亚像素环缝和细带。相同光学厚度用于环影。
float slot(float r,float center,float width,float pixel){
    return bell((r-center)/(width+pixel))*width/(width+pixel);
}
vec2 rings(float r,float px){
    if(scene==11){
        float a=0.;
        for(int i=0;i<7;i++){
            float j=float(i);
            a+=slot(r,1.45+.062*j+.026*sin(j*4.),i==6?.009:.004,px)*.6;
        }
        return vec2(a+.027*bell((r-1.7)*5.),.85);
    }
    float gap=S(1.208-px,1.255+px,r)*(1.-S(2.30-px,2.31+px,r));
    gap*=1.-S(1.937-px,1.945+px,r)*(1.-S(2.013-px,2.021+px,r));
    gap*=1.-.95*slot(r,2.217,.0048,px)-.71*slot(r,2.267,.002,px);
    float depth=mix(.135,.93,S(1.49,1.54,r))-.36*S(2.,2.03,r);
    float f=noise3(vec3(r*42.,r*9.,1.));
    float g=noise3(vec3(r*138.,19.,r*33.));
    float h=(noise3(vec3(r*580.,r*101.,1.))-.5)/(1.+sq(410.*px));
    float band=.71+.27*f+.20*g+.37*h-.18*bell((r-1.72)*22.);
    band+=.136*(noise3(vec3(r*1156.,7.,1.))-.5)/(1.+sq(830.*px));
    depth*=band-.42*slot(r,1.37,.007,px)-.25*slot(r,1.81,.012,px);
    return vec2(gap*sat(depth),band);
}
vec3 gasGiant(vec3 n,float angle,bool jupiter){
    vec3 p=spin(n,angle);
    bool blue=scene==12;
    vec2 center=blue?vec2(-.27,-.31):vec2(-.26,-.344);
    vec2 oval=(p.xy-center)*vec2(5.2,10.4);
    float radius=length(oval)+3.*(1.-S(.55,.77,p.z));
    float vortex=bell(radius*.58);
    if(blue||jupiter)p.xy=center+(turn(vortex*3.3)*oval)/vec2(5.2,10.4);
    float warp=fb(p*14.+1.85*mist(p*6.));
    float y=p.y+(jupiter?.061:.019)*(warp-.5);
    y+=.015*(1.-S(77.,1860.,altitude))*(fb(n*360.)-.5);
    float fluid=fb(p*vec3(11.,36.,11.)+warp*3.8);
    y+=.009*(fluid-.5);
    float f=mist(vec3(y*24.+.22*fluid,1.,4.));
    float g=mist(vec3(y*116.+fluid*.51,3.,7.));
    float a=.37*f+.27*g+.36*fluid;
    vec3 c=mix(vec3(.535,.318,.177),vec3(1.,.93,.777),S(.24,.65,a));
    c=mix(c,vec3(.339,.433,.511),.82*S(.64,1.,abs(y)));
    if(scene==9){
        float sweep=fb(spin(p,.88*sin(3.*y)+warp*.42)*vec3(3.,12.,3.));
        return mix(vec3(.649,.313,.042),vec3(1.09,.995,.72),S(.24,.697,.7*sweep+.3*fluid));
    }
    if(scene==11)return mix(vec3(.303,.776,.801),vec3(.853,1.,1.),sat(.14+.27*a+.53*pow(abs(y),3.)+.06*sin(y*87.)));
    if(blue){
        c=mix(vec3(.064,.148,.526),vec3(.219,.617,1.),sat(a+.18*sin(y*26.)));
        c*=1.-.76*(1.-S(.53,.99,radius));
        c+=vec3(.74,.91,1.)*S(.50,.67,fluid)*(bell((y+.23)*52.)+bell((y-.37)*32.)+.65*bell((radius-1.11)*6.));
    }
    if(jupiter){
        float belt=.93*bell((abs(y)-.209)*10.)+.58*bell((abs(y)-.46)*15.)+.49*bell((y+.03)*31.);
        c=mix(vec3(1.,.95,.832),vec3(.499,.194,.098),sat(belt+.38-1.12*(a-.32)));
        c*=.71+.55*fluid+.13*sin(y*94.+warp*5.);
        c+=.29*bell((radius-1.08)*5.);
        float swirls=.5+.5*cos(radius*22.+fluid*9.+time*.13);
        c=mix(c,mix(vec3(.58,.116,.041),vec3(1.,.617,.342),.34*swirls+.41*radius),1.-S(.79,.99,radius+.19*(fluid-.5)));
    }
    return c;
}
vec3 planet(vec3 d,vec3 c){
    vec3 sun=solar();
    bool ringed=scene==3||scene==11;
    vec3 squash=vec3(1.,scene==3?1.1:scene==10?1.063:1.,1.);
    float k=length(d*squash);
    vec2 hit=sphere(eye*squash,d*squash/k,1.)/k;
    float closest=length(eye*squash+max(0.,-dot(d*squash,eye*squash)/(k*k))*d*squash);
    float mu=dot(sun,normalize(eye-d*dot(d,eye)));
    vec3 glow=scene==1||scene==12?vec3(.17,.522,1.):scene==2?vec3(1.,.398,.13):
        scene==8?vec3(0.):scene==11?vec3(.29,.76,1.):vec3(.87,.627,.333);
    float px=max(.00001,fwidth(closest)*.51);
    float opacity=1.-S(1.-px,1.+px,closest);
    vec3 skyColor=c+glow*(.68*exp(-abs(closest-1.)*76.)+.11*exp(-abs(closest-1.)*15.))*S(-.39,.44,mu)*air;
    float depth=hit.x>0.?hit.x:max(0.,-dot(d,eye));
    vec3 p=eye+d*depth;
    float shadowRadius=length(p-sun*(p.y/sun.y));
    float blur=max(.0008,fwidth(shadowRadius)*.4);
    if(opacity>0.){
        vec3 n=normalize(p*squash*squash);
        if(scene==1)c=earth(n,d,sun,time);
        else if(scene==2||scene==8)c=rockWorld(n,d,sun);
        else{
            float shadow=ringed&&p.y*sun.y<0.?rings(shadowRadius,blur).x:0.;
            c=gasGiant(n,.007*time*sin(n.y*16.),scene==10);
            c*=vec3(.043,.06,.092)+sqrt(sat(dot(n,sun)+.03))*(1.-.85*shadow);
        }
        c+=glow*exp(10.*min(0.,dot(n,d)))*S(-.37,.52,mu)*air;
    }
    c=mix(skyColor,c,opacity);
    if(ringed){
        float t=-eye.y/d.y;
        vec3 q=eye+t*d;
        float r=length(q);
        vec2 ring=rings(r,max(.0001,min(.2,fwidth(r)*.39)));
        if(t>0.&&(hit.x<0.||t<hit.x)){
            float dist=length((q+sun*max(0.,-dot(q,sun)))*squash);
            float lit=S(.977,1.033,dist);
            vec3 ice=mix(vec3(.827,.69,.528),vec3(.82,.87,.946),S(1.65,2.28,r));
            ice*=ring.y*(.28+.55*ring.y);
            ice*=mix(vec3(.069,.09,.129),vec3(1.),lit);
            c=mix(c,ice,1.-pow(1.-ring.x,clamp(.45/abs(d.y),.82,3.)));
        }
    }
    return c;
}
