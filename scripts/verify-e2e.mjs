import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";
const SCREENSHOT_DIR = process.env.SCREENSHOT_DIR ? path.resolve(process.env.SCREENSHOT_DIR) : "";

const VIEWPORTS = [
  { width: 320, height: 640 },
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 430, height: 932 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
];

if (SCREENSHOT_DIR) {
  fs.mkdirSync(SCREENSHOT_DIR, { recursive: true });
}

async function maybeScreenshot(page, filename) {
  if (!SCREENSHOT_DIR) return;
  await page.screenshot({ path: path.join(SCREENSHOT_DIR, filename) });
}

async function dismissStartGate(page, mode = "click") {
  const btn = page.locator('[role="dialog"] button[aria-label="Step into your world"]');
  await btn.waitFor({ state: "visible", timeout: 10000 });
  if (mode === "enter") {
    await btn.focus();
    await page.keyboard.press("Enter");
  } else {
    await btn.click();
  }
  await page.waitForTimeout(950);
}

async function testTabTrapInsideDialog(page, dialogSelector, steps = 8) {
  for (let i = 0; i < steps; i++) {
    await page.keyboard.press("Tab");
    const inside = await page.evaluate((sel) => {
      const dlg = document.querySelector(sel);
      const ae = document.activeElement;
      return Boolean(dlg && ae && dlg.contains(ae));
    }, dialogSelector);
    if (!inside) return false;
  }
  return true;
}

