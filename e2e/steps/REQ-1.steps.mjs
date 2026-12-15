/* eslint-disable -- generated code */
const actors = {
  ADVISOR: 'Alex Morgan',
  SUPERVISING_PRINCIPAL: 'Priya Shah',
  OPERATIONS: 'Sam Rivera',
  TAX_OPERATIONS: 'Jordan Lee',
};
const actor = (role) => ({ role, name: actors[role] });
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const detail = (c) => get(c, `/api/clients/${c.client.id}`);
const address = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const mailing = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const progress = (c) => card(c).getByRole('list', { name: 'Progress', exact: true });
const text = async (l) => (await l.innerText()).toLowerCase();
const has = (c, value, ...terms) =>
  c.assert(
    terms.every((t) => value.toLowerCase().includes(t.toLowerCase())),
    `Expected ${terms.join(', ')} in ${value}`,
  );
const setup = async (c, index = 0) => {
  const clients = (await get(c, '/api/clients')).clients;
  c.client = clients[index];
  c.old = c.client.effectiveAddress;
  c.proposed = {
    line1: `${100 + index} Test Avenue`,
    city: 'Austin',
    state: c.old.state === 'TX' ? 'CA' : 'TX',
    postalCode: '78701',
  };
};
const propose = async (c) => {
  const r = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: actor('ADVISOR'),
    proposedAddress: c.proposed,
  });
  if (!r.ok()) throw new Error(`Setup proposal failed: ${r.status()} ${await r.text()}`);
  c.changeId = (await r.json()).addressChanges[0].id;
};
const approveApi = async (c, role, name = actors[role]) =>
  post(c, `/api/address-changes/${c.changeId}/approve`, { actor: { role, name } });
