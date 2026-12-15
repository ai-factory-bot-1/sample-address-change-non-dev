/* eslint-disable -- generated code */
const actors = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  TAX_OPERATIONS: { name: 'Taylor Chen', role: 'TAX_OPERATIONS' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
};
const proposed = { line1: '123 Test Avenue', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '99 Test Street', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const view = (c) => get(c, `/api/clients/${c.client.id}`);
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const address = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const setup = async (c, index = 0) => {
  const data = await get(c, '/api/clients');
  c.client = data.clients[index];
  c.original = c.client.effectiveAddress;
  c.next = proposed;
};
const postChange = async (c, actor, addr) =>
  c.page.request.post(c.baseUrl + `/api/clients/${c.client.id}/address-changes`, {
    data: { actor, proposedAddress: addr },
  });
const approveApi = async (c, actor) =>
  c.page.request.post(c.baseUrl + `/api/address-changes/${c.changeId}/approve`, {
    data: { actor },
  });
const pending = async (c, stage = 'principal') => {
  await setup(c);
  const res = await postChange(c, actors.ADVISOR, c.next);
  const data = await res.json();
  c.changeId = data.addressChanges[0].id;
  if (stage !== 'principal') await approveApi(c, actors.SUPERVISING_PRINCIPAL);
  if (stage === 'effective') await approveApi(c, actors.TAX_OPERATIONS);
  c.before = await view(c);
};
const open = async (c) => {
  await c.page.goto(c.baseUrl + `/clients/${c.client.id}`);
  await c.page.getByRole('heading', { name: c.client.name, exact: true }).waitFor();
};
const role = async (c, value) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption(value);
const approveUI = async (c, r) => {
  await open(c);
  await role(c, r);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await card(c)
    .getByRole('button', { name: 'Approve address change', exact: true })
    .waitFor({ state: 'hidden' });
};
const submitUI = async (c, a) => {
  c.next = a;
  await open(c);
  await role(c, 'ADVISOR');
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(a.line1);
  await f.getByLabel('City', { exact: true }).fill(a.city);
  await f.getByLabel('State', { exact: true }).selectOption(a.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.getByText('Requested by Alex Morgan', { exact: false }).first().waitFor();
  const data = await view(c);
  c.changeId = data.addressChanges[0].id;
};
const text = async (l) => (await l.innerText()).toLowerCase();
const has = (s, ...parts) => parts.every((p) => s.includes(p.toLowerCase()));
const checkAddress = async (c, a) =>
  c.assert(has(await text(address(c)), fmt(a)), 'Current mailing address differs');
const change = async (c) => (await view(c)).addressChanges.find((x) => x.id === c.changeId);
const snapshot = async (c) => {
  c.before = await view(c);
  await open(c);
};
const checkHistory = async (c, roles) => {
  const items = history(c).locator('li');
  const all = await items.all();
  const found = [];
  for (let i = 0; i < all.length; i++) {
    const item = all[i],
      t = await text(item);
    if (t.includes('approved'))
      found.push({ t, index: i, at: await item.locator('time').getAttribute('datetime') });
  }
  const earlier = c.before?.addressChanges.find((x) => x.id === c.changeId)?.history || [];
  c.assert(
    roles.every(
      (r, i) =>
        found[i] &&
        has(
          found[i].t,
          actors[r].name,
          r === 'SUPERVISING_PRINCIPAL' ? 'Supervising Principal' : 'Tax Operations',
        ) &&
        !!found[i].at,
    ) &&
      (earlier.length === 0 ||
        (found[0]?.index >= earlier.findIndex((e) => e.action === 'Approved') &&
          (earlier.some((e) => e.action === 'Approved') || found[0]?.index >= earlier.length))),
    'Approval history missing, unordered, or incomplete',
  );
};
const row = (c, client) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: client.name, exact: true }) });
const list = async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  await c.page.getByRole('link', { name: c.client.name, exact: true }).waitFor();
};
const multi = async (c) => {
  await pending(c);
  c.first = { client: c.client, original: c.original, id: c.changeId };
  await setup(c, 1);
  const r = await postChange(c, actors.ADVISOR, proposed);
  c.changeId = (await r.json()).addressChanges[0].id;
  await approveApi(c, actors.SUPERVISING_PRINCIPAL);
  c.second = { client: c.client, original: c.original, id: c.changeId };
  c.client = c.first.client;
  c.original = c.first.original;
  c.changeId = c.first.id;
};
const entries = [];
const step = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
step(
  [
    'A synthetic client has a current mailing address',
    'A synthetic client has a current mailing address and no pending change',
  ],
  (c) => setup(c),
);
step('A synthetic client has a move waiting for the Supervising Principal', (c) => pending(c));
step('A synthetic client has a move waiting for Tax Operations after Principal approval', (c) =>
  pending(c, 'tax'),
);
step("A synthetic client's move is effective after both approvals", (c) => pending(c, 'effective'));
step('An Advisor submits a valid mailing address in another state for the client', (c) =>
  submitUI(c, proposed),
);
step('An Advisor submits a different valid mailing address in the same state for the client', (c) =>
  submitUI(c, same),
);
step('The client page shows that the move is waiting for the Supervising Principal', async (c) =>
  c.assert(
    has(await text(card(c)), 'Supervising Principal', 'waiting'),
    'Move not waiting for Principal',
  ),
);
step('The current mailing address remains displayed', (c) => checkAddress(c, c.original));
step(
  'The change card shows the state tax residency certification and state withholding election form for review',
  async (c) =>
    c.assert(
      has(
        await text(card(c)),
        'state tax residency certification',
        'state withholding election form',
      ),
      'Tax documents missing',
    ),
);
step(
  'The change card shows the previous and proposed addresses, the requester and the request time',
  async (c) => {
    const t = await text(card(c));
    const ch = await change(c);
    c.assert(
      has(t, fmt(c.original), fmt(c.next), 'Alex Morgan') &&
        !!ch.requestedAt &&
        (await card(c).locator('.meta').first().innerText()).includes(
          new Date(ch.requestedAt).getFullYear().toString(),
        ),
      'Request details missing',
    );
  },
);
step(
  [
    'The client page shows the new address as the current mailing address',
    'The page shows the proposed address as the current mailing address',
  ],
  (c) => checkAddress(c, c.next),
);
step('The change card shows no approval steps', async (c) => {
  const t = await text(card(c).getByRole('list', { name: 'Progress', exact: true }));
  c.assert(
    !t.includes('principal approval') && !t.includes('tax operations approval'),
    'Unexpected approval steps',
  );
});
step('The client list API response shows no pending change status for the client', async (c) => {
  const d = await get(c, '/api/clients');
  c.assert(
    !d.clients.find((x) => x.id === c.client.id).pendingChangeStatus,
    'Pending status present',
  );
});
step(
  'The change card shows the previous and proposed addresses and its existing history',
  async (c) => {
    await snapshot(c);
    const t = await text(card(c));
    const h = await text(history(c));
    c.assert(
      has(t, fmt(c.original), fmt(c.next)) &&
        c.before.addressChanges[0].history.every((e) => has(h, e.action, e.actor)),
      'Addresses or history missing',
    );
  },
);
step('The named demo Supervising Principal approves the move', (c) =>
  approveUI(c, 'SUPERVISING_PRINCIPAL'),
);
step('The named demo Tax Operations reviewer opens the client page', async (c) => {
  await open(c);
  await role(c, 'TAX_OPERATIONS');
});
step('The named demo Tax Operations reviewer approves the move', (c) =>
  approveUI(c, 'TAX_OPERATIONS'),
);
step('The page says the move is waiting for Tax Operations', async (c) =>
  c.assert(has(await text(card(c)), 'Tax Operations', 'waiting'), 'Tax Operations not next'),
);
step(
  [
    "The history shows the Principal's approval with the reviewer's name, role and approval time after the earlier entries",
    "The history shows the Principal's approval with the reviewer's name, role and time",
  ],
  (c) => checkHistory(c, ['SUPERVISING_PRINCIPAL']),
);
step(
  "The history shows the Principal and Tax Operations approvals in order, each with the reviewer's name, role and approval time",
  (c) => checkHistory(c, ['SUPERVISING_PRINCIPAL', 'TAX_OPERATIONS']),
);
step('The earlier history entries and both addresses remain unchanged', async (c) => {
  const ch = await change(c),
    old = c.before.addressChanges.find((x) => x.id === c.changeId);
  const t = await text(card(c));
  const h = await text(history(c));
  c.assert(
    eq(ch.history.slice(0, old.history.length), old.history) &&
      eq(ch.previousAddress, old.previousAddress) &&
      eq(ch.proposedAddress, old.proposedAddress) &&
      has(t, fmt(old.previousAddress), fmt(old.proposedAddress)) &&
      old.history.every((e) => has(h, e.action, e.actor)),
    'Earlier history or addresses changed',
  );
});
step('The history shows no effective time for the move', async (c) =>
  c.assert(
    !(await text(history(c))).includes('address effective'),
    'Effective event recorded prematurely',
  ),
);
step(
  'The history shows when the address became effective and identifies the Tax Operations reviewer',
  async (c) => {
    const item = history(c).locator('li').filter({ hasText: 'Address effective' });
    const t = await text(item);
    c.assert(
      has(t, 'Taylor Chen', 'Tax Operations') &&
        !!(await item.locator('time').getAttribute('datetime')),
      'Effective event incomplete',
    );
  },
);
for (const [pattern, actor] of [
  ['An Advisor requests approval of the move through the API', actors.ADVISOR],
  [
    'The named demo Supervising Principal requests approval of the move again through the API',
    actors.SUPERVISING_PRINCIPAL,
  ],
  [
    'The named demo Supervising Principal requests approval of the move through the API',
    actors.SUPERVISING_PRINCIPAL,
  ],
  [
    'The named demo Tax Operations reviewer requests approval of the move through the API',
    actors.TAX_OPERATIONS,
  ],
  [
    'The named demo Tax Operations reviewer requests approval of the move again through the API',
    actors.TAX_OPERATIONS,
  ],
  ['An Operations user requests approval of the move through the API', actors.OPERATIONS],
  [
    "An API caller requests final approval as Tax Operations using the Principal reviewer's name",
    { name: 'Priya Shah', role: 'TAX_OPERATIONS' },
  ],
])
  step(pattern, async (c) => {
    c.response = await approveApi(c, actor);
    c.body = await c.response.json();
  });
