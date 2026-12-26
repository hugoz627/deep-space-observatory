vec3 neutron(vec3 n,float phase){
    vec3 p=spin(n,phase);
    float f=fb(p*5.+mist(p*9.));
    float h=fb(p*23.+f);
    return mix(vec3(.17,.27,.59),vec3(.79,1.29,1.73),S(.36,.67,f*.7+h*.3))
       +vec3(.68,.73,1.2)*bell((h-.49)*38.);
}
vec3 pulsar(vec3 d,vec3 c){
    float phase=time*4.45;
    vec3 o=spin(eye,phase),v=spin(d,phase);
    o.xy=turn(.47)*o.xy;
    v.xy=turn(.47)*v.xy;
    float hit=sphere(o,v,.62).x;
    float l=length(cross(o,v));
    if(hit>0.){
        vec3 n=(eye+d*hit)/.62;
        c=neutron(n,phase)*(.47+.24*sat(-dot(d,n)))+vec3(.39,.85,1.4)*exp(dot(n,d)*6.);
    }else{
        c+=vec3(.095,.24,.71)*air*(exp(-abs(l-.62)*7.)+.56*exp(-l*.7));
    }
    // 和每个磁经面求交，偶极磁力线满足 r = L sin²θ。
    float limit=hit>0.?hit:1e3;
    for(int i=0;i<12;++i){
        vec2 normal=turn(float(i)*PI/12.)*vec2(1.,0.);
        float t=-dot(o.xz,normal)/dot(v.xz,normal);
        if(t<=0.||t>=limit)continue;
        vec3 p=o+t*v;
        float r=length(p);
        float u=max(.001,1.-sq(p.y/r));
        float x=(r-.99*u)/(.71*u);
        float delta=(x-round(x))*.71*u/sqrt(1.+4.*(1.-u)/max(.001,u));
        float fade=S(.60,.96,r)*(1.-S(3.8,6.3,x))*S(-.6,.16,x);
        float a=.8+.2*sin(21.*p.y+2.*phase+float(i));
        float width=max(.009,view*t/size.y);
        vec3 tint=mix(vec3(.053,.39,.87),vec3(.78,.16,.83),sat(r*.28));
        c+=tint*a*fade*(.68*bell(delta/width)+.101*exp(-abs(delta)*21.))*air;
    }
    // 双锥束沿视线最近点积分近似，束宽随轴向距离扩张。
    float t=clamp(-dot(o.xz,v.xz)/max(.00001,dot(v.xz,v.xz)),0.,limit);
    vec3 p=o+t*v;
    float y=abs(p.y);
    float f=length(p.xz)/(.069+.063*y);
    float jet=(.54+.03*sin(11.*y-phase*4.))*S(.44,.68,y)*exp(-y*.168);
    c+=jet*(vec3(.46,1.,1.56)*1.56*bell(f*1.64)+vec3(.11,.55,1.3)*bell(f*.61)
        +air*vec3(.1,.32,.6)*exp(-f*.55));
    return c;
}

