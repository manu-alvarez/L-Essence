export interface RawProduct { [key: string]: unknown; code?: string; product_name?: string; product_name_es?: string; brands?: string }
export interface ProductLookup { products: RawProduct[]; count: number; excluded?: number; differentType?: boolean; notFragrance?: boolean }
export interface CatalogProduct {name:string;brand:string;category:string;code:string;quantity:string;countries:string;ingredients:string;image:string}
export const PAGE_SIZE: number;
export function validEAN(value: string): boolean;
export function safeText(value: unknown,max?:number):string;
export function imageURL(value: unknown):string;
export function makeURL(mode:'ean'|'name',query:string,page?:number):string;
export function isFragrance(raw:unknown):boolean;
export function lookup(mode:'ean'|'name',query:string,page:number,signal?:AbortSignal,fetcher?:typeof fetch):Promise<ProductLookup>;
export function normalize(raw:RawProduct):CatalogProduct;
export function official(p:{code:string}):string;
