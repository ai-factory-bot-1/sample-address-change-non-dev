/* eslint-disable -- generated code */
const users = {
  Advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  'Supervising Principal': { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  Operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
  'Tax Operations': { name: 'Taylor Chen', role: 'TAX_OPERATIONS' },
};
const address = (state = 'NY') => ({
  line1: '123 Broadway',
  city: 'New York',
  state,
  postalCode: '10001',
});
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const api = (c, p) => c.page.request.get(c.baseUrl + p);
const post = (c, p, data) => c.page.request.post(c.baseUrl + p, { data });
const view = async (c) => (await api(c, `/api/clients/${c.client.id}`)).json();
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const region = (c, n) => c.page.getByRole('region', { name: n, exact: true });
const role = async (c, n) =>
  c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption({ label: n });
const open = async (c, n = 'Advisor') => {
  await c.page.goto(c.baseUrl + `/clients/${c.client.id}`);
  await role(c, n);
  await card(c).count();
};
const list = async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.locator('.summary').waitFor();
};
const setup = async (c, index = 0) => {
  const data = await (await api(c, '/api/clients')).json();
  c.client = data.clients[index];
  c.previous = c.client.effectiveAddress;
  c.proposed = address(c.previous.state === 'NY' ? 'CA' : 'NY');
};
const propose = async (c) => {
  const r = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: users.Advisor,
    proposedAddress: c.proposed,
  });
  const b = await r.json();
  c.changeId = b.addressChanges[0].id;
  return b;
};
const approve = async (c, n) => {
  c.response = await post(c, `/api/address-changes/${c.changeId}/approve`, { actor: users[n] });
  c.body = await c.response.json();
};
const pending = async (c, tax = false) => {
  await setup(c);
  await propose(c);
  if (tax) await approve(c, 'Supervising Principal');
};
const text = async (c, loc, re, msg) => {
  const s = await loc.innerText();
  c.assert(re.test(s), msg || `Unexpected text: ${s}`);
};
const badge = (c) => card(c).locator('.badge');
const assertStatus = async (c, who) => text(c, badge(c), new RegExp(`Waiting for ${who}`, 'i'));
const docs = async (c) => {
  const items = card(c).locator('.doc-list li');
  const all = await items.allTextContents();
  c.assert(
    all.some((x) => x.includes('State tax residency certification')) &&
      all.some((x) => x.includes('State withholding election form')),
    'Both tax documents are flagged',
  );
};
const historyEvent = async (c, action, name, roleName) => {
  const entries = card(c).getByRole('region', { name: 'History', exact: true }).locator('li');
  const e = entries
    .filter({ has: c.page.getByText(action, { exact: true }) })
    .filter({ hasText: name })
    .last();
  await text(c, e, new RegExp(roleName, 'i'));
  c.assert(!!(await e.locator('time').getAttribute('datetime')), 'History has a time');
};
const snapshot = async (c) => {
  c.before = await view(c);
  await open(c);
  const change = c.before.addressChanges.find((x) => x.id === c.changeId);
  await text(c, card(c).locator('.diff-was dd'), new RegExp(fmt(c.previous)));
  await text(c, card(c).locator('.diff-new dd'), new RegExp(fmt(c.proposed)));
  await text(c, card(c).locator('.meta').first(), /Alex Morgan/);
  const entries = card(c).getByRole('region', { name: 'History', exact: true }).locator('li');
  c.assert((await entries.count()) === change.history.length, 'Existing history is displayed');
  for (let i = 0; i < change.history.length; i++) {
    const e = entries.nth(i);
    await text(c, e, new RegExp(change.history[i].action));
    c.assert(!!(await e.locator('time').getAttribute('datetime')), 'History time is displayed');
  }
};
const unchanged = async (c) => {
  const b = (await view(c)).addressChanges.find((x) => x.id === c.changeId),
    a = c.before.addressChanges.find((x) => x.id === c.changeId);
  c.assert(
    JSON.stringify([
      b.previousAddress,
      b.proposedAddress,
      b.requestedBy,
      b.requestedAt,
      b.history.slice(0, a.history.length),
    ]) ===
      JSON.stringify([
        a.previousAddress,
        a.proposedAddress,
        a.requestedBy,
        a.requestedAt,
        a.history,
      ]),
    'Original request, addresses and earlier history remain unchanged',
  );
};
const uiApprove = async (c, n) => {
  await role(c, n);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page.locator('main .notice[role=status]').waitFor();
};
const stat = (c, n) =>
  c.page.locator('.summary .stat').filter({ has: c.page.getByText(n, { exact: true }) });
