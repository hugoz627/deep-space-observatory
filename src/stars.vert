#version 300 es
precision highp float;
layout(location=0) in vec4 point;
layout(location=1) in vec4 tint;
uniform vec2 size;
uniform vec3 eye,right,front,up;
uniform float time,view;
uniform int scene;
out vec4 lightPoint;
void main(){
    float angle=time*.016;
    mat2 spin=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
    vec3 p=point.xyz;
    p.xz=spin*p.xz;
    vec3 v=p-eye;
    float z=dot(front,v);
    float mag=size.y/(max(.03,z)*view);
    gl_Position=vec4(2.*mag*vec2(dot(right,v),dot(up,v))/size,0.,1.);
    if(z<=.006)gl_Position.x=4.;
    bool cloud=tint.w>.5;
    float w=point.w*mag;
    float width=cloud?clamp(w,2.,183.):clamp(w*1.75,2.,23.);
    gl_PointSize=width;
    float fade=cloud?clamp(210./max(w,1.),.1,1.):min(2.91,.47+w*.39);
    fade*=smoothstep(.008,.09,z);
    // 从眼睛到每个粒子的线段穿过尘盘时累积吸收，近侧恒星保留。
    float opacityScale=scene==20||scene==22||scene==24?1.:.38;
    float t=clamp(-eye.y/(v.y+.000001),0.,1.);
    vec3 hit=eye+t*v;
    float r=length(hit.xz);
    float scale=scene==22?.079:scene==24?.047:.027;
    float a=atan(hit.x,hit.z)+4.5*log(.37+r);
    float ripple=sin(21.*hit.x+sin(16.*hit.z))*sin(39.*hit.z+2.*sin(65.*hit.x));
    float height=hit.y+.007*ripple;
    if(scene==22)height+=.054*sin(hit.x*4.)-.04;
    float opacity=exp(-height*height/(scale*scale))*(1.-smoothstep(.76,1.17,r));
    opacity*=opacityScale*(1.26+.39*ripple+.33*cos(2.*a))/(.33+abs(v.y)/length(v));
    if(scene==21)opacity=0.;
    if(scene==20)opacity*=.14+1.8*smoothstep(.39,.76,r);
    if(scene==16||scene==17)opacity*=.24;
    opacity*=smoothstep(.01,.21,length(v))*mix(.27,1.,smoothstep(.01,.18,abs(eye.y)));
    if(scene==14)opacity*=2.04;
    if(scene<20||scene==23){
        float lanes=sin(39.*r+2.*sin(3.*a)+ripple);
        opacity+=max(.0,lanes)*.77*(1.-smoothstep(.64,1.21,r))*smoothstep(.02,.2,r);
    }
    if(scene==20)opacity+=1.22*exp(-height*height/.00068)*smoothstep(.22,.62,r);
    vec3 transmission=exp(-vec3(.78,1.05,1.29)*opacity);
    lightPoint=vec4(tint.rgb*transmission*fade,tint.w);
}
