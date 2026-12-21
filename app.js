/* CATYLANG Operations Dashboard — data.json(쇼핑몰) + ads-data.json(광고)을 읽어 페이지별로 그립니다. */
const MONTHLY_BUDGET = 1500000; // 월 광고 예산(원)

// ================= 이미지 매핑 (정기 갱신 시 이 블록만 수정) =================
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
  // 12/10 일시중지로 Meta 소재 파일을 정리해, DM 광고와 같은 상품 상세페이지 대표 이미지를 사용합니다.
  "게시물 홍보 · 브리나 화이트 고트 캐시미어 퍼":"./img-brina-product.jpg",
  "상품페이지 · 후양 리버시블":"./img-huyang-product.jpg",
  // Drive 광고 소재가 없어 동일 상품(카스타냐 브라운 밍크 롱코트) 상세페이지 대표 이미지를 사용합니다.
  "카스타냐 밍크 롱코트 상품링크":"./img-castana-mink.jpg",
  // Drive 광고 소재가 없어 동일 상품(크레마 세이블 퍼 캐시미어 케이프) 상세페이지 대표 이미지를 사용합니다.
  "러시안 세이블 케이프 DM":"./img-sable-cape.jpg",
  // 광고 소재가 없어 동일 상품(폴베레 세이블 퍼 머플러) 상세페이지 대표 이미지를 사용합니다.
  "게시물 홍보 · 세이블 머플러":"./img-sable-muffler.jpg",
  "세이블 머플러 상품링크":"./img-sable-muffler.jpg",
  // Drive 광고 소재가 없어 동일 상품(아르젠토 세이블 퍼 봄버 자켓) 상세페이지 대표 이미지를 사용합니다.
  "세이블 봄버 DM":"./img-sable-bomber.jpg",
  // Meta 실제 게재 소재(The Last Piece 캐러셀 첫 장, 12/8 받음).
  "상품페이지 · The Last Piece 시즌 마지막 컬렉션":"./creatives/cr-1208-lastpiece-1.jpg",
  // Meta 실제 게재 소재(12/16 시작 DM 4개: 트랜스포머 캐러셀 첫 장 + 릴스 3개의 표지 화면, 12/17 받음).
  "DM · HEVA 트랜스포머 세이블 (캐러셀)":"./creatives/cr-1217-transformer-1.jpg",
  "DM · 후양 리버시블 자켓 (릴스)":"./creatives/cr-1217-huyang-reels.jpg",
  "DM · 앙브라 브레아 패딩 베스트 (릴스)":"./creatives/cr-1217-anbra-reels.jpg",
  "DM · 도피아 리버시블 후드 베스트 (릴스)":"./creatives/cr-1217-dopia-reels.jpg",
  // Meta 실제 게재 소재(12/15 시작 HEVA 스톤마틴 단일 이미지 DM, 12/15 받음. 캐러셀은 12/21 일시중지로 정리).
  "DM · HEVA 스톤마틴 세이블 (단일 이미지)":"./creatives/cr-1215-stonemarten-single.jpg",
  // Meta 실제 게재 소재(12/21 시작·재개 릴스 DM 3개의 표지 화면, 12/21 받음).
  "DM · 스킨 늘리지 마 (릴스)":"./creatives/cr-1221-skin-reels.jpg",
  "DM · 빅후드 세이블 베스트 (릴스)":"./creatives/cr-1221-bighood-reels.jpg",
  "DM · 트랜스포머 세이블":"./creatives/cr-1221-transformer-reels.jpg",
};
// ============================================================================

const $ = (id) => document.getElementById(id);
const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safe = (v) => v === null || v === undefined || v === "" ? "확인 전" : typeof v === "number" ? v.toLocaleString("ko-KR") : v;
const num = (v) => { const m = String(v ?? "").replace(/,/g, "").match(/-?\d+(?:\.\d+)?/); return m ? Number(m[0]) : null; };
const known = (v) => num(v) !== null && !/확인 불가|확인 전|수집 안 됨/.test(String(v));
const fmt = (n) => Math.round(n).toLocaleString("ko-KR");
const won = (v) => `${fmt(v || 0)}원`;
const man = (v) => v >= 10000 ? `${(v / 10000).toFixed(v >= 1000000 ? 0 : 1).replace(/\.0$/, "")}만 원` : won(v);
const pct = (a, b, d = 1) => (b ? (a / b * 100).toFixed(d) : "0") + "%";
// "1,004명" → 1,004<small>명</small>
const bigValue = (v) => { const s = String(safe(v)); const m = s.match(/^([\d,.\-]+)\s*(.*)$/); return m ? `${esc(m[1])}${m[2] ? `<small>${esc(m[2])}</small>` : ""}` : esc(s); };
const kpi = (label, value, sub = "", tag = "", dark = false) =>
  `<article class="kpi${dark ? " dark" : ""}"><span class="kpi-label">${esc(label)}${tag ? `<em>${esc(tag)}</em>` : ""}</span><div class="kpi-value">${value}</div>${sub ? `<span class="kpi-sub">${sub}</span>` : ""}</article>`;
const getJSON = (f) => fetch(`./${f}?ts=${Date.now()}`, { cache: "no-store" }).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
const krDate = (d) => { const t = new Date(`${d}T00:00:00+09:00`); return `${t.getMonth() + 1}월 ${t.getDate()}일 (${"일월화수목금토"[t.getDay()]})`; };
const page = document.body.dataset.page;

