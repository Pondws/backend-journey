import http from "node:http";

const server = http.createServer((req, res) => {
  console.log(req.method, req.url)
  res.writeHead(200, { "Content-type": "text/plain; charset=utf=-8" })
  res.end("สวัสดีจาก server ของฉัน!");
})

server.listen(3000, () => console.log("🚀 http://localhost:3000"))