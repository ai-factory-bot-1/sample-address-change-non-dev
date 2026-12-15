/* eslint-disable -- generated code */
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX_OPERATIONS: { name: 'Taylor Chen', role: 'TAX_OPERATIONS' },
};
const LABELS = {
  ADVISOR: 'Advisor',
  SUPERVISING_PRINCIPAL: 'Supervising Principal',
  OPERATIONS: 'Operations',
  TAX_OPERATIONS: 'Tax Operations',
};
const CLIENT = 'C-1001';
const OLD_ADDR = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const NEW_ADDR = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const NEW_ADDR2 = { line1: '77 Mass Ave', city: 'Boston', state: 'MA', postalCode: '02139' };

async function post(ctx, path, data) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data });
  let body = null;
  try {
    body = await res.json();
  } catch {}
  return { status: res.status(), body };
}
async function getClient(ctx) {
  const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + CLIENT);
  return await res.json();
}
async function propose(ctx, extra = {}) {
  const r = await post(ctx, `/api/clients/${CLIENT}/address-changes`, {
    actor: USERS.ADVISOR,
    proposedAddress: NEW_ADDR,
    requestedFor: 'Jordan Lee',
    channel: 'PHONE',
    phoneConfirmed: false,
    ...extra,
  });
  const latest = r.body && r.body.addressChanges && r.body.addressChanges[0];
  if (latest) ctx.changeId = latest.id;
  return r;
}
async function principalApprove(ctx, actor = USERS.SUPERVISING_PRINCIPAL) {
  return post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor });
}
async function visit(ctx, path, role) {
  await ctx.page.goto(ctx.baseUrl + '/');
  await ctx.page.evaluate((r) => window.localStorage.setItem('advisor-workstation.role', r), role);
  await ctx.page.goto(ctx.baseUrl + path);
  ctx.role = role;
}
async function openClient(ctx, role) {
  await visit(ctx, '/clients/' + CLIENT, role);
  await ctx.page.getByRole('heading', { name: 'Address changes', exact: true }).waitFor();
}
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
const history = (ctx) => card(ctx).getByRole('region', { name: 'History', exact: true });
const historyItems = (ctx) => history(ctx).getByRole('listitem');
async function fillForm(ctx, o = {}) {
  const p = ctx.page;
  const a = o.address || NEW_ADDR;
  await p.getByLabel('Street address', { exact: true }).fill(a.line1);
  await p.getByLabel('City', { exact: true }).fill(a.city);
  await p.getByLabel('State', { exact: true }).selectOption(a.state);
  await p.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  if (o.who !== false)
    await p.getByLabel('Who asked for the change', { exact: true }).fill(o.who || 'Jordan Lee');
  if (o.channel !== false)
    await p
      .getByLabel('How the request arrived', { exact: true })
      .selectOption({ label: o.channel || 'Phone' });
}
async function submitForm(ctx) {
  await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
}
async function toTaxWaiting(ctx) {
  await propose(ctx);
  await principalApprove(ctx);
}
async function approveClick(ctx) {
  await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
}
async function selectRole(ctx, role) {
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption({ label: LABELS[role] });
}
function refused(ctx, r, msg) {
  ctx.assert(
    r.status >= 400 && r.status < 500,
    `${msg}: expected a refusal, got status ${r.status}`,
  );
  ctx.assert(
    r.body && r.body.error && r.body.error.message,
    'a reason for the refusal should be given',
  );
}
async function changeStatus(ctx) {
  const v = await getClient(ctx);
  return v.addressChanges.find((c) => c.id === ctx.changeId);
}
async function openPalette(ctx) {
  await ctx.page
    .getByRole('button', { name: /Search/ })
    .first()
    .click();
}

