/* eslint-disable -- generated code */
const actors = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  principal: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
  tax: { name: 'Taylor Reed', role: 'TAX_OPERATIONS' },
};
const old = '41 Nassau Street, Princeton, NJ 08542';
const out = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '12 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const get = async (c, p) => (await c.page.request.get(c.baseUrl + p)).json();
const post = (c, p, data) => c.page.request.post(c.baseUrl + p, { data });
const view = (c) => get(c, `/api/clients/${c.id}`);
const setup = async (c) => {
  c.id = 'C-1001';
  c.name = 'Jordan Lee';
  c.old = old;
  c.proposed = out;
};
const propose = async (c, a = out, id = c.id) => {
  const r = await post(c, `/api/clients/${id}/address-changes`, {
    actor: actors.advisor,
    proposedAddress: a,
  });
  const b = await r.json();
  if (!r.ok()) throw Error(`Setup proposal failed: ${JSON.stringify(b)}`);
  return b.addressChanges[0].id;
};
const approveApi = async (c, actor = actors.principal, id = c.change) =>
  post(c, `/api/address-changes/${id}/approve`, { actor });
const pending = async (c) => {
  await setup(c);
  c.change = await propose(c);
};
const taxPending = async (c) => {
  await pending(c);
  const r = await approveApi(c);
  if (!r.ok()) throw Error('Principal setup approval failed');
};
const effective = async (c) => {
  await taxPending(c);
  const r = await approveApi(c, actors.tax);
  if (!r.ok()) throw Error('Tax setup approval failed');
};
const role = async (c, r) =>
  c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption(actors[r].role);
const profile = async (c, r = 'advisor') => {
  await c.page.goto(`${c.baseUrl}/clients/${c.id}`);
  await role(c, r);
  await c.page.getByRole('heading', { name: c.name, exact: true }).waitFor();
};
const clients = async (c, r) => {
  await c.page.goto(c.baseUrl + '/clients');
  if (r) await role(c, r);
  await c.page.locator('.summary .stat').first().waitFor();
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.change}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const address = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const row = (c) =>
  c.page
    .locator('tbody tr')
    .filter({ has: c.page.getByRole('link', { name: c.name, exact: true }) });
const stat = (c, label) =>
  c.page.locator('.summary .stat').filter({ has: c.page.getByText(label, { exact: true }) });
const count = async (c, label) => Number(await stat(c, label).locator('.figure').innerText());
const checkText = async (c, loc, re, msg) => c.assert(re.test(await loc.innerText()), msg);
const changeStatus = async (c, re) =>
  checkText(c, card(c).locator('.badge'), re, 'Wrong change status');
