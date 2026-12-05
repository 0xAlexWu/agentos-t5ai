import {createWallet,unlockWallet} from './wallet-lib.mjs';
self.onmessage=async({data})=>{
 const {id,operation,password,record,microphoneBytes}=data;
 try{
  if(operation!=='create'&&operation!=='unlock')throw Error('Unknown wallet operation.');
  const result=operation==='create'?await createWallet(password,microphoneBytes):await unlockWallet(record,password);
  self.postMessage({id,result});
 }catch(error){self.postMessage({id,error:error.message});}
};
