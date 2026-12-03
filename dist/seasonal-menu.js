// Korea seasonal produce guidance: schoolhealth.kr monthly seasonal food table,
// Rural Development Administration Nongsaro, and Ulsan Agricultural Technology Center.
const SeasonalMenu=(()=>{
 const seasons={
 winter:{months:[12,1,2],label:'겨울',ingredients:[{name:'무',hint:'국물에 시원한 맛을 더하는 겨울 뿌리채소',months:[11,12,1,2]},{name:'시금치',hint:'국과 나물로 즐기기 좋은 겨울 잎채소',months:[11,12,1,2,3]}]},
 spring:{months:[3,4,5],label:'봄',ingredients:[{name:'시금치',hint:'가볍게 데쳐 나물이나 국으로 즐겨요',months:[11,12,1,2,3,4,5]},{name:'대파',hint:'향긋한 국물과 볶음 요리에 활용해요',months:[3,4,5]}]},
 summer:{months:[6,7,8],label:'여름',ingredients:[{name:'오이',hint:'아삭한 무침으로 즐기는 여름 채소',months:[6,7,8]},{name:'애호박',hint:'찌개와 비빔밥에 부드러운 맛을 더해요',months:[6,7,8]},{name:'감자',hint:'볶음과 찌개에 두루 쓰는 초여름 감자',months:[6,7]}]},
 autumn:{months:[9,10,11],label:'가을',ingredients:[{name:'무',hint:'가을무로 국과 찌개를 만들어 보세요',months:[9,10,11]},{name:'시금치',hint:'늦가을부터 국과 나물로 즐겨요',months:[10,11]},{name:'표고버섯',hint:'볶음과 잡채에 향을 더하는 가을 버섯',months:[9,10,11]}]}
 };
 function koreaDate(date=new Date()){
  const parts=new Intl.DateTimeFormat('en-US',{timeZone:'Asia/Seoul',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(date);
  const get=type=>Number(parts.find(p=>p.type===type).value);
  return {year:get('year'),month:get('month'),day:get('day')};
 }
 function contains(recipe,ingredient){return recipe.ingredients.some(([name])=>!name.includes('김치')&&(ingredient.length===1?name===ingredient:name.includes(ingredient)));}
 function plan(catalog,date=new Date(),offset=0){
  const d=koreaDate(date),season=Object.values(seasons).find(s=>s.months.includes(d.month));
  const ingredients=season.ingredients.filter(i=>i.months.includes(d.month)&&catalog.some(r=>contains(r,i.name)));
  const matches=r=>ingredients.filter(i=>contains(r,i.name)).map(i=>i.name);
  const seasonal=catalog.filter(r=>matches(r).length);
  const mains=seasonal.filter(r=>!r.tags.includes('반찬'));
  const pool=mains.length?mains:catalog;
  const dayNumber=Math.floor(Date.UTC(d.year,d.month-1,d.day)/86400000);
  const at=(items,n)=>items.length?items[((n%items.length)+items.length)%items.length]:null;
  const main=at(pool,dayNumber+offset);
  const allSides=catalog.filter(r=>r.tags.includes('반찬')&&r.id!==main?.id);
  const distinctSides=allSides.filter(r=>!matches(r).some(name=>matches(main).includes(name)));
  const preferred=distinctSides.filter(r=>matches(r).length);
  const sides=preferred.length?preferred:distinctSides.length?distinctSides:allSides;
  return {...d,dateKey:`${d.year}-${String(d.month).padStart(2,'0')}-${String(d.day).padStart(2,'0')}`,label:`${d.month}월 ${d.day}일`,season:season.label,ingredients,seasonal,main,side:at(sides,dayNumber+offset),matches};
 }
 return {plan,koreaDate,contains};
})();
