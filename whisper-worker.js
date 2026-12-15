import {pipeline,env} from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.3.3';
env.allowLocalModels=false;
let p,nm;
self.onmessage=async e=>{const m=e.data;try{
  if(m.t==='load'){
    if(!p||nm!==m.model){nm=m.model;p=await pipeline('automatic-speech-recognition',m.model,{device:'wasm',progress_callback:x=>self.postMessage({t:'prog',x})})}
    self.postMessage({t:'ready'});
  }
  if(m.t==='run'){const r=await p(m.audio,{chunk_length_s:30,stride_length_s:5});self.postMessage({t:'text',text:r.text})}
}catch(err){self.postMessage({t:'err',msg:String(err&&err.message||err)})}};