const historyActions = (c) => history(c).locator('li .timeline-hd b');
const formSubmit = async (c, a) => {
  await profile(c);
  await c.page.getByLabel('Street address', { exact: true }).fill(a.line1);
  await c.page.getByLabel('City', { exact: true }).fill(a.city);
  await c.page.getByLabel('State', { exact: true }).selectOption(a.state);
  await c.page.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  await c.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
  if (a.postalCode.length === 5) {
    await c.page.getByRole('article').first().waitFor();
    const v = await view(c);
    c.change = v.addressChanges[0].id;
    c.proposed = a;
  }
};
const clickApprove = async (c, r) => {
  await profile(c, r);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page
    .getByRole('button', { name: 'Approve address change', exact: true })
    .waitFor({ state: 'hidden' });
};
const requestApproval = async (c, a) => {
  c.response = await approveApi(c, a);
  c.body = await c.response.json();
};
const snap = async (c) => {
  await profile(c);
  const v = await view(c);
  c.snapshot = JSON.stringify({
    address: v.client.effectiveAddress,
    history: v.addressChanges[0].history,
  });
};
const unchanged = async (c) => {
  const v = await view(c);
  c.assert(
    JSON.stringify({ address: v.client.effectiveAddress, history: v.addressChanges[0].history }) ===
      c.snapshot,
    'Address or history changed',
  );
};
const docs = async (c) => {
  const items = await card(c).locator('.doc-list li').allTextContents();
  c.assert(
    items.includes('State tax residency certification') &&
      items.includes('State withholding election form'),
    'Missing flagged tax documents',
  );
};
const addresses = async (c) => {
  await checkText(
    c,
    card(c).locator('.diff-was dd'),
    /41 Nassau Street.*Princeton.*NJ.*08542/i,
    'Previous address missing',
  );
  c.assert(
    (await card(c).locator('.diff-new dd').innerText()) === fmt(c.proposed),
    'New address missing',
  );
};
const audit = async (c, roles) => {
  const entries = history(c).locator('li');
  const n = await entries.count();
  const found = [];
  for (let i = 0; i < n; i++) {
    const e = entries.nth(i);
    if ((await e.locator('b').innerText()) === 'Approved')
      found.push({
        text: await e.innerText(),
        time: await e.locator('time').getAttribute('datetime'),
      });
  }
  c.assert(
    found.length === roles.length &&
      roles.every(
        (r, i) =>
          found[i].text.includes(r === 'principal' ? 'Priya Shah' : 'Taylor Reed') &&
          found[i].text.includes(r === 'principal' ? 'Supervising Principal' : 'Tax Operations') &&
          !!found[i].time,
      ) &&
      found.every((x, i) => i === 0 || x.time >= found[i - 1].time),
    'Approval history incorrect',
  );
};
const filter = (c) =>
  c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ });
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('The application is open with the Supervising Principal selected', async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await role(c, 'principal');
});
add("The Supervising Principal's demo user is shown in the top bar", async (c) =>
  checkText(c, c.page.locator('.user-chip .user-name'), /Priya Shah/, 'Principal user missing'),
);
add('The user selects Operations and then Tax Operations in the Acting as picker', async (c) => {
  await role(c, 'operations');
  c.operationsName = await c.page.locator('.user-chip .user-name').innerText();
  await role(c, 'tax');
});
add(
  'The picker offers Advisor, Supervising Principal, Operations and Tax Operations',
  async (c) => {
    const opts = await c.page
      .getByRole('combobox', { name: 'Acting as', exact: true })
      .locator('option')
      .allTextContents();
    c.assert(
      ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'].every((x) =>
        opts.includes(x),
      ),
      'Missing role',
    );
  },
);
add("The Tax Operations demo user's name and initials are shown in the top bar", async (c) => {
  await checkText(c, c.page.locator('.user-chip .user-name'), /Taylor Reed/, 'Tax user missing');
  await checkText(c, c.page.locator('.user-chip .avatar'), /TR/, 'Tax initials missing');
});
add(
  'The Tax Operations demo user is distinct from the Supervising Principal and Operations demo users',
  async (c) => {
    const n = await c.page.locator('.user-chip .user-name').innerText();
    c.assert(n !== 'Priya Shah' && n !== c.operationsName, 'Reviewers not distinct');
  },
);
add('A client has a current mailing address and no pending address change', setup);
add('A client has a move waiting for Supervising Principal approval', pending);
add(
  'A client has a move waiting for Tax Operations after Supervising Principal approval',
  taxPending,
);
add(
  "A client's move is effective after Supervising Principal and Tax Operations approvals",
  effective,
);
add('A client has an effective same-state address change', async (c) => {
  await setup(c);
  c.proposed = same;
  c.change = await propose(c, same);
});
add(
  'Another client has a move waiting for Tax Operations after Supervising Principal approval',
  async (c) => {
    c.other = 'C-1004';
    const id = await propose(c, out, c.other);
    const r = await approveApi(c, actors.principal, id);
    if (!r.ok()) throw Error('Second client approval setup failed');
  },
);
add('An Advisor submits a valid different address in another state', (c) => formSubmit(c, out));
add('An Advisor submits a valid different address in the same state', (c) => formSubmit(c, same));
add('An Advisor submits an address change with an invalid ZIP code', (c) =>
  formSubmit(c, { ...out, postalCode: '12' }),
);
add('The response shows a validation error for the ZIP code', async (c) =>
  checkText(
    c,
    c.page.locator('#new-address-postalCode').locator('..'),
    /5-digit|zip/i,
    'ZIP validation missing',
  ),
);
add('An Operations user requests an address change to another state through the API', async (c) => {
  c.response = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: actors.operations,
    proposedAddress: out,
  });
  c.body = await c.response.json();
  await profile(c);
});
add(
  'An Advisor requests another valid address change for the client through the API',
  async (c) => {
    c.response = await post(c, `/api/clients/${c.id}/address-changes`, {
      actor: actors.advisor,
      proposedAddress: same,
    });
    c.body = await c.response.json();
  },
);
add(['The response refuses the request', 'The response refuses the new change'], async (c) =>
  c.assert(c.response.status() >= 400, 'Request was not refused'),
);
add('The response refuses the approval and explains why', async (c) =>
  c.assert(
    c.response.status() >= 400 && !!c.body.error?.message,
    'Approval refusal or explanation missing',
  ),
);
add('An Advisor requests approval of the move through the API', (c) =>
  requestApproval(c, actors.advisor),
);
add('An Operations user requests approval of the move through the API', (c) =>
  requestApproval(c, actors.operations),
);
add(
  'The named demo Supervising Principal requests approval of the move again through the API',
  (c) => requestApproval(c, actors.principal),
);
add(
  [
    'The named demo Tax Operations reviewer requests approval of the move through the API',
    'The named demo Tax Operations reviewer requests approval of the move again through the API',
  ],
  (c) => requestApproval(c, actors.tax),
);
add(
  'A caller requests approval through the API as a Supervising Principal with a different made-up name from the named demo Principal',
  (c) => requestApproval(c, { ...actors.principal, name: 'Fictional Reviewer' }),
);
add(
  "A caller requests approval through the API as Tax Operations using the approving Principal's name",
  (c) => requestApproval(c, { ...actors.tax, name: 'Priya Shah' }),
);
add(
  'A caller requests approval through the API as Tax Operations with a made-up name different from both named reviewers',
  (c) => requestApproval(c, { ...actors.tax, name: 'Fictional Reviewer' }),
);
add(
  [
    'The current mailing address and change history are shown',
    'The effective mailing address and change history are shown',
  ],
  snap,
);
add(
  [
    'The current mailing address and change history remain unchanged',
    'The effective mailing address and change history remain unchanged',
  ],
  unchanged,
);
add('The named demo Supervising Principal approves the move', (c) => clickApprove(c, 'principal'));
add(
  'The named demo Tax Operations reviewer opens the change and reviews the flagged state tax documents',
  async (c) => {
    await profile(c, 'tax');
    await docs(c);
  },
);
add('The Tax Operations reviewer approves the move', async (c) => {
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await card(c)
    .getByRole('button', { name: 'Approve address change', exact: true })
    .waitFor({ state: 'hidden' });
});
add(
  'The named demo Tax Operations reviewer reviews the flagged state tax documents and approves the move',
  async (c) => {
    await profile(c, 'tax');
    await docs(c);
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
    await card(c)
      .getByRole('button', { name: 'Approve address change', exact: true })
      .waitFor({ state: 'hidden' });
  },
);
add(
  [
    'The change is shown as waiting for Supervising Principal approval',
    'The move remains pending for Supervising Principal approval',
  ],
  (c) => changeStatus(c, /Awaiting Supervising Principal approval/i),
);
add(
  [
    'The move is shown as waiting for Tax Operations',
    'The move remains pending for Tax Operations',
  ],
  (c) => changeStatus(c, /Awaiting Tax Operations approval/i),
);
add(
  [
    'The current mailing address remains in effect',
    'The current mailing address remains unchanged',
    'The current mailing address is shown',
  ],
  async (c) => {
    await address(c).waitFor();
    c.assert(
      (await address(c).getByTestId('effective-address').innerText()) === c.old,
      'Current address incorrect',
    );
  },
);
add(
  [
    'The proposed mailing address is shown as effective',
    'The new mailing address is shown as effective immediately',
    'The new mailing address is shown',
  ],
  async (c) => {
    c.assert(
      (await address(c).getByTestId('effective-address').innerText()) === fmt(c.proposed),
      'New address not effective',
    );
  },
);
add(
  [
    'The change shows the previous and proposed addresses',
    'The change shows the previous and new addresses',
    'The change remains visible with its previous and new addresses',
  ],
  addresses,
);
add(
  [
    'The change shows the State tax residency certification and State withholding election form as flagged documents',
    'The flagged state tax documents are shown for review',
  ],
  docs,
);
add('The history shows the request but no address effective entry', async (c) => {
  const a = await historyActions(c).allTextContents();
  c.assert(
    a.includes('Address change requested') && !a.includes('Address effective'),
    'History incorrect',
  );
});
add('The history does not show that the address is effective', async (c) => {
  await history(c).waitFor();
  c.assert(
    !(await historyActions(c).allTextContents()).includes('Address effective'),
    'Effective entry present',
  );
});
add(
  "The history shows the Principal's approval with name, role and approval time after the request",
  async (c) => {
    await audit(c, ['principal']);
    const times = await history(c)
      .locator('time')
      .evaluateAll((es) => es.map((e) => e.getAttribute('datetime')));
    c.assert(times[times.length - 1] >= times[0], 'Approval precedes request');
  },
);
add(
  [
    "The history shows the Principal and Tax Operations approvals in that order, each with the reviewer's name, role and time",
    'The full history remains visible, including both approval entries in order',
  ],
  (c) => audit(c, ['principal', 'tax']),
);
add('The history shows when the change took effect and who made it effective', async (c) => {
  const e = history(c)
    .locator('li')
    .filter({ has: c.page.getByText('Address effective', { exact: true }) });
  await checkText(c, e, /Taylor Reed.*Tax Operations/s, 'Effective actor missing');
  c.assert(!!(await e.locator('time').getAttribute('datetime')), 'Effective time missing');
});
add('An Advisor opens the client profile', (c) => profile(c));
add('The named demo Supervising Principal opens the client profile', (c) =>
  profile(c, 'principal'),
);
add(
  [
    'A Tax Operations reviewer opens the client profile',
    'The named demo Tax Operations reviewer opens the client profile',
  ],
  (c) => profile(c, 'tax'),
);
add('The address change form is locked with an explanation', async (c) => {
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await checkText(c, f, /waiting.*approval/i, 'Lock explanation missing');
  c.assert(
    (await f.getByRole('button', { name: 'Submit address change', exact: true }).count()) === 0,
    'Form not locked',
  );
});
add('The change shows no flagged documents', async (c) => {
  await card(c).waitFor();
  c.assert((await card(c).locator('.doc-list li').count()) === 0, 'Flagged documents present');
});
add('The change has no approval steps', async (c) => {
  const labels = await card(c).locator('.steps .step-label').allTextContents();
  c.assert(!labels.some((x) => /approval/i.test(x)), 'Approval steps present');
});
add('The client is not shown as awaiting approval', async (c) => {
  await clients(c);
  await row(c).waitFor();
  c.assert((await row(c).locator('.badge').count()) === 0, 'Client awaiting approval');
});
add(
  'The change card shows Supervising Principal approval followed by Tax Operations approval before In effect',
  async (c) => {
    const a = await card(c).locator('.steps .step-label').allTextContents();
    c.assert(
      a.indexOf('Supervising Principal approval') >= 0 &&
        a.indexOf('Tax Operations approval') > a.indexOf('Supervising Principal approval') &&
        a.indexOf('In effect') > a.indexOf('Tax Operations approval'),
      'Progress order incorrect',
    );
  },
);
add('Supervising Principal approval is the current step', (c) =>
  checkText(
    c,
    card(c).locator('.steps [aria-current="step"] .step-label'),
    /Supervising Principal approval/i,
    'Wrong current step',
  ),
);
add('Tax Operations approval is the current step', (c) =>
  checkText(
    c,
    card(c).locator('.steps [aria-current="step"] .step-label'),
    /Tax Operations approval/i,
    'Wrong current step',
  ),
);
add(
  'The approval prompt names the Supervising Principal and offers an approval action',
  async (c) => {
    await checkText(
      c,
      card(c).locator('.approval-title'),
      /Supervising Principal/i,
      'Wrong approver',
    );
    c.assert(
      await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .isVisible(),
      'Approval action missing',
    );
  },
);
add('The approval prompt names Tax Operations and offers an approval action', async (c) => {
  await checkText(c, card(c).locator('.approval-title'), /Tax Operations/i, 'Wrong approver');
  c.assert(
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).isVisible(),
    'Approval action missing',
  );
});
add('The change card names the Supervising Principal as the role needed', (c) =>
  checkText(c, card(c).locator('.approval'), /Supervising Principal/i, 'Wrong role needed'),
);
add('The change card names Tax Operations as the role needed', (c) =>
  checkText(c, card(c).locator('.approval'), /Tax Operations/i, 'Wrong role needed'),
);
add('The card shows a locked note and no approval action', async (c) => {
  await checkText(c, card(c).locator('.approval'), /waiting|switch role/i, 'Lock note missing');
  c.assert(
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Approval action present',
  );
});
add('A caller requests the client list through the API', async (c) => {
  c.list = (await get(c, '/api/clients')).clients;
});
add('Both clients have a pending status in the response', async (c) =>
  c.assert(
    !!c.list.find((x) => x.id === c.id)?.pendingChangeStatus &&
      !!c.list.find((x) => x.id === c.other)?.pendingChangeStatus,
    'Pending statuses missing',
  ),
);
add(
  'Their pending statuses distinguish Supervising Principal approval from Tax Operations approval',
  async (c) =>
    c.assert(
      c.list.find((x) => x.id === c.id)?.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL' &&
        c.list.find((x) => x.id === c.other)?.pendingChangeStatus === 'PENDING_TAX_APPROVAL',
      'Statuses incorrect',
    ),
);
add("The client's entry has no pending status", async (c) =>
  c.assert(!c.list.find((x) => x.id === c.id)?.pendingChangeStatus, 'Pending status present'),
);
add(
  'The Clients summary shows the Address changes to approve and No open changes counts',
  async (c) => {
    await clients(c);
    c.beforePending = await count(c, 'Address changes to approve');
    c.beforeNone = await count(c, 'No open changes');
  },
);
add(
  'An Advisor submits a valid different address in another state and opens the Clients page',
  async (c) => {
    await formSubmit(c, out);
    await clients(c);
  },
);
add(
  'The named demo Supervising Principal approves the move and opens the Clients page',
  async (c) => {
    await clickApprove(c, 'principal');
    await clients(c);
  },
);
add(
  'The Tax Operations reviewer opens the Clients page and selects the To approve filter',
  async (c) => {
    await clients(c, 'tax');
    await filter(c).click();
  },
);
for (const [pattern, label, delta] of [
  ['The Address changes to approve count is higher by one', 'Address changes to approve', 1],
  ['The Address changes to approve count is lower by one', 'Address changes to approve', -1],
  ['The No open changes count is higher by one', 'No open changes', 1],
  ['The No open changes count is lower by one', 'No open changes', -1],
])
  add(pattern, async (c) =>
    c.assert(
      (await count(c, label)) ===
        (label === 'No open changes' ? c.beforeNone : c.beforePending) + delta,
      'Count incorrect',
    ),
  );
