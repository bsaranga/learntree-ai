import puppeteer from "puppeteer";

const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();

const scaleFactor = 0.70

page.setViewport({
    height: parseInt(500 / scaleFactor),
    width: parseInt(500 / scaleFactor),
    deviceScaleFactor: scaleFactor
});

await page.goto('https://en.wikipedia.org/wiki/Motif_(narrative)', {
  waitUntil: 'networkidle2',
});

await page.screenshot({
  path: 'wiki.png',
});

await browser.close();