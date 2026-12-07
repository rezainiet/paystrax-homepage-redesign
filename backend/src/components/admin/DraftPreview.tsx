"use client";
import { useEffect,useRef,useState } from "react";
export function DraftPreview({size,revision}:{size:string;revision:number}){
 const frame=useRef<HTMLDivElement>(null);
 const [available,setAvailable]=useState(0);
 useEffect(()=>{
   const node=frame.current;
   if(!node)return;
   const observer=new ResizeObserver(entries=>setAvailable(entries[0].contentRect.width));
   observer.observe(node);
   return ()=>observer.disconnect();
 },[]);
 const width=size==="Desktop"?1280:size==="Tablet"?768:390;
 const height=size==="Desktop"?820:size==="Tablet"?900:844;
 const scale=Math.min(1,available/width);
 return <div className="ops-preview" ref={frame}>{available>0&&<div style={{width:width*scale,height:height*scale,margin:"0 auto"}}><iframe key={revision} title={size+" saved homepage draft"} src="/admin/brand/preview" style={{width,height,maxWidth:"none",minHeight:0,display:"block",transform:"scale("+scale+")",transformOrigin:"top left"}}/></div>}</div>;
}