// 대표님·팀 공유용 용어 풀이 (issue 제목에 키워드가 있으면 설명을 붙입니다)
const GLOSSARY = [
  ["빠른 뒤로 가기", "페이지에 들어오자마자 곧바로 뒤로 나간 방문입니다. 첫 화면이 기대와 다르거나 로딩이 느릴 때 늘어납니다."],
  ["데드클릭", "눌러도 아무 반응이 없는 곳을 클릭한 경우입니다. 버튼처럼 보이지만 링크가 없는 이미지·문구가 원인인 경우가 많습니다."],
  ["JavaScript 오류", "페이지 안의 스크립트가 실패한 횟수입니다. 대부분 눈에 띄지 않지만 결제·장바구니 버튼에 영향을 줄 수 있습니다."],
  ["장바구니", "상품을 장바구니에 담은 횟수입니다. 구매 직전 단계라 관심도가 가장 높은 고객 신호입니다."],
  ["세션", "한 번 들어와서 나갈 때까지의 방문 1회입니다. 같은 사람이 두 번 오면 세션 2회입니다."],
  ["사이트 방문", "광고를 누르고 쇼핑몰 페이지가 실제로 열린 횟수입니다(랜딩 페이지 조회)."],
  ["클릭률", "광고를 본 사람 중 누른 비율입니다. 1%를 넘으면 소재 반응이 좋은 편입니다."],
  ["DM", "광고를 보고 인스타그램 메시지로 문의한 건수입니다."],
];
const explain = (t) => (GLOSSARY.find(([k]) => String(t).includes(k)) || [])[1] || "";

function setHeader(shop, lede) {
  $("updatedAt").textContent = shop.updatedAt || "—";
  $("period").textContent = shop.period || "—";
  if (lede) $("conclusion").textContent = lede;
  const b = $("statusBadge");
  b.className = `badge ${shop.status || "waiting"}`;
  b.querySelector("span").textContent = shop.statusLabel || "확인 중";
}

function ranked(id, items) {
  const el = $(id); if (!el) return;
  if (!items?.length) { el.innerHTML = `<li class="empty">연결 집계가 확인되면 표시됩니다.</li>`; return; }
  const top = Math.max(...items.map((x) => num(x.count) || 0), 1);
  el.innerHTML = items.slice(0, 6).map((x, i) =>
    `<li><span class="no">${String(i + 1).padStart(2, "0")}</span><span class="nm" title="${esc(x.name)}">${esc(x.name)}</span><span class="ct">${esc(safe(x.count))}</span><span class="bar"><i style="width:${Math.max(4, (num(x.count) || 0) / top * 100)}%"></i></span></li>`).join("");
}

function renderActions(shop) {
  const el = $("actions"); if (!el) return;
  el.innerHTML = (shop.actions || []).length ? shop.actions.slice(0, 4).map((x) => `<li>${esc(x)}</li>`).join("") : `<li class="empty">오늘 할 일이 아직 없습니다.</li>`;
}

function renderNotes(ads, limit) {
  const el = $("adNotes"); if (!el) return;
  const notes = (ads.notes || []).slice(-limit);
  el.innerHTML = notes.length ? notes.map((x) => {
    if (x.kind === "comment") return `<div class="note summary"><span class="tag">요약</span><span>${esc(x.text)}</span></div>`;
    const lv = x.level === "bad" ? ["bad", "확인 필요"] : x.level === "warn" ? ["warn", "주의"] : ["", "참고"];
    return `<div class="note"><span class="tag ${lv[0]}">${lv[1]}</span><span>${esc(x.text)}</span></div>`;
  }).join("") : `<p class="empty">확인할 메모가 없습니다.</p>`;
}

function adContext(ads) {
  const daily = ads.daily || [];
  const today = daily.at(-1) || {};
  const month = (today.day || "").slice(0, 7);
  const monthRows = daily.filter((x) => x.day.startsWith(month));
  const sum = (k) => monthRows.reduce((a, x) => a + (x[k] || 0), 0);
  const active = (ads.campaigns || []).filter((x) => x.status === "진행중");
  const remaining = active.reduce((a, x) => a + (x.planned || 0), 0);
  return { today, month, monthNo: Number(month.slice(5)) || "", monthSpend: sum("spend"), monthDm: sum("dm"), monthLpv: sum("lpv"), active, remaining };
}

