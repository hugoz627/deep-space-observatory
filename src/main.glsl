void main(){
    vec2 pos=(gl_FragCoord.xy-.5*size)/size.y;
    vec3 d=normalize(front+view*(right*pos.x+up*pos.y));
    vec3 c;
    if(scene==0)c=hole(d);
    else{
        c=space(d);
        if(scene<=3)c=planet(d,c);
        if(scene==4)c=pulsar(d,c);
        if(scene==5)c=nebula(travel,d,c);
        if(scene==6)c=wormhole(travel,normalize(routeZ+view*(routeX*pos.x+routeY*pos.y)),c);
        if(scene==7)c=comparison(d,c);
    }
    color=vec4(max(c,vec3(0.))/1.65,S(.48,1.65,max(c.x,max(c.y,c.z))));
}