add('The Address changes to approve and No open changes counts are unchanged', async (c) =>
  c.assert(
    (await count(c, 'Address changes to approve')) === c.beforePending &&
      (await count(c, 'No open changes')) === c.beforeNone,
    'Counts changed',
  ),
);
add('The subtitle includes the move among the changes needing approval', async (c) => {
  const n = await count(c, 'Address changes to approve');
  await checkText(
    c,
    c.page.locator('.page-hd .subtitle'),
    new RegExp(`\\b${n}\\b.*approval`, 'i'),
    'Subtitle count incorrect',
  );
});
add('The To approve filter includes the client', async (c) => {
  await filter(c).click();
  c.assert((await row(c).count()) === 1, 'Client missing from filtered list');
});
add('The client is absent from the filtered list', async (c) => {
  await c.page.locator('.table-card').waitFor();
  c.assert((await row(c).count()) === 0, 'Client remains in filtered list');
});
add('The named demo Supervising Principal opens the Clients page', (c) => clients(c, 'principal'));
add('The named demo Tax Operations reviewer opens the Clients page', (c) => clients(c, 'tax'));
add('An Advisor opens the Clients page', (c) => clients(c, 'advisor'));
add("The client's row shows that the move is waiting for the Supervising Principal", (c) =>
  checkText(
    c,
    row(c).locator('.badge'),
    /Awaiting Supervising Principal approval/i,
    'Wrong row status',
  ),
);
add("The client's row shows that the move is waiting for Tax Operations", (c) =>
  checkText(c, row(c).locator('.badge'), /Awaiting Tax Operations approval/i, 'Wrong row status'),
);
add('The row makes clear that the move is waiting for the selected role', (c) =>
  checkText(
    c,
    row(c).locator('td').nth(4).locator('.cell-sub'),
    /waiting for you/i,
    'Row does not identify user',
  ),
);
add('The summary note indicates that the move is waiting for the user', (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.stat-note'),
    /waiting for you/i,
    'Summary does not identify user',
  ),
);
add('The summary note identifies Tax Operations as the role needed', (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.stat-note'),
    /Tax Operations/i,
    'Summary role incorrect',
  ),
);
add('The mailing address note names the Supervising Principal as the role needed', (c) =>
  checkText(
    c,
    address(c).locator('.pending-note'),
    /Supervising Principal/i,
    'Address note role incorrect',
  ),
);
add('The mailing address note names Tax Operations as the role needed', (c) =>
  checkText(
    c,
    address(c).locator('.pending-note'),
    /Tax Operations/i,
    'Address note role incorrect',
  ),
);
export default entries;
