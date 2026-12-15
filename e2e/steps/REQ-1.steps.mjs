/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Jordan Lee', role: 'TAX_OPERATIONS' };
const otherTax = { name: 'Taylor Reed', role: 'TAX_OPERATIONS' };
const address = { line1: '123 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '99 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const check = (c, v, m) => c.assert(!!v, m);
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = async (c, path, data) => {
  const r = await c.page.request.post(c.baseUrl + path, { data });
  return { status: r.status(), body: await r.json() };
};
const readClient = (c, id = c.id) => get(c, `/api/clients/${id}`);
async function setup(c, id = 'C-1001', stage = 'principal', proposed = address) {
  const before = await readClient(c, id);
  const r = await post(c, `/api/clients/${id}/address-changes`, {
    actor: advisor,
    proposedAddress: proposed,
  });
  if (r.status !== 201) throw new Error(`Could not create change: ${JSON.stringify(r)}`);
  let view = r.body,
    change = view.addressChanges[0];
  if (stage === 'tax' || stage === 'effective') {
    const p = await post(c, `/api/address-changes/${change.id}/approve`, { actor: principal });
    if (p.status !== 200)
      throw new Error(`Could not set up principal approval: ${JSON.stringify(p)}`);
    view = p.body;
    change = view.addressChanges[0];
  }
  if (stage === 'effective') {
    const t = await post(c, `/api/address-changes/${change.id}/approve`, { actor: otherTax });
    if (t.status !== 200) throw new Error(`Could not set up tax approval: ${JSON.stringify(t)}`);
    view = t.body;
    change = view.addressChanges[0];
  }
  Object.assign(c, {
    id,
    before: before.client.effectiveAddress,
    proposed,
    changeId: change.id,
    baseline: view,
  });
}
async function approve(c, actor) {
  return post(c, `/api/address-changes/${c.changeId}/approve`, { actor });
}
async function openClient(c, role = 'ADVISOR') {
  await c.page.goto(c.baseUrl + `/clients/${c.id}`);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  await c.page.getByRole('region', { name: 'Address changes', exact: true }).waitFor();
}
async function openList(c, role = 'ADVISOR') {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  await c.page.locator('.summary').waitFor();
}
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const summary = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const row = (c, name) =>
  c.page.getByRole('row').filter({ has: c.page.getByRole('link', { name, exact: true }) });
const status = async (c) => (await card(c).locator('.badge').innerText()).trim();
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const steps = (c) => card(c).getByRole('list', { name: 'Progress', exact: true });
const step = (c, label) =>
  steps(c)
    .locator('li')
    .filter({ has: c.page.locator('.step-label').getByText(label, { exact: true }) });
const docs = async (c) => {
  const items = await card(c).locator('.doc-list li').allTextContents();
  check(
    c,
    items.some((x) => x.includes('State tax residency certification')) &&
      items.some((x) => x.includes('State withholding election form')),
    'Both tax documents must be flagged',
  );
};
async function formSubmit(c, a) {
  await openClient(c);
  const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await form.getByLabel('Street address', { exact: true }).fill(a.line1);
  await form.getByLabel('City', { exact: true }).fill(a.city);
  await form.getByLabel('State', { exact: true }).selectOption(a.state);
  await form.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  const response = c.page.waitForResponse(
    (r) => r.url().endsWith(`/clients/${c.id}/address-changes`) && r.request().method() === 'POST',
  );
  await form.getByRole('button', { name: 'Submit address change', exact: true }).click();
  const r = await response;
  const body = await r.json();
  c.changeId = body.addressChanges[0].id;
  c.proposed = a;
}
async function uiApprove(c, role) {
  await openClient(c, role);
  const response = c.page.waitForResponse(
    (r) =>
      r.url().endsWith(`/address-changes/${c.changeId}/approve`) && r.request().method() === 'POST',
  );
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await response;
  await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
}
const entries = [];
const add = (pattern, run) => entries.push({ patterns: [pattern], run });
add('the application is open with synthetic client data', async (c) => {
  await openList(c);
});
add('the user opens the Acting as picker', async (c) => {
  await c.page.getByLabel('Acting as', { exact: true }).click();
});
add(
  'the picker offers Advisor, Supervising Principal, Operations and Tax Operations as separate choices',
  async (c) => {
    const o = await c.page
      .getByLabel('Acting as', { exact: true })
      .locator('option')
      .allTextContents();
    for (const x of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'])
      check(c, o.filter((v) => v.trim() === x).length === 1, `Missing separate ${x} choice`);
  },
);
add('the user selects each role in the Acting as picker', async (c) => {
  c.chips = {};
  for (const role of [
    'ADVISOR',
    'SUPERVISING_PRINCIPAL',
    'OPERATIONS',
    'TAX_OPERATIONS',
    'TAX_OPERATIONS',
  ]) {
    await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
    const chip = c.page.locator('.user-chip');
    const value = {
      name: await chip.locator('.user-name').innerText(),
      initials: await chip.locator('.avatar').innerText(),
    };
    if (role === 'TAX_OPERATIONS' && c.chips[role]) c.repeatChip = value;
    c.chips[role] = value;
  }
});
add(
  'the Tax Operations user chip shows a fixed name and initials different from those shown for Advisor, Supervising Principal and Operations',
  async (c) => {
    const t = c.chips.TAX_OPERATIONS;
    check(c, t.name && t.initials && equal(t, c.repeatChip), 'Tax user must be fixed');
    for (const role of ['ADVISOR', 'SUPERVISING_PRINCIPAL', 'OPERATIONS'])
      check(
        c,
        t.name !== c.chips[role].name && t.initials !== c.chips[role].initials,
        'Tax identity must be distinct',
      );
  },
);
add("a synthetic client's move is waiting for Tax Operations", (c) => setup(c, 'C-1001', 'tax'));
add(
  "a synthetic client's move is waiting for Tax Operations after approval by a named Supervising Principal",
  (c) => setup(c, 'C-1001', 'tax'),
);
add("a synthetic client's move is waiting for a Supervising Principal", (c) => setup(c));
add('a synthetic client has a current mailing address and no pending address change', async (c) => {
  c.id = 'C-1001';
  c.before = (await readClient(c)).client.effectiveAddress;
});
add('a synthetic client has an effective same-state address change', (c) =>
  setup(c, 'C-1001', 'principal', same),
);
add("a synthetic client's move is effective after both approvals", (c) =>
  setup(c, 'C-1001', 'effective'),
);
add(
  'a synthetic client has an already effective address change with a visible history and another move waiting for Tax Operations',
  async (c) => {
    await setup(c, 'C-1002', 'tax');
    c.oldChange = c.baseline.addressChanges.find((x) => x.id === 'AC-1');
  },
);
add(
  "one synthetic client's move is waiting for a Supervising Principal and another is waiting for Tax Operations",
  async (c) => {
    await setup(c);
    c.first = { id: c.id, changeId: c.changeId, before: c.before, baseline: c.baseline };
    await setup(c, 'C-1002', 'tax');
    c.second = { id: c.id, changeId: c.changeId, before: c.before, baseline: c.baseline };
  },
);
add('a third synthetic client has no pending address change', async (c) => {
  c.third = (await readClient(c, 'C-1003')).client;
});
add('a synthetic applicant has an application waiting for approval', async (c) => {
  c.appId = 'APP-1';
});
add('a different named Tax Operations reviewer approves the move through the API', async (c) => {
  c.response = await approve(c, otherTax);
});
add('a caller requests approval through the API with an unknown actor role', async (c) => {
  c.response = await approve(c, { name: 'Test', role: 'UNKNOWN' });
});
add(
  'a caller requests approval through the API with the Tax Operations role and an empty actor name',
  async (c) => {
    c.response = await approve(c, { name: '', role: 'TAX_OPERATIONS' });
  },
);
add('the response shows that the change is effective', async (c) => {
  check(
    c,
    c.response.status === 200 &&
      c.response.body.addressChanges[0].status === 'EFFECTIVE' &&
      equal(c.response.body.client.effectiveAddress, c.proposed),
    'Approval must make the address effective',
  );
});
for (const s of [
  'the API rejects the request',
  'the API refuses the approval',
  'the API refuses the second change',
])
  add(s, async (c) =>
    check(c, c.response.status >= 400 && c.response.status < 500, 'Request must be refused'),
  );
add('an Operations user approves the application through the API', async (c) => {
  c.response = await post(c, `/api/applications/${c.appId}/approve`, {
    actor: { name: 'Sam Rivera', role: 'OPERATIONS' },
  });
});
add('a Tax Operations user requests application approval through the API', async (c) => {
  c.response = await post(c, `/api/applications/${c.appId}/approve`, { actor: tax });
});
add(
  'an Advisor and a Supervising Principal each request application approval through the API',
  async (c) => {
    c.responses = [];
    for (const actor of [advisor, principal])
      c.responses.push(await post(c, `/api/applications/${c.appId}/approve`, { actor }));
  },
);
add('both requests are refused', async (c) => {
  for (const r of c.responses)
    check(c, r.status >= 400 && r.status < 500, 'Application approval must be refused');
});
add('the response shows that the application is approved and the account is open', async (c) => {
  check(
    c,
    c.response.status === 200 &&
      c.response.body.application?.status === 'APPROVED' &&
      !!c.response.body.client?.accountNumber,
    'Application must be approved and account opened',
  );
});
add('an Advisor submits a valid address in another state', (c) => formSubmit(c, address));
add('an Advisor submits a different valid address in the same state', (c) => formSubmit(c, same));
add(
  'the confirmation says that a Supervising Principal and then Tax Operations must approve',
  async (c) => {
    const text = await c.page.locator('.notice').first().innerText();
    check(
      c,
      /Supervising Principal/i.test(text) &&
        /Tax Operations/i.test(text) &&
        text.indexOf('Supervising Principal') < text.indexOf('Tax Operations'),
      'Confirmation must name both approvers in order',
    );
  },
);
add('the change is waiting for the Supervising Principal', async (c) =>
  check(c, /waiting for supervising principal/i.test(await status(c)), 'Must wait for Principal'),
);
add('the change is waiting for Tax Operations', async (c) =>
  check(c, /waiting for tax operations/i.test(await status(c)), 'Must wait for Tax Operations'),
);
add('the current mailing address remains in effect', async (c) => {
  const t = await c.page
    .getByRole('region', { name: 'Mailing address', exact: true })
    .getByTestId('effective-address')
    .innerText();
  check(c, t === fmt(c.before), 'Current address must remain effective');
});
add(
  'the change shows the State tax residency certification and State withholding election form as flagged',
  docs,
);
add('a named Supervising Principal approves the move', (c) =>
  uiApprove(c, 'SUPERVISING_PRINCIPAL'),
);
add('a different named Tax Operations reviewer approves the move', (c) =>
  uiApprove(c, 'TAX_OPERATIONS'),
);
add('a different named Tax Operations reviewer approves the pending move', async (c) => {
  c.response = await approve(c, otherTax);
});
add('the already effective change and its history are unchanged', async (c) => {
  const v = await readClient(c);
  check(
    c,
    equal(
      v.addressChanges.find((x) => x.id === c.oldChange.id),
      c.oldChange,
    ),
    'Existing change must remain unchanged',
  );
});
add(
  "the change history shows the Supervising Principal's approval with the reviewer's name, role and time",
  async (c) => {
    const events = history(c)
      .locator('li')
      .filter({ has: c.page.getByText('Approved', { exact: true }) });
    const texts = await events.allTextContents();
    const times = await events.locator('time[datetime]').count();
    check(
      c,
      texts.some((t) => t.includes('Priya Shah') && t.includes('Supervising Principal')) &&
        times > 0,
      'Principal approval must include reviewer, role and time',
    );
  },
);
add('the page notes that the change is waiting for approval', async (c) => {
  const t = await c.page
    .getByRole('region', { name: 'Mailing address', exact: true })
    .locator('.pending-note')
    .innerText();
  check(c, /waiting for approval/i.test(t), 'Address note must show pending approval');
});
add('the page shows the new mailing address as effective', async (c) => {
  const t = await c.page
    .getByRole('region', { name: 'Mailing address', exact: true })
    .getByTestId('effective-address')
    .innerText();
  check(c, t === fmt(c.proposed), 'New mailing address must be effective');
});
add('the change shows the previous and new addresses', async (c) => {
  check(
    c,
    (await card(c).locator('.diff-was dd').innerText()) === fmt(c.before) &&
      (await card(c).locator('.diff-new dd').innerText()) === fmt(c.proposed),
    'Change must show both addresses',
  );
});
add('the change shows when the new address took effect and who made it effective', async (c) => {
  const e = history(c)
    .locator('li')
    .filter({ has: c.page.getByText('Address effective', { exact: true }) });
  const t = await e.innerText();
  check(
    c,
    /Jordan Lee|Taylor Reed/.test(t) && (await e.locator('time[datetime]').count()) === 1,
    'Effective event must show actor and time',
  );
});
add(
  "the change history shows separate Principal and Tax Operations approvals in that order, each with the reviewer's name, role and time",
  async (c) => {
    const es = history(c)
      .locator('li')
      .filter({ has: c.page.getByText('Approved', { exact: true }) });
    const texts = await es.allTextContents();
    const times = await es.locator('time[datetime]').count();
    check(
      c,
      texts.length === 2 &&
        /Priya Shah/.test(texts[0]) &&
        /Supervising Principal/.test(texts[0]) &&
        /Jordan Lee/.test(texts[1]) &&
        /Tax Operations/.test(texts[1]) &&
        times === 2,
      'Two ordered approvals must identify reviewers, roles and times',
    );
  },
);
async function refusedRead(c, actor) {
  c.response = await approve(c, actor);
  c.after = await readClient(c);
}
add(
  'a Tax Operations reviewer requests approval through the API and then reads the client through the API',
  (c) => refusedRead(c, otherTax),
);
add(
  'a Supervising Principal requests approval through the API and then reads the client through the API',
  (c) => refusedRead(c, principal),
);
add(
  "a caller requests approval through the API with the Tax Operations role and the first reviewer's name, then reads the client through the API",
  (c) => refusedRead(c, { name: principal.name, role: 'TAX_OPERATIONS' }),
);
add(
  'a Tax Operations reviewer requests approval again through the API and then reads the client through the API',
  (c) => refusedRead(c, otherTax),
);
const explain = (c, r) =>
  check(
    c,
    r.status >= 400 &&
      r.status < 500 &&
      typeof r.body.error?.message === 'string' &&
      r.body.error.message.trim().length > 0,
    'Refusal must explain why',
  );
add('the approval response explains why approval was refused', async (c) => explain(c, c.response));
add(
  'the client response shows the move still waiting for the Supervising Principal and the current address unchanged',
  async (c) =>
    check(
      c,
      c.after.addressChanges[0].status === 'PENDING_PRINCIPAL_APPROVAL' &&
        equal(c.after.client.effectiveAddress, c.before),
      'Principal review and current address must remain',
    ),
);
add(
  'the client response shows the move still waiting for Tax Operations and the current address unchanged',
  async (c) =>
    check(
      c,
      c.after.addressChanges[0].status === 'PENDING_TAX_OPERATIONS_APPROVAL' &&
        equal(c.after.client.effectiveAddress, c.before),
      'Tax review and current address must remain',
    ),
);
add('the change history shows no new approval', async (c) =>
  check(
    c,
    equal(c.after.addressChanges[0].history, c.baseline.addressChanges[0].history),
    'History must not change',
  ),
);
add('the client response shows the effective address and change history unchanged', async (c) =>
  check(
    c,
    equal(c.after.client.effectiveAddress, c.baseline.client.effectiveAddress) &&
      equal(c.after.addressChanges[0].history, c.baseline.addressChanges[0].history),
    'Effective address and history must not change',
  ),
);
add(
  'an Advisor and an Operations user each request approval of both moves through the API and then read both clients through the API',
  async (c) => {
    c.responses = [];
    for (const x of [c.first, c.second])
      for (const actor of [advisor, { name: 'Sam Rivera', role: 'OPERATIONS' }])
        c.responses.push(await post(c, `/api/address-changes/${x.changeId}/approve`, { actor }));
    c.afters = await Promise.all([readClient(c, c.first.id), readClient(c, c.second.id)]);
  },
);
add('each approval response explains why approval was refused', async (c) => {
  for (const r of c.responses) explain(c, r);
});
add(
  'the client responses show both moves still waiting for their respective reviewers and both current addresses unchanged',
  async (c) => {
    for (const [i, x] of [c.first, c.second].entries())
      check(
        c,
        c.afters[i].addressChanges[0].status ===
          ['PENDING_PRINCIPAL_APPROVAL', 'PENDING_TAX_OPERATIONS_APPROVAL'][i] &&
          equal(c.afters[i].client.effectiveAddress, x.before),
        'Both moves must remain pending with current addresses',
      );
  },
);
add('neither change history shows a new approval', async (c) => {
  for (const [i, x] of [c.first, c.second].entries())
    check(
      c,
      equal(c.afters[i].addressChanges[0].history, x.baseline.addressChanges[0].history),
      'Neither history may change',
    );
});
add('an Advisor proposes another valid address change through the API', async (c) => {
  c.response = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: advisor,
    proposedAddress: {
      line1: '8 Market Street',
      city: 'Philadelphia',
      state: 'PA',
      postalCode: '19103',
    },
  });
});
add('a Supervising Principal opens the client page', (c) => openClient(c, 'SUPERVISING_PRINCIPAL'));
add('a Tax Operations user opens the client page', (c) => openClient(c, 'TAX_OPERATIONS'));
add('the change card shows the proposed address and both flagged tax documents', async (c) => {
  check(
    c,
    (await card(c).locator('.diff-new dd').innerText()) === fmt(c.proposed),
    'Proposed address must be shown',
  );
  await docs(c);
});
add('the card names the Supervising Principal as the next reviewer', async (c) =>
  check(c, /waiting for supervising principal/i.test(await status(c)), 'Principal must be next'),
);
add('the card names Tax Operations as the next reviewer', async (c) =>
  check(c, /waiting for tax operations/i.test(await status(c)), 'Tax Operations must be next'),
);
add('the steps show Supervising Principal approval before Tax Operations approval', async (c) => {
  const labels = await steps(c).locator('.step-label').allTextContents();
  check(
    c,
    labels.indexOf('Supervising Principal approval') >= 0 &&
      labels.indexOf('Tax Operations approval') > labels.indexOf('Supervising Principal approval'),
    'Approval steps must be ordered',
  );
});
add('the Supervising Principal step is marked as needing the viewer', async (c) =>
  check(
    c,
    /needs you/i.test(
      await step(c, 'Supervising Principal approval').locator('.step-caption').innerText(),
    ),
    'Principal step must need viewer',
  ),
);
add('the Tax Operations step is marked as needing the viewer', async (c) =>
  check(
    c,
    /needs you/i.test(
      await step(c, 'Tax Operations approval').locator('.step-caption').innerText(),
    ),
    'Tax step must need viewer',
  ),
);
async function visitRoles(c, roles) {
  c.roleViews = [];
  for (const role of roles) {
    await openClient(c, role);
    c.roleViews.push({
      note: await card(c).locator('.approval').innerText(),
      captions: await steps(c).locator('.step-caption').allTextContents(),
    });
  }
}
add('an Advisor, an Operations user and a Tax Operations user each open the client page', (c) =>
  visitRoles(c, ['ADVISOR', 'OPERATIONS', 'TAX_OPERATIONS']),
);
add('an Advisor, an Operations user and a Supervising Principal each open the client page', (c) =>
  visitRoles(c, ['ADVISOR', 'OPERATIONS', 'SUPERVISING_PRINCIPAL']),
);
add('each sees a locked note naming the Supervising Principal as the next reviewer', async (c) => {
  for (const v of c.roleViews)
    check(c, /waiting for.*supervising principal/i.test(v.note), 'Locked note must name Principal');
});
add('each sees a locked note naming Tax Operations as the next reviewer', async (c) => {
  for (const v of c.roleViews)
    check(c, /waiting for.*tax operations/i.test(v.note), 'Locked note must name Tax Operations');
});
add('the approval step is not marked as needing any of those viewers', async (c) => {
  for (const v of c.roleViews)
    check(c, !v.captions.some((t) => /needs you/i.test(t)), 'Other roles must not see Needs you');
});
add('the change has no approval steps', async (c) => {
  const labels = await steps(c).locator('.step-label').allTextContents();
  check(
    c,
    equal(labels, ['Requested', 'In effect']),
    'Same-state change must have no approval steps',
  );
});
add('the change history shows the request and the address becoming effective', async (c) => {
  const labels = await history(c).locator('.timeline-hd b').allTextContents();
  check(
    c,
    labels.includes('Address change requested') &&
      labels.includes('Address effective') &&
      labels.indexOf('Address change requested') < labels.indexOf('Address effective'),
    'History must show request then effective',
  );
});
add('an Advisor opens the client list', (c) => openList(c));
add('a Supervising Principal opens the client list', (c) => openList(c, 'SUPERVISING_PRINCIPAL'));
add('a Tax Operations user opens the client list', (c) => openList(c, 'TAX_OPERATIONS'));
add('an Advisor opens the client list and selects To approve', async (c) => {
  await openList(c);
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .click();
});
add(
  'a different named Tax Operations reviewer approves the move and opens the client list',
  async (c) => {
    c.response = await approve(c, otherTax);
    await openList(c, 'TAX_OPERATIONS');
  },
);
add('the Tax Operations user selects To approve', async (c) => {
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .click();
});
add("each client's row names the reviewer their move is waiting for", async (c) => {
  check(
    c,
    /supervising principal/i.test(await row(c, 'Jordan Lee').locator('.badge').innerText()) &&
      /tax operations/i.test(await row(c, 'Maria Gonzalez').locator('.badge').innerText()),
    'Rows must identify their reviewers',
  );
});
add("each row shows the client's current mailing address", async (c) => {
  for (const [name, x] of [
    ['Jordan Lee', c.first],
    ['Maria Gonzalez', c.second],
  ]) {
    const text = await row(c, name).locator('td').nth(3).innerText();
    check(
      c,
      text.includes(x.before.line1) &&
        text.includes(x.before.city) &&
        text.includes(x.before.state) &&
        text.includes(x.before.postalCode),
      'Row must show current address',
    );
  }
});
add('the address changes to approve count includes both moves', async (c) =>
  check(
    c,
    Number(await summary(c).locator('.figure').innerText()) >= 2,
    'Both pending moves must be counted',
  ),
);
add('both clients with pending moves appear', async (c) => {
  for (const name of ['Jordan Lee', 'Maria Gonzalez'])
    check(c, (await row(c, name).count()) === 1, 'Pending client must appear');
});
add('the client with no pending change does not appear', async (c) => {
  await c.page.locator('.table-card').waitFor();
  check(c, (await row(c, c.third.name).count()) === 0, 'Nonpending client must not appear');
});
add('the summary note says the move is waiting for the viewer', async (c) =>
  check(
    c,
    /waiting for you/i.test(await summary(c).locator('.stat-note').innerText()),
    'Summary must indicate viewer can act',
  ),
);
for (const s of [
  'the completed move is not included in the address changes to approve count',
  'the same-state change is not included in the address changes to approve count',
])
  add(s, async (c) =>
    check(
      c,
      Number(await summary(c).locator('.figure').innerText()) === 0,
      'Completed change must not count as pending',
    ),
  );
add('the client does not appear in the filtered list', async (c) => {
  await c.page.locator('.table-card').waitFor();
  check(c, (await row(c, 'Jordan Lee').count()) === 0, 'Completed client must not appear');
});
export default entries;
