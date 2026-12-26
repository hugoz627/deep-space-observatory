// 球面法线构造局部东、天、南坐标；切入地景时沿用同一镜头和光向。
vec3 local(vec3 v){return vec3(dot(v,east),dot(v,zenith),-dot(v,north));}
float groundAt(vec2 xz,float lod){
    vec2 value=textureLod(landscape,xz/96.+(.5+.5/1024.),lod).rg*255.;
    float h=value.x*.125+value.y/2048.-12.;
    if(altitude>23.){
        float k=S(26.,52.,length(xz-localEye.xz))*S(23.,44.,altitude);
        if(k>.0){
            float ridge=mist(vec3(xz*.068,float(scene)));
            h=mix(h,(scene==1?5.:1.)+11.*(ridge-.49),k);
        }
    }
    return h;
}
float floorAt(vec2 p,float lod){
    float h=groundAt(p,lod);
    return scene==1?max(h,0.):h;
}
float traceGround(vec3 o,vec3 d){
    float t=max(.012,(o.y-16.)/max(.001,-d.y)),prev=0.;
    float seaDist=scene==1&&d.y<0.?-o.y/d.y:500.;
    for(int i=0;i<132;i++){
        vec3 p=o+d*t;
        float gap=p.y-floorAt(p.xz,clamp(log2(t*.037),0.,2.));
        if(gap<.0016+t*.00078){
            float b=t,a=prev;
            for(int j=0;j<8;j++){
                float m=.5*(a+b);
                vec3 q=o+d*m;
                if(q.y<floorAt(q.xz,clamp(log2(m*.037),0.,2.)))b=m;
                else a=m;
            }
            return b;
        }
        prev=t;
        t+=max(.042+t*.016,gap/(1.95-d.y));
        if(t>=seaDist)return seaDist;
        if(t>300.||(p.y>16.&&d.y>0.))break;
    }
    return seaDist;
}
float shading(vec3 p,vec3 l){
    float t=.083,f=1.;
    for(int i=0;i<18;i++){
        vec3 q=p+l*t;
        float gap=q.y+.029-floorAt(q.xz,0.);
        f=min(f,5.8*gap/t);
        t+=max(.059+t*.21,gap*.61);
        if(f<=0.||t>18.)break;
    }
    return sat(f);
}
// 局部的碎石嵌在起伏地形上。根据像素足迹消隐远处的法线起伏。
float gravel(vec2 point,float scale){
    vec2 cell=floor(point*scale);
    vec2 p=fract(point*scale)-.5;
    float r=hash(cell);
    p-=.14*(vec2(hash(cell+3.),hash(cell-11.))-.5);
    p=turn(7.*r)*p;
    float facet=max(max(abs(p.x),1.4*abs(p.y)),.836*dot(abs(p),vec2(1.)));
    return max(0.,.35*r*r-facet);
}
vec3 surfaceColor(vec3 p,vec3 d,vec3 l,float t,vec3 haze){
    float lod=clamp(log2(t*.037),0.,2.);
    vec2 e=vec2(.047+t*.001,0.);
    float a=groundAt(p.xz-e.xy,lod),b=groundAt(p.xz+e.xy,lod);
    float c=groundAt(p.xz-e.yx,lod),f=groundAt(p.xz+e.yx,lod);
    float h=groundAt(p.xz,lod);
    float ao=clamp(.925+(4.*h-a-b-c-f)*2.,.41,1.);
    vec3 n=normalize(vec3(a-b,2.*e.x,c-f));
    float shadow=shading(p,l);
    float grit=fb(p*11.)-.5;
    float sand=mist(p*88.)-.5;
    float pebbles=0.;
    if(t<14.){
        for(int i=0;i<2;i++){
            float f=i==0?11.:42.;
            vec2 g=vec2(.053/f,0.);
            float stones=gravel(p.xz,f);
            float fade=(1.-S(43.,113.,t*f))*S(.55,.96,n.y);
            vec2 bump=vec2(stones-gravel(p.xz+g,f),stones-gravel(p.xz+g.yx,f));
            n.xz+=bump*fade*9.;
            pebbles+=fade*stones;
        }
    }
    if(scene==2){
        float wave=sin(p.x*76.+sin(5.*p.z)*2.+p.z*31.+.67*sin(19.*p.z));
        n.x+=.19*wave*S(.61,.94,n.y)*(1.-S(2.,8.,t));
    }
    n=normalize(n+vec3(grit,sand,noise3(p*21.)-.5)*.36);
    float facing=sat(dot(n,l));
    float slope=1.-S(.55,.95,n.y);
    float stripe=.5+.5*sin(h*18.+grit*2.+p.x*.73+9.*mist(p*1.8)+.5*p.z);
    float layer=fb(p*vec3(1.4,7.,1.4)+grit);
    vec3 base;
    if(scene==1){
        if(h<.004){
            vec3 ripple=vec3(mist(p*vec3(6.,1.,35.)+time*.51)-.5,0.,mist(p*19.-time*.37)-.5);
            vec3 wn=normalize(vec3(0.,1.,0.)+ripple*.29);
            vec3 r=reflect(d,wn);
            float glint=pow(sat(dot(r,l)),96.);
            vec3 sea=mix(vec3(.018,.157,.204),vec3(.041,.54,.502),exp(h*3.));
            sea=mix(sea,haze*.86,pow(1.-abs(dot(wn,d)),3.));
            sea+=S(-.052,.006,h+grit*.16)*.33;
            return sea*(.38+.62*shadow)+vec3(1.,.95,.76)*glint*shadow;
        }
        base=mix(vec3(.16,.31,.091),vec3(.315,.295,.26),sat(slope+h*.14+grit));
        base=mix(vec3(.83,.73,.51),base,S(.03,.24,h));
        base=mix(base,vec3(.97,.99,1.),S(4.,6.,h+grit*3.-slope*3.));
    }else if(scene==2){
        base=mix(vec3(.91,.489,.262),vec3(.49,.166,.084),sat(slope+.04*h+.12*stripe));
        base*=.73+layer*.49+stripe*.11;
    }else if(scene==9){
        base=mix(vec3(.227,.112,.061),vec3(.644,.348,.105),layer);
        base*=.67+stripe*.157;
    }else{
        base=mix(vec3(.206,.189,.177),vec3(.751,.708,.648),layer);
    }
    base*=max(.28,1.+grit*.93+sand*.74+.22*(stripe-.5)*slope);
    base*=1.-.38*S(.026,.134,pebbles);
    base*=1.-.38*bell((layer-.34)*49.)*slope;
    float sunlit=S(-.16,.17,l.y);
    vec3 ambient=scene==8?vec3(.041,.047,.061):haze*.291;
    if(scene==9)ambient+=vec3(.33,.229,.119);
    vec3 lightColor=scene==9?vec3(1.46,.96,.42):vec3(1.06,.96,.83);
    return base*ao*(ambient+lightColor*(.09+.91*facing)*shadow*sunlit);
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
vec3 surface(vec3 d,vec3 skyColor){
    vec3 ray=local(d),sun=local(solar());
    bool gas=scene==3||scene>=10;
    vec3 low,high,top;
    palette(low,high,top);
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
    float depth=gas?500.:traceGround(localEye,ray);
    if(depth<330.){
        vec3 p=localEye+ray*depth;
        vec3 soil=surfaceColor(p,ray,sun,depth,haze);
        float dist=max(0.,depth-altitude*1.03);
        float dust=scene==9?.043:scene==1?.023:scene==2?.031:0.;
        float fog=1.-exp(-max(.0,dist)*dust*(.56+air*.46));
        if(scene==2)fog+=.16*mist(p*.19+time*.076)*air;
        bg=mix(soil,haze,sat(fog)*.91);
        if(scene==9)bg*=vec3(.86,.78,.69);
        if(scene==2)bg*=vec3(.92,.79,.69);
    }
    if(scene!=8){
        if(scene!=2)bg=cloudscape(localEye,ray,sun,bg,depth,low,high);
        else bg+=vec3(.139,.063,.028)*mist(ray*vec3(10.,39.,15.)+time*.029)*air;
        if(gas)bg=mix(bg,haze,.016*air);
        bg*=strength;
    }
    return bg;
}
