/* قارئ GLB صغير لنماذج Bob: يجمع القطع التي تشترك في أول اسمها في شكلٍ واحد ملوّن الرؤوس (استدعاء رسمٍ واحد) */
import * as T from 'three';import{mergeGeometries}from'three/examples/jsm/utils/BufferGeometryUtils.js';
export function parts(u8){
  const dv=new DataView(u8.buffer,u8.byteOffset,u8.byteLength),n=dv.getUint32(12,true),J=JSON.parse(new TextDecoder().decode(u8.subarray(20,20+n))),b0=u8.byteOffset+20+n+8;
  const acc=i=>{const a=J.accessors[i],v=J.bufferViews[a.bufferView],c={SCALAR:1,VEC2:2,VEC3:3,VEC4:4}[a.type],K={5126:Float32Array,5125:Uint32Array,5123:Uint16Array,5121:Uint8Array}[a.componentType],s=b0+(v.byteOffset||0)+(a.byteOffset||0),w=c*K.BYTES_PER_ELEMENT,st=v.byteStride||w,o=new Uint8Array(a.count*w),src=new Uint8Array(u8.buffer);for(let k=0;k<a.count;k++)o.set(src.subarray(s+k*st,s+k*st+w),k*w);return new T.BufferAttribute(new K(o.buffer),c)};
  const by={};const walk=(i,M0)=>{const d=J.nodes[i],m=new T.Matrix4();d.matrix?m.fromArray(d.matrix):m.compose(new T.Vector3(...(d.translation||[0,0,0])),new T.Quaternion(...(d.rotation||[0,0,0,1])),new T.Vector3(...(d.scale||[1,1,1])));m.premultiply(M0);
    if(d.mesh!=null)for(const p of J.meshes[d.mesh].primitives){let g=new T.BufferGeometry();g.setAttribute('position',acc(p.attributes.POSITION));g.setAttribute('normal',acc(p.attributes.NORMAL));if(p.indices!=null)g.setIndex(acc(p.indices));g=g.index?g.toNonIndexed():g;g.applyMatrix4(m);
      const f=J.materials[p.material]?.pbrMetallicRoughness?.baseColorFactor||[1,1,1],N=g.attributes.position.count,c=new Float32Array(N*3);for(let k=0;k<N;k++)c.set(f.slice(0,3),k*3);g.setAttribute('color',new T.BufferAttribute(c,3));const key=(d.name||'x').split('_')[0];(by[key]=by[key]||[]).push(g)}
    (d.children||[]).forEach(c=>walk(c,m))};
  J.scenes[J.scene||0].nodes.forEach(i=>walk(i,new T.Matrix4()));const o={};for(const k in by)o[k]=mergeGeometries(by[k]);return o}