async function auditViewport(browser, vp, failures) {
  const isTouch = vp.width < 1024;
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    hasTouch: isTouch,
    isMobile: vp.width < 768,
  });
  const page = await context.newPage();

  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];

  page.on("console", (msg) => {
    if (msg.type() === "error") consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));
  page.on("requestfailed", (req) => {
    const failure = req.failure()?.errorText || "failed";
    const url = req.url();
    const isBenignMediaCancel =
      failure === "net::ERR_ABORTED" &&
      (url.includes("/music/") ||
        url.includes("/media/") ||
        url.includes("open.spotify.com") ||
        url.includes("spotifycdn.com"));
    if (!isBenignMediaCancel) {
      failedRequests.push({ url, failure });
    }
  });
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("/api/auth/")) {
      failedRequests.push({ url: res.url(), status: res.status() });
    }
  });

  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(450);

  let startGateA11y = null;
  if (vp.width === 1280) {
    await maybeScreenshot(page, `00-startgate-${vp.width}px.png`);
    const tabTrapped = await testTabTrapInsideDialog(
      page,
      '[role="dialog"][aria-label="Welcome Gate for Harleen\'s Birthday"]',
      6
    );
    await page.keyboard.press("Escape");
    await page.waitForTimeout(950);
    const gateClosedOnEscape = await page.evaluate(
      () => !document.querySelector('[role="dialog"][aria-label="Welcome Gate for Harleen\'s Birthday"]')
    );
    startGateA11y = { tabTrapped, gateClosedOnEscape };
    if (!tabTrapped) failures.push(`[${vp.width}] StartGate Tab trap failed`);
    if (!gateClosedOnEscape) failures.push(`[${vp.width}] StartGate Escape did not close dialog`);
  } else if (vp.width === 1024) {
    await dismissStartGate(page, "enter");
    const gateClosedOnEnter = await page.evaluate(
      () => !document.querySelector('[role="dialog"][aria-label="Welcome Gate for Harleen\'s Birthday"]')
    );
    if (!gateClosedOnEnter) failures.push(`[${vp.width}] StartGate button Enter activation failed`);
  } else {
    await dismissStartGate(page, "click");
  }

  const initialAudit = await page.evaluate(async () => {
    await document.fonts.ready;
    const csHtml = getComputedStyle(document.documentElement);
    const loadedFaces = Array.from(document.fonts).map((f) => ({
      family: f.family,
      status: f.status,
    }));

    const heavyBlurs = Array.from(document.querySelectorAll("[class*='blur-']")).filter((el) =>
      /(^|\s)(blur-(lg|xl|2xl|3xl))(\s|$)/.test(el.className)
    ).length;
    const nonCursorWillChange = Array.from(document.querySelectorAll("[class*='will-change']")).filter(
      (el) => !el.closest("div[class*='z-[9999]']")
    ).length;

    return {
      vars: {
        youngSerif: csHtml.getPropertyValue("--font-young-serif").trim(),
        figtree: csHtml.getPropertyValue("--font-figtree").trim(),
        reenie: csHtml.getPropertyValue("--font-reenie-beanie").trim(),
      },
      loadedCount: loadedFaces.filter((f) => f.status === "loaded").length,
      totalFaces: loadedFaces.length,
      overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      heavyBlurs,
      nonCursorWillChange,
    };
  });

  if (initialAudit.overflowX > 0) {
    failures.push(`[${vp.width}] Initial horizontal overflow: ${initialAudit.overflowX}px`);
  }
  if (initialAudit.loadedCount < 3) {
    failures.push(`[${vp.width}] Expected >= 3 loaded font subsets, got ${initialAudit.loadedCount}`);
  }
  if (initialAudit.heavyBlurs > 0) {
    failures.push(`[${vp.width}] Unexpected heavy blur filters: ${initialAudit.heavyBlurs}`);
  }
  if (initialAudit.nonCursorWillChange > 0) {
    failures.push(`[${vp.width}] Static will-change outside cursor: ${initialAudit.nonCursorWillChange}`);
  }

  await maybeScreenshot(page, `02-hero-${vp.width}px.png`);

  // Progressive scroll to hydrate media
  const docHeight = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y <= docHeight; y += 750) {
    await page.evaluate((pos) => window.scrollTo({ top: pos, behavior: "instant" }), y);
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(280);

  // Sticky header & active chapter tracking across all sections
  const scrollChecks = [];
  const chapterTargets = [
    ["hero", "Harleen"],
    ["cake", "01"],
    ["reveal", "02"],
    ["sound", "03"],
    ["reasons", "04"],
    ["memories", "05"],
    ["letter", "06"],
    ["vault", "07"],
    ["notes", "08"],
  ];

  for (const [id, expectedToken] of chapterTargets) {
    await page.evaluate((sid) => {
      if (sid === "hero") {
        window.scrollTo({ top: 0, behavior: "instant" });
      } else {
        const el = document.getElementById(sid);
        if (el) window.scrollTo({ top: el.offsetTop - 60, behavior: "instant" });
      }
    }, id);
    await page.waitForTimeout(130);
    const snap = await page.evaluate(() => {
      const hdr = document.querySelector("header");
      const r = hdr?.getBoundingClientRect();
      return {
        headerTop: r ? Math.round(r.top) : null,
        headerText: hdr?.innerText.replace(/\n+/g, " | ") || "",
      };
    });
    if (snap.headerTop !== 0) {
      failures.push(`[${vp.width}] Header not sticky at ${id}: top=${snap.headerTop}`);
    }
    if (vp.width >= 768 && !snap.headerText.includes(expectedToken)) {
      failures.push(`[${vp.width}] Chapter tracker at ${id} missed '${expectedToken}': ${snap.headerText}`);
    }
    scrollChecks.push({ target: id, ...snap });
  }

  await page.evaluate(() => {
    const el = document.getElementById("memories");
    if (el) window.scrollTo({ top: el.offsetTop + Math.round(el.offsetHeight * 0.6), behavior: "instant" });
  });
  await page.waitForTimeout(160);
  const deepMemoriesSnap = await page.evaluate(() => ({
    headerTop: Math.round(document.querySelector("header")?.getBoundingClientRect().top ?? -999),
    headerText: document.querySelector("header")?.innerText.replace(/\n+/g, " | ") || "",
  }));

  const brokenImages = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("img"))
      .filter((img) => !img.complete || img.naturalWidth === 0)
      .map((img) => img.getAttribute("src"));
  });
  if (brokenImages.length > 0) {
    failures.push(`[${vp.width}] Broken images: ${brokenImages.join(", ")}`);
  }

  // Navigation Overlay + Tab trap + Escape focus restore
  const jumpBtn = page.locator('header button:has-text("Jump to")');
  await jumpBtn.click();
  await page.waitForTimeout(360);
  const navAudit = await page.evaluate(() => {
    const dlg = document.querySelector('[role="dialog"][aria-label="Site chapter navigation"]');
    const bottomBar = dlg?.querySelector("div.border-t.border-gold-light\\/20");
    const br = bottomBar?.getBoundingClientRect();
    return {
      open: Boolean(dlg),
      darkCursorTheme: dlg?.getAttribute("data-cursor-theme"),
      footerBottom: br ? Math.round(br.bottom) : null,
      viewportHeight: window.innerHeight,
    };
  });
  const navTabTrapped = await testTabTrapInsideDialog(
    page,
    '[role="dialog"][aria-label="Site chapter navigation"]',
    6
  );
  if (!navAudit.open || navAudit.darkCursorTheme !== "dark") {
    failures.push(`[${vp.width}] NavigationOverlay state/theme check failed`);
  }
  if (!navTabTrapped) {
    failures.push(`[${vp.width}] NavigationOverlay Tab trap failed`);
  }
  if (navAudit.footerBottom !== null && navAudit.footerBottom > navAudit.viewportHeight + 2) {
    failures.push(
      `[${vp.width}] NavigationOverlay footer clipped (${navAudit.footerBottom} > ${navAudit.viewportHeight})`
    );
  }
  await maybeScreenshot(page, `nav-overlay-${vp.width}px.png`);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(320);
  const focusRestoredToJump = await page.evaluate(
    () => document.activeElement?.textContent?.includes("Jump to") ?? false
  );
  if (!focusRestoredToJump) {
    failures.push(`[${vp.width}] NavigationOverlay Escape did not restore focus to Jump to`);
  }

  // PhotoScrollReveal slider (keyboard + truncation)
  await page.evaluate(() => {
    const el = document.getElementById("reveal");
    if (el) window.scrollTo({ top: el.offsetTop - 70, behavior: "instant" });
  });
  await page.waitForTimeout(220);
  const revealSlider = page.locator('#reveal [role="slider"]');
  const initialRevealVal = await revealSlider.getAttribute("aria-valuenow");
  await revealSlider.focus();
  await page.keyboard.press("ArrowRight");
  await page.waitForTimeout(100);
  const revealAudit = await page.evaluate(() => {
    const sec = document.getElementById("reveal");
    const slider = sec?.querySelector('[role="slider"]');
    const plaques = Array.from(sec?.querySelectorAll(".grid.gap-1\\.5 > div, .grid > div span.font-medium") || []);
    const truncatedPlaques = plaques.filter((el) => el.scrollWidth > el.clientWidth + 1).length;
    return {
      ariaValueNow: slider?.getAttribute("aria-valuenow"),
      truncatedPlaques,
    };
  });
  if (revealAudit.ariaValueNow === initialRevealVal) {
    failures.push(`[${vp.width}] PhotoScrollReveal ArrowRight did not update aria-valuenow`);
  }
  if (revealAudit.truncatedPlaques > 0) {
    failures.push(`[${vp.width}] PhotoScrollReveal plaques truncated: ${revealAudit.truncatedPlaques}`);
  }
  if ([320, 360, 1280].includes(vp.width)) {
    await maybeScreenshot(page, `04-reveal-${vp.width}px.png`);
  }

  // Mobile gallery symmetry + lightbox check
  let mobileGalleryAudit = null;
  if ([320, 360, 390].includes(vp.width)) {
    mobileGalleryAudit = await page.evaluate(() => {
      const grids = Array.from(document.querySelectorAll("#memories .grid"));
      const ethnic = grids[1];
      const nails = grids[4];
      const inspectLast = (grid) => {
        if (!grid) return null;
        const last = grid.lastElementChild?.getBoundingClientRect();
        const parentW = grid.getBoundingClientRect().width;
        return {
          parentW: Math.round(parentW),
          lastCardW: last ? Math.round(last.width) : null,
          fullWidthSpan: Boolean(last && last.width > parentW * 0.9),
        };
      };
      return {
        ethnic: inspectLast(ethnic),
        nails: inspectLast(nails),
      };
    });
    if (!mobileGalleryAudit.ethnic?.fullWidthSpan || !mobileGalleryAudit.nails?.fullWidthSpan) {
      failures.push(`[${vp.width}] Mobile gallery wide card did not span cleanly`);
    }

    await page.locator('#memories h3:has-text("A Journey Through Time")').scrollIntoViewIfNeeded();
    await page.waitForTimeout(220);
    const mobileJourneyAudit = await page.evaluate(() => {
      const journey = document.querySelector('[aria-label="Photographic memory journey"]');
      const pinnedRunway = document.querySelector('[aria-label="Horizontal photographic memory journey"]');
      const scroller = journey?.querySelector('.overflow-x-auto');
      return {
        hasMobileJourney: Boolean(journey),
        noPinnedRunway: !pinnedRunway,
        canScrollHorizontally: Boolean(scroller && scroller.scrollWidth > scroller.clientWidth),
      };
    });
    if (
      !mobileJourneyAudit.hasMobileJourney ||
      !mobileJourneyAudit.noPinnedRunway ||
      !mobileJourneyAudit.canScrollHorizontally
    ) {
      failures.push(`[${vp.width}] Mobile memory journey carousel audit failed: ${JSON.stringify(mobileJourneyAudit)}`);
    }
    if ([320, 360].includes(vp.width)) {
      await maybeScreenshot(page, `07-memory-journey-${vp.width}px.png`);
    }

    await page.locator('#memories h3:has-text("Sick in Ethnic")').scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, 420));
    await page.waitForTimeout(200);
    await maybeScreenshot(page, `07-memories-ethnic-${vp.width}px.png`);

    await page.locator('#memories h3:has-text("Aesthick Nails")').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);
    await maybeScreenshot(page, `07-memories-nails-${vp.width}px.png`);

    if (vp.width === 360) {
      await page.locator('#memories button[data-cursor="VIEW"][data-cursor-aspect="portrait"]').first().click();
      await page.waitForTimeout(300);
      await maybeScreenshot(page, "07-lightbox-portrait-360px.png");
      await page.keyboard.press("Escape");
      await page.waitForTimeout(200);
    }
  }

  // Screenshot key sections across extra Phase 4 inspection viewports
  if ([320, 430, 768, 1024, 1920].includes(vp.width)) {
    for (const [id, name] of [
      ["cake", "03-cake"],
      ["letter", "08-letter"],
      ["vault", "09-vault"],
      ["notes", "10-notes"],
    ]) {
      await page.evaluate((sid) => {
        const el = document.getElementById(sid);
        if (el) window.scrollTo({ top: el.offsetTop - 70, behavior: "instant" });
      }, id);
      await page.waitForTimeout(220);
      await maybeScreenshot(page, `${name}-${vp.width}px.png`);
    }
  }

  // Interactive button size check (< 38px)
  const smallButtons = await page.evaluate(() => {
    return Array.from(document.querySelectorAll("button, a[href], [role='button']"))
      .map((el) => {
        const r = el.getBoundingClientRect();
        return {
          text: (el.getAttribute("aria-label") || el.textContent || "").trim().slice(0, 32),
          w: Math.round(r.width),
          h: Math.round(r.height),
        };
      })
      .filter((x) => x.w > 0 && x.h > 0 && (x.w < 38 || x.h < 38));
  });
  if (smallButtons.length > 0) {
    failures.push(`[${vp.width}] Interactive targets under 38px: ${JSON.stringify(smallButtons)}`);
  }

  // Comprehensive interactive chapter + modal accessibility audit on 1280x800
  let desktopInteractions = null;
  if (vp.width === 1280) {
    // Capture major sections and test interactions
    for (const [id, name] of [
      ["cake", "03-cake"],
      ["sound", "05-sound"],
      ["reasons", "06-reasons"],
      ["letter", "08-letter"],
      ["vault", "09-vault"],
      ["notes", "10-notes"],
    ]) {
      await page.evaluate((sid) => {
        const el = document.getElementById(sid);
        if (el) window.scrollTo({ top: el.offsetTop - 80, behavior: "instant" });
      }, id);
      await page.waitForTimeout(240);
      if (id === "reasons") {
        const card = page.locator('#reasons [data-reason-card] button[aria-label^="Reveal reason"]').first();
        await card.click();
        await page.waitForTimeout(420);
      }
      await maybeScreenshot(page, `${name}-1280px.png`);
    }

    // Cake interaction: blow out & relight candles
    const cakeStage = page.locator('#cake [role="button"]');
    await cakeStage.scrollIntoViewIfNeeded();
    await page.waitForTimeout(160);
    await cakeStage.click();
    await page.waitForTimeout(220);
    const cakeExtinguished = (await cakeStage.getAttribute("aria-label"))?.includes("extinguished") ?? false;
    await cakeStage.click();
    await page.waitForTimeout(180);
    const cakeRelit = (await cakeStage.getAttribute("aria-label"))?.includes("blow out") ?? false;
    if (!cakeExtinguished || !cakeRelit) {
      failures.push(`[1280] Cake blowout/relight toggle failed (${cakeExtinguished}/${cakeRelit})`);
    }

    // Turntable Spotify modal a11y
    const openPlayerBtn = page.locator('#sound button:has-text("Open player")');
    await openPlayerBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(160);
    await openPlayerBtn.click();
    await page.waitForTimeout(260);
    const spotifyCloseSize = await page.evaluate(() => {
      const btn = document.querySelector('[aria-label="Close Spotify player"]');
      const r = btn?.getBoundingClientRect();
      return r ? { w: Math.round(r.width), h: Math.round(r.height), focused: document.activeElement === btn } : null;
    });
    const spotifyTabTrapped = await testTabTrapInsideDialog(page, '[role="dialog"][aria-modal="true"]', 4);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(240);
    const focusRestoredToOpenPlayer = await page.evaluate(() =>
      Boolean(document.activeElement?.textContent?.includes("Open player"))
    );
    if (!spotifyCloseSize?.focused || !spotifyTabTrapped || !focusRestoredToOpenPlayer) {
      failures.push(`[1280] Spotify modal accessibility check failed`);
    }

    // SixteenReasons favorite + filter toggle
    const favBtn = page.locator('#reasons [data-reason-card="1"] button[aria-label="Add to favorites"]');
    await favBtn.scrollIntoViewIfNeeded();
    await favBtn.click();
    await page.waitForTimeout(180);
    const savedFilterBtn = page.locator('#reasons button:has-text("Favorites")');
    await savedFilterBtn.click();
    await page.waitForTimeout(180);
    const savedCount = await page.locator('#reasons [data-reason-card]').count();
    await savedFilterBtn.click();
    await page.waitForTimeout(150);
    if (savedCount !== 1) {
      failures.push(`[1280] SixteenReasons favorite/filter flow failed (savedCount=${savedCount})`);
    }

    // ThemedGalleries filter pill & Lightbox framing + Arrow nav + Escape restore
    const ethnicFilter = page.locator('#memories .flex-wrap button:has-text("Sick in Ethnic")').first();
    await ethnicFilter.scrollIntoViewIfNeeded();
    await ethnicFilter.click();
    await page.waitForTimeout(180);
    const filteredCount = await page.locator('#memories .grid button[data-cursor="VIEW"]').count();
    await page.locator('#memories .flex-wrap button:has-text("All Moments")').click();
    await page.waitForTimeout(180);
    if (filteredCount !== 6) {
      failures.push(`[1280] ThemedGalleries Ethnic filter expected 6 items, got ${filteredCount}`);
    }

    // Horizontal Memory Journey pinned desktop runway check + Lightbox open/Escape
    const desktopJourneyAudit = await page.evaluate(() => {
      const runway = document.querySelector('[aria-label="Horizontal photographic memory journey"]');
      if (!runway) return null;
      const topY = runway.getBoundingClientRect().top + window.scrollY;
      window.scrollTo({ top: topY + 20, behavior: "instant" });
      return { topY, height: runway.getBoundingClientRect().height };
    });
    await page.waitForTimeout(240);
    const journeyStart = await page.evaluate(() => {
      const runway = document.querySelector('[aria-label="Horizontal photographic memory journey"]');
      const stickyEl = runway?.firstElementChild;
      const track = stickyEl?.children[1]?.firstElementChild;
      const m = track ? new DOMMatrixReadOnly(getComputedStyle(track).transform) : null;
      return {
        stickyTop: stickyEl ? Math.round(stickyEl.getBoundingClientRect().top) : null,
        startX: m ? Math.round(m.m41) : 0,
      };
    });
    await maybeScreenshot(page, "07-memory-journey-start-1280px.png");

    await page.evaluate(() => {
      const runway = document.querySelector('[aria-label="Horizontal photographic memory journey"]');
      if (!runway) return;
      const topY = runway.getBoundingClientRect().top + window.scrollY;
      const travel = runway.getBoundingClientRect().height - window.innerHeight;
      window.scrollTo({ top: topY + Math.round(travel * 0.6), behavior: "instant" });
    });
    await page.waitForTimeout(260);
    const journeyMid = await page.evaluate(() => {
      const runway = document.querySelector('[aria-label="Horizontal photographic memory journey"]');
      const stickyEl = runway?.firstElementChild;
      const track = stickyEl?.children[1]?.firstElementChild;
      const m = track ? new DOMMatrixReadOnly(getComputedStyle(track).transform) : null;
      return {
        stickyTop: stickyEl ? Math.round(stickyEl.getBoundingClientRect().top) : null,
        midX: m ? Math.round(m.m41) : 0,
      };
    });
    await maybeScreenshot(page, "07-memory-journey-mid-1280px.png");

    if (
      !desktopJourneyAudit ||
      journeyMid.midX >= journeyStart.startX - 150 ||
      journeyMid.stickyTop === null ||
      journeyMid.stickyTop < 60 ||
      journeyMid.stickyTop > 96
    ) {
      failures.push(
        `[1280] Desktop HorizontalMemoryJourney pin/translation failed (${JSON.stringify({
          journeyStart,
          journeyMid,
        })})`
      );
    }

    const journeyCard = page.locator('[aria-label="Horizontal photographic memory journey"] button[data-cursor="VIEW"]').nth(3);
    await journeyCard.click();
    await page.waitForTimeout(240);
    const journeyOpenedLightbox = await page.locator('[role="dialog"][aria-modal="true"]').isVisible();
    await page.keyboard.press("Escape");
    await page.waitForTimeout(220);
    if (!journeyOpenedLightbox) {
      failures.push("[1280] HorizontalMemoryJourney frame did not open PhotoLightbox");
    }

    const portraitCard = page.locator('#memories button[data-cursor="VIEW"][data-cursor-aspect="portrait"]').first();
    await portraitCard.scrollIntoViewIfNeeded();
    await page.waitForTimeout(180);
    await portraitCard.click();
    await page.waitForTimeout(280);
    const portraitLightboxAudit = await page.evaluate(() => {
      const dlg = document.querySelector('[role="dialog"][aria-modal="true"]');
      const darkStage = dlg?.querySelector('[data-cursor-theme="dark"]');
      const r = darkStage?.getBoundingClientRect();
      return {
        closeFocusedOnOpen: document.activeElement?.getAttribute("aria-label") === "Close lightbox",
        portraitRatioCorrect: Boolean(r && r.height > r.width),
      };
    });
    const lightboxTabTrapped = await testTabTrapInsideDialog(page, '[role="dialog"][aria-modal="true"]', 6);
    await maybeScreenshot(page, "07-lightbox-portrait-1280px.png");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(240);
    const focusRestoredToGalleryCard = await page.evaluate(
      () => document.activeElement?.getAttribute("data-cursor") === "VIEW"
    );
    if (!portraitLightboxAudit.closeFocusedOnOpen || !portraitLightboxAudit.portraitRatioCorrect || !lightboxTabTrapped || !focusRestoredToGalleryCard) {
      failures.push("[1280] Portrait Lightbox framing or a11y check failed");
    }

    const landscapeCard = page.locator('#memories button[data-cursor="VIEW"][data-cursor-aspect="landscape"]').first();
    await landscapeCard.scrollIntoViewIfNeeded();
    await page.waitForTimeout(160);
    await landscapeCard.click();
    await page.waitForTimeout(280);
    const landscapeRatioCorrect = await page.evaluate(() => {
      const darkStage = document.querySelector('[role="dialog"][aria-modal="true"] [data-cursor-theme="dark"]');
      const r = darkStage?.getBoundingClientRect();
      return Boolean(r && r.width > r.height);
    });
    await maybeScreenshot(page, "07-lightbox-landscape-1280px.png");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(200);
    if (!landscapeRatioCorrect) {
      failures.push("[1280] Landscape Lightbox stage ratio failed");
    }

    // ArchivalLetter wax seal dialog + screenshot + Escape restore
    const envelope = page.locator('#letter [role="button"]');
    await envelope.scrollIntoViewIfNeeded();
    await page.waitForTimeout(160);
    await envelope.click();
    await page.waitForTimeout(260);
    const letterFocusedInside = await page.evaluate(
      () => document.activeElement?.getAttribute("aria-label") === "Close letter"
    );
    const letterTabTrapped = await testTabTrapInsideDialog(page, '[role="dialog"][aria-modal="true"]', 4);
    await maybeScreenshot(page, "08-letter-open-1280px.png");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(240);
    const focusRestoredToEnvelope = await page.evaluate(() => Boolean(document.activeElement?.closest("#letter")));
    if (!letterFocusedInside || !letterTabTrapped || !focusRestoredToEnvelope) {
      failures.push("[1280] ArchivalLetter modal a11y check failed");
    }

    // MidnightVault disabled state & hint toggle
    const vaultSubmit = page.locator('#vault button[type="submit"]');
    await vaultSubmit.scrollIntoViewIfNeeded();
    const vaultDisabledEmpty = await vaultSubmit.isDisabled();
    const hintBtn = page.locator('#vault button:has-text("hint")');
    await hintBtn.click();
    await page.waitForTimeout(150);
    const hintShown = await page.locator('#vault div.shadow-xs').isVisible();
    await hintBtn.click();
    if (!vaultDisabledEmpty || !hintShown) {
      failures.push("[1280] MidnightVault empty submit guard or hint toggle failed");
    }

    // GuestbookWall reaction row symmetry + modal a11y test
    const guestbookPillRows = await page.evaluate(() => {
      const pills = Array.from(document.querySelectorAll('#notes form button[type="button"]'));
      const tops = new Set(pills.map((el) => Math.round(el.getBoundingClientRect().top / 6)));
      return { pillCount: pills.length, rowCount: tops.size };
    });
    if (guestbookPillRows.pillCount >= 5 && guestbookPillRows.rowCount > 1) {
      failures.push(`[1280] GuestbookWall reaction pills wrapped into ${guestbookPillRows.rowCount} rows`);
    }
    const leaveNoteBtn = page.locator('#notes button:has-text("Leave a")');
    await leaveNoteBtn.scrollIntoViewIfNeeded();
    await page.waitForTimeout(160);
    await leaveNoteBtn.click();
    await page.waitForTimeout(240);
    const guestbookInputFocused = await page.evaluate(() => document.activeElement?.tagName === "INPUT");
    const guestbookTabTrapped = await testTabTrapInsideDialog(page, '[role="dialog"][aria-modal="true"]', 12);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(220);
    const focusRestoredToLeaveNote = await page.evaluate(() =>
      Boolean(document.activeElement?.textContent?.includes("Leave a"))
    );
    if (!guestbookInputFocused || !guestbookTabTrapped || !focusRestoredToLeaveNote) {
      failures.push("[1280] Guestbook modal a11y check failed");
    }

    desktopInteractions = {
      cakeExtinguished,
      cakeRelit,
      spotifyTabTrapped,
      focusRestoredToOpenPlayer,
      savedCount,
      filteredCount,
      portraitLightboxAudit,
      landscapeRatioCorrect,
      letterFocusedInside,
      letterTabTrapped,
      focusRestoredToEnvelope,
      vaultDisabledEmpty,
      guestbookInputFocused,
      guestbookTabTrapped,
      focusRestoredToLeaveNote,
    };
  }

  const finalOverflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  if (finalOverflow > 0) {
    failures.push(`[${vp.width}] Post-interaction horizontal overflow: ${finalOverflow}px`);
  }
  if (consoleErrors.length > 0) {
    failures.push(`[${vp.width}] Console errors: ${consoleErrors.join(" | ")}`);
  }
  if (pageErrors.length > 0) {
    failures.push(`[${vp.width}] Page errors: ${pageErrors.join(" | ")}`);
  }
  if (failedRequests.length > 0) {
    failures.push(`[${vp.width}] Failed requests: ${JSON.stringify(failedRequests)}`);
  }

  await context.close();
  return {
    vp,
    startGateA11y,
    initialAudit,
    deepMemoriesSnap,
    brokenImagesCount: brokenImages.length,
    navAudit: { ...navAudit, navTabTrapped },
    focusRestoredToJump,
    revealAudit,
    mobileGalleryAudit,
    smallButtonsCount: smallButtons.length,
    desktopInteractions,
    finalOverflow,
    scrollStopsVerified: scrollChecks.length,
    consoleErrorsCount: consoleErrors.length,
    pageErrorsCount: pageErrors.length,
    failedRequestsCount: failedRequests.length,
  };
}