/* ---------------- 요약 ---------------- */
function renderIndex(shop, ads) {
  const c = adContext(ads), t = c.today, m = shop.metrics || {};
  if (t.day) $("todayLabel").textContent = `TODAY · ${krDate(t.day)}`;
  setHeader(shop, `오늘 광고 ${won(t.spend)}으로 사이트 방문 ${t.lpv ?? 0}회 · DM ${t.dm ?? 0}건을 만들었고, 이번 주 쇼핑몰 누적 방문자는 ${safe(m.visitors)}, 장바구니는 ${safe(m.carts)}입니다.`);
  
  $("overviewMetrics").innerHTML = [
    kpi("이번 주 방문자", bigValue(m.visitors), known(m.sessions) ? `세션 <b>${esc(m.sessions)}</b>` : "", "GA4", true),
    kpi("오늘 광고비", `${man(t.spend || 0).replace(/(만 원|원)$/, "<small>$1</small>")}`, `${krDate(t.day || "")} · ${c.monthNo}월 누적 <b>${man(c.monthSpend)}</b>`, "META"),
    kpi("오늘 DM 문의", `${t.dm ?? 0}<small>건</small>`, `${c.monthNo}월 누적 <b>${c.monthDm}건</b>`, "광고 응답"),
    kpi("이번 주 장바구니", bigValue(m.carts), `구매 <b>${esc(safe(m.purchases))}</b>${known(m.views) && known(m.carts) ? ` · 조회 대비 <b>${pct(num(m.carts), num(m.views))}</b>` : ""}`, "GA4"),
  ].join("");
  $("adHomeSummary").textContent = `오늘 ${man(t.spend || 0)}을 써서 노출 ${fmt(t.impressions || 0)}회, 사이트 방문 ${t.lpv ?? 0}회, DM ${t.dm ?? 0}건이 나왔습니다. 현재 진행 중인 광고는 ${c.active.length}개입니다.`;
  $("shopHomeSummary").textContent = `이번 주 방문자 ${safe(m.visitors)}, 세션 ${safe(m.sessions)}이 기록됐습니다. 수치는 월요일 00:00부터 누적되며 매주 월요일에 초기화됩니다.`;
  $("adHomeStats").innerHTML = [["광고비", man(t.spend || 0)], ["사이트 방문", `${t.lpv ?? 0}회`], ["DM", `${t.dm ?? 0}건`], ["진행 광고", `${c.active.length}개`]].map((x) => `<div><span>${x[0]}</span><b>${esc(x[1])}</b></div>`).join("");
  $("shopHomeStats").innerHTML = [["방문자", m.visitors], ["상품 조회", m.views], ["장바구니", m.carts], ["구매", m.purchases]].map((x) => `<div><span>${x[0]}</span><b>${esc(safe(x[1]))}</b></div>`).join("");
  renderActions(shop);
  renderNotes(ads, 4);
  const firstAlert = (ads.notes || []).find((x) => x.level === "bad" || x.level === "warn");
  const topIssue = (shop.issues || [])[0];
  const topProduct = (shop.topProducts || [])[0];
  const insights = [
    ["ad", "광고", t.lpv ? `광고비 ${won(t.spend)}로 ${t.lpv}명이 쇼핑몰에 들어왔습니다.` : `오늘 광고비 ${won(t.spend)}, 아직 쇼핑몰 유입은 없습니다.`, t.lpv ? `방문 1회당 ${won(t.spend / t.lpv)} · ${c.monthNo}월 누적 DM ${c.monthDm}건` : `진행 중 광고 ${c.active.length}개`],
    ["shop", "쇼핑몰", `이번 주 ${safe(m.visitors)}이 방문해 장바구니에 ${safe(m.carts)} 담았습니다.`, topProduct ? `가장 많이 본 상품: ${topProduct.name} (${topProduct.count})` : `구매 ${safe(m.purchases)}`],
    ["warn", "주의할 점", firstAlert ? firstAlert.text : topIssue ? topIssue.title : "특별히 주의할 점이 없습니다.", firstAlert && topIssue ? `쇼핑몰: ${topIssue.title}` : explain(topIssue?.title || "")],
  ];
  $("insights").innerHTML = insights.map(([k, label, head, sub], i) => `<article class="insight ${k}"><span class="insight-no">0${i + 1}</span><span class="insight-label">${label}</span><p>${esc(head)}</p><small>${esc(sub)}</small></article>`).join("");
}

