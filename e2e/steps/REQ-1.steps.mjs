/* eslint-disable -- generated code */
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX_OPERATIONS: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const KEY = 'advisor-workstation.role';
const CLIENTS = ['C-1001', 'C-1002', 'C-1003', 'C-1004'];
const NEW_ADDR = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };

async function api(ctx, method, path, data) {
  const res = await ctx.page.request.fetch(ctx.baseUrl + path, { method, data });
  let body = null;
  try {
    body = await res.json();
  } catch {}
  return { status: res.status(), body };
}
const view = async (ctx, id = ctx.clientId) => (await api(ctx, 'GET', `/api/clients/${id}`)).body;
const latest = async (ctx) => (await view(ctx)).addressChanges[0];

async function setRole(ctx, value) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.evaluate(
    ([k, v]) => {
      if (v === null) localStorage.removeItem(k);
      else localStorage.setItem(k, v);
    },
    [KEY, value],
  );
}
async function openClient(ctx, role, id = ctx.clientId) {
  await setRole(ctx, role);
  await ctx.page.goto(ctx.baseUrl + '/clients/' + id);
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
}
function nextClient(ctx) {
  ctx.used ||= [];
  const id = CLIENTS.find((c) => !ctx.used.includes(c));
  ctx.used.push(id);
  return id;
}
async function pickClient(ctx) {
  ctx.clientId = nextClient(ctx);
  ctx.original = (await view(ctx)).client.effectiveAddress;
}
async function propose(ctx, role, address = NEW_ADDR) {
  const r = await api(ctx, 'POST', `/api/clients/${ctx.clientId}/address-changes`, {
    actor: USERS[role],
    proposedAddress: address,
  });
  return r;
}
async function mkPrincipal(ctx) {
  await pickClient(ctx);
  const r = await propose(ctx, 'ADVISOR');
  ctx.changeId = r.body.addressChanges[0].id;
}
async function act(ctx, kind, actor, reason) {
  const path = `/api/address-changes/${ctx.changeId}/${kind}`;
  return api(ctx, 'POST', path, kind === 'refuse' ? { actor, reason } : { actor });
}
async function mkTax(ctx) {
  await mkPrincipal(ctx);
  await act(ctx, 'approve', USERS.SUPERVISING_PRINCIPAL);
}
async function mkRefused(ctx) {
  await mkTax(ctx);
  ctx.reason = 'Documents incomplete';
  await act(ctx, 'refuse', USERS.TAX_OPERATIONS, ctx.reason);
}
async function snapshot(ctx) {
  ctx.before = await view(ctx);
}
async function attempt(ctx, kind, role, reason = 'Not acceptable') {
  if (!ctx.changeId) await mkTax(ctx);
  await snapshot(ctx);
  const actor = role === 'UNKNOWN' ? { name: 'Mallory', role: 'HACKER' } : USERS[role];
  ctx.result = await act(ctx, kind, actor, reason);
}
const card = (ctx) => ctx.page.getByRole('article', { name: /^Address change AC-/ }).first();
const steps = (ctx) => card(ctx).getByRole('list', { name: 'Progress', exact: true });

const tries = (kind, role, reason) => async (ctx) => attempt(ctx, kind, role, reason);

