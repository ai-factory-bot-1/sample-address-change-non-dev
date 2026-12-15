/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Chen', role: 'TAX_OPERATIONS' };
const proposed = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const view = (c) => get(c, `/api/clients/${c.client.id}`);
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const addressCard = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const form = (c) => c.page.getByRole('region', { name: 'Change mailing address', exact: true });
const checkText = async (c, loc, re, message) => c.assert(re.test(await loc.innerText()), message);
const setup = async (c) => {
  const data = await get(c, '/api/clients/C-1001');
  c.client = data.client;
  c.previous = data.client.effectiveAddress;
  c.proposed = proposed;
};
const create = async (c, id = c.client.id) => {
  const r = await post(c, `/api/clients/${id}/address-changes`, {
    actor: advisor,
    proposedAddress: proposed,
  });
  if (!r.ok()) throw new Error(`setup proposal: ${r.status()} ${await r.text()}`);
  const v = await r.json();
  return v.addressChanges[0].id;
};
const approve = async (c, id, actor) => post(c, `/api/address-changes/${id}/approve`, { actor });
const pending = async (c, stage) => {
  await setup(c);
  c.changeId = await create(c);
  if (stage === 'tax') {
    const r = await approve(c, c.changeId, principal);
    if (!r.ok()) throw new Error(`setup principal approval: ${await r.text()}`);
  }
};
const open = async (c, role = 'ADVISOR', path = `/clients/${c.client.id}`) => {
  await c.page.goto(c.baseUrl + path);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
};
const fill = async (c, a) => {
  const f = form(c);
  await f.getByLabel('Street address', { exact: true }).fill(a.line1);
  await f.getByLabel('City', { exact: true }).fill(a.city);
  await f.getByLabel('State', { exact: true }).selectOption(a.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  const response = c.page.waitForResponse(
    (r) => r.url().includes('/address-changes') && r.request().method() === 'POST',
  );
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await response;
};
const captureChange = async (c) => {
  const v = await view(c);
  c.changeId = v.addressChanges[0]?.id;
};
const requestApproval = async (c, actor) => {
  c.before = await view(c);
  c.response = await approve(c, c.changeId, actor);
  c.body = await c.response.json();
  c.after = await view(c);
};
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const status = async (c, label) =>
  checkText(c, card(c).locator('.badge'), label, 'Wrong change status');
const rows = (c) => c.page.locator('table tbody tr');
const row = (c, name) => rows(c).filter({ has: c.page.getByRole('link', { name, exact: true }) });
const approvalHistory = async (c, person, role) => {
  const entries = history(c)
    .locator('li')
    .filter({ has: c.page.getByText('Approved', { exact: true }) });
  const texts = await entries.allInnerTexts();
  c.assert(
    texts.some((t) => t.includes(person) && t.includes(role) && /\d/.test(t)),
    `Missing ${role} approval and time`,
  );
};
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('a client has a current mailing address and no open address change', setup);
add('a client has a move waiting for Supervising Principal approval', (c) =>
  pending(c, 'principal'),
);
add('a client has a move waiting for Tax Operations approval', (c) => pending(c, 'tax'));
add(
  'a client has a move waiting for Tax Operations approval and the named Tax Operations reviewer is the same person who gave the Principal approval',
  (c) =>
    c.scenarioWrong(
      'The demo reviewers are fixed and there is no way to configure them as the same person',
    ),
);
add('a move has become effective after both approvals', async (c) => {
  await pending(c, 'tax');
  const r = await approve(c, c.changeId, tax);
  if (!r.ok()) throw new Error(await r.text());
});
add('an Advisor submits a valid address in another state', async (c) => {
  await open(c);
  await fill(c, c.proposed);
  await captureChange(c);
});
add('an Advisor submits a different valid address in the same state', async (c) => {
  c.proposed = { ...c.previous, line1: '99 Main Street' };
  await open(c);
  await fill(c, c.proposed);
  await captureChange(c);
});
add('an Advisor submits an address with an invalid state and ZIP code', async (c) => {
  await open(c);
  await fill(c, { ...proposed, state: '', postalCode: 'abc' });
});
add(
  'an Advisor submits the current address with differences only in case and extra spaces',
  async (c) => {
    await open(c);
    await fill(c, {
      ...c.previous,
      line1: `  ${c.previous.line1.toLowerCase()}  `,
      city: ` ${c.previous.city.toLowerCase()} `,
    });
  },
);
add('the change is shown as waiting for the Supervising Principal', (c) =>
  status(c, /waiting.*supervising principal/i),
);
add('the change is shown as waiting for Tax Operations', (c) =>
  status(c, /waiting.*tax operations/i),
);
add(
  'the change shows the State tax residency certification and State withholding election form for review',
  async (c) => {
    const docs = card(c).locator('.doc-list');
    await docs.waitFor();
    const texts = await docs.locator('li').allInnerTexts();
    c.assert(
      texts.some((t) => /state tax residency certification/i.test(t)) &&
        texts.some((t) => /state withholding election form/i.test(t)),
      'Missing flagged documents',
    );
  },
);
add('the current mailing address remains in effect', async (c) =>
  checkText(
    c,
    addressCard(c).getByTestId('effective-address'),
    new RegExp(fmt(c.previous), 'i'),
    'Current address changed',
  ),
);
add('the new mailing address is shown as effective', async (c) => {
  await checkText(
    c,
    addressCard(c).getByTestId('effective-address'),
    new RegExp(fmt(c.proposed), 'i'),
    'New address not effective',
  );
  await status(c, /effective/i);
});
add('the change shows no approval step or flagged documents', async (c) => {
  const p = card(c).getByRole('list', { name: 'Progress', exact: true });
  await p.waitFor();
  const labels = await p.locator('.step-label').allInnerTexts();
  c.assert(!labels.some((t) => /approval/i.test(t)), 'Unexpected approval step');
  c.assert((await card(c).locator('.doc-list li').count()) === 0, 'Unexpected flagged documents');
});
add(
  [
    'the change history shows the address change request and the previous and proposed addresses',
    'the earlier request history and previous and proposed addresses remain visible',
  ],
  async (c) => {
    const h = history(c);
    const request = h
      .locator('li')
      .filter({ has: c.page.getByText('Address change requested', { exact: true }) });
    await checkText(
      c,
      request,
      new RegExp(fmt(c.previous), 'i'),
      'Previous address missing from request',
    );
    await checkText(
      c,
      request,
      new RegExp(fmt(c.proposed), 'i'),
      'Proposed address missing from request',
    );
  },
);
add('the form shows errors for the state and ZIP code', async (c) => {
  await checkText(c, form(c).locator('#new-address-state-error'), /state/i, 'State error missing');
  await checkText(c, form(c).locator('#new-address-postalCode-error'), /zip/i, 'ZIP error missing');
});
add("the page explains that this is already the client's mailing address", (c) =>
  checkText(
    c,
    form(c).getByRole('alert'),
    /already.*mailing address/i,
    'Missing duplicate address explanation',
  ),
);
add('an Advisor requests another address change through the API', async (c) => {
  c.response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: advisor,
    proposedAddress: { ...proposed, line1: '20 Broadway' },
  });
  c.body = await c.response.json();
});
add('the response refuses the request and explains that a change is already open', (c) =>
  c.assert(
    !c.response.ok() && /already.*(change|waiting)/i.test(c.body.error?.message || ''),
    'Expected open change refusal',
  ),
);
add('an Advisor opens the client page', (c) => open(c));
add('the named Supervising Principal opens the client page', (c) => open(c, principal.role));
add('the named Tax Operations reviewer opens the client page', (c) => open(c, tax.role));
add('the address change form is replaced by a note that a change is already open', async (c) => {
  await checkText(c, form(c), /already open/i, 'Missing locked note');
  c.assert((await form(c).locator('form').count()) === 0, 'Form still present');
});
add(
  [
    'the mailing address card says the current address remains in effect while the change is waiting',
    'the mailing address card shows the current address and says it stays in effect while the change is waiting',
  ],
  async (c) => {
    await checkText(
      c,
      addressCard(c).getByTestId('effective-address'),
      new RegExp(fmt(c.previous), 'i'),
      'Wrong address',
    );
    await checkText(
      c,
      addressCard(c).locator('.pending-note'),
      /stays in effect/i,
      'Missing pending note',
    );
  },
);
add('the named Supervising Principal approves the move', async (c) => {
  await open(c, principal.role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
});
add('the named Tax Operations reviewer approves the move', async (c) => {
  await open(c, tax.role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
});
add(
  "the change history shows the Principal approval with the reviewer's name, role and time",
  (c) => approvalHistory(c, principal.name, 'Supervising Principal'),
);
add('the change history shows the Principal approval', (c) =>
  approvalHistory(c, principal.name, 'Supervising Principal'),
);
add(
  "the change history shows both approvals with each reviewer's name, role and time",
  async (c) => {
    await approvalHistory(c, principal.name, 'Supervising Principal');
    await approvalHistory(c, tax.name, 'Tax Operations');
  },
);
add(
  'the client history shows the previous and new addresses, when the new address took effect and who made the change',
  async (c) => {
    const item = history(c)
      .locator('li')
      .filter({ has: c.page.getByText('Address effective', { exact: true }) });
    const t = await item.innerText();
    c.assert(
      t.includes(fmt(c.previous)) &&
        t.includes(fmt(c.proposed)) &&
        t.includes(advisor.name) &&
        /\d/.test(t),
      'Effective history missing address, time or actor',
    );
  },
);
add(
  'a Supervising Principal other than the named reviewer requests approval through the API and then fetches the client',
  (c) => requestApproval(c, { ...principal, name: 'Other Principal' }),
);
add(
  'the named Supervising Principal requests approval through the API and then fetches the client',
  (c) => requestApproval(c, principal),
);
add(
  'a Tax Operations user other than the named reviewer requests approval through the API and then fetches the client',
  (c) => requestApproval(c, { ...tax, name: 'Other Reviewer' }),
);
add(
  'the named Tax Operations reviewer requests approval through the API and then fetches the client',
  (c) => requestApproval(c, tax),
);
add('the approval response refuses the request and explains why', (c) =>
  c.assert(!c.response.ok() && !!c.body.error?.message, 'Approval not refused with explanation'),
);
add('the client response shows the change still waiting for Supervising Principal approval', (c) =>
  c.assert(
    c.after.addressChanges[0].status === 'PENDING_PRINCIPAL_APPROVAL',
    'Wrong pending stage',
  ),
);
add('the client response shows the change still waiting for Tax Operations approval', (c) =>
  c.assert(
    c.after.addressChanges[0].status === 'PENDING_TAX_OPERATIONS_APPROVAL',
    'Wrong pending stage',
  ),
);
add(
  [
    'the client response shows the same address and change history as before the request',
    'the client response shows the same address and approval history as before the request',
    'the client response shows the effective address and approval history unchanged',
  ],
  (c) =>
    c.assert(
      same(c.before.client.effectiveAddress, c.after.client.effectiveAddress) &&
        same(c.before.addressChanges, c.after.addressChanges),
      'Address or history changed',
    ),
);
add(
  'the named Tax Operations reviewer is a different person from the Principal who approved the move',
  async (c) => {
    const v = await view(c);
    const p = v.addressChanges[0].history.find(
      (e) => e.action === 'Approved' && e.role === principal.role,
    );
    if (!p || p.actor === tax.name) throw new Error('Setup requires distinct reviewers');
  },
);
add(
  'the change card shows the Tax Operations approval step after the Principal approval step',
  async (c) => {
    const labels = await card(c)
      .getByRole('list', { name: 'Progress', exact: true })
      .locator('.step-label')
      .allInnerTexts();
    c.assert(
      labels.indexOf('Principal approval') >= 0 &&
        labels.indexOf('Tax Operations approval') > labels.indexOf('Principal approval'),
      'Approval steps missing or out of order',
    );
  },
);
add(
  [
    'the page says the change is waiting for the Supervising Principal',
    'the profile identifies the move as waiting for the Supervising Principal',
  ],
  (c) => status(c, /waiting.*supervising principal/i),
);
add(
  [
    'the page says the change is waiting for Tax Operations',
    'the profile identifies the move as waiting for Tax Operations',
  ],
  (c) => status(c, /waiting.*tax operations/i),
);
add('an Advisor is on the address change form for a client', async (c) => {
  await setup(c);
  await open(c);
});
add("the Advisor selects a state different from the client's current state", (c) =>
  form(c).getByLabel('State', { exact: true }).selectOption('NY'),
);
add(
  'the hint says the move needs approval by the Supervising Principal followed by Tax Operations',
  (c) =>
    checkText(
      c,
      form(c).locator('.route-hint'),
      /supervising principal.*(followed by|then).*tax operations/i,
      'Hint does not describe both approvals',
    ),
);
add('the application is open without signing in', (c) => c.page.goto(c.baseUrl + '/clients'));
add(
  'a user selects the named Tax Operations reviewer in the Acting as picker and reloads the page',
  async (c) => {
    await c.page.getByLabel('Acting as', { exact: true }).selectOption(tax.role);
    await c.page.reload();
  },
);
add('Tax Operations remains selected separately from Operations', async (c) => {
  const picker = c.page.getByLabel('Acting as', { exact: true });
  c.assert((await picker.inputValue()) === tax.role, 'Tax Operations not restored');
  c.assert(
    (await picker.locator('option[value="OPERATIONS"]').count()) === 1,
    'Operations option missing',
  );
});
add("the top bar shows the Tax Operations reviewer's name", (c) =>
  checkText(c, c.page.locator('.topbar .user-name'), /Taylor Chen/i, 'Wrong reviewer name'),
);
add("the reviewer's name differs from the named Supervising Principal's name", async (c) =>
  c.assert(
    (await c.page.locator('.topbar .user-name').innerText()) !== principal.name,
    'Reviewers must differ',
  ),
);
add('the named Tax Operations reviewer requests approval through the API', async (c) => {
  c.response = await approve(c, c.changeId, tax);
  c.body = await c.response.json();
});
add('the response shows the change as effective', (c) =>
  c.assert(
    c.response.ok() && c.body.addressChanges[0].status === 'EFFECTIVE',
    'Change not effective',
  ),
);
add('an account application is awaiting Operations approval', async (c) => {
  c.application = (await get(c, '/api/applications/APP-1')).application;
});
add('the named Tax Operations reviewer requests account approval through the API', async (c) => {
  c.response = await post(c, `/api/applications/${c.application.id}/approve`, { actor: tax });
});
add('the response refuses the approval', (c) =>
  c.assert(!c.response.ok(), 'Account approval not refused'),
);
add(
  'one client has a move waiting for Supervising Principal approval and another has a move waiting for Tax Operations approval',
  async (c) => {
    await pending(c, 'principal');
    c.first = c.client;
    c.second = (await get(c, '/api/clients/C-1002')).client;
    const id = await create(c, c.second.id);
    const r = await approve(c, id, principal);
    if (!r.ok()) throw new Error(await r.text());
  },
);
add('a third client has no open address change', async (c) => {
  c.third = (await get(c, '/api/clients/C-1003')).client;
});
add('an Advisor opens the client list and selects the To approve filter', async (c) => {
  await open(c, 'ADVISOR', '/clients');
  await c.page.getByRole('button', { name: /To approve/i }).click();
});
add(
  'both clients with waiting moves are shown with badges identifying their respective approval stages',
  async (c) => {
    await checkText(
      c,
      row(c, c.first.name).locator('.badge'),
      /waiting.*supervising principal/i,
      'Principal badge missing',
    );
    await checkText(
      c,
      row(c, c.second.name).locator('.badge'),
      /waiting.*tax operations/i,
      'Tax badge missing',
    );
  },
);
add('the client with no open address change is not shown', async (c) => {
  await c.page.locator('table').waitFor();
  c.assert((await row(c, c.third.name).count()) === 0, 'Unexpected client row');
});
add('the address changes to approve count includes both waiting moves', async (c) => {
  const stat = c.page
    .locator('.stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
  c.assert(Number(await stat.locator('.figure').innerText()) >= 2, 'Count excludes waiting moves');
});
add("each waiting client's current address is shown", async (c) => {
  for (const client of [c.first, c.second])
    await checkText(
      c,
      row(c, client.name).locator('td').nth(3),
      new RegExp(client.effectiveAddress.line1, 'i'),
      'Current address missing',
    );
});
add('a caller requests the client list through the API', async (c) => {
  c.list = (await get(c, '/api/clients')).clients;
});
add(
  "the response identifies the first client's pending stage as Supervising Principal approval",
  (c) =>
    c.assert(
      c.list.find((x) => x.id === c.first.id)?.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL',
      'Wrong first stage',
    ),
);
add("the response identifies the second client's pending stage as Tax Operations approval", (c) =>
  c.assert(
    c.list.find((x) => x.id === c.second.id)?.pendingChangeStatus ===
      'PENDING_TAX_OPERATIONS_APPROVAL',
    'Wrong second stage',
  ),
);
add('the named Supervising Principal opens the client list', (c) =>
  open(c, principal.role, '/clients'),
);
add('the named Tax Operations reviewer opens the client list', (c) =>
  open(c, tax.role, '/clients'),
);
add('the pending review note says the change is waiting for them', (c) =>
  checkText(
    c,
    c.page
      .locator('.stat')
      .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) })
      .locator('.stat-note'),
    /waiting for you/i,
    'Missing reviewer note',
  ),
);
add('a user opens the global search palette', async (c) => {
  await open(c, 'ADVISOR', '/clients');
  await c.page.getByRole('button', { name: /Search/ }).click();
});
add('both client results are marked as waiting for someone', async (c) => {
  const dialog = c.page.getByRole('dialog', { name: 'Search', exact: true });
  for (const client of [c.first, c.second]) {
    const option = dialog
      .getByRole('option')
      .filter({ has: c.page.getByText(client.name, { exact: true }) });
    await option.waitFor();
    c.assert((await option.locator('.dot').count()) === 1, 'Missing waiting marker');
  }
});
export default entries;
