/* eslint-disable -- generated code */
const actors = {
  Advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  'Supervising Principal': { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  Operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
  'Tax Operations': { name: 'Taylor Reed', role: 'TAX_OPERATIONS' },
};
const proposed = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '22 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const profile = async (c, role) => {
  await c.page.goto(c.baseUrl + '/clients/' + c.id);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption({ label: role });
  await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
};
const list = async (c, role, filter = false) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByLabel('Acting as', { exact: true }).selectOption({ label: role });
  await c.page.locator('.summary').waitFor();
  if (filter) await c.page.getByRole('button', { name: /To approve/ }).click();
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const mail = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const stat = (c, label) =>
  c.page.locator('.summary .stat').filter({ has: c.page.getByText(label, { exact: true }) });
const count = async (c, label) => Number(await stat(c, label).locator('.figure').innerText());
const setup = async (c) => {
  c.id = 'C-1001';
  c.name = 'Jordan Lee';
  c.original = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
  c.proposed = proposed;
};
const create = async (c, address = proposed) => {
  c.proposed = address;
  const r = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: actors.Advisor,
    proposedAddress: address,
  });
  const body = await r.json();
  if (!r.ok()) throw Error('Setup request failed: ' + JSON.stringify(body));
  c.changeId = body.addressChanges[0].id;
};
const apiApprove = async (c, actor) => {
  c.response = await post(c, `/api/address-changes/${c.changeId}/approve`, { actor });
  c.responseBody = await c.response.json();
};
const seedPending = async (c) => {
  await setup(c);
  await create(c);
};
const seedTax = async (c) => {
  await seedPending(c);
  await apiApprove(c, actors['Supervising Principal']);
  if (!c.response.ok()) throw Error('Principal setup approval failed');
};
const approveUI = async (c, role) => {
  await profile(c, role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
};
const textCheck = async (c, loc, re, msg) => c.assert(re.test(await loc.innerText()), msg);
const badge = (c) => card(c).locator('.badge');
const status = (c, re) => textCheck(c, badge(c), re, 'Incorrect change status');
const address = async (c, a) =>
  c.assert(
    (await mail(c).getByTestId('effective-address').innerText()) === fmt(a),
    'Incorrect effective address',
  );
const ensureProfile = async (c) => {
  if (!c.page.url().includes('/clients/' + c.id)) await profile(c, 'Advisor');
};
const stepItem = (c, label) =>
  card(c)
    .getByRole('list', { name: 'Progress', exact: true })
    .locator('li')
    .filter({ has: c.page.getByText(label, { exact: true }) });
const approvalEvent = async (c, role, name) => {
  const item = history(c)
    .locator('li')
    .filter({ has: c.page.getByText('Approved', { exact: true }) })
    .filter({ has: c.page.locator('p.meta', { hasText: name + ' · ' + role }) });
  await textCheck(c, item, new RegExp(name), 'Approver missing');
  c.assert((await item.locator('time[datetime]').count()) === 1, 'Approval time missing');
};
const docs = async (c) => {
  const items = await card(c).locator('.doc-list li').allTextContents();
  c.assert(
    items.some((x) => /state tax residency certification/i.test(x)) &&
      items.some((x) => /state withholding election form/i.test(x)),
    'Flagged documents missing',
  );
};
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('a synthetic client has a current mailing address and no pending address change', setup);
add(
  'a synthetic client has an interstate change waiting for Supervising Principal approval',
  seedPending,
);
add(
  'a synthetic client has an interstate change waiting for Tax Operations after Supervising Principal approval',
  seedTax,
);
add(
  'a synthetic client has an interstate change completed by Tax Operations approval',
  async (c) => {
    await seedTax(c);
    await apiApprove(c, actors['Tax Operations']);
    if (!c.response.ok()) throw Error('Tax setup approval failed');
  },
);
add(
  'a synthetic interstate change was waiting for approval before the two-approval change was introduced',
  async (c) => {
    throw Error('No pre-change waiting interstate fixture or API to create one');
  },
);
add(
  'a synthetic interstate change was completed before the two-approval change was introduced',
  async (c) => {
    // Identify a legacy fixture from the independent seed, not from the migrated response.
    const { readFile } = await import('node:fs/promises');
    const seed = JSON.parse(await readFile(new URL('../../seed/db.json', import.meta.url), 'utf8'));
    const change = seed.addressChanges.find(
      (item) =>
        item.status === 'EFFECTIVE' &&
        item.previousAddress.state !== item.proposedAddress.state &&
        item.history.some(
          (event) => event.action === 'Approved' && event.role === 'SUPERVISING_PRINCIPAL',
        ) &&
        !item.history.some(
          (event) => event.action === 'Approved' && event.role === 'TAX_OPERATIONS',
        ) &&
        seed.addressChanges.filter((other) => other.clientId === item.clientId).at(-1)?.id ===
          item.id,
    );
    if (!change) throw Error('Seed has no completed pre-two-approval interstate change');
    c.id = change.clientId;
    c.changeId = change.id;
  },
);
add('its earlier history and effective address are known', async (c) => {
  const view = await get(c, `/api/clients/${c.id}`);
  c.legacyHistory = view.addressChanges[0].history;
  c.legacyAddress = view.client.effectiveAddress;
});
add(
  [
    'an Advisor submits a valid address in another state for the client',
    'the Advisor submits a valid address in another state for the client',
  ],
  async (c) => {
    await create(c);
    await profile(c, 'Advisor');
  },
);
add('an Advisor submits a different valid address in the same state for the client', async (c) => {
  await create(c, same);
  await profile(c, 'Advisor');
});
add('the change shows that it is waiting for Supervising Principal approval', async (c) => {
  await ensureProfile(c);
  await status(c, /awaiting supervising principal approval/i);
});
add('the change shows that it is waiting for Tax Operations', async (c) => {
  await ensureProfile(c);
  await status(c, /awaiting tax operations approval/i);
});
add(
  [
    'the current mailing address remains in effect',
    "the client's current mailing address remains unchanged",
  ],
  async (c) => {
    await ensureProfile(c);
    await address(c, c.original);
  },
);
add(
  [
    'the new address is the current mailing address',
    'the proposed address becomes the current mailing address',
  ],
  async (c) => {
    await ensureProfile(c);
    await address(c, c.proposed);
  },
);
add('the change is complete and the proposed address is the current mailing address', async (c) => {
  await status(c, /effective/i);
  await address(c, c.proposed);
});
add('the change is complete with no approval step', async (c) => {
  await status(c, /effective/i);
  c.assert((await card(c).locator('.steps li').count()) === 2, 'Unexpected approval steps');
});
add(
  [
    'the state tax residency certification and state withholding election form are flagged for review',
    'the card shows the state tax residency certification and state withholding election form flagged for review',
  ],
  async (c) => {
    await ensureProfile(c);
    await docs(c);
  },
);
add('the change history shows the existing entries', async (c) => {
  await profile(c, 'Advisor');
  c.beforeHistory = await history(c).locator('li').allTextContents();
});
add(
  [
    'a Supervising Principal approves the change',
    'the Supervising Principal approves the change',
    "a Supervising Principal approves the change on the client's profile",
  ],
  (c) => approveUI(c, 'Supervising Principal'),
);
add(
  [
    'a Tax Operations approver approves the change',
    'the Tax Operations approver approves the change',
    "a Tax Operations approver approves the change on the client's profile",
  ],
  (c) => approveUI(c, 'Tax Operations'),
);
add(
  "the history shows the Supervising Principal's approval with the approver's name, role and time",
  (c) => approvalEvent(c, 'Supervising Principal', 'Priya Shah'),
);
add("the history shows the Tax Operations approval with the approver's name, role and time", (c) =>
  approvalEvent(c, 'Tax Operations', 'Taylor Reed'),
);
add('the earlier history entries remain visible', async (c) => {
  const now = await history(c).locator('li').allTextContents();
  c.assert(
    c.beforeHistory.every((x, i) => now[i] === x),
    'Earlier history changed',
  );
});
add(
  'the history shows the previous address, new address, effective time and who made the change',
  async (c) => {
    const h = history(c);
    const text = await h.innerText();
    c.assert(
      text.includes(fmt(c.original)) &&
        text.includes(fmt(c.proposed)) &&
        text.includes('Alex Morgan'),
      'Address change history missing details',
    );
    const effective = h
      .locator('li')
      .filter({ has: c.page.getByText('Address effective', { exact: true }) });
    c.assert((await effective.locator('time[datetime]').count()) === 1, 'Effective time missing');
  },
);
add(
  'the current mailing address and change history are visible in the client response',
  async (c) => {
    c.before = await get(c, `/api/clients/${c.id}`);
  },
);
add('the caller requests the client through the API', async (c) => {
  c.after = await get(c, `/api/clients/${c.id}`);
});
for (const [phrase, role] of [
  ['a Tax Operations approver', 'Tax Operations'],
  ['an Advisor', 'Advisor'],
  ['an Operations user', 'Operations'],
  ['a Supervising Principal', 'Supervising Principal'],
])
  add(`${phrase} requests approval of the change through the API`, (c) =>
    apiApprove(c, actors[role]),
  );
add(
  'a caller requests Tax Operations approval through the API using the name of the Supervising Principal who already approved',
  (c) => apiApprove(c, { name: 'Priya Shah', role: 'TAX_OPERATIONS' }),
);
add(
  'an Advisor requests another valid address change for the client through the API',
  async (c) => {
    c.response = await post(c, `/api/clients/${c.id}/address-changes`, {
      actor: actors.Advisor,
      proposedAddress: same,
    });
    c.responseBody = await c.response.json();
  },
);
const refusal = async (c, tax = false) => {
  const msg = c.responseBody?.error?.message || '';
  c.assert(!c.response.ok() && !!msg, 'Request should be refused with a reason');
  if (tax) c.assert(/tax operations/i.test(msg), 'Reason must name Tax Operations');
  for (const personal of [
    c.name,
    c.original.line1,
    c.original.city,
    c.proposed.line1,
    'jordan.lee@example.com',
  ])
    c.assert(!msg.toLowerCase().includes(personal.toLowerCase()), 'Reason contains personal data');
};
add(
  [
    'the approval is refused with a reason that contains no client personal data',
    'the request is refused with a message containing no client personal data',
  ],
  (c) => refusal(c),
);
add(
  'the approval is refused with a reason naming Tax Operations and containing no client personal data',
  (c) => refusal(c, true),
);
add(
  'the client response shows the same current mailing address and approval history',
  async (c) => {
    c.assert(
      JSON.stringify(c.before.client.effectiveAddress) ===
        JSON.stringify(c.after.client.effectiveAddress) &&
        JSON.stringify(c.before.addressChanges.map((x) => x.history)) ===
          JSON.stringify(c.after.addressChanges.map((x) => x.history)),
      'Address or history changed',
    );
  },
);
for (const [phrase, role] of [
  ['a Supervising Principal', 'Supervising Principal'],
  ['an Advisor', 'Advisor'],
  ['a Tax Operations approver', 'Tax Operations'],
])
  add(`${phrase} opens the client's profile`, (c) => profile(c, role));
add('the change remains complete with the same effective address and history', async (c) => {
  await status(c, /effective/i);
  await address(c, c.legacyAddress);
  const view = await get(c, `/api/clients/${c.id}`);
  c.assert(
    JSON.stringify(view.addressChanges[0].history) === JSON.stringify(c.legacyHistory),
    'Legacy history changed',
  );
});
add('the change is not shown as having a Tax Operations approval', async (c) => {
  await card(c).getByRole('list', { name: 'Progress', exact: true }).waitFor();
  c.assert(
    (await stepItem(c, 'Tax Operations approval').count()) === 0,
    'Legacy change has Tax Operations approval',
  );
});
add(
  'the change card shows Supervising Principal approval followed by Tax Operations approval',
  async (c) => {
    const labels = await card(c).locator('.steps .step-label').allTextContents();
    c.assert(
      labels.indexOf('Supervising Principal approval') >= 0 &&
        labels.indexOf('Tax Operations approval') >
          labels.indexOf('Supervising Principal approval'),
      'Approval steps missing or out of order',
    );
  },
);
add(
  "the completed Supervising Principal approval shows the approver's name, role and time",
  async (c) => {
    const item = stepItem(c, 'Supervising Principal approval');
    await textCheck(
      c,
      item,
      /Priya Shah.*Supervising Principal.*\d/i,
      'Principal approval details missing',
    );
    c.assert(
      (await item.getAttribute('class')).includes('is-done'),
      'Principal approval not completed',
    );
  },
);
add(
  [
    "the card indicates that the next approval is the Supervising Principal's",
    "the card indicates that the next approval is Tax Operations'",
  ],
  async (c) => {
    await textCheck(
      c,
      card(c).locator('.step[aria-current="step"] .step-caption'),
      /needs you/i,
      'Next approval is not theirs',
    );
  },
);
add('the change card indicates that the next approval is not theirs', (c) =>
  textCheck(
    c,
    card(c).locator('.approval'),
    /next approval is not yours/i,
    'Next approval should not be theirs',
  ),
);
add('the approval action is available', async (c) => {
  c.assert(
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).isEnabled(),
    'Approval unavailable',
  );
});
add('the card has no approval action', async (c) => {
  await card(c).waitFor();
  c.assert(
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Unexpected approval action',
  );
});
add('the change card shows both completed approvals in order', async (c) => {
  const items = await card(c).locator('.steps li.is-done .step-label').allTextContents();
  c.assert(
    items.indexOf('Supervising Principal approval') >= 0 &&
      items.indexOf('Tax Operations approval') > items.indexOf('Supervising Principal approval'),
    'Completed approvals missing or out of order',
  );
});
add("each completed approval shows the approver's name, role and time", async (c) => {
  for (const [label, name] of [
    ['Supervising Principal', 'Priya Shah'],
    ['Tax Operations', 'Taylor Reed'],
  ])
    await textCheck(
      c,
      stepItem(c, label + ' approval').locator('.step-caption'),
      new RegExp(name + '.*' + label + '.*\\d', 'i'),
      'Approval details missing',
    );
});
const notices = async (c, re) => {
  await textCheck(c, c.page.locator('.toast'), re, 'Toast missing confirmation');
  await textCheck(c, c.page.locator('.page > .notice'), re, 'Page notice missing confirmation');
};
add(
  'the confirmation toast and page notice say that the change now waits for Tax Operations',
  (c) => notices(c, /waits for tax operations/i),
);
add('the confirmation toast and page notice say that the current address stays in effect', (c) =>
  notices(c, /current address stays in effect/i),
);
add('the confirmation toast and page notice say that the new address is effective', (c) =>
  notices(c, /new address is effective/i),
);
add('the application is open', (c) => c.page.goto(c.baseUrl + '/clients'));
add('a user opens the Acting as picker', (c) =>
  c.page.getByLabel('Acting as', { exact: true }).click(),
);
add(
  'the picker offers Advisor, Supervising Principal, Operations and Tax Operations',
  async (c) => {
    const opts = await c.page
      .getByLabel('Acting as', { exact: true })
      .locator('option')
      .allTextContents();
    c.assert(
      ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'].every((x) =>
        opts.includes(x),
      ),
      'Roles missing',
    );
  },
);
add(
  ['the user selects Tax Operations', 'the user selects Tax Operations in the Acting as picker'],
  (c) => c.page.getByLabel('Acting as', { exact: true }).selectOption({ label: 'Tax Operations' }),
);
add('the user selects Supervising Principal in the Acting as picker', (c) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption({ label: 'Supervising Principal' }),
);
add(
  'the top bar shows a fixed fictional Tax Operations approver distinct from the Supervising Principal and Operations demo users',
  async (c) => {
    await textCheck(c, c.page.locator('.topbar .user-name'), /^Taylor Reed$/, 'Wrong demo user');
  },
);
for (const [phrase, role] of [
  ['an Advisor', 'Advisor'],
  ['a Supervising Principal', 'Supervising Principal'],
  ['a Tax Operations approver', 'Tax Operations'],
])
  add(`${phrase} opens the client list`, (c) => list(c, role));
