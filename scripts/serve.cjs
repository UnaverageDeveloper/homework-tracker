const h = require("http");
const f = require("fs");
const p = require("path");

h.createServer((req, res) => {
  let fp = p.join(__dirname, "..", "dist", req.url === "/" ? "index.html" : req.url);
  f.readFile(fp, (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("not found");
    } else {
      res.writeHead(200, {
        "content-type": fp.endsWith(".js")
          ? "text/javascript"
          : fp.endsWith(".css")
          ? "text/css"
          : "text/html",
      });
      res.end(data);
    }
  });
}).listen(4174, () => console.log("up on 4174"));
