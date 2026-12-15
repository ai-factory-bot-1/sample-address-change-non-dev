/* eslint-disable -- generated code */
const actors = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  principal: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  tax: { name: 'Jordan Lee', role: 'TAX_OPERATIONS' },
  operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
};
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const checkText = async (ctx, loc, regex, message) =>
  ctx.assert(regex.test(await loc.innerText()), message);
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
const mailing = (ctx) => ctx.page.getByRole('region', { name: 'Mailing address', exact: true });
const history = (ctx) => card(ctx).getByRole('region', { name: 'History', exact: true });
const row = (ctx, client = ctx.client) =>
  ctx.page
    .locator('tbody tr')
    .filter({ has: ctx.page.getByRole('link', { name: client.name, exact: true }) });
const stat = (ctx, label) =>
  ctx.page
    .locator('.summary .stat')
    .filter({ has: ctx.page.locator('dt').getByText(label, { exact: true }) });
const picker = (ctx) => ctx.page.getByRole('combobox', { name: 'Acting as', exact: true });
async function get(ctx, path) {
  const r = await ctx.page.request.get(ctx.baseUrl + path);
  if (!r.ok()) throw new Error(`GET ${path}: ${r.status()}`);
  return r.json();
}
async function post(ctx, path, data) {
  return ctx.page.request.post(ctx.baseUrl + path, { data });
}
async function initial(ctx, index = 0) {
  const list = await get(ctx, '/api/clients');
  ctx.client = list.clients[index];
  ctx.original = ctx.client.effectiveAddress;
  ctx.proposed = {
    line1: '99 Test Avenue',
    city: 'Albany',
    state: ctx.original.state === 'NY' ? 'NJ' : 'NY',
    postalCode: '10001',
  };
}
async function submit(ctx, same = false, actor = actors.advisor) {
  if (same) ctx.proposed = { ...ctx.original, line1: '99 Test Avenue' };
  const r = await post(ctx, `/api/clients/${ctx.client.id}/address-changes`, {
    actor,
    proposedAddress: ctx.proposed,
  });
  ctx.response = r;
  ctx.body = await r.json();
  if (r.ok()) ctx.changeId = ctx.body.addressChanges[0].id;
  return r;
}
async function approve(ctx, actor, id = ctx.changeId) {
  const r = await post(ctx, `/api/address-changes/${id}/approve`, { actor });
  ctx.response = r;
  ctx.body = await r.json();
  return r;
}
async function setupPending(ctx, index = 0, tax = false) {
  await initial(ctx, index);
  let r = await submit(ctx);
  if (!r.ok()) throw new Error(`Setup submission failed: ${r.status()}`);
  if (tax) {
    r = await approve(ctx, actors.principal);
    if (!r.ok()) throw new Error(`Setup first approval failed: ${r.status()}`);
  }
}
async function openClient(ctx, role) {
  await ctx.page.goto(`${ctx.baseUrl}/clients/${ctx.client.id}`);
  if (role) await picker(ctx).selectOption(actors[role].role);
  await mailing(ctx).waitFor();
}
async function openList(ctx, role) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  if (role) await picker(ctx).selectOption(actors[role].role);
  await ctx.page.locator('.summary').waitFor();
}
async function attempt(ctx, actor, id) {
  await approve(ctx, actor, id);
  ctx.view = await get(ctx, `/api/clients/${ctx.client.id}`);
  await openClient(ctx);
}
async function list(ctx) {
  ctx.list = (await get(ctx, '/api/clients')).clients;
}
async function status(ctx, label) {
  await checkText(
    ctx,
    card(ctx).locator('.badge'),
    new RegExp(label, 'i'),
    `Expected ${label} status`,
  );
}
async function address(ctx, a) {
  await checkText(
    ctx,
    mailing(ctx).getByTestId('effective-address'),
    new RegExp(fmt(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    'Wrong effective address',
  );
}
async function docs(ctx) {
  const items = await card(ctx).locator('.doc-list li').allTextContents();
  ctx.assert(
    items.includes('State tax residency certification') &&
      items.includes('State withholding election form'),
    'Flagged documents missing',
  );
}
async function diff(ctx) {
  await checkText(
    ctx,
    card(ctx).locator('.diff-was dd'),
    new RegExp(ctx.original.line1),
    'Original address missing',
  );
  await checkText(
    ctx,
    card(ctx).locator('.diff-new dd'),
    new RegExp(ctx.proposed.line1),
    'Proposed address missing',
  );
}
async function refusal(ctx, regex) {
  ctx.assert(!ctx.response.ok(), 'Request should be refused');
  const msg = ctx.body.error?.message || '';
  ctx.assert(regex.test(msg), 'Refusal should explain the reason');
  for (const value of [
    ctx.client.name,
    ctx.client.email,
    ctx.client.accountNumber,
    ctx.original.line1,
    ctx.proposed.line1,
  ])
    ctx.assert(!msg.includes(value), 'Refusal contains client personal data');
}
async function historyEntries(ctx) {
  await history(ctx).waitFor();
  return history(ctx).locator('.timeline > li');
}
async function historyCheck(ctx, final) {
  const entries = await historyEntries(ctx);
  const count = await entries.count();
  ctx.assert(count >= (final ? 5 : 3), 'Missing history entries');
  const expected = [
    'Address change requested',
    'Sent for approval',
    'Approved',
    ...(final ? ['Approved'] : []),
  ];
  for (let i = 0; i < Math.min(count, expected.length); i++)
    await checkText(
      ctx,
      entries.nth(i).locator('.timeline-hd b'),
      new RegExp('^' + expected[i] + '$', 'i'),
      'History order incorrect',
    );
  for (const [i, actor, role] of [
    [2, 'Priya Shah', 'Supervising Principal'],
    ...(final ? [[3, 'Jordan Lee', 'Tax Operations']] : []),
  ]) {
    if (count > i) {
      await checkText(
        ctx,
        entries.nth(i).locator('p.meta'),
        new RegExp(`${actor}.*${role}`, 'i'),
        'Approval identity missing',
      );
      ctx.assert(
        !!(await entries.nth(i).locator('time').getAttribute('datetime')),
        'Approval time missing',
      );
    }
  }
}
const steps = [];
function add(patterns, run) {
  steps.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
}
add('The application is open', async (c) => c.page.goto(c.baseUrl));
add('A user opens the Acting as picker', async (c) => picker(c).click());
add(
  'The picker lists Tax Operations separately from Advisor, Supervising Principal and Operations',
  async (c) => {
    const labels = await picker(c).locator('option').allTextContents();
    for (const x of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'])
      c.assert(labels.filter((y) => y.trim() === x).length === 1, `Missing separate ${x} option`);
  },
);
add('The user selects Tax Operations', async (c) => picker(c).selectOption('TAX_OPERATIONS'));
add("The top bar shows the Tax Operations reviewer's fictional name and initials", async (c) => {
  const chip = c.page.locator('.topbar .user-chip');
  await checkText(c, chip.locator('.user-name'), /Jordan Lee/, 'Reviewer name missing');
  await checkText(c, chip.locator('.avatar'), /JL/, 'Reviewer initials missing');
});
add('A user has selected Tax Operations in the Acting as picker', async (c) => {
  await c.page.goto(c.baseUrl);
  await picker(c).selectOption('TAX_OPERATIONS');
});
add('The user reloads the application', async (c) => c.page.reload());
add('Tax Operations is selected in the Acting as picker', async (c) =>
  c.assert((await picker(c).inputValue()) === 'TAX_OPERATIONS', 'Role not remembered'),
);
add(
  [
    'A fictional client has no pending address change',
    'A fictional client has an effective mailing address',
  ],
  async (c) => initial(c),
);
add('A Tax Operations reviewer submits a valid address change request through the API', async (c) =>
  submit(c, false, actors.tax),
);
add(
  'The API refuses the request because the Advisor role is required, rather than treating Tax Operations as an unknown role',
  async (c) => refusal(c, /advisor/i),
);
add("An Advisor submits a valid different address in the client's current state", async (c) => {
  await submit(c, true);
  await openClient(c);
});
add('An Advisor submits a valid address in another state', async (c) => {
  await submit(c);
  await openClient(c);
});
add(
  [
    'The client page shows the new address as effective',
    'The client page shows the proposed address as the mailing address',
    'The client view still shows the new address as effective',
  ],
  async (c) => address(c, c.proposed),
);
add('The change shows the submitting Advisor', async (c) =>
  checkText(c, card(c).locator('.meta').first(), /Alex Morgan/i, 'Submitting Advisor missing'),
);
add('The change has no flagged documents or approval steps', async (c) => {
  await card(c).waitFor();
  c.assert((await card(c).locator('.doc-list li').count()) === 0, 'Unexpected documents');
  const labels = await card(c).locator('.steps .step-label').allTextContents();
  c.assert(
    !labels.includes('Supervising Principal') && !labels.includes('Tax Operations'),
    'Unexpected approval steps',
  );
});
add('The change is waiting for the Supervising Principal', async (c) =>
  status(c, 'Waiting for Supervising Principal'),
);
add('The change is waiting for Tax Operations', async (c) =>
  status(c, 'Waiting for Tax Operations'),
);
add('The change is effective', async (c) => status(c, '^Effective$'));
add(
  'The change shows the State tax residency certification and State withholding election form as flagged documents',
  docs,
);
add(
  [
    'The client page shows the original address as effective',
    'The client view still shows the same effective mailing address',
  ],
  async (c) => address(c, c.original),
);
add('The change shows the current and proposed addresses', diff);
add('A fictional client has a move waiting for the Supervising Principal', async (c) =>
  setupPending(c),
);
add(
  [
    'A fictional client has a move waiting for Tax Operations after approval by a distinct Supervising Principal',
    'A fictional client has a move waiting for Tax Operations after approval by a Supervising Principal',
  ],
  async (c) => setupPending(c, 0, true),
);
add('A Supervising Principal approves the move', async (c) => {
  await approve(c, actors.principal);
  await openClient(c);
});
add('The Tax Operations reviewer approves the move', async (c) => {
  await approve(c, actors.tax);
  await openClient(c);
});
add('The mailing address card says the change is waiting for Tax Operations', async (c) =>
  checkText(c, mailing(c).locator('.pending-note'), /Tax Operations/i, 'Next reviewer missing'),
);
add(
  "The change history shows the request and sent-for-approval entries followed by a separate approval entry with the Supervising Principal's name, role and time",
  async (c) => historyCheck(c, false),
);
add(
  'The history does not yet show a Tax Operations approval or an address-effective entry',
  async (c) => {
    const e = await historyEntries(c);
    const heads = await e.locator('.timeline-hd b').allTextContents();
    const metas = await e.locator('p.meta').allTextContents();
    c.assert(
      !heads.includes('Address effective') && !metas.some((x) => /Tax Operations/i.test(x)),
      'Unexpected history entry',
    );
  },
);
add(
  "The change history shows the request, sent-for-approval and Supervising Principal approval entries followed by a separate Tax Operations approval entry with the reviewer's name, role and time",
  async (c) => historyCheck(c, true),
);
add(
  'The history then shows an address-effective entry with the previous and new addresses, the time and who made the address effective',
  async (c) => {
    const e = await historyEntries(c);
    const n = await e.count();
    if (n < 5) {
      c.assert(false, 'Effective event missing');
      return;
    }
    const item = e.nth(4);
    await checkText(c, item.locator('b'), /Address effective/i, 'Effective event missing');
    await checkText(
      c,
      item.locator('.body-sm'),
      new RegExp(`${c.original.line1}.*${c.proposed.line1}`),
      'Addresses missing from effective event',
    );
    await checkText(
      c,
      item.locator('p.meta'),
      /Jordan Lee.*Tax Operations/i,
      'Effective actor missing',
    );
    c.assert(!!(await item.locator('time').getAttribute('datetime')), 'Effective time missing');
  },
);
add(
  'An Advisor attempts to approve the move through the API and reads the client view',
  async (c) => attempt(c, actors.advisor),
);
add(
  'An Operations user attempts to approve the move through the API and reads the client view',
  async (c) => attempt(c, actors.operations),
);
add(
  'A Tax Operations actor with the same name as the Supervising Principal attempts final approval through the API and reads the client view',
  async (c) => attempt(c, { ...actors.tax, name: actors.principal.name }),
);
add(
  'A Tax Operations reviewer attempts to approve the move through the API and reads the client view',
  async (c) => attempt(c, actors.tax),
);
add(
  'The Supervising Principal attempts to approve the move again through the API and reads the client view',
  async (c) => attempt(c, actors.principal),
);
add(
  'The Tax Operations reviewer attempts to approve the move again through the API and reads the client view',
  async (c) => attempt(c, actors.tax),
);
add(
  'A Supervising Principal attempts through the API to approve an address change that cannot be found and reads the client view',
  async (c) => attempt(c, actors.principal, 'AC-999999'),
);
add(
  [
    'The API explains that the approval is refused without including client personal data',
    'The API explains why the approval is refused without including client personal data',
  ],
  async (c) => refusal(c, /approv|role|waiting/i),
);
add(
  'The API explains that the same person cannot give both approvals without including client personal data',
  async (c) => refusal(c, /same person.*both approvals/i),
);
add(
  'The API explains that the first approval is required without including client personal data',
  async (c) => refusal(c, /Supervising Principal/i),
);
add(
  'The API explains that the change is already effective without including client personal data',
  async (c) => refusal(c, /already effective/i),
);
add(
  'The API explains that the change cannot be found without including client personal data',
  async (c) => refusal(c, /not found/i),
);
add(
  'The client view still shows the move waiting for the Supervising Principal and the original address as effective',
  async (c) => {
    await status(c, 'Waiting for Supervising Principal');
    await address(c, c.original);
  },
);
add(
  'The client view still shows the move waiting for Tax Operations and the original address as effective',
  async (c) => {
    await status(c, 'Waiting for Tax Operations');
    await address(c, c.original);
  },
);
add('The change history shows only one Supervising Principal approval', async (c) => {
  const e = await historyEntries(c);
  const all = await e.allTextContents();
  c.assert(
    all.filter((x) => /Approved/.test(x) && /Supervising Principal/.test(x)).length === 1,
    'Expected one principal approval',
  );
});
add('The change history shows only one Tax Operations approval', async (c) => {
  const e = await historyEntries(c);
  const all = await e.allTextContents();
  c.assert(
    all.filter((x) => /^Approved/.test(x.trim()) && /Tax Operations/.test(x)).length === 1,
    'Expected one tax approval',
  );
});
add("A fictional client's move is effective after both approvals", async (c) => {
  await setupPending(c, 0, true);
  await approve(c, actors.tax);
});
add(
  'An Advisor submits another valid address change for that client through the API',
  async (c) => {
    c.proposed = { ...c.proposed, line1: '100 Test Avenue' };
    await submit(c);
    await openClient(c);
  },
);
add('The API refuses the second change', async (c) =>
  c.assert(!c.response.ok(), 'Second request accepted'),
);
add(
  'The client page says the current address stays in effect until both approvals are recorded',
  async (c) =>
    checkText(
      c,
      mailing(c).locator('.pending-note'),
      /stays in effect until both approvals/i,
      'Missing both-approvals condition',
    ),
);
add('A Supervising Principal opens the client page', async (c) => openClient(c, 'principal'));
add('A Tax Operations reviewer opens the client page', async (c) => openClient(c, 'tax'));
add(
  'The change card shows Supervising Principal, Tax Operations and In effect in that order',
  async (c) => {
    const labels = await card(c).locator('.steps .step-label').allTextContents();
    const a = labels.indexOf('Supervising Principal'),
      b = labels.indexOf('Tax Operations'),
      d = labels.indexOf('In effect');
    c.assert(a >= 0 && b > a && d > b, 'Wrong progress order');
  },
);
for (const role of ['Supervising Principal', 'Tax Operations'])
  add(
    `The ${role} step is current and its caption indicates that it is waiting for the selected role`,
    async (c) => {
      const step = card(c)
        .locator('.steps li')
        .filter({ has: c.page.locator('.step-label').getByText(role, { exact: true }) });
      c.assert((await step.getAttribute('aria-current')) === 'step', 'Wrong current step');
      await checkText(
        c,
        step.locator('.step-caption'),
        /needs you/i,
        'Selected reviewer caption missing',
      );
    },
  );
for (const role of ['Supervising Principal', 'Tax Operations']) {
  add(
    `The card shows the flagged documents, current and proposed addresses, and ${role === 'Supervising Principal' ? 'the Supervising Principal' : 'Tax Operations'} as the next reviewer`,
    async (c) => {
      await docs(c);
      await diff(c);
      await checkText(
        c,
        card(c).locator('.approval > p').first(),
        new RegExp(role, 'i'),
        'Wrong next reviewer',
      );
    },
  );
  add(
    `The change card names ${role === 'Supervising Principal' ? 'the Supervising Principal' : 'Tax Operations'} as the next reviewer`,
    async (c) =>
      checkText(
        c,
        card(c).locator('.approval > p').first(),
        new RegExp(role, 'i'),
        'Wrong next reviewer',
      ),
  );
}
add('The approval action is available', async (c) =>
  c.assert(
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).isEnabled(),
    'Approval unavailable',
  ),
);
add('The approval action is not shown', async (c) => {
  await card(c).waitFor();
  c.assert(
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Approval action should be hidden',
  );
});
add(
  'The mailing address card shows the original address and names the Supervising Principal as the next reviewer',
  async (c) => {
    await address(c, c.original);
    await checkText(
      c,
      mailing(c).locator('.pending-note'),
      /Supervising Principal/i,
      'Wrong next reviewer',
    );
  },
);
add('A caller requests the client list through the API', list);
for (const [role, value] of [
  ['Supervising Principal', 'PENDING_PRINCIPAL_APPROVAL'],
  ['Tax Operations', 'PENDING_TAX_OPERATIONS_APPROVAL'],
])
  add(
    `The client's pending change status identifies ${role === 'Supervising Principal' ? 'the Supervising Principal' : 'Tax Operations'} as the reviewer being waited for`,
    async (c) =>
      c.assert(
        c.list.find((x) => x.id === c.client.id)?.pendingChangeStatus === value,
        'Wrong pending status',
      ),
  );
add(
  'The Tax Operations reviewer approves the move and a caller requests the client list through the API',
  async (c) => {
    await approve(c, actors.tax);
    await list(c);
  },
);
add(
  "An Advisor submits a valid different address in the client's current state and a caller requests the client list through the API",
  async (c) => {
    await submit(c, true);
    await list(c);
  },
);
add("The client's list entry has no pending change status", async (c) => {
  const entry = c.list.find((x) => x.id === c.client.id);
  c.assert(!!entry && !entry.pendingChangeStatus, 'Pending status remains');
});
add(
  'One fictional client has a move waiting for the Supervising Principal and another has a move waiting for Tax Operations',
  async (c) => {
    await setupPending(c, 0);
    c.first = c.client;
    await setupPending(c, 1, true);
    c.second = c.client;
  },
);
add('A third fictional client has no open address change', async (c) => {
  const clients = (await get(c, '/api/clients')).clients;
  c.third = clients[2];
  c.assert(!!c.third && !c.third.pendingChangeStatus, 'Third client has an open change');
  c.noOpenCount = clients.filter((client) => !client.pendingChangeStatus).length;
});
add('A Supervising Principal opens the Clients list', async (c) => openList(c, 'principal'));
add('A Tax Operations reviewer opens the Clients list', async (c) => openList(c, 'tax'));
add(
  'The address changes to approve count is two and the no open changes figure is one',
  async (c) => {
    c.assert(
      (await stat(c, 'Address changes to approve').locator('.figure').innerText()).trim() === '2',
      'Wrong pending count',
    );
    c.assert(
      Number(await stat(c, 'No open changes').locator('.figure').innerText()) === c.noOpenCount,
      'Wrong no-open count',
    );
  },
);
add('The subtitle says two address changes need approval', async (c) =>
  checkText(
    c,
    c.page.locator('.page-hd .subtitle'),
    /2 address changes need approval/i,
    'Wrong subtitle',
  ),
);
add(
  [
    'The note identifies the move waiting for the Supervising Principal as waiting for the selected role',
    'The note identifies the move as waiting for the selected role',
  ],
  async (c) =>
    checkText(
      c,
      stat(c, 'Address changes to approve').locator('.stat-note'),
      /1 waiting for you/i,
      'Wrong waiting-for-you note',
    ),
);
add('The note does not identify the move as waiting for the selected role', async (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.stat-note'),
    /waiting for other reviewers/i,
    'Wrong waiting-for-you note',
  ),
);
add('The address changes to approve count includes the move', async (c) =>
  c.assert(
    Number(await stat(c, 'Address changes to approve').locator('.figure').innerText()) >= 1,
    'Move omitted from count',
  ),
);
for (const role of ['Supervising Principal', 'Tax Operations'])
  add(
    `The client's row shows the original mailing address and identifies ${role === 'Supervising Principal' ? 'the Supervising Principal' : 'Tax Operations'} as the next reviewer`,
    async (c) => {
      await checkText(
        c,
        row(c).locator('td').nth(3),
        new RegExp(c.original.line1),
        'Wrong row address',
      );
      await checkText(c, row(c).locator('.badge'), new RegExp(role, 'i'), 'Wrong row status');
    },
  );
add('The row indicates that the move is waiting for the selected role', async (c) =>
  checkText(
    c,
    row(c).locator('td').nth(4).locator('.cell-sub'),
    /waiting for you/i,
    'Row does not identify selected reviewer',
  ),
);
add('The Tax Operations reviewer approves the move and opens the Clients list', async (c) => {
  await approve(c, actors.tax);
  await openList(c, 'tax');
});
add("The client's row shows the new mailing address and no pending status", async (c) => {
  await checkText(
    c,
    row(c).locator('td').nth(3),
    new RegExp(c.proposed.line1),
    'Wrong row address',
  );
  c.assert((await row(c).locator('.badge').count()) === 0, 'Pending badge remains');
});
add('An Advisor opens the Clients list and selects To approve', async (c) => {
  await openList(c, 'advisor');
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /To approve/ })
    .click();
});
add(
  'The Tax Operations reviewer approves the move and selects To approve on the Clients list',
  async (c) => {
    await approve(c, actors.tax);
    await openList(c, 'tax');
    await c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: /To approve/ })
      .click();
  },
);
add('The filter count includes both pending moves', async (c) =>
  checkText(c, c.page.locator('.segments .segment-count'), /^2$/, 'Wrong filter count'),
);
add('Both clients with pending moves are shown', async (c) => {
  c.assert(
    (await row(c, c.first).count()) === 1 && (await row(c, c.second).count()) === 1,
    'Pending rows missing',
  );
});
add('The client with no open address change is not shown', async (c) => {
  await c.page.locator('.table-card').waitFor();
  c.assert((await row(c, c.third).count()) === 0, 'Unchanged client shown');
});
add('The client is not shown in the filtered list', async (c) => {
  await c.page.locator('.table-card').waitFor();
  c.assert((await row(c).count()) === 0, 'Effective client shown');
});
add('The filter count no longer includes the move', async (c) => {
  await c.page.getByRole('group', { name: 'Show', exact: true }).waitFor();
  c.assert(
    (await c.page.locator('.segments .segment-count').count()) === 0,
    'Filter count still includes move',
  );
});
export default steps;