/* ---------------- 쇼핑몰 ---------------- */
function renderShop(shop) {
  const m = shop.metrics || {}, n = (k) => num(m[k]);
  const bounce = (shop.issues || []).find((x) => /빠른 뒤로 가기/.test(x.title));
  setHeader(shop, `이번 주(월요일부터) ${safe(m.visitors)}이 다녀가 상품을 ${safe(m.views)} 봤고, 장바구니에 ${safe(m.carts)} 담았습니다. 구매는 ${safe(m.purchases)}입니다.${bounce ? ` 가장 큰 과제는 들어오자마자 나가는 방문(${bounce.title.replace(/^빠른 뒤로 가기\s*/, "")})입니다.` : ""}`);
  const ratio = (a, b, label) => known(m[a]) && known(m[b]) && n(b) ? `${label} <b>${pct(n(a), n(b), 2).replace(/\.?0+%$/, "%")}</b>` : "";
  $("metrics").innerHTML = [
    kpi("방문자", bigValue(m.visitors), known(m.visitors) && known(m.sessions) && n("visitors") ? `1인당 세션 <b>${(n("sessions") / n("visitors")).toFixed(2)}</b>` : "", "", true),
    kpi("세션", bigValue(m.sessions), "이번 주 누적"),
    kpi("상품 조회", bigValue(m.views), known(m.views) && n("visitors") ? `방문자당 <b>${(n("views") / n("visitors")).toFixed(1)}회</b>` : ""),
    kpi("장바구니", bigValue(m.carts), ratio("carts", "views", "조회 대비")),
    kpi("구매", bigValue(m.purchases), ratio("purchases", "carts", "장바구니 대비")),
    kpi("회원가입", bigValue(m.signups), ratio("signups", "visitors", "방문자 대비")),
  ].join("");

  const stages = [["방문", "visitors"], ["상품 조회", "views"], ["장바구니", "carts"], ["구매", "purchases"]];
  const max = Math.max(...stages.map(([, k]) => n(k) || 0), 1);
  $("funnel").innerHTML = stages.map(([label, k], i) => {
    const val = n(k) || 0, prev = i ? n(stages[i - 1][1]) : null;
    const w = known(m[k]) ? Math.max(Math.sqrt(val / max) * 100, 0) : 0;
    const rate = i && known(m[k]) && prev ? (val / prev * 100) : null;
    const rateHtml = i === 1 && known(m[k]) && prev ? `<div class="f-rate"><b>${(val / prev).toFixed(1)}회</b>방문자당 조회</div>` : i === 0 ? `<div class="f-rate"><b>기준</b>100%</div>` : rate === null ? `<div class="f-rate"><b>—</b>확인 불가</div>` : `<div class="f-rate${rate < 5 ? " low" : ""}"><b>${rate.toFixed(rate < 10 ? 1 : 0)}%</b>이전 단계 대비</div>`;
    return `<div class="f-row"><span class="lbl">${label}</span><div class="f-track"><div class="f-fill" style="width:${w}%">${esc(safe(m[k]))}</div></div>${rateHtml}</div>`;
  }).join("");

  const sources = (shop.journeys || []).map((x) => ({ name: (x.source || "").replace(/\s+[\d,]+(?:\.\d+)?\s*세션.*/, ""), count: num(x.source) })).filter((x) => x.count > 0);
  const smax = Math.max(...sources.map((x) => x.count), 1), stot = sources.reduce((a, x) => a + x.count, 0);
  $("sourceBars").innerHTML = sources.length ? sources.slice(0, 5).map((x) => `<div class="src"><span>${esc(x.name)}</span><b>${fmt(x.count)}세션 <small style="color:var(--muted);font-weight:500">${pct(x.count, stot, 0)}</small></b><span class="bar"><i style="width:${x.count / smax * 100}%"></i></span></div>`).join("") : `<p class="empty">유입 데이터가 아직 없습니다.</p>`;

  ranked("topProducts", shop.topProducts); ranked("cartProducts", shop.cartProducts); ranked("coViewedProducts", shop.coViewedProducts);

  const landing = (shop.journeys || []).map((x) => String(x.first || "").replace(/^상위 페이지\(집계\):\s*/, "")).map((x) => ({ name: x.replace(/\s*[\d,]+\s*세션.*$/, ""), count: (x.match(/[\d,]+\s*세션/) || [""])[0] })).filter((x) => x.count);
  ranked("landingPages", landing);
  const strip = (s) => String(s || "-").replace(/^상위 페이지\(집계\):\s*/, "");
  if ($("journeys")) $("journeys").innerHTML = (shop.journeys || []).length ? shop.journeys.slice(0, 5).map((x) =>
    `<div class="j-row"><div><small>유입</small>${esc(x.source || "-")}</div><div><small>상위 페이지 (독립 집계)</small>${esc(strip(x.first))}</div><div><small>장바구니</small>${esc(x.cart || "-")}</div><div><small>이탈 신호</small><span class="end">${esc(x.end || "-")}</span></div></div>`).join("") : `<p class="empty">첫 갱신 후 표시됩니다.</p>`;

  $("issues").innerHTML = (shop.issues || []).length ? shop.issues.map((x) => {
    const lv = x.level === "높음" ? "bad" : x.level === "중간" ? "warn" : "";
    const ex = explain(x.title);
    return `<div class="issue"><div><span>${esc(x.title)}</span>${ex ? `<small>${esc(ex)}</small>` : ""}</div><span class="tag ${lv}">${esc(x.level || "참고")}</span></div>`;
  }).join("") : `<p class="empty">확인된 이슈가 없습니다.</p>`;
  renderActions(shop);
  renderGlossary();
}

function renderGlossary() {
  const el = $("glossary"); if (!el) return;
  const keys = page === "ads" ? ["사이트 방문", "클릭률", "DM"] : ["세션", "장바구니", "빠른 뒤로 가기", "데드클릭", "JavaScript 오류"];
  el.innerHTML = GLOSSARY.filter(([k]) => keys.includes(k)).map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("");
}

/* ---------------- 광고 ---------------- */
const liveImages = (set) => (set?.creatives || []).flatMap((c) => c.images || []);
function campaignVisual(campaign, creatives, live) {
  const liveSet = live?.campaigns?.[campaign.id];
  const all = liveImages(liveSet);
  if (all.length) return `<figure class="campaign-thumb live"><div class="creative-stack"><img src="${esc(all[0])}" alt="${esc(campaign.name)} 실제 광고 소재" loading="lazy" data-zoom="${esc(campaign.id)}" data-idx="0"></div><figcaption>LIVE · 소재 ${liveSet.creatives.length}종</figcaption></figure>`;
  const related = (creatives || []).filter((x) => x.product === campaign.product);
  const available = related.filter((x) => creativeImages[x.img]);
  const resolved = available.length
    ? available.map((x) => ({ src: creativeImages[x.img], name: x.name }))
    : campaignFallbackImages[campaign.name]
      ? [{ src: campaignFallbackImages[campaign.name], name: `${campaign.product} 상품 이미지` }]
      : productFallbackImages[campaign.product]
        ? [{ src: productFallbackImages[campaign.product], name: `${campaign.product} 상품 이미지` }]
        : [];
  const images = resolved.map((x) => `<img src="${esc(x.src)}" alt="${esc(x.name)}" loading="lazy">`).join("");
  return resolved.length
    ? `<figure class="campaign-thumb${resolved.length > 1 ? " has-multiple" : ""}"><div class="creative-stack">${images}</div><figcaption>${resolved.length} CREATIVE${resolved.length === 1 ? "" : "S"}</figcaption></figure>`
    : `<figure class="campaign-thumb campaign-placeholder" aria-label="${esc(campaign.product)} 기본 커버"><div><span>${esc(campaign.product)}</span><small>IMAGE PENDING</small></div></figure>`;
}