const advance = async (c, role) => {
  const r = await approveApi(c, role);
  if (!r.ok()) throw new Error(`Setup approval failed: ${await r.text()}`);
};
const pending = async (c, stage) => {
  await setup(c);
  await propose(c);
  if (stage !== 'principal') await advance(c, 'SUPERVISING_PRINCIPAL');
  if (stage === 'effective') await advance(c, 'TAX_OPERATIONS');
};
const open = async (c, role) => {
  await c.page.goto(`${c.baseUrl}/clients/${c.client.id}`);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  await card(c).waitFor();
};
const uiApprove = async (c, role) => {
  await open(c, role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
};
const submitUI = async (c, same) => {
  if (same) c.proposed.state = c.old.state;
  await c.page.goto(`${c.baseUrl}/clients/${c.client.id}`);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption('ADVISOR');
  const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await form.getByLabel('Street address', { exact: true }).fill(c.proposed.line1);
  await form.getByLabel('City', { exact: true }).fill(c.proposed.city);
  await form.getByLabel('State', { exact: true }).selectOption(c.proposed.state);
  await form.getByLabel('ZIP code', { exact: true }).fill(c.proposed.postalCode);
  await form.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.getByRole('article').first().waitFor();
  c.changeId = (await detail(c)).addressChanges[0].id;
};
const requestApproval = async (c, role, name) => {
  c.before = await detail(c);
  c.response = await approveApi(c, role, name);
};
const checkStatus = async (c, status) => {
  const v = await detail(c);
  c.assert(
    v.addressChanges[0].status === status && v.addressChanges[0].id === c.changeId,
    'Original request status',
  );
};
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('A client has a current mailing address and no pending address change', async (c) => setup(c));
add('An Advisor submits a valid mailing address in another state', async (c) => submitUI(c, false));
add('An Advisor submits a valid different mailing address in the same state', async (c) =>
  submitUI(c, true),
);
add('An Advisor is on the address change form for a client', async (c) => {
  await setup(c);
  await c.page.goto(`${c.baseUrl}/clients/${c.client.id}`);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption('ADVISOR');
});
add('The Advisor selects a state different from the current state', async (c) =>
  c.page.getByLabel('State', { exact: true }).selectOption(c.proposed.state),
);
add(
  'The form shows that the Supervising Principal approves first and Tax Operations approves second',
  async (c) => {
    const t = await text(c.page.locator('.route-hint'));
    c.assert(
      t.indexOf('supervising principal') >= 0 &&
        t.indexOf('tax operations') > t.indexOf('supervising principal'),
      'Approval order',
    );
  },
);
add('A client has a move waiting for Supervising Principal approval', async (c) =>
  pending(c, 'principal'),
);
add('A client has a move waiting for Tax Operations approval', async (c) => pending(c, 'tax'));
add("A client's move has become effective", async (c) => pending(c, 'effective'));
add('An Advisor opens the client page', async (c) => open(c, 'ADVISOR'));
add(
  [
    'The Supervising Principal opens the client page',
    'The named demo Supervising Principal is viewing the client page',
  ],
  async (c) => open(c, 'SUPERVISING_PRINCIPAL'),
);
add(
  [
    'A Tax Operations reviewer opens the client page',
    'The named Tax Operations reviewer is viewing the client page',
  ],
  async (c) => open(c, 'TAX_OPERATIONS'),
);
add(
  [
    'The Supervising Principal reviews and approves the move',
    'The Supervising Principal approves the move on the client page',
  ],
  async (c) => uiApprove(c, 'SUPERVISING_PRINCIPAL'),
);
add(
  [
    'The Tax Operations reviewer reviews and approves the move',
    'The named Tax Operations reviewer approves the move',
    'The Tax Operations reviewer approves the move on the client page',
  ],
  async (c) => uiApprove(c, 'TAX_OPERATIONS'),
);
add('The change card shows that the move is waiting for the Supervising Principal', async (c) =>
  has(c, await text(card(c).locator('header')), 'waiting', 'supervising principal'),
);
add(
  [
    'The mailing address remains the current address',
    'The mailing address card shows the current address',
  ],
  async (c) => has(c, await text(mailing(c)), address(c.old)),
);
add(
  [
    'The mailing address shows the new address as effective',
    'The mailing address shows the proposed address as effective',
  ],
  async (c) => has(c, await text(mailing(c)), address(c.proposed)),
);
add(
  [
    'The change card shows the old and proposed addresses',
    'The change card shows the old and new addresses',
  ],
  async (c) => has(c, await text(card(c).locator('.diff')), address(c.old), address(c.proposed)),
);
add(
  'The card flags the state tax residency certification and state withholding election form for review',
  async (c) =>
    has(
      c,
      await text(card(c).locator('.docs')),
      'state tax residency certification',
      'state withholding election form',
    ),
);
add(
  'The change card shows the old and proposed addresses and both flagged tax documents',
  async (c) => {
    has(c, await text(card(c).locator('.diff')), address(c.old), address(c.proposed));
    has(
      c,
      await text(card(c).locator('.docs')),
      'state tax residency certification',
      'state withholding election form',
    );
  },
);
add('The history shows the address change request', async (c) =>
  has(c, await text(history(c)), 'address change requested'),
);
add('The change card has no approval step or flagged documents', async (c) => {
  const labels = await progress(c).locator('.step-label').allTextContents();
  c.assert(
    labels.join('|') === 'Requested|In effect' && (await card(c).locator('.docs').count()) === 0,
    'No approval step or flagged documents',
  );
});
add('The address change form is locked', async (c) => {
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  has(c, await text(f), 'waiting');
  c.assert(
    (await f.getByRole('button', { name: 'Submit address change', exact: true }).count()) === 0,
    'Form locked',
  );
});
add('An Advisor submits another valid address change through the API', async (c) => {
  c.before = await detail(c);
  c.response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: actor('ADVISOR'),
    proposedAddress: { ...c.proposed, line1: '999 Other Street' },
  });
});
add('The API refuses the request', async (c) =>
  c.assert(!c.response.ok(), 'Request must be refused'),
);
add(
  'The client details response shows the original move still waiting for Supervising Principal approval',
  async (c) => checkStatus(c, 'PENDING_PRINCIPAL_APPROVAL'),
);
add(
  'The client details response shows the original move still waiting for Tax Operations approval',
  async (c) => checkStatus(c, 'PENDING_TAX_APPROVAL'),
);
add('The move is waiting for Tax Operations', async (c) =>
  has(c, await text(card(c).locator('header')), 'waiting', 'tax operations'),
);
add(
  "The history shows the earlier entries and the Supervising Principal's name, role and approval time",
  async (c) => {
    const t = await text(history(c));
    has(
      c,
      t,
      'address change requested',
      'sent for approval',
      'approved',
      'priya shah',
      'supervising principal',
    );
    c.assert(
      (await history(c).locator('li').filter({ hasText: 'Priya Shah' }).locator('time').count()) >
        0,
      'Approval time',
    );
  },
);
add('The history shows the Supervising Principal approval', async (c) =>
  has(c, await text(history(c)), 'approved', 'priya shah', 'supervising principal'),
);
add('The change card offers the first-step approval action', async (c) =>
  c.assert(
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).isVisible(),
    'Approval action',
  ),
);
add('The change card does not offer the first-step approval action', async (c) =>
  c.assert(
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'First approval unavailable',
  ),
);
add('An Advisor requests approval through the API', async (c) => requestApproval(c, 'ADVISOR'));
add('An Operations user requests approval through the API', async (c) =>
  requestApproval(c, 'OPERATIONS'),
);
add('The Supervising Principal requests approval through the API', async (c) =>
  requestApproval(c, 'SUPERVISING_PRINCIPAL'),
);
add('A Tax Operations reviewer requests approval through the API', async (c) =>
  requestApproval(c, 'TAX_OPERATIONS'),
);
add(
  "An API caller requests approval as Tax Operations using the first approver's name",
  async (c) => requestApproval(c, 'TAX_OPERATIONS', actors.SUPERVISING_PRINCIPAL),
);
add('The API refuses approval and explains why', async (c) => {
  const b = await c.response.json();
  c.assert(!c.response.ok() && Boolean(b.error?.message), 'Approval refused with explanation');
});
add(
  [
    'The client details response shows the request and current address unchanged',
    'The client details response shows the request, history and current address unchanged',
  ],
  async (c) =>
    c.assert(
      JSON.stringify(await detail(c)) === JSON.stringify(c.before),
      'Client details unchanged',
    ),
);
add('The move remains pending for Tax Operations', async (c) =>
  checkStatus(c, 'PENDING_TAX_APPROVAL'),
);
add('The move remains pending for the Supervising Principal', async (c) =>
  checkStatus(c, 'PENDING_PRINCIPAL_APPROVAL'),
);
add('The application is open without signing in', async (c) => c.page.goto(c.baseUrl));
add('The user selects Tax Operations in the Acting as picker', async (c) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption('TAX_OPERATIONS'),
);
add('The user has selected Tax Operations in the Acting as picker', async (c) => {
  await c.page.goto(c.baseUrl);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption('TAX_OPERATIONS');
});
add('The user reloads the application', async (c) => c.page.reload());
add('Tax Operations is selected in the Acting as picker', async (c) =>
  c.assert(
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
    'Role persisted',
  ),
);
add(
  'The picker offers Tax Operations alongside Advisor, Supervising Principal and Operations',
  async (c) => {
    const t = await text(c.page.getByLabel('Acting as', { exact: true }));
    has(c, t, 'advisor', 'supervising principal', 'operations', 'tax operations');
  },
);
add('The top bar shows the named Tax Operations demo reviewer', async (c) =>
  has(c, await text(c.page.locator('.topbar .user-chip')), 'Jordan Lee'),
);
add(
  'The reviewer is distinct from the named Supervising Principal and Operations demo users',
  async (c) => {
    const names = [];
    for (const r of ['TAX_OPERATIONS', 'SUPERVISING_PRINCIPAL', 'OPERATIONS']) {
      await c.page.getByLabel('Acting as', { exact: true }).selectOption(r);
      names.push(await text(c.page.locator('.topbar .user-chip')));
    }
    c.assert(new Set(names).size === 3, 'Distinct reviewers');
  },
);
add('The history shows all earlier entries', async (c) =>
  has(c, await text(history(c)), 'address change requested', 'sent for approval', 'priya shah'),
);
add("The history shows both approvers' names, roles and approval times", async (c) => {
  for (const [name, role] of [
    ['Priya Shah', 'Supervising Principal'],
    ['Jordan Lee', 'Tax Operations'],
  ]) {
    const row = history(c).locator('li').filter({ hasText: name }).filter({ hasText: 'Approved' });
    has(c, await text(row), name, role);
    c.assert((await row.locator('time').count()) === 1, 'Approval time');
  }
});
add('The history shows who made the address effective and when', async (c) => {
  const row = history(c).locator('li').filter({ hasText: 'Address effective' });
  has(c, await text(row), 'Jordan Lee');
  c.assert((await row.locator('time').count()) === 1, 'Effective time');
});
add('The change card is shown as waiting', async (c) =>
  has(c, await text(card(c).locator('header')), 'waiting'),
);
add(
  'The progress steps show Supervising Principal approval, Tax Operations approval and the address taking effect in that order',
  async (c) => {
    const t = await text(progress(c));
    const a = t.indexOf('supervising principal'),
      b = t.indexOf('tax operations'),
      d = t.indexOf('in effect');
    c.assert(a >= 0 && b > a && d > b, 'Progress order');
  },
);
add('The Supervising Principal approval step is current', async (c) =>
  has(c, await text(progress(c).locator('[aria-current="step"]')), 'supervising principal'),
);
add('The Tax Operations approval step is current', async (c) =>
  has(c, await text(progress(c).locator('[aria-current="step"]')), 'tax operations'),
);
add('The completed Supervising Principal step shows who approved it', async (c) => {
  const l = progress(c).locator('li').filter({ hasText: 'Supervising Principal approval' });
  has(c, await text(l), 'Priya Shah');
  c.assert((await l.getAttribute('class')).includes('is-done'), 'Principal completed');
});
add('The address taking effect follows the Tax Operations approval step', async (c) => {
  const t = await text(progress(c));
  c.assert(
    t.indexOf('tax operations') >= 0 && t.indexOf('in effect') > t.indexOf('tax operations'),
    'Effect follows tax',
  );
});
add(
  'The progress steps show both approvals completed in order before the address takes effect',
  async (c) => {
    const ls = progress(c).locator('li');
    const all = await ls.allTextContents();
    const a = all.findIndex((x) => x.includes('Supervising Principal')),
      b = all.findIndex((x) => x.includes('Tax Operations')),
      d = all.findIndex((x) => x.includes('In effect'));
    c.assert(
      a >= 0 &&
        b > a &&
        d > b &&
        (await ls.nth(a).getAttribute('class')).includes('is-done') &&
        (await ls.nth(b).getAttribute('class')).includes('is-done'),
      'Completed approvals in order',
    );
  },
);
add('Each approval step shows who approved it', async (c) => {
  has(
    c,
    await text(progress(c).locator('li').filter({ hasText: 'Supervising Principal approval' })),
    'Priya Shah',
  );
  has(
    c,
    await text(progress(c).locator('li').filter({ hasText: 'Tax Operations approval' })),
    'Jordan Lee',
  );
});
add(
  'One client has a move waiting for Supervising Principal approval and another has a move waiting for Tax Operations approval',
  async (c) => {
    await pending(c, 'principal');
    c.first = { ...c.client, changeId: c.changeId };
    await setup(c, 1);
    await propose(c);
    await advance(c, 'SUPERVISING_PRINCIPAL');
    c.second = c.client;
  },
);
add('A caller requests the client list through the API', async (c) => {
  c.list = (await get(c, '/api/clients')).clients;
});
add(
  "Both clients' entries show a pending change status identifying their respective approval steps",
  async (c) => {
    c.assert(
      c.list.find((x) => x.id === c.first.id)?.pendingChangeStatus ===
        'PENDING_PRINCIPAL_APPROVAL' &&
        c.list.find((x) => x.id === c.second.id)?.pendingChangeStatus === 'PENDING_TAX_APPROVAL',
      'Both pending stages',
    );
  },
);
const listOpen = async (c, role) => {
  await c.page.goto(`${c.baseUrl}/clients`);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  await c.page.getByRole('button', { name: /To approve/ }).click();
};
add('A Supervising Principal opens the Clients list and selects the to-approve filter', async (c) =>
  listOpen(c, 'SUPERVISING_PRINCIPAL'),
);
add(
  'The Tax Operations reviewer opens the Clients list and selects the to-approve filter',
  async (c) => listOpen(c, 'TAX_OPERATIONS'),
);
const row = (c, client) => c.page.getByRole('row').filter({ hasText: client.name });
add('Both clients appear with a pending status', async (c) => {
  for (const x of [c.first, c.second]) has(c, await text(row(c, x)), 'waiting');
});
add('The to-approve count includes both clients', async (c) => {
  const t = await text(c.page.getByRole('button', { name: /To approve/ }));
  c.assert(Number(t.match(/\d+/)?.[0]) >= 2, 'Count includes both');
});
add(
  'The subtitle includes both pending changes and says the current addresses remain in effect',
  async (c) => {
    const t = await text(c.page.locator('.page-hd .subtitle'));
    has(c, t, '2', 'address', 'approval', 'current', 'effect');
  },
);
add(
  'Where the list identifies the reviewer, it names the Supervising Principal for the first client and Tax Operations for the second',
  async (c) => {
    has(c, await text(row(c, c.first)), 'supervising principal');
    has(c, await text(row(c, c.second)), 'tax operations');
  },
);
add(
  'The card says the change is pending with the Supervising Principal and the current address stays in effect',
  async (c) =>
    has(
      c,
      await text(mailing(c).locator('.pending-note')),
      'waiting',
      'supervising principal',
      'address',
      'effect',
    ),
);
add(
  'The card says the change is pending with Tax Operations and the current address stays in effect',
  async (c) =>
    has(
      c,
      await text(mailing(c).locator('.pending-note')),
      'waiting',
      'tax operations',
      'address',
      'effect',
    ),
);
const search = async (c) => {
  await c.page.getByRole('button', { name: /Search/ }).click();
  await c.page.getByRole('dialog', { name: 'Search', exact: true }).waitFor();
};
const result = (c, client) => c.page.getByRole('option').filter({ hasText: client.name });
add('A Tax Operations reviewer opens the search palette', async (c) => {
  await c.page.goto(c.baseUrl);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption('TAX_OPERATIONS');
  await search(c);
});
add('Both client results show the waiting marker', async (c) => {
  for (const x of [c.first, c.second]) {
    await result(c, x).waitFor();
    c.assert((await result(c, x).locator('.dot').count()) === 1, 'Waiting marker');
  }
});
add('The client is not shown in the filtered list', async (c) =>
  c.assert((await row(c, c.client).count()) === 0, 'Client absent'),
);
add("The to-approve count and subtitle no longer include the client's change", async (c) => {
  const list = (await get(c, '/api/clients')).clients;
  const n = list.filter((x) => x.pendingChangeStatus).length;
  const t = await text(c.page.getByRole('button', { name: /To approve/ }));
  c.assert(Number(t.match(/\d+/)?.[0] || 0) === n, 'Count excludes client');
  const sub = await text(c.page.locator('.page-hd .subtitle'));
  c.assert(
    n ? sub.includes(String(n)) : !sub.includes('needs approval'),
    'Subtitle excludes client',
  );
});
add('The client list API response no longer shows a pending change for the client', async (c) => {
  const l = (await get(c, '/api/clients')).clients;
  c.assert(!l.find((x) => x.id === c.client.id)?.pendingChangeStatus, 'No pending change');
});
add("The client's search result has no waiting marker", async (c) => {
  await search(c);
  await result(c, c.client).waitFor();
  c.assert((await result(c, c.client).locator('.dot').count()) === 0, 'No waiting marker');
});
add(
  'The confirmation toast says the move now waits for Tax Operations and the current address stays in effect',
  async (c) =>
    has(c, await text(c.page.locator('.toast')), 'tax operations', 'current address', 'effect'),
);
add(
  'The page notice says the move now waits for Tax Operations and the current address stays in effect',
  async (c) =>
    has(
      c,
      await text(c.page.locator('.page > .notice')),
      'tax operations',
      'current address',
      'effect',
    ),
);
add('The confirmation toast says the new address is effective', async (c) =>
  has(c, await text(c.page.locator('.toast')), 'new address', 'effective'),
);
add('The page notice says the new address is effective', async (c) =>
  has(c, await text(c.page.locator('.page > .notice')), 'new address', 'effective'),
);
export default entries;
