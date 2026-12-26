// 预解码内嵌通道。地形和相机读取同一份双线性插值高度。
const heights=new Map()
async function loadMaps(){
    const floatLinear=!!gl.getExtension('OES_texture_float_linear')
    await Promise.all(Array.from(document.querySelectorAll('[data-map]'),async node=>{
        const image=new Image()
        image.src='data:image/webp;base64,'+node.textContent.trim()
        await image.decode()
        const index=Number(node.dataset.map)
        if(index===0){
            gl.activeTexture(gl.TEXTURE1)
            gl.texImage2D(plane,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
            gl.generateMipmap(plane)
            return
        }
        const c=document.createElement('canvas')
        c.width=c.height=1024
        const ctx=c.getContext('2d')
        ctx.drawImage(image,0,0)
        const data=ctx.getImageData(0,0,1024,1024).data
        const field=new Float32Array(1024*1024*2)
        for(let i=0;i<1024*1024;i++){
            field[i*2]=data[i*4]/8+data[i*4+1]/2048-12
            field[i*2+1]=1.5*(data[i*4+2]/255)**2
        }
        const texture=createTexture(4,plane,false)
        gl.texParameteri(plane,gl.TEXTURE_WRAP_T,gl.REPEAT)
        // 只在解码阶段处理定点通道，避免插值、缩小层级与高低字节进位冲突。
        gl.texImage2D(plane,0,floatLinear?gl.RG32F:gl.RG16F,1024,1024,0,gl.RG,gl.FLOAT,field)
        heights.set(index,{field,texture})
    }))
    gl.activeTexture(gl.TEXTURE3)
}
function elevation(scene,x,z){
    const {field}=heights.get(scene)
    const sample=(span,channel)=>{
        const i=x*1024/span+512,j=z*1024/span+512
        const a=Math.floor(i),b=Math.floor(j)
        const at=(u,v)=>field[((v&1023)*1024+(u&1023))*2+channel]
        const row=v=>mix(at(a,v),at(a+1,v),i-a)
        return mix(row(b),row(b+1),j-b)
    }
    let h=sample(96,0)
    if(Math.max(Math.abs(x),Math.abs(z))<6)h+=sample(12,1)
    return scene===1||scene===32?Math.max(h,0):h
}
