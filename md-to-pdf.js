const fs = require("fs");
const path = require("path");
const markdownIt = require("markdown-it");
const puppeteer = require("puppeteer");

const md = markdownIt({
  html: true,
  linkify: true,
  typographer: true,
  breaks: true,
})
  .use(require("markdown-it-anchor"))
  .use(require("markdown-it-table-of-contents"))
  .use(require("markdown-it-highlightjs"));

async function convertMdToPdf(inputPath, outputPath) {
  const markdown = fs.readFileSync(inputPath, "utf-8");
  const htmlBody = md.render(markdown);

  const html = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <style>
      body {
        font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
        max-width: 800px;
        margin: 40px auto;
        padding: 0 20px;
        color: #24292e;
        line-height: 1.6;
        font-size: 14px;
      }
      h1, h2, h3, h4, h5, h6 {
        margin-top: 24px;
        margin-bottom: 16px;
        font-weight: 600;
        line-height: 1.25;
        border-bottom: 1px solid #eaecef;
        padding-bottom: 0.3em;
      }
      h1 { font-size: 2em; }
      h2 { font-size: 1.5em; }
      h3 { font-size: 1.25em; border-bottom: none; }
      code {
        background-color: #f6f8fa;
        padding: 0.2em 0.4em;
        border-radius: 3px;
        font-size: 85%;
        font-family: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
      }
      pre {
        background-color: #f6f8fa;
        border-radius: 6px;
        padding: 16px;
        overflow: auto;
        line-height: 1.45;
      }
      pre code {
        background: none;
        padding: 0;
        font-size: 100%;
      }
      blockquote {
        margin: 0;
        padding: 0 1em;
        color: #6a737d;
        border-left: 0.25em solid #dfe2e5;
      }
      table {
        border-collapse: collapse;
        width: 100%;
        margin-bottom: 16px;
      }
      table th, table td {
        border: 1px solid #dfe2e5;
        padding: 6px 13px;
      }
      table tr:nth-child(even) {
        background-color: #f6f8fa;
      }
      img {
        max-width: 100%;
        height: auto;
      }
      a { color: #0366d6; text-decoration: none; }
      hr { border: none; border-top: 1px solid #eaecef; margin: 24px 0; }
      ul, ol { padding-left: 2em; }
      li + li { margin-top: 0.25em; }
      .hljs { background: #f6f8fa !important; }
    </style>
    <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github.min.css">
  </head>
  <body>${htmlBody}</body>
  </html>`;

  const browser = await puppeteer.launch({ headless: "new" });
  const page = await browser.newPage();
  await page.setContent(html, { waitUntil: "networkidle0" });
  await page.pdf({
    path: outputPath,
    format: "A4",
    margin: { top: "20mm", bottom: "20mm", left: "15mm", right: "15mm" },
    printBackground: true,
  });
  await browser.close();

  console.log(`✅ PDF generated: ${outputPath}`);
}

// --- CLI usage ---
const [inputFile, outputFile] = process.argv.slice(2);
if (!inputFile) {
  console.error("Usage: node md-to-pdf.js <input.md> [output.pdf]");
  process.exit(1);
}
const output = outputFile || inputFile.replace(/\.md$/i, ".pdf");
convertMdToPdf(path.resolve(inputFile), path.resolve(output));