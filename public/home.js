{
  const f = document.getElementById("start"), t = document.getElementById("text"), go = document.getElementById("go");
  const label = () => { go.textContent = t.value.trim() ? "빠진 내용 찾기" : "예시로 먼저 보기"; };
  t.addEventListener("input", label); label();
  f.addEventListener("submit", (e) => {
    e.preventDefault();
    const biz = new FormData(f).get("biz"), draft = t.value.trim();
    try { draft ? localStorage.setItem("homework-" + biz, JSON.stringify({ draft, skip: [], fill: {} })) : localStorage.removeItem("homework-" + biz); } catch {}
    go.textContent = "AI 답변과 비교하는 중이에요"; go.disabled = true; location.href = "/" + biz;
  });
  addEventListener("pageshow", () => { go.disabled = false; label(); });
}
