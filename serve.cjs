const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = 2028;
const HOST = '127.0.0.1';
const ROOT = path.resolve(__dirname, '..');

const ROUTES = new Map([
  ['/', ['site/index.html', 'text/html; charset=utf-8']],
  ['/index.html', ['site/index.html', 'text/html; charset=utf-8']],
  ['/css/font-jua.css', ['site/css/font-jua.css', 'text/css; charset=utf-8']],
  ['/css/style.css', ['site/css/style.css', 'text/css; charset=utf-8']],
  ['/js/config.js', ['site/js/config.js', 'text/javascript; charset=utf-8']],
  ['/js/canvas.js', ['site/js/canvas.js', 'text/javascript; charset=utf-8']],
  ['/js/camera.js', ['site/js/camera.js', 'text/javascript; charset=utf-8']],
  ['/js/app.js', ['site/js/app.js', 'text/javascript; charset=utf-8']],
  ['/lucky-sheep.png', ['lucky-sheep.png', 'image/png']],
  ['/poses.png', ['poses.png', 'image/png']],
  ['/sample.png', ['sample.png', 'image/png']]
]);

http
  .createServer((req, res) => {
    const asset = ROUTES.get(req.url);
    if (!asset || req.method !== 'GET' || req.headers.host !== `${HOST}:${PORT}`) {
      res.writeHead(404).end();
      return;
    }

    const filePath = path.join(ROOT, asset[0]);
    res.writeHead(200, {
      'Content-Type': asset[1],
      'Permissions-Policy': 'camera=(self), microphone=()',
      'X-Frame-Options': 'DENY',
      'Cache-Control': 'no-store'
    });
    res.end(fs.readFileSync(filePath));
  })
  .listen(PORT, HOST, () => {
    console.log(`복이 네컷 스튜디오 실행 중: http://${HOST}:${PORT}/`);
  });
