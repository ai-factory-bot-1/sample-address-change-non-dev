/* eslint-disable -- generated code */
const actors = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  principal: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  tax: { name: 'Taylor Lee', role: 'TAX_OPERATIONS' },
};
const url = (c, p) => c.baseUrl + p;
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const check = (c, value, msg) => c.assert(value, msg);
const text = async (l) => (await l.innerText()).replace(/\s+/g, ' ').trim();
const includes = async (c, l, terms) => {
  const t = (await text(l)).toLowerCase();
  check(
    c,
    terms.every((x) => t.includes(x.toLowerCase())),
    `Expected ${terms.join(', ')} in ${t}`,
  );
};
const api = async (c, path, data) =>
  data === undefined
    ? c.page.request.get(url(c, path))
    : c.page.request.post(url(c, path), { data });
const must = async (r) => {
  if (!r.ok()) throw new Error(`Setup request failed ${r.status()}: ${await r.text()}`);
  return r.json();
};
async function init(c) {
  if (!c.clients) c.clients = (await must(await api(c, '/api/clients'))).clients;
}
async function setup(c, index = 0, pending = true, tax = false) {
  await init(c);
  const client = c.clients[index];
  const proposed = {
    line1: `${700 + index} Test Avenue`,
    city: 'Albany',
    state: client.effectiveAddress.state === 'NY' ? 'NJ' : 'NY',
    postalCode: '12207',
  };
  const item = { client, old: client.effectiveAddress, proposed };
  c.items ||= [];
  c.items[index] = item;
  c.item = item;
  if (pending) {
    const view = await must(
      await api(c, `/api/clients/${client.id}/address-changes`, {
        actor: actors.advisor,
        proposedAddress: proposed,
      }),
    );
    item.change = view.addressChanges[0];
    if (tax) await approveApi(c, 'principal');
  }
}
async function approveApi(c, who, actor = actors[who]) {
  c.response = await api(c, `/api/address-changes/${c.item.change.id}/approve`, { actor });
  c.body = await c.response.json();
  return c.response;
}
async function role(c, who) {
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(who);
}
async function profile(c, who) {
  await c.page.goto(url(c, `/clients/${c.item.client.id}`));
  if (who) await role(c, who);
  await c.page.getByRole('heading', { name: c.item.client.name, exact: true }).waitFor();
}
async function list(c, who = 'ADVISOR', filter = false) {
  await c.page.goto(url(c, '/clients'));
  await role(c, who);
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  await c.page.locator('.summary').waitFor();
  if (filter)
    await c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: /^To approve/ })
      .click();
}
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.item.change.id}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const row = (c, i = 0) =>
  c.page
    .locator('tbody tr')
    .filter({ has: c.page.getByRole('link', { name: c.items[i].client.name, exact: true }) });
