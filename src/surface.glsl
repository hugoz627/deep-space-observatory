// 球面法线构造局部东、天、南坐标；切入地景时沿用同一镜头和光向。
vec3 local(vec3 v){return vec3(dot(v,east),dot(v,zenith),-dot(v,north));}
// 平滑格点导数，逐层转动取样轴，避免微分后显出方格。
float smoothNoise(vec3 p){
    vec3 f=fract(p);
    return noise3(floor(p)+f*f*(3.-2.*f));
}
float ridges(vec2 p){
    vec3 q=twist*vec3(p*.079,float(scene));
    q+=.46*smoothNoise(q*1.7);
    float f=0.,amplitude=.52;
    for(int i=0;i<5;i++){
        f+=amplitude*smoothNoise(q);
        q=twist*q*2.11+2.7;
        amplitude*=.49;
    }
    return f;
}
float relief(vec2 xz){
    return textureLod(landscape,xz/12.+(.5+.5/1024.),0.).g;
}
float groundAt(vec2 xz){
    float h=textureLod(landscape,xz/96.+(.5+.5/1024.),0.).r;
    if(max(abs(xz.x),abs(xz.y))<6.)h+=relief(xz);
#ifdef ORBITAL
    // 远处只保留缓坡，压低重复的岩块轮廓，近处法线和相机仍读同一张图。
    if(focusKind>=20.&&focusKind<=40.){
        float r=length(xz-localEye.xz);
        h-=.0022*sq(max(0.,r-16.));
    }
#endif
    if(altitude>23.){
        float k=S(26.,52.,length(xz-localEye.xz))*S(23.,44.,altitude);
        if(k>0.)h=mix(h,(scene==1?5.:1.)+11.*(ridges(xz)-.49),k);
    }
    return h;
}
float traceGround(vec3 o,vec3 d){
    // 将海平面作为步进的终点，但必须先确认最后一段内没有更近的陆地。
    float sea=(scene==1||scene==32)&&d.y<0.?-o.y/d.y:500.;
    float end=min(320.,sea);
    float t=max(.001,(o.y-20.)/max(.0001,-d.y)),prev=0.;
    for(int i=0;i<416;i++){
        vec3 p=o+d*t;
        float gap=p.y-groundAt(p.xz);
        if(gap<=0.){
            float a=prev,b=t;
            for(int j=0;j<11;j++){
                float m=.5*(a+b);
                vec3 q=o+d*m;
                if(q.y<=groundAt(q.xz))b=m;
                else a=m;
            }
            return .5*(a+b);
        }
        if(t>=end||(p.y>20.&&d.y>0.))break;
        prev=t;
        // 擦过一连串山脊时逐渐扩大步长，保证在预算内覆盖到远平面。
        float stride=(1.+t)*(.0019+.026*S(108.,208.,float(i)));
#ifdef ORBITAL
        if(focusKind>=20.&&focusKind<=40.){
            stride=(1.+t)*(.0011+.017*S(196.,270.,float(i)));
            t=min(end,t+max(stride,gap/(4.32-d.y)));
        }else
#endif
        t=min(end,t+max(stride,gap/(3.08-d.y)));
    }
    return sea;
}
float shading(vec3 p,vec3 l){
    float t=.028,f=1.;
    for(int i=0;i<23;i++){
        vec3 q=p+l*t;
        float gap=q.y+.008-groundAt(q.xz);
        f=min(f,5.8*gap/t);
        t+=max(.018+t*.23,gap*.53);
        if(f<=0.||t>18.)break;
    }
    return sat(f);
}
// 法线跟随像素足迹。用不同半径取样刻画石缝、碎屑与坡面遮光。
vec3 terrainNormal(vec2 pos,float e,float h,out float ao){
    vec2 dx=vec2(e,0.);
    float a=groundAt(pos-dx),b=groundAt(pos+dx);
    float c=groundAt(pos-dx.yx),f=groundAt(pos+dx.yx);
    vec3 n=normalize(vec3(a-b,2.*e,c-f));
    ao=clamp(.95+(4.*h-a-b-c-f)*n.y*.21/e,.58,1.);
    return n;
}
vec3 surfaceColor(vec3 p,vec3 d,vec3 l,float t,vec3 haze){
    float h=groundAt(p.xz);
    float pixel=t*view/size.y;
    float fine=(1.-S(5.,6.,max(abs(p.x),abs(p.z))))*(1.-S(.008,.033,pixel));
    float ao;
    vec3 n=terrainNormal(p.xz,.056+pixel,h,ao);
    if(fine>0.){
        float cavity;
        vec3 facets=terrainNormal(p.xz,.009+pixel,h,cavity);
        n=normalize(mix(n,facets,.84*fine));
        ao*=mix(1.,cavity,.73*fine);
    }
    p.y=scene==1?max(h,0.):h;
    float shadow=shading(p,l);
    float grit=(fb(twist*p*11.)-.5)*(1.-S(.032,.17,pixel));
    float sand=(mist(twist*p*88.)-.5)*(1.-S(.004,.023,pixel));
    // 岩屑沉积按世界坐标分布，随像素覆盖宽度淡出，避免远景跳动。
    float pebble=0.,mineral=0.;
    if(pixel<.009){
        float weight=1.-S(.0012,.009,pixel);
        vec3 q=twist*(p*146.)+grit;
        vec3 grainSlope=vec3(noise3(q),noise3(q+13.),noise3(q+27.))-.5;
        float fleck=mist(q*.38+noise3(q*1.3)*.42);
        pebble=S(.54,.76,fleck)*weight;
        n+=grainSlope*weight*(.49+.52*pebble);
        mineral=(noise3(q*1.82)-.5)*weight;
    }
    if(scene==2){
        float dune=sin(p.x*76.+sin(5.*p.z)*2.+p.z*31.+.67*sin(19.*p.z));
        n.x+=.11*dune*S(.61,.94,n.y)*(1.-S(2.,8.,t));
    }
    n=normalize(n+vec3(grit,sand,noise3(p*21.)-.5)*.36);
    float facing=sat(dot(n,l));
    float slope=1.-S(.55,.95,n.y);
    // 用扭曲的沉积层和非等距破裂面替代等高线。
    vec3 strata=vec3(p.x,p.y+.42*fb(twist*p*.84),p.z);
    float layer=fb(twist*(strata*vec3(1.3,6.2,1.3))+grit*.56);
    float fault=smoothNoise(twist*p*2.1+layer);
    vec3 sea=vec3(0.),base;
    float water=0.;
    if(scene==1){
        float margin=.006+.87*t*view/size.y;
        water=1.-S(0.,margin,h);
        if(water>0.){
            vec3 ripple=vec3(mist(p*vec3(6.,1.,35.)+time*.51)-.5,0.,mist(p*19.-time*.37)-.5);
            vec3 wn=normalize(vec3(0.,1.,0.)+ripple*.29);
            vec3 r=reflect(d,wn);
            float glint=pow(sat(dot(r,l)),96.);
            sea=mix(vec3(.018,.157,.204),vec3(.041,.54,.502),exp(min(h,0.)*3.));
            sea=mix(sea,haze*.86,pow(1.-abs(dot(wn,d)),3.));
            sea+=S(-.052,.006,h+grit*.16)*.33;
            sea=sea*(.38+.62*shadow)+vec3(1.,.95,.76)*glint*shadow;
        }
        base=mix(vec3(.16,.31,.091),vec3(.315,.295,.26),sat(slope+h*.14+grit));
        base=mix(vec3(.83,.73,.51),base,S(.03,.24,h));
        base=mix(base,vec3(.97,.99,1.),S(4.,6.,h+grit*3.-slope*3.));
    }else if(scene==2){
        base=mix(vec3(.91,.489,.262),vec3(.49,.166,.084),sat(slope+.04*h+.11*fault));
        base*=.73+layer*.49+fault*.11;
    }else if(scene==9){
        base=mix(vec3(.227,.112,.061),vec3(.644,.348,.105),layer);
        base*=.67+fault*.157;
    }else{
        base=mix(vec3(.206,.189,.177),vec3(.751,.708,.648),layer);
    }
    float rock=fine>0.?fine*S(.004,.033,relief(p.xz)):0.;
    vec3 stone=scene==1?vec3(.44,.386,.322):scene==2?vec3(.53,.214,.101):
               scene==9?vec3(.32,.16,.097):vec3(.405,.389,.368);
    base=mix(base,stone*(.52+.86*layer),.76*rock);
    base*=1.-.31*pebble+.61*mineral;
    base*=max(.28,1.+grit*.93+sand*.74+.22*(fault-.5)*slope);
    base*=1.-.26*bell((layer-.34)*31.)*slope;
#ifdef ORBITAL
    if(focusKind>=14.)return iceSoil(p,d,l,n,base*ao,h,layer,slope,grit,shadow);
#endif
    float sunlit=S(-.16,.17,l.y);
    vec3 ambient=scene==8?vec3(.041,.047,.061):haze*.291;
    if(scene==9)ambient+=vec3(.33,.229,.119);
    vec3 lightColor=scene==9?vec3(1.46,.96,.42):vec3(1.06,.96,.83);
    return mix(base*ao*(ambient+lightColor*(.09+.91*facing)*shadow*sunlit),sea,water);
}
void palette(out vec3 low,out vec3 high,out vec3 top){
    if(scene==10){low=vec3(.193,.062,.043);high=vec3(1.,.641,.372);top=vec3(.137,.075,.15);}
    else if(scene==3){low=vec3(.21,.132,.11);high=vec3(1.01,.86,.58);top=vec3(.127,.234,.31);}
    else if(scene==11){low=vec3(.022,.289,.332);high=vec3(.61,.96,.9);top=vec3(.043,.236,.359);}
    else if(scene==12){low=vec3(.022,.068,.297);high=vec3(.61,.824,1.16);top=vec3(.029,.041,.208);}
    else if(scene==1){low=vec3(.32,.433,.589);high=vec3(1.09,1.05,1.04);top=vec3(.052,.268,.552);}
    else if(scene==9){low=vec3(.55,.242,.054);high=vec3(1.18,.784,.253);top=vec3(.66,.351,.082);}
    else {low=vec3(.516,.223,.144);high=vec3(1.,.68,.457);top=vec3(.5,.183,.102);}
}
float density(vec3 p,bool fine){
    // 低空积云、对流塔与高速上层卷云各自平流。
    bool cirrus=p.y>15.;
    float wind=scene==12?2.36:scene==11?.55:scene==10?.91:.46;
    if(scene==3)p.y+=.68*sin(.74*p.z+.3*sin(.24*p.x)+time*.47);
    if(scene==11)p.y+=.81*sin(.31*p.z+.22*p.x+time*.18);
    if(scene==10)p.y-=1.36*bell(length(p.xz+vec2(6.,12.))*.21);
    p.x+=time*wind*(cirrus?1.29:-.51);
    vec3 u=p*.291;
    float w=scene==11?1.66:scene==12?1.21:scene==3?1.25:1.;
    if(scene==10||scene==12){
        vec2 v=p.xz*.082+vec2(.92,1.3);
        u.xz=turn((scene==10?2.1:-1.61)*exp(-.37*dot(v,v)))*v*3.4;
    }else u.x/=w;
    u+=vec3(37.,5.,49.)+float(scene)*4.;
    float band=cirrus?abs(p.y-18.)*.145:abs(p.y-7.)*.049*w;
    if(cirrus)u.x*=.32;
    u+=.54*noise3(u*.69);
    float f=noise3(u)*.48+.28*noise3(u*2.09)+.16*noise3(u*4.17);
    if(fine)f+=.089*noise3(u*9.7)+.051*noise3(u*21.3);
    float amount=f-band-(cirrus?.532:.422);
    if(scene==10){
        float r=length((p.xz+vec2(6.,12.))*vec2(.85,1.));
        amount+=.123*sin(r*1.82+f*3.)*exp(-r*.038);
        amount-=.245*bell(r*.27);
    }
    if(scene==9)amount+=.111-.36*(1.-S(6.,13.,p.y));
    if(scene==1)amount-=.133;
    if(scene>=10||scene==3){
        amount-=.12*bell((p.y-11.)*.57);
        amount+=.097*S(10.,14.,14.-p.y);
    }
    return sat((amount-.038)*6.);
}
vec3 cloudscape(vec3 o,vec3 d,vec3 l,vec3 bg,float limit,vec3 low,vec3 high){
    float t=.043,trans=1.;
    if(o.y>23.)t=max(t,(23.-o.y)/min(-.0001,d.y));
    if(o.y<.3)t=max(t,(.3-o.y)/max(.0001,d.y));
    t+=hash(gl_FragCoord.xy)*.079;
    vec3 cloud=vec3(0.);
    float glint=pow(sat(dot(d,l)),12.);
    for(int i=0;i<88;i++){
        if(t>limit||trans<.019)break;
        vec3 p=o+t*d;
        if(p.y>23.||p.y<.29)break;
        float rho=density(p,true);
        float stepSize=.183+.025*t;
        if(rho>.001){
            float shadow=density(p+1.13*l,false)*.71+density(p+2.98*l,false)*.29;
            float lit=sat(.28+.46*(rho-shadow)+.34*(1.-shadow)+.23*glint+.038*(p.y-8.));
            float erosion=mist(p*3.7+noise3(p*1.48));
            vec3 tint=mix(low,high,lit)*(.59+.69*erosion);
            tint+=glint*.17*(1.-shadow);
            if(scene==10)tint*=mix(vec3(1.19,1.22,1.25),vec3(1.,.76,.63),.8*bell((p.z+14.)*.109));
            if(scene==12)tint*=1.-.62*bell(length(p.xz+vec2(9.,17.))*.113);
            float opacity=1.-exp(-rho*stepSize*(p.y>15.?.39:1.33));
            cloud+=tint*trans*opacity;
            trans*=1.-opacity;
        }
        t+=stepSize;
    }
    return bg*trans+cloud;
}
vec3 landColor(vec3 ray,vec3 sun,float depth,vec3 bg,vec3 haze){
    if(depth<330.){
        vec3 p=localEye+ray*depth;
        vec3 soil=surfaceColor(p,ray,sun,depth,haze);
        float dist=max(0.,depth-altitude*1.03);
        float dust=scene==9?.043:scene==1?.023:scene==2?.031:0.;
        float fog=1.-exp(-max(.0,dist)*dust*(.56+air*.46));
#ifdef ORBITAL
        if(focusKind>=20.&&focusKind<=40.)fog=0.;
#endif
        if(scene==2)fog+=.16*mist(p*.19+time*.076)*air;
        bg=mix(soil,haze,sat(fog)*.91);
        if(scene==9)bg*=vec3(.86,.78,.69);
        if(scene==2)bg*=vec3(.92,.79,.69);
    }
    return bg;
}
vec3 surface(vec3 d,vec3 skyColor){
    vec3 ray=local(d),sun=local(solar());
    bool gas=scene==3||(scene>=10&&scene<=12);
    vec3 low,high,top;
    palette(low,high,top);
#ifdef ORBITAL
    if(focusKind>=54.){
        float f=.5+.46*sin(2.77*objectId);
        vec3 tint=mix(vec3(1.24,.662,.498),vec3(.611,.85,1.12),f);
        low*=tint; top*=tint; high*=tint;
    }
#endif
    float noon=S(-.15,.21,sun.y);
    float strength=.19+.81*noon;
    vec3 haze=high*(scene==9?.71:.85);
    if(scene==1)haze=vec3(.678,.803,.93);
    float shine=sat(dot(ray,sun));
    vec3 bg=mix(haze,top,S(.0,.68,max(.0,ray.y)));
    if(gas)bg=mix(bg,low,S(.04,.44,-ray.y));
    bg+=vec3(.98,.824,.593)*(.46*pow(shine,22.)+1.6*pow(shine,1350.))*air;
    bg=mix(skyColor,bg,(1.-S(38.,149.,altitude))*(scene==8?0.:1.));
    if(scene==8)bg+=vec3(2.)*pow(shine,4000.);
#ifdef ORBITAL
    if(focusKind>=14.&&!gas){
        bg=skyColor+vec3(1.42,1.1,.79)*pow(shine,3200.);
        if(scene==32){
            haze=vec3(.843,.433,.128);
            bg=mix(bg,vec3(.87,.414,.109)*(.9-.64*ray.y),.79);
        }
    }
#endif
    float depth=gas?500.:traceGround(localEye,ray);
    if(!gas){
        vec2 edge=vec2(dFdx(depth),dFdy(depth));
        vec3 dx=dFdx(ray),dy=dFdy(ray);
        vec3 land=landColor(ray,sun,depth,bg,haze);
        // 仅在深度跳变的遮挡边缘补两条子像素射线，避免山脊随镜头移动闪烁。
        if(length(edge)>.031*depth&&altitude<23.){
            vec2 axis=normalize(edge);
            vec3 offset=dx*(axis.x*.32-axis.y*.14)+dy*(axis.y*.32+axis.x*.14);
            for(int i=0;i<2;i++){
                vec3 sampleRay=normalize(ray+(i==0?offset:-offset));
                float hit=traceGround(localEye,sampleRay);
                land+=landColor(sampleRay,sun,hit,bg,haze);
            }
            land/=3.;
        }
        bg=land;
    }
#ifdef ORBITAL
    if(focusKind>=14.&&!gas){
        if(scene==32&&depth<330.)bg=mix(bg,haze,.94*(1.-exp(-.029*depth)));
        return bg;
    }
#endif
    if(scene!=8){
        if(scene!=2)bg=cloudscape(localEye,ray,sun,bg,depth,low,high);
        else bg+=vec3(.139,.063,.028)*mist(ray*vec3(10.,39.,15.)+time*.029)*air;
        if(gas)bg=mix(bg,haze,.016*air);
        bg*=strength;
    }
    return bg;
}
