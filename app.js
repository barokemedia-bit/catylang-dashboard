const labels={visitors:"방문자",sessions:"세션",views:"상품 조회",carts:"장바구니",purchases:"구매",signups:"회원가입"};
const safe=(v)=>v===null||v===undefined||v===""?"확인 전":typeof v==="number"?v.toLocaleString("ko-KR"):v;
const emptyList=(el,text="첫 갱신 후 표시됩니다.")=>el.innerHTML=`<li class="empty">${text}</li>`;
const numberOf=(v)=>Number(String(v??"").replace(/[^0-9.]/g,""))||0;
const metricValue=(v)=>{const s=safe(v);const m=String(s).match(/^([^()]+)\s*\(([^)]+)\)$/);return m?`<strong>${m[1].trim()}</strong><small>${m[2]}</small>`:`<strong>${s}</strong>`};
const ranked=(id,items)=>{const el=document.getElementById(id);if(!items?.length)return emptyList(el,"수집된 상품 데이터가 없습니다.");const top=Math.max(...items.map(x=>numberOf(x.count)),1);el.innerHTML=items.slice(0,5).map((x,i)=>`<li><span class="rank">0${i+1}</span><span>${x.name}</span><span class="count">${safe(x.count)}</span><i class="rank-bar" style="width:${Math.max(5,numberOf(x.count)/top*72)}%"></i></li>`).join("")};
const render=async()=>{
  const data=await fetch("./data.json",{cache:"no-store"}).then(r=>r.json());
  document.getElementById("updatedAt").textContent=data.updatedAt;
  document.getElementById("period").textContent=data.period;
  document.getElementById("conclusion").textContent=data.conclusion;
  const badge=document.getElementById("statusBadge"); badge.className=`badge ${data.status||"waiting"}`; badge.lastChild.textContent=data.statusLabel;
  document.getElementById("metrics").innerHTML=Object.entries(labels).map(([key,label])=>`<article class="metric"><span>${label}</span><div>${metricValue(data.metrics?.[key])}</div></article>`).join("");
  const stages=[["방문",data.metrics?.visitors],["상품 조회",data.metrics?.views],["장바구니",data.metrics?.carts],["구매",data.metrics?.purchases]];
  document.getElementById("funnel").innerHTML=stages.map(([label,value])=>`<div class="funnel-step"><span>${label}</span><div>${metricValue(value)}</div></div>`).join("");
  ranked("topProducts",data.topProducts); ranked("cartProducts",data.cartProducts); ranked("coViewedProducts",data.coViewedProducts);
  const sourceBars=document.getElementById("sourceBars");
  const sources=(data.journeys||[]).map(x=>({name:(x.source||"확인 불가").replace(/\s+\d+(?:\.\d+)?세션.*/,""),count:numberOf(x.source)})).filter(x=>x.count>0).slice(0,4);
  if(sourceBars){const max=Math.max(...sources.map(x=>x.count),1);sourceBars.innerHTML=sources.length?sources.map(x=>`<div class="bar-row"><label>${x.name}</label><strong>${x.count}</strong><div class="bar-track"><div class="bar-fill" style="width:${x.count/max*100}%"></div></div></div>`).join(""):`<p class="empty">유입 데이터가 아직 없습니다.</p>`}
  const journeys=document.getElementById("journeys");
  journeys.innerHTML=data.journeys?.length?data.journeys.slice(0,5).map(x=>`<tr><td>${x.source||"-"}</td><td>${x.first||"-"}</td><td>${x.next||"-"}</td><td>${x.cart||"-"}</td><td>${x.end||"-"}</td></tr>`).join(""):`<tr><td colspan="5" class="empty">첫 갱신 후 대표 상품 경로가 표시됩니다.</td></tr>`;
  const issues=document.getElementById("issues");
  issues.innerHTML=data.issues?.length?data.issues.map(x=>`<div class="issue"><span class="dot"></span><span>${x.title}</span><small>${x.level||""}</small></div>`).join(""):`<p class="empty">확인된 이슈가 아직 없습니다.</p>`;
  document.getElementById("actions").innerHTML=(data.actions||[]).slice(0,3).map(x=>`<li>${x}</li>`).join("");
};
render().catch(()=>{document.getElementById("conclusion").textContent="리포트 데이터를 불러오지 못했습니다.";});
