import fs from 'node:fs/promises';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import mongoose from 'mongoose';
import Enquiry from '../models/Enquiry.js';
const here = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.resolve(here, '../../data');
const dataFile = path.join(dataDir, 'enquiries.json');
async function readFileEntries(){ try { return JSON.parse(await fs.readFile(dataFile,'utf8')); } catch { return []; } }
export async function storeEnquiry(data) {
  if (mongoose.connection.readyState === 1) return Enquiry.create(data);
  await fs.mkdir(dataDir,{recursive:true}); const entries=await readFileEntries();
  const entry={...data,_id:randomUUID(),status:'new',createdAt:new Date().toISOString()}; entries.unshift(entry); await fs.writeFile(dataFile,JSON.stringify(entries,null,2)); return entry;
}
export async function getEnquiries(){
  if(mongoose.connection.readyState===1) return Enquiry.find().sort({createdAt:-1}).lean();
  return (await readFileEntries()).sort((a,b)=>new Date(b.createdAt)-new Date(a.createdAt));
}
export async function updateEnquiry(id, patch){
  if(mongoose.connection.readyState===1) return Enquiry.findByIdAndUpdate(id,{$set:patch},{new:true}).lean();
  const entries=await readFileEntries(); const i=entries.findIndex(x=>x._id===id); if(i<0)return null; entries[i]={...entries[i],...patch}; await fs.mkdir(dataDir,{recursive:true}); await fs.writeFile(dataFile,JSON.stringify(entries,null,2)); return entries[i];
}
export async function removeEnquiry(id){
  if(mongoose.connection.readyState===1){const r=await Enquiry.findByIdAndDelete(id);return !!r;}
  const entries=await readFileEntries();const next=entries.filter(x=>x._id!==id);if(next.length===entries.length)return false;await fs.mkdir(dataDir,{recursive:true});await fs.writeFile(dataFile,JSON.stringify(next,null,2));return true;
}