// 固定在空间中的稀疏尘粒，逐层和视线求交，按前后距离淡出。
vec3 dust(vec3 o,vec3 d,bool streak){
    if(black)return vec3(0.);
    vec3 sum=vec3(0.);
    vec3 a=abs(d);
    if(a.x>max(a.y,a.z)){o=o.yzx;d=d.yzx;}
    else if(a.y>a.z){o=o.zxy;d=d.zxy;}
    for(int i=0;i<9;i++){
        float z=floor(o.z)+float(i)*sign(d.z)+step(0.,d.z);
        float t=(z-o.z)/d.z;
        vec2 q=(o.xy+t*d.xy)*11.+z*29.;
        vec2 id=floor(q);
        float h=hash(id);
        if(h>.11)continue;
        vec2 v=fract(q)-.5+.64*(vec2(hash(id-7.),hash(id+8.))-.5);
        vec2 vel=normalize(d.xy+1e-5);
        float r=length(vec2(dot(v,vel)*(streak?.12:1.),dot(v,vel.yx*vec2(-1.,1.))));
        float intensity=(.1+.96*pow(h/.11,4.))*S(.26,1.4,t)*(1.-S(4.,9.,t));
        sum+=mix(vec3(.37,.73,1.),vec3(1.,.81,.64),hash(id+2.))*
            (bell(r/(.008+.008*t))+.13*bell(r/.103))*intensity;
    }
    return sum;
}
vec3 nebula(vec3 o,vec3 d,vec3 c){
    float trans=1.;
    vec3 gas=vec3(0.);
    float count=mix(34.,68.,detail);
    float dt=9./count;
    float jitter=hash(gl_FragCoord.xy);
    for(int i=0;i<68;i++){
        if(float(i)>=count||trans<.025)break;
        float t=(float(i)+jitter)*dt+.25;
        vec3 p=o+d*t;
        vec3 q=p*vec3(.74,1.05,.71)+vec3(1.,2.4,5.);
        float shape=mist(q*.68);
        q.y+=.32*(noise3(q*1.65+shape)-.5);
        float cloud=mist(q*2.5+shape*1.27);
        float f=shape*.65+cloud*.35;
        if(f<.405)continue;
        float h=noise3(q*12.+cloud)+.58*noise3(q*29.);
        f+=.148*(h-.76);
        float density=S(.462,.658,f)*S(.45,2.9,t)*(1.-S(7.,9.,t));
        float lightness=1.-S(.49,.67,f);
        float blue=S(.34,.599,noise3(q*.34+7.)*.55+.45*cloud);
        vec3 tint=mix(vec3(1.36,.48,.112),vec3(.044,.69,1.26),blue);
        tint=mix(tint,vec3(.74,.191,.75),bell((blue-.48)*5.)*.68);
        float lit=pow(sat(.5+(shape-noise3(q*.68+vec3(.14,.21,.1)))*2.1),2.);
        vec3 source=(tint*(.083+lit*1.36)+vec3(.6,.74,.84)*lit*lit*.37)*lightness;
        float alpha=1.-exp(-density*dt*3.08);
        gas+=source*trans*alpha;
        trans*=1.-alpha;
    }
    return gas*(.55+.61*air)+c*(.5+1.14*trans)+dust(o,d,false);
}
vec2 tunnel(vec3 p){
    return p.xy+vec2(.45*sin(p.z*.82)+.24*sin(p.z*.43),.51*cos(p.z*.59));
}
vec3 wormhole(vec3 o,vec3 d,vec3 c){
    vec3 gas=vec3(0.);
    float trans=1.;
    float t=.09;
    float jitter=hash(gl_FragCoord.xy);
    for(int i=0;i<70;i++){
        if(t>27.||trans<.025)break;
        vec3 p=o+d*t;
        vec2 v=tunnel(p);
        float r=length(v);
        float z=p.z;
        vec2 u=turn(.54*z+.083*r)*normalize(v);
        float w=mist(vec3(u*4.,z*.54));
        float tube=1.85+.26*sin(z*1.63)+.47*(w-.5);
        float dist=abs(r-tube);
        float dt=(.112+.47*dist)*mix(1.45,1.,detail);
        if(dist<1.08){
            float f=mist(vec3(u*29.+w*4.,z*1.38));
            float fold=sin(z*7.3+f*2.+w*7.);
            float strand=pow(sat((f-.23)*1.67),4.);
            float band=bell((r-tube)*6.-fold);
            float density=exp(-dist*2.74)*(.115+strand*2.9)+band*(.36+.29*fold);
            float warm=S(.28,.68,w+.18*u.y);
            vec3 tint=mix(vec3(.025,.51,1.26),vec3(.47,.093,.91),warm);
            tint=mix(tint,vec3(1.61,.54,.16),S(.62,.93,w+.22*u.y));
            vec3 source=tint*(.27+strand*1.32+band*.66)+vec3(.67,.93,1.2)*pow(strand,3.);
            float a=1.-exp(-density*dt*1.3);
            gas+=source*a*trans;
            trans*=1.-a*.76;
        }
        t+=dt*(i==0?jitter:1.);
    }
    return c*(.41+trans)+gas*(.44+.35*air)+dust(o,d,true);
}

// 坐标以太阳半径为单位，球心处于同一深度基准面。
vec3 comparison(vec3 d,vec3 c){
    const float radius[4]=float[4](10./695700.,6378.1/695700.,71492./695700.,1.);
    const float offset[4]=float[4](-1.7,-1.20,-.65,.8);
    float depth=1e6;
    vec3 glow=vec3(0.);
    for(int i=0;i<4;i++){
        vec3 o=(eye-vec3(offset[i],0.,0.))/radius[i];
        float t=sphere(o,d,1.).x;
        float edge=length(cross(o,d))-1.;
        if(i==3&&edge>0.&&dot(o,d)<0.){
            vec3 p=normalize(o-dot(o,d)*d);
            float wind=fb(p*13.)*2.;
            glow+=air*vec3(1.3,.48,.115)*(.31*exp(-edge*8.)+wind*.6*exp(-edge*37.));
        }
        if(t<=0.||t*radius[i]>=depth)continue;
        depth=t*radius[i];
        vec3 n=normalize(o+t*d);
        vec3 sun=normalize(vec3(sin(light),.27,cos(light)));
        if(i==0)c=neutron(n,time*2.)*(.50+.32*exp(dot(n,d)*5.));
        if(i==1)c=earth(n,d,sun,time);
        if(i==2)c=gasGiant(n,time*.09,true)*(.083+sqrt(sat(dot(n,sun))));
        if(i==3){
            vec3 p=spin(n,time*.027);
            float grain=fb(p*93.+3.*mist(p*28.));
            float f=fb(p*8.)*.43+.57*grain;
            c=mix(vec3(1.,.235,.03),vec3(1.43,.935,.327),S(.24,.76,f));
            c*=.7-.24*dot(n,d);
        }
    }
    return c+glow;
}