function renderAds(shop, ads, live) {
  window.__live = live;
  const c = adContext(ads), t = c.today;
  setHeader(shop, `${krDate(t.day || "")} 광고비 ${won(t.spend)}으로 노출 ${fmt(t.impressions || 0)}회, 클릭 ${t.clicks ?? 0}회, 사이트 방문 ${t.lpv ?? 0}회가 나왔습니다. 광고로 확인된 누적 판매는 ${(ads.sales || []).length}건입니다.`);
  $("period").textContent = `광고: ${krDate(t.day || "")} 하루 · ${c.monthNo}월 누적`;
  const ctr = t.impressions ? pct(t.clicks, t.impressions, 2) : "—";
  const cpc = t.clicks ? won(t.spend / t.clicks) : "—";
  const cpv = t.lpv ? won(t.spend / t.lpv) : "—";
  $("adMetrics").innerHTML = [
    kpi("오늘 광고비", `${fmt(t.spend || 0)}<small>원</small>`, `${c.monthNo}월 누적 <b>${man(c.monthSpend)}</b>`, "META", true),
    kpi("노출", `${fmt(t.impressions || 0)}<small>회</small>`, `도달 <b>${fmt(t.reach || 0)}명</b>`),
    kpi("클릭", `${fmt(t.clicks || 0)}<small>회</small>`, `클릭률 <b>${ctr}</b> · 클릭당 <b>${cpc}</b>`),
    kpi("사이트 방문", `${fmt(t.lpv || 0)}<small>회</small>`, `방문당 비용 <b>${cpv}</b>`),
    kpi("DM 문의", `${t.dm ?? 0}<small>건</small>`, `${c.monthNo}월 누적 <b>${c.monthDm}건</b>`),
    kpi("회원가입", `${t.signup ?? 0}<small>명</small>`, `장바구니 <b>${t.add_to_cart ?? 0}건</b> · 구매 <b>${t.purchase ?? 0}건</b>`),
  ].join("");

  const trend = (ads.daily || []).slice(-14), tmax = Math.max(...trend.map((x) => x.spend), 1);
  $("adTrend").innerHTML = `<div class="trend">${trend.map((x, i) => `<div class="t-day${i === trend.length - 1 ? " today" : ""}"><div class="t-col"><div class="t-bar" title="${x.day} ${won(x.spend)} · DM ${x.dm}건" style="--h:${Math.max(2, x.spend / tmax * 100)}%;--n:${i}"><span class="t-val">${x.spend ? man(x.spend) : "0"}</span></div></div><small>${x.day.slice(5).replace("-", "/")}</small></div>`).join("")}</div>${trend.length < 14 ? `<p class="trend-note">이번 원본에는 ${trend.length}일치(${trend[0]?.day.slice(5).replace("-", "/")}~)만 들어 있습니다.</p>` : ""}`;

  $("budgetTitle").textContent = `${c.monthNo}월 예산`;
  const projected = c.monthSpend + c.remaining, used = Math.min(1, c.monthSpend / MONTHLY_BUDGET), planned = Math.min(1, projected / MONTHLY_BUDGET);
  const R = 62, L = 2 * Math.PI * R;
  $("adBudget").innerHTML = `<div class="budget"><div class="ring"><svg width="150" height="150" viewBox="0 0 150 150"><circle cx="75" cy="75" r="${R}" fill="none" stroke="var(--surface-2)" stroke-width="14"/><circle cx="75" cy="75" r="${R}" fill="none" stroke="var(--accent-soft)" stroke-width="14" class="arc" style="--d:${L * planned} ${L}" stroke-linecap="round"/><circle cx="75" cy="75" r="${R}" fill="none" stroke="var(--accent)" stroke-width="14" class="arc" style="--d:${L * used} ${L}" stroke-linecap="round"/></svg><div class="ring-center"><div><b>${Math.round(projected / MONTHLY_BUDGET * 100)}%</b><span>월말 예상</span></div></div></div><dl><div><dt>집행</dt><dd>${man(c.monthSpend)}</dd></div><div><dt>진행 광고 남은 예정</dt><dd>${man(c.remaining)}</dd></div><div><dt>월말 예상</dt><dd>${man(projected)}</dd></div><div><dt>월 예산</dt><dd>${man(MONTHLY_BUDGET)}</dd></div></dl></div><p class="budget-alert${projected > MONTHLY_BUDGET ? " over" : ""}">${projected > MONTHLY_BUDGET ? `예산보다 ${man(projected - MONTHLY_BUDGET)} 초과 예상` : `예산 안에서 ${man(MONTHLY_BUDGET - projected)} 여유`}</p>`;

  $("campaignCount").textContent = c.active.length;
  const todayMs = new Date(`${t.day}T00:00:00+09:00`).getTime();
  $("campaignList").innerHTML = c.active.length ? c.active.map((x) => {
    const issue = (ads.creatives || []).some((cr) => cr.product === x.product && cr.status === "진행중" && /이슈|문제/.test(cr.detail || ""));
    const s = new Date(`${x.start}T00:00:00+09:00`).getTime(), e = new Date(`${x.end}T00:00:00+09:00`).getTime();
    const prog = e > s ? Math.min(1, Math.max(0, (todayMs - s) / (e - s))) : 0;
    const result = x.kind === "DM" ? ["DM", x.dm] : ["성과", x.signup || x.purchase || 0];
    const ls = live?.campaigns?.[x.id];
    const ST = { ACTIVE: ["good", "게재 중"], PENDING_REVIEW: ["warn", "검토 중"], WITH_ISSUES: ["bad", "문제 있음"], PAUSED: ["", "일시중지"] };
    let off = 0;
    const liveHtml = ls ? `<div class="creative-live"><p class="creative-copy">“${esc(ls.headline)}”<small>${esc(ls.offer || "")}${ls.cta ? ` · ${esc(ls.cta)}` : ""}</small></p><div class="creative-sets">${(ls.creatives || []).map((cr, n) => { const start = off; off += cr.images.length; return `<div class="creative-set"><div class="set-head"><b>소재 ${n + 1}</b><span>${esc(cr.label)} · ${esc(cr.detail || "")}</span></div><div class="creative-strip">${cr.images.map((src, k) => `<button type="button" class="strip-img${cr.video ? " video" : ""}" data-zoom="${esc(x.id)}" data-idx="${start + k}"><img src="${esc(src)}" alt="소재 ${n + 1}-${k + 1}" loading="lazy"></button>`).join("")}</div><div class="ad-chips">${(cr.audiences || []).map((a) => { const st = ST[a.status] || ["", a.status]; return `<span class="ad-chip"><i class="${st[0]}"></i>${esc(a.name)}<b class="tag ${st[0]}">${st[1]}</b></span>`; }).join("")}</div></div>`; }).join("")}</div></div>` : "";
    return `<article class="campaign-row${ls ? " has-live" : ""}">${campaignVisual(x, ads.creatives, live)}<div class="campaign-body"><div class="campaign-top"><div class="campaign-name"><strong>${esc(x.name)}</strong><small>${esc(x.product)} · ${esc(x.audience)} · 하루 ${man(x.daily_budget)}</small></div><span class="campaign-status${issue ? " issue" : ""}">${issue ? "검토 이슈" : `D-${x.days_left}`}</span></div><div class="campaign-progress"><i style="width:${prog * 100}%"></i></div><div class="campaign-meta"><span>${x.start.slice(5).replace("-", "/")} 시작</span><span>${x.end.slice(5).replace("-", "/")} 종료 · 예정 ${man(x.planned || 0)}</span></div><div class="campaign-stats"><div class="campaign-stat"><span>광고비</span><strong>${man(x.spend || 0)}</strong></div><div class="campaign-stat"><span>클릭</span><strong>${x.clicks ?? 0}</strong></div><div class="campaign-stat"><span>사이트 방문</span><strong>${x.lpv ?? 0}</strong></div><div class="campaign-stat"><span>${result[0]}</span><strong>${result[1] ?? 0}</strong></div></div>${liveHtml}</div></article>`;
  }).join("") : `<p class="empty">진행 중인 광고가 없습니다.</p>`;

  $("adSales").innerHTML = (ads.sales || []).length ? ads.sales.slice().reverse().map((x) => `<div class="sale"><span class="n">${esc(x.no ?? "")}</span><strong>${esc(x.product)}</strong><span>${esc(x.route)} · ${esc(x.date)} · ${esc(x.source)}</span></div>`).join("") : `<p class="empty">확인된 광고 판매가 없습니다.</p>`;
  renderNotes(ads, 5);
  renderGlossary();
}

