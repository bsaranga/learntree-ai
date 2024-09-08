import puppeteer from "puppeteer";

const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
});

const page = await browser.newPage();

const scaleFactor = 0.60

page.setViewport({
    height: parseInt(500 / scaleFactor),
    width: parseInt(500 / scaleFactor),
    deviceScaleFactor: scaleFactor
});

await page.goto('https://www.wired.com/story/the-biggest-controversy-in-cosmology-just-got-deeper/', {
  waitUntil: 'networkidle2',
});

await page.screenshot({
  path: 'wired.png',
  fullPage: true
});

await browser.close();