add('a caller requests the client list through the API', async (c) => {
  c.listResponse = await get(c, '/api/clients');
});
const row = (c) =>
  c.page
    .locator('tbody tr')
    .filter({ has: c.page.getByRole('link', { name: c.name, exact: true }) });
add("the client's list row shows that Supervising Principal approval is pending", (c) =>
  textCheck(
    c,
    row(c).locator('.badge'),
    /awaiting supervising principal approval/i,
    'Wrong list status',
  ),
);
add("the client's list row shows that Tax Operations approval is pending", (c) =>
  textCheck(c, row(c).locator('.badge'), /awaiting tax operations approval/i, 'Wrong list status'),
);
add("the client's API list entry reports the Supervising Principal waiting status", async (c) =>
  c.assert(
    c.listResponse.clients.find((x) => x.id === c.id)?.pendingChangeStatus ===
      'PENDING_PRINCIPAL_APPROVAL',
    'Wrong API status',
  ),
);
add("the client's API list entry reports the Tax Operations waiting status", async (c) =>
  c.assert(
    c.listResponse.clients.find((x) => x.id === c.id)?.pendingChangeStatus ===
      'PENDING_TAX_OPERATIONS_APPROVAL',
    'Wrong API status',
  ),
);
const baseline = async (c, role, filter) => {
  await list(c, role, filter);
  c.pendingCount = await count(c, 'Address changes to approve');
  c.openCount = await count(c, 'No open changes');
  if (filter) await row(c).waitFor();
};
add(
  "the Advisor can see the client list's address changes to approve count and no open changes count",
  (c) => baseline(c, 'Advisor', false),
);
add(
  'the Supervising Principal can see the client in the To approve filter and the address changes to approve count',
  (c) => baseline(c, 'Supervising Principal', true),
);
add(
  'the Tax Operations approver can see the client in the To approve filter and the address changes to approve and no open changes counts',
  (c) => baseline(c, 'Tax Operations', true),
);
for (const [phrase, role] of [
  ['the Advisor', 'Advisor'],
  ['the Supervising Principal', 'Supervising Principal'],
  ['the Tax Operations approver', 'Tax Operations'],
])
  add(`${phrase} opens the client list and selects the To approve filter`, (c) =>
    list(c, role, true),
  );
