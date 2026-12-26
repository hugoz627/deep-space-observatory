// 在经纬全景里烘焙尘带，星点按星等分层。
vec3 stars(vec2 uv,float grid,float density,float width,float shine){
    vec2 p=uv*vec2(2.,1.)*grid;
    vec2 id=floor(p);
    float h=hash(id);
    if(h>density) return vec3(0.);
    vec2 v=fract(p)-.5+.68*(vec2(hash(id-7.),hash(id+9.))-.5);
    float m=h/density;
    float r=length(v)*2048./grid;
    float l=bell(r/width)+shine*(.24*exp(-r*.38)+.21*bell(r/3.6)
        +.35*(bell(v.x*2048./grid)*bell(v.y*410./grid)+bell(v.y*2048./grid)*bell(v.x*410./grid)));
    return mix(vec3(.5,.73,1.),vec3(1.,.75,.51),S(.42,.98,hash(id+5.)))*l*(.4+1.7*pow(m,5.));
}
void main(){
    vec2 uv=gl_FragCoord.xy/size;
    vec2 a=(uv-.5)*vec2(TAU,PI);
    vec3 p=vec3(sin(a.x)*cos(a.y),sin(a.y),cos(a.x)*cos(a.y));
    float t=p.y+.51*p.x+.08*p.z;
    vec3 v=p*vec3(3.,5.,3.)+vec3(2.1,9.,5.);
    float f=fb(v), g=fb(v*3.+f*.94), h=fb(v*11.+g*1.6), j=fb(v*51.+g*3.);
    float b=t+.17*(g-.5)+.12*(f-.5)+.033*(h-.5);
    float lane=exp(-abs(b)*6.),dust=exp(-abs(b)*25.);
    float cloud=sat((f*.52+g*.3+h*.18-.32)*2.85);
    float gas=pow(cloud,2.)*(.24+1.5*lane)+lane*.13;
    float wisp=sat(1.45-(h*.6+g*.4+j*.26)*1.72);
    vec3 tint=mix(vec3(.05,.221,.395),vec3(.53,.29,.18),S(.38,.68,g+.09*p.x));
    vec3 c=vec3(.008,.013,.026)+gas*(.33+wisp)*tint+lane*wisp*vec3(.26,.3,.41);
    c*=1.-.91*dust*S(.26,.68,h*.4+g*.5+j*.17);
    c*=.73+.52*j;
    c+=vec3(.018,.13,.27)*pow(sat((1.-g)*.6+wisp*.85),3.)*exp(-abs(t)*3.);
    float fade=(1.-.9*dust*S(.32,.66,g))*(.33+lane*.58+cloud*.28);
    c+=stars(uv,1152.,.39,.56,0.)*fade*(.22+.44*lane)
       +stars(uv,428.,.24,.94,.018)*fade*.82
       +stars(uv,163.,.17,1.,.11)*.78
       +stars(uv,55.,.106,1.47,.74)*1.2;
    color=vec4(c,1.);
}