async function auditNotFound(browser, failures) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on("console", (msg) => {
    if (msg.type() === "error" && !msg.text().includes("404")) consoleErrors.push(msg.text());
  });
  page.on("pageerror", (err) => pageErrors.push(String(err)));

  const res = await page.goto(`${BASE_URL}/non-existent-route-phase4`, { waitUntil: "networkidle" });
  await page.waitForTimeout(250);
  const check = await page.evaluate(() => ({
    heading: document.querySelector("h1")?.textContent?.trim() || "",
    hasHomeLink: Boolean(document.querySelector('a[href="/"]')),
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  }));
  await maybeScreenshot(page, "404-1280px.png");
  await ctx.close();

  if (res?.status() !== 404) failures.push(`[404] Expected HTTP 404, got ${res?.status()}`);
  if (!check.heading || !check.hasHomeLink || check.overflowX > 0) {
    failures.push(`[404] Editorial 404 check failed: ${JSON.stringify(check)}`);
  }
  if (consoleErrors.length > 0 || pageErrors.length > 0) {
    failures.push(`[404] Runtime errors: ${[...consoleErrors, ...pageErrors].join(" | ")}`);
  }
  return { status: res?.status(), ...check };
}

async function auditRealWheelScrolling(browser, failures) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.waitForTimeout(300);

  // 1-2. Verify gate locks both body and documentElement overflow on load
  const lockedState = await page.evaluate(() => ({
    bodyOverflow: document.body.style.overflow,
    htmlOverflow: document.documentElement.style.overflow,
    hasGate: Boolean(document.querySelector('[role="dialog"][aria-label="Welcome Gate for Harleen\'s Birthday"]')),
  }));
  if (!lockedState.hasGate || lockedState.bodyOverflow !== "hidden" || lockedState.htmlOverflow !== "hidden") {
    failures.push(`[wheel-regression] StartGate did not lock page overflow: ${JSON.stringify(lockedState)}`);
  }

  // 3-4. Click "Enter Site" and wait for gate removal
  const enterSiteBtn = page.locator('[role="dialog"] button[aria-label="Enter site"]');
  await enterSiteBtn.click();
  await page.locator('[role="dialog"][aria-label="Welcome Gate for Harleen\'s Birthday"]').waitFor({
    state: "detached",
    timeout: 5000,
  });
  await page.waitForTimeout(150);

  // 5. Verify overflow is completely restored
  const unlockedState = await page.evaluate(() => ({
    bodyInlineOverflow: document.body.style.overflow,
    htmlInlineOverflow: document.documentElement.style.overflow,
    bodyComputedOverflowY: getComputedStyle(document.body).overflowY,
    htmlComputedOverflowY: getComputedStyle(document.documentElement).overflowY,
    initialY: window.scrollY,
  }));
  if (
    unlockedState.bodyInlineOverflow !== "" ||
    unlockedState.htmlInlineOverflow !== "" ||
    unlockedState.bodyComputedOverflowY === "hidden" ||
    unlockedState.htmlComputedOverflowY === "hidden"
  ) {
    failures.push(`[wheel-regression] Page overflow stayed locked after StartGate: ${JSON.stringify(unlockedState)}`);
  }

  // 6-7. Dispatch genuine mouse-wheel interactions over main page
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(180);
  await page.mouse.wheel(0, 500);
  await page.waitForTimeout(180);
  const yAfterInitialWheel = await page.evaluate(() => window.scrollY);
  if (yAfterInitialWheel < 350) {
    failures.push(`[wheel-regression] Mouse wheel did not scroll page after Enter Site (scrollY=${yAfterInitialWheel})`);
  }

  // 8-11. Wheel-scroll continuously through Cake, Reveal, Sound, Reasons, into pinned Memory Journey, and out past runway
  const seenChapters = new Set();
  let enteredPinnedX = null;
  let progressedPinnedX = null;
  let exitedRunway = false;

  for (let step = 0; step < 48; step++) {
    await page.mouse.wheel(0, 420);
    await page.waitForTimeout(95);

    const probe = await page.evaluate(() => {
      const ids = ["cake", "reveal", "sound", "reasons", "memories", "letter"];
      const vh = window.innerHeight;
      const visible = [];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.75 && r.bottom > vh * 0.15) {
          visible.push(id);
        }
      }

      const runway = document.querySelector('[aria-label="Horizontal photographic memory journey"]');
      const stickyEl = runway?.firstElementChild;
      const track = stickyEl?.children[1]?.firstElementChild;
      const runwayRect = runway?.getBoundingClientRect();
      const stickyTop = stickyEl ? Math.round(stickyEl.getBoundingClientRect().top) : null;
      const m = track ? new DOMMatrixReadOnly(getComputedStyle(track).transform) : null;
      const trackX = m ? Math.round(m.m41) : 0;

      return {
        scrollY: Math.round(window.scrollY),
        visible,
        stickyTop,
        trackX,
        runwayBottom: runwayRect ? Math.round(runwayRect.bottom) : null,
      };
    });

    for (const id of probe.visible) seenChapters.add(id);

    if (probe.stickyTop !== null && probe.stickyTop >= 68 && probe.stickyTop <= 84) {
      if (enteredPinnedX === null) enteredPinnedX = probe.trackX;
      progressedPinnedX = probe.trackX;
    }

    if (probe.runwayBottom !== null && probe.runwayBottom < 120) {
      exitedRunway = true;
      break;
    }
  }

  for (const ch of ["cake", "reveal", "sound", "reasons", "memories"]) {
    if (!seenChapters.has(ch)) {
      failures.push(`[wheel-regression] Mouse wheel never reached chapter '${ch}'`);
    }
  }
  if (enteredPinnedX === null || progressedPinnedX === null || progressedPinnedX >= enteredPinnedX - 150) {
    failures.push(
      `[wheel-regression] Pinned HorizontalMemoryJourney did not progress on real mouse wheel (${enteredPinnedX} -> ${progressedPinnedX})`
    );
  }
  if (!exitedRunway) {
    failures.push("[wheel-regression] Mouse wheel got stuck inside pinned runway and could not exit past it");
  }

  // Verify modal scroll lock still acquires & restores cleanly after Enter Site
  await page.locator('header button:has-text("Jump to")').click();
  await page.waitForTimeout(240);
  const modalLocked = await page.evaluate(() => document.body.style.overflow === "hidden");
  await page.keyboard.press("Escape");
  await page.waitForTimeout(240);
  const modalRestored = await page.evaluate(
    () => document.body.style.overflow === "" && document.documentElement.style.overflow === ""
  );
  if (!modalLocked || !modalRestored) {
    failures.push(`[wheel-regression] Modal lock lifecycle failed (${modalLocked}/${modalRestored})`);
  }

  await ctx.close();
  return {
    yAfterInitialWheel,
    chaptersReached: Array.from(seenChapters),
    enteredPinnedX,
    progressedPinnedX,
    exitedRunway,
    modalLocked,
    modalRestored,
  };
}