export default [
  {
    patterns: ['a user is on any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['the user opens the Acting as selector in the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).click();
    },
  },
  {
    patterns: ['Tax Operations is offered alongside Advisor, Supervising Principal and Operations'],
    run: async (ctx) => {
      const opts = (
        await ctx.page.getByLabel('Acting as', { exact: true }).locator('option').allTextContents()
      ).map((t) => t.trim());
      for (const o of ['Tax Operations', 'Advisor', 'Supervising Principal', 'Operations']) {
        ctx.assert(opts.includes(o), `Option ${o} missing: ${opts.join(', ')}`);
      }
    },
  },
  {
    patterns: ['the acting role is Tax Operations'],
    run: async (ctx) => {
      await setRole(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the top bar is shown'],
    run: async (ctx) => {
      await ctx.page.reload();
      await ctx.page.locator('header.topbar').waitFor();
    },
  },
  {
    patterns: ['the name and initials of the person acting as Tax Operations are shown'],
    run: async (ctx) => {
      const bar = ctx.page.locator('header.topbar');
      const text = await bar.innerText();
      ctx.assert(text.includes('Taylor Brooks'), 'Name Taylor Brooks not shown in top bar');
      const html = await bar.innerHTML();
      ctx.assert(/>\s*TB\s*</.test(html), 'Initials TB not shown in top bar');
    },
  },
  {
    patterns: ['a user acting as Tax Operations reloads the page'],
    run: async (ctx) => {
      await setRole(ctx, 'TAX_OPERATIONS');
      await ctx.page.reload();
    },
  },
  {
    patterns: ['the app loads'],
    run: async (ctx) => {
      await ctx.page.reload();
      await ctx.page.locator('header.topbar').waitFor();
    },
  },
  {
    patterns: ['the acting role is still Tax Operations'],
    run: async (ctx) => {
      const v = await ctx.page.getByLabel('Acting as', { exact: true }).inputValue();
      ctx.assert(v === 'TAX_OPERATIONS', `Acting role is ${v}`);
    },
  },
  {
    patterns: ['nothing valid has been chosen as the acting role'],
    run: async (ctx) => {
      await setRole(ctx, null);
    },
  },
  {
    patterns: ['the acting role is Advisor', 'the acting role falls back to Advisor'],
    run: async (ctx) => {
      const v = await ctx.page.getByLabel('Acting as', { exact: true }).inputValue();
      ctx.assert(v === 'ADVISOR', `Acting role is ${v}`);
    },
  },
  {
    patterns: ['an unknown role has been chosen'],
    run: async (ctx) => {
      await setRole(ctx, 'NOT_A_ROLE');
    },
  },
  {
    patterns: ['a user acting as Advisor tries to give the Tax Operations approval for a change'],
    run: tries('approve', 'ADVISOR'),
  },
  {
    patterns: [
      'the approval is attempted',
      'the action is attempted',
      'the refusal is attempted',
      'the refusal is given',
    ],
    run: async () => {},
  },
  {
    patterns: [
      'the approval is refused and the change is unchanged',
      'the refusal is refused and the change is unchanged',
    ],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        `Expected refusal, got status ${ctx.result.status}`,
      );
      const now = await view(ctx);
      ctx.assert(JSON.stringify(now) === JSON.stringify(ctx.before), 'The change was modified');
    },
  },
  {
    patterns: ['a user acting with an unknown role tries an action'],
    run: tries('approve', 'UNKNOWN'),
  },
  {
    patterns: ['the action is refused outright'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        `Expected refusal, got status ${ctx.result.status}`,
      );
    },
  },
  {
    patterns: ['a client has a current mailing address in one state'],
    run: async (ctx) => {
      await pickClient(ctx);
    },
  },
  {
    patterns: ['an Advisor proposes a new mailing address in a different state'],
    run: async (ctx) => {
      ctx.result = await propose(ctx, 'ADVISOR');
      ctx.assert(ctx.result.status === 201, `Propose failed: ${ctx.result.status}`);
    },
  },
  {
    patterns: ['the change is saved with the two tax documents flagged'],
    run: async (ctx) => {
      const c = await latest(ctx);
      ctx.assert(c && c.flaggedDocuments.length === 2, 'Two tax documents are not flagged');
    },
  },
  {
    patterns: [
      "the client's current address stays in effect while the change waits for approvals",
      "the client's current address stays in effect",
    ],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(ctx.original),
        'Current address changed',
      );
    },
  },
  {
    patterns: ['an out-of-state address change is waiting for Supervising Principal approval'],
    run: mkPrincipal,
  },
  {
    patterns: ['a Supervising Principal approves the change'],
    run: async (ctx) => {
      ctx.result = await act(ctx, 'approve', USERS.SUPERVISING_PRINCIPAL);
    },
  },
  {
    patterns: ['the new address does not become effective'],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(
        v.client.effectiveAddress.line1 !== NEW_ADDR.line1,
        'New address became effective',
      );
    },
  },
  {
    patterns: ['the change waits for Tax Operations'],
    run: async (ctx) => {
      const c = await latest(ctx);
      ctx.assert(c.status === 'PENDING_TAX_APPROVAL', `Status is ${c.status}`);
    },
  },
  {
    patterns: ['a client has an out-of-state address change waiting for approvals'],
    run: mkPrincipal,
  },
  {
    patterns: ['an Advisor tries to submit another address change for that client'],
    run: async (ctx) => {
      await snapshot(ctx);
      ctx.result = await propose(ctx, 'ADVISOR', { ...NEW_ADDR, line1: '99 Other Street' });
    },
  },
  {
    patterns: ['the new change is refused'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        `Got status ${ctx.result.status}`,
      );
    },
  },
  {
    patterns: ['the pending change is unchanged'],
    run: async (ctx) => {
      ctx.assert(
        JSON.stringify(await view(ctx)) === JSON.stringify(ctx.before),
        'Pending change was modified',
      );
    },
  },
  {
    patterns: ['a user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the page shows the change is waiting for the Supervising Principal'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('article', { name: /^Address change AC-/ })
        .first()
        .getByText(/waiting for (the )?Supervising Principal/i)
        .first()
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: [
      'an out-of-state address change has principal approval and is waiting for Tax Operations approval',
    ],
    run: mkTax,
  },
  {
    patterns: ['the page shows the change is waiting for Tax Operations'],
    run: async (ctx) => {
      await card(ctx)
        .getByText(/waiting for Tax Operations/i)
        .first()
        .waitFor({ timeout: 3000 });
    },
  },
  { patterns: ['an out-of-state address change is waiting for tax approval'], run: mkTax },
  {
    patterns: ['a user acting as Tax Operations opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: [
      'the change is shown waiting for tax approval with the old and new addresses and the two flagged tax documents',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      const text = await c.innerText();
      ctx.assert(/tax approval/i.test(text), 'Not shown as waiting for tax approval');
      const v = await latest(ctx);
      ctx.assert(text.includes(v.previousAddress.line1), 'Old address not shown');
      ctx.assert(text.includes(v.proposedAddress.line1), 'New address not shown');
      for (const d of v.flaggedDocuments) ctx.assert(text.includes(d), `Document ${d} not shown`);
      ctx.assert(v.flaggedDocuments.length === 2, 'Expected two flagged documents');
    },
  },
  {
    patterns: ['both the old and new addresses are kept in the record'],
    run: async (ctx) => {
      const c = await latest(ctx);
      ctx.assert(c.previousAddress && c.proposedAddress, 'Addresses missing in record');
    },
  },
  {
    patterns: ['a user acting as Advisor tries to give the second approval'],
    run: tries('approve', 'ADVISOR'),
  },
  {
    patterns: ['a user acting as Supervising Principal tries to give the second approval'],
    run: tries('approve', 'SUPERVISING_PRINCIPAL'),
  },
  {
    patterns: ['a user acting as Tax Operations tries to give the second approval'],
    run: tries('approve', 'TAX_OPERATIONS'),
  },
  {
    patterns: [
      'an out-of-state address change has principal approval and is waiting for tax approval',
    ],
    run: mkTax,
  },
  {
    patterns: ['a user acting as Tax Operations approves the change'],
    run: async (ctx) => {
      await snapshot(ctx);
      ctx.result = await act(ctx, 'approve', USERS.TAX_OPERATIONS);
      ctx.assert(ctx.result.status === 200, `Approve failed: ${ctx.result.status}`);
    },
  },
  {
    patterns: ["the new address becomes the client's mailing address"],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) ===
          JSON.stringify(v.addressChanges[0].proposedAddress),
        'New address not in effect',
      );
    },
  },
  {
    patterns: ['the change is marked approved after both approvals'],
    run: async (ctx) => {
      const c = await latest(ctx);
      ctx.assert(c.status === 'EFFECTIVE', `Status is ${c.status}`);
      ctx.assert(
        c.history.filter((e) => e.action === 'Approved').length === 2,
        'Expected two approvals',
      );
    },
  },
  {
    patterns: [
      "a history entry with the tax approver's name, role and time is appended after the principal's entry",
    ],
    run: async (ctx) => {
      const h = (await latest(ctx)).history;
      const p = h.findIndex((e) => e.role === 'SUPERVISING_PRINCIPAL');
      const t = h.findIndex((e) => e.role === 'TAX_OPERATIONS');
      ctx.assert(p >= 0 && t > p, 'Tax entry not after principal entry');
      ctx.assert(h[t].actor === 'Taylor Brooks' && h[t].at, 'Tax entry lacks name or time');
    },
  },
  {
    patterns: ['earlier history entries are unchanged'],
    run: async (ctx) => {
      const before = ctx.before.addressChanges[0].history;
      const after = (await latest(ctx)).history;
      ctx.assert(
        JSON.stringify(after.slice(0, before.length)) === JSON.stringify(before),
        'Earlier history changed',
      );
      ctx.assert(after.length > before.length, 'No history entry appended');
    },
  },
  {
    patterns: ['a user acting as Tax Operations approves a change waiting for tax approval'],
    run: async (ctx) => {
      await mkTax(ctx);
      await act(ctx, 'approve', USERS.TAX_OPERATIONS);
    },
  },
  {
    patterns: ['the client page updates'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the page confirms the new address is now effective'],
    run: async (ctx) => {
      const c = await latest(ctx);
      const eff = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(eff.includes(c.proposedAddress.line1), 'New address not shown as mailing address');
      await card(ctx)
        .getByText(/effective/i)
        .first()
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: [
      'a user acting as Tax Operations refuses the change with a reason of up to 200 characters',
    ],
    run: async (ctx) => {
      ctx.reason = 'Supporting tax documents are missing.';
      await snapshot(ctx);
      ctx.result = await act(ctx, 'refuse', USERS.TAX_OPERATIONS, ctx.reason);
    },
  },
  {
    patterns: [
      'the change is refused with the reason shown',
      'the change is ended and shown as refused with the reason',
    ],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      const c = card(ctx);
      await c
        .getByText(/refused/i)
        .first()
        .waitFor({ timeout: 3000 });
      const text = await c.innerText();
      ctx.assert(text.includes(ctx.reason), 'Reason not shown');
      const v = await latest(ctx);
      ctx.assert(v.status === 'REFUSED', `Status is ${v.status}`);
    },
  },
  {
    patterns: ['a user acting as Tax Operations tries to refuse the change without a reason'],
    run: tries('refuse', 'TAX_OPERATIONS', ''),
  },
  {
    patterns: [
      'a user acting as Tax Operations tries to refuse the change with a reason longer than 200 characters',
    ],
    run: tries('refuse', 'TAX_OPERATIONS', 'x'.repeat(201)),
  },
  {
    patterns: ['a user acting as Advisor tries to refuse the change with a reason'],
    run: tries('refuse', 'ADVISOR', 'Not right'),
  },
  {
    patterns: ['a user acting as Supervising Principal tries to refuse the change with a reason'],
    run: tries('refuse', 'SUPERVISING_PRINCIPAL', 'Not right'),
  },
  {
    patterns: [
      'a user acting as Tax Operations refuses a change waiting for tax approval with a reason',
    ],
    run: async (ctx) => {
      await snapshotRefuse(ctx);
    },
  },
  {
    patterns: ["a history entry with the refuser's name, role and time is appended"],
    run: async (ctx) => {
      const h = (await latest(ctx)).history;
      const last = h[h.length - 1];
      ctx.assert(
        last.actor === 'Taylor Brooks' && last.role === 'TAX_OPERATIONS' && last.at,
        'Refusal entry lacks name, role or time',
      );
      ctx.assert(h.length > ctx.before.addressChanges[0].history.length, 'No entry appended');
    },
  },
  {
    patterns: ['an out-of-state address change has been refused by Tax Operations with a reason'],
    run: mkRefused,
  },
  {
    patterns: ['an Advisor opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the page shows the move was refused and why'],
    run: async (ctx) => {
      const c = card(ctx);
      await c
        .getByText(/refused/i)
        .first()
        .waitFor({ timeout: 3000 });
      ctx.assert((await c.innerText()).includes(ctx.reason), 'Reason not shown');
    },
  },
  {
    patterns: ['the Advisor proposes a different address'],
    run: async (ctx) => {
      ctx.count = (await view(ctx)).addressChanges.length;
      const p = ctx.page;
      await p.getByLabel('Street address', { exact: true }).fill('77 Wall Street');
      await p.getByLabel('City', { exact: true }).fill('New York');
      await p.getByLabel('State', { exact: true }).selectOption('NY');
      await p.getByLabel('ZIP code', { exact: true }).fill('10005');
      await p.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await p.getByText(/must approve this change/i).waitFor();
    },
  },
  {
    patterns: ['the new address change is accepted'],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(v.addressChanges.length === ctx.count + 1, 'New change not saved');
    },
  },
  {
    patterns: ['the steps requested, principal approval, tax approval and in effect are shown'],
    run: async (ctx) => {
      const t = (await steps(ctx).locator('.step-label').allTextContents()).map((s) =>
        s.trim().toLowerCase(),
      );
      ctx.assert(
        JSON.stringify(t) ===
          JSON.stringify(['requested', 'principal approval', 'tax approval', 'in effect']),
        `Steps: ${t.join(', ')}`,
      );
    },
  },
  {
    patterns: ['principal approval is the current step worded for the Supervising Principal'],
    run: async (ctx) => {
      const cur = steps(ctx).locator('[aria-current="step"]');
      const text = await cur.innerText();
      ctx.assert(
        /principal approval/i.test(text) && /Supervising Principal/i.test(text),
        `Current step: ${text}`,
      );
    },
  },
  {
    patterns: ['the completed requested step shows who did it and when'],
    run: async (ctx) => {
      const li = steps(ctx)
        .locator('li')
        .filter({ hasText: /^\s*Requested/ });
      const text = await li.innerText();
      ctx.assert(text.includes('Alex Morgan') && /\d/.test(text), `Requested step: ${text}`);
    },
  },
  {
    patterns: ['tax approval is the current step worded for Tax Operations'],
    run: async (ctx) => {
      const text = await steps(ctx).locator('[aria-current="step"]').innerText();
      ctx.assert(/tax approval/i.test(text), `Current step: ${text}`);
    },
  },
  {
    patterns: ['the completed principal approval step shows who did it and when'],
    run: async (ctx) => {
      const li = steps(ctx)
        .locator('li')
        .filter({ hasText: /^\s*Principal approval/i });
      const text = await li.innerText();
      ctx.assert(text.includes('Priya Shah') && /\d/.test(text), `Principal step: ${text}`);
    },
  },
  {
    patterns: ['a same-state address change is shown on the client page'],
    run: async (ctx) => {
      await pickClient(ctx);
      const r = await propose(ctx, 'ADVISOR', { ...ctx.original, line1: '1 Different Road' });
      ctx.assert(r.status === 201, `Propose failed ${r.status}`);
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['its steps are shown'],
    run: async (ctx) => {
      await steps(ctx).waitFor();
    },
  },
  {
    patterns: ['only the requested and in effect steps are shown'],
    run: async (ctx) => {
      const t = (await steps(ctx).locator('.step-label').allTextContents()).map((s) =>
        s.trim().toLowerCase(),
      );
      ctx.assert(
        JSON.stringify(t) === JSON.stringify(['requested', 'in effect']),
        `Steps: ${t.join(', ')}`,
      );
    },
  },
  {
    patterns: [
      'one client has a move waiting for the Supervising Principal and another client has a move waiting for Tax Operations',
      'clients have moves waiting for the Supervising Principal and for Tax Operations',
    ],
    run: async (ctx) => {
      await mkPrincipal(ctx);
      ctx.principalClient = ctx.clientId;
      await mkTax(ctx);
      ctx.taxClient = ctx.clientId;
      ctx.names = {};
      for (const id of [ctx.principalClient, ctx.taxClient])
        ctx.names[id] = (await view(ctx, id)).client.name;
    },
  },
  {
    patterns: ['a user opens the client list'],
    run: async (ctx) => {
      await setRole(ctx, 'ADVISOR');
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByRole('table').waitFor();
    },
  },
  {
    patterns: ['each client row shows a matching waiting status distinguishing the two'],
    run: async (ctx) => {
      const rows = ctx.page.getByRole('row');
      const p = await rows.filter({ hasText: ctx.names[ctx.principalClient] }).innerText();
      const t = await rows.filter({ hasText: ctx.names[ctx.taxClient] }).innerText();
      ctx.assert(
        /awaiting approval/i.test(p) && !/tax/i.test(p.replace(ctx.names[ctx.principalClient], '')),
        `Principal row: ${p}`,
      );
      ctx.assert(/awaiting tax approval/i.test(t), `Tax row: ${t}`);
    },
  },
  {
    patterns: ['both clients are marked as having a pending change'],
    run: async (ctx) => {
      for (const id of [ctx.principalClient, ctx.taxClient]) {
        const t = await ctx.page.getByRole('row').filter({ hasText: ctx.names[id] }).innerText();
        ctx.assert(!/none open/i.test(t), `Row shows no pending change: ${t}`);
      }
    },
  },
  {
    patterns: ['the summary shows the number of address changes to approve'],
    run: async (ctx) => {
      const stat = ctx.page.locator('.stat').filter({ hasText: 'Address changes to approve' });
      const text = await stat.innerText();
      ctx.assert(/\b2\b/.test(text), `Summary: ${text}`);
    },
  },
  {
    patterns: ['the user uses the waiting filter'],
    run: async (ctx) => {
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
    },
  },
  {
    patterns: [
      'only clients with a pending change are shown, with their waiting status distinguishing who they wait for',
    ],
    run: async (ctx) => {
      const rows = ctx.page.locator('tbody tr');
      ctx.assert((await rows.count()) === 2, `Expected 2 rows, got ${await rows.count()}`);
      const p = await rows.filter({ hasText: ctx.names[ctx.principalClient] }).innerText();
      const t = await rows.filter({ hasText: ctx.names[ctx.taxClient] }).innerText();
      ctx.assert(/awaiting approval/i.test(p), `Principal row: ${p}`);
      ctx.assert(/awaiting tax approval/i.test(t), `Tax row: ${t}`);
    },
  },
];

async function snapshotRefuse(ctx) {
  await mkTax(ctx);
  ctx.reason = 'Documents incomplete';
  await snapshot(ctx);
  ctx.result = await act(ctx, 'refuse', USERS.TAX_OPERATIONS, ctx.reason);
}
