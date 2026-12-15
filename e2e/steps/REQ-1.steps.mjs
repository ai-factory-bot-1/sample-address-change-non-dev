/* eslint-disable -- generated code */
const actors = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  principal: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  tax: { name: 'Taylor Ellis', role: 'TAX_OPERATIONS' },
  operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
};
const old = '41 Nassau Street, Princeton, NJ 08542';
const address = { line1: '99 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '123 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const entries = [];
const step = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
const api = (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const view = async (c) => (await c.page.request.get(c.baseUrl + '/api/clients/C-1001')).json();
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const form = (c) => c.page.getByRole('region', { name: 'Change mailing address', exact: true });
const mail = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const summary = (c) =>
  c.page
    .locator('.stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const open = async (c) => {
  await c.page.goto(c.baseUrl + '/clients/C-1001');
  await c.page.getByRole('heading', { name: 'Jordan Lee', exact: true }).waitFor();
};
const role = async (c, r) => {
  await c.page
    .getByRole('combobox', { name: 'Acting as', exact: true })
    .selectOption(actors[r].role);
};
const setup = async (c) => {
  c.old = old;
  c.proposed = address;
  await open(c);
  await role(c, 'advisor');
};
const propose = async (c, opts = {}) => {
  const r = await api(c, '/api/clients/C-1001/address-changes', {
    actor: actors.advisor,
    proposedAddress: opts.same ? same : address,
    requestDetails: {
      requester: 'Jordan Lee',
      receiptMethod: opts.email ? 'Email' : 'Phone',
      phoneVerified: !!opts.verified,
    },
  });
  if (!r.ok()) throw new Error(`Setup proposal failed: ${r.status()} ${await r.text()}`);
  const v = await r.json();
  c.changeId = v.addressChanges[0].id;
  c.proposed = opts.same ? same : address;
  return v;
};
const approve = async (c, r) => {
  const res = await api(c, `/api/address-changes/${c.changeId}/approve`, {
    actor: actors[r],
    taxReviewConfirmed: true,
  });
  if (!res.ok()) throw new Error(`Setup approval failed: ${res.status()} ${await res.text()}`);
  return res.json();
};
const pending = async (c, stage = 'principal', opts = {}) => {
  await setup(c);
  await propose(c, opts);
  if (stage !== 'principal') await approve(c, 'principal');
  if (stage === 'effective') await approve(c, 'tax');
  c.before = (await view(c)).addressChanges[0].history;
  await open(c);
};
const fill = async (
  c,
  a = address,
  requester = 'Jordan Lee',
  method = 'Phone',
  verified = false,
) => {
  const f = form(c);
  await f.getByLabel('Street address', { exact: true }).fill(a.line1);
  await f.getByLabel('City', { exact: true }).fill(a.city);
  await f.getByLabel('State', { exact: true }).selectOption(a.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  if (a.state !== 'NJ') {
    if (requester) await f.getByLabel('Who requested the change', { exact: true }).fill(requester);
    if (method)
      await f
        .getByLabel('How was the request received', { exact: true })
        .selectOption({ label: method });
    if (verified)
      await f
        .getByLabel('I verified the request with the client by phone', { exact: true })
        .check();
  }
};
const submit = async (c) => {
  await form(c).getByRole('button', { name: 'Submit address change', exact: true }).click();
};
const uiSubmit = async (c, a = address, method = 'Phone', verified = false) => {
  await open(c);
  await role(c, 'advisor');
  await fill(c, a, 'Jordan Lee', method, verified);
  await submit(c);
  await c.page.getByRole('article').first().waitFor();
  const v = await view(c);
  c.changeId = v.addressChanges[0]?.id;
  c.proposed = a;
  c.before = v.addressChanges[0]?.history;
};
const uiApprove = async (c, r) => {
  await open(c);
  await role(c, r);
  if (r === 'tax')
    await card(c).getByRole('checkbox', { name: 'I confirm the tax review', exact: true }).check();
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
};
const text = async (loc, re, c, msg) => c.assert(re.test(await loc.innerText()), msg);
const docs = async (c) => {
  const items = card(c).locator('.doc-list li');
  const all = await items.allInnerTexts();
  c.assert(
    all.some((x) => /state tax residency certification/i.test(x)) &&
      all.some((x) => /state withholding election form/i.test(x)),
    'Both tax documents must be flagged',
  );
};
const current = async (c) =>
  text(
    mail(c).getByTestId('effective-address'),
    /41 Nassau Street, Princeton, NJ 08542/i,
    c,
    'Current address remains effective',
  );
const progress = (c, label) =>
  card(c)
    .locator('.steps li')
    .filter({ has: c.page.locator('.step-label').getByText(label, { exact: true }) });
const changeSnapshot = async (c) => {
  c.before = (await view(c)).addressChanges[0].history;
};
const attempt = async (c, r, name) => {
  await changeSnapshot(c);
  c.response = await api(c, `/api/address-changes/${c.changeId}/approve`, {
    actor: { ...actors[r], ...(name ? { name } : {}) },
    taxReviewConfirmed: true,
  });
};
const refused = (c) =>
  c.assert(c.response.status() >= 400 && c.response.status() < 500, 'Request should be refused');
const unchanged = async (c, effective = false, pendingExpected = false) => {
  const v = await view(c);
  c.assert(
    JSON.stringify(v.addressChanges[0].history) === JSON.stringify(c.before),
    'History changed',
  );
  c.assert(
    fmt(v.client.effectiveAddress) === (effective ? fmt(c.proposed) : old),
    'Wrong effective address',
  );
  if (pendingExpected)
    c.assert(v.addressChanges[0].status.startsWith('PENDING_'), 'Change should remain pending');
};
const list = async (c, r, filter = false) => {
  await c.page.goto(c.baseUrl + '/clients');
  await role(c, r);
  await summary(c).waitFor();
  if (filter) await c.page.getByRole('button', { name: /To approve/ }).click();
};

step('A synthetic client has a current mailing address and no pending address change', setup);
step(
  'An Advisor has opened the address change form for a client with no pending address change',
  setup,
);
step('A move to another state is waiting for Supervising Principal approval', (c) => pending(c));
step(
  [
    'A move to another state is waiting for Tax Operations after Principal approval',
    'A move to another state with any required phone verification is waiting for Tax Operations after Principal approval',
  ],
  (c) => pending(c, 'tax'),
);
step(
  'An email-only move without phone verification is waiting for Tax Operations after Principal approval',
  (c) => pending(c, 'tax', { email: true }),
);
step('A move to another state has become effective after both approvals', (c) =>
  pending(c, 'effective'),
);
step(
  [
    'An Advisor submits a valid move to another state with the required request details',
    'An Advisor submits a valid move to another state identifying who requested it and how it was received',
  ],
  (c) => uiSubmit(c),
);
step(
  'An Advisor submits a valid move to another state requested by email only and confirms phone verification with the client',
  (c) => uiSubmit(c, address, 'Email', true),
);
step('An Advisor submits a valid different address in the same state', (c) => uiSubmit(c, same));
step("The Advisor selects a state different from the client's current state", (c) =>
  form(c).getByLabel('State', { exact: true }).selectOption('NY'),
);
step("The Advisor selects the client's current state", (c) =>
  form(c).getByLabel('State', { exact: true }).selectOption('NJ'),
);
step(
  'The form says the Supervising Principal approves first and Tax Operations approves second',
  (c) =>
    text(
      form(c).locator('.route-hint'),
      /Supervising Principal.*first.*Tax Operations.*second/i,
      c,
      'Approval order is missing',
    ),
);
step('The form says the change takes effect as soon as it is submitted', (c) =>
  text(
    form(c).locator('.route-hint'),
    /takes effect as soon as you submit/i,
    c,
    'Immediate effect is missing',
  ),
);
step(
  'The Advisor submits a valid move to another state with a receipt method but without identifying who requested it',
  async (c) => {
    await fill(c, address, '', 'Phone');
    await submit(c);
  },
);
step(
  'The Advisor submits a valid move to another state identifying the requester but without a receipt method',
  async (c) => {
    await fill(c, address, 'Jordan Lee', '');
    await submit(c);
  },
);
step('The submission is refused', async (c) => {
  await form(c).locator('[role="alert"]').first().waitFor();
  c.assert((await view(c)).addressChanges.length === 0, 'Submission must not create a change');
});
step('The change card shows that the Supervising Principal is awaited', (c) =>
  text(
    progress(c, 'Principal approval').locator('.step-caption'),
    /waiting for Supervising Principal|needs you/i,
    c,
    'Principal should be awaited',
  ),
);
step(
  'The card flags the state tax residency certification and state withholding election form for review',
  docs,
);
step(
  [
    'The mailing address card shows the current address as still in effect',
    'The current mailing address remains in effect',
  ],
  current,
);
step(
  'The change history shows who requested the move, how it was received and which Advisor entered it',
  (c) => text(history(c), /Jordan Lee.*Phone.*Alex Morgan/is, c, 'Request details missing'),
);
step("The change history shows the Advisor's phone verification confirmation", (c) =>
  text(history(c), /verified.*client.*phone/is, c, 'Phone verification missing'),
);
step(
  'An Operations user attempts to submit a valid move to another state through the API',
  async (c) => {
    c.response = await api(c, '/api/clients/C-1001/address-changes', {
      actor: actors.operations,
      proposedAddress: address,
      requestDetails: { requester: 'Jordan Lee', receiptMethod: 'Phone', phoneVerified: false },
    });
  },
);
step(['The API refuses the request', 'The API refuses the approval'], refused);
step('The new address is shown as effective', (c) =>
  text(
    mail(c).getByTestId('effective-address'),
    /123 Main Street, Princeton, NJ 08540/i,
    c,
    'New address not effective',
  ),
);
step('The new mailing address is shown as effective', (c) =>
  text(
    mail(c).getByTestId('effective-address'),
    /99 Broadway, New York, NY 10001/i,
    c,
    'New address not effective',
  ),
);
step('The change has no approval step and no flagged documents', async (c) => {
  await card(c).getByRole('list', { name: 'Progress', exact: true }).waitFor();
  c.assert(
    (await card(c)
      .locator('.steps .step-label')
      .filter({ hasText: /approval/i })
      .count()) === 0,
    'Unexpected approval step',
  );
  c.assert((await card(c).locator('.doc-list li').count()) === 0, 'Unexpected documents');
});
step('The change history shows the request, the old address and the new address', (c) =>
  text(
    history(c),
    /Address change requested.*41 Nassau Street.*123 Main Street/is,
    c,
    'Request addresses missing',
  ),
);
step("The Supervising Principal opens the client's change card", async (c) => {
  await open(c);
  await role(c, 'principal');
});
step("The Tax Operations reviewer opens the client's change card", async (c) => {
  await open(c);
  await role(c, 'tax');
});
step(
  ["An Advisor opens the client's change card", 'An Advisor opens the client page'],
  async (c) => {
    await open(c);
    await role(c, 'advisor');
  },
);
step('The card shows the old and proposed addresses and both flagged tax documents', async (c) => {
  await text(card(c).locator('.diff'), /41 Nassau Street.*99 Broadway/is, c, 'Addresses missing');
  await docs(c);
});
step('The Supervising Principal approves the move', async (c) => {
  await changeSnapshot(c);
  await uiApprove(c, 'principal');
});
step('The Tax Operations reviewer confirms the tax review and approves the move', async (c) => {
  await changeSnapshot(c);
  await uiApprove(c, 'tax');
});
step('A Tax Operations reviewer confirms the tax review and attempts to approve the move', (c) =>
  uiApprove(c, 'tax'),
);
step('The approval is refused', (c) =>
  text(
    card(c).locator('.approval'),
    /phone verification|required|cannot/i,
    c,
    'Approval should be refused',
  ),
);
step('The change remains pending and the current mailing address remains in effect', async (c) => {
  await current(c);
  await text(card(c).locator('.badge'), /Awaiting approval/i, c, 'Change must remain pending');
});
step('The change history is unchanged', async (c) => {
  const v = await view(c);
  c.assert(
    JSON.stringify(v.addressChanges[0].history) === JSON.stringify(c.before),
    'History changed',
  );
});
step("The history shows the Principal's name, role and approval time", async (c) => {
  const item = history(c)
    .locator('li')
    .filter({ has: c.page.getByText('Approved', { exact: true }) });
  await text(item, /Priya Shah.*Supervising Principal/is, c, 'Principal approval missing');
  c.assert(!!(await item.locator('time').getAttribute('datetime')), 'Approval time missing');
});
step('The earlier history entries are unchanged', async (c) => {
  const h = (await view(c)).addressChanges[0].history;
  c.assert(
    JSON.stringify(h.slice(0, c.before.length)) === JSON.stringify(c.before),
    'Earlier history changed',
  );
});
step('The change card shows that Tax Operations is awaited', (c) =>
  text(
    progress(c, 'Tax Operations approval').locator('.step-caption'),
    /waiting for Tax Operations|needs you/i,
    c,
    'Tax Operations should be awaited',
  ),
);
step('An Advisor attempts to approve the move through the API', (c) => attempt(c, 'advisor'));
step(
  'The Supervising Principal attempts to approve the Principal step again through the API',
  (c) => attempt(c, 'principal'),
);
step('An Operations user attempts to approve the move through the API', (c) =>
  attempt(c, 'operations'),
);
step('A Tax Operations reviewer attempts to approve the move through the API', (c) =>
  attempt(c, 'tax'),
);
step(
  'An API caller acting as Tax Operations attempts final approval using the name of the reviewer who gave the Principal approval',
  (c) => attempt(c, 'tax', actors.principal.name),
);
step('The Tax Operations reviewer attempts to approve the move again through the API', (c) =>
  attempt(c, 'tax'),
);
step('The client response shows the current address and unchanged change history', (c) =>
  unchanged(c),
);
step(
  'The client response shows the move still pending, the current address and unchanged change history',
  (c) => unchanged(c, false, true),
);
step('The client response shows the effective address and unchanged change history', (c) =>
  unchanged(c, true),
);
step(
  'The Tax Operations reviewer confirms the tax review and approves the move through the API',
  async (c) => {
    c.response = await api(c, `/api/address-changes/${c.changeId}/approve`, {
      actor: actors.tax,
      taxReviewConfirmed: true,
    });
  },
);
step('The API accepts the approval and shows the new address as effective', async (c) => {
  c.assert(c.response.ok(), 'Approval not accepted');
  const v = await c.response.json();
  c.assert(fmt(v.client.effectiveAddress) === fmt(address), 'New address not effective');
});
step(
  'The card shows both flagged tax documents and the Principal approval in the history',
  async (c) => {
    await docs(c);
    await text(
      history(c),
      /Approved.*Priya Shah.*Supervising Principal/is,
      c,
      'Principal approval missing',
    );
  },
);
step('The reviewer is told that the address is in effect', (c) =>
  text(c.page.locator('main .notice').first(), /in effect|effective/i, c, 'Effect notice missing'),
);
step(
  "The history shows both approvers' names, roles and approval times, the old and new addresses and the time the new address took effect",
  async (c) => {
    const h = history(c);
    await text(
      h,
      /41 Nassau Street.*99 Broadway.*Priya Shah.*Supervising Principal.*Taylor Ellis.*Tax Operations.*Address effective/is,
      c,
      'Complete history missing',
    );
    const approved = h.locator('li').filter({ has: c.page.getByText('Approved', { exact: true }) });
    c.assert((await approved.count()) === 2, 'Two approvals required');
    for (const item of await approved.all())
      c.assert(!!(await item.locator('time').getAttribute('datetime')), 'Approval time missing');
    c.assert(
      !!(await h
        .locator('li')
        .filter({ has: c.page.getByText('Address effective', { exact: true }) })
        .locator('time')
        .getAttribute('datetime')),
      'Effective time missing',
    );
  },
);
step(
  'The card shows both approval steps and identifies the Supervising Principal as awaited',
  async (c) => {
    await text(
      progress(c, 'Principal approval').locator('.step-caption'),
      /waiting for Supervising Principal/i,
      c,
      'Principal not awaited',
    );
    await progress(c, 'Tax Operations approval').waitFor();
  },
);
step(
  'The card shows the Principal as the first approver and Tax Operations as awaited at the second step',
  async (c) => {
    await text(
      progress(c, 'Principal approval').locator('.step-caption'),
      /Priya Shah/i,
      c,
      'Principal missing',
    );
    await text(
      progress(c, 'Tax Operations approval').locator('.step-caption'),
      /waiting for Tax Operations|needs you/i,
      c,
      'Tax Operations not awaited',
    );
  },
);
step('The card shows both approval steps and who approved each one', async (c) => {
  await text(
    progress(c, 'Principal approval').locator('.step-caption'),
    /Priya Shah/i,
    c,
    'Principal missing',
  );
  await text(
    progress(c, 'Tax Operations approval').locator('.step-caption'),
    /Taylor Ellis/i,
    c,
    'Tax reviewer missing',
  );
});
step('The address change form is locked', async (c) => {
  await text(form(c), /waiting for approval.*once it is approved/is, c, 'Form should be locked');
  c.assert(
    (await form(c).getByRole('button', { name: 'Submit address change', exact: true }).count()) ===
      0,
    'Submit should be absent',
  );
});
step(
  'The mailing address card says the current address stays in effect until both approvals are recorded',
  (c) =>
    text(
      mail(c).locator('.pending-note'),
      /stays in effect until both approvals are recorded/i,
      c,
      'Pending notice missing',
    ),
);
step('The Advisor attempts to submit another valid address change through the API', async (c) => {
  c.response = await api(c, '/api/clients/C-1001/address-changes', {
    actor: actors.advisor,
    proposedAddress: same,
    requestDetails: { requester: 'Jordan Lee', receiptMethod: 'Phone', phoneVerified: false },
  });
});
step('The address changes to approve count is shown on the client list', async (c) => {
  await list(c, 'advisor');
  c.count = Number(await summary(c).locator('.figure').innerText());
});
step('The Advisor opens the client list and selects the To approve filter', (c) =>
  list(c, 'advisor', true),
);
step('The Tax Operations reviewer opens the client list and selects the To approve filter', (c) =>
  list(c, 'tax', true),
);
step('The Supervising Principal opens the client list', (c) => list(c, 'principal'));
step('The Tax Operations reviewer opens the client list', (c) => list(c, 'tax'));
for (const [phrase, delta] of [
  ['higher by one', 1],
  ['unchanged', 0],
  ['lower by one', -1],
])
  step(`The address changes to approve count is ${phrase}`, async (c) =>
    c.assert(
      Number(await summary(c).locator('.figure').innerText()) === c.count + delta,
      'Approval count incorrect',
    ),
  );
step("The client's row is shown as awaiting approval", (c) =>
  text(
    c.page
      .getByRole('row')
      .filter({ has: c.page.getByRole('link', { name: 'Jordan Lee', exact: true }) })
      .locator('.badge'),
    /Awaiting approval/i,
    c,
    'Client not awaiting approval',
  ),
);
step("The client's row is absent from the filtered list", async (c) => {
  await c.page.locator('.table-card').waitFor();
  c.assert(
    (await c.page
      .getByRole('row')
      .filter({ has: c.page.getByRole('link', { name: 'Jordan Lee', exact: true }) })
      .count()) === 0,
    'Client should not appear',
  );
});
step('The client page identifies the Supervising Principal as awaited', async (c) => {
  await open(c);
  await text(
    progress(c, 'Principal approval').locator('.step-caption'),
    /waiting for Supervising Principal|needs you/i,
    c,
    'Principal not awaited',
  );
});
step('The client page identifies Tax Operations as awaited', async (c) => {
  await open(c);
  await text(
    progress(c, 'Tax Operations approval').locator('.step-caption'),
    /waiting for Tax Operations|needs you/i,
    c,
    'Tax not awaited',
  );
});
step('The summary indicates that approval is waiting for the Supervising Principal', (c) =>
  text(
    summary(c).locator('.stat-note'),
    /waiting for you.*Supervising Principal/i,
    c,
    'Principal work missing',
  ),
);
step('The summary indicates that approval is waiting for Tax Operations', (c) =>
  text(summary(c).locator('.stat-note'), /waiting for you.*Tax Operations/i, c, 'Tax work missing'),
);
step('The application is open without signing in', async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).waitFor();
});
step('A user opens the Acting as picker', (c) =>
  c.page.getByRole('combobox', { name: 'Acting as', exact: true }).click(),
);
step(
  'The picker offers Tax Operations, Operations and Supervising Principal as separate choices',
  async (c) => {
    const options = c.page
      .getByRole('combobox', { name: 'Acting as', exact: true })
      .locator('option');
    const labels = await options.allTextContents();
    c.assert(
      ['Tax Operations', 'Operations', 'Supervising Principal'].every((x) => labels.includes(x)),
      'Separate roles missing',
    );
  },
);
step('The user selects Tax Operations', (c) => role(c, 'tax'));
step('The user selects Supervising Principal', (c) => role(c, 'principal'));
step('The user selects Operations', (c) => role(c, 'operations'));
step('The user chip shows a named Tax Operations reviewer', async (c) => {
  c.taxName = await c.page.locator('.user-chip .user-name').innerText();
  c.assert(c.taxName === 'Taylor Ellis', 'Tax reviewer missing');
});
step('The user chip shows a different named reviewer', async (c) => {
  const n = await c.page.locator('.user-chip .user-name').innerText();
  c.assert(n === 'Priya Shah' && n !== c.taxName, 'Principal reviewer incorrect');
});
step('The user chip shows the existing Operations demo user', (c) =>
  text(c.page.locator('.user-chip .user-name'), /^Sam Rivera$/i, c, 'Operations user incorrect'),
);
export default entries;