async function auditReducedMotion(browser, failures) {
  const ctx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    reducedMotion: "reduce",
  });
  const page = await ctx.newPage();
  await page.goto(BASE_URL, { waitUntil: "networkidle" });
  await page.keyboard.press("Space");
  await page.waitForTimeout(450);
  await page.mouse.move(640, 400);
  await page.mouse.wheel(0, 600);
  await page.waitForTimeout(200);
  const res = await page.evaluate(() => ({
    gateDismissed: !document.querySelector('[role="dialog"][aria-label="Welcome Gate for Harleen\'s Birthday"]'),
    bodyOverflow: document.body.style.overflow,
    htmlOverflow: document.documentElement.style.overflow,
    wheelScrollY: Math.round(window.scrollY),
    customCursorActive: document.documentElement.classList.contains("custom-cursor-active"),
    overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    nonPinnedMemoryJourney:
      !document.querySelector('[aria-label="Horizontal photographic memory journey"]') &&
      Boolean(document.querySelector('[aria-label="Photographic memory journey"]')),
  }));
  await ctx.close();
  if (
    !res.gateDismissed ||
    res.bodyOverflow !== "" ||
    res.htmlOverflow !== "" ||
    res.wheelScrollY < 250 ||
    res.customCursorActive ||
    res.overflowX > 0 ||
    !res.nonPinnedMemoryJourney
  ) {
    failures.push(`[reduced-motion] Check failed: ${JSON.stringify(res)}`);
  }
  return res;
}

(async () => {
  const browser = await chromium.launch({ headless: true });
  const failures = [];
  const results = [];

  for (const vp of VIEWPORTS) {
    results.push(await auditViewport(browser, vp, failures));
  }
  const notFound = await auditNotFound(browser, failures);
  const wheelRegression = await auditRealWheelScrolling(browser, failures);
  const reducedMotion = await auditReducedMotion(browser, failures);

  await browser.close();

  console.log(JSON.stringify({ results, notFound, wheelRegression, reducedMotion, failures }, null, 2));
  if (failures.length > 0) {
    console.error(`\nPlaywright verification failed with ${failures.length} issue(s).`);
    process.exit(1);
  }
})();
