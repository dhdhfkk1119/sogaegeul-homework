const { TOPICS, EG } = require("./topics");
const BIZ = require("./biz");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
const GR = "https://www.genrank.com/ko-kr";
const day = (w) => { const [y, m, d] = String(w).split("-").map(Number); return d ? `${y}년 ${m}월 ${d}일` : "확인 중"; };

function page({ origin, path, title, desc, body, og = "home", noindex, start }) {
  const url = esc(origin + path);
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${esc(origin)}/og-${og}.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;700&family=Nanum+Pen+Script&display=swap"><link rel="stylesheet" href="/style.css"></head>
<body><header><a class="logo" href="/">소개글 숙제</a>${start ? "" : '<a class="swap" href="/">다른 업종으로 하기</a>'}</header>
${body}
<footer><nav aria-label="업종">${BIZ.map((b) => `<a href="/${b.path}"${path === "/" + b.path ? ' aria-current="page"' : ""}>${b.name}</a>`).join("")}</nav><p>AI 답변 데이터 출처 <a href="${GR}">GenRank.com</a>. 어떤 내용이 나왔는지 고르고 세는 일은 이 사이트가 했으며, GenRank.com의 분석이나 추천이 아닙니다. 많이 나온 내용이 가게의 품질을 뜻하지 않고, 소개글을 고쳐도 AI가 추천한다는 보장은 없습니다.</p></footer></body></html>`;
}

const home = (origin) => page({
  origin, path: "/", start: true, title: "가게 소개글에 빠진 내용 찾기 | 소개글 숙제", desc: "가게 소개글을 붙여넣으면 가격, 주차, 영업시간처럼 빠진 내용을 찾아드려요. AI가 가게를 추천할 때 실제로 자주 말하는 내용과 비교합니다.",
  body: `<main class="home"><div class="say"><h1>가게 소개글에 빠진 내용을 찾아드려요</h1><p>소개글을 붙여넣으면 가격, 주차, 영업시간처럼 손님에게 필요한데 빠진 내용을 알려드려요. 기준은 AI가 가게를 추천할 때 실제로 자주 말한 내용이에요.</p>
<div class="sample" role="img" aria-label="예시. 커피가 맛있는 우리 동네 카페입니다라는 소개글에 가격이 없어요, 주차 안내도 필요해요라고 빨간펜으로 적은 모습"><p>커피가 맛있는 우리 동네 카페입니다. 편하게 놀러 오세요.</p><i>가격이 없어요</i><i>주차 안내도 필요해요</i></div></div>
<form id="start"><fieldset><legend>어떤 가게인가요?</legend><div class="kinds">${BIZ.map((b, i) => `<label><input type="radio" name="biz" value="${b.path}"${i ? "" : " checked"}><span>${b.name}</span></label>`).join("")}</div></fieldset>
<label for="text">지금 쓰고 있는 소개글</label><textarea id="text" maxlength="2000" placeholder="네이버 플레이스나 홈페이지에 쓴 글을 붙여넣으세요"></textarea>
<button class="btn" id="go">빠진 내용 찾기</button><p class="fine">글이 없으면 예시로 먼저 볼 수 있어요. 적은 글은 이 브라우저에만 남아요.</p></form></main><script src="/home.js" defer></script>`
});

function biz(origin, b, d) {
  const title = `${b.name} 소개글에 빠진 내용 찾기 | 소개글 숙제`;
  if (!d.answers || !d.topics.length) return page({ origin, path: "/" + b.path, title, desc: `${b.name} 소개글을 AI 답변과 비교합니다.`, og: b.path, noindex: true,
    body: `<main class="msg"><h1>이번 주 ${b.name} 답변이 아직 없어요</h1><p>다른 업종을 먼저 골라보세요.</p><a class="btn" href="/">업종 고르기</a></main>` });
  return page({
    origin, path: "/" + b.path, title, og: b.path, desc: `AI는 ${b.name} 추천 답변 ${d.answers}개에서 ${d.topics.slice(0, 3).map((t) => t.name).join(", ")} 이야기를 자주 했어요. 내 소개글에도 있는지 확인하고 채워보세요.`,
    body: `<main class="biz"><section class="top"><h1 id="score">${b.name} 소개글, 이 내용이 있나요?</h1><ul id="marks">${d.topics.map((t) => `<li>${t.name}</li>`).join("")}</ul></section>
<div class="cols"><section><h2>빠진 내용을 채워주세요</h2><p class="src">AI 서비스 ${d.models.length}곳이 ${b.name} 추천 질문에 내놓은 답변 ${d.answers}개와 비교했어요. 많이 나온 순서예요.</p>
<ol id="tasks">${d.topics.map((t) => `<li data-id="${t.id}"><label for="in-${t.id}"><b>${t.name}</b> <span>${t.ask}</span></label><input id="in-${t.id}" maxlength="120" autocomplete="off" placeholder="예: ${esc((EG[b.path] || {})[t.id] || t.eg)}"><div class="row"><details><summary>AI 답변 ${d.answers}개 중 ${t.count}개가 말했어요</summary>${t.quote ? `<blockquote>${esc(t.quote.text)}</blockquote><p>${esc(t.quote.who)}의 답변. 질문은 <a href="${GR}/q/${encodeURIComponent(t.quote.slug)}">${esc(t.quote.question)}</a></p>` : "<p>짧게만 언급되어 보여드릴 문장이 없어요.</p>"}</details><button type="button" class="skip">해당 없음</button></div></li>`).join("")}</ol><p id="none" hidden>빠진 내용이 없어요. 지금 글을 그대로 쓰셔도 좋아요.</p></section>
<section class="paper"><h2>내 소개글</h2><div class="sheet"><label class="sr" for="draft">소개글</label><textarea id="draft" spellcheck="false" maxlength="2000">${esc(b.draft)}</textarea><div id="added"></div></div><p class="under"><span id="note">지금 글은 예시예요.</span><button type="button" id="clear">지우고 내 글 쓰기</button></p><button type="button" class="btn" id="copy">완성된 글 복사</button><p id="said" role="status"></p></section></div>
<details class="more"><summary>어떤 질문의 답변을 읽었나요?</summary><p>측정 주 ${day(d.week)}, 데이터 출처 <a href="${GR}/c/${esc(b.key)}">GenRank.com</a>${d.stale ? ". 지금 새 데이터를 받지 못해 마지막으로 저장한 답변을 보여드려요" : ""}. 프랜차이즈를 묻는 질문도 들어 있어요.</p><ul>${d.questions.map((q) => `<li><a href="${GR}/q/${encodeURIComponent(q.slug)}">${esc(q.text)}</a></li>`).join("")}</ul></details></main>
<script id="data" type="application/json">${json({ biz: b.path, sample: b.draft, topics: d.topics.map(({ id, name, re }) => ({ id, name, re })) })}</script><script src="/client.js" defer></script>`
  });
}

const SAY = {
  nokey: ["아직 데이터가 연결되지 않았어요", "운영자가 GenRank.com API 키를 설정하면 숙제가 열립니다."],
  badkey: ["데이터를 읽을 권한이 없어요", "운영자가 GenRank.com API 키를 다시 확인해야 합니다."],
  limit: ["오늘 읽을 수 있는 양을 다 썼어요", "잠시 뒤나 내일 다시 열어주세요. 이미 열어본 업종은 볼 수 있을지도 몰라요."],
  slow: ["답변을 읽는 데 오래 걸리고 있어요", "1분쯤 뒤에 다시 열어주세요."],
  down: ["지금은 GenRank.com 데이터를 받지 못했어요", "잠시 뒤에 다시 열어주세요."],
  missing: ["없는 페이지예요", "아래에서 업종을 골라주세요."]
};
const message = (origin, path, kind) => { const [h, p] = SAY[kind] || SAY.down; return page({ origin, path, title: `${h} | 소개글 숙제`, desc: p, noindex: true, body: `<main class="msg"><h1>${h}</h1><p>${p}</p>${kind === "missing" ? "" : `<a class="btn" href="${esc(path)}">다시 열기</a> `}<a class="btn line" href="/">업종 고르기</a></main>` }); };
module.exports = { home, biz, message, esc, TOPICS };
