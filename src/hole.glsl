// 光线与中心确定轨道平面。按极角求光线与盘面两次交点。
// 临界冲量附近用对数偏折拟合，直接求交避免每像素数百次积分。
vec4 accretion(vec3 p,float radius,float phase,float order,float side,float pixel){
    if(radius>6.6||radius<1.24) return vec4(0.);
    float r=radius;
    float drift=phase*1.05/pow(r,1.45);
    vec3 q=spin(p,drift+2.8*log(r));
    float wave=mist(q*2.3+r*vec3(1.,2.7,0.));
    float x=r+.104*(wave-.5)+.022*(noise3(q*11.)-.5);
    vec3 v=q*vec3(2.7,1.,2.7)+vec3(0.,x*13.,0.);
    float fine=1.-S(.009,.049,pixel);
    float f=.35+.55*(mist(v)-.5)+.30*mist(v*vec3(1.5,2.2,1.5));
    f+=fine*(noise3(v*vec3(5.,4.,5.))-.5)*.32;
    float fil=.5+(noise3(vec3(x*93.,q.x*4.,q.z*4.))-.5)*fine;
    float bands=.61+.65*noise3(vec3(x*8.,1.,2.))+.09*sin(x*64.+f*3.);
    float heat=exp(-(r-1.5)*.74);
    float env=S(1.25,1.6,r)*(1.-S(3.4,6.6,r));
    float rad=env*heat*bands*pow(max(.12,f*1.84+.34*(fil-.5)),1.9);
    rad+=.25*bell((r-1.53)*17.);
    float beam=exp(side*.86/sqrt(r));
    float a=env*sat(heat*1.89)*(.91+.09*fil);
    float power=rad*beam;
    vec3 tint=mix(vec3(.95,.32,.118),vec3(1.,.735,.43),sat(rad+.09));
    tint=mix(tint,vec3(.56,.84,1.),S(.69,1.9,power)*.91);
    vec3 c=tint*pow(power,.66)*1.04;
    return vec4(c*mix(1.,.78,order),a);
}
vec3 hole(vec3 d){
    float dist=length(eye);
    vec3 axis=eye/dist;
    float facing=-dot(axis,d);
    vec3 lat=d+facing*axis;
    float b=length(lat)*dist;
    if(facing<=0.)return space(d);
    vec3 u=lat/max(.000001,length(lat));
    float start=asin(min(1.,b/dist));
    float bend=-.81*log(max(.00009,1.-1./max(b,1.00001)));
    float curve=PI/(PI+bend);
    float skew=bend*exp(-.50*max(b-1.,0.));
    vec3 bent=axis*cos(PI+skew-start)+u*sin(PI+skew-start);
    vec3 c=b>1.?space(bent)*S(1.,1.26,b)*(.41+.94*S(1.6,3.7,b)):vec3(0.);
    float ang=atan(-sign(axis.y+1e-8)*max(.0003,abs(axis.y)),u.y);
    ang=mod(ang,PI);
    float side=cross(axis,u).y;
    for(int i=1;i>=0;--i){
        float a=ang+float(i)*PI;
        float theta=(a+start)*curve;
        if(theta>=PI||(b<1.&&i==1)) continue;
        float r=b*curve/max(.00001,sin(theta));
        vec3 p=cos(a)*axis+sin(a)*u;
        vec4 disk=accretion(p,r,time,float(i),side,fwidth(r));
        c=c*(1.-disk.a)+disk.rgb;
    }
    float h=abs(b-1.);
    float width=max(.004,view*dist/size.y);
    float rim=bell(h/width)*.92+.41*exp(-h*52.)+.16*exp(-h*10.);
    vec3 hot=mix(vec3(1.,.45,.21),vec3(.59,.81,1.),S(-.35,.99,side));
    c+=hot*(rim*(.91+.38*side)+.078*bell(h*.77)*S(.84,1.27,b))*air;
    return c;
}
