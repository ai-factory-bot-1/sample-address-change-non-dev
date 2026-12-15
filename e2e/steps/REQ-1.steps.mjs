/* eslint-disable -- generated code */
const actors = {
  Advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  'Supervising Principal': { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  Operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
  'Tax Operations': { name: 'Taylor Chen', role: 'TAX_OPERATIONS' },
};
const address = (state = 'NY', n = 0) => ({
  line1: `${100 + n} Broadway`,
  city: 'New York',
  state,
  postalCode: '10001',
});
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const text = async (l) => (await l.innerText()).replace(/\s+/g, ' ').trim();
const includes = (ctx, s, re, msg) => ctx.assert(re.test(s), msg || `Expected ${re} in ${s}`);
const ordered = (ctx, s, a, b) =>
  ctx.assert(
    s.toLowerCase().indexOf(a.toLowerCase()) >= 0 &&
      s.toLowerCase().indexOf(b.toLowerCase()) > s.toLowerCase().indexOf(a.toLowerCase()),
    `Expected ${a} before ${b}: ${s}`,
  );
const api = async (ctx, path, opts) => ctx.page.request.fetch(ctx.baseUrl + path, opts);
const get = async (ctx, path) => {
  const r = await api(ctx, path);
  if (!r.ok()) throw Error(`GET ${path}: ${r.status()}`);
  return r.json();
};
const post = async (ctx, path, data) => api(ctx, path, { method: 'POST', data });
const requireOk = async (r) => {
  if (!r.ok()) throw Error(`Setup failed ${r.status()}: ${await r.text()}`);
  return r.json();
};
async function init(ctx) {
  if (ctx.clients) return;
  ctx.clients = (await get(ctx, '/api/clients')).clients;
  ctx.client = ctx.clients[0];
  ctx.original = ctx.client.effectiveAddress;
  ctx.proposed = address();
}
async function create(ctx, client, stage = 1, n = 0) {
  const proposed = address('NY', n);
  const v = await requireOk(
    await post(ctx, `/api/clients/${client.id}/address-changes`, {
      actor: actors.Advisor,
      proposedAddress: proposed,
    }),
  );
  const change = v.addressChanges[0];
  if (stage >= 2)
    await requireOk(
      await post(ctx, `/api/address-changes/${change.id}/approve`, {
        actor: actors['Supervising Principal'],
      }),
    );
  if (stage >= 3)
    await requireOk(
      await post(ctx, `/api/address-changes/${change.id}/approve`, {
        actor: actors['Tax Operations'],
      }),
    );
  return { client, change, proposed };
}
async function setup(ctx, stage) {
  await init(ctx);
  const x = await create(ctx, ctx.client, stage);
  ctx.change = x.change;
  ctx.proposed = x.proposed;
  ctx.before = (await get(ctx, `/api/clients/${ctx.client.id}`)).addressChanges.find(
    (c) => c.id === ctx.change.id,
  ).history;
}
async function multi(ctx, third = false) {
  await init(ctx);
  ctx.first = await create(ctx, ctx.clients[0], 1, 0);
  ctx.second = await create(ctx, ctx.clients[1], 2, 1);
  if (third) ctx.third = await create(ctx, ctx.clients[2], 3, 2);
}
async function role(ctx, r) {
  await ctx.page
    .getByRole('combobox', { name: 'Acting as', exact: true })
    .selectOption(actors[r].role);
}
async function openClient(ctx, r = 'Advisor') {
  await ctx.page.goto(ctx.baseUrl + `/clients/${ctx.client.id}`);
  await role(ctx, r);
}
async function openList(ctx, r = 'Advisor') {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await role(ctx, r);
}
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.change.id}`, exact: true });
const mailing = (ctx) => ctx.page.getByRole('region', { name: 'Mailing address', exact: true });
const history = (ctx) => card(ctx).getByRole('region', { name: 'History', exact: true });
const row = (ctx, c) =>
  ctx.page
    .getByRole('row')
    .filter({ has: ctx.page.getByRole('link', { name: c.name, exact: true }) });
const summary = (ctx) =>
  ctx.page
    .locator('.summary .stat')
    .filter({ has: ctx.page.getByText('Address changes to approve', { exact: true }) });
const hint = (ctx) =>
  ctx.page
    .getByRole('region', { name: 'Change mailing address', exact: true })
    .locator('.route-hint');
const notice = (ctx) => ctx.page.locator('main .notice[role=status]');
async function checkAddress(ctx, loc, a) {
  const s = await text(loc);
  for (const v of [a.line1, a.city, a.state, a.postalCode])
    ctx.assert(s.includes(v), `Address missing ${v}: ${s}`);
}
async function checkStage(ctx, loc, stage) {
  const s = await text(loc);
  includes(ctx, s, new RegExp(stage, 'i'));
  includes(ctx, s, /approv|waiting|pending/i);
}
async function checkDocs(ctx) {
  const s = await text(card(ctx).locator('.docs'));
  includes(ctx, s, /state tax residency certification/i);
  includes(ctx, s, /state withholding election form/i);
}
async function fill(ctx, state) {
  const f = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(ctx.proposed.line1);
  await f.getByLabel('City', { exact: true }).fill(ctx.proposed.city);
  await f.getByLabel('State', { exact: true }).selectOption(state);
  await f.getByLabel('ZIP code', { exact: true }).fill(ctx.proposed.postalCode);
}
async function submit(ctx) {
  await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await notice(ctx).waitFor();
  const view = await get(ctx, `/api/clients/${ctx.client.id}`);
  ctx.change = view.addressChanges[0];
}
async function requestApproval(ctx, actor) {
  ctx.response = await post(ctx, `/api/address-changes/${ctx.change.id}/approve`, { actor });
  ctx.responseBody = await ctx.response.json();
}
async function checkHistoryUnchanged(ctx, effective = false) {
  await openClient(ctx);
  await checkAddress(ctx, mailing(ctx), effective ? ctx.proposed : ctx.original);
  const items = history(ctx).locator('ol > li');
  const current = await get(ctx, `/api/clients/${ctx.client.id}`);
  const events = current.addressChanges.find((c) => c.id === ctx.change.id).history;
  ctx.assert(
    JSON.stringify(events) === JSON.stringify(ctx.before),
    'History changed after refused approval',
  );
  ctx.assert(
    (await items.count()) === ctx.before.length,
    'History has additional or missing entries',
  );
}
async function checkApproval(ctx, roleName, name) {
  const items = history(ctx)
    .locator('ol > li')
    .filter({ hasText: name })
    .filter({ has: ctx.page.getByText('Approved', { exact: true }) });
  const s = await text(items);
  includes(ctx, s, new RegExp(roleName, 'i'));
  includes(ctx, s, /approv/i);
  ctx.assert((await items.locator('time[datetime]').count()) > 0, 'Approval time missing');
}
async function checkBreakdown(ctx) {
  for (const l of [summary(ctx), ctx.page.locator('.page-hd .subtitle')]) {
    const s = await text(l);
    includes(ctx, s, /\b2\b/);
    includes(ctx, s, /\b1\b[^;.]*supervising principal/i);
    includes(ctx, s, /\b1\b[^;.]*tax operations/i);
  }
}
export default [
  entry('a client has a current mailing address', async (c) => {
    await init(c);
  }),
  entry('a client has a move waiting for Supervising Principal approval', async (c) => setup(c, 1)),
  entry(
    'a client has a move waiting for Tax Operations approval after Supervising Principal approval',
    async (c) => setup(c, 2),
  ),
  entry(
    "a client's move has been approved by both reviewers and the new address is effective",
    async (c) => setup(c, 3),
  ),
  entry(
    'one client has a move waiting for Supervising Principal approval and another has a move waiting for Tax Operations approval',
    async (c) => multi(c),
  ),
  entry(
    'one client has a move waiting for Supervising Principal approval, another has a move waiting for Tax Operations approval, and a third has a fully approved move',
    async (c) => multi(c, true),
  ),
  entry('an Advisor submits a valid address in another state', async (c) => {
    await openClient(c);
    await fill(c, 'NY');
    await submit(c);
  }),
  entry('an Advisor submits a valid different address in the same state', async (c) => {
    c.proposed = address(c.original.state);
    await openClient(c);
    await fill(c, c.original.state);
    await submit(c);
  }),
  entry('an Advisor is completing an address change for a client', async (c) => {
    await init(c);
    await openClient(c);
  }),
  entry("the Advisor selects a state different from the client's current state", async (c) => {
    await fill(c, 'NY');
  }),
  entry("the Advisor selects the client's current state", async (c) => {
    c.proposed = address(c.original.state);
    await fill(c, c.original.state);
  }),
  entry(
    [
      'the Advisor submits the valid address',
      'the Advisor submits a valid different address in that state',
    ],
    submit,
  ),
  entry('the named Supervising Principal demo reviewer approves the move', async (c) => {
    await openClient(c, 'Supervising Principal');
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
    await notice(c).waitFor();
  }),
  entry('the named Tax Operations demo reviewer approves the move', async (c) => {
    await openClient(c, 'Tax Operations');
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
    await notice(c).waitFor();
  }),
  ...[
    ['the Supervising Principal opens the client page', 'Supervising Principal'],
    ['the Tax Operations demo reviewer opens the client page', 'Tax Operations'],
    ['an Operations user opens the client page', 'Operations'],
    ['an Advisor opens the client page', 'Advisor'],
  ].map(([p, r]) => entry(p, (c) => openClient(c, r))),
  ...[
    ['an Advisor opens the client list', 'Advisor'],
    ['a Supervising Principal opens the client list', 'Supervising Principal'],
    ['a Tax Operations user opens the client list', 'Tax Operations'],
  ].map(([p, r]) => entry(p, (c) => openList(c, r))),
  ...[
    ['an Advisor selects To approve on the client list', 'Advisor'],
    ['a Supervising Principal selects To approve on the client list', 'Supervising Principal'],
    ['a Tax Operations user selects To approve on the client list', 'Tax Operations'],
  ].map(([p, r]) =>
    entry(p, async (c) => {
      await openList(c, r);
      await c.page.getByRole('button', { name: /^To approve/ }).click();
    }),
  ),
  ...[
    ['the named Tax Operations demo reviewer requests approval through the API', 'Tax Operations'],
    [
      'the named Tax Operations demo reviewer requests approval again through the API',
      'Tax Operations',
    ],
    [
      'the named Supervising Principal demo reviewer requests approval again through the API',
      'Supervising Principal',
    ],
    ['an Operations user requests approval through the API', 'Operations'],
    ['an Advisor requests approval through the API', 'Advisor'],
  ].map(([p, r]) => entry(p, (c) => requestApproval(c, actors[r]))),
  entry(
    "a caller using the Tax Operations role but a name other than the named Tax Operations demo reviewer's name requests approval through the API",
    (c) => requestApproval(c, { ...actors['Tax Operations'], name: 'Other Reviewer' }),
  ),
  entry(
    "a caller using the Supervising Principal role but a name other than the named Supervising Principal demo reviewer's name requests approval through the API",
    (c) => requestApproval(c, { ...actors['Supervising Principal'], name: 'Other Reviewer' }),
  ),
  entry('an Advisor requests another valid address change through the API', async (c) => {
    c.response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
      actor: actors.Advisor,
      proposedAddress: address('CA', 9),
    });
    c.responseBody = await c.response.json();
  }),
  entry(
    ['the response refuses approval and gives a reason', 'the response refuses the second change'],
    async (c) => {
      c.assert(c.response.status() >= 400 && c.response.status() < 500, 'Expected refusal');
      ctxReason(c);
    },
  ),
  entry(
    'the response refuses approval and names Tax Operations as the required role',
    async (c) => {
      c.assert(c.response.status() >= 400 && c.response.status() < 500, 'Expected refusal');
      includes(c, c.responseBody?.error?.message || '', /Tax Operations/i);
    },
  ),
  entry(
    'the client page shows the original mailing address and no additional approval in the history',
    (c) => checkHistoryUnchanged(c),
  ),
  entry(
    'the client page still shows the new mailing address and no additional approval in the history',
    (c) => checkHistoryUnchanged(c, true),
  ),
  entry(
    [
      'the client page shows the move waiting for Supervising Principal approval',
      'the client page shows the original move still waiting for Supervising Principal approval',
    ],
    async (c) => {
      await openClient(c);
      await checkStage(c, card(c), 'Supervising Principal');
    },
  ),
  entry(
    [
      'the client page shows the move waiting for Tax Operations approval',
      'the client page shows the original move still waiting for Tax Operations approval',
    ],
    async (c) => {
      await openClient(c);
      await checkStage(c, card(c), 'Tax Operations');
    },
  ),
  entry(
    [
      'the current mailing address remains in effect',
      'the mailing address card shows the current address',
    ],
    (c) => checkAddress(c, mailing(c), c.original),
  ),
  entry('the client page shows the new mailing address as effective', async (c) => {
    await openClient(c);
    await checkAddress(c, mailing(c), c.proposed);
  }),
  entry(
    [
      'the change card shows the state tax residency certification and state withholding election form for review',
      'the change card still shows both flagged tax documents',
      'the card shows both flagged tax documents',
    ],
    checkDocs,
  ),
  entry(
    'the change card shows Supervising Principal approval before Tax Operations approval',
    async (c) =>
      ordered(
        c,
        await text(card(c).getByRole('list', { name: 'Progress', exact: true })),
        'Supervising Principal',
        'Tax Operations',
      ),
  ),
  ...[
    ['the card shows Supervising Principal approval as the current step', 'Supervising Principal'],
    ['the card shows Tax Operations approval as the current step', 'Tax Operations'],
  ].map(([p, r]) =>
    entry(p, async (c) =>
      includes(c, await text(card(c).locator('[aria-current=step]')), new RegExp(r, 'i')),
    ),
  ),
  entry('the card says the current mailing address remains in effect', async (c) =>
    includes(
      c,
      await text(card(c).locator('.approval')),
      /current.*address.*(remain|stay).*effect/i,
    ),
  ),
  entry(
    [
      'an approval action is available to the named Supervising Principal demo reviewer',
      'an approval action is available to the named Tax Operations demo reviewer',
    ],
    async (c) => {
      const b = card(c).getByRole('button', { name: 'Approve address change', exact: true });
      await b.waitFor();
      c.assert(await b.isEnabled(), 'Approval action disabled');
    },
  ),
  entry('the change card has no approval action', async (c) =>
    c.assert(
      (await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count()) === 0,
      'Approval action should be absent',
    ),
  ),
  entry('the card explains why approval is unavailable', async (c) =>
    includes(
      c,
      await text(card(c).locator('.approval')),
      /waiting.*(principal|tax operations)|only.*approv/i,
    ),
  ),
  entry('the change card has no approval step', async (c) => {
    const s = await text(card(c).getByRole('list', { name: 'Progress', exact: true }));
    c.assert(!/principal approval|tax operations approval/i.test(s), 'Unexpected approval step');
  }),
  entry(
    "the history shows the Supervising Principal approval with the reviewer's name, role and approval time",
    (c) => checkApproval(c, 'Supervising Principal', 'Priya Shah'),
  ),
  entry(
    "the history shows the Supervising Principal approval followed by the Tax Operations approval, each with the reviewer's name, role and approval time",
    async (c) => {
      await checkApproval(c, 'Supervising Principal', 'Priya Shah');
      await checkApproval(c, 'Tax Operations', 'Taylor Chen');
      ordered(c, await text(history(c)), 'Priya Shah', 'Taylor Chen');
    },
  ),
  entry('the earlier history entries remain visible', async (c) => {
    const s = await text(history(c));
    for (const e of c.before || c.change.history) {
      includes(c, s, new RegExp(e.action, 'i'));
      includes(c, s, new RegExp(e.actor, 'i'));
    }
  }),
  entry(
    'the history shows the previous address, the new address, the effective time and who made the change',
    async (c) => {
      const h = history(c);
      await checkAddress(c, h, c.original);
      await checkAddress(c, h, c.proposed);
      const s = await text(h);
      includes(c, s, /effective/i);
      includes(c, s, /Alex Morgan/i);
      const effective = h.locator('ol > li').filter({ hasText: /address effective/i });
      c.assert((await effective.locator('time[datetime]').count()) > 0, 'Effective time missing');
    },
  ),
  entry(
    'the hint says the move needs Supervising Principal approval followed by Tax Operations approval',
    async (c) => ordered(c, await text(hint(c)), 'Supervising Principal', 'Tax Operations'),
  ),
  entry(
    'the notice says the move needs Supervising Principal approval followed by Tax Operations approval',
    async (c) => ordered(c, await text(notice(c)), 'Supervising Principal', 'Tax Operations'),
  ),
  entry('the hint says the current address stays effective until both approvals', async (c) =>
    includes(
      c,
      await text(hint(c)),
      /current address.*(stays|remains).*effective.*both approvals/i,
    ),
  ),
  entry('the notice says the current address stays effective until both approvals', async (c) =>
    includes(
      c,
      await text(notice(c)),
      /current address.*(stays|remains).*effective.*both approvals/i,
    ),
  ),
  entry('the hint says the change takes effect as soon as it is submitted', async (c) =>
    includes(c, await text(hint(c)), /takes effect.*(submit|immediate)/i),
  ),
  entry('the notice says the new address is effective', async (c) =>
    includes(c, await text(notice(c)), /new address.*effective/i),
  ),
  entry('the client list shows the new address and no open change for the client', async (c) => {
    await openList(c);
    await checkAddress(c, row(c, c.client), c.proposed);
    includes(c, await text(row(c, c.client)), /none open|no.*change/i);
  }),
  entry('the client is not counted as pending', async (c) => {
    const s = await text(summary(c));
    includes(c, s, /\b0\b/);
  }),
  entry('a user opens the Acting as picker', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).click();
  }),
  entry(
    'the picker offers Tax Operations separately from Operations, Advisor and Supervising Principal',
    async (c) => {
      for (const r of Object.keys(actors))
        await c.page.getByRole('option', { name: r, exact: true }).waitFor({ state: 'attached' });
    },
  ),
  entry('the user selects each role in turn', async (c) => {
    c.names = [];
    for (const r of Object.keys(actors)) {
      await role(c, r);
      c.names.push(await text(c.page.locator('.topbar .user-name')));
    }
  }),
  entry(
    'the top bar shows a named demo user for each role, with a distinct name for each',
    async (c) => {
      c.assert(
        c.names.every(Boolean) && new Set(c.names).size === 4,
        'Demo names missing or not distinct',
      );
      for (const a of Object.values(actors))
        c.assert(c.names.includes(a.name), `Missing ${a.name}`);
    },
  ),
  entry('the application does not ask the user to sign in', async (c) =>
    c.assert(
      (await c.page.getByRole('button', { name: /sign in|log in/i }).count()) === 0,
      'Sign in requested',
    ),
  ),
  entry('a caller requests the client list through the API', async (c) => {
    c.list = (await get(c, '/api/clients')).clients;
  }),
  entry(
    'the response identifies the first client as waiting for Supervising Principal approval',
    async (c) =>
      includes(
        c,
        JSON.stringify(c.list.find((x) => x.id === c.first.client.id).pendingChangeStatus),
        /principal/i,
      ),
  ),
  entry(
    'the response identifies the second client as waiting for Tax Operations approval',
    async (c) =>
      includes(
        c,
        JSON.stringify(c.list.find((x) => x.id === c.second.client.id).pendingChangeStatus),
        /tax.operations/i,
      ),
  ),
  entry("the client's entry has no pending status", async (c) =>
    c.assert(
      !c.list.find((x) => x.id === c.client.id).pendingChangeStatus,
      'Pending status remains',
    ),
  ),
  entry("the first client's row shows that Supervising Principal approval is next", (c) =>
    checkStage(c, row(c, c.first.client), 'Supervising Principal'),
  ),
  entry("the second client's row shows that Tax Operations approval is next", (c) =>
    checkStage(c, row(c, c.second.client), 'Tax Operations'),
  ),
  entry('both rows show their current mailing addresses', async (c) => {
    await checkAddress(c, row(c, c.first.client), c.first.client.effectiveAddress);
    await checkAddress(c, row(c, c.second.client), c.second.client.effectiveAddress);
  }),
  entry("the client's row shows no pending change", async (c) =>
    includes(c, await text(row(c, c.client)), /none open|no.*change/i),
  ),
  entry('the row shows the new mailing address', (c) =>
    checkAddress(c, row(c, c.client), c.proposed),
  ),
  entry(
    [
      'the summary and subtitle count two pending moves, with one waiting for Supervising Principal approval and one for Tax Operations approval',
      'the summary and subtitle count both moves and show the count for each approval stage',
    ],
    checkBreakdown,
  ),
  entry('the summary does not say the moves are waiting for the Advisor', async (c) =>
    c.assert(
      !/waiting for you|waiting for advisor/i.test(await text(summary(c))),
      'Summary claims Advisor work',
    ),
  ),
  entry(
    'the summary does not say the Tax Operations approval is waiting for the Supervising Principal',
    async (c) =>
      c.assert(
        !/tax operations[^;.]*waiting for you/i.test(await text(summary(c))),
        'Tax work attributed to Principal',
      ),
  ),
  entry(
    'the summary does not say the Supervising Principal approval is waiting for Tax Operations',
    async (c) =>
      c.assert(
        !/supervising principal[^;.]*waiting for you/i.test(await text(summary(c))),
        'Principal work attributed to Tax Operations',
      ),
  ),
  entry('the list shows both clients with pending moves', async (c) => {
    await row(c, c.first.client).waitFor();
    await row(c, c.second.client).waitFor();
  }),
  entry('the list does not show the client with the fully approved move', async (c) =>
    c.assert((await row(c, c.third.client).count()) === 0, 'Completed client still shown'),
  ),
  entry('the pending note says Supervising Principal approval is next', (c) =>
    checkStage(c, mailing(c).locator('.pending-note'), 'Supervising Principal'),
  ),
  entry('the pending note says Tax Operations approval is next', (c) =>
    checkStage(c, mailing(c).locator('.pending-note'), 'Tax Operations'),
  ),
];
function ctxReason(c) {
  if (c.responseBody?.error?.message) {
    if (c.responseBody.error.message.includes('Tax Operations')) c.requiredRoleMentioned = true;
  }
  c.assert(!!c.responseBody?.error?.message, 'Refusal reason missing');
}
