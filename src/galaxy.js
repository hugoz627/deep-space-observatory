// 每点是三维恒星或一簇扩散光。固定种子保证反复进入和录制时结构一致。
const pointPass=program(starsFragment,starsVertex)
const galaxyData=new Map()
const pointBuffer=gl.createBuffer()
const pointLayout=gl.createVertexArray()
gl.bindVertexArray(pointLayout)
gl.bindBuffer(gl.ARRAY_BUFFER,pointBuffer)
for(let i=0;i<2;i++){
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,i*16)
}
gl.bindVertexArray(null)
function distribution(index){
    const count=154000
    const data=new Float32Array(count*8)
    let value=43219+index
    const rand=()=>((value=(Math.imul(value,1664525)+1013904223)>>>0)/4294967296)
    const {sqrt,cos,sin,log,PI}=Math
    const normal=()=>sqrt(-2*log(1-rand()))*cos(rand()*2*PI)
    const gold=[1.21,.748,.36],hot=[.234,.528,1.24],pink=[1,.18,.36],snow=[.77,.86,1]
    let offset=0
    function star(x,y,z,color,lum=1,spread=1){
        const soft=rand()<.36
        const brightness=soft?.011*lum/(spread**1.55):(.038+1.27*rand()**23)*lum
        data[offset++]=x
        data[offset++]=y
        data[offset++]=z
        data[offset++]=soft?(.048+rand()*.086)*spread:.0017+rand()*.0031
        for(let i=0;i<3;i++)data[offset++]=color[i]*brightness
        data[offset++]=soft?1:0
    }
    function oval(x,z,r,flat,lum=1,c=gold){
        const k=r*(.061+rand()**1.12)
        star(x+normal()*k,normal()*k*flat,z+normal()*k,c,lum)
    }
    const g=index-13
    const arms=[4,2,3,1,1,2,5,2,0,0,2,0][g]
    const wind=[4.2,7.7,3.4,3.,1.5,6.3,4.25,4.4,0,0,6.02,0][g]
    const knots=[]
    function disk(cluster=false){
        const arm=Math.floor(rand()*arms)
        const r=(g===0?.208:g===7?.59:.078)+rand()**.94*(g===1?1.08:g===7?.326:.92)
        const spur=rand()<.27
        const phi=arm*2*PI/arms+wind*log(.27+r)+(g===6?.33*arm+.12*sin(10*r):0)
            +.078*sin(15*r+arm)+.045*sin(27*r+2*arm)+(spur?.29+.13*sin(21*r):0)
        const band=(g===2?.108:g===6?.069:g===10?.042:.065)*(.52+.83*r)
        const angle=phi+normal()*band/r
        const rad=r+normal()*(g===2?.059:.027)
        let x=rad*cos(angle),z=rad*sin(angle)
        if(g===0){x*=.77;z*=1.06}

        if(g===1){x*=1.18;z*=.92}
        if(g===5&&arm===0){
            const bridge=clamp((r-.69)/.32,0,1)
            x=mix(x,.963,bridge)+.04*normal()
            z=mix(z,-.413,bridge)
        }
        if(g===6){x+=.23*r*r;z+=.09*sin(8*x)}
        if(g===0){x+=.232*Math.sign(x)*(1-r)**2}
        const y=normal()*(g===2?.043:.022)+.026*sin(4*x)*sin(4*z)
        if(cluster){knots.push([x,y,z,rand()<.57?pink:hot,.005+.018*rand()]);return}
        star(x,y,z,rand()<.65?hot:snow,(g===2?.76:1)*(.94-.26*r)*(.97+.49*sin(40*r+arm)))
    }
    if(arms)for(let i=0;i<330;i++)disk(true)
    for(let i=0;i<count;i++){
        const q=rand()
        if(q<.06){oval(0,0,.83,.76,.4,snow);continue}
        if(g===8||g===9){
            if(q<(g===8?.902:.837)){
                const r=.044+rand()**1.12*.51
                star(normal()*r*1.26,normal()*r*.92,normal()*r,rand()<.74?gold:snow,.68)
            }else if(g===9&&q<.943){
                const x=normal()*.49,z=normal()*.38
                star(x,.103*x*x*x+normal()*.044,z,rand()<.47?pink:hot,.67)
            }else{
                const t=rand()**1.3
                const r=.006+.036*t
                const sign=g===8||rand()<.59?1:-1
                star(t*.27*sign+normal()*r,(t*1.08*sign)+normal()*r,t*.21+normal()*r,hot,.72*(1-t*.82),.53)
            }
        }else if(g===11){
            if(q<.73){
                const x=normal()*.422
                star(x,normal()*(.081+.034*Math.abs(x)),normal()*.144,rand()<.41?snow:gold,.61)
            }else{
                const t=rand()**1.55
                const angle=rand()*2*PI
                const r=.054+rand()*.13+t*.266
                star(cos(angle)*r+normal()*.049,(rand()<.5?-1:1)*t*.82,sin(angle)*r,pink,(1.-t)*.91,.84)
            }
        }else if(g===3||g===4){
            if(q<.42){
                const x=normal()*.37
                star(x,normal()*.084,(g===3?-.31:.53)*x+normal()*(g===3?.115:.207),rand()<.57?gold:snow,.57)
            }else{
                const u=rand(),a=2*PI*u
                let x=.57*cos(a)+.17,z=.49*sin(a)-.11
                if(g===4){x=1.62*u-.76;z=.34*sin(u*4.2)-.23}
                const r=rand()<.43?.082:.24
                x+=normal()*r;z+=normal()*r
                if(g===3&&x>.59)z+=.17
                const hotSpot=sin(u*(g===3?63:36))>.74
                star(x,.127*normal(),z,hotSpot?pink:hot,(hotSpot?.89:.52)*(g===3?1:.8))
            }
        }else if(g===5&&q<.155)oval(1.026,-.416,.182,.76,.71)
        else if(g===1&&q<.106)rand()<.68?oval(.73,.606,.122,.87,.72):oval(-1.1,-.82,.132,.83,.52)
        else if(g===0&&q<.211)star(normal()*.214,normal()*.035,normal()*.049,gold,.62)
        else if(q<[.273,.31,.105,0,0,.267,.13,.58,0,0,.334][g]){
            oval(0,0,g===7?.368:g===10?.207:.163,g===7?.895:.71,g===7?.68:.86)
        }else if(q<.678){
            const r=sqrt(rand())*(g===1?1.1:.89)+normal()*.132,a=2*PI*rand()
            star(r*cos(a),normal()*.061,r*sin(a),rand()<.49?snow:gold,.71*Math.max(.16,1.18-r*.86))
        }else if(q<.746){
            const [x,y,z,col,r]=knots[Math.floor(rand()*knots.length)]
            star(x+r*normal(),y+r*normal(),z+r*normal(),col,.93,.39)
        }else disk()
    }
    return data
}
let resident=-1
function drawGalaxy(values,w,h){
    const index=values.scene
    if(resident!==index){
        if(!galaxyData.has(index))galaxyData.set(index,distribution(index))
        gl.bindBuffer(gl.ARRAY_BUFFER,pointBuffer)
        gl.bufferData(gl.ARRAY_BUFFER,galaxyData.get(index),gl.DYNAMIC_DRAW)
        resident=index
    }
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE,gl.ONE)
    gl.bindVertexArray(pointLayout)
    draw(pointPass,w,h,values,galaxyData.get(index).length/8)
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)
}
