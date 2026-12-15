/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Chen', role: 'TAX_OPERATIONS' };
const operations = { name: 'Sam Rivera', role: 'OPERATIONS' };
const oldAddress = {
  line1: '41 Nassau Street',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08542',
};
const newAddress = { line1: '100 Main Street', city: 'New York', state: 'NY', postalCode: '10001' };
const sameAddress = {
  line1: '20 Main Street',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08540',
};
const format = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const api = (c, path) => c.baseUrl + '/api' + path;
const getView = async (c) => (await c.page.request.get(api(c, '/clients/C-1001'))).json();
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const mailing = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const role = async (c, value) => {
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(value);
};
const open = async (c, path = '/clients/C-1001') => {
  await c.page.goto(c.baseUrl + path);
};
const propose = async (c, address) => {
  const r = await c.page.request.post(api(c, '/clients/C-1001/address-changes'), {
    data: { actor: advisor, proposedAddress: address },
  });
  const body = await r.json();
  c.response = r;
  c.body = body;
  if (body.addressChanges) c.changeId = body.addressChanges[0].id;
};
const approve = async (c, actor) => {
  c.response = await c.page.request.post(api(c, `/address-changes/${c.changeId}/approve`), {
    data: { actor },
  });
  c.body = await c.response.json();
};
const setup = async (c, stage) => {
  await propose(c, newAddress);
  if (stage === 'tax' || stage === 'effective') await approve(c, principal);
  if (stage === 'effective') await approve(c, tax);
};
const profile = async (c, actor) => {
  await open(c);
  await role(c, actor);
};
const uiApprove = async (c, actor) => {
  await profile(c, actor);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page.waitForLoadState('networkidle');
};
const status = async (c, expected) => {
  const v = await getView(c);
  c.assert(
    v.addressChanges.find((x) => x.id === c.changeId)?.status === expected,
    `Expected ${expected}`,
  );
};
const unchangedAddress = async (c) => {
  const v = await getView(c);
  c.assert(
    JSON.stringify(v.client.effectiveAddress) === JSON.stringify(oldAddress),
    'Current address should remain in effect',
  );
};
const checkText = async (c, loc, re, message) => {
  const text = await loc.innerText();
  c.assert(re.test(text), message);
};
const stat = (c, label) =>
  c.page.locator('.summary .stat').filter({ has: c.page.getByText(label, { exact: true }) });
