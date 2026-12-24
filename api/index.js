const BIZ = require("../lib/biz");
const { read } = require("../lib/genrank");
const view = require("../lib/view");

module.exports = async (req, res) => {
  const host = String(req.headers["x-forwarded-host"] || req.headers.host || "localhost");
  const safe = /^[a-z0-9.\-]+(:\d+)?$/i.test(host) ? host : "localhost";
  const origin = `${/^(localhost|127\.)/.test(safe) ? "http" : "https"}://${safe}`;
  const path = new URL(req.url, "http://x").pathname.replace(/\/+$/, "") || "/";
  const send = (status, body, cache, type = "text/html; charset=utf-8") => {
    res.statusCode = status; res.setHeader("Content-Type", type); res.setHeader("Cache-Control", cache);
    res.setHeader("X-Content-Type-Options", "nosniff"); res.setHeader("Referrer-Policy", "strict-origin-when-cross-origin"); res.end(body);
  };
  const long = "public, max-age=0, s-maxage=86400, stale-while-revalidate=604800";
  if (path === "/") return send(200, view.home(origin), long);
  if (path === "/robots.txt") return send(200, `User-agent: *\nAllow: /\nSitemap: ${origin}/sitemap.xml\n`, long, "text/plain; charset=utf-8");
  if (path === "/sitemap.xml") return send(200, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", ...BIZ.map((b) => "/" + b.path)].map((p) => `<url><loc>${origin}${p}</loc></url>`).join("")}</urlset>`, long, "application/xml; charset=utf-8");
  const b = BIZ.find((x) => "/" + x.path === path);
  if (!b) return send(404, view.message(origin, "/", "missing"), "public, max-age=0, s-maxage=600");
  try {
    const d = await read(b.key);
    send(200, view.biz(origin, b, d), d.stale || !d.answers ? "public, max-age=0, s-maxage=300" : long);
  } catch (e) {
    if (!e.kind) console.error(e);
    send(503, view.message(origin, path, e.kind || "down"), "no-store");
  }
};
