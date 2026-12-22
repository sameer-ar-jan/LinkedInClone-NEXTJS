const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const build = require("../build.cjs");

async function test() {
  process.env.REACT_APP_MODE = "demo";
  const { context, url } = await build(true, 0);
  let browser;
  try {
    browser = await chromium.launch({ channel: "chrome" });
    const page = await browser.newPage();
    page.setDefaultTimeout(7000);
    page.on("pageerror", console.error);
    await page.goto(url);
    await page.waitForSelector("article");
    for (const width of [1280, 768, 375, 320]) {
      await page.setViewportSize({ width, height: 850 });
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    }
    const click = (name) =>
      page.getByRole("button", { name, exact: true }).first().click();
    await page.fill("textarea", "Demo post");
    await click("Post");
    await click("Like");
    await click("Save");
    await click("Comment");
    await page.getByLabel("Comment text").fill("Nice work");
    await page.click(".discussion button");
    await click("My Network");
    await click("+ Connect");
    await page.reload();
    await click("My Network");
    await page.getByText("Disconnect").waitFor();
    await page.locator("nav button").last().click();
    await page.getByText("Demo post").waitFor();
    await page.getByText("1 reaction", { exact: true }).waitFor();
    await click("Comment");
    await page.getByText("Nice work", { exact: false }).waitFor();
    page.once("dialog", (d) => d.accept());
    await click("Reset demo");
    await page.waitForSelector(".poster");
    assert.equal(await page.locator("article").count(), 3);
    await page.fill("input", "Omar");
    assert.equal(await page.locator("article").count(), 1);
    await click("Jobs");
    await click("Apply in demo");
    await click("Save job");
    await click("View saved jobs");
    await click("Withdraw application");
    await click("Notifications");
    await click("Mark all as read");
    await page.locator(".notice").first().click();
    await click("Send");
    await page.getByLabel("Recipient").selectOption("2");
    await page.getByLabel("Message", { exact: true }).fill("Have a look");
    await click("Send");
    await page.getByText(/Have a look/).waitFor();
    await click("Home");
    await click("Share");
    await page.getByText(/Shared from/).waitFor();
    await click("Write article");
    await page.getByLabel("Title").fill("Field notes");
    await page.getByLabel("Post text").fill("Our first day");
    await click("Post");
    await page.getByText("Field notes", { exact: true }).waitFor();
    await click("Photo");
    await page.locator("input[type=file]").setInputFiles("public/logo192.png");
    await page.getByLabel("Post text").fill("Photo test");
    await click("Post");
    await page.waitForFunction(
      () => document.querySelector('img[alt="Photo test"]')?.naturalWidth > 0,
    );
    await click("Video");
    const bytes = await page.evaluate(async () => {
      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d", { alpha: false });
      ctx.fillStyle = "blue";
      const recorder = new MediaRecorder(canvas.captureStream(10), {
        mimeType: "video/webm;codecs=vp8",
      });
      const chunks = [];
      recorder.ondataavailable = (event) => chunks.push(event.data);
      const stopped = new Promise(resolve => { recorder.onstop = resolve; });
      recorder.start();
      for (let i = 0; i < 10; i++) {
        ctx.fillRect(i * 10, 0, 10, 100);
        await new Promise((resolve) => setTimeout(resolve, 100));
      }
      recorder.stop();
      await stopped;
      recorder.stream.getTracks().forEach(track => track.stop());
      return [...new Uint8Array(await new Blob(chunks).arrayBuffer())];
    });
    assert.ok(bytes.length > 0, "Chrome recorded an empty video");
    await page
      .locator("input[type=file]")
      .setInputFiles({
        name: "clip.webm",
        mimeType: "video/webm",
        buffer: Buffer.from(bytes),
      });
    await page.getByLabel("Post text").fill("Video test");
    await click("Post");
    await page.locator("video").evaluate((video) => video.play());
    await page.waitForFunction(
      () => document.querySelector("video")?.videoWidth > 0,
    );
    await click("Event");
    await page.getByLabel("Title").fill("Meetup");
    await page.getByLabel("Event date").fill("2027-08-15");
    await page.getByLabel("Post text").fill("Join us");
    await click("Post");
    await click("Attend event");
    await click("Me");
    await click("Sign out");
    await click("Register");
    await page.getByLabel("Full name").fill("Taylor Reed");
    await page.getByLabel("Headline").fill("Engineer");
    await click("Create demo profile");
    await click("Me");
    await page.getByLabel("Headline").fill("Designer");
    await click("Save profile");
    await click("Me");
    await click("Sign out");
    await click("Sign in as Taylor Reed");
    await page.setViewportSize({ width: 1280, height: 850 });
    await page.getByRole("button", { name: "Maya Chen" }).first().click();
    await click("Message");
    await page.getByLabel("Recipient").waitFor();
    console.log("Demo walkthrough passed");
  } finally {
    if (browser) await browser.close();
    await context.dispose();
  }
}
test();
