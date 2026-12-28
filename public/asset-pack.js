// Runtime asset pack: only decoding and GPU upload, no procedural mesh construction.
// Quantized vertices, gzip compression, atlas textures and baked LODs.
export function decodeRecord(raw,entry){
 const {stride,count}=entry;if(![9,12].includes(stride)||!Number.isInteger(count)||count<=0||count%3!==0||raw.byteLength!==count*stride*2)throw Error('Повреждён 3D-ресурс');
 let v=new DataView(raw),a=new Float32Array(count*stride);for(let i=0;i<a.length;i+=stride){for(let j=0;j<stride;j++){let scale=j<3?10000:j<6?30000:j===6?1000:j===7||j===8||j===11?10000:1;a[i+j]=v.getInt16((i+j)*2,true)/scale}}
 return a;
}
export function records(manifest){let a=[];function visit(v){if(v&&typeof v==='object'){if(v.pack)a.push(v);else Object.values(v).forEach(visit)}}visit(manifest);return a}
export async function assembleAssets(manifest,read,decompress){
 let entries=records(manifest),packNames=[...new Set(entries.map(e=>e.pack))],packs=Object.fromEntries(await Promise.all(packNames.map(async k=>[k,await read(k)])));
 let map=new Map(await Promise.all(entries.map(async e=>{let b=packs[e.pack];if(e.offset<0||e.offset+e.length>b.byteLength)throw Error('Неверные границы 3D-ресурса');return [e,decodeRecord(await decompress(b.slice(e.offset,e.offset+e.length)),e)]})));
 function walk(o){if(map.has(o))return map.get(o);if(o&&typeof o==='object')return Object.fromEntries(Object.entries(o).map(([k,v])=>[k,walk(v)]));return o}
 return walk(manifest);
}
export async function loadAssetPack(base=new URL('/assets/',location.href)){
 const get=async f=>{let r=await fetch(new URL(f,base));if(!r.ok)throw Error('Не загружен ресурс '+f);return r};
 const manifest=await (await get('manifest.json')).json();
 const decode=async b=>new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
 let asset=await assembleAssets(manifest,async f=>(await get(f)).arrayBuffer(),decode);
 if(typeof createImageBitmap==='function'){asset.operatorTexture=await createImageBitmap(await(await get(manifest.atlas)).blob());if(manifest.worldAtlas)asset.worldTexture=await createImageBitmap(await(await get(manifest.worldAtlas)).blob());if(manifest.weaponAtlas)asset.weaponTexture=await createImageBitmap(await(await get(manifest.weaponAtlas)).blob())}
 return asset;
}
