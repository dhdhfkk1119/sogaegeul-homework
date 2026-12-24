// GenRank.com API 호출과 저장. 키는 서버 환경 변수에서만 읽는다.
const { TOPICS } = require("./topics");
const HOUR = 36e5;
const store = new Map(); // key -> { at, data }
const pending = new Map();

class ApiError extends Error { constructor(kind) { super(kind); this.kind = kind; } }

async function get(path) {
  const base = process.env.GENRANK_BASE || "https://www.genrank.com/api/v2";
  const token = process.env.GENRANK_API_KEY;
  if (!token) throw new ApiError("nokey");
  let r;
  try { r = await fetch(base + path, { headers: { Authorization: `Bearer ${token.trim()}` }, signal: AbortSignal.timeout(12000) }); }
  catch (e) { throw new ApiError(e.name === "TimeoutError" ? "slow" : "down"); }
  if (r.status === 429) throw new ApiError("limit");
  if (r.status === 401 || r.status === 403) throw new ApiError("badkey");
  if (!r.ok) throw new ApiError("down");
  return r.json();
}

const clean = (s) => String(s || "")
  .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/https?:\/\/\S+/g, "").replace(/<[^>]*>/g, " ")
  .replace(/[*_`#>|]+/g, " ").replace(/\[\d+\]/g, "").replace(/[ \t]+/g, " ");
const sentences = (s) => clean(s).split(/\n+|(?<=[.!?。])\s+/).map((x) => x.replace(/^[\s\-•·\d.)]+/, "").trim()).filter(Boolean);
// 손님에게 되묻는 문장은 가게를 소개한 말이 아니므로 세지 않는다.
const ASKING = /(알려|말씀해|적어)\s*주(시|세)|(추천|정리|찾아|좁혀|추려)[^.]{0,6}드릴|원하시면/;
const DOWN = /단점|아쉬|떨어지|떨어집|위험|주의|없습니다|어렵/;

function analyse(results) {
  const hits = new Map(TOPICS.map((t) => [t.id, { count: 0, quote: null }]));
  let answers = 0, week = "";
  const models = new Set(), questions = [];
  for (const r of results) {
    const names = new Map((r.models || []).map((m) => [m.model_id, m.name]));
    let used = false;
    for (const a of r.responses || []) {
      if (a.status !== "ok" || !a.response_text) continue;
      answers++; used = true;
      const who = names.get(a.model_id) || a.model_id;
      models.add(who);
      const list = sentences(a.response_text).filter((x) => !ASKING.test(x));
      for (const t of TOPICS) {
        const re = new RegExp(t.re, "i"), found = list.filter((x) => re.test(x));
        if (!found.length) continue;
        const h = hits.get(t.id); h.count++;
        const best = found.map((x) => x.replace(/^(특징|추천|장점|꿀팁|추천 이유)\s*:\s*/, "")).filter((x) => x.length >= 18 && x.length <= 110 && re.test(x) && !DOWN.test(x)).sort((x, y) => Math.abs(x.length - 55) - Math.abs(y.length - 55))[0];
        if (best && (!h.quote || Math.abs(best.length - 55) < Math.abs(h.quote.text.length - 55)))
          h.quote = { text: best, who, slug: r.question.slug, question: r.question.text };
      }
    }
    if (used) questions.push({ slug: r.question.slug, text: r.question.text });
    if (r.week_start > week) week = r.week_start;
  }
  const topics = TOPICS.map((t) => ({ ...t, ...hits.get(t.id) }))
    .filter((t) => t.count && t.count >= answers * 0.08).sort((a, b) => b.count - a.count).slice(0, 6);
  return { answers, week, models: [...models], questions, topics };
}

async function load({ key, only, skip }) {
  const n = Math.min(Number(process.env.QUESTIONS) || 10, 20);
  const q = await get(`/categories/${encodeURIComponent(key)}/questions?language=ko&limit=200`);
  const slugs = (q.questions || []).filter((x) => x.status === "active" && !x.region_id && !String(x.slug).includes(",") && (!only || only.test(x.slug)) && !(skip && skip.test(x.slug)))
    .sort((a, b) => (b.rank?.score || 0) - (a.rank?.score || 0)).slice(0, n).map((x) => x.slug);
  if (!slugs.length) return analyse([]);
  const r = await get(`/questions/results?language=ko&slugs=${slugs.map(encodeURIComponent).join(",")}`);
  return analyse(r.results || []);
}

// 저장해 둔 결과를 먼저 쓰고, 새로 읽다 실패하면 마지막 결과를 보여준다.
async function read(biz) {
  const key = biz.key;
  const ttl = (Number(process.env.REFRESH_HOURS) || 24) * HOUR, old = store.get(key);
  if (old && Date.now() - old.at < ttl) return { ...old.data, stale: false };
  if (!pending.has(key)) pending.set(key, load(biz).then((data) => { store.set(key, { at: Date.now(), data }); return data; }).finally(() => pending.delete(key)));
  try { return { ...(await pending.get(key)), stale: false }; }
  catch (e) { if (old) return { ...old.data, stale: true }; throw e; }
}
module.exports = { read, analyse, sentences, ApiError, store };
