/* eslint-disable -- generated code */
const PRINCIPAL = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const TAXOPS = { name: 'Taylor Quinn', role: 'TAX_OPERATIONS' };
const ADVISOR = { name: 'Alex Morgan', role: 'ADVISOR' };
const LABELS = {
  Advisor: 'Advisor',
  'Supervising Principal': 'Supervising Principal',
  'Tax Operations': 'Tax Operations',
};
const NY = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const FL = { line1: '5 Ocean Drive', city: 'Miami', state: 'FL', postalCode: '33139' };

async function post(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), body: json };
}
async function getClient(ctx) {
  const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + ctx.clientId);
  return await res.json();
}
async function getChange(ctx) {
  const view = await getClient(ctx);
  return view.addressChanges.find((c) => c.id === ctx.changeId);
}
async function setup(ctx, stage) {
  ctx.clientId = 'C-1001';
  const before = await getClient(ctx);
  ctx.originalAddress = before.client.effectiveAddress;
  const r = await post(ctx, `/api/clients/${ctx.clientId}/address-changes`, {
    actor: ADVISOR,
    proposedAddress: NY,
  });
  ctx.assert(r.status === 201, 'could not create change: ' + JSON.stringify(r.body));
  ctx.changeId = r.body.addressChanges[0].id;
  if (stage >= 1) {
    const a = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: PRINCIPAL });
    ctx.assert(a.status === 200, 'principal approval failed');
  }
  if (stage >= 2) {
    const a = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
      actor: TAXOPS,
      reason: 'Documents missing',
    });
    ctx.assert(a.status === 200, 'refusal failed');
    ctx.reason = 'Documents missing';
  }
}
async function actAs(ctx, label) {
  await ctx.page.goto(ctx.baseUrl + '/clients/' + ctx.clientId);
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption({ label });
  ctx.viewer = label;
}
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
const taxStep = (ctx) =>
  card(ctx)
    .getByRole('list', { name: 'Progress', exact: true })
    .getByRole('listitem')
    .filter({ hasText: 'Tax Operations approval' });

async function refuseUi(ctx, reason) {
  await actAs(ctx, 'Tax Operations');
  ctx.typed = reason;
  const c = card(ctx);
  await c.getByLabel('Refusal reason', { exact: true }).fill(reason);
  await c.getByRole('button', { name: 'Refuse address change', exact: true }).click();
}

