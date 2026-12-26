vec3 shape(int i){
    if(types[i].z==2.)return vec3(1.,1.18,1.);
    if(types[i].x==3.)return vec3(1.,1.1,1.);
    if(types[i].x==10.)return vec3(1.,1.063,1.);
    if(types[i].z>0.)return mix(vec3(1.),types[i].x==21.?vec3(1.,1.28,.79):vec3(1.,1.18,.754),types[i].z);
    return vec3(1.);
}
vec3 bodyColor(int i,vec3 d,vec3 p,vec3 n){
    int k=int(types[i].x);
    vec3 sun=rays[i].xyz;
    float a=rays[i].w;
    if(k<0)return photosphere(n,d,k,a,types[i].y);
    scene=k;
    float mu=dot(n,sun);
    vec3 m=spin(n,a),l=spin(sun,a),v=spin(d,a);
    vec3 c;
    if(k==1){
        vec3 ground=earth(m,v,l,time);
        if(focusKind==0.)ground+=vec3(.012,.038,.072)*sqrt(sat(-dot(n,d)));
        return ground;
    }
    if(k==8||k==2)return rockWorld(m,v,l);
    if(k==14||(k>=20&&k<54))c=satellite(m,v,l,k,types[i].y*.741);
    else{
        float shade=0.;
        if((k==3||k==11)&&p.y*sun.y<0.){
            float r=length(p-sun*(p.y/sun.y));
            shade=rings(r,max(.001,.4*fwidth(r))).x;
        }
        bool exo=k>=54;
        if(exo){
            scene=k==54?10:12;
            m=spin(m,types[i].y*1.34);
            m.y+=.043*(fb(m*4.+types[i].y)-.47);
        }
        c=gasGiant(m,.007*time*sin(n.y*16.),scene==10);
        if(exo)c=mix(c,c.brg,.37+.32*sin(types[i].y));
        float day=sqrt(sat(mu+.022));
        if(second>.5){
            vec3 pos=balls[i].xyz+p*balls[i].w;
            day=.86*sqrt(sat(dot(n,normalize(balls[0].xyz-pos))))+.22*sqrt(sat(dot(n,normalize(balls[1].xyz-pos))));
        }
        c*=vec3(.048,.061,.088)+day*(1.-.86*shade);
    }
    if(k>=50&&stellarHue==-3.)c*=vec3(1.2,.78,.63);
    return c;
}
void main(){
    vec2 xy=(gl_FragCoord.xy-.5*size)/size.y;
    vec3 d=normalize(front+view*(right*xy.x+up*xy.y));
    float px=view/size.y;
    float best=1e8;
    int hit=-1;
    float alpha=1.;
    float planeT=abs(d.y)>.000001?-eye.y/d.y:-1.;
    vec3 planeP=eye+d*planeT;
    float edge=max(.000001,length(fwidth(planeP.xz)));
    float path=0.;
    int ring=-1;
    vec3 c=space(d)*.77;
    vec3 glow=vec3(0.);
    for(int i=0;i<18;i++){
        if(float(i)>=count)break;
        int k=int(types[i].x);
        vec3 o=eye-balls[i].xyz;
        float r=balls[i].w;
        if(orbits[i].w>0.&&planeT>0.){
            vec2 delta=planeP.xz-orbits[i].xz;
            float span=length(delta)-orbits[i].w;
            float thick=max(.00001,min(edge,abs(fwidth(span))));
            path=max(path,bell(span/(.76*thick))*(1.-S(.025,.23,thick/orbits[i].w)));
        }
        if((k==3||k==11||types[i].z==2.)&&planeT>0.&&length(planeP-balls[i].xyz)<r*3.)ring=i;
        float depth=-dot(o,d);
        if(depth<=0.)continue;
        float b=length(o+d*depth)/r;
        if(types[i].z==2.||k==3||k==10){
            vec3 q=shape(i);
            b=length((o-d*dot(o*q,d*q)/dot(d*q,d*q))*q)/r;
        }
        float foot=px*depth/r;
        if(k<0&&b<4.&&depth<best){
            vec3 limb=normalize(o+d*depth);
            glow+=corona(limb,max(0.,b-1.),k,rays[i].w)*S(0.,.7,b)*(1.-S(2.4,4.,b));
        }
        if(b>1.45+foot)continue;
        if(k==28&&b>1.)glow+=jets((o+d*depth)/r);
        if(k>0&&(k<14&&k!=8||k>=54||k==32)){
            vec3 tint=k==1||k==11||k==12?vec3(.107,.464,1.):vec3(1.,.611,.289);
            glow+=tint*exp(-abs(b-1.)*64.)*.51*S(-.45,.38,dot(rays[i].xyz,normalize(o+d*depth)))*air;
        }
        vec3 q=shape(i),ray=spin(d,rays[i].w)*q,org=spin(o,rays[i].w)*q;
        float a=-dot(org,ray)/dot(ray,ray);
        vec3 nearPoint=org+a*ray;
        float gap=length(nearPoint)/r;
        if(gap>1.+.66*foot)continue;
        float z=a-r*sqrt(max(0.,1.-gap*gap)/dot(ray,ray));
        if(types[i].z>0.&&types[i].z<=1.){
            vec3 p=normalize(org+z*ray);
            float radius=1.+types[i].z*(.225*(fb(p*2.46)-.52)+.036*(mist(p*12.)-.5));
            gap/=radius;
            if(gap>1.+.66*foot)continue;
            z=a-r*radius*sqrt(max(0.,1.-gap*gap)/dot(ray,ray));
        }
        if(z>0.&&z<best){
            best=z;
            hit=i;
            alpha=1.-S(1.-.66*foot,1.+.66*foot,gap);
        }
    }
    c+=glow;
    if(hit>=0){
        vec3 p=(eye-balls[hit].xyz+best*d)/balls[hit].w;
        vec3 q=shape(hit);
        vec3 n=normalize(spin(spin(p,rays[hit].w)*q*q,-rays[hit].w));
        c=mix(c,bodyColor(hit,d,p,n),alpha);
    }
    if(ring>=0&&planeT>0.&&planeT<best){
        vec3 p=(planeP-balls[ring].xyz)/balls[ring].w;
        float dist=length(p);
        if(types[ring].z==2.){
            float dust=S(1.28,1.56,dist)*(1.-S(2.,2.86,dist));
            c+=vec3(.17,.235,.31)*dust*(.23+.71*mist(p*21.));
        }else if(dist<2.4){
            scene=int(types[ring].x);
            vec2 opacity=rings(dist,clamp(fwidth(dist)*.4,.0001,.2));
            vec3 sun=rays[ring].xyz;
            float shade=S(.963,1.01,length((p+sun*max(0.,-dot(p,sun)))*shape(ring)));
            vec3 ice=mix(vec3(.922,.757,.566),vec3(.849,.856,.917),S(1.5,2.1,dist));
            c=mix(c,ice*opacity.y*(.086+.706*shade),1.-pow(1.-opacity.x,clamp(.45/abs(d.y),.82,3.)));
        }
    }
    // 掠过几乎零厚度的主环时，按像素足迹积分细线，仍让行星本体和前景遮住远端。
    if(focusKind==28.&&altitude<160.){
        for(int i=0;i<18;i++){
            if(float(i)>=count)break;
            if(types[i].x!=3.)continue;
            vec3 o=(balls[i].xyz-eye)/balls[i].w;
            float t=dot(o,d);
            float along=length(o.xz-d.xz*t);
            float offset=abs(o.y-d.y*t);
            float band=1.-S(2.26,2.31,along);
            if(t>0.&&t*balls[i].w<=best) c+=vec3(.72,.653,.538)*band*bell(offset/(px*t*.93));
        }
    }
    if(planeT>0.&&planeT<best)c=mix(c,vec3(.338,.686,.89),.58*path);
    if(altitude<151.){
        scene=int(landMap);
        float radius=length(d-zenith*dot(d,zenith))*altitude;
        float blend=1.-S(37.,151.,altitude+.44*radius);
        vec3 bg=hit>=0&&types[hit].w>.5?space(d):c;
        c=mix(c,surface(d,bg),blend);
    }
    color=vec4(max(c,vec3(0.))/1.65,S(.48,1.65,max(c.x,max(c.y,c.z))));
}
