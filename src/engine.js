const mix=(a,b,t)=>a+(b-a)*t
const $ = id => document.getElementById(id)
const canvas = $('cosmos')
const gl = canvas.getContext('webgl2',{alpha:false, antialias:false, depth:false, stencil:false})
function fail(message) {
    $('ui').textContent = message
    $('ui').style.cssText = 'position:fixed;inset:20%;white-space:pre-wrap'
    throw Error('Renderer unavailable')
}
if (!gl) fail('请使用支持 WebGL 2 的浏览器，并启用图形加速。')
const vertex = `#version 300 es
void main(){
    vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
    gl_Position=vec4(p*2.-1.,0.,1.);
}`
function program(fragment,vs=vertex){
    const handle = gl.createProgram()
    for (const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,core+fragment]]) {
        const shader=gl.createShader(type)
        gl.shaderSource(shader, source)
        gl.compileShader(shader)
        gl.attachShader(handle,shader)
        gl.deleteShader(shader)
    }
    gl.linkProgram(handle)
    if(!gl.getProgramParameter(handle,gl.LINK_STATUS)){
        const logs=gl.getAttachedShaders(handle).map(s=>gl.getShaderInfoLog(s)).join('\n')
        console.error(logs, gl.getProgramInfoLog(handle))
        fail('着色器编译失败，请更新浏览器或显卡驱动。')
    }
    const loc = {}
    gl.useProgram(handle)
    for(let i=0; i<gl.getProgramParameter(handle,gl.ACTIVE_UNIFORMS); i++){
        const {name}=gl.getActiveUniform(handle,i)
        loc[name]=gl.getUniformLocation(handle,name)
    }
    ;['grain','atlas','sky','frame','landscape'].forEach((key,id)=>gl.uniform1i(loc[key],id))
    return {handle,loc}
}
const plane=gl.TEXTURE_2D
const createTexture=(unit,target=plane,mips=true)=>{
    const texture=gl.createTexture()
    gl.activeTexture(gl.TEXTURE0+unit)
    gl.bindTexture(target,texture)
    gl.texParameteri(target,gl.TEXTURE_MIN_FILTER,mips?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
    gl.texParameteri(target,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    if(unit>0) gl.texParameteri(target,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE)
    if(unit===3) gl.texParameteri(target,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE)
    return texture
}
let seed=91239
function random(){
    seed=(Math.imul(1664525,seed)+1013904223)>>>0
    return seed/4294967296
}
createTexture(0,gl.TEXTURE_3D,false)
const voxels=new Uint8Array(128**3)
for(let i=0;i<voxels.length;i++) voxels[i]=random()*256
gl.texImage3D(gl.TEXTURE_3D,0,gl.R8,128,128,128,0,gl.RED,gl.UNSIGNED_BYTE,voxels)
createTexture(1)

const hdrAvailable=!!gl.getExtension('EXT_color_buffer_float')
let highRange=false
function target(texture,w,h){
    gl.texImage2D(plane,0,highRange?gl.RGBA16F:gl.RGBA8,w,h,0,gl.RGBA,highRange?gl.HALF_FLOAT:gl.UNSIGNED_BYTE,null)
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,plane,texture,0)
}
function draw(pass,w,h,values={},count=0){
    gl.viewport(0,0,w,h)
    gl.useProgram(pass.handle)
    gl.uniform2f(pass.loc.size,w,h)
    for(const [key,v] of Object.entries(values)){
        if(v instanceof Float32Array)gl.uniform4fv(pass.loc[key+"[0]"],v)
        else if(Array.isArray(v))gl.uniform3fv(pass.loc[key],v)
        else if(key==='scene'||key==='black')gl.uniform1i(pass.loc[key],v)
        else gl.uniform1f(pass.loc[key],v)
    }
    gl.drawArrays(count?gl.POINTS:gl.TRIANGLES,0,count||3)
}
const buffer=gl.createFramebuffer()
const painter=program(bake)
target(createTexture(2),4096,2048)
draw(painter,4096,2048)
gl.generateMipmap(plane)
gl.deleteProgram(painter.handle)
const lens=createTexture(3)
const renderPass=program(worlds), postPass=program(post), atlasPass=program(orbitalWorlds)
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const add=(a,b,s=1)=>a.map((x,i)=>x+b[i]*s)
const scale=(a,s)=>a.map(x=>x*s)
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b))
function camera({yaw,pitch,roll,distance,focus}){
    const {sin,cos}=Math
    const front=[-sin(yaw)*cos(pitch),-sin(pitch),-cos(yaw)*cos(pitch)]
    const base=[cos(yaw),0,-sin(yaw)]
    const right=add(scale(base,cos(roll)),cross(base,front),sin(roll))
    return {right,front,up:cross(right,front),eye:add(focus,front,-distance)}
}
function paint(values,w,h){
    const hdr=galaxy(values.scene)&&hdrAvailable
    if(w!==canvas.width||h!==canvas.height||highRange!==hdr){
        highRange=hdr
        canvas.width=w
        canvas.height=h
        target(lens,w,h)
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,buffer)
    const terrain=values.landMap??values.scene
    if(heights.has(terrain)){
        gl.activeTexture(gl.TEXTURE4)
        gl.bindTexture(plane,heights.get(terrain).texture)
        gl.activeTexture(gl.TEXTURE3)
    }
    draw(stellar(values.scene)?atlasPass:renderPass,w,h,values)
    if(galaxy(values.scene))drawGalaxy(values,w,h)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.generateMipmap(plane)
    draw(postPass,w,h,{air:values.air,black:values.black,scene:values.scene,eye:values.eye})
}
