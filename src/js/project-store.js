const DB_NAME="clipsvi-projects",DB_VERSION=1;
function openDb(){return new Promise((resolve,reject)=>{const request=indexedDB.open(DB_NAME,DB_VERSION);request.onupgradeneeded=()=>{const db=request.result;if(!db.objectStoreNames.contains("projects"))db.createObjectStore("projects",{keyPath:"id"});if(!db.objectStoreNames.contains("drafts"))db.createObjectStore("drafts",{keyPath:"id"});};request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error||new Error("Не удалось открыть хранилище проектов"));request.onblocked=()=>reject(new Error("Хранилище занято другой вкладкой"));});}
async function requestStore(store,mode,action){const db=await openDb();return new Promise((resolve,reject)=>{let result;let settled=false;const tx=db.transaction(store,mode);tx.oncomplete=()=>{db.close();if(!settled){settled=true;resolve(result);}};tx.onabort=tx.onerror=()=>{db.close();if(!settled){settled=true;reject(tx.error||new Error("Не удалось сохранить данные"));}};try{const req=action(tx.objectStore(store));req.onsuccess=()=>{result=req.result;};req.onerror=()=>{if(!settled){settled=true;reject(req.error||new Error("Ошибка операции с проектом"));}};}catch(error){tx.abort();if(!settled){settled=true;reject(error);}}});}
export const saveDraft=draft=>requestStore("drafts","readwrite",s=>s.put({...draft,id:"current"}));
export const loadDraft=()=>requestStore("drafts","readonly",s=>s.get("current"));
export const saveProject=project=>requestStore("projects","readwrite",s=>s.put(project));
export const listProjects=()=>requestStore("projects","readonly",s=>s.getAll());
export const deleteProject=id=>requestStore("projects","readwrite",s=>s.delete(id));

export const deleteDraft=()=>requestStore("drafts","readwrite",s=>s.delete("current"));
export async function saveEditableProject(project){
 const db=await openDb();return new Promise((resolve,reject)=>{const tx=db.transaction("projects","readwrite"),store=tx.objectStore("projects"),request=store.get(project.id);request.onsuccess=()=>store.put({...request.result,...project,video:request.result?.video||null});tx.oncomplete=()=>{db.close();resolve();};tx.onabort=tx.onerror=()=>{db.close();reject(tx.error||new Error("Не удалось сохранить проект"));};});
}