const counts = async (c) => ({
  to: Number((await c.page.locator('.segment-count').allTextContents())[0] || 0),
  pending: Number(await stat(c, 'Address changes to approve').locator('.figure').innerText()),
  none: Number(await stat(c, 'No open changes').locator('.figure').innerText()),
});
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const E = [];
const add = (p, f) => E.push(entry(p, f));
add('a client has a current mailing address and no pending address change', async (c) => setup(c));
add(
  [
    'a client has a move waiting for the Supervising Principal',
    'one client has a move waiting for the Supervising Principal',
    'moves are waiting for the Supervising Principal and none are waiting for Tax Operations',
  ],
  async (c) => pending(c),
);
add(
  [
    'a client has a move waiting for Tax Operations after Principal approval',
    'moves are waiting for Tax Operations and none are waiting for the Supervising Principal',
  ],
  async (c) => pending(c, true),
);
add('another client has a move waiting for Tax Operations after Principal approval', async (c) => {
  c.first = { client: c.client, changeId: c.changeId };
  await setup(c, 1);
  await propose(c);
  await approve(c, 'Supervising Principal');
  c.second = { client: c.client, changeId: c.changeId };
});
add('a client with a move waiting for Tax Operations is open as Advisor', async (c) => {
  await pending(c, true);
  await open(c);
});
add("a client's move is effective after Tax Operations approval", async (c) => {
  await pending(c, true);
  await approve(c, 'Tax Operations');
});
add('the application is open', async (c) => list(c));
add('the user opens the Acting as picker', async (c) =>
  c.page.getByRole('combobox', { name: 'Acting as', exact: true }).click(),
);
add(
  'the picker offers Advisor, Supervising Principal, Operations and Tax Operations as separate roles',
  async (c) => {
    const opts = await c.page
      .getByRole('combobox', { name: 'Acting as', exact: true })
      .locator('option')
      .allTextContents();
    c.assert(
      ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'].every((x) =>
        opts.includes(x),
      ),
      'All four roles offered',
    );
  },
);
add('the user selects Tax Operations', async (c) => role(c, 'Tax Operations'));
add(
  [
    'the Tax Operations approval action is available without reloading',
    'the approval action is available',
  ],
  async (c) =>
    c.assert(
      await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .isVisible(),
      'Approval action available',
    ),
);
add('the user reloads the page', async (c) => c.page.reload());
add('Tax Operations is still selected', async (c) =>
  c.assert(
    (await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).inputValue()) ===
      'TAX_OPERATIONS',
    'Role persisted',
  ),
);
add(
  'the user selects Supervising Principal, Operations and then Tax Operations in the Acting as picker',
  async (c) => {
    c.names = [];
    for (const n of ['Supervising Principal', 'Operations', 'Tax Operations']) {
      await role(c, n);
      c.names.push(await c.page.locator('.user-name').innerText());
    }
  },
);
add("the top bar shows the Tax Operations reviewer's name and initials", async (c) => {
  await text(c, c.page.locator('.user-chip'), /Taylor Chen/);
  await text(c, c.page.locator('.user-chip'), /TC/);
});
add(
  "the Tax Operations reviewer's name differs from the names shown for Supervising Principal and Operations",
  async (c) =>
    c.assert(c.names[2] !== c.names[0] && c.names[2] !== c.names[1], 'Reviewer names differ'),
);
add(
  [
    'the named Tax Operations reviewer sends an approval request through the API',
    'the named Tax Operations reviewer requests approval through the API',
    'the named Tax Operations reviewer requests approval again through the API',
  ],
  async (c) => approve(c, 'Tax Operations'),
);
add('a caller sends an approval request with an unknown actor role', async (c) => {
  c.response = await post(c, `/api/address-changes/${c.changeId}/approve`, {
    actor: { name: 'Unknown', role: 'UNKNOWN' },
  });
  c.body = await c.response.json();
});
add('the API accepts the approval', async (c) => c.assert(c.response.ok(), 'Approval accepted'));
add('the response shows the move as effective', async (c) =>
  c.assert(
    c.body.addressChanges[0].status === 'EFFECTIVE' &&
      JSON.stringify(c.body.client.effectiveAddress) === JSON.stringify(c.proposed),
    'Move effective',
  ),
);
add('the API rejects the request as invalid', async (c) =>
  c.assert(c.response.status() === 400, 'Invalid role rejected'),
);
const submitUI = async (c, same = false) => {
  c.proposed = address(same ? c.previous.state : c.proposed.state);
  await c.page.goto(c.baseUrl + `/clients/${c.client.id}`);
  await role(c, 'Advisor');
  const f = region(c, 'Change mailing address');
  await f.getByLabel('Street address', { exact: true }).fill(c.proposed.line1);
  await f.getByLabel('City', { exact: true }).fill(c.proposed.city);
  await f.getByLabel('State', { exact: true }).selectOption(c.proposed.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(c.proposed.postalCode);
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.locator('main .notice[role=status]').waitFor();
  const v = await view(c);
  c.changeId = v.addressChanges[0].id;
};
add('an Advisor submits a valid address in another state', async (c) => submitUI(c));
add('an Advisor submits a different valid address in the same state', async (c) =>
  submitUI(c, true),
);
add(
  [
    'the client page shows the move waiting for the Supervising Principal',
    'the card says the move is waiting for the Supervising Principal',
  ],
  async (c) => assertStatus(c, 'Supervising Principal'),
);
add(
  [
    'the client page shows the move waiting for Tax Operations',
    'the card says the move is waiting for Tax Operations',
  ],
  async (c) => assertStatus(c, 'Tax Operations'),
);
add('the current mailing address remains effective', async (c) =>
  text(
    c,
    region(c, 'Mailing address').getByTestId('effective-address'),
    new RegExp(fmt(c.previous)),
  ),
);
add(
  [
    'the change shows the State tax residency certification and State withholding election form flagged for review',
    'the card shows the State tax residency certification and State withholding election form',
  ],
  docs,
);
add('the confirmation notice says the move is waiting for the Supervising Principal', async (c) =>
  text(c, c.page.locator('main .notice[role=status]'), /Supervising Principal/i),
);
add(
  [
    'the client page shows the new mailing address as effective',
    'the client page shows the proposed address as the effective mailing address',
  ],
  async (c) =>
    text(
      c,
      region(c, 'Mailing address').getByTestId('effective-address'),
      new RegExp(fmt(c.proposed)),
    ),
);
add('the change has no approval step or flagged tax documents', async (c) => {
  const labels = await card(c).locator('.step-label').allTextContents();
  c.assert(
    !labels.some((x) => /approval/i.test(x)) &&
      (await card(c).locator('.doc-list li').count()) === 0,
    'No approval steps or flagged documents',
  );
});
add(
  [
    'the change card shows the original request, previous and proposed addresses, and existing history',
    'the change card shows the previous and proposed addresses and existing history',
  ],
  snapshot,
);
add('the named Supervising Principal approves the move', async (c) =>
  uiApprove(c, 'Supervising Principal'),
);
add('the named Tax Operations reviewer approves the move', async (c) =>
  uiApprove(c, 'Tax Operations'),
);
add(
  'the confirmation notice says the move waits for Tax Operations and the current address stays effective',
  async (c) =>
    text(
      c,
      c.page.locator('main .notice[role=status]'),
      /Tax Operations[\s\S]*current address stays effective/i,
    ),
);
add("the history shows the Principal's name, role and approval time", async (c) =>
  historyEvent(c, 'Approved', 'Priya Shah', 'Supervising Principal'),
);
add(
  [
    'the original request, both addresses and earlier history entries remain unchanged',
    'the previous and proposed addresses and earlier history entries remain unchanged',
  ],
  unchanged,
);
add('the move is no longer pending', async (c) => text(c, badge(c), /^Effective$/i));
add('the confirmation notice says the new address is effective', async (c) =>
  text(c, c.page.locator('main .notice[role=status]'), /new address is effective/i),
);
add("the change card shows both reviewers' names, roles and approval times", async (c) => {
  await historyEvent(c, 'Approved', 'Priya Shah', 'Supervising Principal');
  await historyEvent(c, 'Approved', 'Taylor Chen', 'Tax Operations');
});
add('the history shows who made the address effective and when', async (c) =>
  historyEvent(c, 'Address effective', 'Taylor Chen', 'Tax Operations'),
);
add(
  [
    'the client API response shows the current address, move status and history',
    'the client API response shows the effective address, move status and history',
  ],
  async (c) => {
    c.before = await view(c);
  },
);
add(
  'a caller using the Supervising Principal role with a different name requests approval through the API',
  async (c) => {
    c.response = await post(c, `/api/address-changes/${c.changeId}/approve`, {
      actor: { ...users['Supervising Principal'], name: 'Other Person' },
    });
    c.body = await c.response.json();
  },
);
add(
  'a caller using the Tax Operations role with a different name requests approval through the API',
  async (c) => {
    c.response = await post(c, `/api/address-changes/${c.changeId}/approve`, {
      actor: { ...users['Tax Operations'], name: 'Other Person' },
    });
    c.body = await c.response.json();
  },
);
add('an Advisor requests approval through the API', async (c) => approve(c, 'Advisor'));
add('an Operations user requests approval through the API', async (c) => approve(c, 'Operations'));
add('the named Supervising Principal requests approval again through the API', async (c) =>
  approve(c, 'Supervising Principal'),
);
add('the API refuses the approval and explains why without client personal data', async (c) => {
  const m = c.body.error?.message || '';
  c.assert(
    !c.response.ok() &&
      m.length > 0 &&
      !m.includes(c.client.name) &&
      !m.includes(c.client.email) &&
      !m.includes(c.previous.line1),
    'Refusal explains why without personal data',
  );
});
add('a subsequent client API response shows the same address, status and history', async (c) => {
  const a = c.before,
    b = await view(c);
  c.assert(
    JSON.stringify([a.client.effectiveAddress, a.addressChanges]) ===
      JSON.stringify([b.client.effectiveAddress, b.addressChanges]),
    'Client unchanged',
  );
});
add('the move remains pending', async (c) => {
  const v = await view(c);
  c.assert(v.addressChanges[0].status.startsWith('PENDING_'), 'Move remains pending');
});
add('an Advisor opens the client profile', async (c) => open(c));
add(
  'the address change form is locked with a note that the change is waiting for approval',
  async (c) => {
    const f = region(c, 'Change mailing address');
    await text(c, f, /waiting for approval/i);
    c.assert(
      (await f.getByRole('button', { name: 'Submit address change', exact: true }).count()) === 0,
      'Form locked',
    );
  },
);
add('the mailing address card says the current address stays effective until approval', async (c) =>
  text(c, region(c, 'Mailing address').locator('.pending-note'), /address stays in effect until/i),
);
add('an Advisor submits another valid address change through the API', async (c) => {
  c.response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: users.Advisor,
    proposedAddress: { ...c.proposed, line1: '456 Main Street' },
  });
});
add('the API refuses the new change', async (c) =>
  c.assert(!c.response.ok(), 'New change refused'),
);
add('an Advisor has opened the address change form', async (c) => {
  await c.page.goto(c.baseUrl + `/clients/${c.client.id}`);
  await role(c, 'Advisor');
});
add('the Advisor selects a state different from the current state', async (c) =>
  region(c, 'Change mailing address')
    .getByLabel('State', { exact: true })
    .selectOption(c.proposed.state),
);
add(
  'the hint says Supervising Principal and Tax Operations approval are both needed before the change takes effect',
  async (c) =>
    text(
      c,
      region(c, 'Change mailing address').locator('.route-hint'),
      /Supervising Principal and Tax Operations approval before it takes effect/i,
    ),
);
add('the named Supervising Principal opens the client profile', async (c) =>
  open(c, 'Supervising Principal'),
);
add('the named Tax Operations reviewer opens the client profile', async (c) =>
  open(c, 'Tax Operations'),
);
add(
  [
    'an Advisor, Operations user or Tax Operations reviewer opens the client profile',
    'an Advisor, Supervising Principal or Operations user opens the client profile',
  ],
  async (c) => open(c, 'Advisor'),
);
add(
  'the change card shows separate Supervising Principal and Tax Operations approval steps',
  async (c) => {
    const labels = await card(c).locator('.step-label').allTextContents();
    c.assert(
      labels.includes('Supervising Principal approval') &&
        labels.includes('Tax Operations approval'),
      'Separate approval steps',
    );
  },
);
const stepCheck = async (c, label, needed) => {
  const s = card(c)
    .locator('.step')
    .filter({ has: c.page.getByText(label, { exact: true }) });
  c.assert((await s.getAttribute('aria-current')) === 'step', 'Step current');
  await text(c, s.locator('.step-caption'), needed ? /Needs you/i : /Waiting for approval/i);
};
add('the Supervising Principal step is current and marked as needing the user', async (c) =>
  stepCheck(c, 'Supervising Principal approval', true),
);
add('the Supervising Principal step is current but is not marked as needing that user', async (c) =>
  stepCheck(c, 'Supervising Principal approval', false),
);
add('the Tax Operations step is current and marked as needing the user', async (c) =>
  stepCheck(c, 'Tax Operations approval', true),
);
add('the Tax Operations step is current but is not marked as needing that user', async (c) =>
  stepCheck(c, 'Tax Operations approval', false),
);
add(
  'the card has no approval action and names the Supervising Principal as the reviewer being waited for',
  async (c) => {
    await text(c, card(c).locator('.approval'), /Waiting for Supervising Principal/i);
    c.assert(
      (await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count()) === 0,
      'No approval action',
    );
  },
);
add(
  'the card has no approval action and names Tax Operations as the reviewer being waited for',
  async (c) => {
    await text(c, card(c).locator('.approval'), /Waiting for Tax Operations/i);
    c.assert(
      (await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count()) === 0,
      'No approval action',
    );
  },
);
add("the card shows the Principal's name and approval time", async (c) =>
  historyEvent(c, 'Approved', 'Priya Shah', 'Supervising Principal'),
);
add('a caller requests the client list through the API', async (c) => {
  c.clientList = await (await api(c, '/api/clients')).json();
});
add("the client's entry reports a pending status for Supervising Principal review", async (c) =>
  c.assert(
    c.clientList.clients.find((x) => x.id === c.client.id).pendingChangeStatus ===
      'PENDING_PRINCIPAL_APPROVAL',
    'Principal pending',
  ),
);
add(
  'the named Supervising Principal approves the move and the caller requests the client list again',
  async (c) => {
    await approve(c, 'Supervising Principal');
    c.clientList = await (await api(c, '/api/clients')).json();
  },
);
add("the client's entry reports a distinct pending status for Tax Operations review", async (c) =>
  c.assert(
    c.clientList.clients.find((x) => x.id === c.client.id).pendingChangeStatus ===
      'PENDING_TAX_OPERATIONS_APPROVAL',
    'Tax pending',
  ),
);
add(
  'the named Tax Operations reviewer approves the move and the caller requests the client list again',
  async (c) => {
    await approve(c, 'Tax Operations');
    c.clientList = await (await api(c, '/api/clients')).json();
  },
);
add("the client's entry has no pending status", async (c) =>
  c.assert(
    !c.clientList.clients.find((x) => x.id === c.client.id).pendingChangeStatus,
    'No pending status',
  ),
);
const filter = async (c) =>
  c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .click();