const counts = async (c) => ({
  pending: Number(await stat(c, 'Address changes to approve').locator('.figure').innerText()),
  none: Number(await stat(c, 'No open changes').locator('.figure').innerText()),
  filter: Number(
    (
      await c.page
        .getByRole('group', { name: 'Show', exact: true })
        .locator('.segment-count')
        .allTextContents()
    )[0] || 0,
  ),
});
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const entries = [];
const add = (p, f) => entries.push(entry(p, f));
add('The acting role is Advisor', async (c) => {
  await open(c, '/clients');
  await role(c, 'ADVISOR');
});
add('The user opens the Acting as menu', async (c) => {
  await c.page.getByLabel('Acting as', { exact: true }).click();
});
add('The menu offers Advisor, Supervising Principal, Operations and Tax Operations', async (c) => {
  const labels = await c.page
    .getByLabel('Acting as', { exact: true })
    .locator('option')
    .allTextContents();
  c.assert(
    ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'].every((x) =>
      labels.includes(x),
    ),
    'All four roles should be offered',
  );
});
add('The user chooses Tax Operations', async (c) => role(c, 'TAX_OPERATIONS'));
add("The top bar shows the Tax Operations reviewer's name and initials", async (c) => {
  const chip = c.page.locator('.topbar .user-chip');
  c.savedName = await chip.locator('.user-name').innerText();
  c.savedInitials = await chip.locator('.avatar').innerText();
  c.assert(
    c.savedName === 'Taylor Chen' && c.savedInitials === 'TC',
    'Tax reviewer name and initials should be shown',
  );
});
add('The user reloads the app', async (c) => {
  await c.page.reload();
});
add('Tax Operations is selected as the acting role', async (c) => {
  c.assert(
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
    'Tax Operations should remain selected',
  );
});
add("The top bar shows the same reviewer's name and initials", async (c) => {
  const chip = c.page.locator('.topbar .user-chip');
  c.assert(
    (await chip.locator('.user-name').innerText()) === c.savedName &&
      (await chip.locator('.avatar').innerText()) === c.savedInitials,
    'Reviewer should be restored',
  );
});
add('The app is open', async (c) => open(c, '/clients'));
add('The user selects Tax Operations, Supervising Principal and Operations in turn', async (c) => {
  c.names = [];
  for (const r of ['TAX_OPERATIONS', 'SUPERVISING_PRINCIPAL', 'OPERATIONS']) {
    await role(c, r);
    c.names.push(await c.page.locator('.user-chip .user-name').innerText());
  }
});
add(
  'The Tax Operations name differs from the Supervising Principal name and the Operations name',
  async (c) =>
    c.assert(
      c.names[0] !== c.names[1] && c.names[0] !== c.names[2],
      'Reviewer names should differ',
    ),
);
add('An account application is waiting for approval', async (c) => {
  c.appId = 'APP-1';
  await open(c, '/applications/APP-1');
});
add('An Operations user approves and opens the account', async (c) => {
  await role(c, 'OPERATIONS');
  await c.page.getByRole('button', { name: 'Approve and open account', exact: true }).click();
});
add('The application shows that the account was opened', async (c) =>
  checkText(
    c,
    c.page.locator('header.profile .badge'),
    /account opened/i,
    'Account should be opened',
  ),
);
add('A Tax Operations user opens the application', async (c) => {
  await role(c, 'TAX_OPERATIONS');
});
add('The application does not offer an approval action', async (c) => {
  const section = c.page.getByRole('region', { name: 'Approval', exact: true });
  await section.waitFor();
  c.assert(
    (await section
      .getByRole('button', { name: 'Approve and open account', exact: true })
      .count()) === 0,
    'Tax Operations cannot approve applications',
  );
});
add('A Tax Operations user attempts to approve the application through the API', async (c) => {
  c.response = await c.page.request.post(api(c, '/applications/APP-1/approve'), {
    data: { actor: tax },
  });
  c.body = await c.response.json();
});
add('The API refuses the approval', async (c) =>
  c.assert(c.response.status() >= 400, 'Approval should be refused'),
);
add('The application remains waiting for approval', async (c) => {
  const v = await (await c.page.request.get(api(c, '/applications/APP-1'))).json();
  c.assert(v.application.status === 'SUBMITTED', 'Application should remain submitted');
});
add('A client has a current mailing address and no pending address change', async (c) => {
  await open(c);
});
add('A client has a state change waiting for Supervising Principal approval', async (c) =>
  setup(c, 'principal'),
);
add('A client has a state change waiting for Tax Operations approval', async (c) =>
  setup(c, 'tax'),
);
add('A state change has become effective after Tax Operations approval', async (c) =>
  setup(c, 'effective'),
);
add('An Operations user attempts to approve the change through the API', async (c) =>
  approve(c, operations),
);
add('The API refuses the approval and explains why', async (c) =>
  c.assert(c.response.status() >= 400 && !!c.body.error?.message, 'Refusal should explain why'),
);
add('The change remains pending', async (c) => {
  const v = await getView(c);
  c.assert(
    v.addressChanges.find((x) => x.id === c.changeId)?.status?.startsWith('PENDING_'),
    'Change should remain pending',
  );
});
add("The client's current mailing address remains in effect", unchangedAddress);
add('A Tax Operations reviewer with a valid name approves the change through the API', async (c) =>
  approve(c, tax),
);
add('The API accepts the approval', async (c) =>
  c.assert(c.response.ok(), 'Approval should be accepted'),
);
add('The response shows the change is effective', async (c) =>
  c.assert(
    c.body.addressChanges?.find((x) => x.id === c.changeId)?.status === 'EFFECTIVE',
    'Change should be effective',
  ),
);
add('A Tax Operations reviewer sends an approval request with an empty actor name', async (c) =>
  approve(c, { ...tax, name: '' }),
);
add('The API returns an actor validation error', async (c) =>
  c.assert(
    c.response.status() === 400 &&
      c.body.error?.code === 'VALIDATION' &&
      !!c.body.error?.fields?.['actor.name'],
    'Actor name validation expected',
  ),
);
add('An Advisor submits a valid address in another state', async (c) => propose(c, newAddress));
add('An Advisor submits a different valid address in the same state', async (c) =>
  propose(c, sameAddress),
);
add('The change is pending Supervising Principal approval', async (c) =>
  status(c, 'PENDING_PRINCIPAL_APPROVAL'),
);
add(
  'The state tax residency certification and state withholding election form are flagged for review',
  async (c) => {
    const v = await getView(c);
    const docs = v.addressChanges.find((x) => x.id === c.changeId).flaggedDocuments;
    c.assert(
      docs.includes('State tax residency certification') &&
        docs.includes('State withholding election form'),
      'Both tax documents should be flagged',
    );
  },
);
add('The new address is effective immediately', async (c) => {
  const v = await getView(c);
  c.assert(
    v.addressChanges.find((x) => x.id === c.changeId).status === 'EFFECTIVE' &&
      JSON.stringify(v.client.effectiveAddress) === JSON.stringify(sameAddress),
    'Same-state address should be effective',
  );
});
add('The change has no flagged documents', async (c) => {
  const v = await getView(c);
  c.assert(
    v.addressChanges.find((x) => x.id === c.changeId).flaggedDocuments.length === 0,
    'No documents should be flagged',
  );
});
add('The change has no approval step', async (c) => {
  await open(c);
  const steps = card(c).locator('.steps');
  await steps.waitFor();
  c.assert(
    (await steps.getByText('Principal approval', { exact: true }).count()) === 0 &&
      (await steps.getByText('Tax Operations approval', { exact: true }).count()) === 0,
    'No approval steps expected',
  );
});
add('A Supervising Principal approves the change', async (c) => approve(c, principal));
add(
  [
    'The change is waiting for Tax Operations approval',
    'The original change remains waiting for Tax Operations approval',
  ],
  async (c) => status(c, 'PENDING_TAX_OPERATIONS_APPROVAL'),
);
add("The change history shows the Supervising Principal's approval", async (c) => {
  const v = await getView(c);
  c.assert(
    v.addressChanges
      .find((x) => x.id === c.changeId)
      .history.some(
        (e) => e.action === 'Approved' && e.role === principal.role && e.actor === principal.name,
      ),
    'Principal approval should be recorded',
  );
});
add('An Advisor submits another valid address change through the API', async (c) => {
  const id = c.changeId;
  await propose(c, sameAddress);
  c.changeId = id;
});
add('The API refuses the new change because an address change is pending', async (c) =>
  c.assert(
    c.response.status() >= 400 && /already|waiting|pending/i.test(c.body.error?.message || ''),
    'Pending change should prevent another request',
  ),
);
add('The flagged documents have been reviewed', async (c) => {
  await open(c);
  const docs = card(c).locator('.doc-list');
  await docs.waitFor();
  await docs.innerText();
});
add('The Tax Operations reviewer approves the change from the client profile', async (c) =>
  uiApprove(c, 'TAX_OPERATIONS'),
);
add('The change is effective and the new mailing address is shown as current', async (c) => {
  await status(c, 'EFFECTIVE');
  await checkText(
    c,
    mailing(c).getByTestId('effective-address'),
    /100 Main Street, New York, NY 10001/i,
    'New address should be current',
  );
});
add(
  "The change history shows the Supervising Principal approval followed by the Tax Operations approval, with each reviewer's name, role and time",
  async (c) => {
    const history = card(c).getByRole('region', { name: 'History', exact: true });
    const items = history
      .locator('li')
      .filter({ has: history.getByText('Approved', { exact: true }) });
    const texts = await items.allInnerTexts();
    const times = await items.locator('time[datetime]').count();
    c.assert(
      texts.length === 2 &&
        /Priya Shah.*Supervising Principal/s.test(texts[0]) &&
        /Taylor Chen.*Tax Operations/s.test(texts[1]) &&
        times === 2,
      'Both ordered approvals with actors and times should appear',
    );
  },
);
add(
  'The change card still shows the previous and new addresses, who requested the change, the earlier history entries and when the new address took effect',
  async (c) => {
    const v = await getView(c);
    const change = v.addressChanges.find((x) => x.id === c.changeId);
    const el = card(c);
    const text = await el.innerText();
    const history = el.getByRole('region', { name: 'History', exact: true });
    c.assert(
      text.includes(format(oldAddress)) &&
        text.includes(format(newAddress)) &&
        text.includes(advisor.name) &&
        change.history.every((e) => e.action && e.at) &&
        /Address effective/i.test(await history.innerText()) &&
        (await history.locator('time[datetime]').count()) === change.history.length,
      'Change details and history should be preserved',
    );
  },
);
add("The change's current status, mailing address and history are shown", async (c) => {
  await open(c);
  await card(c).waitFor();
  await mailing(c).waitFor();
  c.before = await getView(c);
});
add('A Tax Operations reviewer attempts to approve the change through the API', async (c) =>
  approve(c, tax),
);
add('The API refuses the approval and explains that it is out of order', async (c) =>
  c.assert(
    c.response.status() >= 400 && /order|first/i.test(c.body.error?.message || ''),
    'Out-of-order refusal expected',
  ),
);
add('The change status, mailing address and history remain unchanged', async (c) => {
  const after = await getView(c);
  const a = after.addressChanges.find((x) => x.id === c.changeId);
  const b = c.before.addressChanges.find((x) => x.id === c.changeId);
  c.assert(
    a.status === b.status &&
      JSON.stringify(a.history) === JSON.stringify(b.history) &&
      JSON.stringify(after.client.effectiveAddress) ===
        JSON.stringify(c.before.client.effectiveAddress),
    'State, history and address should not change',
  );
});
add(
  'A Tax Operations reviewer sends an approval request using the name of the Supervising Principal who approved the change',
  async (c) => approve(c, { ...tax, name: principal.name }),
);
add(
  'The API refuses the approval and explains that the reviewer already gave the first approval',
  async (c) =>
    c.assert(
      c.response.status() >= 400 && /already.*first approval/i.test(c.body.error?.message || ''),
      'Refusal should explain duplicate reviewer',
    ),
);
add(
  'The Supervising Principal who approved the change attempts to approve it again through the API',
  async (c) => approve(c, principal),
);
add('The Tax Operations reviewer attempts to approve the change again through the API', async (c) =>
  approve(c, tax),
);
add('A Supervising Principal opens the client profile', async (c) =>
  profile(c, 'SUPERVISING_PRINCIPAL'),
);
add('A Tax Operations reviewer opens the client profile', async (c) =>
  profile(c, 'TAX_OPERATIONS'),
);
add(
  'The profile shows that Supervising Principal approval is next and the current mailing address remains in effect',
  async (c) => {
    await checkText(
      c,
      mailing(c).locator('.pending-note'),
      /Supervising Principal/i,
      'Principal should be next',
    );
    await checkText(
      c,
      mailing(c).getByTestId('effective-address'),
      /41 Nassau Street/i,
      'Old address remains',
    );
  },
);
add(
  'The profile shows that Tax Operations approval is next and the current mailing address remains in effect',
  async (c) => {
    await checkText(
      c,
      mailing(c).locator('.pending-note'),
      /Tax Operations/i,
      'Tax Operations should be next',
    );
    await checkText(
      c,
      mailing(c).getByTestId('effective-address'),
      /41 Nassau Street/i,
      'Old address remains',
    );
  },
);
add('The change card shows both approval steps and who needs to act at each step', async (c) => {
  const s = card(c).locator('.steps');
  await checkText(
    c,
    s,
    /Principal approval[\s\S]*Supervising Principal[\s\S]*Tax Operations approval[\s\S]*Tax Operations/i,
    'Both steps and roles should appear',
  );
});
add(
  'The change card shows both approval steps, identifies who approved the first step and who needs to act next',
  async (c) => {
    const s = card(c).locator('.steps');
    await checkText(
      c,
      s,
      /Principal approval[\s\S]*Priya Shah[\s\S]*Tax Operations approval[\s\S]*Tax Operations/i,
      'Both steps and first approver should appear',
    );
  },
);
add(
  [
    'The change card offers the Supervising Principal an approval action',
    'The change card offers Tax Operations an approval action',
  ],
  async (c) => {
    c.assert(
      await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .isVisible(),
      'Approval action should be available',
    );
  },
);
add(
  'The change card shows that the change is waiting for Supervising Principal approval',
  async (c) =>
    checkText(
      c,
      card(c).locator('.approval'),
      /waiting for Supervising Principal/i,
      'Principal should be next',
    ),
);
add('The change card shows that the change is waiting for Tax Operations approval', async (c) =>
  checkText(
    c,
    card(c).locator('.approval'),
    /waiting for Tax Operations/i,
    'Tax Operations should be next',
  ),
);
add(
  [
    'The change card has no approval action for Tax Operations',
    'The change card has no approval action for the Supervising Principal',
  ],
  async (c) => {
    const el = card(c);
    await el.waitFor();
    c.assert(
      (await el.getByRole('button', { name: 'Approve address change', exact: true }).count()) === 0,
      'Approval action should be absent',
    );
  },
);
add('An Advisor selects a different state in the address change form', async (c) => {
  await role(c, 'ADVISOR');
  await c.page
    .getByRole('region', { name: 'Change mailing address', exact: true })
    .getByLabel('State', { exact: true })
    .selectOption('NY');
});
add(
  'The hint says the move needs Supervising Principal approval followed by Tax Operations approval before it takes effect',
  async (c) =>
    checkText(
      c,
      c.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .locator('.route-hint'),
      /Supervising Principal approval followed by Tax Operations approval[\s\S]*before it takes effect/i,
      'Hint should describe both ordered approvals',
    ),
);
add('A caller requests the client list through the API', async (c) => {
  c.list = await (await c.page.request.get(api(c, '/clients'))).json();
});
add("The client's entry reports a pending change status for Tax Operations approval", async (c) =>
  c.assert(
    c.list.clients.find((x) => x.id === 'C-1001')?.pendingChangeStatus ===
      'PENDING_TAX_OPERATIONS_APPROVAL',
    'List API should report tax pending',
  ),
);
add(
  'A Tax Operations reviewer opens the client list and selects the To approve filter',
  async (c) => {
    await open(c, '/clients');
    await role(c, 'TAX_OPERATIONS');
    await c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: /To approve/ })
      .click();
  },
);
add('The client appears in the filtered list with a pending approval badge', async (c) => {
  const row = c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: 'Jordan Lee', exact: true }) });
  await checkText(
    c,
    row.locator('.badge'),
    /Awaiting approval/i,
    'Client should have pending badge',
  );
});
add(
  "The client list's address changes to approve count, no open changes count and To approve count are shown",
  async (c) => {
    await open(c, '/clients');
    await stat(c, 'Address changes to approve').locator('.figure').waitFor();
    c.counts = await counts(c);
  },
);
add('A Supervising Principal approves the change and returns to the client list', async (c) => {
  await uiApprove(c, 'SUPERVISING_PRINCIPAL');
  await open(c, '/clients');
});
add('The Tax Operations reviewer approves the change and returns to the client list', async (c) => {
  await uiApprove(c, 'TAX_OPERATIONS');
  await open(c, '/clients');
});
for (const [phrase, key, delta] of [
  ['The address changes to approve count is unchanged', 'pending', 0],
  ['The no open changes count is unchanged', 'none', 0],
  ['The To approve count is unchanged', 'filter', 0],
  ['The address changes to approve count is lower by one', 'pending', -1],
  ['The no open changes count is higher by one', 'none', 1],
  ['The To approve count is lower by one', 'filter', -1],
])
  add(phrase, async (c) => {
    await stat(c, 'Address changes to approve').locator('.figure').waitFor();
    const now = await counts(c);
    c.assert(now[key] === c.counts[key] + delta, `${key} count should change by ${delta}`);
  });