/* ---------------- 월별 리포트 ---------------- */
function renderMonthly(current, history) {
  const tabs = $("monthTabs"), body = $("monthlyBody"); if (!tabs || !body) return;
  const curKey = (current.daily?.at(-1)?.day || "").slice(0, 7);
  const months = { ...(history?.months || {}) };
  if (curKey) months[curKey] = current;
  const keys = Object.keys(months).sort();
  const label = (k) => `${Number(k.slice(5))}월`;
  const draw = (k) => {
    const d = months[k], rows = (d.daily || []).filter((x) => x.day.startsWith(k));
    const sum = (f) => rows.reduce((a, x) => a + (x[f] || 0), 0);
    const T = { spend: sum("spend"), imp: sum("impressions"), clk: sum("clicks"), lpv: sum("lpv"), dm: sum("dm"), buy: sum("purchase"), rev: sum("revenue") };
    const isCur = k === curKey, ended = !isCur;
    const mStart = `${k}-01`, mEnd = `${k}-31`;
    const camps = (d.campaigns || []).filter((c) => c.start <= mEnd && c.end >= mStart).sort((a, b) => (b.spend || 0) - (a.spend || 0));
    const creatives = (d.creatives || []).filter((c) => !c.since || c.since <= mEnd).filter((c) => isCur ? true : (c.since || "") >= `${k}-01` || c.status === "진행중");
    const sales = (d.sales || []).filter((x) => String(x.date).startsWith(k));
    const pctB = T.spend / MONTHLY_BUDGET * 100;
    tabs.querySelectorAll("button").forEach((b) => b.setAttribute("aria-selected", b.dataset.m === k));
    const st = (s) => `<span class="tag ${s === "진행중" ? "good" : ""}">${esc(s === "진행중" && ended ? "월말 진행중" : s)}</span>`;
    body.innerHTML = `
      <p class="month-note">${label(k)} ${rows.length}일치${ended ? ` · ${esc(d.archivedAt || "")} 보관본` : ` · ${krDate(rows.at(-1)?.day || k + "-01")}까지`} · Meta 광고 계정 기준</p>
      <div class="kpis six">
        ${kpi("광고비", `${man(T.spend).replace(/(만 원|원)$/, "<small>$1</small>")}`, `월 예산 대비 <b>${pctB.toFixed(0)}%</b>`, "", true)}
        ${kpi("노출", `${fmt(T.imp)}<small>회</small>`, `하루 평균 <b>${fmt(rows.length ? T.imp / rows.length : 0)}회</b>`)}
        ${kpi("클릭", `${fmt(T.clk)}<small>회</small>`, `클릭률 <b>${T.imp ? pct(T.clk, T.imp, 2) : "—"}</b>`)}
        ${kpi("사이트 방문", `${fmt(T.lpv)}<small>회</small>`, `방문당 <b>${T.lpv ? won(T.spend / T.lpv) : "—"}</b>`)}
        ${kpi("DM 문의", `${fmt(T.dm)}<small>건</small>`, `DM당 <b>${T.dm ? won(T.spend / T.dm) : "—"}</b>`)}
        ${kpi("구매", `${fmt(T.buy)}<small>건</small>`, T.rev ? `매출 <b>${man(T.rev)}</b>` : `광고 판매 <b>${sales.length}건</b>`)}
      </div>
      <div class="grid g-12">
        <article class="card"><div class="card-head"><div><span class="idx">Daily</span><h2>하루별 성과</h2></div></div>
          <div class="table-scroll"><table class="mtable"><thead><tr><th>날짜</th><th>광고비</th><th>노출</th><th>클릭</th><th>방문</th><th>DM</th><th>구매</th></tr></thead><tbody>
          ${rows.slice().reverse().map((x) => `<tr><td>${x.day.slice(5).replace("-", "/")}</td><td>${fmt(x.spend)}</td><td>${fmt(x.impressions)}</td><td>${fmt(x.clicks)}</td><td>${fmt(x.lpv)}</td><td>${x.dm}</td><td>${x.purchase}</td></tr>`).join("")}
          </tbody><tfoot><tr><td>합계</td><td>${fmt(T.spend)}</td><td>${fmt(T.imp)}</td><td>${fmt(T.clk)}</td><td>${fmt(T.lpv)}</td><td>${T.dm}</td><td>${T.buy}</td></tr></tfoot></table></div></article>
        <article class="card"><div class="card-head"><div><span class="idx">Campaigns</span><h2>캠페인 전체 <span class="count">${camps.length}</span></h2></div><p>광고비 많은 순 · 종료 포함</p></div>
          <div class="table-scroll"><table class="mtable left"><thead><tr><th>캠페인</th><th>상태</th><th>기간</th><th>광고비</th><th>방문</th><th>DM</th></tr></thead><tbody>
          ${camps.map((c) => `<tr><td><b>${esc(c.name)}</b><small>${esc(c.kind)} · ${esc(c.audience)}${c.daily_budget ? ` · 하루 ${man(c.daily_budget)}` : ""}</small></td><td>${st(c.status)}</td><td>${c.start.slice(5).replace("-", "/")}~${c.end.slice(5).replace("-", "/")}</td><td>${man(c.spend || 0)}</td><td>${fmt(c.lpv || 0)}</td><td>${c.dm || 0}</td></tr>`).join("") || `<tr><td colspan="6" class="empty">캠페인이 없습니다.</td></tr>`}
          </tbody></table></div></article>
      </div>
      <div class="grid g-21">
        <article class="card"><div class="card-head"><div><span class="idx">Creatives</span><h2>광고 소재 <span class="count">${creatives.length}</span></h2></div></div>
          <div class="table-scroll"><table class="mtable left"><thead><tr><th>소재</th><th>상품</th><th>상태</th><th>시작</th></tr></thead><tbody>
          ${creatives.map((c) => `<tr><td><b>${esc(c.name)}</b><small>${esc(c.detail || "")}</small></td><td>${esc(c.product)}</td><td>${st(c.status)}</td><td>${esc((c.since || "").slice(5).replace("-", "/"))}</td></tr>`).join("") || `<tr><td colspan="4" class="empty">소재 기록이 없습니다.</td></tr>`}
          </tbody></table></div></article>
        <article class="card"><div class="card-head"><div><span class="idx">Sales</span><h2>광고로 확인된 판매</h2></div></div>
          ${sales.length ? `<div class="sales">${sales.map((x) => `<div class="sale"><span class="n">${esc(x.no ?? "")}</span><strong>${esc(x.product)}</strong><span>${esc(x.route)} · ${esc(x.date)}</span></div>`).join("")}</div>` : `<p class="empty">${label(k)}에 광고로 확인된 판매는 없습니다.</p>`}
        </article>
      </div>`;
    if (document.documentElement.classList.contains("motion")) body.querySelectorAll(".kpi,.card").forEach((el) => el.classList.add("in"));
  };
  tabs.innerHTML = keys.map((k) => `<button type="button" role="tab" data-m="${k}">${label(k)}</button>`).join("");
  tabs.onclick = (e) => { const b = e.target.closest("button"); if (b) draw(b.dataset.m); };
  draw(curKey || keys.at(-1));
}