add('a user opens the Clients list and selects the To approve filter', async (c) => {
  await list(c);
  await filter(c);
});
add('the list includes both clients', async (c) => {
  for (const x of [c.first, c.second])
    c.assert(
      await c.page.getByRole('link', { name: x.client.name, exact: true }).isVisible(),
      'Client appears',
    );
});
add('the first client is shown as waiting for the Supervising Principal', async (c) =>
  text(
    c,
    c.page
      .getByRole('row')
      .filter({ has: c.page.getByRole('link', { name: c.first.client.name, exact: true }) })
      .locator('.badge'),
    /Waiting for Supervising Principal/i,
  ),
);
add('the second client is shown as waiting for Tax Operations', async (c) =>
  text(
    c,
    c.page
      .getByRole('row')
      .filter({ has: c.page.getByRole('link', { name: c.second.client.name, exact: true }) })
      .locator('.badge'),
    /Waiting for Tax Operations/i,
  ),
);
add('two clients each have a current mailing address and no pending address change', async (c) => {
  await setup(c);
  c.firstClient = c.client;
  await setup(c, 1);
  c.secondClient = c.client;
});
add(
  'the Clients list shows the To approve count, the address changes to approve count and the No open changes count',
  async (c) => {
    await list(c);
    c.counts = await counts(c);
  },
);
add(
  'an Advisor submits a move to another state for each client and the named Supervising Principal approves one of the moves',
  async (c) => {
    c.client = c.firstClient;
    c.previous = c.client.effectiveAddress;
    c.proposed = address();
    await propose(c);
    await approve(c, 'Supervising Principal');
    c.client = c.secondClient;
    c.previous = c.client.effectiveAddress;
    c.proposed = address();
    await propose(c);
  },
);
add('the user opens the Clients list', list);
for (const [label, key, delta] of [
  ['To approve', 'to', 2],
  ['address changes to approve', 'pending', 2],
  ['No open changes', 'none', -2],
])
  add(`the ${label} count is ${delta > 0 ? 'higher' : 'lower'} by two`, async (c) =>
    c.assert(
      (await counts(c))[key] === c.counts[key] + delta,
      `${label} count changes by ${delta}`,
    ),
  );