add('The list subtitle includes the change as needing approval', async (c) =>
  checkText(
    c,
    c.page.locator('.page-hd .subtitle'),
    /address change.*need.*approval/i,
    'Subtitle should include pending change',
  ),
);
add('All pending address changes are waiting for Tax Operations', async (c) => {
  const list = await (await c.page.request.get(api(c, '/clients'))).json();
  for (const client of list.clients) {
    if (client.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL') {
      const v = await (await c.page.request.get(api(c, `/clients/${client.id}`))).json();
      const ch = v.addressChanges.find((x) => x.status === 'PENDING_PRINCIPAL_APPROVAL');
      await c.page.request.post(api(c, `/address-changes/${ch.id}/approve`), {
        data: { actor: principal },
      });
    }
  }
});
add('A Tax Operations reviewer opens the client list', async (c) => {
  await open(c, '/clients');
  await role(c, 'TAX_OPERATIONS');
});
add('A Supervising Principal opens the client list', async (c) => {
  await open(c, '/clients');
  await role(c, 'SUPERVISING_PRINCIPAL');
});
add('The pending summary note says the changes are waiting for the viewer', async (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.stat-note'),
    /waiting for you/i,
    'Note should say waiting for you',
  ),
);
add('The pending summary note identifies Tax Operations as the next approver', async (c) =>
  checkText(
    c,
    stat(c, 'Address changes to approve').locator('.stat-note'),
    /Tax Operations/i,
    'Note should identify Tax Operations',
  ),
);
add('The note does not say the changes are waiting for the viewer', async (c) => {
  const text = await stat(c, 'Address changes to approve').locator('.stat-note').innerText();
  c.assert(!/waiting for you/i.test(text), 'Note should not say waiting for you');
});
add('A Tax Operations reviewer searches for the client in the global search palette', async (c) => {
  await open(c, '/clients');
  await role(c, 'TAX_OPERATIONS');
  await c.page.getByRole('button', { name: /Search/ }).click();
  await c.page
    .getByRole('combobox', { name: 'Search clients and applications', exact: true })
    .fill('Jordan Lee');
});
add('The client appears with a waiting marker', async (c) => {
  const option = c.page
    .getByRole('option')
    .filter({ has: c.page.getByText('Jordan Lee', { exact: true }) });
  await option.waitFor();
  c.assert(
    (await option.locator('.dot').count()) === 1,
    'Search result should have waiting marker',
  );
});
export default entries;