/* ---------------- 소재 크게 보기 ---------------- */
function openLightbox(id, idx) {
  const raw = window.__live?.campaigns?.[id]; if (!raw) return;
  const set = { headline: raw.headline, images: liveImages(raw) };
  let i = idx;
  const box = document.createElement("div");
  box.className = "lightbox";
  const draw = () => { box.innerHTML = `<button class="lb-close" aria-label="닫기">×</button><button class="lb-nav prev" aria-label="이전">‹</button><figure><img src="${esc(set.images[i])}" alt="광고 소재 ${i + 1}"><figcaption>${esc(set.headline)} · ${i + 1} / ${set.images.length}</figcaption></figure><button class="lb-nav next" aria-label="다음">›</button>`; };
  const move = (d) => { i = (i + d + set.images.length) % set.images.length; draw(); };
  const close = () => { box.classList.remove("open"); setTimeout(() => box.remove(), 250); removeEventListener("keydown", key); };
  const key = (e) => { if (e.key === "Escape") close(); if (e.key === "ArrowRight") move(1); if (e.key === "ArrowLeft") move(-1); };
  box.addEventListener("click", (e) => { if (e.target.closest(".prev")) move(-1); else if (e.target.closest(".next")) move(1); else if (!e.target.closest("img")) close(); });
  addEventListener("keydown", key);
  draw(); document.body.appendChild(box); requestAnimationFrame(() => box.classList.add("open"));
}
document.addEventListener("click", (e) => { const z = e.target.closest("[data-zoom]"); if (z) openLightbox(z.dataset.zoom, Number(z.dataset.idx) || 0); });

