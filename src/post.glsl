// 原图留出高光余量，再从不同尺度叠加辉光。
void main(){
    vec2 uv=gl_FragCoord.xy/size;
    vec3 c=textureLod(frame,uv,0.).rgb;
    vec3 bloom=vec3(0.);
    for(int i=2;i<8;i++){
        vec4 s=textureLod(frame,uv,float(i));
        bloom+=s.rgb*s.a*.19+vec3(1.,.82,.66)*s.a*.042;
    }
    if(scene>=13&&scene<25){
        float dist=length(eye);
        float exposure=mix(.32,1.38,smoothstep(.2,3.2,dist));
        c+=min(vec3(.12),bloom*.039)*air;
        c=pow(max(vec3(0.),c*exposure),vec3(.789));
        c=c/(1.+1.228*c);
    }else c+=bloom*air;
    c*=1.65;
    c=mix(c,.74+.26*(1.-exp(-max(c-.74,vec3(0.))*3.84)),step(vec3(.74),c));
    c*=1.-.28*dot(uv-.5,uv-.5);
    if(black)c*=S(.006,.017,max(max(c.r,c.g),c.b));
    c+=step(.008,max(max(c.r,c.g),c.b))*(hash(gl_FragCoord.xy)-.5)/255.;
    color=vec4(c,1.);
}