add(
  ['the client is in the filtered list', 'the client remains in the filtered list'],
  async (c) => {
    c.assert((await row(c).count()) === 1, 'Client missing from filter');
  },
);
add('the client is absent from the filtered list', async (c) => {
  await c.page.locator('.table-card').waitFor();
  c.assert((await row(c).count()) === 0, 'Client remains in filter');
});
for (const [phrase, label, delta, key] of [
  [
    'the address changes to approve count is higher by one',
    'Address changes to approve',
    1,
    'pendingCount',
  ],
  [
    'the address changes to approve count stays the same',
    'Address changes to approve',
    0,
    'pendingCount',
  ],
  [
    'the address changes to approve count is lower by one',
    'Address changes to approve',
    -1,
    'pendingCount',
  ],
  ['the no open changes count is lower by one', 'No open changes', -1, 'openCount'],
  ['the no open changes count is higher by one', 'No open changes', 1, 'openCount'],
])
  add(phrase, async (c) =>
    c.assert((await count(c, label)) === c[key] + delta, 'Count did not change as expected'),
  );
add('the subtitle includes the pending change in its approval count', async (c) => {
  const n = await count(c, 'Address changes to approve');
  await textCheck(
    c,
    c.page.locator('.page-hd .subtitle'),
    new RegExp('^' + n + ' address changes? need', 'i'),
    'Subtitle count incorrect',
  );
});
for (const [phrase, role, mine] of [
  [
    'the summary note indicates that the Principal approval is theirs',
    'Supervising Principal',
    true,
  ],
  [
    'the summary note indicates that the Principal approval is not theirs',
    'Supervising Principal',
    false,
  ],
  ['the summary note indicates that the Tax Operations approval is theirs', 'Tax Operations', true],
  [
    'the summary note indicates that the Tax Operations approval is not theirs',
    'Tax Operations',
    false,
  ],
])
  add(phrase, (c) =>
    textCheck(
      c,
      stat(c, 'Address changes to approve').locator('.stat-note'),
      new RegExp(role + ': ' + (mine ? 'Waiting for you' : 'Not waiting for you'), 'i'),
      'Wrong summary note',
    ),
  );
for (const [phrase, role] of [
  [
    'the mailing address card shows the current address and names Supervising Principal approval as the pending stage',
    'Supervising Principal',
  ],
  [
    'the mailing address card still shows the current address and names Tax Operations approval as the pending stage',
    'Tax Operations',
  ],
])
  add(phrase, async (c) => {
    await address(c, c.original);
    await textCheck(
      c,
      mail(c).locator('.pending-note'),
      new RegExp(role + ' approval', 'i'),
      'Wrong pending stage',
    );
  });
export default entries;