/* ---------------- 모션 ---------------- */
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
function countUp(el) {
  const node = [...el.childNodes].find((x) => x.nodeType === 3 && /\d/.test(x.textContent));
  if (!node) return;
  const raw = node.textContent, m = raw.match(/[\d,]+(?:\.\d+)?/); if (!m) return;
  const target = Number(m[0].replace(/,/g, "")), dec = (m[0].split(".")[1] || "").length;
  if (!target) return;
  const t0 = performance.now(), dur = 1100;
  const step = (now) => {
    const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 4);
    const v = (target * e).toLocaleString("ko-KR", { minimumFractionDigits: dec, maximumFractionDigits: dec });
    node.textContent = raw.replace(m[0], m[0].includes(",") || target >= 1000 ? v : v.replace(/,/g, ""));
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function animate() {
  document.documentElement.classList.add("motion");
  const targets = document.querySelectorAll(".kpi, .card, .insight, .campaign-row, .section-title");
  if (calm || !("IntersectionObserver" in window)) { targets.forEach((el) => el.classList.add("in")); return; }
  const seen = new Map();
  targets.forEach((el) => { const p = el.parentElement, i = seen.get(p) || 0; seen.set(p, i + 1); el.style.setProperty("--i", i); el.classList.add("reveal"); });
  const io = new IntersectionObserver((entries) => entries.forEach((en) => {
    if (!en.isIntersecting) return;
    const el = en.target; el.classList.add("in"); io.unobserve(el);
    setTimeout(() => el.querySelectorAll(".kpi-value, .mini-stats b, .ring-center b, .rank .ct, .campaign-stat strong").forEach(countUp), 120 + (Number(el.style.getPropertyValue("--i")) || 0) * 70);
  }), { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
  targets.forEach((el) => io.observe(el));
  // 안전장치: 관찰 신호가 늦어도 화면 안 요소는 1.5초 안에 보이게 합니다.
  setTimeout(() => targets.forEach((el) => { if (!el.classList.contains("in") && el.getBoundingClientRect().top < innerHeight) { el.classList.add("in"); io.unobserve(el); el.querySelectorAll(".kpi-value, .mini-stats b, .ring-center b").forEach(countUp); } }), 1500);
}
addEventListener("scroll", () => document.body.classList.toggle("scrolled", scrollY > 8), { passive: true });
document.addEventListener("click", async (e) => {
  const b = e.target.closest("#shareBtn"); if (!b) return;
  const url = location.href.split("#")[0];
  try { if (navigator.share && matchMedia("(max-width:820px)").matches) await navigator.share({ title: document.title, url }); else { await navigator.clipboard.writeText(url); b.dataset.done = "1"; b.textContent = "링크 복사됨 ✓"; setTimeout(() => { b.textContent = "링크 복사"; delete b.dataset.done; }, 1800); } } catch {}
});

(async () => {
  try {
    const [shop, ads, live, history] = await Promise.all([getJSON("data.json"), getJSON("ads-data.json"), getJSON("live-creatives.json").catch(() => null), page === "ads" ? getJSON("ads-history.json").catch(() => null) : null]);
    if (page === "index") renderIndex(shop, ads);
    else if (page === "shop") renderShop(shop);
    else if (page === "ads") { renderAds(shop, ads, live); renderMonthly(ads, history); }
    animate();
    if (location.hash) requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView({ behavior: "instant", block: "start" }));
  } catch (e) {
    console.error(e);
    const el = $("conclusion"); if (el) el.textContent = "리포트 데이터를 불러오지 못했습니다.";
  }
})();
