const FridgeMatcher=(()=>{
 const aliases={'소고기양지':'소고기','다진소고기':'소고기','소갈비':'소고기','LA갈비':'소고기','소꼬리':'소고기','돼지등갈비':'돼지고기','돼지고기삼겹살':'돼지고기','돼지고기통삼겹살':'돼지고기','계란':'달걀','계란물':'달걀','계란흰자':'달걀','달걀흰자':'달걀','냉장밥':'밥','찬밥':'밥','식은밥':'밥','방울토마토':'토마토','스파게티':'파스타면','스파게티파스타면':'파스타면','파스타':'파스타면','불고기용소고기':'소고기','소고기국거리':'소고기','쇠고기':'소고기','불고기용쇠고기':'소고기','돼지고기앞다리살':'돼지고기','앞다리살':'돼지고기','삼겹살':'돼지고기','닭가슴살':'닭고기','닭다리살':'닭고기','볶음탕용닭고기':'닭고기','닭':'닭고기','다진마늘':'마늘','단단한두부':'두부','양조간장':'간장','파':'대파','청경채':'청경채'};
 const basics=new Set(['물','소금','설탕','식용유','후추']);
 function normalize(value){let name=String(value).normalize('NFKC').trim().replace(/\s+/g,'').replace(/\([^)]*\)/g,'').replace(/\d+(?:\.\d+)?(?:g|kg|ml|l|개|쪽|대|큰술|작은술|장|봉|팩)$/i,'');return aliases[name]||name;}
 function tokens(raw){return [...new Set(String(raw).split(/[,，\n]+/).map(s=>s.trim()).filter(Boolean).map(normalize).filter(Boolean))].slice(0,40);}
 function assess(recipe,items,hasBasics=true){
  const owned=new Set(items.map(normalize));const unique=[...new Map(recipe.ingredients.map(([name])=>[normalize(name),name])).entries()];
  const required=unique.filter(([key])=>!(hasBasics&&basics.has(key)));
  const matched=required.filter(([key])=>owned.has(key)).map(([,name])=>name);
  const missing=required.filter(([key])=>!owned.has(key)).map(([,name])=>name);
  const providedBasics=unique.filter(([key])=>hasBasics&&basics.has(key)).map(([,name])=>name);
  return {recipe,matched,missing,providedBasics,total:required.length,ratio:required.length?matched.length/required.length:0,complete:missing.length===0};
 }
 function rank(catalog,items,{basics=true,cuisine='전체',onlyReady=false,maxTime=999}={}){if(!items.length)return [];return catalog.filter(r=>(cuisine==='전체'||r.cat===cuisine||(cuisine==='이탈리아'&&r.tags.includes('이탈리아')))&&r.time<=maxTime).map(r=>assess(r,items,basics)).filter(r=>r.matched.length>0&&(!onlyReady||r.complete)).sort((a,b)=>Number(b.complete)-Number(a.complete)||a.missing.length-b.missing.length||b.ratio-a.ratio||b.matched.length-a.matched.length||a.recipe.time-b.recipe.time);}
 return {normalize,tokens,assess,rank};
})();