for (const [label, key, delta] of [
  ['To approve', 'to', -1],
  ['address changes to approve', 'pending', -1],
  ['No open changes', 'none', 1],
])
  add(`the ${label} count is ${delta > 0 ? 'higher' : 'lower'} by one`, async (c) =>
    c.assert(
      (await counts(c))[key] === c.counts[key] + delta,
      `${label} count changes by ${delta}`,
    ),
  );
add(
  'the named Tax Operations reviewer approves the move and the user opens the Clients list',
  async (c) => {
    await approve(c, 'Tax Operations');
    await list(c);
  },
);
add('the user selects the To approve filter', filter);
add('the client is absent from the filtered list', async (c) => {
  await c.page.locator('.table-card').waitFor();
  c.assert(
    (await c.page.getByRole('link', { name: c.client.name, exact: true }).count()) === 0,
    'Client absent',
  );
});
add('the named Supervising Principal opens the Clients list', async (c) => {
  await list(c);
  await role(c, 'Supervising Principal');
});
add('the named Tax Operations reviewer opens the Clients list', async (c) => {
  await list(c);
  await role(c, 'Tax Operations');
});
add('an Advisor opens the Clients list', async (c) => {
  await list(c);
  await role(c, 'Advisor');
});
add('an Operations user opens the Clients list', async (c) => {
  await list(c);
  await role(c, 'Operations');
});
add('the address changes to approve summary note says waiting for you', async (c) =>
  text(c, stat(c, 'Address changes to approve').locator('.stat-note'), /Waiting for you/i),
);
add(
  'the summary note names the Supervising Principal as the reviewer holding the moves',
  async (c) =>
    text(c, stat(c, 'Address changes to approve').locator('.stat-note'), /Supervising Principal/i),
);
add('the summary note names Tax Operations as the reviewer holding the moves', async (c) =>
  text(c, stat(c, 'Address changes to approve').locator('.stat-note'), /Tax Operations/i),
);
export default E;
