import {createClient} from 'redis';
let client=null; let redisReady=false; const local=new Map();
export async function connectCache(){
 if(!process.env.REDIS_URL) return;
 try{client=createClient({url:process.env.REDIS_URL});client.on('error',e=>console.warn('Redis:',e.message));await client.connect();redisReady=true;console.log('Redis cache connected');}
 catch(e){console.warn('Redis unavailable; using process-memory cache:',e.message);client=null;}
}
export async function cacheGet(key){
 if(redisReady){const value=await client.get(key);return value?JSON.parse(value):null;}
 const entry=local.get(key);if(!entry||entry.expires<Date.now()){local.delete(key);return null;}return entry.value;
}
export async function cacheSet(key,value,ttl=30){if(redisReady) await client.set(key,JSON.stringify(value),{EX:ttl});else local.set(key,{value,expires:Date.now()+ttl*1000});}
export async function cacheDeletePattern(prefix){if(redisReady){for await(const key of client.scanIterator({MATCH:`${prefix}*`,COUNT:100})) await client.del(key);}else for(const key of local.keys())if(key.startsWith(prefix))local.delete(key);}
export const cacheMode=()=>redisReady?'redis':'memory-fallback';
