import { NextResponse } from 'next/server';
import { lookup, normalize, validEAN } from '@/lib/catalog/catalog.mjs';
export async function GET(request: Request) {
 const {searchParams}=new URL(request.url);const q=(searchParams.get('q')||'').trim();const type=searchParams.get('type');const page=Number(searchParams.get('page')||'1');
 if(!q||(type!=='ean'&&type!=='name')||!Number.isInteger(page)||page<1||q.length>100||(type==='ean'&&!validEAN(q)))return NextResponse.json({error:'Consulta o EAN-13 no válido.'},{status:400});
 try{
  const result=await lookup(type,q,page,AbortSignal.timeout(12000));
  const products=result.products.map(raw=>{const p=normalize(raw);return {id:p.code,ean:p.code,name:p.name,brand:p.brand,category:p.category,description:p.ingredients,imageUrl:p.image,source:'OpenBeautyFacts'};});
  if(type==='ean'&&!products.length)return NextResponse.json({error:result.notFragrance?'No está catalogado como perfume.':'Perfume no encontrado.'},{status:404});
  return NextResponse.json({...result,products});
 }catch(error){return NextResponse.json({error:error instanceof Error?error.message:'Catálogo no disponible.'},{status:503});}
}
