/* eslint-disable -- generated code */
const actors = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  principal: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  tax: { name: 'Taylor Chen', role: 'TAX_OPERATIONS' },
  operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
};
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const api = (c, path) => c.baseUrl + '/api' + path;
const get = async (c, path) => (await c.page.request.get(api(c, path))).json();
const post = async (c, path, data) => c.page.request.post(api(c, path), { data });
const role = async (c, r) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption(actors[r].role);
const open = async (c) => {
  await c.page.goto(c.baseUrl + '/clients/' + c.client.id);
  await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
};
const card = (c) =>
  c.page.getByRole('article', { name: 'Address change ' + c.change.id, exact: true });
const mail = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const checkText = async (c, loc, re, msg) => c.assert(re.test(await loc.innerText()), msg);
const addressCheck = async (c, a) =>
  checkText(
    c,
    mail(c).getByTestId('effective-address'),
    new RegExp(fmt(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    'Wrong effective address',
  );
async function init(c, index = 0) {
  const list = await get(c, '/clients');
  c.client = list.clients[index];
  c.original = c.client.effectiveAddress;
  c.proposed = {
    line1: '99 Test Avenue',
    city: 'Albany',
    state: c.original.state === 'NY' ? 'CA' : 'NY',
    postalCode: '10001',
  };
}
async function propose(c, email = false, same = false) {
  if (same) c.proposed.state = c.original.state;
  const r = await post(c, `/clients/${c.client.id}/address-changes`, {
    actor: actors.advisor,
    proposedAddress: c.proposed,
    request: {
      requestedBy: 'Client',
      receivedVia: email ? 'EMAIL' : 'PHONE',
      phoneVerified: !email,
    },
  });
  if (!r.ok()) throw Error('Setup proposal failed: ' + (await r.text()));
  const v = await r.json();
  c.change = v.addressChanges[0];
}
async function approve(c, who) {
  const r = await post(c, `/address-changes/${c.change.id}/approve`, { actor: actors[who] });
  if (!r.ok()) throw Error('Setup approval failed: ' + (await r.text()));
  c.change = (await r.json()).addressChanges[0];
}
async function setup(c, stage = 'principal', index = 0, email = false) {
  await init(c, index);
  await propose(c, email);
  if (stage === 'tax' || stage === 'effective') await approve(c, 'principal');
  if (stage === 'effective') await approve(c, 'tax');
  c.before = await get(c, `/clients/${c.client.id}`);
}
async function attempt(c, actor, id = c.change?.id) {
  c.response = await post(c, `/address-changes/${id}/approve`, { actor });
  c.body = await c.response.json();
}
async function list(c) {
  c.list = await get(c, '/clients');
}
async function switchOpen(c, r) {
  await open(c);
  await role(c, r);
}
async function uiApprove(c, r) {
  await switchOpen(c, r);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page.waitForTimeout(200);
}
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const out = [];
const add = (p, f) => out.push(entry(p, f));
add('The application is open', async (c) => c.page.goto(c.baseUrl));
add('A user opens the Acting as picker', async (c) =>
  c.page.getByLabel('Acting as', { exact: true }).click(),
);
add(
  'The picker offers Advisor, Supervising Principal, Operations and Tax Operations',
  async (c) => {
    const opts = await c.page
      .getByLabel('Acting as', { exact: true })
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
add('The user selects Supervising Principal and then Tax Operations', async (c) => {
  await role(c, 'principal');
  c.principalName = await c.page.locator('.topbar .user-name').innerText();
  await role(c, 'tax');
  c.taxName = await c.page.locator('.topbar .user-name').innerText();
});
add('The top bar shows a fixed demo reviewer name for each role', async (c) =>
  c.assert(c.principalName === 'Priya Shah' && c.taxName === 'Taylor Chen', 'Wrong reviewer names'),
);
add(
  'The Tax Operations reviewer name differs from the Supervising Principal reviewer name',
  async (c) => c.assert(c.taxName !== c.principalName, 'Names are identical'),
);
add('A client has a current mailing address and no open address change', async (c) => init(c));
add(
  'A client has a phone-requested interstate address change waiting for the Supervising Principal',
  async (c) => setup(c),
);
add(
  'A client has a phone-requested interstate address change waiting for Tax Operations',
  async (c) => setup(c, 'tax'),
);
add(
  'A phone-requested interstate address change has become effective after both approvals',
  async (c) => setup(c, 'effective'),
);
add(
  'A client has an interstate address change requested only by email and waiting for Tax Operations',
  async (c) => setup(c, 'tax', 0, true),
);
add('Phone verification with the client has not been recorded', async (c) => {
  c.assert(c.change.request.phoneVerified === false, 'Phone verification was recorded');
});
add('An Advisor submits a valid phone-requested address change to another state', async (c) => {
  await propose(c);
  await open(c);
});
add('An Advisor submits a different valid address in the same state', async (c) => {
  await propose(c, false, true);
  await open(c);
});
add('The Supervising Principal opens the client page', async (c) => switchOpen(c, 'principal'));
add('The Tax Operations reviewer opens the client page', async (c) => switchOpen(c, 'tax'));
add('The Advisor opens the client page', async (c) => switchOpen(c, 'advisor'));
add('An Advisor opens the client page', async (c) => switchOpen(c, 'advisor'));
add('The Supervising Principal approves the change', async (c) => uiApprove(c, 'principal'));
add('The named Tax Operations reviewer approves the change', async (c) => uiApprove(c, 'tax'));
add(
  'The Supervising Principal approves the change and the Tax Operations reviewer opens the client page',
  async (c) => {
    await uiApprove(c, 'principal');
    await role(c, 'tax');
  },
);
add(
  'The Supervising Principal approves the change and the named Tax Operations reviewer then approves it',
  async (c) => {
    await uiApprove(c, 'principal');
    await uiApprove(c, 'tax');
  },
);
add('The named Tax Operations reviewer approves the change through the API', async (c) =>
  attempt(c, actors.tax),
);
add('The API accepts the approval', async (c) => c.assert(c.response.ok(), 'Approval refused'));
add('The response shows the proposed address as effective', async (c) =>
  c.assert(eq(c.body.client?.effectiveAddress, c.proposed), 'Proposed address not effective'),
);
add(
  [
    'The client page shows the current mailing address still in effect',
    'The client page shows the original mailing address still in effect',
    'The client page still shows the original mailing address as effective',
  ],
  async (c) => addressCheck(c, c.original),
);
add(
  [
    'The client page shows the proposed mailing address as effective',
    'The client page shows the new address as effective',
  ],
  async (c) => addressCheck(c, c.proposed),
);
add('The change is shown as waiting for the Supervising Principal', async (c) =>
  checkText(c, card(c).locator('.badge'), /waiting for supervising principal/i, 'Wrong stage'),
);
add('The change is shown as waiting for Tax Operations', async (c) =>
  checkText(c, card(c).locator('.badge'), /waiting for tax operations/i, 'Wrong stage'),
);
add(
  [
    'The change lists the State tax residency certification and State withholding election form',
    'The change shows the State tax residency certification and State withholding election form',
  ],
  async (c) => {
    const items = await card(c).locator('.doc-list li').allTextContents();
    c.assert(
      items.includes('State tax residency certification') &&
        items.includes('State withholding election form'),
      'Missing tax documents',
    );
  },
);
add('The change history shows the Supervising Principal approval', async (c) =>
  checkText(
    c,
    history(c),
    /Approved[\s\S]*Priya Shah[\s\S]*Supervising Principal/i,
    'Missing principal approval',
  ),
);
add('The mailing address card has no pending note', async (c) => {
  await mail(c).waitFor();
  c.assert((await mail(c).locator('.pending-note').count()) === 0, 'Pending note remains');
});
add('The change is no longer shown as pending', async (c) =>
  checkText(c, card(c).locator('.badge'), /^Effective$/i, 'Change not effective'),
);
add(
  "The change history shows both approvals in order with each reviewer's fixed demo name, role and time",
  async (c) => {
    const items = history(c).locator('li');
    const n = await items.count();
    const approvals = [];
    for (let i = 0; i < n; i++) {
      const x = items.nth(i);
      if ((await x.locator('b').innerText()) === 'Approved')
        approvals.push({
          text: await x.innerText(),
          time: await x.locator('time').getAttribute('datetime'),
        });
    }
    c.assert(
      approvals.length === 2 &&
        /Priya Shah.*Supervising Principal/s.test(approvals[0].text) &&
        /Taylor Chen.*Tax Operations/s.test(approvals[1].text) &&
        approvals.every((x) => x.time && !isNaN(Date.parse(x.time))),
      'Approval history incorrect',
    );
  },
);
add('The earlier request history remains visible', async (c) =>
  checkText(c, history(c), /Address change requested/i, 'Request missing'),
);
add('The change card shows the previous and new addresses', async (c) => {
  await checkText(
    c,
    card(c).locator('.diff-was dd'),
    new RegExp(c.original.line1),
    'Previous address missing',
  );
  await checkText(
    c,
    card(c).locator('.diff-new dd'),
    new RegExp(c.proposed.line1),
    'New address missing',
  );
});
add('The history shows when the new address took effect and who made the change', async (c) => {
  const h = history(c);
  const lines = h.locator('li');
  let found = false;
  for (let i = 0; i < (await lines.count()); i++) {
    const x = lines.nth(i);
    if ((await x.locator('b').innerText()) === 'Address effective')
      found =
        !!(await x.locator('time').getAttribute('datetime')) &&
        /System|Taylor Chen/.test(await x.innerText());
  }
  c.assert(found, 'Effective event missing time or actor');
});
add('The named Tax Operations reviewer attempts to approve the change through the API', async (c) =>
  attempt(c, actors.tax),
);
add('An Advisor attempts to approve the change through the API', async (c) =>
  attempt(c, actors.advisor),
);
add('An Operations user attempts to approve the change through the API', async (c) =>
  attempt(c, actors.operations),
);
add(
  'A caller attempts approval through the API using the Tax Operations role with a name other than its fixed demo reviewer name',
  async (c) => attempt(c, { ...actors.tax, name: 'Wrong Reviewer' }),
);
add('The Supervising Principal attempts to approve the change again through the API', async (c) =>
  attempt(c, actors.principal),
);
add(
  'The named Tax Operations reviewer attempts to approve the change again through the API',
  async (c) => attempt(c, actors.tax),
);
add('The client is requested through the API', async (c) => {
  c.after = await get(c, `/clients/${c.client.id}`);
});
add('The approval response refuses the attempt and explains the reason', async (c) =>
  c.assert(!c.response.ok() && !!c.body.error?.message, 'Approval not refused with reason'),
);
add(
  'The client response shows the original address, the same approval stage and unchanged history',
  async (c) =>
    c.assert(
      eq(c.after.client.effectiveAddress, c.original) &&
        c.after.addressChanges[0].status === c.before.addressChanges[0].status &&
        eq(c.after.addressChanges[0].history, c.before.addressChanges[0].history),
      'Client changed after refusal',
    ),
);
add('The client response shows the effective address and unchanged change history', async (c) =>
  c.assert(
    eq(c.after.client.effectiveAddress, c.proposed) &&
      eq(c.after.addressChanges[0].history, c.before.addressChanges[0].history),
    'Client changed after refusal',
  ),
);
add('The refusal message contains no client personal data', async (c) => {
  const s = JSON.stringify(c.body);
  c.assert(
    ![c.client.name, c.client.email, c.client.accountNumber, ...Object.values(c.original)].some(
      (x) => s.includes(x),
    ),
    'Personal data in refusal',
  );
});
add('A change ID does not identify an existing address change', async (c) => {
  c.unknown = 'AC-999999';
});
add('The Supervising Principal attempts to approve that change through the API', async (c) =>
  attempt(c, actors.principal, c.unknown),
);
add('The API refuses the approval and explains that the change was not found', async (c) =>
  c.assert(
    !c.response.ok() && /not found/i.test(c.body.error?.message || ''),
    'Missing not found refusal',
  ),
);
add('The change card offers the approval action', async (c) => {
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).waitFor();
});
add('The change card does not offer the approval action', async (c) => {
  await card(c).waitFor();
  c.assert(
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Approval action visible',
  );
});
add('A user switches to Tax Operations', async (c) => role(c, 'tax'));
add('A user switches to Supervising Principal', async (c) => role(c, 'principal'));
add('The card says the change is waiting for the Supervising Principal', async (c) =>
  checkText(c, card(c).locator('.badge'), /waiting for supervising principal/i, 'Wrong stage'),
);
add('The card says the change is waiting for Tax Operations', async (c) =>
  checkText(c, card(c).locator('.badge'), /waiting for tax operations/i, 'Wrong stage'),
);
add('An Advisor submits another valid address change through the API', async (c) => {
  c.response = await post(c, `/clients/${c.client.id}/address-changes`, {
    actor: actors.advisor,
    proposedAddress: { ...c.proposed, line1: '101 Other Street' },
    request: { requestedBy: 'Client', receivedVia: 'PHONE', phoneVerified: true },
  });
});
add('The API refuses the new proposal', async (c) =>
  c.assert(!c.response.ok(), 'Second proposal accepted'),
);
add('The address change form is locked', async (c) => {
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.waitFor();
  c.assert(
    (await f.locator('form').count()) === 0 && /waiting/i.test(await f.innerText()),
    'Form not locked',
  );
});
add(
  'The mailing address card shows the original address and says it stays in effect until both approvals are recorded',
  async (c) => {
    await addressCheck(c, c.original);
    await checkText(
      c,
      mail(c).locator('.pending-note'),
      /stays in effect until both approvals/i,
      'Missing pending note',
    );
  },
);
add(
  'The change card shows Supervising Principal approval, Tax Operations approval and in effect in that order',
  async (c) => {
    const labels = await card(c).locator('.steps .step-label').allTextContents();
    c.assert(
      labels.indexOf('Supervising Principal approval') >= 0 &&
        labels.indexOf('Supervising Principal approval') <
          labels.indexOf('Tax Operations approval') &&
        labels.indexOf('Tax Operations approval') < labels.indexOf('In effect'),
      'Wrong steps',
    );
  },
);
const current = async (c, label) =>
  checkText(
    c,
    card(c).locator('.steps [aria-current="step"] .step-label'),
    new RegExp(label, 'i'),
    'Wrong current step',
  );
add(
  [
    'The Supervising Principal approval is the current step',
    'The change card shows the Supervising Principal approval as the current step',
  ],
  async (c) => current(c, 'Supervising Principal approval'),
);
add(
  [
    'The Tax Operations approval is the current step',
    'The change card shows Tax Operations approval as the current step',
  ],
  async (c) => current(c, 'Tax Operations approval'),
);
add('An Advisor has opened the address change form for a client with no open change', async (c) => {
  await init(c);
  await switchOpen(c, 'advisor');
});
add("The Advisor selects a state different from the client's current state", async (c) =>
  c.page
    .getByRole('region', { name: 'Change mailing address', exact: true })
    .getByLabel('State', { exact: true })
    .selectOption(c.proposed.state),
);
add(
  'The form indicates that Supervising Principal and Tax Operations approval are needed',
  async (c) =>
    checkText(
      c,
      c.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .locator('.route-hint'),
      /Supervising Principal.*Tax Operations.*approval/i,
      'Hint missing approvals',
    ),
);
add('The change card has no approval step', async (c) => {
  await card(c).waitFor();
  const labels = await card(c).locator('.steps .step-label').allTextContents();
  c.assert(!labels.some((x) => /approval/i.test(x)), 'Approval step present');
});
add('The client list API does not mark the client as pending', async (c) => {
  await list(c);
  c.assert(
    !c.list.clients.find((x) => x.id === c.client.id)?.pendingChangeStatus,
    'Client marked pending',
  );
});
add('The change history shows both approvals', async (c) => {
  const lines = history(c).locator('li');
  const texts = await lines.allTextContents();
  c.assert(
    texts.some((x) => /Approved.*Supervising Principal/s.test(x)) &&
      texts.some((x) => /Approved.*Tax Operations/s.test(x)),
    'Approvals missing',
  );
});
add('A caller requests the client list through the API', list);
add("The client's entry is marked pending at the Supervising Principal stage", async (c) =>
  c.assert(
    c.list.clients.find((x) => x.id === c.client.id)?.pendingChangeStatus ===
      'PENDING_PRINCIPAL_APPROVAL',
    'Wrong list stage',
  ),
);
add("The client's entry is marked pending at the Tax Operations stage", async (c) =>
  c.assert(
    c.list.clients.find((x) => x.id === c.client.id)?.pendingChangeStatus ===
      'PENDING_TAX_APPROVAL',
    'Wrong list stage',
  ),
);
add(
  'The named Tax Operations reviewer approves the change and a caller requests the client list through the API',
  async (c) => {
    await approve(c, 'tax');
    await list(c);
  },
);
add("The client's entry shows the new effective address and no pending mark", async (c) => {
  const x = c.list.clients.find((x) => x.id === c.client.id);
  c.assert(eq(x?.effectiveAddress, c.proposed) && !x?.pendingChangeStatus, 'List entry wrong');
});
add(
  'One client has a phone-requested interstate change waiting for the Supervising Principal',
  async (c) => {
    await setup(c);
    c.first = { client: c.client, change: c.change, original: c.original };
  },
);
add(
  'A second client has a phone-requested interstate change waiting for Tax Operations',
  async (c) => {
    await setup(c, 'tax', 1);
    c.second = { client: c.client, change: c.change, original: c.original };
  },
);
add('One client has a phone-requested interstate change waiting for Tax Operations', async (c) => {
  await setup(c, 'tax');
  c.first = { client: c.client, change: c.change, original: c.original };
});
add('A third client has no open change', async (c) => {
  const l = await get(c, '/clients');
  c.third = l.clients[2];
  c.noOpenCount = l.clients.filter((x) => !x.pendingChangeStatus).length;
});
add('No other client has an open address change', async (c) => {
  const l = await get(c, '/clients');
  c.assert(
    l.clients.filter((x) => x.pendingChangeStatus).length === 1,
    'Other clients have open changes',
  );
});
const clients = async (c, r) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  await role(c, r);
  await c.page.locator('.summary').waitFor();
};
add('An Advisor opens the Clients page', async (c) => clients(c, 'advisor'));
add('The Supervising Principal opens the Clients page', async (c) => clients(c, 'principal'));
add('The Tax Operations reviewer opens the Clients page', async (c) => clients(c, 'tax'));
const stat = (c, label) =>
  c.page.locator('.summary .stat').filter({ has: c.page.getByText(label, { exact: true }) });
add('Address changes to approve counts both pending changes', async (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.figure'),
    /^2$/,
    'Wrong pending count',
  ),
);
add('The subtitle counts both pending changes', async (c) =>
  checkText(c, c.page.locator('.page-hd .subtitle'), /\b2\b/, 'Wrong subtitle count'),
);
add('No open changes counts only the client without an open change', async (c) =>
  checkText(
    c,
    stat(c, 'No open changes').locator('.figure'),
    new RegExp(`^${c.noOpenCount}$`),
    'Wrong no-open count',
  ),
);
add('The approval summary says the change is waiting for the selected reviewer', async (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.stat-note'),
    /waiting for you/i,
    'Not waiting for selected reviewer',
  ),
);
add('The approval summary says the change is with the Supervising Principal', async (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.stat-note'),
    /with the supervising principal/i,
    'Wrong reviewer',
  ),
);
add('The approval summary says the change is with Tax Operations', async (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.stat-note'),
    /with tax operations/i,
    'Wrong reviewer',
  ),
);
add('The summary does not say the change is waiting for the Advisor', async (c) => {
  const note = stat(c, 'Address changes to approve').locator('.stat-note');
  c.assert(!/waiting for you/i.test(await note.innerText()), 'Advisor incorrectly responsible');
});
add('An Advisor opens the Clients page and selects To approve', async (c) => {
  await clients(c, 'advisor');
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .click();
});
add(
  'Both clients with pending changes are shown and the client with no open change is not shown',
  async (c) => {
    const rows = c.page.locator('tbody tr');
    await rows.first().waitFor();
    const names = await rows.locator('.cell-title').allTextContents();
    c.assert(
      names.includes(c.first.client.name) &&
        names.includes(c.second.client.name) &&
        !names.includes(c.third.name),
      'Filtered clients wrong',
    );
  },
);
add('The filter count includes both pending changes', async (c) =>
  checkText(c, c.page.locator('.segments .segment-count'), /^2$/, 'Wrong filter count'),
);
add(
  "Each pending row identifies its next reviewer and shows the client's current mailing address",
  async (c) => {
    for (const [x, reviewer] of [
      [c.first, 'Supervising Principal'],
      [c.second, 'Tax Operations'],
    ]) {
      const row = c.page
        .getByRole('row')
        .filter({ has: c.page.getByRole('link', { name: x.client.name, exact: true }) });
      await checkText(c, row.locator('.badge'), new RegExp(reviewer, 'i'), 'Wrong reviewer');
      await checkText(c, row.locator('td').nth(3), new RegExp(x.original.line1), 'Wrong address');
    }
  },
);
add(
  'The mailing address card shows the original address and says the change is waiting for the Supervising Principal',
  async (c) => {
    await addressCheck(c, c.original);
    await checkText(
      c,
      mail(c).locator('.pending-note'),
      /waiting for supervising principal/i,
      'Wrong reviewer',
    );
  },
);
add(
  'The mailing address card shows the original address and says the change is waiting for Tax Operations',
  async (c) => {
    await addressCheck(c, c.original);
    await checkText(
      c,
      mail(c).locator('.pending-note'),
      /waiting for tax operations/i,
      'Wrong reviewer',
    );
  },
);
export default out;
