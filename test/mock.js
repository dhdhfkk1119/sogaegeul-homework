// 테스트용 가짜 GenRank 서버. 실제 데이터가 아니다.
const http = require("http");
const TEXT = ["테스트카페는 **아메리카노 가격**이 저렴한 편이라 자주 찾기 좋습니다.\n- 역에서 도보 5분 거리라 접근성이 좋습니다.\n주차 공간은 매장마다 달라 미리 확인하세요.", "분위기가 조용하고 좌석이 넓어 오래 머물기 좋은 곳입니다. 시그니처 메뉴와 디저트 후기를 먼저 확인해 보세요.", "영업시간이 매장마다 다르니 방문 전에 확인하는 것이 좋습니다. 가격대는 4,500원부터 시작하고 원두 품질이 고른 편입니다.", "<script>alert(1)</script> 예약이 가능한지 전화로 문의하세요. 가격과 메뉴는 지점마다 다를 수 있습니다."];
module.exports = (state = {}) => http.createServer((q, s) => {
  state.hits = (state.hits || 0) + 1; state.auth = q.headers.authorization;
  const u = new URL(q.url, "http://x"), out = (c, o) => { s.statusCode = c; s.setHeader("Content-Type", "application/json"); s.end(JSON.stringify(o)); };
  if (state.fail) return out(state.fail, { error: "x", code: "X" });
  if (u.pathname.endsWith("/questions")) return out(200, { questions: Array.from({ length: 6 }, (_, i) => ({ slug: "test-q-" + i, text: `테스트 질문 ${i + 1}: 카페 추천해 줘`, status: i === 5 ? "retired" : "active", region_id: null, rank: { score: 9 - i } })) });
  if (u.pathname.endsWith("/questions/results")) return out(200, { results: u.searchParams.get("slugs").split(",").map((slug, i) => ({ question: { slug, text: `테스트 질문 ${i + 1}: 카페 추천해 줘` }, week_start: "2026-12-20", models: TEXT.map((_, j) => ({ model_id: "m" + j, name: "테스트 AI " + (j + 1) })), responses: TEXT.map((t, j) => ({ model_id: "m" + j, status: j === 3 && i === 0 ? "failed" : "ok", response_text: t })) })) });
  out(404, {});
});
