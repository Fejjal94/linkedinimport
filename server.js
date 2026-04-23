const http = require("http");
const { URL } = require("node:url");
const puppeteer = require("puppeteer");
const os = require("os");
const path = require("path");
const fs = require("fs");

const PORT = 3001;

const server = http.createServer(async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "http://localhost:3000");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    res.end();
    return;
  }

  if (req.method === "GET") {
    const parsedReq = new URL(req.url, `http://localhost:${PORT}`);
    const targetUrl = parsedReq.searchParams.get("url");

    if (!targetUrl) {
      res.writeHead(400, { "Content-Type": "text/html" });
      res.end(`<h1>400 Bad Request</h1><p>Missing ?url= query parameter.</p>`);
      return;
    }

    const tempDir = path.join(os.tmpdir(), `brave-session-${Date.now()}`);

    try {
      console.log("Fetching:", targetUrl);

      const browser = await puppeteer.launch({
        headless: true,
        executablePath: "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe",
        userDataDir: tempDir,
        args: [
          "--no-sandbox",
          "--disable-setuid-sandbox",
          "--disable-dev-shm-usage",
        ],
      });

      const page = await browser.newPage();

      await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
      );

      await page.goto(targetUrl, {
        waitUntil: "networkidle2",
        timeout: 30000,
      });

      await page.evaluate(async () => {
        await new Promise((resolve) => {
          let totalHeight = 0;
          const distance = 300;
          const timer = setInterval(() => {
            window.scrollBy(0, distance);
            totalHeight += distance;
            if (totalHeight >= document.body.scrollHeight) {
              clearInterval(timer);
              resolve(true);
            }
          }, 200);
        });
      });

      await new Promise((r) => setTimeout(r, 3000));

      const html = await page.content();
      await browser.close();

      fs.rmSync(tempDir, { recursive: true, force: true });

      console.log("HTML length:", html.length);
      res.writeHead(200, { "Content-Type": "text/html" });
      res.end(html);

    } catch (err) {
      console.error("Error:", err.message);
      fs.rmSync(tempDir, { recursive: true, force: true });
      res.writeHead(500, { "Content-Type": "text/html" });
      res.end(`<h1>Error</h1><p>${err.message}</p>`);
    }
  } else {
    res.writeHead(404, { "Content-Type": "text/html" });
    res.end(`<h1>404 Not Found</h1>`);
  }
});

server.listen(PORT, () => {
  console.log(`Puppeteer proxy running at http://localhost:${PORT}`);
});