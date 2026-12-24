const http = require("http"), fs = require("fs"), path = require("path"), handler = require("./api/index.js");
const T = { ".css": "text/css", ".js": "text/javascript", ".svg": "image/svg+xml", ".png": "image/png" }, dir = path.join(__dirname, "public");
http.createServer((q, s) => {
  const f = path.join(dir, path.normalize(new URL(q.url, "http://x").pathname));
  if (f.startsWith(dir + path.sep) && T[path.extname(f)] && fs.existsSync(f)) { s.setHeader("Content-Type", T[path.extname(f)]); return fs.createReadStream(f).pipe(s); }
  handler(q, s);
}).listen(process.env.PORT || 3000, () => console.log("http://localhost:" + (process.env.PORT || 3000)));
