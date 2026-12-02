# 대시보드 HTML 3장(index/shop/ads)을 같은 머리글·바닥글로 생성합니다.
# 디자인 구조를 바꿀 때만 실행합니다. 정기 갱신은 dist/*.json 과 이미지만 교체합니다.
from pathlib import Path

DIST = Path(__file__).parent / "dist"
CUR = ' aria-current="page"'


def head(title):
    return f'''<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f3f0e9"><meta name="robots" content="noindex">
  <title>{title}</title>
  <meta name="description" content="캐티랭 광고·쇼핑몰 운영 현황 — 매일 12시·18시 자동 갱신">
  <meta property="og:title" content="{title}"><meta property="og:description" content="캐티랭 광고·쇼핑몰 운영 현황 — 매일 12시·18시 자동 갱신">
  <meta property="og:type" content="website"><meta property="og:image" content="https://barokemedia-bit.github.io/catylang-dashboard/og.jpg">
  <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%231a1814'/%3E%3Ctext x='32' y='44' font-family='Georgia,serif' font-size='36' fill='%23c9a878' text-anchor='middle'%3EC%3C/text%3E%3C/svg%3E">
  <link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css">
  <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@500;600&family=Noto+Serif+KR:wght@500;600&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="./styles.css?v=20261202h">
</head>'''


def nav(cur):
    items = [("index", "./index.html", "요약"), ("ads", "./ads.html", "광고 리포트"),
             ("campaigns", "./ads.html#campaigns", "진행 광고"), ("monthly", "./ads.html#monthly", "월별"), ("shop", "./shop.html", "쇼핑몰 분석")]
    links = "".join(f'<a href="{h}"{CUR if k == cur else ""}>{t}</a>' for k, h, t in items)
    return f'''<header class="topbar"><div class="topbar-inner">
  <a class="wordmark" href="./index.html">CATYLANG<small>OPERATIONS DASHBOARD</small></a>
  <nav class="tabs" aria-label="리포트 메뉴">{links}</nav>
  <button type="button" id="shareBtn" class="share-btn">링크 복사</button>
  <a class="store-link" href="https://catylang.co.kr/" target="_blank" rel="noreferrer">스토어 보기 ↗</a>
</div></header>'''


def hero(eyebrow, h1):
    return f'''  <section class="hero" id="overview">
    <div>
      <p class="eyebrow">{eyebrow}</p>
      <h1>{h1}</h1>
      <p id="conclusion" class="lede">데이터를 불러오는 중입니다.</p>
    </div>
    <aside class="hero-side">
      <span id="statusBadge" class="badge waiting"><i></i><span>확인 중</span></span>
      <dl><div><dt>분석 범위</dt><dd id="period">—</dd></div><div><dt>마지막 업데이트</dt><dd id="updatedAt">—</dd></div><div><dt>자동 갱신</dt><dd>매일 12시 · 18시 (KST)</dd></div></dl>
    </aside>
  </section>'''


FOOT = '''  <footer><p>GA4 · Microsoft Clarity · Meta Ads — 익명 집계 데이터만 표시합니다.</p><p>CATYLANG 운영팀 내부용</p></footer>
</main>
<script src="./app.js?v=20261202h"></script>
</body></html>
'''


def page(key, title, eyebrow, h1, body):
    return f'''{head(title)}
<body data-page="{key}">
{nav(key)}
<main class="shell">
{hero(eyebrow, h1)}
{body}
{FOOT}'''


def card(idx, title, inner, note=""):
    p = f"<p>{note}</p>" if note else ""
    return f'<article class="card"><div class="card-head"><div><span class="idx">{idx}</span><h2>{title}</h2></div>{p}</div>{inner}</article>'


INDEX = page("index", "CATYLANG — 운영 요약", '<span id="todayLabel">TODAY</span>', "오늘 성과를<br><em>한눈에 봅니다.</em>", f'''
  <section class="insights-wrap" aria-label="오늘의 핵심"><h2 class="insights-title">오늘의 핵심 3가지</h2><div id="insights" class="insights"></div></section>

  <section id="overviewMetrics" class="kpis" aria-label="통합 요약"></section>

  <section class="grid g-2" aria-label="상세 리포트">
    <a href="./ads.html" class="card report-link"><span class="card-head" style="margin:0"><span class="idx">AD REPORT</span></span><h2>광고 리포트</h2><p id="adHomeSummary" class="desc">광고 요약을 불러오는 중입니다.</p><div id="adHomeStats" class="mini-stats"></div><span class="go">예산 · 진행 광고 · 판매 자세히 보기<span>→</span></span></a>
    <a href="./shop.html" class="card report-link"><span class="card-head" style="margin:0"><span class="idx">SHOP BEHAVIOR</span></span><h2>쇼핑몰 행동분석</h2><p id="shopHomeSummary" class="desc">쇼핑몰 요약을 불러오는 중입니다.</p><div id="shopHomeStats" class="mini-stats"></div><span class="go">유입 · 상품 · 장바구니 자세히 보기<span>→</span></span></a>
  </section>

  <section class="grid g-2">
    {card("Priority", "오늘 바로 할 일", '<ol id="actions" class="todo"></ol>', "쇼핑몰 데이터 기준")}
    {card("Ad notes", "광고에서 확인할 것", '<div id="adNotes" class="notes"></div>', "광고 원본 메모")}
  </section>''')

