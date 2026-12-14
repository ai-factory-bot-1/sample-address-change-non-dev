/* eslint-disable -- generated code */
const KEY = 'advisor-workstation.role';
const ROLES = {
  Advisor: 'ADVISOR',
  'Supervising Principal': 'SUPERVISING_PRINCIPAL',
  Operations: 'OPERATIONS',
  'Tax Operations': 'TAX_OPERATIONS',
};
const USERS = {
  ADVISOR: 'Alex Morgan',
  SUPERVISING_PRINCIPAL: 'Priya Shah',
  OPERATIONS: 'Sam Rivera',
  TAX_OPERATIONS: 'Taylor Brooks',
};
const CLIENT = 'C-1001';
const NY = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };

async function setRole(ctx, role) {
  const page = ctx.page;
  if (page.url() === 'about:blank' || !page.url().startsWith(ctx.baseUrl)) {
    await page.goto(ctx.baseUrl + '/clients');
  }
  await page.evaluate(([k, v]) => window.localStorage.setItem(k, v), [KEY, role]);
  await page.reload();
  await page.getByLabel('Acting as', { exact: true }).waitFor();
}

async function api(ctx, method, path, role, extra) {
  const data = { actor: { name: USERS[role], role }, ...(extra || {}) };
  const res = await ctx.page.request.fetch(ctx.baseUrl + '/api' + path, { method, data });
  let body = null;
  try {
    body = await res.json();
  } catch {}
  return { status: res.status(), body };
}

async function view(ctx) {
  const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + CLIENT);
  return await res.json();
}

async function currentChange(ctx) {
  const v = await view(ctx);
  return v.addressChanges.find((c) => c.id === ctx.changeId) || v.addressChanges[0];
}

async function snapshot(ctx) {
  const v = await view(ctx);
  ctx.origAddress = v.client.effectiveAddress;
  ctx.countBefore = v.addressChanges.length;
}

async function propose(ctx) {
  await snapshot(ctx);
  const r = await api(ctx, 'POST', `/clients/${CLIENT}/address-changes`, 'ADVISOR', {
    proposedAddress: NY,
  });
  ctx.assert(r.status === 201, 'could not create the address change');
  ctx.changeId = r.body.addressChanges[0].id;
}

async function toTaxReview(ctx) {
  await propose(ctx);
  const r = await api(
    ctx,
    'POST',
    `/address-changes/${ctx.changeId}/approve`,
    'SUPERVISING_PRINCIPAL',
  );
  ctx.assert(r.status === 200, 'principal approval failed');
}

async function snapHistory(ctx) {
  ctx.historyBefore = (await currentChange(ctx)).history;
}

async function openClient(ctx, role) {
  await setRole(ctx, role);
  await ctx.page.goto(`${ctx.baseUrl}/clients/${CLIENT}`);
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
}

function card(ctx) {
  return ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
}

function step(ctx, label) {
  return card(ctx)
    .getByRole('listitem')
    .filter({ has: ctx.page.locator('.step-label', { hasText: new RegExp(`^${label}$`) }) });
}

async function historyKept(ctx, newCount) {
  const h = (await currentChange(ctx)).history;
  const b = ctx.historyBefore;
  ctx.assert(
    JSON.stringify(h.slice(0, b.length)) === JSON.stringify(b) && h.length >= b.length + newCount,
    'history lost earlier entries or lacks new ones',
  );
  return h.slice(b.length);
}

async function submitViaUi(ctx) {
  await snapshot(ctx);
  await openClient(ctx, 'ADVISOR');
  const p = ctx.page;
  await p.getByLabel('Street address', { exact: true }).fill(NY.line1);
  await p.getByLabel('City', { exact: true }).fill(NY.city);
  await p
    .getByLabel('State', { exact: true })
    .selectOption(NY.state)
    .catch(async () => {
      await p.getByLabel('State', { exact: true }).fill(NY.state);
    });
  await p.getByLabel('ZIP code', { exact: true }).fill(NY.postalCode);
  ctx.hintText = await p.locator('.route-hint').innerText();
  await p.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await p.getByRole('status').filter({ hasText: 'must approve' }).waitFor();
  ctx.changeId = (await view(ctx)).addressChanges[0].id;
  await snapHistory0(ctx);
}
async function snapHistory0(ctx) {
  // history before submission is that of earlier changes: the new change's own history starts fresh
  ctx.historyBefore = [];
}

