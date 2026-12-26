// 预解码内嵌通道。地形和相机读取同一份双线性插值高度。
const heights=new Map()
async function loadMaps(){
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
        const field=new Float32Array(1024*1024)
        for(let i=0;i<field.length;i++)field[i]=data[i*4]/8+data[i*4+1]/2048-12
        const texture=createTexture(4)
        gl.texParameteri(plane,gl.TEXTURE_WRAP_T,gl.REPEAT)
        gl.texImage2D(plane,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,image)
        gl.generateMipmap(plane)
        heights.set(index,{field,texture})
    }))
    gl.activeTexture(gl.TEXTURE3)
}
function elevation(scene,x,z){
    const {field}=heights.get(scene)
    const i=x*1024/96+512,j=z*1024/96+512
    const a=Math.floor(i),b=Math.floor(j)
    const at=(u,v)=>field[(v&1023)*1024+(u&1023)]
    const row=v=>mix(at(a,v),at(a+1,v),i-a)
    const h=mix(row(b),row(b+1),j-b)
    return scene===1?Math.max(h,0):h
}
