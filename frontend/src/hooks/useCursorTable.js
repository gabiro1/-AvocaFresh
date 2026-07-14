import { useCallback, useEffect, useRef, useState } from 'react';

export function useCursorTable(fetcher, filters, delay=300) {
  const [state,setState]=useState({items:[],loading:true,loadingMore:false,error:'',cursor:null,hasMore:false});
  const request=useRef(0);
  const loadingMoreRef=useRef(false);
  const load=useCallback(async({append=false,cursor=null}={})=>{
    if(append&&loadingMoreRef.current)return;
    if(append)loadingMoreRef.current=true;
    const id=++request.current; setState((s)=>({...s,[append?'loadingMore':'loading']:true,error:''}));
    try { const result=await fetcher({...filters,limit:20,...(cursor?{cursor}:{})}); if(id!==request.current)return; if(!result.success)throw new Error(result.error?.message||'Unable to load records'); setState((s)=>({items:append?[...s.items,...result.data]:result.data,loading:false,loadingMore:false,error:'',cursor:result.pagination?.nextCursor||null,hasMore:Boolean(result.pagination?.hasMore)})); }
    catch(error){if(id===request.current)setState((s)=>({...s,loading:false,loadingMore:false,error:error.message||'Unable to connect to the server'}));}
    finally{if(append)loadingMoreRef.current=false}
  },[fetcher,filters]);
  useEffect(()=>{request.current+=1;loadingMoreRef.current=false;const timer=setTimeout(()=>load(),delay);return()=>{clearTimeout(timer);request.current+=1;loadingMoreRef.current=false}},[load,delay]);
  return {...state,retry:()=>load(),loadMore:()=>load({append:true,cursor:state.cursor})};
}
