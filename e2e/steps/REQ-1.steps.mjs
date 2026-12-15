/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Chen', role: 'TAX_OPERATIONS' };
const operation = { name: 'Sam Rivera', role: 'OPERATIONS' };
const api = (c, path) => c.baseUrl + '/api' + path;
const getView = async (c) => (await c.page.request.get(api(c, '/clients/' + c.client.id))).json();
const change = async (c) => (await getView(c)).addressChanges.find((x) => x.id === c.changeId);
const post = async (c, path, data) => c.page.request.post(api(c, path), { data });
const setupClient = async (c, index = 0) => {
  const list = await (await c.page.request.get(api(c, '/clients'))).json();
  c.client = list.clients[index];
  c.saved = c.client.effectiveAddress;
  c.proposed = {
    line1: '123 New Street',
    city: 'Albany',
    state: c.saved.state === 'NY' ? 'CA' : 'NY',
    postalCode: '12207',
  };
};
const submit = async (c) => {
  const r = await post(c, `/clients/${c.client.id}/address-changes`, {
    actor: advisor,
    proposedAddress: c.proposed,
  });
  if (!r.ok()) throw new Error('Setup submission failed: ' + (await r.text()));
  c.changeId = (await r.json()).addressChanges[0].id;
};
const approve = async (c, actor, setup = false) => {
  c.response = await post(c, `/address-changes/${c.changeId}/approve`, { actor });
  if (setup && !c.response.ok())
    throw new Error('Setup approval failed: ' + (await c.response.text()));
};
const pending = async (c, stage, index = 0) => {
  await setupClient(c, index);
  await submit(c);
  if (stage === 'tax') await approve(c, principal, true);
};
const open = async (c, role, list = false) => {
  await c.page.goto(c.baseUrl + (list ? '/clients' : '/clients/' + c.client.id));
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const progress = (c) => card(c).getByRole('list', { name: 'Progress', exact: true });
const step = (c, name) =>
  progress(c)
    .getByRole('listitem')
    .filter({ has: c.page.locator('.step-label').getByText(name, { exact: true }) });
const summary = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const status = async (c, s) => c.assert((await change(c)).status === s, 'Incorrect change status');
const current = async (c) =>
  c.assert(
    eq((await getView(c)).client.effectiveAddress, c.saved),
    'Saved address should remain effective',
  );
const text = async (loc) => loc.innerText();
const checkStep = async (c, name, state, who) => {
  const el = step(c, name);
  const cls = await el.getAttribute('class');
  const t = await text(el);
  c.assert(
    cls?.includes('is-' + state) && (!who || t.includes(who)),
    `${name} has incorrect state or approver`,
  );
};
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('the application is open', async (c) => c.page.goto(c.baseUrl));
add('a user selects Tax Operations in the acting-role picker', async (c) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption('TAX_OPERATIONS'),
);
add('Tax Operations is listed separately from Operations', async (c) => {
  const p = c.page.getByLabel('Acting as', { exact: true });
  const a = await p
    .getByRole('option', { name: 'Tax Operations', exact: true })
    .getAttribute('value');
  const b = await p.getByRole('option', { name: 'Operations', exact: true }).getAttribute('value');
  c.assert(a !== b, 'Roles should be distinct');
});
add("the user chip shows the fixed Tax Operations demo user's name and initials", async (c) => {
  const t = await text(c.page.locator('.user-chip'));
  c.assert(
    t.includes('Taylor Chen') && t.includes('TC'),
    'Tax Operations demo user and initials missing',
  );
});
add('a client has a saved mailing address', async (c) => setupClient(c));
add(
  [
    "a client's state-change request is waiting for Supervising Principal approval",
    'a client has a state-change request waiting for Supervising Principal approval',
  ],
  async (c) => pending(c, 'principal'),
);
add(
  [
    "a client's state-change request is waiting for Tax Operations approval",
    'a client has a state-change request waiting for Tax Operations approval',
  ],
  async (c) => pending(c, 'tax'),
);
add('an Advisor submits a valid mailing address in another state', async (c) => submit(c));
add('an Advisor submits a different valid mailing address in the same state', async (c) => {
  c.proposed = { ...c.saved, line1: '987 Different Street' };
  await submit(c);
});
add(['a Supervising Principal approves the change'], async (c) => approve(c, principal));
add(
  [
    'the Tax Operations reviewer approves the change',
    'a different Tax Operations reviewer approves the change',
    'a Tax Operations reviewer sends an approval through the API',
  ],
  async (c) => approve(c, tax),
);
add(
  [
    'a Tax Operations reviewer attempts to approve the change through the API',
    'the Tax Operations reviewer attempts to approve the change through the API',
  ],
  async (c) => approve(c, c.taxActor || tax),
);
add('a Supervising Principal attempts to approve the change through the API', async (c) =>
  approve(c, principal),
);
add('an Operations user attempts to approve the change through the API', async (c) =>
  approve(c, operation),
);
add(
  'the Tax Operations reviewer is a different person from the Supervising Principal who approved it',
  async (c) => {
    c.taxActor = tax;
  },
);
add(
  'the Tax Operations reviewer is the same person as the Supervising Principal who approved it',
  async (c) => {
    c.taxActor = { ...tax, name: principal.name };
  },
);
add('an Advisor attempts to submit another address change through the API', async (c) => {
  c.response = await post(c, `/clients/${c.client.id}/address-changes`, {
    actor: advisor,
    proposedAddress: { ...c.proposed, line1: '456 Other Street' },
  });
});
add('the approval is accepted', async (c) =>
  c.assert(c.response.ok(), 'Approval should be accepted'),
);
add(['the approval is refused', 'the new change is refused'], async (c) =>
  c.assert(c.response.status() >= 400 && c.response.status() < 500, 'Request should be refused'),
);
add(
  [
    'the change waits for Supervising Principal approval',
    'the change remains waiting for Supervising Principal approval',
    'the original change remains waiting for Supervising Principal approval',
  ],
  async (c) => status(c, 'PENDING_PRINCIPAL_APPROVAL'),
);
add(
  [
    'the change waits for Tax Operations approval',
    'the change remains waiting for Tax Operations approval',
    'the original change remains waiting for Tax Operations approval',
  ],
  async (c) => status(c, 'PENDING_TAX_APPROVAL'),
);
add("the client's saved mailing address remains effective", current);
add('the change does not become effective after the first approval', async (c) => {
  await current(c);
  await status(c, 'PENDING_TAX_APPROVAL');
});
add(
  [
    "the proposed mailing address becomes the client's effective address",
    'the new mailing address becomes effective immediately',
  ],
  async (c) =>
    c.assert(
      eq((await getView(c)).client.effectiveAddress, c.proposed),
      'Proposed address should be effective',
    ),
);
add('the change is no longer waiting for approval', async (c) => status(c, 'EFFECTIVE'));
add(
  'the state tax residency certification and state withholding election form are flagged',
  async (c) => {
    const docs = (await change(c)).flaggedDocuments;
    c.assert(
      docs.includes('State tax residency certification') &&
        docs.includes('State withholding election form'),
      'Both tax documents should be flagged',
    );
  },
);
add('the change requires no approval and has no flagged documents', async (c) => {
  const x = await change(c);
  c.assert(
    x.status === 'EFFECTIVE' && x.flaggedDocuments.length === 0,
    'Same-state change must need no approval or documents',
  );
});
add('the change has existing history entries', async (c) => {
  c.earlier = (await change(c)).history;
  if (!c.earlier.length) throw new Error('Missing setup history');
});
add('the change history retains all earlier entries', async (c) => {
  const h = (await change(c)).history;
  c.assert(
    c.earlier.every((e, i) => eq(e, h[i])),
    'Earlier history was not retained',
  );
});
add(
  "the history records each approval separately with the approver's name, role and time",
  async (c) => {
    const h = (await change(c)).history.filter((e) => e.action === 'Approved');
    c.assert(
      h.length === 2 &&
        [principal, tax].every((a) =>
          h.some((e) => e.actor === a.name && e.role === a.role && !Number.isNaN(Date.parse(e.at))),
        ),
      'Approval history must identify both approvers and times',
    );
  },
);
add('the Supervising Principal approval appears before the Tax Operations approval', async (c) => {
  const h = (await change(c)).history;
  const a = h.findIndex((e) => e.action === 'Approved' && e.role === principal.role);
  const b = h.findIndex((e) => e.action === 'Approved' && e.role === tax.role);
  c.assert(a >= 0 && b > a, 'Approvals are out of order');
});
add(
  'a state-change request has been approved by a Supervising Principal and a different Tax Operations reviewer',
  async (c) => {
    await pending(c, 'tax');
    await approve(c, tax, true);
  },
);
add('a Supervising Principal opens the client page', async (c) => open(c, principal.role));
add('a Tax Operations reviewer opens the client page', async (c) => open(c, tax.role));
add('an Advisor opens the client page', async (c) => open(c, advisor.role));
add('a Supervising Principal opens the client list', async (c) => open(c, principal.role, true));
add('a Tax Operations reviewer opens the client list', async (c) => open(c, tax.role, true));
add('the change card offers the approval action and its confirmation', async (c) => {
  const x = card(c);
  await x.getByRole('button', { name: 'Approve address change', exact: true }).waitFor();
  const t = await text(x.locator('.approval-ask'));
  c.assert(/approv/i.test(t) && /change/i.test(t), 'Approval confirmation missing');
});
add('the change card has no approval action', async (c) => {
  await card(c).waitFor();
  c.assert(
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Approval action should be absent',
  );
});
add(
  'the locked note names Supervising Principal as the role the change is waiting for',
  async (c) =>
    c.assert(
      /Supervising Principal/i.test(await text(card(c).locator('.approval'))),
      'Locked note should name Supervising Principal',
    ),
);
add('the locked note names Tax Operations as the role the change is waiting for', async (c) =>
  c.assert(
    /Tax Operations/i.test(await text(card(c).locator('.approval'))),
    'Locked note should name Tax Operations',
  ),
);
add('an Advisor enters a mailing address in another state on the client page', async (c) => {
  await open(c, advisor.role);
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(c.proposed.line1);
  await f.getByLabel('City', { exact: true }).fill(c.proposed.city);
  await f.getByLabel('State', { exact: true }).selectOption(c.proposed.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(c.proposed.postalCode);
});
add(
  'the hint says the change needs approval from both the Supervising Principal and Tax Operations',
  async (c) => {
    const t = await text(
      c.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .locator('.route-hint'),
    );
    c.assert(
      /approval/i.test(t) && /Supervising Principal/i.test(t) && /Tax Operations/i.test(t),
      'Hint should name both approvals',
    );
  },
);
add(
  'the change card shows Supervising Principal approval followed by Tax Operations approval before the address takes effect',
  async (c) => {
    const t = await text(progress(c));
    const a = t.indexOf('Supervising Principal');
    const b = t.indexOf('Tax Operations');
    const d = t.indexOf('In effect');
    c.assert(a >= 0 && b > a && d > b, 'Progress order incorrect');
  },
);
add('the Supervising Principal step is waiting for approval', async (c) =>
  checkStep(c, 'Supervising Principal approval', 'current'),
);
add('the Tax Operations step is not yet done', async (c) =>
  checkStep(c, 'Tax Operations approval', 'upcoming'),
);
add(
  'the change card shows the Supervising Principal step as done and identifies its approver',
  async (c) => checkStep(c, 'Supervising Principal approval', 'done', principal.name),
);
add('the Tax Operations step is waiting for approval', async (c) =>
  checkStep(c, 'Tax Operations approval', 'current'),
);
add('the address becoming effective follows both approval steps', async (c) => {
  const t = await text(progress(c));
  c.assert(
    t.indexOf('Supervising Principal') >= 0 &&
      t.indexOf('Tax Operations') > t.indexOf('Supervising Principal') &&
      t.indexOf('In effect') > t.indexOf('Tax Operations'),
    'Effective step must follow approvals',
  );
});
add('the change card shows both approval steps as done', async (c) => {
  await checkStep(c, 'Supervising Principal approval', 'done');
  await checkStep(c, 'Tax Operations approval', 'done');
});
add('each approval step identifies the person who approved it', async (c) => {
  await checkStep(c, 'Supervising Principal approval', 'done', principal.name);
  await checkStep(c, 'Tax Operations approval', 'done', tax.name);
});
add('the address is shown as effective after both approvals', async (c) => {
  await checkStep(c, 'In effect', 'done');
  const t = await text(c.page.getByTestId('effective-address'));
  c.assert(t.includes(c.proposed.line1), 'Proposed address should be shown as effective');
});
add(
  'one client has a state-change request waiting for Supervising Principal approval',
  async (c) => {
    await pending(c, 'principal');
    c.firstClient = c.client;
  },
);
add('another client has a state-change request waiting for Tax Operations approval', async (c) => {
  await pending(c, 'tax', 1);
  c.secondClient = c.client;
});
add('one client has a state-change request waiting for Tax Operations approval', async (c) => {
  await pending(c, 'tax');
  c.firstClient = c.client;
});
add('another client has no address change waiting for approval', async (c) => {
  const l = await (await c.page.request.get(api(c, '/clients'))).json();
  c.otherClient = l.clients.find((x) => x.id !== c.client.id && !x.pendingChangeStatus);
});
add('a caller requests the client list through the API', async (c) => {
  c.list = (await (await c.page.request.get(api(c, '/clients'))).json()).clients;
});
add('both clients are reported as having an address change waiting for approval', async (c) => {
  c.assert(
    c.list.find((x) => x.id === c.firstClient.id)?.pendingChangeStatus ===
      'PENDING_PRINCIPAL_APPROVAL' &&
      c.list.find((x) => x.id === c.secondClient.id)?.pendingChangeStatus ===
        'PENDING_TAX_APPROVAL',
    'Both pending stages must be reported',
  );
});
add('an Advisor opens the client list and selects the approval filter', async (c) => {
  await open(c, advisor.role, true);
  await c.page.getByRole('button', { name: /To approve/ }).click();
});
add('the tax-pending client appears with an awaiting-approval status', async (c) => {
  const row = c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: c.client.name, exact: true }) });
  const t = await text(row);
  c.assert(/awaiting approval/i.test(t), 'Pending client should show awaiting approval');
});
add('the client with no pending change is not shown', async (c) =>
  c.assert(
    (await c.page.getByRole('link', { name: c.otherClient.name, exact: true }).count()) === 0,
    'Non-pending client should be filtered out',
  ),
);
add('the count of changes to approve includes the tax-pending change', async (c) => {
  const n = Number(await text(summary(c).locator('.figure')));
  c.assert(n >= 1, 'Pending count should include tax change');
});
add('the change is shown as awaiting approval', async (c) => {
  const t = await text(card(c).locator('.card-hd'));
  c.assert(/awaiting approval/i.test(t), 'Change should show awaiting approval');
});
add('the mailing address card notes that the change is waiting for approval', async (c) => {
  const t = await text(c.page.getByRole('region', { name: 'Mailing address', exact: true }));
  c.assert(/waiting for approval/i.test(t), 'Mailing address should show pending note');
});
add('the summary note says the change is waiting for the viewer', async (c) =>
  c.assert(
    /waiting for you/i.test(await text(summary(c).locator('.stat-note'))),
    'Summary should say waiting for viewer',
  ),
);
add('the summary note names Supervising Principal as the role the change is with', async (c) =>
  c.assert(
    /Supervising Principal/i.test(await text(summary(c).locator('.stat-note'))),
    'Summary should name Supervising Principal',
  ),
);
add('the summary note names Tax Operations as the role the change is with', async (c) =>
  c.assert(
    /Tax Operations/i.test(await text(summary(c).locator('.stat-note'))),
    'Summary should name Tax Operations',
  ),
);
export default entries;
