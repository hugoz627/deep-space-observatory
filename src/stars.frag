in vec4 lightPoint;
void main(){
    vec2 v=gl_PointCoord*2.-1.;
    float r=dot(v,v);
    float a=lightPoint.a>.5?exp(-r*5.4):exp(-r*8.1)+.103*exp(-r*2.9);
    vec3 c=lightPoint.rgb*a;
    color=vec4(c,max(c.r,max(c.g,c.b))*.67);
}
