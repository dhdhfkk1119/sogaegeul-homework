{
  const $ = (i) => document.getElementById(i), D = JSON.parse($("data").textContent), KEY = "homework-" + D.biz;
  const draft = $("draft"), tasks = [...document.querySelectorAll("#tasks li")];
  let skip = new Set(), saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (saved && typeof saved.draft === "string") {
    draft.value = saved.draft; skip = new Set(saved.skip || []);
    for (const [id, v] of Object.entries(saved.fill || {})) if ($("in-" + id)) $("in-" + id).value = v;
  }
  const O = '<svg viewBox="0 0 30 30" role="img" aria-label="있음"><path d="M24 9C20 2 8 3 5 12c-3 10 8 16 16 12 7-4 7-15-3-19" fill="none" stroke="#d3291c" stroke-width="2.6" stroke-linecap="round"/></svg>';
  const V = '<svg viewBox="0 0 30 30" role="img" aria-label="빠짐"><path d="M4 15l8 11L27 4" fill="none" stroke="#d3291c" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const fill = (id) => $("in-" + id).value.trim();
  const draw = () => {
    const text = draft.value, blank = !text.trim(), has = (t) => new RegExp(t.re, "i").test(text);
    const list = D.topics.filter((t) => !skip.has(t.id)), miss = list.filter((t) => !has(t)), left = miss.filter((t) => !fill(t.id));
    $("marks").innerHTML = D.topics.map((t) => skip.has(t.id) ? `<li><button type="button" class="skip" data-back="${t.id}">${t.name}, 다시 넣기</button></li>` : has(t) || fill(t.id) ? `<li>${O}<span>${t.name}</span></li>` : `<li class="no">${V}<a href="#t-${t.id}">${t.name} 빠짐</a></li>`).join("");
    $("score").textContent = blank ? "소개글을 써주세요" : left.length ? `${left.length}가지가 빠졌어요` : "참 잘했어요!";
    $("todo").textContent = left.length ? `숙제 ${left.length}개, AI가 자주 꺼낸 말부터` : "빠진 말을 모두 채웠어요";
    for (const li of tasks) { li.id = "t-" + li.dataset.id; const t = D.topics.find((x) => x.id === li.dataset.id); li.classList.toggle("off", skip.has(t.id) || (has(t) && !fill(t.id))); }
    const out = $("out"); out.textContent = text.trim();
    const add = list.filter((t) => fill(t.id));
    if (add.length) { out.append(text.trim() ? "\n\n" : ""); add.forEach((t, i) => { const m = document.createElement("mark"); m.textContent = `${t.name}: ${fill(t.id)}`; out.append(m, i < add.length - 1 ? "\n" : ""); }); }
    if (!out.textContent) out.textContent = "아직 적은 내용이 없어요. 맨 위에 소개글을 적어주세요.";
    $("copy").disabled = blank && !add.length;
    const sample = text.trim() === D.sample;
    $("note").textContent = sample ? "지금 적힌 글은 예시예요." : `${text.length}자 적었어요.`;
    $("clear").textContent = sample ? "지우고 내 글 쓰기" : "처음부터 다시 쓰기";
  };
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ draft: draft.value, skip: [...skip], fill: Object.fromEntries(D.topics.map((t) => [t.id, $("in-" + t.id).value]).filter((x) => x[1])) })); } catch {} };
  const change = () => { draw(); save(); };
  document.addEventListener("input", change);
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "clear") { draft.value = ""; skip.clear(); D.topics.forEach((t) => ($("in-" + t.id).value = "")); change(); draft.focus(); }
    else if (b.dataset.back) { skip.delete(b.dataset.back); change(); }
    else if (b.classList.contains("skip")) { const id = b.closest("li").dataset.id; skip.add(id); $("in-" + id).value = ""; change(); }
    else if (b.id === "copy") { try { await navigator.clipboard.writeText($("out").textContent); $("said").textContent = "복사했어요. 네이버 플레이스나 홈페이지 소개 칸에 붙여넣으세요."; } catch { $("said").textContent = "복사하지 못했어요. 글을 길게 눌러 직접 복사해 주세요."; } }
  });
  draw();
}
