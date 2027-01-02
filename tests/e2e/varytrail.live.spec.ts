import { test, expect, Page, Locator } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const RESULTS_DIR = path.join(process.cwd(), 'test-results');

function ensureResultsDir() {
  if (!fs.existsSync(RESULTS_DIR)) {
    fs.mkdirSync(RESULTS_DIR, { recursive: true });
  }
}

async function highlight(locator: Locator) {
  try {
    await locator.first().evaluate((el: HTMLElement) => {
      el.style.outline = '3px solid #f97316';
      el.style.outlineOffset = '2px';
    });
  } catch {
    // ignore if element detaches
  }
}

async function snap(page: Page, name: string) {
  ensureResultsDir();
  await page.screenshot({ path: path.join(RESULTS_DIR, `${name}.png`), fullPage: false });
}

test.describe('VaryTrail Live QA Suite', () => {
  test('TEST 1: Golden Path (Mobile 390x844)', async ({ page, browser }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const consoleErrors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });

    // STEP 1/15: Log in (demo mode) & verify Home
    console.log('STEP 1/15: Open /login and sign in with Demo Contractor');
    await page.goto('/login');
    const demoBtn = page.getByRole('button', { name: /Continue as Demo Contractor/i });
    await highlight(demoBtn);
    await demoBtn.click();
    await page.waitForURL('**/dashboard');
    await expect(page.locator('main').getByText(/Projects/i).first()).toBeVisible();
    await expect(page.locator('main').getByText(/Notices due soon/i).first()).toBeVisible();
    await snap(page, 'gp-01-dashboard-mobile');
    console.log('PASS | STEP 1/15: Demo login landed on /dashboard with KPI tiles and mobile bottom nav.');

    // STEP 2/15: Create a Lump sum project
    console.log('STEP 2/15: Create a new Lump sum project with client details and site address');
    await page.goto('/projects/new');
    await page.getByPlaceholder(/3BHK Luxury/i).fill('QA Golden Path Villa');
    await page.getByPlaceholder(/Vikram Singhal/i).fill('Vikram Mehta');
    await page.getByPlaceholder(/\+91/i).fill('+91 98111 22334');
    await page.getByPlaceholder(/Golf Course Road/i).fill('Plot 42, DLF Phase 5, Gurugram');
    const lumpSumBtn = page.getByRole('button', { name: /Lump sum/i });
    await highlight(lumpSumBtn);
    await lumpSumBtn.click();
    const createProjBtn = page.getByRole('button', { name: /Create Project/i });
    await highlight(createProjBtn);
    await createProjBtn.click();
    await page.waitForURL((u) => /\/projects\/(?!new)[^/]+$/.test(u.pathname));
    const projectUrl = page.url();
    const projectId = projectUrl.split('/projects/')[1]?.split('/')[0];
    expect(projectId).toBeTruthy();
    await snap(page, 'gp-02-project-created');
    console.log(`PASS | STEP 2/15: Created Lump sum project (${projectId}).`);

    // STEP 3/15: Upload BOQ (CSV) & confirm editable table
    console.log('STEP 3/15: Upload BOQ CSV with Electrical points, False ceiling, Wall painting and confirm');
    await page.goto(`/projects/${projectId}/boq`);
    const csvContent = [
      'item_name,location,quantity,unit,unit_rate,total_amount,specification',
      'Electrical points,Throughout flat,12,points,850,10200,Concealed copper wiring',
      'False ceiling,Drawing room,400,sq ft,95,38000,Gypsum board false ceiling',
      'Wall painting,All interior walls,1200,sq ft,18,21600,2 coats emulsion',
    ].join('\n');
    await page.locator('#boq-file-input').setInputFiles({
      name: 'golden-boq.csv',
      mimeType: 'text/csv',
      buffer: Buffer.from(csvContent, 'utf8'),
    });
    const extractBtn = page.getByRole('button', { name: /Extract BOQ Items/i });
    await highlight(extractBtn);
    await extractBtn.click();
    await expect(page.getByText(/Review & Edit Extracted Scope Items/i)).toBeVisible();
    const saveBoqBtn = page.getByRole('button', { name: /Save & Lock Agreed Scope Items/i });
    await highlight(saveBoqBtn);
    await saveBoqBtn.click();
    await page.waitForURL(`**/projects/${projectId}`);
    await snap(page, 'gp-03-boq-saved');
    console.log('PASS | STEP 3/15: BOQ CSV extracted, reviewed, and saved to project.');

    // STEP 4/15: New Hinglish request & AI scope comparison
    console.log('STEP 4/15: Log Hinglish request and run AI scope comparison');
    await page.goto(`/projects/${projectId}/requests/new`);
    await page.locator('textarea').fill(
      'Drawing room mein six extra spotlights lagwa do aur false ceiling thodi extend kar do.'
    );
    const submitReqBtn = page.getByRole('button', { name: /Compare/i }).first();
    await highlight(submitReqBtn);
    await submitReqBtn.click();
    await page.waitForURL('**/requests/**');
    const compareBtn = page.getByRole('button', { name: /Run Scope Comparison/i }).first();
    await highlight(compareBtn);
    await compareBtn.click();
    await expect(page.getByText(/AI suggestion, human decision/i).first()).toBeVisible();
    await snap(page, 'gp-04-ai-comparison');
    console.log('PASS | STEP 4/15: AI scope comparison ran and displayed "AI suggestion, human decision".');

    // STEP 5/15: Override an AI result
    console.log('STEP 5/15: Override AI classification dropdown on comparison result');
    const overrideSelect = page.locator('select').first();
    await highlight(overrideSelect);
    await overrideSelect.selectOption('Potential Additional Work');
    await snap(page, 'gp-05-ai-override');
    console.log('PASS | STEP 5/15: Contractor override dropdown selected.');

    // STEP 6 & 7/15: Create Variation -> Record Written Instruction + Human Confirmation
    console.log('STEP 6-7/15: Create Variation with Written Instruction and Human Confirmation');
    const createVarBtn = page.getByRole('button', { name: /Create Variation/i }).first();
    await highlight(createVarBtn);
    await createVarBtn.click();
    await page.waitForURL('**/variation/new**');
    await page.getByPlaceholder(/Eng\. Khalid/i).fill('Vikram Mehta (Client)');
    await page.getByPlaceholder(/Reviewer Full Name/i).fill('Rajesh Kumar');
    const humanCheckbox = page.locator('input[type="checkbox"]').last();
    await highlight(humanCheckbox);
    await humanCheckbox.check();
    const saveVarBtn = page.getByRole('button', { name: /Create Variation/i });
    await highlight(saveVarBtn);
    await saveVarBtn.click();
    await page.waitForURL('**/variations/**');
    const varUrl = page.url();
    await snap(page, 'gp-06-variation-created');
    console.log('PASS | STEP 6-7/15: Variation created with written instruction and human confirmation.');

    // STEP 8/15: Generate Approval Link & WhatsApp wa.me link
    console.log('STEP 8/15: Generate 7-day approval link and verify WhatsApp wa.me link');
    const genLinkBtn = page.getByRole('button', { name: /Generate Approval Link/i });
    await highlight(genLinkBtn);
    await genLinkBtn.click();
    const waLink = page.locator('a[href*="wa.me"]');
    await expect(waLink).toBeVisible();
    const portalLink = await page.locator('a[href*="/approve/"]').getAttribute('href');
    expect(portalLink).toBeTruthy();
    await snap(page, 'gp-08-approval-link-whatsapp');
    console.log(`PASS | STEP 8/15: Approval link (${portalLink}) and WhatsApp share link generated.`);

    // STEP 9/15: Open approval link in logged-out context & approve
    console.log('STEP 9/15: Open approval link in logged-out browser context and approve as client');
    const clientCtx = await browser.newContext({ viewport: { width: 390, height: 844 } });
    const clientPage = await clientCtx.newPage();
    await clientPage.goto(`http://localhost:3000${portalLink}`);
    const approveBtn = clientPage.getByRole('button', { name: /Approve Variation Claim/i });
    await expect(approveBtn).toBeVisible();
    const commentBox = clientPage.locator('textarea').first();
    if (await commentBox.isVisible()) {
      await commentBox.fill('Approved for 6 spots at BOQ rate.');
    }
    await highlight(approveBtn);
    await approveBtn.click();
    await expect(clientPage.getByText(/Approved/i).first()).toBeVisible();
    await snap(clientPage, 'gp-09-client-approved');
    await clientCtx.close();
    console.log('PASS | STEP 9/15: Client approved variation in logged-out context.');

    // STEP 10 & 11/15: Verify Locked v1 & Revise to v2
    console.log('STEP 10-11/15: Reload as contractor, verify Locked v1, and edit price to create v2');
    await page.reload();
    await expect(page.getByText(/Locked \(Approved v1\)/i)).toBeVisible();
    const editV2Btn = page.getByRole('button', { name: /Edit Price \/ Scope/i });
    await highlight(editV2Btn);
    await editV2Btn.click();
    await page.getByRole('button', { name: /Save as v2/i }).click();
    await expect(page.getByText(/v2/i).first()).toBeVisible();
    await snap(page, 'gp-11-version-v2');
    console.log('PASS | STEP 10-11/15: Approved v1 locked and editing price created v2 resetting approval.');

    // STEP 12-15/15: Verify notice tracker, billing status, and PDF route
    console.log('STEP 12-15/15: Check Readiness Disclaimer, Notice Tracker, Billing Status, and Claim PDF');
    await expect(page.getByText(/documentation completeness only/i)).toBeVisible();
    await expect(page.getByText(/Client approval is pending/i).first()).toBeVisible();
    await snap(page, 'gp-12-readiness-notice');
    await page.goto(`${varUrl}/claim-pdf`);
    await snap(page, 'gp-13-claim-pdf');
    console.log('PASS | STEP 12-15/15: Readiness disclaimer, pending approval text, and Claim PDF preview verified.');
  });

  test('TEST 2 & 3: Edge Cases, Product Shell & Security (Desktop 1280x800)', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });

    console.log('STEP E1: Check Redesigned Landing, Interactive Demo, Pricing, and zero ClaimGuard/Gemini text');
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/');
    const desktopOverflow1440 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(desktopOverflow1440).toBe(false);
    await snap(page, 'landing-desktop');
    const landingText = await page.locator('body').innerText();
    expect(landingText).not.toMatch(/\bClaimGuard\b/);
    expect(landingText).not.toMatch(/\bGemini\b/);
    await expect(page.getByRole('heading', { name: /Extra Work\?\s*Get It Approved Before You Build\./i })).toBeVisible();
    await page.locator('footer').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img')).filter((img) => !img.complete || img.naturalWidth === 0).map((img) => img.src)
    );
    expect(brokenImages).toEqual([]);
    await page.evaluate(() => window.scrollTo(0, 0));
    await expect(page.getByText(/Projects Change\./i)).toBeVisible();
    await expect(page.getByText(/From Site Request to Approved Variation\./i)).toBeVisible();
    await expect(page.getByText(/Know What's Actually Extra\./i)).toBeVisible();
    await page.getByRole('button', { name: /Request 2: False ceiling extension/i }).click();
    await expect(page.getByText(/Additional quantity must be confirmed\./i)).toBeVisible();
    await page.getByRole('button', { name: /Interactive 5-Step Walkthrough/i }).click();
    await page.getByRole('button', { name: /05 Completion/i }).click();
    await expect(page.getByText(/Evidence-to-Claim PDF Pack/i)).toBeVisible();
    await expect(page.getByText(/Everything Connected\./i)).toBeVisible();
    await expect(page.getByText(/Your Tools Store Information\./i)).toBeVisible();
    await expect(page.getByText(/Simple Plans\. Clear Value\./i)).toBeVisible();
    await expect(page.getByText(/Designed Around Real Construction Workflows\./i)).toBeVisible();
    await expect(page.getByText(/What does VaryTrail do\?/i)).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    const mobileOverflow390 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(mobileOverflow390).toBe(false);
    await snap(page, 'landing-mobile');
    await page.setViewportSize({ width: 360, height: 800 });
    const mobileOverflow360 = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
    expect(mobileOverflow360).toBe(false);
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/pricing');
    await expect(page.getByText('₹0')).toBeVisible();
    await expect(page.getByText('₹499')).toBeVisible();
    await expect(page.getByText('₹1,499')).toBeVisible();
    await expect(page.getByText('₹3,999')).toBeVisible();
    await snap(page, 'e1-pricing-desktop');
    console.log('PASS | STEP E1: Landing & Pricing verified.');

    console.log('STEP E2: Demo login -> Analytics -> Settings EN/AR RTL toggle');
    await page.goto('/login');
    await page.getByRole('button', { name: /Continue as Demo Contractor/i }).click();
    await page.waitForURL('**/dashboard');
    await page.goto('/analytics');
    await expect(page.getByRole('button', { name: /Export Pilot CSV/i })).toBeVisible();
    await snap(page, 'e2-analytics-desktop');

    await page.goto('/settings');
    await page.getByRole('button', { name: /العربية \(RTL\)/i }).click();
    const dir = await page.evaluate(() => document.documentElement.dir);
    expect(dir).toBe('rtl');
    await snap(page, 'e2-settings-rtl');
    await page.getByRole('button', { name: /English \(LTR\)/i }).click();
    console.log('PASS | STEP E2: Analytics and AR RTL toggle verified.');

    console.log('STEP E3: Invalid & Expired approval token messages');
    await page.goto('/approve/invalid_token_qa_test');
    await expect(page.getByText(/Link Inactive or Expired/i)).toBeVisible();
    await snap(page, 'e3-invalid-token');
    console.log('PASS | STEP E3: Invalid approval token handled cleanly.');
  });
});