step(
  'The API refuses the approval and explains the refusal without client personal data',
  async (c) => {
    const s = JSON.stringify(c.body).toLowerCase();
    c.assert(
      c.response.status() >= 400 &&
        !!c.body.error?.message &&
        ![c.client.name, c.client.email, c.client.accountNumber, fmt(c.original), fmt(c.next)].some(
          (x) => s.includes(x.toLowerCase()),
        ),
      'Refusal missing or exposes personal data',
    );
  },
);
const checkState = async (c, status, addr) => {
  const v = await view(c);
  const ch = v.addressChanges.find((x) => x.id === c.changeId);
  c.assert(ch.status === status && eq(v.client.effectiveAddress, addr), 'State or address changed');
};
step(
  'The client API response shows the move still waiting for the Supervising Principal and the original current address',
  (c) => checkState(c, 'PENDING_PRINCIPAL_APPROVAL', c.original),
);
step(
  'The client API response shows the move still waiting for Tax Operations and the original current address',
  (c) => checkState(c, 'PENDING_TAX_OPERATIONS_APPROVAL', c.original),
);
step('The client API response shows the existing change history unchanged', async (c) =>
  c.assert(eq((await change(c)).history, c.before.addressChanges[0].history), 'History changed'),
);
step(
  'The client API response shows the effective address and change history unchanged',
  async (c) => {
    const v = await view(c);
    c.assert(
      eq(v.client.effectiveAddress, c.next) &&
        eq(v.addressChanges[0].history, c.before.addressChanges[0].history),
      'Effective data changed',
    );
  },
);
step('A user opens the client from the client list', async (c) => {
  await list(c);
  await c.page.getByRole('link', { name: c.client.name, exact: true }).click();
});
step('The page address contains no client personal data', async (c) => {
  const url = decodeURIComponent(c.page.url()).toLowerCase();
  c.assert(
    ![c.client.name, c.client.email, c.client.accountNumber, fmt(c.original), fmt(c.next)].some(
      (x) => url.includes(x.toLowerCase()),
    ),
    'Personal data in URL',
  );
});
step('An Advisor opens the client page', async (c) => {
  await open(c);
  await role(c, 'ADVISOR');
});
step('The address change form is locked while the move is pending', async (c) => {
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  c.assert(
    has(await text(f), 'waiting', 'approval') &&
      (await f.getByRole('button', { name: 'Submit address change', exact: true }).count()) === 0,
    'Form not locked',
  );
});
step('The Advisor requests another valid address change through the API', async (c) => {
  c.response = await postChange(c, actors.ADVISOR, {
    line1: '88 Other Street',
    city: 'Boston',
    state: 'MA',
    postalCode: '02108',
  });
});
step(['The API refuses the new request', 'The API refuses the request'], (c) =>
  c.assert(c.response.status() >= 400, 'Request accepted'),
);
step(
  'The client API response shows the original move still waiting for the Supervising Principal',
  (c) => checkState(c, 'PENDING_PRINCIPAL_APPROVAL', c.original),
);
step('The client API response shows the original move still waiting for Tax Operations', (c) =>
  checkState(c, 'PENDING_TAX_OPERATIONS_APPROVAL', c.original),
);
step(
  'An Advisor submits an address with an invalid state and an invalid ZIP code through the API',
  async (c) => {
    c.response = await postChange(c, actors.ADVISOR, {
      ...proposed,
      state: 'XX',
      postalCode: 'bad',
    });
    c.body = await c.response.json();
  },
);
step('The API refuses the request and reports errors for the state and ZIP code', (c) =>
  c.assert(
    c.response.status() >= 400 &&
      !!c.body.error?.fields?.['proposedAddress.state'] &&
      !!c.body.error?.fields?.['proposedAddress.postalCode'],
    'Validation errors missing',
  ),
);
step('The client API response shows the original current address', async (c) =>
  c.assert(eq((await view(c)).client.effectiveAddress, c.original), 'Address changed'),
);
step('An Operations user submits a valid address change through the API', async (c) => {
  c.response = await postChange(c, actors.OPERATIONS, proposed);
});
step(
  'The change card shows separate Supervising Principal and Tax Operations approval steps before the effective step',
  async (c) => {
    const t = await text(card(c).getByRole('list', { name: 'Progress', exact: true }));
    const a = t.indexOf('supervising principal'),
      b = t.indexOf('tax operations'),
      d = t.indexOf('in effect');
    c.assert(a >= 0 && b > a && d > b, 'Approval steps missing or unordered');
  },
);
for (const [label, who] of [
  [
    'The Supervising Principal step is current and names the next reviewer',
    'Supervising Principal',
  ],
  ['The Tax Operations step is current and names the next reviewer', 'Tax Operations'],
])
  step(label, async (c) => {
    const item = card(c)
      .getByRole('list', { name: 'Progress', exact: true })
      .locator('li')
      .filter({ hasText: who + ' approval' });
    const t = await text(item);
    c.assert(
      (await item.getAttribute('aria-current')) === 'step' &&
        (has(t, who, 'waiting') || has(t, 'needs you')),
      'Current reviewer missing',
    );
  });
