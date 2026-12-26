void main(){
    vec2 pos=(gl_FragCoord.xy-.5*size)/size.y;
    vec3 d=normalize(front+view*(right*pos.x+up*pos.y));
    vec3 c;
    if(scene==0)c=hole(d);
    else{
        c=space(d);
        if(scene>=13)c*=.23;
        if(scene<=3||(scene>=8&&scene<=12)){
            // 根据投影半径衰减局部地景，球面与切平面共用光向和朝向。
            float radius=length(d-zenith*dot(d,zenith))*altitude;
            float blend=1.-S(37.,151.,altitude+.44*radius);
            vec3 orbit=blend<1.?planet(d,c):c;
            if(blend>0.)c=mix(orbit,surface(d,c),blend);
            else c=orbit;
        }
        if(scene==4)c=pulsar(d,c);
        if(scene==5)c=nebula(travel,d,c);
        if(scene==6)c=wormhole(travel,normalize(routeZ+view*(routeX*pos.x+routeY*pos.y)),c);
        if(scene==7)c=comparison(d,c);
    }
    color=vec4(max(c,vec3(0.))/1.65,S(.48,1.65,max(c.x,max(c.y,c.z))));
}
