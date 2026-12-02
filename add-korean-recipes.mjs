import fs from 'node:fs';
import vm from 'node:vm';
const context=vm.createContext({});vm.runInContext(fs.readFileSync('dist/korean-recipes.js','utf8')+';globalThis.recipes=koreanRecipes',context);
fs.mkdirSync('dist/korean',{recursive:true});
for(const [i,r]of context.recipes.entries()){
 const colors=[['#e8eee3','#365a3d'],['#f5e9d7','#84643b'],['#f0e3dc','#92553e']][i%3];
 const title=r.title;
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="640" viewBox="0 0 960 640"><rect width="960" height="640" fill="${colors[0]}"/><circle cx="480" cy="260" r="160" fill="#ffffff" opacity=".45"/><g fill="none" stroke="${colors[1]}" stroke-width="10" stroke-linecap="round"><path d="M350 245h260c0 70-45 115-130 115s-130-45-130-115Z"/><path d="M415 205c-25-20 25-35 0-60m65 60c-25-20 25-35 0-60m65 60c-25-20 25-35 0-60M430 375h100"/></g><text x="480" y="466" text-anchor="middle" fill="${colors[1]}" font-family="sans-serif" font-size="44" font-weight="700">${title}</text><text x="480" y="515" text-anchor="middle" fill="${colors[1]}" font-family="sans-serif" font-size="22">YumStep · ${r.servings}인분 · ${r.time}분</text><text x="480" y="580" text-anchor="middle" fill="${colors[1]}" font-family="sans-serif" font-size="17" opacity=".75">기본 한식 레시피 · 메뉴 일러스트</text></svg>`;
 fs.writeFileSync(`dist/${r.photo}`,svg);
}
let html=fs.readFileSync('dist/index.html','utf8');
if(!html.includes('src="korean-recipes.js"'))html=html.replace('<script>','<script src="korean-recipes.js"></script><script>');
html=html.replace('const seed=[','const exampleSeed=[');
html=html.replace("let state=JSON.parse", "const seed=[...koreanRecipes,...exampleSeed];\nlet state=JSON.parse");
html=html.replace("['전체','채식','15분 컷','고단백','양식','아시아']", "['전체','한식','국·찌개','반찬','밥·면','고기요리','분식','채식','15분 컷','양식','아시아']");
html=html.replace('바질 토마토 파스타를<br>만들어 보세요','오늘은 김치찌개를<br>만들어 보세요').replace("openRecipe('pasta')\">추천 레시피 보기 ↗", "openRecipe('kr-kimchi-jjigae')\">추천 레시피 보기");
html=html.replace('<img src="pasta.jpg" alt="바질과 토마토 파스타">','<img src="korean/kimchi-jjigae.svg" alt="돼지고기 김치찌개 메뉴 일러스트">').replace('그린셰프 민지의 레시피 · 조리 시간 20분','기본 한식 레시피 · 2인분 · 35분');
html=html.replace("current='pasta'", "current='kr-kimchi-jjigae'");
html=html.replace('체험 버전 · 예시 레시피 포함 ·', '한식 기본 레시피 20종 ·');
html=html.replace('<div class="grid" id="results"></div>', '<p class="subtle">한식 기본 레시피 20종은 등록 순서로 표시됩니다. 섭취 순위가 아닙니다. 가정용으로 구성한 조리법이며 분량은 인분에 맞춰 조절할 수 있어요. <a href="recipe-sources.html" target="_blank" rel="noopener" style="text-decoration:underline">선정 기준과 전체 메뉴</a></p><div class="grid" id="results"></div>');
fs.writeFileSync('dist/index.html',html);
const menu=context.recipes.map((r,i)=>`<li><strong>${r.title}</strong> · ${r.servings}인분 · ${r.time}분 · ${r.tags[1]}</li>`).join('');
fs.writeFileSync('dist/recipe-sources.html',`<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>YumStep 한식 레시피 선정 기준</title><style>body{font:16px/1.9 sans-serif;color:#263e32;max-width:800px;margin:40px auto;padding:20px;background:#fafbf8}a{color:#356447}li{margin:10px 0}</style><a href="./">앱으로 돌아가기</a><h1>한식 기본 레시피 20종</h1><p>한국보건산업진흥원 국민영양통계 2023의 다빈도음식 자료를 참고해, 일상적인 국·찌개·반찬과 익숙한 한 그릇 요리를 함께 선정했습니다. 흰밥·음료·완제품 등은 이번 조리 레시피 묶음에서 제외했습니다. 목록의 순서는 편집·등록 순서이며 통계상 상위 20위나 섭취 순위가 아닙니다.</p><p><a href="https://www.khidi.or.kr/kps/dhraStat/result15?gubun=age1&amp;menuId=MENU01669&amp;year=2023" target="_blank" rel="noopener">선정 참고: KHIDI 국민영양통계 2023 · 다빈도음식</a></p><p>재료 분량과 조리법은 가정 조리를 위해 YumStep에서 직접 구성했습니다. 공식 표준 레시피나 위 통계의 레시피를 옮긴 것이 아닙니다. 1큰술=15ml, 1작은술=5ml이며 재료와 제품에 따라 간과 익는 시간을 조절하세요. 카드 이미지는 요리 사진이 아닌 메뉴 일러스트입니다.</p><ol>${menu}</ol><p>등록일: 2026년 12월 2일</p></html>`);
fs.writeFileSync('dist/korean-recipes.json',JSON.stringify(context.recipes,null,2));
console.log('Added '+context.recipes.length+' Korean recipes and menu illustrations.');
