const labels={visitors:"방문자",sessions:"세션",views:"상품 조회",carts:"장바구니",purchases:"구매",signups:"회원가입"};
const safe=(v)=>v===null||v===undefined||v===""?"확인 전":typeof v==="number"?v.toLocaleString("ko-KR"):v;
const emptyList=(el,text="첫 갱신 후 표시됩니다.")=>el.innerHTML=`<li class="empty">${text}</li>`;
const numberOf=(v)=>Number(String(v??"").replace(/[^0-9.]/g,""))||0;
const metricValue=(v)=>{const s=safe(v);const m=String(s).match(/^([^()]+)\s*\(([^)]+)\)$/);return m?`<strong>${m[1].trim()}</strong><small>${m[2]}</small>`:`<strong>${s}</strong>`};
const ranked=(id,items)=>{const el=document.getElementById(id);if(!items?.length)return emptyList(el,"수집된 상품 데이터가 없습니다.");const top=Math.max(...items.map(x=>numberOf(x.count)),1);el.innerHTML=items.slice(0,5).map((x,i)=>`<li><span class="rank">0${i+1}</span><span>${x.name}</span><span class="count">${safe(x.count)}</span><i class="rank-bar" style="width:${Math.max(5,numberOf(x.count)/top*72)}%"></i></li>`).join("")};
const render=async()=>{
  const data=await fetch(`./data.json?ts=${Date.now()}`,{cache:"no-store"}).then(r=>r.json());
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
const won=(v)=>`${Math.round(v||0).toLocaleString("ko-KR")}원`;
const compactWon=(v)=>v>=10000?`${(v/10000).toFixed(v>=1000000?0:1)}만 원`:won(v);
// Drive에 실제 파일이 내려온 소재만 등록합니다. 새 이미지가 동기화되면 이 목록이 자동으로 확장됩니다.
const creativeImages={
  onemile_old:"./img-onemile_old.jpg",
  siena:"./img-siena.jpg",
  heva:"./img-heva.jpg",
  welcome:"./img-welcome.jpg",
  shorts:"./img-shorts.jpg",
  belina:"./img-belina.jpg"
};
const productFallbackImages={
  // 최신 JSON의 img가 비어 있어 기존 광고 리포트의 HEVA 소재를 사용합니다.
  "HEVA":"./img-heva.jpg",
  "벨리나":"./img-belina.jpg",
  // 광고 소재 파일이 없어 동일 상품 상세페이지의 대표 이미지를 사용합니다.
  "아베나":"./img-avena.jpg",
  "리버시블 아우터":"./img-outer_video.jpg",
  "카스타냐 밍크":"./img-castana-mink.jpg"
};
const campaignFallbackImages={
  // 광고 소재 파일이 없어 동일 상품 상세페이지의 대표 이미지를 사용합니다.
  "DM · 브리나 화이트 고트 캐시미어 퍼":"./img-brina-product.jpg",
  "상품페이지 · 후양 리버시블":"./img-huyang-product.jpg",
  // Drive 광고 소재가 없어 동일 상품(카스타냐 브라운 밍크 롱코트) 상세페이지 대표 이미지를 사용합니다.
  "카스타냐 밍크 롱코트 상품링크":"./img-castana-mink.jpg",
  // Drive 광고 소재가 없어 동일 상품(크레마 세이블 퍼 캐시미어 케이프) 상세페이지 대표 이미지를 사용합니다.
  "러시안 세이블 케이프 DM":"./img-sable-cape.jpg",
  // 광고 소재가 없어 동일 상품(폴베레 세이블 퍼 머플러) 상세페이지 대표 이미지를 사용합니다.
  "게시물 홍보 · 세이블 머플러":"./img-sable-muffler.jpg",
  "세이블 머플러 상품링크":"./img-sable-muffler.jpg",
  // Drive 광고 소재가 없어 동일 상품(아르젠토 세이블 퍼 봄버 자켓) 상세페이지 대표 이미지를 사용합니다.
  "세이블 봄버 DM":"./img-sable-bomber.jpg"
};
const campaignVisual=(campaign,creatives)=>{
  const related=(creatives||[]).filter(x=>x.product===campaign.product);
  const available=related.filter(x=>creativeImages[x.img]);
  const resolved=available.length
    ? available.map(x=>({src:creativeImages[x.img],name:x.name}))
    : campaignFallbackImages[campaign.name]
      ? [{src:campaignFallbackImages[campaign.name],name:`${campaign.product} 상품 이미지`}]
      : productFallbackImages[campaign.product]
      ? [{src:productFallbackImages[campaign.product],name:`${campaign.product} 상품 이미지`}]
      : [];
  const images=resolved.map(x=>`<img src="${x.src}" alt="${x.name}" loading="lazy">`).join("");
  return resolved.length
    ?`<figure class="campaign-thumb${resolved.length>1?" has-multiple":""}"><div class="creative-stack">${images}</div><figcaption>${resolved.length} CREATIVE${resolved.length===1?"":"S"}</figcaption></figure>`
    :`<figure class="campaign-thumb campaign-placeholder" aria-label="${campaign.product} 기본 커버"><span>${campaign.product}</span><small>IMAGE PENDING</small></figure>`;
};
const renderAds=async()=>{
  const [ads,shop]=await Promise.all([fetch(`./ads-data.json?ts=${Date.now()}`,{cache:"no-store"}).then(r=>r.json()),fetch(`./data.json?ts=${Date.now()}`,{cache:"no-store"}).then(r=>r.json())]);
  const today=ads.daily.at(-1); const october=ads.daily.filter(x=>x.day.startsWith("2026-10"));
  const monthSpend=october.reduce((a,x)=>a+x.spend,0); const revenue=october.reduce((a,x)=>a+x.revenue,0);
  const active=ads.campaigns.filter(x=>x.status==="진행중"); const remaining=active.reduce((a,x)=>a+(x.planned||0),0); const projected=monthSpend+remaining; const budget=1500000;
  document.getElementById("conclusion").textContent=`오늘 광고 ${won(today.spend)}으로 랜딩 ${today.lpv}회·DM ${today.dm}건을 만들었고, 쇼핑몰 이번 주 누적 방문자는 ${safe(shop.metrics.visitors)}입니다.`;
  document.getElementById("overviewMetrics").innerHTML=[
    ["이번 주 방문자",safe(shop.metrics.visitors),"GA4"],["오늘 광고비",compactWon(today.spend),"Meta Ads"],["오늘 DM 문의",`${today.dm}건`,"광고 응답"],["확인된 광고 매출",compactWon(revenue),`${ads.sales.length}건`]
  ].map(x=>`<article class="overview-item"><span>${x[0]}</span><strong>${x[1]}</strong><small>${x[2]}</small></article>`).join("");
  const shopHomeSummary=document.getElementById("shopHomeSummary"),adHomeSummary=document.getElementById("adHomeSummary");
  const shopHomeStats=document.getElementById("shopHomeStats"),adHomeStats=document.getElementById("adHomeStats");
  if(shopHomeSummary)shopHomeSummary.textContent=`이번 주 ${safe(shop.metrics.visitors)}명이 ${safe(shop.metrics.sessions)}회 방문했습니다. 상품 조회·장바구니·구매는 월요일 00:00부터 누적되며 매주 월요일 리셋됩니다.`;
  if(adHomeSummary)adHomeSummary.textContent=`오늘 ${compactWon(today.spend)}을 사용해 사이트 방문 ${today.lpv}회와 DM 문의 ${today.dm}건이 발생했습니다.`;
  if(shopHomeStats)shopHomeStats.innerHTML=[["방문자",safe(shop.metrics.visitors)],["상품 조회",safe(shop.metrics.views)],["장바구니",safe(shop.metrics.carts)],["구매",safe(shop.metrics.purchases)]].map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join("");
  if(adHomeStats)adHomeStats.innerHTML=[["광고비",compactWon(today.spend)],["사이트 방문",`${today.lpv}회`],["장바구니",`${today.add_to_cart}건`],["DM",`${today.dm}건`]].map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join("");
  document.getElementById("adConclusion").textContent=`오늘 노출 ${today.impressions.toLocaleString("ko-KR")}회, 클릭 ${today.clicks}회, 사이트 방문 ${today.lpv}회가 발생했습니다. 광고로 확인된 누적 판매는 ${ads.sales.length}건입니다.`;
  const adMetricItems=[["오늘 광고비",compactWon(today.spend),"META"],["노출",today.impressions.toLocaleString("ko-KR"),"오늘"],["클릭",today.clicks.toLocaleString("ko-KR"),"오늘"],["사이트 방문",today.lpv.toLocaleString("ko-KR"),"오늘"],["DM 문의",`${today.dm}건`,"오늘"],["회원가입",`${today.signup}명`,"오늘"]];
  document.getElementById("adMetrics").innerHTML=adMetricItems.map(x=>`<article class="ad-metric"><span>${x[0]}</span><div><strong>${x[1]}</strong><small>${x[2]}</small></div></article>`).join("");
  const trend=ads.daily.slice(-14),maxSpend=Math.max(...trend.map(x=>x.spend),1);
  document.getElementById("adTrend").innerHTML=trend.map((x,i)=>`<div class="trend-day ${i===trend.length-1?"today":""}"><div class="trend-bar" title="${x.day} ${won(x.spend)}" style="height:${Math.max(2,x.spend/maxSpend*100)}%"></div><small>${x.day.slice(5).replace("-","/")}</small></div>`).join("");
  document.getElementById("adBudget").innerHTML=`<p class="budget-number">${compactWon(monthSpend)}</p><div class="budget-track"><div class="budget-used" style="width:${Math.min(100,monthSpend/budget*100)}%"></div></div><div class="budget-meta"><span>월 예산 ${compactWon(budget)}</span><span>남은 예정 ${compactWon(remaining)}</span></div><p class="budget-alert">현재 일정대로면 월말 예상 ${compactWon(projected)} · 예산 대비 ${projected>budget?"+":"−"}${compactWon(Math.abs(projected-budget))}</p>`;
  document.getElementById("campaignList").innerHTML=active.map(x=>`<article class="campaign-row">${campaignVisual(x,ads.creatives)}<div class="campaign-name"><strong>${x.name}</strong><small>${x.product} · ${x.audience} · ${x.daily_budget.toLocaleString("ko-KR")}원/일</small></div><div class="campaign-stat"><span>광고비</span><strong>${compactWon(x.spend)}</strong></div><div class="campaign-stat"><span>클릭</span><strong>${x.clicks}</strong></div><div class="campaign-stat"><span>사이트 방문</span><strong>${x.lpv}</strong></div><div class="campaign-stat"><span>${x.kind==="DM"?"DM":"성과"}</span><strong>${x.kind==="DM"?x.dm:(x.signup||x.purchase||0)}</strong></div><span class="campaign-status">D-${x.days_left}</span></article>`).join("");
  document.getElementById("adSales").innerHTML=ads.sales.length?ads.sales.slice().reverse().map(x=>`<div class="sales-item"><strong>${x.product}</strong><span>${x.route}</span><small>${x.date} · ${x.source}</small></div>`).join(""):`<p class="empty">확인된 광고 판매가 없습니다.</p>`;
  document.getElementById("adNotes").innerHTML=ads.notes.slice(-4).map(x=>`<div class="note-item"><span class="note-level">${x.level==="bad"?"확인 필요":x.level==="warn"?"주의":"참고"}</span><span>${x.text}</span></div>`).join("");
};
render().then(renderAds).catch(()=>{document.getElementById("conclusion").textContent="리포트 데이터를 불러오지 못했습니다.";});
