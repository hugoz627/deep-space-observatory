// 轨道使用独立程序。旧行星材质与地表仍由同一份源码编译。
#define ORBITAL
int terrainKind;
#define scene terrainKind
uniform float count,focusKind,landMap,second,stellarHue,objectId;
uniform vec3 starLight;
uniform vec4 balls[32],rays[32],types[32],orbits[32];
