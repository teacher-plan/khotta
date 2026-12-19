// رسوم مشتركة لصفحات الاختبارات (شبكات ومحاور).
window.KHF=(function(){
const AR='٠١٢٣٤٥٦٧٨٩',ar=s=>String(s).replace(/\d/g,d=>AR[d]);
function grid({x0,x1,y0,y1,u=28,axes=false,shapes=()=>''}){
  const W=(x1-x0)*u,H=(y1-y0)*u,X=x=>(x-x0)*u,Y=y=>(y1-y)*u,P=(x,y)=>`${X(x)},${Y(y)}`;
  let g='';
  for(let x=x0;x<=x1;x++)g+=`<line x1="${X(x)}" y1="0" x2="${X(x)}" y2="${H}" stroke="#9fb3d6" stroke-width="1"/>`;
  for(let y=y0;y<=y1;y++)g+=`<line x1="0" y1="${Y(y)}" x2="${W}" y2="${Y(y)}" stroke="#9fb3d6" stroke-width="1"/>`;
  if(axes){g+=`<line x1="${X(0)}" y1="0" x2="${X(0)}" y2="${H}" stroke="#1D2B4F" stroke-width="2.4"/><line x1="0" y1="${Y(0)}" x2="${W}" y2="${Y(0)}" stroke="#1D2B4F" stroke-width="2.4"/>`;
    for(let x=x0+1;x<x1;x++)if(x)g+=`<text x="${X(x)}" y="${Y(0)+17}" font-size="13" text-anchor="middle" fill="#4A5878">${ar(Math.abs(x))}${x<0?'⁻':''}</text>`;
    for(let y=y0+1;y<y1;y++)if(y)g+=`<text x="${X(0)-8}" y="${Y(y)+5}" font-size="13" text-anchor="end" fill="#4A5878">${ar(Math.abs(y))}${y<0?'⁻':''}</text>`;
    g+=`<text x="${W-6}" y="${Y(0)-6}" font-size="16" font-weight="700" text-anchor="end">س</text><text x="${X(0)+8}" y="16" font-size="16" font-weight="700">ص</text>`;}
  return `<svg class="fig" viewBox="-4 -4 ${W+8} ${H+8}" width="${Math.min(W+8,520)}" role="img" font-family="Harmattan,sans-serif">${g}${shapes(P,X,Y)}</svg>`;
}
const T=(P,x,y,t,s=18)=>{const [a,b]=P(x,y).split(',');return `<text x="${a}" y="${b}" font-size="${s}" font-weight="700" fill="#1D2B4F">${t}</text>`};
return {grid,T,ar};
})();