SHOP = page("shop", "CATYLANG — 쇼핑몰 분석", "SHOP BEHAVIOR · GA4 × CLARITY", "쇼핑몰 고객이<br><em>어디서 멈추는지</em> 봅니다.", f'''
  <section id="metrics" class="kpis six" aria-label="핵심 지표"></section>

  <section class="grid g-21">
    {card("01 · Conversion", "방문에서 구매까지", '<div id="funnel" class="funnel"></div>', "오른쪽 숫자는 바로 앞 단계 대비 전환율입니다.")}
    {card("02 · Traffic", "주요 유입 경로", '<div id="sourceBars" class="sources"></div>', "Clarity 세션 기준")}
  </section>

  <section class="grid g-3">
    {card("03 · Interest", "많이 본 상품", '<ol id="topProducts" class="rank"></ol>')}
    {card("04 · Intent", "장바구니에 담은 상품", '<ol id="cartProducts" class="rank"></ol>')}
    {card("05 · Discovery", "함께 둘러본 상품", '<ol id="coViewedProducts" class="rank"></ol>')}
  </section>

  <section class="grid g-2">
    {card("06 · Landing", "고객이 많이 들어온 페이지", '<ol id="landingPages" class="rank"></ol>', "Clarity 상위 페이지 · 세션 기준")}
    {card("Guide", "용어 풀이", '<dl id="glossary" class="glossary"></dl>', "처음 보시는 분을 위한 설명")}
  </section>

  <section class="grid g-2">
    {card("07 · Friction", "고객이 불편했던 지점", '<div id="issues" class="issues"></div>')}
    {card("08 · Priority", "오늘 바로 할 일", '<ol id="actions" class="todo"></ol>')}
  </section>''')

ADS = page("ads", "CATYLANG — 광고 리포트", "PAID MEDIA · META ADS", "광고비가 <em>어떤 반응으로</em><br>돌아왔는지 봅니다.", f'''
  <section id="adMetrics" class="kpis six" aria-label="오늘 광고 지표"></section>

  <section class="grid g-21">
    {card("01 · Trend", "최근 14일 광고비", '<div id="adTrend"></div>', "원본에 들어 있는 날짜만 표시합니다.")}
    <article class="card"><div class="card-head"><div><span class="idx">02 · Budget</span><h2 id="budgetTitle">이번 달 예산</h2></div></div><div id="adBudget"></div></article>
  </section>

  <div class="section-title" id="campaigns"><div><span class="card-head" style="margin:0"><span class="idx">03 · Campaigns</span></span><h2>지금 돌아가는 광고 <span id="campaignCount" style="color:var(--accent)"></span></h2></div><p>광고비와 실제 반응을 함께 비교합니다.</p></div>
  <section id="campaignList" class="campaign-list grid"></section>

  <div class="section-title" id="monthly"><div><span class="card-head" style="margin:0"><span class="idx">04 · Monthly</span></span><h2>월별 리포트</h2></div><div id="monthTabs" class="month-tabs" role="tablist" aria-label="월 선택"></div></div>
  <section id="monthlyBody" class="monthly-body"></section>

  <section class="grid g-12">
    {card("05 · Sales", "광고로 확인된 판매", '<div id="adSales" class="sales"></div>')}
    {card("06 · Notes", "오늘 확인할 것", '<div id="adNotes" class="notes"></div>')}
  </section>

  <section class="grid">
    {card("Guide", "용어 풀이", '<dl id="glossary" class="glossary g-cols"></dl>', "처음 보시는 분을 위한 설명")}
  </section>

  <div class="links"><a href="https://barokemedia-bit.github.io/catylang-ad-report/catylang-ads_1.html" target="_blank" rel="noreferrer">기존 광고 상세 리포트 ↗</a><a href="https://drive.google.com/drive/folders/10BNeswBYXAR7nDmtDuQcAx9GAQYJmR7O" target="_blank" rel="noreferrer">광고 원본 데이터 폴더 ↗</a></div>''')

for name, html in [("index.html", INDEX), ("shop.html", SHOP), ("ads.html", ADS)]:
    (DIST / name).write_text(html, encoding="utf-8")
    print("wrote", name)