export default [
  {
    patterns: [
      'a client with an out-of-state address change waiting for Supervising Principal approval',
    ],
    run: async (ctx) => {
      await setup(ctx, 0);
    },
  },
  {
    patterns: [
      'a client with an out-of-state address change approved by a Supervising Principal',
      'a client with an out-of-state address change waiting for Tax Operations',
    ],
    run: async (ctx) => {
      await setup(ctx, 1);
    },
  },
  {
    patterns: ['a client with an out-of-state address change refused by Tax Operations'],
    run: async (ctx) => {
      await setup(ctx, 2);
    },
  },
  {
    patterns: ['a client with address changes including a refused change'],
    run: async (ctx) => {
      await setup(ctx, 2);
      const r = await post(ctx, `/api/clients/${ctx.clientId}/address-changes`, {
        actor: ADVISOR,
        proposedAddress: FL,
      });
      ctx.assert(r.status === 201, 'second change failed');
      ctx.newestId = r.body.addressChanges[0].id;
    },
  },
  {
    patterns: ['a client with an address change that is not waiting for approval'],
    run: async (ctx) => {
      ctx.clientId = 'C-1002';
      ctx.changeId = 'AC-1';
    },
  },
  {
    patterns: ['a client with a mailing address and an Advisor user acting'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await actAs(ctx, 'Advisor');
    },
  },
  {
    patterns: ['a Supervising Principal user approves the change'],
    run: async (ctx) => {
      await actAs(ctx, 'Supervising Principal');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page.getByText('Approved.').first().waitFor();
    },
  },
  {
    patterns: ["the client's mailing address stays unchanged"],
    run: async (ctx) => {
      const v = await getClient(ctx);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(ctx.originalAddress),
        'mailing address changed',
      );
    },
  },
  {
    patterns: ['the change waits for Tax Operations'],
    run: async (ctx) => {
      const c = await getChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_OPERATIONS_APPROVAL', 'status is ' + c.status);
    },
  },
  {
    patterns: ['a Tax Operations user opens the client page'],
    run: async (ctx) => {
      await actAs(ctx, 'Tax Operations');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['an Advisor user opens the client page'],
    run: async (ctx) => {
      await actAs(ctx, 'Advisor');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the change card shows the principal approval as done'],
    run: async (ctx) => {
      const step = card(ctx)
        .getByRole('list', { name: 'Progress', exact: true })
        .getByRole('listitem')
        .filter({ hasText: 'Principal approval' });
      const cls = await step.getAttribute('class');
      ctx.assert(/is-done/.test(cls), 'principal approval step is not done');
    },
  },
  {
    patterns: [
      'the card shows Tax Operations as the current waiting step with a caption for the viewer',
      'the change card shows Tax Operations as the current waiting step with a caption for the viewer',
    ],
    run: async (ctx) => {
      const step = taxStep(ctx);
      ctx.assert(
        (await step.getAttribute('aria-current')) === 'step',
        'Tax Operations is not the current step',
      );
      const caption = (await step.locator('.step-caption').innerText()).trim();
      ctx.assert(caption.length > 0, 'no caption');
      if (ctx.viewer !== 'Tax Operations')
        ctx.assert(/Tax Operations/i.test(caption), 'caption: ' + caption);
    },
  },
  {
    patterns: ['the change history is read'],
    run: async (ctx) => {
      ctx.change = await getChange(ctx);
    },
  },
  {
    patterns: [
      "the history shows the principal's approval with the principal's name, role and time",
    ],
    run: async (ctx) => {
      const e = ctx.change.history.find(
        (h) => h.action === 'Approved' && h.role === 'SUPERVISING_PRINCIPAL',
      );
      ctx.assert(e && e.actor === PRINCIPAL.name && e.at, 'principal approval missing in history');
    },
  },
  {
    patterns: ['earlier history entries are unchanged'],
    run: async (ctx) => {
      const h = ctx.change.history;
      ctx.assert(
        h[0].action === 'Address change requested' && h[0].actor === ADVISOR.name,
        'first entry changed',
      );
      ctx.assert(
        h[1].action === 'Sent for approval' && h[1].role === 'SYSTEM',
        'second entry changed',
      );
      ctx.assert(h[2] && h[2].action === 'Approved', 'principal approval entry changed');
    },
  },
  {
    patterns: ['a user opens the client list'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['the client row shows the client as waiting for approval'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: ctx.clientId });
      await row.waitFor();
      const t = await row.innerText();
      ctx.assert(/awaiting approval|waiting/i.test(t), 'row text: ' + t);
    },
  },
  {
    patterns: ['the summary counts the change as waiting for approval'],
    run: async (ctx) => {
      const item = ctx.page.locator('dl').filter({ hasText: 'Address changes to approve' }).first();
      const t = await item.textContent();
      ctx.assert(/Address changes to approve\s*[\n ]*[1-9]/.test(t), 'summary: ' + t);
    },
  },
  {
    patterns: ['a user uses the waiting-only filter on the client list'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
    },
  },
  {
    patterns: ['the client is shown in the filtered list'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: ctx.clientId });
      await row.waitFor({ state: 'visible' });
    },
  },
  {
    patterns: ['the Advisor user submits a valid address in the same state'],
    run: async (ctx) => {
      const p = ctx.page;
      await p.getByLabel('Street address', { exact: true }).fill('99 Elm Street');
      await p.getByLabel('City', { exact: true }).fill('Newark');
      await p.getByLabel('State', { exact: true }).selectOption('NJ');
      await p.getByLabel('ZIP code', { exact: true }).fill('07102');
      await p.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await p.getByText('The new address is effective.').waitFor();
    },
  },
  {
    patterns: ['the new address is effective at once'],
    run: async (ctx) => {
      const v = await getClient(ctx);
      ctx.assert(v.client.effectiveAddress.line1 === '99 Elm Street', 'address not effective');
      ctx.assert(v.addressChanges[0].status === 'EFFECTIVE', 'change not effective');
    },
  },
  {
    patterns: ['the change has no approval step'],
    run: async (ctx) => {
      const v = await getClient(ctx);
      const id = v.addressChanges[0].id;
      const c = ctx.page.getByRole('article', { name: `Address change ${id}`, exact: true });
      const n = await c
        .getByRole('listitem')
        .filter({ hasText: /approval/i })
        .filter({ hasText: /Principal|Tax Operations/ })
        .count();
      ctx.assert(n === 0, 'approval steps shown');
    },
  },
  {
    patterns: ['any page is open'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['a user looks at the acting-as picker in the top bar'],
    run: async (ctx) => {
      ctx.picker = ctx.page.getByLabel('Acting as', { exact: true });
      await ctx.picker.waitFor();
    },
  },
  {
    patterns: ['the picker offers Tax Operations alongside the existing roles'],
    run: async (ctx) => {
      const opts = (await ctx.picker.locator('option').allInnerTexts()).map((s) => s.trim());
      for (const r of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations']) {
        ctx.assert(opts.includes(r), `picker lacks ${r}: ${opts.join(', ')}`);
      }
    },
  },
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await actAs(ctx, 'Tax Operations');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page.getByText('Approved.').first().waitFor();
    },
  },
  {
    patterns: ['the change is approved'],
    run: async (ctx) => {
      const c = await getChange(ctx);
      ctx.assert(c.status === 'EFFECTIVE', 'status is ' + c.status);
      ctx.assert(
        c.history.some((h) => h.action === 'Approved' && h.role === 'TAX_OPERATIONS'),
        'no tax ops approval',
      );
    },
  },
  {
    patterns: ["the client's mailing address becomes the proposed address"],
    run: async (ctx) => {
      const t = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(t.includes(NY.line1) && t.includes(NY.city), 'address shown: ' + t);
    },
  },
  {
    patterns: ['a toast and a notice confirm the new address is now effective'],
    run: async (ctx) => {
      const notice = ctx.page.locator('.notice');
      await notice
        .filter({ hasText: /effective/i })
        .first()
        .waitFor();
      const toast = ctx.page.locator('.toasts');
      ctx.assert((await toast.innerText()).trim().length > 0, 'no toast');
    },
  },
  {
    patterns: ['a Tax Operations user approves the change and the change history is read'],
    run: async (ctx) => {
      await actAs(ctx, 'Tax Operations');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page.getByText('Approved.').first().waitFor();
      ctx.change = await getChange(ctx);
    },
  },
  {
    patterns: [
      "the history records the Tax Operations approval after the principal's approval with the person's name, role and time",
    ],
    run: async (ctx) => {
      const h = ctx.change.history;
      const p = h.findIndex((e) => e.action === 'Approved' && e.role === 'SUPERVISING_PRINCIPAL');
      const t = h.findIndex((e) => e.action === 'Approved' && e.role === 'TAX_OPERATIONS');
      ctx.assert(p >= 0 && t > p, 'tax ops approval not after principal approval');
      ctx.assert(h[t].actor === TAXOPS.name && h[t].at, 'name/time missing');
    },
  },
  {
    patterns: [
      'a Tax Operations user with the same name as the approving Supervising Principal tries to approve the change',
    ],
    run: async (ctx) => {
      ctx.result = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
        actor: { name: PRINCIPAL.name, role: 'TAX_OPERATIONS' },
      });
    },
  },
  {
    patterns: ['the approval is refused'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        'status ' + ctx.result.status,
      );
    },
  },
  {
    patterns: ['a message says the two approvals must come from different people'],
    run: async (ctx) => {
      const m = ctx.result.body && ctx.result.body.error && ctx.result.body.error.message;
      ctx.assert(/different people/i.test(m || ''), 'message: ' + m);
    },
  },
  {
    patterns: ['a user who is not acting as Tax Operations tries to approve the change'],
    run: async (ctx) => {
      ctx.result = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
        actor: ADVISOR,
      });
    },
  },
  {
    patterns: ['the approval is refused and the change stays waiting for Tax Operations'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        'status ' + ctx.result.status,
      );
      const c = await getChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_OPERATIONS_APPROVAL', 'status is ' + c.status);
    },
  },
  {
    patterns: ['a user who is not acting as Tax Operations views the change card'],
    run: async (ctx) => {
      await actAs(ctx, 'Advisor');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the approve option is hidden'],
    run: async (ctx) => {
      const n = await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count();
      ctx.assert(n === 0, 'approve button is shown');
    },
  },
  {
    patterns: ['a note says the change is waiting for Tax Operations'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(/waiting for Tax Operations/i.test(t), 'no waiting note');
    },
  },
  {
    patterns: ['a Tax Operations user tries to approve the change'],
    run: async (ctx) => {
      ctx.result = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
        actor: TAXOPS,
      });
    },
  },
  {
    patterns: ['a Tax Operations user refuses the change with a reason'],
    run: async (ctx) => {
      await refuseUi(ctx, 'Tax documents are incomplete');
      await ctx.page.getByText('Refused.').first().waitFor();
    },
  },
  {
    patterns: ['the change is refused'],
    run: async (ctx) => {
      const c = await getChange(ctx);
      ctx.assert(c.status === 'REFUSED', 'status is ' + c.status);
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse the change with no reason'],
    run: async (ctx) => {
      ctx.refuseRequests = 0;
      ctx.page.on('request', (r) => {
        if (/\/refuse$/.test(r.url())) ctx.refuseRequests++;
      });
      await refuseUi(ctx, '');
    },
  },
  {
    patterns: ['a message shows next to the reason field'],
    run: async (ctx) => {
      const err = card(ctx).locator('.field-error');
      await err.waitFor();
      ctx.assert((await err.innerText()).trim().length > 0, 'empty message');
    },
  },
  {
    patterns: ['no refusal is sent and the change stays waiting for Tax Operations'],
    run: async (ctx) => {
      ctx.assert(ctx.refuseRequests === 0, 'a refusal request was sent');
      const c = await getChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_OPERATIONS_APPROVAL', 'status is ' + c.status);
    },
  },
  {
    patterns: [
      'a Tax Operations user tries to refuse the change with a reason longer than 200 characters',
    ],
    run: async (ctx) => {
      await refuseUi(ctx, 'x'.repeat(201));
    },
  },
  {
    patterns: ['the refusal is refused with a message saying the reason is too long'],
    run: async (ctx) => {
      const err = card(ctx).locator('.field-error');
      await err.waitFor();
      ctx.assert(/too long/i.test(await err.innerText()), 'message: ' + (await err.innerText()));
      const c = await getChange(ctx);
      ctx.assert(c.status !== 'REFUSED', 'change was refused');
    },
  },
  {
    patterns: ['the typed reason stays in the field'],
    run: async (ctx) => {
      const v = await card(ctx).getByLabel('Refusal reason', { exact: true }).inputValue();
      ctx.assert(v === ctx.typed, 'reason not kept');
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse the change and the refusal fails'],
    run: async (ctx) => {
      await ctx.page.route('**/api/address-changes/*/refuse', (route) =>
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({
            error: { code: 'INTERNAL', message: 'Something went wrong. Try again.' },
          }),
        }),
      );
      await refuseUi(ctx, 'Not acceptable');
      await card(ctx).getByRole('alert').waitFor();
    },
  },
  {
    patterns: ['the form keeps what was typed'],
    run: async (ctx) => {
      const v = await card(ctx).getByLabel('Refusal reason', { exact: true }).inputValue();
      ctx.assert(v === ctx.typed, 'reason not kept: ' + v);
    },
  },
  {
    patterns: ['the change is marked as refused rather than approved'],
    run: async (ctx) => {
      const c = await getChange(ctx);
      ctx.assert(c.status === 'REFUSED', 'status is ' + c.status);
      ctx.assert(
        !c.history.some((h) => h.action === 'Approved' && h.role === 'TAX_OPERATIONS'),
        'approved by tax ops',
      );
      const t = await card(ctx).locator('header').first().innerText();
      ctx.assert(/refused/i.test(t), 'badge: ' + t);
    },
  },
  {
    patterns: ['the change can no longer be approved'],
    run: async (ctx) => {
      const n = await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count();
      ctx.assert(n === 0, 'approve button still shown');
      const r = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: TAXOPS });
      ctx.assert(r.status >= 400 && r.status < 500, 'approval accepted: ' + r.status);
    },
  },
  {
    patterns: [
      'a Tax Operations user refuses the change with a reason and the change history is read',
    ],
    run: async (ctx) => {
      await refuseUi(ctx, 'Tax documents are incomplete');
      await ctx.page.getByText('Refused.').first().waitFor();
      ctx.reason = ctx.typed;
      ctx.change = await getChange(ctx);
    },
  },
  {
    patterns: [
      "the history records the refusal after the principal's approval with the reason and the person's name, role and time",
    ],
    run: async (ctx) => {
      const h = ctx.change.history;
      const p = h.findIndex((e) => e.action === 'Approved' && e.role === 'SUPERVISING_PRINCIPAL');
      const r = h.findIndex((e) => e.action === 'Refused');
      ctx.assert(p >= 0 && r > p, 'refusal not after principal approval');
      ctx.assert(h[r].detail.includes(ctx.reason), 'reason missing');
      ctx.assert(
        h[r].actor === TAXOPS.name && h[r].role === 'TAX_OPERATIONS' && h[r].at,
        'who/when missing',
      );
    },
  },
  {
    patterns: ['the refused change card shows the refusal reason with who refused it and when'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(t.includes(ctx.reason), 'reason missing');
      ctx.assert(t.includes(TAXOPS.name), 'refuser missing');
      const time = await card(ctx)
        .locator('p.meta')
        .filter({ hasText: TAXOPS.name })
        .first()
        .innerText();
      ctx.assert(/\d/.test(time), 'time missing: ' + time);
    },
  },
  {
    patterns: ['the change history shows the refusal reason with who refused it and when'],
    run: async (ctx) => {
      const entry = card(ctx)
        .getByRole('region', { name: 'History', exact: true })
        .getByRole('listitem')
        .filter({ hasText: 'Refused' });
      const t = await entry.innerText();
      ctx.assert(t.includes(ctx.reason) && t.includes(TAXOPS.name), 'history entry: ' + t);
      ctx.assert((await entry.locator('time').count()) > 0, 'no time');
    },
  },
  {
    patterns: ['an Advisor user submits a fresh address change for the client'],
    run: async (ctx) => {
      await actAs(ctx, 'Advisor');
      const p = ctx.page;
      await p
        .getByLabel('Street address', { exact: true })
        .waitFor({ timeout: 5000 })
        .catch(() => {});
      ctx.formOpen = await p.getByLabel('Street address', { exact: true }).count();
      await p.getByLabel('Street address', { exact: true }).fill(FL.line1);
      await p.getByLabel('City', { exact: true }).fill(FL.city);
      await p.getByLabel('State', { exact: true }).selectOption(FL.state);
      await p.getByLabel('ZIP code', { exact: true }).fill(FL.postalCode);
      await p.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await p
        .getByText(/submitted/i)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the change form is open again and the fresh change is sent'],
    run: async (ctx) => {
      ctx.assert(ctx.formOpen > 0, 'change form was not open');
      const v = await getClient(ctx);
      ctx.assert(
        v.addressChanges.length === 2 && v.addressChanges[0].id !== ctx.changeId,
        'fresh change not sent',
      );
    },
  },
  {
    patterns: ['the refused change stays on the page'],
    run: async (ctx) => {
      await card(ctx).waitFor();
      ctx.assert(
        /refused/i.test(await card(ctx).innerText()),
        'refused change not shown as refused',
      );
    },
  },
  {
    patterns: ['the client is not shown as waiting for approval for the refused change'],
    run: async (ctx) => {
      const t = await card(ctx).locator('header').first().innerText();
      ctx.assert(!/awaiting approval/i.test(t), 'refused change shown as waiting');
      ctx.assert(
        !(await card(ctx).locator('.approval').count()),
        'refused card has approval section',
      );
    },
  },
  {
    patterns: ['the refused change stays in the address change history newest first'],
    run: async (ctx) => {
      const ids = await ctx.page
        .getByRole('region', { name: 'Address changes', exact: true })
        .getByRole('article')
        .evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')));
      ctx.assert(ids.length === 2, 'cards: ' + ids.join(','));
      ctx.assert(
        ids[0] === `Address change ${ctx.newestId}` && ids[1] === `Address change ${ctx.changeId}`,
        'order: ' + ids.join(','),
      );
      ctx.assert(/refused/i.test(await card(ctx).innerText()), 'not refused');
    },
  },
  {
    patterns: ['the refused change cannot be changed afterwards'],
    run: async (ctx) => {
      for (const actor of [TAXOPS, PRINCIPAL]) {
        const a = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor });
        ctx.assert(a.status >= 400, 'approve accepted');
      }
      const r = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: TAXOPS,
        reason: 'again',
      });
      ctx.assert(r.status >= 400, 'refuse accepted again');
      const c = await getChange(ctx);
      ctx.assert(c.status === 'REFUSED', 'status is ' + c.status);
    },
  },
];
