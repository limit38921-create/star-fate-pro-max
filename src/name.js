// Five-grid calculation layer. Stroke counts must come from a verified Kangxi dictionary dataset.
export function calculateFiveGrid({surname='',givenName='',strokes={}}={}) {
  const surnameChars=[...surname], givenChars=[...givenName];
  if(!surnameChars.length || !givenChars.length) return {ok:false,error:'請輸入姓氏及名字。'};
  const all=[...surnameChars,...givenChars];
  const missing=all.filter(ch=>!Number.isInteger(strokes[ch]) || strokes[ch]<1);
  if(missing.length) return {ok:false,error:'缺少經核對的康熙筆畫資料，請先補齊：'+[...new Set(missing)].join('、'),missing};
  const s=surnameChars.map(ch=>strokes[ch]), g=givenChars.map(ch=>strokes[ch]);
  const sum=a=>a.reduce((x,y)=>x+y,0);
  const tian=s.length===1?s[0]+1:sum(s);
  const ren=s.length===1?s[0]+g[0]:s[s.length-1]+g[0];
  const di=g.length===1?g[0]+1:sum(g);
  const total=sum([...s,...g]);
  const wai=total-ren+((s.length===1 && g.length===1)?1:0);
  return {ok:true,method:'常見五格公式；單姓/單名補數規則可能因流派不同',strokes,
    fiveGrid:{天格:tian,人格:ren,地格:di,外格:wai,總格:total},
    note:'吉凶數理需依指定姓名學派別的完整數理表判讀。本系統不自行杜撰康熙筆畫。'};
}
