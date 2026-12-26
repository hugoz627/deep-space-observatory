float clouds(vec3 p){
    float a=fb(p*3.);
    p=spin(p,a*.57+.14*sin(12.*p.y));
    p.y+=.31*(fb(p*6.)-.5);
    float f=fb(p*vec3(8.,14.,8.)+a);
    return S(.425,.73,f*.71+.29*a);
}
vec3 earth(vec3 n,vec3 d,vec3 sun,float t){
    vec3 p=spin(n,t*.064-.84);
    float mu=dot(n,sun), day=S(-.12,.35,mu), rim=1.+dot(n,d);
    vec2 uv=polar(p);
    float hills=fb(p*31.);
    float ragged=fb(p*120.);
    vec2 coast=vec2(hills-.5,fb(p*41.)-.5)+.29*(ragged-.5);
    vec2 map=textureLod(atlas,uv+coast*vec2(.011,.018),0.).rg;
    float land=map.r;
    float lat=abs(p.y)+.17*(hills-.5);
    float dry=S(.25,.48,lat)*(1.-S(.53,.71,lat));
    float soil=fb(p*6.);
    float sand=sat(dry*(soil*1.8)+.6*(hills-.5));
    vec3 terrain=mix(vec3(.104,.229,.148),vec3(.84,.645,.402),sand);
    terrain*=.48+hills*.65+.32*ragged;
    terrain=mix(terrain,vec3(.75,.82,.84),S(.85,1.,lat+.13*(ragged-.4)));
    float shelf=textureLod(atlas,uv,4.).r;
    vec3 sea=vec3(.017,.081,.205)+vec3(.04,.29,.28)*shelf;
    float glint=sat(dot(reflect(d,n),sun));
    sea+=vec3(1.,.87,.64)*(1.28*pow(glint,132.)+.29*pow(glint,22.))*(.49+ragged);
    vec3 ground=mix(sea,terrain,land);
    ground=mix(ground,vec3(.81,.887,.98),S(.963,1.01,lat));
    vec3 skyBlue=vec3(.065,.27,.72);
    vec3 cp=spin(n,t*.081+.25);
    float cloud=clouds(cp);
    float shade=clouds(cp+spin(sun,t*.081+.25)*.012);
    vec3 c=mix(ground*(1.-.47*shade),vec3(.89,.921,.99)*(.68+.42*cloud),cloud);
    c*=sqrt(sat(mu+.08))*(.55+.55*day);
    c+=vec3(.016,.031,.067)*(.39+.53*cloud);
    c+=vec3(1.,.576,.18)*land*pow(map.g,.82)*1.82*(1.-S(-.32,-.05,mu))*(1.-cloud*.89);
    c+=vec3(.99,.23,.035)*bell((mu+.016)*12.)*.16*cloud*air;
    c+=skyBlue*(.095+pow(rim,2.)*.69)*day*air;
    return c;
}
float crater(vec3 p,float k){
    vec3 cell=floor(p*k);
    vec3 center=fract(p*k)-.5;
    float m=noise3(cell*3.);
    float x=length(center)/(.07+.31*m);
    return (bell((x-1.)*6.)*.5-(1.-S(.3,1.,x)))*S(.53,.9,m);
}
float relief(vec3 p){
    float valley=(p.y+.12+.044*sin(p.x*7.)+.06*(mist(p*21.)-.5));
    return fb(p*10.)+.26*fb(p*101.)+.166*crater(p,8.)+.094*crater(p,21.)+.06*crater(p,53.)-
       .37*bell(valley*32.)*bell(p.x*1.8);
}
vec3 mars(vec3 n,vec3 d,vec3 sun){
    vec3 p=spin(n,time*.057);
    float h=relief(p);
    vec2 e=vec2(.002,0.);
    vec3 slope=vec3(relief(p+e.xyy),relief(p+e.yxy),relief(p+e.yyx))-h;
    vec3 bump=normalize(n-spin(slope,-time*.057)*3.8);
    float mu=dot(n,sun), ndl=dot(bump,sun);
    float mineral=fb(p*4.+3.)*.67+.33*h;
    vec3 stone=mix(vec3(.299,.158,.138),vec3(.81,.346,.187),S(.32,.57,mineral));
    stone=mix(stone,vec3(.919,.589,.39),S(.57,.76,mineral));
    stone*=sat(h*.66+.49);
    stone=mix(stone,vec3(.97,.8,.7),S(.95,.98,abs(p.y)+.09*(h-.5)));
    vec3 wind=spin(p,time*.043+.19*fb(p*5.));
    float haze=S(.39,.72,fb(wind*vec3(6.,19.,6.)));
    vec3 c=stone*sqrt(sat(.49*mu+.51*ndl+.045));
    c+=vec3(.77,.44,.25)*(.21*haze+.25*pow(1.+dot(n,d),2.))*air;
    return c*S(-.19,.11,mu)+stone*vec3(.057,.069,.103);
}
// 星环分带共用同一个光学厚度函数，包括落在球面上的影子。
vec2 rings(float r){
    float gap=S(1.208,1.255,r)*(1.-S(2.30,2.31,r));
    gap*=1.-S(1.937,1.945,r)*(1.-S(2.013,2.021,r));
    gap*=1.-.94*bell((r-2.217)*270.);
    float f=noise3(vec3(r*52.,3.,1.));
    float g=noise3(vec3(r*277.,19.,7.));
    float h=noise3(vec3(r*540.,1.,1.));
    float depth=mix(.16,.96,S(1.49,1.55,r))-.34*S(2.,2.03,r);
    float band=.77+.23*f+.17*g+.16*h-.15*bell((r-1.72)*21.);
    depth*=band-.37*bell((r-1.37)*200.);
    return vec2(gap*sat(depth),band);
}
vec3 gasGiant(vec3 n,float angle,bool jupiter){
    vec3 p=spin(n,angle);
    float y=p.y+.009*(fb(p*19.)-.5);
    if(jupiter)y+=.031*sin(32.*p.x)*bell((y+.26)*19.);
    float fluid=fb(p*vec3(5.,22.,5.));
    float f=mist(vec3(y*22.+.19*fluid,1.,4.));
    float g=mist(vec3(y*110.+fluid*.44,3.,7.));
    float a=.42*f+.26*g+.32*fluid;
    vec3 c=mix(vec3(.615,.399,.235),vec3(1.,.923,.729),S(.27,.68,a));
    c=mix(c,vec3(.36,.46,.53),.72*S(.63,1.,abs(y)));
    if(jupiter){
        c*=.92+.23*sin(y*30.+(fluid-.5)*2.);
        float spot=length((p.xy+vec2(.24,.26))*vec2(5.,11.));
        c=mix(c,vec3(.77,.295,.112),S(.95,1.04,p.z+.14)*(1.-S(.52,1.,spot)));
    }
    return c;
}
vec3 planet(vec3 d,vec3 c){
    vec3 sun=normalize(vec3(sin(light),scene==3?-.28:.32,cos(light)));
    bool saturn=scene==3;
    vec3 squash=vec3(1.,saturn?1.1:1.,1.);
    float k=length(d*squash);
    vec2 hit=sphere(eye*squash,d*squash/k,1.)/k;
    bool body=hit.x>0.;
    float closest=length(eye*squash+max(0.,-dot(d*squash,eye*squash)/(k*k))*d*squash);
    float mu=dot(sun,normalize(eye-d*dot(d,eye)));
    vec3 glow=scene==1?vec3(.17,.522,1.):scene==2?vec3(1.,.398,.13):vec3(1.,.791,.53)*.45;
    if(body){
        vec3 p=eye+d*hit.x;
        vec3 n=normalize(p*squash*squash);
        if(scene==1)c=earth(n,d,sun,time);
        else if(scene==2)c=mars(n,d,sun);
        else{
            float a=-p.y/sun.y;
            float shadow=a>0.?rings(length(p+sun*a)).x:0.;
            c=gasGiant(n,time*.14,false);
            c*=vec3(.043,.06,.092)+sqrt(sat(dot(n,sun)+.03))*(1.-.83*shadow);
        }
        c+=glow*exp(10.*dot(n,d))*S(-.37,.52,mu)*air;
    }else{
        float dist=abs(closest-1.);
        c+=glow*(.72*exp(-dist*75.)+.15*exp(-dist*14.))*S(-.39,.44,mu)*air;
    }
    if(saturn){
        float t=-eye.y/d.y;
        if(t>0.&&(!body||t<hit.x)){
            vec3 p=eye+t*d;
            float r=length(p);
            vec2 ring=rings(r);
            float dist=length((p+sun*max(0.,-dot(p,sun)))*squash);
            float lit=S(.977,1.033,dist);
            vec3 ice=mix(vec3(.83,.681,.488),vec3(.82,.87,.946),S(1.65,2.28,r));
            ice*=ring.y*(.41+.38*ring.y);
            ice*=mix(vec3(.069,.09,.129),vec3(1.),lit);
            c=mix(c,ice,1.-pow(1.-ring.x,clamp(.45/abs(d.y),.82,3.)));
        }
    }
    return c;
}
