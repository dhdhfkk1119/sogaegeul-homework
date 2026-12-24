{
  const $ = (i) => document.getElementById(i), D = JSON.parse($("data").textContent), KEY = "homework-" + D.biz;
  const draft = $("draft"), tasks = [...document.querySelectorAll("#tasks li")];
  let skip = new Set(), saved = null;
  try { saved = JSON.parse(localStorage.getItem(KEY)); } catch {}
  if (saved && typeof saved.draft === "string") {
    draft.value = saved.draft; skip = new Set(saved.skip || []);
    for (const [id, v] of Object.entries(saved.fill || {})) if ($("in-" + id)) $("in-" + id).value = v;
  }
  const fill = (id) => $("in-" + id).value.trim(), whole = () => [draft.value.trim(), D.topics.filter((t) => fill(t.id) && !skip.has(t.id)).map((t) => `${t.name}: ${fill(t.id)}`).join("\n")].filter(Boolean).join("\n\n");
  const O = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M24 9C20 2 8 3 5 12c-3 10 8 16 16 12 7-4 7-15-3-19"/></svg>', V = '<svg viewBox="0 0 30 30" aria-hidden="true"><path d="M4 15l8 11L27 4"/></svg>';
  const draw = () => {
    const text = draft.value, blank = !text.trim(), has = (t) => new RegExp(t.re, "i").test(text);
    const list = D.topics.filter((t) => !skip.has(t.id)), left = list.filter((t) => !has(t) && !fill(t.id));
    $("score").textContent = blank ? "소개글을 먼저 적어주세요" : left.length ? `소개글에 ${left.length}가지가 빠졌어요` : "참 잘했어요! 다 들어 있어요";
    $("marks").innerHTML = D.topics.map((t) => skip.has(t.id) ? `<li class="off"><button type="button" data-back="${t.id}">${t.name} 다시 넣기</button></li>` : has(t) || fill(t.id) ? `<li class="yes">${O}${t.name} 있음</li>` : `<li class="no">${V}${t.name} 없음</li>`).join("");
    let open = 0;
    for (const li of tasks) { const t = D.topics.find((x) => x.id === li.dataset.id), off = skip.has(t.id) || (has(t) && !fill(t.id)); li.hidden = off; li.classList.toggle("ok", !!fill(t.id)); open += !off; }
    $("none").hidden = !!open;
    $("added").replaceChildren(...list.filter((t) => fill(t.id)).map((t) => { const p = document.createElement("p"); p.textContent = `${t.name}: ${fill(t.id)}`; return p; }));
    $("copy").disabled = !whole();
    const sample = text.trim() === D.sample;
    $("note").textContent = sample ? "지금 글은 예시예요." : `${whole().length}자`;
    $("clear").textContent = sample ? "지우고 내 글 쓰기" : "처음부터 다시 쓰기";
    draft.style.height = "auto"; draft.style.height = Math.max(76, Math.ceil(draft.scrollHeight / 38) * 38) + "px";
  };
  const change = () => { draw(); try { localStorage.setItem(KEY, JSON.stringify({ draft: draft.value, skip: [...skip], fill: Object.fromEntries(D.topics.map((t) => [t.id, $("in-" + t.id).value]).filter((x) => x[1])) })); } catch {} };
  document.addEventListener("input", change); addEventListener("resize", draw);
  document.addEventListener("click", async (e) => {
    const b = e.target.closest("button"); if (!b) return;
    if (b.id === "clear") { draft.value = ""; skip.clear(); D.topics.forEach((t) => ($("in-" + t.id).value = "")); change(); draft.focus(); }
    else if (b.dataset.back) { skip.delete(b.dataset.back); change(); }
    else if (b.classList.contains("skip")) { const id = b.closest("li").dataset.id; skip.add(id); $("in-" + id).value = ""; change(); }
    else if (b.id === "copy") { try { await navigator.clipboard.writeText(whole()); $("said").textContent = "복사했어요. 원래 소개글 자리에 붙여넣으세요."; } catch { $("said").textContent = "복사하지 못했어요. 글을 길게 눌러 직접 복사해 주세요."; } }
  });
  draw(); document.fonts?.ready.then(draw);
}