export default [
  // ---- roles
  {
    patterns: ['A user opens any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['a Tax Operations user looks at the Acting as picker in the top bar'],
    run: async (ctx) => {
      ctx.options = await ctx.page
        .getByLabel('Acting as', { exact: true })
        .locator('option')
        .allTextContents();
    },
  },
  {
    patterns: [
      'Tax Operations is shown as a fourth choice alongside Advisor, Supervising Principal and Operations',
    ],
    run: async (ctx) => {
      const o = ctx.options.map((s) => s.trim());
      for (const l of Object.values(LABELS)) ctx.assert(o.includes(l), `Missing choice ${l}`);
      ctx.assert(o.length === 4, 'Expected four choices');
    },
  },
  {
    patterns: ['A user is acting as Tax Operations'],
    run: async (ctx) => {
      await visit(ctx, '/clients', 'TAX_OPERATIONS');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['the top bar is shown'],
    run: async (ctx) => {
      await ctx.page.locator('header.topbar').waitFor();
    },
  },
  {
    patterns: ["the Tax Operations user's name and initials are shown in the top bar"],
    run: async (ctx) => {
      const t = await ctx.page.locator('header.topbar').textContent();
      ctx.assert(t.includes('Taylor Chen'), 'name not shown');
      ctx.assert(t.includes('TC'), 'initials not shown');
    },
  },
  {
    patterns: ['A user acting as Advisor chooses Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await visit(ctx, '/clients', 'ADVISOR');
      await selectRole(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the app is visited again'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['Tax Operations is still the acting role'],
    run: async (ctx) => {
      const v = await ctx.page.getByLabel('Acting as', { exact: true }).inputValue();
      ctx.assert(v === 'TAX_OPERATIONS', 'Tax Operations not restored');
      ctx.assert(
        (await ctx.page.locator('header.topbar').textContent()).includes('Taylor Chen'),
        'user not shown',
      );
    },
  },
  {
    patterns: ['A client page with a change waiting for Tax Operations is open as Advisor'],
    run: async (ctx) => {
      await toTaxWaiting(ctx);
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the user switches the Acting as picker to Tax Operations'],
    run: async (ctx) => {
      await ctx.page.evaluate(() => {
        window.__noReload = true;
      });
      await selectRole(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: [
      'the page updates without a reload to show the actions and locked notes that suit Tax Operations',
    ],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor();
      ctx.assert(await ctx.page.evaluate(() => window.__noReload === true), 'page was reloaded');
      const form = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      ctx.assert(
        (await form.locator('.locked').count()) === 1,
        'expected a locked note on the change form',
      );
    },
  },
  {
    patterns: ['A Tax Operations user opens a client page'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the Tax Operations user tries to propose an address change'],
    run: async (ctx) => {
      ctx.before = await getClient(ctx);
      ctx.result = await propose(ctx, { actor: USERS.TAX_OPERATIONS });
    },
  },
  {
    patterns: ['the change is not saved and a refusal is shown'],
    run: async (ctx) => {
      refused(ctx, ctx.result, 'proposal by Tax Operations');
      const after = await getClient(ctx);
      ctx.assert(
        after.addressChanges.length === ctx.before.addressChanges.length,
        'change was saved',
      );
      const form = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      ctx.assert((await form.locator('.locked').count()) === 1, 'no refusal note shown');
    },
  },
  // ---- proposing
  {
    patterns: ['An Advisor opens a client who lives in one state'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the Advisor submits a new mailing address in a different state'],
    run: async (ctx) => {
      await fillForm(ctx);
      await submitForm(ctx);
      ctx.changeId = 'AC-2';
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      'the change is held for approval, the current address stays effective, and the two tax documents are flagged for review',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      ctx.assert(/Awaiting approval/.test(await c.textContent()), 'change not held');
      const addr = await ctx.page.getByTestId('effective-address').textContent();
      ctx.assert(addr.includes('Princeton') && addr.includes('NJ'), 'current address changed');
      ctx.assert((await c.locator('.doc-list li').count()) === 2, 'expected two flagged documents');
    },
  },
  {
    patterns: ['An Advisor proposes an out-of-state address change'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await fillForm(ctx, { who: false, channel: false });
    },
  },
  {
    patterns: ['the Advisor records who asked for the change and how it reached the firm'],
    run: async (ctx) => {
      ctx.channelOptions = (
        await ctx.page
          .getByLabel('How the request arrived', { exact: true })
          .locator('option')
          .allTextContents()
      ).map((s) => s.trim());
      await ctx.page.getByLabel('Who asked for the change', { exact: true }).fill('Jordan Lee');
      await ctx.page
        .getByLabel('How the request arrived', { exact: true })
        .selectOption({ label: 'Signed form' });
      await submitForm(ctx);
      ctx.changeId = 'AC-2';
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      'who asked and how it reached the firm are recorded, chosen from phone, signed form, client portal or email',
    ],
    run: async (ctx) => {
      for (const l of ['Phone', 'Signed form', 'Client portal', 'Email'])
        ctx.assert(ctx.channelOptions.includes(l), `Missing channel ${l}`);
      const t = await card(ctx).textContent();
      ctx.assert(
        t.includes('Jordan Lee') && t.includes('Signed form'),
        'source not recorded on the change',
      );
      const ch = await changeStatus(ctx);
      ctx.assert(
        ch.requestedFor === 'Jordan Lee' && ch.channel === 'SIGNED_FORM',
        'source not saved',
      );
    },
  },
  {
    patterns: ['An Advisor proposes an out-of-state address change that arrived by email alone'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await fillForm(ctx, { channel: 'Email' });
    },
  },
  {
    patterns: ['the Advisor has not confirmed it with the client by phone'],
    run: async (ctx) => {
      await submitForm(ctx);
      await ctx.page.waitForTimeout(500);
    },
  },
  {
    patterns: ['the change is not sent for approval'],
    run: async (ctx) => {
      const v = await getClient(ctx);
      ctx.assert(
        !v.addressChanges.some((c) => c.status.startsWith('PENDING')),
        'change was sent for approval',
      );
    },
  },
  {
    patterns: ['the Advisor confirms it with the client by phone'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Confirmed with the client by phone', { exact: true }).check();
      await submitForm(ctx);
      ctx.changeId = 'AC-2';
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the change is sent for approval and the phone confirmation is recorded'],
    run: async (ctx) => {
      const ch = await changeStatus(ctx);
      ctx.assert(ch.status === 'PENDING_PRINCIPAL_APPROVAL', 'not sent for approval');
      ctx.assert(ch.phoneConfirmed === true, 'phone confirmation not recorded');
      ctx.assert(/phone/i.test(await card(ctx).textContent()), 'confirmation not shown');
    },
  },
  {
    patterns: ['An Advisor is completing an out-of-state address change'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await fillForm(ctx);
    },
  },
  { patterns: ['the Advisor looks at the change before submitting it'], run: async () => {} },
  {
    patterns: [
      'the change shows that it waits for the Supervising Principal and then for Tax Operations before it takes effect',
    ],
    run: async (ctx) => {
      const t = await ctx.page.locator('.route-hint').textContent();
      const sp = t.indexOf('Supervising Principal');
      const tax = t.indexOf('Tax Operations');
      ctx.assert(sp >= 0 && tax > sp, 'both approvals not shown in order');
    },
  },
  // ---- approvals
  {
    patterns: ['An out-of-state change is waiting for the Supervising Principal'],
    run: async (ctx) => {
      await propose(ctx);
      await openClient(ctx, 'ADVISOR');
      ctx.waitingFor = 'Supervising Principal';
    },
  },
  {
    patterns: ['a Supervising Principal views the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'SUPERVISING_PRINCIPAL');
    },
  },
  {
    patterns: ['the approve action is shown to the Supervising Principal'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor();
    },
  },
  {
    patterns: ['a user acting as another role views the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: [
      'no approve action is shown and a locked note says the change is waiting for the Supervising Principal',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      await c.waitFor();
      ctx.assert(
        (await c.getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
          0,
        'approve shown',
      );
      const t = await c.locator('.locked').textContent();
      ctx.assert(
        /Supervising Principal/.test(t),
        'locked note does not name the Supervising Principal',
      );
    },
  },
  {
    patterns: ['the Supervising Principal approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'SUPERVISING_PRINCIPAL');
      ctx.earlier = await historyItems(ctx).allTextContents();
      await approveClick(ctx);
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor({ state: 'detached' });
    },
  },
  {
    patterns: [
      "the change moves to waiting for Tax Operations, the new address stays out of effect, and a history entry with the approver's name, role and time is appended while earlier entries stay unchanged",
    ],
    run: async (ctx) => {
      const ch = await changeStatus(ctx);
      ctx.assert(ch.status === 'PENDING_TAX_APPROVAL', 'not waiting for Tax Operations');
      const addr = await ctx.page.getByTestId('effective-address').textContent();
      ctx.assert(addr.includes('Princeton'), 'new address took effect');
      const items = await historyItems(ctx).allTextContents();
      ctx.assert(items.length === ctx.earlier.length + 1, 'one history entry should be appended');
      ctx.earlier.forEach((t, i) => ctx.assert(items[i] === t, 'earlier history entry changed'));
      const last = items[items.length - 1];
      ctx.assert(
        last.includes('Priya Shah') && last.includes('Supervising Principal'),
        'approver name/role missing',
      );
      ctx.assert((await historyItems(ctx).last().locator('time').count()) === 1, 'time missing');
    },
  },
  {
    patterns: ['An out-of-state change is shown'],
    run: async (ctx) => {
      await propose(ctx);
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the change is waiting for the Supervising Principal'],
    run: async (ctx) => {
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the card shows the Supervising Principal approval as the current step'],
    run: async (ctx) => {
      const cur = card(ctx)
        .getByRole('list', { name: 'Progress', exact: true })
        .locator('[aria-current="step"]');
      ctx.assert(
        /Principal/.test(await cur.textContent()),
        'current step is not the principal approval',
      );
    },
  },
  {
    patterns: ['the change is waiting for Tax Operations'],
    run: async (ctx) => {
      await principalApprove(ctx);
      await openClient(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the card shows the Tax Operations approval as the current step'],
    run: async (ctx) => {
      const cur = card(ctx)
        .getByRole('list', { name: 'Progress', exact: true })
        .locator('[aria-current="step"]');
      ctx.assert(
        /Tax Operations/.test(await cur.textContent()),
        'current step is not the Tax Operations approval',
      );
    },
  },
  {
    patterns: [
      'An out-of-state change was proposed for an email-sourced request with a phone confirmation',
    ],
    run: async (ctx) => {
      await propose(ctx, { requestedFor: 'Pat Doe', channel: 'EMAIL', phoneConfirmed: true });
    },
  },
  {
    patterns: ['an Advisor views the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      'the card and its history show who asked for the change, how it reached the firm, and the phone confirmation',
    ],
    run: async (ctx) => {
      const c = await card(ctx).textContent();
      ctx.assert(
        c.includes('Pat Doe') && c.includes('Email') && /phone/i.test(c),
        'card is missing provenance',
      );
      const h = await history(ctx).textContent();
      ctx.assert(
        h.includes('Pat Doe') && h.includes('Email') && /phone/i.test(h),
        'history is missing provenance',
      );
    },
  },
  // ---- one waiting change
  {
    patterns: ['A client has an address change waiting for approval'],
    run: async (ctx) => {
      await propose(ctx);
    },
  },
  {
    patterns: ['an Advisor tries to propose another address change for that client'],
    run: async (ctx) => {
      ctx.result = await propose(ctx, { proposedAddress: NEW_ADDR2 });
      ctx.waitingId = ctx.waitingId || ctx.changeId;
    },
  },
  {
    patterns: ['the second proposal is refused and the waiting change stays waiting'],
    run: async (ctx) => {
      refused(ctx, ctx.result, 'second proposal');
      const v = await getClient(ctx);
      ctx.assert(v.addressChanges.length === 1, 'a second change was saved');
      ctx.assert(
        v.addressChanges[0].status === 'PENDING_PRINCIPAL_APPROVAL',
        'waiting change no longer waiting',
      );
    },
  },
  {
    patterns: ['that waiting change is waiting for Tax Operations'],
    run: async (ctx) => {
      const v = await getClient(ctx);
      ctx.changeId = v.addressChanges.find((c) => c.status.startsWith('PENDING')).id;
      await principalApprove(ctx);
    },
  },
  {
    patterns: ['the second proposal is also refused'],
    run: async (ctx) => {
      refused(ctx, ctx.result, 'second proposal');
      const v = await getClient(ctx);
      ctx.assert(v.addressChanges.length === 1, 'a second change was saved');
      ctx.assert(
        v.addressChanges.some((c) => c.status === 'PENDING_TAX_APPROVAL'),
        'waiting change lost',
      );
    },
  },
  // ---- client list
  {
    patterns: ['A client has a change waiting for either approval'],
    run: async (ctx) => {
      await propose(ctx);
    },
  },
  {
    patterns: ["A client's change has taken effect or has been refused"],
    run: async (ctx) => {
      await toTaxWaiting(ctx);
      const r = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: USERS.TAX_OPERATIONS,
        reason: 'Documents missing',
      });
      ctx.assert(r.status === 200, 'setup: refusal failed');
    },
  },
  {
    patterns: ['the client list is shown'],
    run: async (ctx) => {
      await visit(ctx, '/clients', 'ADVISOR');
      await ctx.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
      await ctx.page.getByRole('row', { name: /Jordan Lee/ }).waitFor();
    },
  },
  {
    patterns: [
      'the client shows a pending status, the summary count includes the change, and the awaiting-approval filter shows the client',
    ],
    run: async (ctx) => {
      const p = ctx.page;
      ctx.assert(
        /Awaiting approval/.test(await p.getByRole('row', { name: /Jordan Lee/ }).textContent()),
        'no pending status',
      );
      const fig = await p
        .locator('.stat')
        .filter({ hasText: 'Address changes to approve' })
        .locator('.figure')
        .textContent();
      ctx.assert(fig.trim() === '1', `summary count is ${fig}`);
      await p
        .getByRole('group', { name: 'Show', exact: true })
        .getByRole('button', { name: /^To approve/ })
        .click();
      ctx.assert(
        (await p.getByRole('row', { name: /Jordan Lee/ }).count()) === 1,
        'filter does not show the client',
      );
    },
  },
  {
    patterns: [
      'the client shows no pending status, the summary count excludes the change, and the awaiting-approval filter does not show the client',
    ],
    run: async (ctx) => {
      const p = ctx.page;
      ctx.assert(
        !/Awaiting approval/.test(await p.getByRole('row', { name: /Jordan Lee/ }).textContent()),
        'pending status shown',
      );
      const fig = await p
        .locator('.stat')
        .filter({ hasText: 'Address changes to approve' })
        .locator('.figure')
        .textContent();
      ctx.assert(fig.trim() === '0', `summary count is ${fig}`);
      await p
        .getByRole('group', { name: 'Show', exact: true })
        .getByRole('button', { name: /^To approve/ })
        .click();
      ctx.assert(
        (await p.getByRole('row', { name: /Jordan Lee/ }).count()) === 0,
        'filter shows the client',
      );
    },
  },
  {
    patterns: ['the client appears in search results'],
    run: async (ctx) => {
      await visit(ctx, '/clients', 'ADVISOR');
      await openPalette(ctx);
      await ctx.page
        .getByRole('combobox', { name: 'Search clients and applications', exact: true })
        .fill('Jordan Lee');
      await ctx.page.getByRole('option', { name: /Jordan Lee/ }).waitFor();
    },
  },
  {
    patterns: ['the client result shows a waiting mark'],
    run: async (ctx) => {
      const n = await ctx.page
        .getByRole('option', { name: /Jordan Lee/ })
        .locator('.dot')
        .count();
      ctx.assert(n === 1, 'no waiting mark on the result');
    },
  },
  // ---- Tax Operations
  {
    patterns: ['An out-of-state change is waiting for Tax Operations'],
    run: async (ctx) => {
      await toTaxWaiting(ctx);
      ctx.waitingFor = 'Tax Operations';
    },
  },
  {
    patterns: ['a Tax Operations user views the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      'the old and new address, the flagged tax documents and the history are shown, and the approve action is shown to Tax Operations',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      const t = await c.textContent();
      ctx.assert(
        t.includes('41 Nassau Street') && t.includes(NEW_ADDR.line1),
        'old/new address not shown',
      );
      ctx.assert((await c.locator('.doc-list li').count()) === 2, 'flagged documents not shown');
      await history(ctx).waitFor();
      await c.getByRole('button', { name: 'Approve address change', exact: true }).waitFor();
    },
  },
  {
    patterns: [
      'no approve action is shown and a locked note says the change is waiting for Tax Operations',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      await c.waitFor();
      ctx.assert(
        (await c.getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
          0,
        'approve shown',
      );
      const t = await c.locator('.locked').textContent();
      ctx.assert(/Tax Operations/.test(t), 'locked note does not name Tax Operations');
    },
  },
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      ctx.earlier = await historyItems(ctx).allTextContents();
      await approveClick(ctx);
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor({ state: 'detached' });
    },
  },
  {
    patterns: [
      "the proposed address becomes the client's effective address, a history entry with the approver's name, role and time is appended alongside the earlier entries, and the card confirms the approval",
    ],
    run: async (ctx) => {
      const addr = await ctx.page.getByTestId('effective-address').textContent();
      ctx.assert(addr.includes(NEW_ADDR.line1) && addr.includes('NY'), 'new address not effective');
      const items = await historyItems(ctx).allTextContents();
      ctx.assert(items.length > ctx.earlier.length, 'no history entry appended');
      ctx.earlier.forEach((t, i) => ctx.assert(items[i] === t, 'earlier history entry changed'));
      const all = items.slice(ctx.earlier.length).join(' ');
      ctx.assert(
        all.includes('Taylor Chen') && all.includes('Tax Operations'),
        'approver name/role missing',
      );
      ctx.assert(
        (await historyItems(ctx).nth(ctx.earlier.length).locator('time').count()) === 1,
        'time missing',
      );
      ctx.assert(
        /Effective/.test(await card(ctx).textContent()),
        'card does not confirm the approval',
      );
    },
  },
  {
    patterns: ['a confirmation toast and a page notice are shown'],
    run: async (ctx) => {
      await ctx.page.locator('.toasts .toast').waitFor();
      await ctx.page
        .locator('main')
        .getByRole('status')
        .filter({ hasText: /approved/i })
        .waitFor();
    },
  },
  {
    patterns: ['An out-of-state change is shown to a Tax Operations user'],
    run: async (ctx) => {
      await toTaxWaiting(ctx);
      await openClient(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the Tax Operations approval fails'],
    run: async (ctx) => {
      await ctx.page.route('**/api/address-changes/*/approve', (route) =>
        route.fulfill({
          status: 500,
          contentType: 'application/json',
          body: JSON.stringify({
            error: { code: 'INTERNAL', message: 'Something went wrong. Try again.' },
          }),
        }),
      );
      await approveClick(ctx);
    },
  },
  {
    patterns: ['the error is shown and the change is not lost'],
    run: async (ctx) => {
      await card(ctx).getByRole('alert').waitFor();
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor();
      ctx.assert((await changeStatus(ctx)).status === 'PENDING_TAX_APPROVAL', 'change lost');
    },
  },
  {
    patterns: ['a user who is not acting as Tax Operations tries to approve the change'],
    run: async (ctx) => {
      ctx.result = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
        actor: USERS.ADVISOR,
      });
    },
  },
  {
    patterns: [
      'the approval is refused, the change stays waiting, and the reason for the refusal is shown',
    ],
    run: async (ctx) => {
      refused(ctx, ctx.result, 'approval');
      ctx.assert(
        (await changeStatus(ctx)).status === 'PENDING_TAX_APPROVAL',
        'change no longer waiting',
      );
    },
  },
  {
    patterns: [
      'A change was approved by a person as Supervising Principal and is now waiting for Tax Operations',
    ],
    run: async (ctx) => {
      await propose(ctx);
      await principalApprove(ctx, { name: 'Taylor Chen', role: 'SUPERVISING_PRINCIPAL' });
    },
  },
  {
    patterns: ['that same person tries to approve the change as Tax Operations'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      const resp = ctx.page.waitForResponse((r) => /\/approve$/.test(r.url()));
      await approveClick(ctx);
      const r = await resp;
      const body = await r.json().catch(() => null);
      await card(ctx).getByRole('alert').waitFor();
      ctx.assert(
        (await card(ctx).getByRole('alert').textContent()).trim().length > 0,
        'no reason shown',
      );
      ctx.result = { status: r.status(), body };
    },
  },
  {
    patterns: ['An out-of-state change is not waiting for Tax Operations'],
    run: async (ctx) => {
      await propose(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user tries to approve the change'],
    run: async (ctx) => {
      ctx.result = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
        actor: USERS.TAX_OPERATIONS,
      });
      ctx.beforeStatus = 'PENDING_PRINCIPAL_APPROVAL';
    },
  },
  {
    patterns: [
      'the approval is refused, the change stays as it was, and the reason for the refusal is shown',
    ],
    run: async (ctx) => {
      refused(ctx, ctx.result, 'approval');
      ctx.assert(
        (await changeStatus(ctx)).status === 'PENDING_PRINCIPAL_APPROVAL',
        'change was altered',
      );
      ctx.assert((await changeStatus(ctx)).history.length === 2, 'history was altered');
    },
  },
  // ---- refusal
  {
    patterns: ['a Tax Operations user tries to refuse the change without a reason'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await card(ctx).getByRole('alert').waitFor();
    },
  },
  {
    patterns: ['the refusal is refused and the change stays waiting'],
    run: async (ctx) => {
      ctx.assert(
        (await changeStatus(ctx)).status === 'PENDING_TAX_APPROVAL',
        'change no longer waiting',
      );
    },
  },
  {
    patterns: [
      'a Tax Operations user tries to refuse the change with a reason longer than 200 characters',
    ],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByLabel('Reason for refusing', { exact: true }).fill('x'.repeat(201));
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await card(ctx).getByRole('alert').waitFor();
    },
  },
  {
    patterns: [
      'the refusal is refused with a message asking for a shorter reason and the change stays waiting',
    ],
    run: async (ctx) => {
      ctx.assert(
        /shorter/i.test(await card(ctx).textContent()),
        'no message asking for a shorter reason',
      );
      ctx.assert(
        (await changeStatus(ctx)).status === 'PENDING_TAX_APPROVAL',
        'change no longer waiting',
      );
    },
  },
  {
    patterns: ['a user who is not acting as Tax Operations tries to refuse the change'],
    run: async (ctx) => {
      ctx.before = await changeStatus(ctx);
      ctx.result = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: USERS.ADVISOR,
        reason: 'No',
      });
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse the change'],
    run: async (ctx) => {
      ctx.before = await changeStatus(ctx);
      ctx.result = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: USERS.TAX_OPERATIONS,
        reason: 'No',
      });
    },
  },
  {
    patterns: ['the refusal is refused and the change stays as it was'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        `refusal was not refused (${ctx.result.status})`,
      );
      const after = await changeStatus(ctx);
      ctx.assert(JSON.stringify(after) === JSON.stringify(ctx.before), 'change was altered');
    },
  },
  {
    patterns: ['a Tax Operations user refuses the change with a reason'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx)
        .getByLabel('Reason for refusing', { exact: true })
        .fill('Missing tax residency proof');
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await card(ctx)
        .getByRole('button', { name: 'Refuse address change', exact: true })
        .waitFor({ state: 'detached' });
    },
  },
  {
    patterns: [
      "the new address never becomes effective and the refused change stays in the client's history with the reason and the refuser's name, role and time",
    ],
    run: async (ctx) => {
      const addr = await ctx.page.getByTestId('effective-address').textContent();
      ctx.assert(addr.includes('Princeton'), 'new address took effect');
      const c = card(ctx);
      const t = await c.textContent();
      ctx.assert(
        t.includes('Refused') && t.includes('Missing tax residency proof'),
        'refused change/reason not shown',
      );
      const last = historyItems(ctx).last();
      const h = await last.textContent();
      ctx.assert(
        h.includes('Missing tax residency proof') &&
          h.includes('Taylor Chen') &&
          h.includes('Tax Operations'),
        'refusal history incomplete',
      );
      ctx.assert((await last.locator('time').count()) === 1, 'time missing');
    },
  },
  {
    patterns: [
      'A change has been refused by Tax Operations with a reason',
      "A client's change has been refused by Tax Operations",
    ],
    run: async (ctx) => {
      await toTaxWaiting(ctx);
      const r = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: USERS.TAX_OPERATIONS,
        reason: 'Missing tax residency proof',
      });
      ctx.assert(r.status === 200, 'setup: refusal failed');
    },
  },
  {
    patterns: ['an Advisor views the refused change card'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the refusal reason is shown on the card and in its history'],
    run: async (ctx) => {
      const reason = 'Missing tax residency proof';
      const c = card(ctx);
      ctx.assert(
        (await c.locator('.notice').textContent()).includes(reason),
        'reason not on the card',
      );
      ctx.assert((await history(ctx).textContent()).includes(reason), 'reason not in the history');
    },
  },
  {
    patterns: ['an Advisor submits a fresh address change for that client straight away'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      ctx.refusedId = ctx.changeId;
      ctx.refusedBefore = await card(ctx).textContent();
      await fillForm(ctx, { address: NEW_ADDR2 });
      await submitForm(ctx);
      ctx.changeId = 'AC-' + (Number(ctx.refusedId.slice(3)) + 1);
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      'the fresh change is accepted, the client has a change waiting, and the refused change is still present and unchanged in the history',
    ],
    run: async (ctx) => {
      const v = await getClient(ctx);
      ctx.assert(
        v.addressChanges[0].status === 'PENDING_PRINCIPAL_APPROVAL',
        'fresh change not waiting',
      );
      const old = ctx.page.getByRole('article', {
        name: `Address change ${ctx.refusedId}`,
        exact: true,
      });
      ctx.assert((await old.textContent()) === ctx.refusedBefore, 'refused change was altered');
    },
  },
];