for (const who of ['Supervising Principal', 'Tax Operations'])
  step(
    `The change status and mailing address note say the move is waiting for ${who === 'Supervising Principal' ? 'the ' : ''}${who}`,
    async (c) => {
      c.assert(
        has(await text(card(c).locator('.badge')), who, 'waiting') &&
          has(await text(address(c)), who, 'waiting'),
        'Status or note incorrect',
      );
    },
  );
step('The application is open without sign-in', (c) => c.page.goto(c.baseUrl + '/clients'));
step(
  [
    'A user chooses Tax Operations in the Acting as picker',
    'The user chooses Tax Operations in the Acting as picker',
  ],
  (c) => role(c, 'TAX_OPERATIONS'),
);
step('A user chooses Supervising Principal in the Acting as picker', (c) =>
  role(c, 'SUPERVISING_PRINCIPAL'),
);
step(
  'The picker shows Tax Operations selected and offers Operations as a separate role',
  async (c) => {
    const p = c.page.getByLabel('Acting as', { exact: true });
    c.assert(
      (await p.inputValue()) === 'TAX_OPERATIONS' &&
        (await p.getByRole('option', { name: 'Operations', exact: true }).count()) === 1,
      'Role picker incorrect',
    );
  },
);
step(
  [
    "The top bar shows the Tax Operations demo user's name and initials",
    "The top bar shows the same Tax Operations demo user's name and initials",
  ],
  async (c) =>
    c.assert(
      has(await text(c.page.locator('header.topbar .user-chip')), 'Taylor Chen', 'TC'),
      'Tax identity missing',
    ),
);
step('The user reloads the application', (c) => c.page.reload());
step('The picker still shows Tax Operations selected', async (c) =>
  c.assert(
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
    'Role not persisted',
  ),
);
step(
  'The user chooses Supervising Principal and then Operations in the Acting as picker',
  async (c) => {
    await role(c, 'SUPERVISING_PRINCIPAL');
    await role(c, 'OPERATIONS');
  },
);
step(
  "The top bar shows the Operations demo user's name, which differs from the Tax Operations demo user's name",
  async (c) =>
    c.assert(
      has(await text(c.page.locator('header.topbar .user-chip')), 'Sam Rivera') &&
        !has(await text(c.page.locator('header.topbar .user-chip')), 'Taylor Chen'),
      'Operations identity incorrect',
    ),
);
step("The top bar shows the Supervising Principal demo user's name", async (c) =>
  c.assert(
    has(await text(c.page.locator('header.topbar .user-chip')), 'Priya Shah'),
    'Principal identity incorrect',
  ),
);
step("The top bar shows a different demo user's name and initials", async (c) =>
  c.assert(
    has(await text(c.page.locator('header.topbar .user-chip')), 'Taylor Chen', 'TC') &&
      !has(await text(c.page.locator('header.topbar .user-chip')), 'Priya Shah'),
    'Tax identity incorrect',
  ),
);
step(
  [
    'One synthetic client has a move waiting for the Supervising Principal and another has a move waiting for Tax Operations',
    'Two synthetic clients have pending moves, one waiting for the Supervising Principal and one waiting for Tax Operations, and another synthetic client has no pending change',
  ],
  async (c) => {
    await multi(c);
    c.third = (await get(c, '/api/clients')).clients[2];
  },
);
step('A caller requests the client list API', async (c) => {
  c.listData = await get(c, '/api/clients');
});
step('The response shows a pending change status for each client', (c) =>
  c.assert(
    [c.first, c.second].every(
      (x) => !!c.listData.clients.find((y) => y.id === x.client.id).pendingChangeStatus,
    ),
    'Pending statuses missing',
  ),
);
step('The two pending statuses identify their respective reviewers', (c) => {
  const a = c.listData.clients.find((x) => x.id === c.first.client.id).pendingChangeStatus,
    b = c.listData.clients.find((x) => x.id === c.second.client.id).pendingChangeStatus;
  c.assert(
    a === 'PENDING_PRINCIPAL_APPROVAL' && b === 'PENDING_TAX_OPERATIONS_APPROVAL',
    'Stages incorrect',
  );
});
step('The response shows no pending change status for the client', (c) =>
  c.assert(
    !c.listData.clients.find((x) => x.id === c.client.id).pendingChangeStatus,
    'Pending status remains',
  ),
);
step('The response shows the new current mailing address', (c) =>
  c.assert(
    eq(c.listData.clients.find((x) => x.id === c.client.id).effectiveAddress, c.next),
    'New address missing',
  ),
);
step('A user opens the client list', list);
step(
  "Each pending client's row identifies the next reviewer and shows the current mailing address",
  async (c) => {
    for (const [x, r] of [
      [c.first, 'Supervising Principal'],
      [c.second, 'Tax Operations'],
    ])
      c.assert(
        has(
          await text(row(c, x.client)),
          r,
          x.original.line1,
          x.original.city,
          x.original.state,
          x.original.postalCode,
        ),
        'Row incorrect',
      );
  },
);
const stat = (c) =>
  c.page
    .locator('.stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
step(
  'The address changes to approve count and page subtitle include both pending moves',
  async (c) =>
    c.assert(
      (await stat(c).locator('.figure').innerText()).trim() === '2' &&
        has(await text(c.page.locator('.page-hd .subtitle')), '2', 'approval'),
      'Counts incorrect',
    ),
);
step('The count note does not imply that both moves wait for the same role', async (c) => {
  const t = await text(stat(c).locator('.stat-note'));
  c.assert(
    !has(t, 'supervising principal') && !has(t, 'tax operations'),
    'Count note implies one role',
  );
});
step(
  [
    'The user selects the To approve filter',
    'The Tax Operations reviewer selects the To approve filter',
  ],
  (c) =>
    c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: /^To approve/ })
      .click(),
);
step('The filter count includes both pending moves', async (c) =>
  c.assert(
    has(
      await text(
        c.page
          .getByRole('group', { name: 'Show', exact: true })
          .getByRole('button', { name: /^To approve/ }),
      ),
      '2',
    ),
    'Filter count incorrect',
  ),
);
step(
  'Both pending clients are shown and the client with no pending change is not shown',
  async (c) =>
    c.assert(
      (await row(c, c.first.client).isVisible()) &&
        (await row(c, c.second.client).isVisible()) &&
        (await row(c, c.third).count()) === 0,
      'Filtered rows incorrect',
    ),
);
step(
  'The named demo Tax Operations reviewer approves the move and opens the client list',
  async (c) => {
    await approveUI(c, 'TAX_OPERATIONS');
    await list(c);
  },
);
step(
  "The client's row shows the new current mailing address without a pending indication",
  async (c) => {
    const t = await text(row(c, c.client));
    c.assert(
      has(t, c.next.line1, c.next.city, c.next.state, c.next.postalCode) && !has(t, 'waiting'),
      'Row incorrect',
    );
  },
);
step('The client is not shown among the clients awaiting approval', async (c) =>
  c.assert((await row(c, c.client).count()) === 0, 'Client still awaiting approval'),
);
step('A user opens global search', async (c) => {
  await list(c);
  await c.page
    .locator('header.topbar')
    .getByRole('button', { name: /^Search/ })
    .click();
});
step('Both client results are marked as waiting for someone', async (c) => {
  const dialog = c.page.getByRole('dialog', { name: 'Search', exact: true });
  for (const x of [c.first, c.second]) {
    const option = dialog.getByRole('option').filter({ hasText: x.client.name });
    await option.waitFor();
    c.assert((await option.locator('.dot').count()) > 0, 'Waiting marker missing');
  }
});
export default entries;
