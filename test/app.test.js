const test = require("node:test"), assert = require("node:assert"), http = require("http");
const state = {}, mock = require("./mock")(state), handler = require("../api/index.js"), { store } = require("../lib/genrank");
let base, app;
test.before(async () => {
  await new Promise((r) => mock.listen(0, r)); process.env.GENRANK_BASE = `http://127.0.0.1:${mock.address().port}`;
  app = http.createServer(handler); await new Promise((r) => app.listen(0, r)); base = `http://127.0.0.1:${app.address().port}`;
});
test.after(() => { mock.close(); app.close(); mock.closeAllConnections(); app.closeAllConnections(); });
const get = async (p) => { const r = await fetch(base + p); return { status: r.status, cache: r.headers.get("cache-control"), text: await r.text() }; };

test("키가 없으면 이유를 알리고 저장하지 않는다", async () => { delete process.env.GENRANK_API_KEY; const r = await get("/cafe"); assert.equal(r.status, 503); assert.equal(r.cache, "no-store"); assert.match(r.text, /아직 데이터가 연결되지 않았어요/); });
test("답변을 세어 첫 HTML에 넣고 출처와 측정 주를 보여준다", async () => {
  process.env.GENRANK_API_KEY = "test-key-only"; const r = await get("/cafe");
  assert.equal(r.status, 200); assert.equal(state.auth, "Bearer test-key-only");
  assert.match(r.text, /답변 19개 중 <b>14개<\/b>/); // 가격: 5+5+4
  assert.match(r.text, /출처 <a href="https:\/\/www\.genrank\.com\/ko-kr\/c\/places-cafes">GenRank\.com/); assert.match(r.text, /2026년 12월 20일/);
  assert.ok(!r.text.includes("test-key-only")); assert.ok(!r.text.includes("<script>alert"));
});
test("두 번째 요청은 저장한 결과를 쓴다", async () => { const n = state.hits; await get("/cafe"); assert.equal(state.hits, n); });
test("새로 읽다 실패하면 마지막 결과를 알리고 보여준다", async () => { store.get("places-cafes").at = 0; state.fail = 503; const r = await get("/cafe"); assert.equal(r.status, 200); assert.match(r.text, /마지막으로 저장한 답변/); });
test("한도 초과와 잘못된 키를 구분해 알린다", async () => { state.fail = 429; assert.match((await get("/beauty")).text, /다 썼어요/); state.fail = 401; assert.match((await get("/beauty")).text, /권한이 없어요/); state.fail = 0; });
test("검색용 주소와 없는 페이지", async () => { assert.match((await get("/sitemap.xml")).text, /\/study-cafe</); assert.match((await get("/robots.txt")).text, /Allow: \//); assert.equal((await get("/none")).status, 404); assert.equal((await get("/")).status, 200); });