export default [
  {
    patterns: ['a user is on any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['the user looks at the Acting as picker in the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: [
      'the picker offers Tax Operations next to Advisor, Supervising Principal and Operations',
    ],
    run: async (ctx) => {
      const opts = (
        await ctx.page.getByLabel('Acting as', { exact: true }).locator('option').allInnerTexts()
      ).map((s) => s.trim());
      for (const n of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations']) {
        ctx.assert(opts.includes(n), `picker lacks ${n}`);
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
      await ctx.page.locator('header.topbar').waitFor();
    },
  },
  {
    patterns: [
      "the fixed person's name and initials for Tax Operations are shown in the same way as for the other roles",
    ],
    run: async (ctx) => {
      const chip = ctx.page.locator('.user-chip');
      const text = await chip.innerText();
      ctx.assert(text.includes('Taylor Brooks'), 'name not shown');
      ctx.assert(/\bTB\b/.test(text), 'initials not shown');
    },
  },
  {
    patterns: ['a user is acting as Advisor', 'a user is acting as Advisor on a page'],
    run: async (ctx) => {
      await setRole(ctx, 'ADVISOR');
      await ctx.page.evaluate(() => {
        window.__noReload = true;
      });
    },
  },
  {
    patterns: ['the user chooses Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: ['Tax Operations is remembered in the browser'],
    run: async (ctx) => {
      const v = await ctx.page.evaluate((k) => window.localStorage.getItem(k), KEY);
      ctx.assert(v === 'TAX_OPERATIONS', 'role not stored');
    },
  },
  {
    patterns: ['the app opens with Tax Operations selected on a later visit'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.reload();
      const v = await ctx.page.getByLabel('Acting as', { exact: true }).inputValue();
      ctx.assert(v === 'TAX_OPERATIONS', 'Tax Operations not selected');
    },
  },
  {
    patterns: ['the page applies the Tax Operations role at once without a reload'],
    run: async (ctx) => {
      await ctx.page.locator('.user-chip', { hasText: 'Taylor Brooks' }).waitFor();
      const same = await ctx.page.evaluate(() => window.__noReload === true);
      ctx.assert(same, 'page was reloaded');
      const v = await ctx.page.getByLabel('Acting as', { exact: true }).inputValue();
      ctx.assert(v === 'TAX_OPERATIONS', 'Tax Operations not selected');
    },
  },
  {
    patterns: ['a write request is sent with an actor whose role is Tax Operations'],
    run: async (ctx) => {
      await snapshot(ctx);
      const r = await ctx.page.request.fetch(
        ctx.baseUrl + '/api/clients/' + CLIENT + '/address-changes',
        {
          method: 'POST',
          data: { actor: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' }, proposedAddress: NY },
        },
      );
      ctx.result = { status: r.status(), body: await r.json().catch(() => null) };
    },
  },
  {
    patterns: ['the system checks the actor'],
    run: async () => {},
  },
  {
    patterns: ['the Tax Operations role is accepted as a known role'],
    run: async (ctx) => {
      // Known role: not rejected as invalid input (an Advisor-only action gives 403, not 400)
      ctx.assert(
        ctx.result.status !== 400,
        'role rejected as unknown, status ' + ctx.result.status,
      );
    },
  },
  {
    patterns: ['an Advisor is entering an address in a different state on the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      const p = ctx.page;
      await p.getByLabel('Street address', { exact: true }).fill(NY.line1);
      await p.getByLabel('City', { exact: true }).fill(NY.city);
      await p
        .getByLabel('State', { exact: true })
        .selectOption(NY.state)
        .catch(async () => {
          await p.getByLabel('State', { exact: true }).fill(NY.state);
        });
      await p.getByLabel('ZIP code', { exact: true }).fill(NY.postalCode);
    },
  },
  {
    patterns: ['the Advisor looks at the hint under the address form'],
    run: async (ctx) => {
      await ctx.page.locator('.route-hint').waitFor();
    },
  },
  {
    patterns: [
      'the hint says the change waits for the Supervising Principal and then Tax Operations before it takes effect',
    ],
    run: async (ctx) => {
      const t = await ctx.page.locator('.route-hint').innerText();
      ctx.assert(
        /Supervising Principal/.test(t) &&
          /Tax Operations/.test(t) &&
          t.indexOf('Supervising Principal') < t.indexOf('Tax Operations'),
        'hint wrong: ' + t,
      );
    },
  },
  {
    patterns: ['an Advisor submits a move to another state for a client'],
    run: async (ctx) => {
      await submitViaUi(ctx);
    },
  },
  {
    patterns: ['the page updates after submission'],
    run: async (ctx) => {
      await ctx.page.getByRole('status').filter({ hasText: 'must approve' }).waitFor();
    },
  },
  {
    patterns: [
      'the notice says the Supervising Principal and then Tax Operations must approve the change and that the current address stays in effect',
    ],
    run: async (ctx) => {
      const t = await ctx.page.getByRole('status').filter({ hasText: 'must approve' }).innerText();
      ctx.assert(
        /Supervising Principal/.test(t) &&
          /Tax Operations/.test(t) &&
          t.indexOf('Supervising Principal') < t.indexOf('Tax Operations'),
        'notice order wrong: ' + t,
      );
      ctx.assert(
        /current address stays in effect/i.test(t),
        'notice lacks current address staying: ' + t,
      );
    },
  },
  {
    patterns: ['the two tax documents are still shown as affected'],
    run: async (ctx) => {
      const n = await card(ctx).locator('.doc-list li').count();
      ctx.assert(n === 2, `expected 2 tax documents, saw ${n}`);
    },
  },
  {
    patterns: ['the submission is recorded'],
    run: async (ctx) => {
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ["the client's mailing address stays as it is"],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(ctx.origAddress),
        'mailing address changed',
      );
    },
  },
  {
    patterns: [
      "the history records the request with the requester's name, role and time, with earlier entries kept",
    ],
    run: async (ctx) => {
      const c = await currentChange(ctx);
      const e = c.history[0];
      ctx.assert(
        e && e.actor === 'Alex Morgan' && e.role === 'ADVISOR' && e.at,
        'request entry missing',
      );
      const v = await view(ctx);
      ctx.assert(v.addressChanges.length === ctx.countBefore + 1, 'new change not added');
      const seeded = (await ctx.page.request.get(ctx.baseUrl + '/api/clients/C-1002')).ok();
      ctx.assert(seeded, 'earlier data lost');
    },
  },
  {
    patterns: [
      'a client has an address change waiting for the Supervising Principal',
      'an address change is waiting for the Supervising Principal',
      'an address change is still waiting for the Supervising Principal',
    ],
    run: async (ctx) => {
      await propose(ctx);
      await snapHistory(ctx);
    },
  },
  {
    patterns: [
      'a client has an address change waiting for Tax Operations',
      'an address change is waiting for Tax Operations',
      'a move to another state has been approved by the Supervising Principal',
    ],
    run: async (ctx) => {
      await toTaxReview(ctx);
      await snapHistory(ctx);
    },
  },
  {
    patterns: ['an Advisor submits another address change for that client'],
    run: async (ctx) => {
      ctx.countBefore = (await view(ctx)).addressChanges.length;
      ctx.result = await api(ctx, 'POST', `/clients/${CLIENT}/address-changes`, 'ADVISOR', {
        proposedAddress: {
          line1: '5 Elm Street',
          city: 'Boston',
          state: 'MA',
          postalCode: '02108',
        },
      });
    },
  },
  {
    patterns: [
      'the second change is refused because only one change may wait for approval per client at a time',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.result.status === 409, 'expected conflict, got ' + ctx.result.status);
      const v = await view(ctx);
      ctx.assert(v.addressChanges.length === ctx.countBefore, 'second change was stored');
    },
  },
  {
    patterns: ['a Supervising Principal approves it'],
    run: async (ctx) => {
      ctx.result = await api(
        ctx,
        'POST',
        `/address-changes/${ctx.changeId}/approve`,
        'SUPERVISING_PRINCIPAL',
      );
    },
  },
  {
    patterns: ['the change is not yet effective'],
    run: async (ctx) => {
      const c = await currentChange(ctx);
      ctx.assert(c.status !== 'EFFECTIVE', 'change is already effective');
    },
  },
  {
    patterns: ['the change now waits for tax review'],
    run: async (ctx) => {
      const c = await currentChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_REVIEW', 'status is ' + c.status);
    },
  },
  {
    patterns: [
      "the history gains an approval entry with the principal's name, role and time, with earlier entries kept",
    ],
    run: async (ctx) => {
      const added = await historyKept(ctx, 1);
      const e = added.find((x) => x.role === 'SUPERVISING_PRINCIPAL');
      ctx.assert(e && e.actor === 'Priya Shah' && e.at, 'principal approval entry missing');
    },
  },
  {
    patterns: ['a user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the change card shows the status Awaiting tax review'],
    run: async (ctx) => {
      await card(ctx).getByText('Awaiting tax review', { exact: true }).waitFor({ timeout: 3000 });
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
    patterns: ['the client is shown with the status Awaiting tax review'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: CLIENT });
      await row.getByText('Awaiting tax review', { exact: true }).waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['a Tax Operations user looks at the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['an Advisor looks at the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the steps are Requested, Principal approval, Tax review and In effect'],
    run: async (ctx) => {
      const labels = (await card(ctx).locator('.step-label').allInnerTexts()).map((s) => s.trim());
      ctx.assert(
        JSON.stringify(labels) ===
          JSON.stringify(['Requested', 'Principal approval', 'Tax review', 'In effect']),
        'steps: ' + labels.join(', '),
      );
    },
  },
  {
    patterns: [
      'Principal approval is done and Tax review is the current step, captioned Needs you',
    ],
    run: async (ctx) => {
      const done = await step(ctx, 'Principal approval').getAttribute('class');
      ctx.assert(/is-done/.test(done), 'Principal approval not done');
      const cur = step(ctx, 'Tax review');
      ctx.assert((await cur.getAttribute('aria-current')) === 'step', 'Tax review not current');
      ctx.assert(/Needs you/.test(await cur.innerText()), 'caption not Needs you');
    },
  },
  {
    patterns: ['Tax review is the current step, captioned Waiting for tax review'],
    run: async (ctx) => {
      const cur = step(ctx, 'Tax review');
      ctx.assert((await cur.getAttribute('aria-current')) === 'step', 'Tax review not current');
      ctx.assert(/Waiting for tax review/.test(await cur.innerText()), 'caption wrong');
    },
  },
  {
    patterns: ['In effect is upcoming'],
    run: async (ctx) => {
      const c = await step(ctx, 'In effect').getAttribute('class');
      ctx.assert(/is-upcoming/.test(c), 'In effect not upcoming');
    },
  },
  {
    patterns: ['a user acting as Tax Operations tries to approve it'],
    run: async (ctx) => {
      ctx.result = await api(
        ctx,
        'POST',
        `/address-changes/${ctx.changeId}/approve`,
        'TAX_OPERATIONS',
      );
    },
  },
  {
    patterns: ['a Tax Operations user tries to approve it'],
    run: async (ctx) => {
      ctx.result = await api(
        ctx,
        'POST',
        `/address-changes/${ctx.changeId}/approve`,
        'TAX_OPERATIONS',
      );
    },
  },
  {
    patterns: ['a user acting as Advisor tries to approve it'],
    run: async (ctx) => {
      ctx.result = await api(ctx, 'POST', `/address-changes/${ctx.changeId}/approve`, 'ADVISOR');
    },
  },
  {
    patterns: ['a Supervising Principal tries to approve it again'],
    run: async (ctx) => {
      ctx.result = await api(
        ctx,
        'POST',
        `/address-changes/${ctx.changeId}/approve`,
        'SUPERVISING_PRINCIPAL',
      );
    },
  },
  {
    patterns: ['the system refuses the approval with a forbidden error'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status === 403 && ctx.result.body?.error?.code === 'FORBIDDEN',
        'got status ' + ctx.result.status,
      );
    },
  },
  {
    patterns: ['the system refuses the approval with a conflict error'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status === 409 && ctx.result.body?.error?.code === 'CONFLICT',
        'got status ' + ctx.result.status,
      );
    },
  },
  {
    patterns: [
      'the change card hides the approve control from Tax Operations and shows a locked note naming the Supervising Principal as the role that must approve',
    ],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      const c = card(ctx);
      ctx.assert(
        (await c.getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
          0,
        'approve control shown',
      );
      await c.locator('.locked', { hasText: 'Supervising Principal' }).waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: [
      'the change card hides the approve control from the Advisor and shows a locked note naming Tax Operations as the role that must approve',
    ],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      const c = card(ctx);
      ctx.assert(
        (await c.getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
          0,
        'approve control shown',
      );
      await c.locator('.locked', { hasText: 'Tax Operations' }).waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['the change card shows the approve control to Tax Operations'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['a Tax Operations user approves it from the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page.locator('p.notice').filter({ hasText: 'Approved' }).waitFor();
    },
  },
  {
    patterns: ['the change becomes effective'],
    run: async (ctx) => {
      ctx.assert((await currentChange(ctx)).status === 'EFFECTIVE', 'change not effective');
    },
  },
  {
    patterns: ["the client's mailing address becomes the proposed address"],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) ===
          JSON.stringify((await currentChange(ctx)).proposedAddress),
        'address not updated',
      );
      const shown = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(shown.includes(NY.line1), 'page does not show new address');
    },
  },
  {
    patterns: ['the change card marks the change in effect'],
    run: async (ctx) => {
      const c = await step(ctx, 'In effect').getAttribute('class');
      ctx.assert(/is-done/.test(c), 'In effect not done');
      await card(ctx).getByText('Effective', { exact: true }).waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: [
      "the history gains the Tax Operations approval with that person's name, role and time, plus an entry that the address is effective, with earlier entries kept",
    ],
    run: async (ctx) => {
      const added = await historyKept(ctx, 2);
      const e = added.find((x) => x.role === 'TAX_OPERATIONS');
      ctx.assert(e && e.actor === 'Taylor Brooks' && e.at, 'tax approval entry missing');
      ctx.assert(
        added.some((x) => /effective/i.test(x.action + ' ' + x.detail)),
        'effective entry missing',
      );
    },
  },
  {
    patterns: ['the card shows the old and new address and the two flagged tax documents'],
    run: async (ctx) => {
      const c = card(ctx);
      const ch = await currentChange(ctx);
      const was = await c.locator('.diff-was').innerText();
      const neu = await c.locator('.diff-new').innerText();
      ctx.assert(was.includes(ch.previousAddress.line1), 'old address missing');
      ctx.assert(neu.includes(ch.proposedAddress.line1), 'new address missing');
      ctx.assert((await c.locator('.doc-list li').count()) === 2, 'expected two tax documents');
    },
  },
  {
    patterns: [
      'the client list summary and its note describe the change as waiting for tax review, not as waiting for the Supervising Principal',
    ],
    run: async (ctx) => {
      const stat = ctx.page.locator('.summary .stat', { hasText: 'Address changes to approve' });
      const t = await stat.innerText();
      ctx.assert(/tax review/i.test(t), 'summary does not mention tax review: ' + t);
      ctx.assert(!/Supervising Principal/i.test(t), 'summary mentions Supervising Principal: ' + t);
      const sub = await ctx.page.locator('.subtitle').innerText();
      ctx.assert(!/Supervising Principal/i.test(sub), 'subtitle mentions Supervising Principal');
    },
  },
];
