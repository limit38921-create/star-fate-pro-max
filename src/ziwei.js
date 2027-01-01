// Fail-closed adapter: do not display invented Zi Wei main-star placements.
// Install and validate a licensed, documented Zi Wei Dou Shu engine before enabling.
export function calculateZiwei(input={}) {
  const required=['year','month','day','hour','gender'];
  const missing=required.filter(k=>input[k]===undefined || input[k]===null || input[k]==='');
  if(missing.length) return {ok:false,status:'missing_input',error:'排盤資料不足：'+missing.join('、')};
  if(process.env.ZIWEI_ENGINE_ENABLED!=='true')
    return {ok:false,status:'engine_not_installed',error:'紫微十四主星排盤引擎尚未安裝及驗證。為避免錯排，本版本不會假造命宮或主星位置。',requiredNextSteps:['選定排盤流派與時區/真太陽時規則','接入有測試案例的紫微排盤引擎','用已知命盤案例逐項核對十四主星及十二宮']};
  return {ok:false,status:'adapter_required',error:'引擎開關已開啟，但尚未接上實際 calculateZiweiEngine adapter。'};
}
