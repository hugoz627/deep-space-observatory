// 光球的中心到边缘有临边昏暗。红超巨星的对流尺度远大于太阳，热星的磁斑弱得多。
vec3 starlight(int k){
    if(k==-3||k==-5)return vec3(1.,.248,.082);
    if(k==-2)return vec3(1.,.47,.146);
    if(k==-1||k==-8)return vec3(1.,.658,.292);
    if(k==-4||k==-10)return vec3(.733,.871,1.);
    if(k==-7)return vec3(.68,.875,1.);
    return vec3(.343,.611,1.);
}
vec3 photosphere(vec3 n,vec3 d,int k,float rotation,float index){
    vec3 p=spin(n,rotation)+index*1.937;
    bool giant=k==-5,hot=k==-4||k==-6||k==-9||k==-7;
    float t=time*.039;
    float activity=fb(p*(giant?2.5:5.)+vec3(.12,t*.38,0.));
    vec3 q=twist*p+.084*fb(p*6.+t);
    float cells=fb(q*(giant?7.:26.)+t);
    vec3 u=twist*q*(giant?34.:131.)+3.8*cells+1.4*activity;
    float lace=mist(u+t*.68);
    float granule=1.-S(.02,.163,abs(lace-.48));
    float strands=fb(twist*u*2.+time*.12);
    float network=S(.31,.63,activity*.53+cells*.47);
    float spot=1.-S(.251,.345,activity+.19*(cells-.42)+.1*abs(n.y));
    float flux=.29+.52*network+.23*granule+.69*(cells-.4)+.44*(strands-.42);
    if(giant)flux=.28+.63*network+.19*granule+.75*(activity-.38)+.5*(cells-.51);
    if(hot)flux=mix(.84,flux,k==-7?.092:.42);
    float limb=sqrt(sat(-dot(n,d)));
    vec3 c=starlight(k)*flux+vec3(.32,.36,.31)*sq(S(.69,1.35,flux));
    c*=.39+.61*limb;
    c+=starlight(k)*(.28*bell(limb*3.7)+.15*bell((activity-.357)*24.)*granule);
    if(!hot)c*=1.-.91*spot;
    if(k==-8)c*=.94+.11*sin(.91*time);
    return c;
}
vec3 corona(vec3 n,float h,int k,float rotation){
    // 用掠射点的三维方位调制羽状流线，外层拱环沿恒星表面转动。
    float scaleH=(k==-5?1.35:k==-7?.41:1.);
    h/=scaleH;
    vec3 p=spin(n,rotation);
    float t=time*.05;
    float fan=mist(p*8.+.31*t);
    float w=fb(p*42.+fan*3.1-h*2.+t);
    float streak=mist(p*161.+4.*w+t);
    float plume=exp(-h*(6.+15.*w))*(.31+2.26*fan)*(.4+streak);
    float glow=.094*exp(-h*2.33)+.38*plume+.48*exp(-h*91.);
    if(k>=-5&&k!=-4&&h<.45){
        float az=atan(p.x,p.z)+.53*p.y;
        float arc=length(vec2(sin(az*4.)*.238,h+.018))-.138-.043*sin(az*3.+time*.31);
        float loop=bell((arc+.038*(w-.5))*147.)+.23*bell(arc*35.);
        glow+=loop*S(.43,.69,fan)*(.28+1.4*streak)*(1.-S(.65,.95,abs(p.y)));
    }
    return starlight(k)*glow*air;
}
// 明亮的抛射纹与陨坑内侧互相遮光。各层坑的分布取样轴不同。
float pits(vec3 p){
    return crater(p,5.)+.64*crater(twist*p+5.,12.)+.43*crater(p,28.)+.22*crater(twist*p,63.);
}
vec3 stoneTint(int k){
    if(k==23||k==50)return vec3(1.07,.718,.213);
    if(k==24||k==28||k==29||k==34||k==52)return vec3(.826,.958,1.07);
    if(k==21||k==22||k==26||k==35||k==37)return vec3(.434,.374,.341);
    if(k==20||k==27||k==53)return vec3(.713,.689,.676);
    if(k==32)return vec3(.995,.482,.103);
    if(k==51||k==14)return vec3(.858,.481,.315);
    if(k==39)return vec3(1.,.787,.756);
    return vec3(.739,.806,.862);
}
float fractures(vec3 p,float f){
    vec3 v=p+vec3(.052,.033,-.018)*f;
    vec3 a=sin(v*vec3(8.,14.,11.)+vec3(1.,-1.4,.7)*sin(p.yzx*4.3)+sin(p.zxy*6.7));
    vec3 b=sin((twist*v)*vec3(21.,9.,17.)+sin(p*4.5)*2.);
    return min(min(abs(b.y),abs(b.x)+.11*S(.48,.65,f)),min(abs(a.x),min(abs(a.y),abs(a.z))));
}
float basin(vec3 n,int k){
    float d=length(n-normalize(vec3(-.48,.24,.84)));
    return d/(k==27?.335:k==21?.406:k==35?.124:.372);
}
float crust(vec3 n,int k,float seed,out vec4 vars){
    vec3 p=twist*n+seed;
    float g=fb(p*6.), f=fb(twist*p*42.+g*1.5);
    float r=fractures(p,f+g);
    float a=pits(p);
    vars=vec4(g,f,r,a);
    float h=g+.48*f;
    if(k==24||k==28||k==34||k==52) return .29*h+.072*bell((r-.061)*39.)-.047*bell(r*52.);
    if(k==23||k==50)return .61*h+.68*a;
    if(k==25||k==30||k==36||k==38||k==40){
        float line=sin(118.*p.y+16.*sin(p.z*7.)+2.*f);
        return h+.55*a+.15*line*S(.39,.61,g)-.16*bell(r*12.);
    }
    if(k==21||k==27||k==29||k==35){
        float d=basin(n,k);
        h+=.49*bell((d-1.)*8.)-.83*(1.-S(.56,1.,d))+.39*bell(d*5.);
    }
    return h+(k==26||k==31?1.42:.77)*a;
}
vec3 satellite(vec3 n,vec3 dir,vec3 sun,int k,float seed){
    vec4 v,unused;
    float h=crust(n,k,seed,v);
    vec2 e=vec2(.00173,0.);
    vec3 slope=vec3(crust(n+e.xyy,k,seed,unused),crust(n+e.yxy,k,seed,unused),crust(n+e.yyx,k,seed,unused))-h;
    vec3 normal=normalize(n-slope*(k==28?6.:4.87));
    float mu=dot(n,sun),lighting=dot(normal,sun);
    float fine=fb(n*333.+v.y*2.1);
    vec3 c=stoneTint(k)*(.29+.77*v.x+.49*v.y+.62*(fine-.36));
    float lava=0.;
    if(k==51||k==53){
        float plates=fb(n*3.2+seed);
        float cap=S(.76,.91,abs(n.y)+.14*(v.y-.49));
        vec3 mineral=k==51?vec3(.244,.066,.031):vec3(.237,.23,.289);
        c=mix(c,mineral,.69*S(.39,.64,plates));
        c=mix(c,vec3(.958,.874,.811),cap*(.53+.44*sin(seed)));
    }
    if(k==20){
        float mare=fb(n*3.2+19.)+.32*(v.y-.5);
        c*=.49+.57*S(.431,.51,mare);
        vec2 a=n.xy-vec2(-.35,-.47);
        c+=.27*exp(-length(a)*4.)*S(.52,.68,mist(normalize(vec3(a,.001))*25.));
    }
    if(k==23||k==50){
        float caldera=S(.18,.62,-v.w);
        c=mix(c,vec3(.64,.113,.021),S(.55,.73,v.x)+.57*caldera);
        c=mix(c,vec3(.072,.031,.014),S(.39,.67,caldera));
        lava=bell((caldera-.77)*14.)+(k==50?.88*bell(v.z*33.)*S(.45,.63,v.x):0.);
    }
    if(k==24||k==28||k==34||k==52){
        vec3 crack=k==24?vec3(.413,.171,.093):vec3(.035,.322,.5);
        c=mix(c,crack,(.36*bell(v.z*6.)+.64*bell(v.z*54.))*(k==28?.43:1.));
        c+=.16*bell((v.z-.061)*48.);
        if(k==28)c*=1.-.57*bell(sin(n.x*45.+n.z*8.)*5.)*S(.85,.96,-n.y);
    }
    if(k==25||k==30||k==36||k==38||k==40)c*=.42+.51*S(.33,.579,v.x)+.41*bell(v.z*28.);
    if(k==26||k==31||k==37)c+=.49*S(.043,.258,v.w);
    if(k==26)c+=.13*bell(sin(basin(n,k)*17.)*4.)*bell(basin(n,k)*.52);
    if(k==35)c+=.58*bell((basin(n,k)-.83)*12.);
    if(k==33)c*=.29+.83*S(-.086,.101,n.x+.85*abs(n.y)+.38*(v.y-.6)+.14);
    if(k==39){
        c=mix(c,vec3(.94,.97,1.),S(.54,.68,abs(n.y)+v.x*.32));
        c*=1.-.59*bell(sin(n.x*53.+n.z*11.)*8.)*S(.61,.84,-n.y);
    }
    if(k==40)c=mix(c,vec3(.488,.162,.086),S(.67,.94,n.y+v.x*.2));
    if(k==14){
        vec2 x=n.xy-vec2(-.41,-.09);
        c=mix(c,vec3(1.,.922,.854),S(.95,1.02,abs(n.y)+v.y*.31)+
            (1.-S(.28,.37,length(vec2(x.x,x.y-.51*abs(x.x)))+.16*(v.y-.5)))*S(.1,.6,n.z));
    }
    if(k==32){
        float misty=fb(spin(n,1.6*n.y+time*.009)*vec3(6.,15.,6.));
        c=mix(vec3(.625,.205,.043),vec3(1.,.739,.276),misty);
        c+=vec3(.097,.27,.396)*pow(1.+dot(n,dir),2.);
        lighting=mu;
    }
    c*=max(.32,.91+v.w*.54);
    vec3 day=c*(.067+sqrt(sat(.31*mu+.69*lighting+.062))*S(-.14,.1,mu));
    return day+lava*vec3(1.52,.224,.014);
}
vec3 jets(vec3 p){
    float h=-p.y-.946;
    if(h<0.||h>.94)return vec3(0.);
    float dust=0.;
    for(int j=0;j<6;j++){
        float t=float(j);
        float core=(t-2.5)*(.073+h*.093)+.067*sin(t*5.)*(1.+h);
        float x=(p.x-core)/(.015+h*.093);
        dust+=bell(x)*exp(-h*(2.9+3.*abs(sin(t))))*(.67+.32*cos(t*4.));
    }
    return vec3(.49,.816,1.)*dust*(.33+fb(p*28.+vec3(0.,time*.7,0.)))*air;
}
// 局地材质使用世界坐标，细节跟随视差，近端保留地形自遮挡。
vec3 iceSoil(vec3 p,vec3 d,vec3 l,vec3 n,vec3 base,float h,float layer,float slope,float grit,float shadow){
    int k=int(focusKind);
    float f=fb(twist*p*.74+objectId);
    float edge=abs(p.x+.68*p.z+.21*sin(p.z*1.3)+.114*(f-.5)-1.4);
    float band=sin(p.y*12.+p.x*1.5+f*5.);
    vec3 c=base*stoneTint(k)*1.49;
    float glass=0.,fire=0.;
    if(scene==30||scene==31){
        c=mix(vec3(.033,.165,.268),stoneTint(k)*.92,sat(.95-.71*slope+.33*(layer-.47)+.14*band+.23*grit));
        float fault=bell(edge*8.)+.47*bell((edge-.34)*21.);
        if(k==24){
            float seam=abs(p.z-.73*p.x-.91+.168*fb(p*1.43)+.031*grit);
            c=mix(c,vec3(.253,.097,.048),sat(fault+.71*S(.42,.76,f)*slope+.82*bell(seam*9.)));
            c*=1.-.65*bell(seam*42.);
            c+=vec3(.087,.13,.156)*bell((seam-.152)*38.);
        }
        if(k==28)c+=vec3(.021,.25,.32)*fault;
        if(k==33)c*=.17+.9*S(.32,.61,f);
        if(k==39)c*=1.-.73*bell((p.x-.19*p.z+.62*f)*4.);
        if(k==40)c=mix(c,vec3(.53,.18,.12),S(.43,.68,f));
        glass=pow(sat(dot(reflect(d,n),l)),29.)*.33;
    }
    if(k==23||k==50){
        float fissure=abs(p.x+.32*p.z-.46+.43*fb(p*1.81)+.047*grit);
        c=mix(vec3(.136,.039,.024),vec3(.78,.478,.096),S(.25,.57,layer+.18*f-.22*slope));
        c*=.33+.69*S(.016,.23,fissure);
        fire=1.62*bell(fissure*31.)+.54*bell(fissure*6.)+.28*bell((f-.37)*83.);
    }
    if(k==32&&h<.001){
        vec3 waterNormal=normalize(vec3(.051*grit,1.,.093*(mist(p*vec3(9.,1.,38.)+.57*time)-.5)));
        c=mix(vec3(.022,.039,.049),vec3(.936,.44,.119),pow(1.-abs(dot(waterNormal,d)),4.));
        glass=pow(sat(dot(reflect(d,waterNormal),l)),72.);
        n=waterNormal;
    }
    if(k>=50){
        c*=mix(vec3(.804,.672,.627),vec3(.934,1.096,1.152),.5+.49*sin(objectId*2.263));
        c*=.76+.26*S(.21,.59,f)+.12*band*slope;
    }
    float day=S(-.11,.14,l.y);
    if(k==23)c+=vec3(.063,.022,.002);
    vec3 tint=stellarHue==-3.?vec3(1.09,.691,.516):vec3(1.07,.988,.931);
    vec3 ambient=vec3(.138,.155,.191)+(k==32?vec3(.288,.121,.056):vec3(0.));
    if(k==22||k==25||k==26||k==34||k==35||k==37){
        ambient+=vec3(.139,.171,.22)*(.49+.67*n.y+.43*n.x);
    }
    return c*(ambient+day*shadow*tint*(.073+.93*sat(dot(l,n))))+vec3(glass*day*shadow)+vec3(1.,.217,.026)*fire;
}
