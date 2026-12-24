const { TOPICS, EG } = require("./topics");
const BIZ = require("./biz");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c").replace(/\u2028|\u2029/g, " ");
const GR = "https://www.genrank.com/ko-kr";
const day = (w) => { const [y, m, d] = String(w).split("-").map(Number); return d ? `${y}년 ${m}월 ${d}일` : "확인 중"; };

function page({ origin, path, title, desc, body, og = "home", noindex }) {
  const url = esc(origin + path);
  return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website"><meta property="og:locale" content="ko_KR"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${esc(origin)}/og-${og}.png"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.svg"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Gowun+Batang:wght@400;700&family=Nanum+Pen+Script&display=swap"><link rel="stylesheet" href="/style.css"></head>
<body><header><a class="logo" href="/">소개글 숙제</a><nav aria-label="업종">${BIZ.map((b) => `<a href="/${b.path}"${path === "/" + b.path ? ' aria-current="page"' : ""}>${b.name}</a>`).join("")}</nav></header>
${body}
<footer><p>AI 답변 데이터 출처 <a href="${GR}">GenRank.com</a>. 어떤 말이 나왔는지 고르고 세는 일은 이 사이트가 했으며, GenRank.com의 분석이나 추천이 아닙니다.</p><p>여기서 센 것은 AI가 답변에 쓴 말의 횟수입니다. 가게의 품질 순위가 아니고, 숙제를 다 해도 AI가 추천한다는 뜻은 아닙니다.</p></footer></body></html>`;
}

const SHEET = `<div class="cells" role="img" aria-label="커피가 맛있는 우리 동네 카페입니다라고 쓴 원고지에 빨간펜으로 가격은, 주차는이라고 적은 그림">${[..."커피가 맛있는 우리 동네 카페입니다.             "].slice(0, 40).concat(Array(12).fill(" ")).slice(0, 40).map((c) => `<span aria-hidden="true">${c}</span>`).join("")}<svg viewBox="0 0 400 260" preserveAspectRatio="none" aria-hidden="true"><path d="M152 101c30 7 72 6 92-2M14 152c46 7 116 6 172-2" fill="none" stroke="#d3291c" stroke-width="4" stroke-linecap="round"/></svg><i style="left:12%;top:66%" aria-hidden="true">가격은?</i><i style="left:53%;top:71%" aria-hidden="true">주차는?</i></div>`;
const home = (origin) => page({
  origin, path: "/", title: "소개글 숙제 | AI가 꺼낸 말, 내 가게 소개글엔 있나요", desc: "동네 가게 사장님이 소개글에서 빠뜨린 내용을 찾아 채우는 곳. AI가 가게를 추천할 때 실제로 꺼낸 말과 견줍니다.",
  body: `<main><section class="intro"><div><div><h1>AI가 추천할 때 꺼낸 말, 내 소개글엔 있나요?</h1><p>업종을 고르고 소개글을 붙여넣으면 빠진 내용을 빨간펜으로 짚어드려요. 채워 쓰면 새 소개글이 됩니다.</p></div>${SHEET}</div></section>
<section class="pick" aria-label="업종 고르기">${BIZ.map((b) => `<a href="/${b.path}"><b>${b.name}</b><span>${b.draft.split(". ")[0].replace(/\.$/, "")}.</span></a>`).join("")}</section>
<section class="how"><h2>숙제는 세 번이면 끝나요</h2><ol><li><b>붙여넣기</b> 네이버 플레이스나 홈페이지에 쓴 소개글을 가져오세요.</li><li><b>빈칸 채우기</b> AI가 자주 꺼냈는데 내 글에 없는 말부터 적으세요.</li><li><b>복사하기</b> 완성된 글을 원래 자리에 다시 붙여넣으세요.</li></ol></section></main>`
});

function biz(origin, b, d) {
  const top = d.topics.slice(0, 3).map((t) => t.name).join(", ");
  const title = `${b.name} 소개글에 빠진 말 찾기 | 소개글 숙제`;
  if (!d.answers || !d.topics.length) return page({ origin, path: "/" + b.path, title, desc: `${b.name} 소개글을 AI 답변과 견줍니다.`, og: b.path, noindex: true,
    body: `<main class="msg"><h1>이번 주 ${b.name} 답변이 아직 없어요</h1><p>GenRank.com에 측정된 답변이 올라오면 숙제가 생깁니다. 다른 업종을 먼저 골라보세요.</p><a class="btn" href="/">업종 고르기</a></main>` });
  return page({
    origin, path: "/" + b.path, title, og: b.path, desc: `AI가 ${b.name} 추천 답변 ${d.answers}개에서 자주 꺼낸 말은 ${top}. 내 소개글에 있는지 확인하고 채워 쓰세요.`,
    body: `<main><section class="desk"><div class="write"><h1>${b.name} 소개글을 적어주세요</h1><label class="sheet"><span class="sr">소개글</span><textarea id="draft" spellcheck="false" maxlength="2000">${esc(b.draft)}</textarea></label><p class="under"><span id="note">지금 적힌 글은 예시예요.</span><button type="button" id="clear">지우고 내 글 쓰기</button></p><p class="fine">적은 글은 이 브라우저에만 남고 서버로 보내지 않아요.</p></div>
<div class="mark" aria-live="polite"><p class="score" id="score">AI가 자주 꺼낸 말 ${d.topics.length}가지</p><ul id="marks">${d.topics.map((t) => `<li>${t.name}</li>`).join("")}</ul></div></section>
<section class="work"><h2 id="todo">AI가 자주 꺼낸 말부터 채워보세요</h2><p class="src">${b.name} 질문 ${d.questions.length}개에 AI 서비스 ${d.models.length}곳이 내놓은 답변 ${d.answers}개를 읽었어요. 프랜차이즈를 묻는 질문도 들어 있어요. 측정 주 ${day(d.week)}, 출처 <a href="${GR}/c/${esc(b.key)}">GenRank.com</a>${d.stale ? ". 지금 새 데이터를 받지 못해 마지막으로 저장한 답변을 보여드려요" : ""}</p>
<ol id="tasks">${d.topics.map((t) => `<li data-id="${t.id}"><div class="why"><h3>${t.name}</h3><p class="num">답변 ${d.answers}개 중 <b>${t.count}개</b>에서 나온 말</p>${t.quote ? `<blockquote>${esc(t.quote.text)}<footer>${esc(t.quote.who)}, 질문 <a href="${GR}/q/${encodeURIComponent(t.quote.slug)}">${esc(t.quote.question)}</a></footer></blockquote>` : ""}</div><div class="fill"><label for="in-${t.id}">${t.ask}</label><input id="in-${t.id}" maxlength="120" autocomplete="off" placeholder="예: ${esc((EG[b.path] || {})[t.id] || t.eg)}"><button type="button" class="skip">내 가게엔 해당 없어요</button></div></li>`).join("")}</ol></section>
<section class="done"><h2>새 소개글</h2><p id="lead">위에서 채운 내용이 여기에 이어 붙어요. 사실인 내용만 적어주세요.</p><div id="out" tabindex="0"></div><button type="button" class="btn" id="copy">새 소개글 복사</button><p id="said" role="status"></p></section>
<section class="asked"><h2>손님들은 AI에게 이렇게 물어요</h2><ul>${d.questions.map((q) => `<li><a href="${GR}/q/${encodeURIComponent(q.slug)}">${esc(q.text)}</a></li>`).join("")}</ul></section></main>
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
