// NCHW tensors and row-major weights match train.py.
function bytes(src){return Uint8Array.from(atob(src),s=>s.charCodeAt(0))}
function conv(x,w,k,n,d,m){
 const h=d/2,y=new Float32Array(m*h*h)
 for(let c=0;c<m;c++)for(let i=0;i<h;i++)for(let j=0;j<h;j++){
  let v=w[k+9*n*m+c]
  for(let f=0;f<n;f++)for(let a=0;a<3;a++){
   let r=i*2+a-1;if(r<0)continue
   for(let b=0;b<3;b++){
    let s=j*2+b-1;if(s>=0)v+=x[(f*d+r)*d+s]*w[k+((c*n+f)*3+a)*3+b]
   }
  }
  y[(c*h+i)*h+j]=Math.max(0,v)
 }
 return y
}
function dense(x,w,k,n,relu){
 let y=new Float32Array(n)
 for(let i=0;i<n;i++){
  let v=w[k+n*x.length+i]
  for(let j=0;j<x.length;j++)v+=x[j]*w[k+i*x.length+j]
  y[i]=relu?Math.max(v,0):v
 }
 return y
}
function classify(pix,model){
 const w=model.w||(model.w=new Float32Array(bytes(model.weights).buffer))
 let x=Float32Array.from(pix,v=>v/255)
 let h=conv(conv(x,w,0,1,28,12),w,120,12,14,24)
 let emb=dense(h,w,2736,64,true)
 let logits=dense(emb,w,2736+1176*64+64,10,false)
 let probs=Array.from(logits,t=>Math.exp(t-Math.max(...logits))),z=probs.reduce((a,b)=>a+b)
 return {emb,logits,scores:probs.map((v,i)=>[i,v/z]).sort((a,b)=>b[1]-a[1])}
}
function cosine(a,b){
 let d=0,x=0,y=0
 for(let i=0;i<a.length;i++){d+=a[i]*b[i];x+=a[i]**2;y+=b[i]**2}
 return d/Math.sqrt(x*y||1)
}