const stat = (c, name = 'Address changes to approve') =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.locator('dt').getByText(name, { exact: true }) });
async function uiApprove(c, who) {
  await profile(c, who === 'principal' ? 'SUPERVISING_PRINCIPAL' : 'TAX_OPERATIONS');
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page.locator('.page > .notice').waitFor();
}
async function snapshot(c) {
  await profile(c);
  c.before = await text(card(c));
}
async function listApi(c) {
  c.response = await api(c, '/api/clients');
  c.body = await c.response.json();
}
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add(
  [
    'a synthetic client has a current mailing address and an Advisor has proposed a valid address in another state',
    'a synthetic client has a move waiting for Supervising Principal approval',
    'one synthetic client has a move waiting for Supervising Principal approval',
  ],
  async (c) => setup(c),
);
add('a synthetic client has a current mailing address', async (c) => setup(c, 0, false));
add('a synthetic client has no address change waiting for approval', async (c) =>
  setup(c, 0, false),
);
add(
  'a synthetic client has a move waiting for Tax Operations approval after Supervising Principal approval',
  async (c) => setup(c, 0, true, true),
);
add(
  'another synthetic client has a move waiting for Tax Operations approval after Supervising Principal approval',
  async (c) => {
    await setup(c, 1, true, true);
    c.item = c.items[0];
  },
);
add('a third synthetic client has no pending move', async (c) => {
  await setup(c, 2, false);
  c.item = c.items[0];
});
add('an Advisor submits a different valid mailing address in the same state', async (c) => {
  c.item.proposed = { ...c.item.old, line1: '999 Test Avenue' };
  const v = await must(
    await api(c, `/api/clients/${c.item.client.id}/address-changes`, {
      actor: actors.advisor,
      proposedAddress: c.item.proposed,
    }),
  );
  c.item.change = v.addressChanges[0];
  await profile(c);
});
add(
  [
    'the named Supervising Principal approves the change',
    'the named Supervising Principal approves the change on the client profile',
  ],
  async (c) => uiApprove(c, 'principal'),
);
add(
  [
    'the named Tax Operations reviewer approves the change',
    'the named Tax Operations reviewer approves the change on the client profile',
  ],
  async (c) => uiApprove(c, 'tax'),
);
add(
  'the named Supervising Principal approves the change and the named Tax Operations reviewer opens the client profile',
  async (c) => {
    await uiApprove(c, 'principal');
    await profile(c, 'TAX_OPERATIONS');
  },
);
add('the named Supervising Principal opens the client profile', async (c) =>
  profile(c, 'SUPERVISING_PRINCIPAL'),
);
add('the named Tax Operations reviewer opens the client profile', async (c) =>
  profile(c, 'TAX_OPERATIONS'),
);
add('an Operations user opens the client profile', async (c) => profile(c, 'OPERATIONS'));
add('the client profile shows that the change is waiting for Tax Operations', async (c) =>
  includes(c, card(c).locator('.badge'), ['Tax Operations']),
);
add('the current mailing address is shown as in effect', async (c) =>
  includes(
    c,
    c.page
      .getByRole('region', { name: 'Mailing address', exact: true })
      .getByTestId('effective-address'),
    [fmt(c.item.old)],
  ),
);
add(
  [
    'the client profile shows the proposed mailing address as effective',
    'the client profile shows the new mailing address as effective',
  ],
  async (c) =>
    includes(
      c,
      c.page
        .getByRole('region', { name: 'Mailing address', exact: true })
        .getByTestId('effective-address'),
      [fmt(c.item.proposed)],
    ),
);
add('the change has no approval step', async (c) => {
  const s = card(c).getByRole('list', { name: 'Progress', exact: true });
  await s.waitFor();
  check(
    c,
    (await s.locator('.step-label').allTextContents()).every(
      (x) => !x.toLowerCase().includes('approval'),
    ),
    'Unexpected approval step',
  );
});
add(
  'the change card shows the State tax residency certification and State withholding election form as flagged for review',
  async (c) => {
    const docs = card(c).locator('.docs .doc-list');
    await includes(c, docs, [
      'State tax residency certification',
      'State withholding election form',
    ]);
  },
);
add('the client profile shows the change and its history', snapshot);
add('the client profile shows the same change and history as before the request', async (c) => {
  await profile(c);
  check(c, (await text(card(c))) === c.before, 'Change or history changed');
});
add('the named Tax Operations reviewer submits an approval request through the API', async (c) =>
  approveApi(c, 'tax'),
);
add('the named Supervising Principal submits another approval request through the API', async (c) =>
  approveApi(c, 'principal'),
);
add('an Advisor submits an approval request through the API', async (c) =>
  approveApi(c, 'advisor'),
);
add(
  "a Supervising Principal with a name other than the named demo reviewer's submits an approval request through the API",
  async (c) => approveApi(c, 'principal', { ...actors.principal, name: 'Other Reviewer' }),
);
add(
  "a Tax Operations user with a name other than the named demo reviewer's submits an approval request through the API",
  async (c) => approveApi(c, 'tax', { ...actors.tax, name: 'Other Reviewer' }),
);
const errorCheck = (terms) => async (c) => {
  check(c, !c.response.ok(), 'Request unexpectedly accepted');
  const m = (c.body.error?.message || '').toLowerCase();
  check(
    c,
    terms.every((t) => m.includes(t.toLowerCase())),
    `Unexpected error: ${m}`,
  );
};
add(
  'the API refuses the approval and explains that Supervising Principal approval is needed first',
  errorCheck(['Supervising Principal', 'first']),
);
add(
  'the API refuses the duplicate approval and explains the reason',
  errorCheck(['already', 'approval']),
);
add(
  'the API refuses the approval and explains the required role',
  errorCheck(['Supervising Principal', 'role']),
);
add(
  'the API refuses the approval and explains the reviewer requirement',
  errorCheck(['named', 'reviewer']),
);
add('the error contains no client personal data', async (c) => {
  const e = JSON.stringify(c.body.error);
  for (const v of [
    c.item.client.name,
    c.item.client.email,
    c.item.client.accountNumber,
    c.item.old.line1,
    c.item.proposed.line1,
  ])
    check(c, !e.includes(v), 'Error exposes client data');
});
add('an Advisor submits another valid address change through the API', async (c) => {
  c.response = await api(c, `/api/clients/${c.item.client.id}/address-changes`, {
    actor: actors.advisor,
    proposedAddress: { ...c.item.proposed, line1: '888 Other Avenue' },
  });
  c.body = await c.response.json();
});
add('the API refuses the new address change', errorCheck([]));
add(
  'the change card shows Supervising Principal approval as next and shows both approval steps',
  async (c) => {
    const p = card(c).getByRole('list', { name: 'Progress', exact: true });
    await includes(c, p, ['Supervising Principal approval', 'Tax Operations approval']);
    await includes(c, p.locator('[aria-current="step"]'), ['Supervising Principal']);
  },
);
add(
  'the change card shows Tax Operations approval as next and shows both approval steps',
  async (c) => {
    const p = card(c).getByRole('list', { name: 'Progress', exact: true });
    await includes(c, p, ['Supervising Principal approval', 'Tax Operations approval']);
    await includes(c, p.locator('[aria-current="step"]'), ['Tax Operations']);
  },
);
add('the change card shows that the change is waiting for the Supervising Principal', async (c) =>
  includes(c, card(c).locator('.badge'), ['Supervising Principal']),
);
add('the change card shows that the change is waiting for Tax Operations', async (c) =>
  includes(c, card(c).locator('.badge'), ['Tax Operations']),
);
add('the approve action is available', async (c) =>
  check(
    c,
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).isEnabled(),
    'Approve unavailable',
  ),
);
add('the approve action is not available', async (c) => {
  await card(c).waitFor();
  check(
    c,
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Approve action present',
  );
});
add(
  'the change history shows the old and proposed addresses and who requested the change',
  async (c) => {
    await profile(c);
    await includes(c, history(c), [fmt(c.item.old), fmt(c.item.proposed), 'Alex Morgan']);
    c.earlier = await history(c).locator('li').allTextContents();
  },
);
const approvalHistory = (name, role) => async (c) => {
  const h = history(c);
  const event = h.locator('li').filter({ hasText: name });
  await includes(c, event, ['Approved', role, name]);
  check(c, (await event.locator('time[datetime]').count()) === 1, 'Approval time missing');
};
add(
  "the change history shows the principal approval with the reviewer's name, role and time",
  approvalHistory('Priya Shah', 'Supervising Principal'),
);
add(
  "the change history shows the Tax Operations approval with the reviewer's name, role and time",
  approvalHistory('Taylor Lee', 'Tax Operations'),
);
add('the earlier history entries are unchanged', async (c) => {
  const now = await history(c).locator('li').allTextContents();
  check(
    c,
    c.earlier.every((v, i) => now[i] === v),
    'Earlier history changed',
  );
});
add('the history shows when the new address took effect', async (c) => {
  const e = history(c)
    .locator('li')
    .filter({ has: c.page.getByText('Address effective', { exact: true }) });
  await includes(c, e, ['Address effective']);
  check(c, (await e.locator('time[datetime]').count()) === 1, 'Effective time missing');
});
const notices = async (c, terms) => {
  await includes(c, c.page.locator('.toasts .toast'), terms);
  await includes(c, c.page.locator('.page > .notice'), terms);
};
add('the toast and page notice identify the principal approval', async (c) =>
  notices(c, ['Supervising Principal', 'approval']),
);
add(
  'the toast and page notice say the change now waits for Tax Operations and the current address stays in effect',
  async (c) => notices(c, ['Tax Operations', 'current address', 'effect']),
);
add('the toast and page notice identify the Tax Operations approval', async (c) =>
  notices(c, ['Tax Operations', 'approval']),
);
add('the toast and page notice say the new address is effective', async (c) =>
  notices(c, ['new address', 'effective']),
);
add('the application is open', async (c) => {
  await c.page.goto(url(c, '/clients'));
});
add('a demo user opens the Acting as picker', async (c) =>
  c.page.getByLabel('Acting as', { exact: true }).click(),
);
add(
  'the picker offers Advisor, Supervising Principal, Operations and Tax Operations as separate roles',
  async (c) => {
    const o = await c.page
      .getByLabel('Acting as', { exact: true })
      .locator('option')
      .allTextContents();
    for (const name of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'])
      check(c, o.includes(name), `Missing ${name}`);
  },
);
add('the demo user selects Tax Operations', async (c) => role(c, 'TAX_OPERATIONS'));
add('the top bar shows Tax Operations and its fixed named demo user', async (c) => {
  check(
    c,
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
    'Wrong role',
  );
  await includes(c, c.page.locator('.topbar .user-name'), ['Taylor Lee']);
});
add('no sign-in is required', async (c) => {
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  check(
    c,
    (await c.page.getByRole('button', { name: /sign in/i }).count()) === 0,
    'Sign-in required',
  );
});
add("the page does not claim to verify the user's real identity", async (c) => {
  await c.page.locator('.topbar').waitFor();
  check(
    c,
    !/identity (is )?verified/i.test(await text(c.page.locator('.topbar'))),
    'Identity verification claimed',
  );
});
add('the API accepts the approval', async (c) =>
  check(c, c.response.ok(), `Approval rejected ${c.response.status()}`),
);
add('the response shows the proposed mailing address as effective', async (c) =>
  check(
    c,
    JSON.stringify(c.body.client?.effectiveAddress) === JSON.stringify(c.item.proposed),
    'Wrong effective address',
  ),
);
add(
  'the named Tax Operations reviewer submits an invalid address change through the API',
  async (c) => {
    c.response = await api(c, `/api/clients/${c.item.client.id}/address-changes`, {
      actor: actors.tax,
      proposedAddress: {},
    });
    c.body = await c.response.json();
  },
);
add(
  'the API refuses the request with the existing role-required error for an Advisor',
  errorCheck(['Advisor', 'role']),
);
add('a caller requests the client list through the API', listApi);
add(
  'the named Tax Operations reviewer approves the change and a caller requests the client list through the API',
  async (c) => {
    await must(await approveApi(c, 'tax'));
    await listApi(c);
  },
);
add('the response reports the first client as pending Supervising Principal approval', async (c) =>
  check(
    c,
    c.body.clients.find((x) => x.id === c.items[0].client.id)?.pendingChangeStatus ===
      'PENDING_PRINCIPAL_APPROVAL',
    'Wrong principal status',
  ),
);
add('the response reports the second client as pending Tax Operations approval', async (c) =>
  check(
    c,
    c.body.clients.find((x) => x.id === c.items[1].client.id)?.pendingChangeStatus ===
      'PENDING_TAX_APPROVAL',
    'Wrong tax status',
  ),
);
add("the client's entry has no pending status", async (c) =>
  check(
    c,
    !c.body.clients.find((x) => x.id === c.item.client.id)?.pendingChangeStatus,
    'Still pending',
  ),
);
add(
  [
    'an Advisor opens the Clients list and selects To approve',
    'an Advisor is viewing the Clients list with To approve selected',
  ],
  async (c) => list(c, 'ADVISOR', true),
);
add('an Advisor opens the Clients list', async (c) => list(c));
add('the named Supervising Principal opens the Clients list', async (c) =>
  list(c, 'SUPERVISING_PRINCIPAL'),
);
add('the named Tax Operations reviewer opens the Clients list', async (c) =>
  list(c, 'TAX_OPERATIONS'),
);
add(
  'the named Supervising Principal approves the change and the Advisor opens the Clients list again with To approve selected',
  async (c) => {
    await uiApprove(c, 'principal');
    await list(c, 'ADVISOR', true);
  },
);
add(
  'the named Tax Operations reviewer approves the change and the Advisor opens the Clients list again with To approve selected',
  async (c) => {
    await uiApprove(c, 'tax');
    await list(c, 'ADVISOR', true);
  },
);
add(
  'the named Tax Operations reviewer approves the change and an Advisor opens the Clients list',
  async (c) => {
    await uiApprove(c, 'tax');
    await list(c);
  },
);
add('both clients with pending moves are shown', async (c) => {
  for (const i of [0, 1]) check(c, await row(c, i).isVisible(), 'Pending client missing');
});
add('the client with no pending move is not shown', async (c) => {
  await c.page.locator('.table-card').waitFor();
  check(c, (await row(c, 2).count()) === 0, 'Non-pending client shown');
});
add('the client is shown in the filtered list', async (c) =>
  check(c, await row(c).isVisible(), 'Client missing'),
);
add('the client is not shown in the filtered list', async (c) => {
  await c.page.locator('.table-card').waitFor();
  check(c, (await row(c).count()) === 0, 'Client still shown');
});
const count = (n) => async (c) => {
  const figure = stat(c).locator('.figure');
  await figure.waitFor();
  check(c, Number(await text(figure)) === n, 'Wrong summary count');
};
const pendingCount = (n) => async (c) => {
  const button = c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ });
  await button.waitFor();
  const badge = button.locator('.segment-count');
  if (n === 0) check(c, (await badge.count()) === 0, 'Pending count remains');
  else {
    await badge.waitFor();
    check(c, Number(await text(badge)) === n, 'Wrong pending count');
  }
};
add('the pending count includes both moves', pendingCount(2));
add('the address changes to approve figure counts both moves', count(2));
add('the pending count includes the move', pendingCount(1));
add('the pending count no longer includes the move', pendingCount(0));
add('the address changes to approve figure is zero', count(0));
const rowCheck = (i, reviewer) => async (c) => {
  await includes(c, row(c, i).locator('td').nth(4).locator('.badge'), [reviewer]);
  await includes(c, row(c, i).locator('td').nth(3), [
    c.items[i].old.line1,
    c.items[i].old.city,
    c.items[i].old.state,
  ]);
};
add(
  "the first client's row shows that the move is with the Supervising Principal and shows the current mailing address",
  rowCheck(0, 'Supervising Principal'),
);
add(
  "the second client's row shows that the move is with Tax Operations and shows the current mailing address",
  rowCheck(1, 'Tax Operations'),
);
add('neither row shows the proposed address as the current mailing address', async (c) => {
  for (const i of [0, 1]) {
    const cell = row(c, i).locator('td').nth(3);
    const t = await text(cell);
    check(c, !t.includes(c.items[i].proposed.line1), 'Proposed address shown as current');
  }
});
add("the client's row shows the new mailing address", async (c) =>
  includes(c, row(c).locator('td').nth(3), [
    c.item.proposed.line1,
    c.item.proposed.city,
    c.item.proposed.state,
  ]),
);
add('the summary reflects work with both the Supervising Principal and Tax Operations', async (c) =>
  includes(c, stat(c).locator('.stat-note'), ['Supervising Principal', 'Tax Operations']),
);
add('the summary indicates that approval is waiting for them', async (c) =>
  includes(c, stat(c).locator('.stat-note'), ['Waiting for you']),
);
add(
  'the summary says the work is with Tax Operations rather than waiting for the principal',
  async (c) => {
    await includes(c, stat(c).locator('.stat-note'), ['Tax Operations']);
    check(
      c,
      !/waiting for you/i.test(await text(stat(c).locator('.stat-note'))),
      'Incorrectly waiting for principal',
    );
  },
);
add('no moves are waiting for Supervising Principal approval', async (c) => {
  const b = await must(await api(c, '/api/clients'));
  if (b.clients.some((x) => x.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL'))
    throw new Error('Seed contains principal pending changes');
});
add('no other moves are waiting for approval', async (c) => {
  const b = await must(await api(c, '/api/clients'));
  if (b.clients.some((x) => x.id !== c.item.client.id && x.pendingChangeStatus))
    throw new Error('Seed contains other pending changes');
});
add('the No open changes figure includes the client', async (c) => {
  const b = await must(await api(c, '/api/clients'));
  const n = b.clients.filter((x) => !x.pendingChangeStatus).length;
  await includes(c, stat(c, 'No open changes').locator('.figure'), [String(n)]);
});
add('the subtitle reflects that no changes need approval', async (c) =>
  includes(c, c.page.locator('.page-hd .subtitle'), ['No address changes need approval']),
);
export default entries;
