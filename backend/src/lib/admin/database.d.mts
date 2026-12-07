import type { DatabaseSync } from "node:sqlite";
export function databasePath(): string;
export function database(): DatabaseSync;
export function atomic<T>(work:(db:DatabaseSync)=>T):T;
export function audit(actor:string,action:string):void;
export function consume(bucket:string,maximum:number,windowMs:number):boolean;
