#version 300 es
precision highp float;
precision highp int;
precision highp sampler3D;
out vec4 color;
uniform sampler3D grain;
uniform highp sampler2D atlas, sky, frame, landscape;
uniform float altitude, phase;
uniform vec3 east, north, zenith, localEye;
uniform vec2 size;
uniform float time, air, light, view, detail;
uniform vec3 eye, right, up, front, travel, routeX, routeY, routeZ;
uniform int scene;
uniform bool black;

const float PI = 3.14159265;
const float TAU = 2.*PI;
#define S smoothstep
float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float bell(float x){return exp(-x*x);}
mat2 turn(float a){float c=cos(a),s=sin(a); return mat2(c,s,-s,c);}
vec3 spin(vec3 p,float a){p.xz=turn(a)*p.xz;return p;}
float hash(vec2 p){
    vec3 q=fract(p.xyx*vec3(.1031,.11369,.13787));
    q+=dot(q,q.yzx+19.19);
    return fract((q.x+q.y)*q.z);
}
float noise3(vec3 p){return textureLod(grain,(p+.5)/128.,0.).r;}
const mat3 twist=mat3(0.,.8,.6,-.8,.36,-.48,-.6,-.48,.64);
float fb(vec3 p){
    float f=0., a=.5;
    for(int i=0;i<6;i++){
        f+=a*noise3(p);
        p=twist*p*2.06+7.7; a*=.52;
    }
    return f;
}
float mist(vec3 p){
    return .51*noise3(p)+.28*noise3(2.13*p)+.14*noise3(4.31*p)+.07*noise3(8.91*p);
}
vec2 polar(vec3 p){
    return vec2(atan(p.x,p.z)/TAU,asin(clamp(p.y,-1.,1.))/PI)+.5;
}
vec3 space(vec3 d){
    if(black) return vec3(0.);
    vec2 uv=polar(-d);
    float footprint=length(fwidth(d))*660.;
    return textureLod(sky,uv,clamp(log2(footprint)-.85,0.,4.)).rgb*(.19+.41*air);
}
vec2 sphere(vec3 o,vec3 d,float r){
    float t=-dot(d,o);
    vec3 h=o+t*d;
    float q=r*r-dot(h,h);
    return q<0.?vec2(-1.):t+vec2(-1.,1.)*sqrt(q);
}
