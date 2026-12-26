// Where the city's data files live. The game keeps them next to its page; a page that loads the city as a module says where with loadCity({base}).
// Files that fetch their own data import this `fetch`, which adds the folder to relative addresses and leaves every other address alone.
let dir='';
export const setBase=b=>{dir=b?String(b).replace(/\/*$/,'/'):''};
export const baseUrl=()=>dir;
export const fetch=(u,...a)=>globalThis.fetch(typeof u==='string'&&dir&&!/^([a-z][a-z0-9+.-]*:|\/|#)/i.test(u)?dir+u:u,...a);
