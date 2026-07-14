export function buildQuery(params={}){return new URLSearchParams(Object.entries(params).filter(([,value])=>value!==''&&value!==undefined&&value!==null)).toString()}
