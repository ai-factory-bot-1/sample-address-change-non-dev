/* eslint-disable -- generated code */
const actors = {
  ADVISOR: 'Alex Morgan',
  SUPERVISING_PRINCIPAL: 'Priya Shah',
  OPERATIONS: 'Sam Rivera',
  TAX_OPERATIONS: 'Jordan Lee',
};
const actor = (role) => ({ role, name: actors[role] });
const url = (c, path) => c.baseUrl + path;
const get = async (c, path) => (await c.page.request.get(url(c, path))).json();
const post = async (c, path, data) => c.page.request.post(url(c, path), { data });
const view = (c) => get(c, `/api/clients/${c.client.id}`);
const change = async (c) => (await view(c)).addressChanges.find((x) => x.id === c.changeId);
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const addressCard = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const checkText = async (c, loc, re, message) => c.assert(re.test(await loc.innerText()), message);
const setupClient = async (c, index = 0) => {
  const clients = (await get(c, '/api/clients')).clients;
  c.client = clients[index];
  if (!c.client) throw new Error('Seed client missing');
  c.old = c.client.effectiveAddress;
  c.proposed = {
    line1: '123 Example Road',
    city: 'Testville',
    state: c.old.state === 'NY' ? 'CA' : 'NY',
    postalCode: '10001',
  };
};
const create = async (c) => {
  const response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: actor('ADVISOR'),
    proposedAddress: c.proposed,
  });
  if (!response.ok())
    throw new Error(`Setup address change failed: ${response.status()} ${await response.text()}`);
  const data = await response.json();
  c.changeId = data.addressChanges[0].id;
};
const approveApi = async (c, who) =>
  post(c, `/api/address-changes/${c.changeId}/approve`, { actor: who });
const setupMove = async (c, index = 0, tax = false) => {
  await setupClient(c, index);
  await create(c);
  if (tax) {
    const r = await approveApi(c, actor('SUPERVISING_PRINCIPAL'));
    if (!r.ok()) throw new Error(`Setup principal approval failed: ${await r.text()}`);
  }
};
const open = async (c, role = 'ADVISOR', path = `/clients/${c.client.id}`) => {
  await c.page.goto(url(c, path));
  await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption(role);
};
const submitUI = async (c) => {
  await open(c);
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(c.proposed.line1);
  await f.getByLabel('City', { exact: true }).fill(c.proposed.city);
  await f.getByLabel('State', { exact: true }).selectOption(c.proposed.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(c.proposed.postalCode);
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.getByRole('article').first().waitFor();
  c.changeId = (await view(c)).addressChanges[0].id;
};
const approveUI = async (c, role) => {
  await open(c, role);
  c.before = (await change(c)).history;
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page.getByText('Change ' + c.changeId + ' approved', { exact: true }).waitFor();
};
const attempt = async (c, who) => {
  c.before = (await change(c)).history;
  c.response = await approveApi(c, who);
};
const row = (c, client) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: client.name, exact: true }) });
const progress = (c) => card(c).getByRole('list', { name: 'Progress', exact: true });
const current = async (c, role) =>
  checkText(
    c,
    progress(c).locator('[aria-current="step"]'),
    new RegExp(role, 'i'),
    'Wrong current approval stage',
  );
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('a fictional client has a current mailing address', async (c) => setupClient(c));
add('a fictional client has a move waiting for Supervising Principal approval', async (c) =>
  setupMove(c),
);
add(
  'a fictional client has a move waiting for Tax Operations approval after Supervising Principal approval',
  async (c) => setupMove(c, 0, true),
);
add("a fictional client's move is effective after both approvals", async (c) => {
  await setupMove(c, 0, true);
  const r = await approveApi(c, actor('TAX_OPERATIONS'));
  if (!r.ok()) throw new Error(`Setup final approval failed: ${await r.text()}`);
});
add('one fictional client has a move waiting for Supervising Principal approval', async (c) => {
  await setupMove(c);
  c.first = c.client;
  c.firstId = c.changeId;
});
add(
  'another fictional client has a move waiting for Tax Operations approval after Supervising Principal approval',
  async (c) => {
    await setupMove(c, 1, true);
    c.second = c.client;
  },
);
add('no other clients have pending moves', async (c) => {
  const clients = (await get(c, '/api/clients')).clients;
  c.assert(clients.filter((x) => x.pendingChangeStatus).length === 2, 'Other pending moves exist');
});
add('an Advisor submits a valid address in a different state', submitUI);
add('an Advisor submits a different valid address in the same state', async (c) => {
  c.proposed.state = c.old.state;
  await submitUI(c);
});
add('the named Supervising Principal demo reviewer approves the move', (c) =>
  approveUI(c, 'SUPERVISING_PRINCIPAL'),
);
add('the Tax Operations reviewer approves the move', (c) => approveUI(c, 'TAX_OPERATIONS'));
add('the Tax Operations reviewer approves the move and opens the client list', async (c) => {
  await approveUI(c, 'TAX_OPERATIONS');
  await open(c, 'TAX_OPERATIONS', '/clients');
});
add(['an Operations user attempts to approve the move through the API'], (c) =>
  attempt(c, actor('OPERATIONS')),
);
add(
  [
    'the Supervising Principal attempts to approve the move again through the API',
    'a Supervising Principal attempts to approve the move through the API',
  ],
  (c) => attempt(c, actor('SUPERVISING_PRINCIPAL')),
);
add('an Advisor attempts to approve the move through the API', (c) => attempt(c, actor('ADVISOR')));
add(
  [
    'a Tax Operations reviewer attempts to approve the move through the API',
    'a Tax Operations reviewer attempts to approve the move again through the API',
  ],
  (c) => attempt(c, actor('TAX_OPERATIONS')),
);
add(
  'the first reviewer attempts to approve the move through the API while acting as Tax Operations',
  (c) => attempt(c, { role: 'TAX_OPERATIONS', name: actors.SUPERVISING_PRINCIPAL }),
);
add('an Advisor attempts to submit another address change through the API', async (c) => {
  c.before = await change(c);
  c.response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: actor('ADVISOR'),
    proposedAddress: { ...c.proposed, line1: '456 Other Street' },
  });
});
add(['the approval is refused', 'the second address change is refused'], async (c) =>
  c.assert(c.response.status() >= 400 && c.response.status() < 500, 'Request should be refused'),
);
add('the approval is refused with an explanation', async (c) => {
  c.assert(c.response.status() >= 400 && c.response.status() < 500, 'Approval should be refused');
  const data = await c.response.json();
  c.assert(!!data.error?.message, 'Refusal should explain why');
});
add('no approval entry is added to the change history', async (c) => {
  const after = (await change(c)).history.filter((x) => x.action === 'Approved');
  const before = c.before.filter((x) => x.action === 'Approved');
  c.assert(JSON.stringify(after) === JSON.stringify(before), 'Approval history changed');
});
add(['the move remains pending', 'the original move remains open'], async (c) =>
  c.assert((await change(c)).status.startsWith('PENDING_'), 'Move should remain pending'),
);
add('the move waits for Supervising Principal approval', async (c) =>
  c.assert(
    (await change(c)).status === 'PENDING_PRINCIPAL_APPROVAL',
    'Move should wait for Principal',
  ),
);
add('the move remains open and waits for Tax Operations approval', async (c) =>
  c.assert(
    (await change(c)).status === 'PENDING_TAX_APPROVAL',
    'Move should wait for Tax Operations',
  ),
);
add('the current mailing address remains effective', async (c) =>
  c.assert(
    JSON.stringify((await view(c)).client.effectiveAddress) === JSON.stringify(c.old),
    'Current address changed',
  ),
);
add('the effective mailing address remains unchanged', async (c) =>
  c.assert(
    JSON.stringify((await view(c)).client.effectiveAddress) === JSON.stringify(c.proposed),
    'Effective address changed',
  ),
);
add('the new mailing address becomes effective immediately', async (c) =>
  c.assert(
    JSON.stringify((await view(c)).client.effectiveAddress) === JSON.stringify(c.proposed),
    'New address not effective',
  ),
);
add('the change does not require approval', async (c) => {
  const x = await change(c);
  c.assert(
    x.status === 'EFFECTIVE' && !x.history.some((e) => e.action === 'Approved'),
    'Approval required',
  );
});
add('no effective time is recorded for the move', async (c) => {
  const x = await change(c);
  c.assert(
    !x.effectiveAt && !x.history.some((e) => e.action === 'Address effective'),
    'Effective time recorded prematurely',
  );
});
add("the change history records the reviewer's name, role and approval time", async (c) => {
  const x = (await change(c)).history.find((e) => e.action === 'Approved');
  c.assert(
    x?.actor === actors.SUPERVISING_PRINCIPAL && x.role === 'SUPERVISING_PRINCIPAL' && !!x.at,
    'Principal approval history incomplete',
  );
  await checkText(
    c,
    history(c),
    /Priya Shah[\s\S]*Supervising Principal/i,
    'Principal missing from displayed history',
  );
});
add(
  'the change and client page show that Tax Operations must review and approve next',
  async (c) => {
    await checkText(
      c,
      card(c).locator('.docs'),
      /Tax Operations.*approval/i,
      'Next approval missing from change',
    );
    await checkText(
      c,
      c.page.locator('main'),
      /Tax Operations/i,
      'Next approval missing from client page',
    );
  },
);
add(
  'the change shows the State tax residency certification and State withholding election form as flagged documents',
  async (c) => {
    const docs = card(c).locator('.docs');
    await checkText(c, docs, /State tax residency certification/i, 'Residency document missing');
    await checkText(c, docs, /State withholding election form/i, 'Withholding document missing');
  },
);
add('the application is open without signing in', async (c) => c.page.goto(url(c, '/clients')));
add('a user selects Tax Operations in the acting role picker', async (c) =>
  c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption('TAX_OPERATIONS'),
);
add('Tax Operations is a separate choice from Operations and Supervising Principal', async (c) => {
  const opts = await c.page
    .getByRole('combobox', { name: 'Acting as', exact: true })
    .locator('option')
    .allTextContents();
  c.assert(
    ['Tax Operations', 'Operations', 'Supervising Principal'].every((x) => opts.includes(x)),
    'Role choices missing',
  );
});
add('the top bar shows the named Tax Operations demo reviewer', (c) =>
  checkText(c, c.page.locator('.topbar .user-chip'), /Jordan Lee/i, 'Tax reviewer missing'),
);
add('the reviewer is distinct from the Supervising Principal demo reviewer', async (c) => {
  const tax = await c.page.locator('.topbar .user-chip').innerText();
  await c.page
    .getByRole('combobox', { name: 'Acting as', exact: true })
    .selectOption('SUPERVISING_PRINCIPAL');
  const principal = await c.page.locator('.topbar .user-chip').innerText();
  c.assert(tax !== principal, 'Reviewers must differ');
});
add('no identity verification is required', async (c) => {
  c.assert(
    (await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).isVisible()) &&
      !(await c.page.getByRole('dialog').count()),
    'Identity verification required',
  );
});
add('the Tax Operations demo reviewer is different from the first reviewer', async (c) => {
  const first = (await change(c)).history.find((e) => e.action === 'Approved');
  c.assert(first?.actor !== actors.TAX_OPERATIONS, 'Reviewers must differ');
});
add('a Tax Operations reviewer opens the client page', (c) => open(c, 'TAX_OPERATIONS'));
add('a Supervising Principal opens the client page', (c) => open(c, 'SUPERVISING_PRINCIPAL'));
add('an Advisor opens the client page', (c) => open(c));
add('the change shows the old and proposed addresses', async (c) => {
  const diff = card(c).locator('.diff');
  await checkText(c, diff, new RegExp(c.old.line1), 'Old address missing');
  await checkText(c, diff, new RegExp(c.proposed.line1), 'Proposed address missing');
});
add('the reviewer can see these details before giving final approval', async (c) => {
  const x = await change(c);
  c.assert(x.status === 'PENDING_TAX_APPROVAL', 'Final approval already given');
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).waitFor();
});
add(
  [
    'the proposed mailing address becomes effective and is shown as effective',
    'the client page shows the proposed address as the current mailing address',
  ],
  async (c) => {
    c.assert(
      JSON.stringify((await view(c)).client.effectiveAddress) === JSON.stringify(c.proposed),
      'Proposed address not effective',
    );
    await checkText(c, addressCard(c), new RegExp(c.proposed.line1), 'New address not shown');
  },
);
add(
  "the change history retains the Supervising Principal and Tax Operations approvals in that order, each with the reviewer's name, role and approval time",
  async (c) => {
    const a = (await change(c)).history.filter((e) => e.action === 'Approved');
    c.assert(
      a.length === 2 &&
        a[0].actor === actors.SUPERVISING_PRINCIPAL &&
        a[0].role === 'SUPERVISING_PRINCIPAL' &&
        !!a[0].at &&
        a[1].actor === actors.TAX_OPERATIONS &&
        a[1].role === 'TAX_OPERATIONS' &&
        !!a[1].at,
      'Approval history incomplete or out of order',
    );
    await checkText(
      c,
      history(c),
      /Priya Shah[\s\S]*Supervising Principal[\s\S]*Jordan Lee[\s\S]*Tax Operations/i,
      'Displayed approvals missing or out of order',
    );
  },
);
add(
  'the change history retains the old and new addresses, the effective time and who made the change',
  async (c) => {
    const x = await change(c);
    const effective = x.history.find((e) => e.action === 'Address effective');
    c.assert(
      JSON.stringify(x.previousAddress) === JSON.stringify(c.old) &&
        JSON.stringify(x.proposedAddress) === JSON.stringify(c.proposed) &&
        !!effective?.at &&
        x.requestedBy === actors.ADVISOR,
      'Change history details incomplete',
    );
    await checkText(
      c,
      history(c),
      new RegExp(c.old.line1 + '[\\s\\S]*' + c.proposed.line1),
      'Addresses missing from history',
    );
  },
);
add('the earlier history entries remain unchanged', async (c) => {
  const after = (await change(c)).history;
  c.assert(
    JSON.stringify(after.slice(0, c.before.length)) === JSON.stringify(c.before),
    'Earlier history changed',
  );
});
add('an Advisor selects a different state in the address change form', async (c) => {
  await open(c);
  await c.page
    .getByRole('region', { name: 'Change mailing address', exact: true })
    .getByLabel('State', { exact: true })
    .selectOption(c.proposed.state);
});
add(
  'the hint says the move needs Supervising Principal approval followed by Tax Operations approval',
  (c) =>
    checkText(
      c,
      c.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .locator('.route-hint'),
      /Supervising Principal[\s\S]*Tax Operations/i,
      'Both approvals should be described in order',
    ),
);
add('the progress steps show both approval stages in order', (c) =>
  checkText(
    c,
    progress(c),
    /Supervising Principal[\s\S]*Tax Operations/i,
    'Approval stages missing or out of order',
  ),
);
add(
  [
    'Supervising Principal approval is the current stage',
    'the progress steps identify Supervising Principal approval as the current stage',
  ],
  (c) => current(c, 'Supervising Principal'),
);
add(
  [
    'Tax Operations approval is the current stage',
    'the progress steps identify Tax Operations approval as the current stage',
  ],
  (c) => current(c, 'Tax Operations'),
);
add('the approval prompt identifies the Supervising Principal as the role needed', (c) =>
  checkText(c, card(c).locator('.approval'), /Supervising Principal/i, 'Principal prompt missing'),
);
add('the approval prompt identifies Tax Operations as the role needed', (c) =>
  checkText(c, card(c).locator('.approval'), /Tax Operations/i, 'Tax prompt missing'),
);
add('the page does not say that the move needs the Tax Operations reviewer', async (c) =>
  c.assert(
    !/needs you|waiting for you/i.test(await progress(c).innerText()),
    'Wrong reviewer told they are needed',
  ),
);
add('the page does not say that the move needs the Supervising Principal', async (c) =>
  c.assert(
    !/needs you|waiting for you/i.test(await progress(c).innerText()),
    'Wrong reviewer told they are needed',
  ),
);
add('the page explains why approval is unavailable', (c) =>
  checkText(
    c,
    card(c).locator('.approval'),
    /waiting|cannot|switch|requires/i,
    'Missing explanation',
  ),
);
add('an Advisor opens the client list', (c) => open(c, 'ADVISOR', '/clients'));
add('a Supervising Principal opens the client list', (c) =>
  open(c, 'SUPERVISING_PRINCIPAL', '/clients'),
);
add('a Tax Operations reviewer opens the client list', (c) =>
  open(c, 'TAX_OPERATIONS', '/clients'),
);
add('an Advisor opens the client list and selects the To approve filter', async (c) => {
  await open(c, 'ADVISOR', '/clients');
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button')
    .filter({ hasText: 'To approve' })
    .click();
});
add('the first client is shown as waiting for the Supervising Principal', (c) =>
  checkText(c, row(c, c.first), /Supervising Principal/i, 'First stage missing'),
);
add('the second client is shown as waiting for Tax Operations', (c) =>
  checkText(c, row(c, c.second), /Tax Operations/i, 'Second stage missing'),
);
add('a caller requests the client list through the API', async (c) => {
  c.list = (await get(c, '/api/clients')).clients;
});
add("the first client's list data identifies the Supervising Principal approval stage", async (c) =>
  c.assert(
    c.list.find((x) => x.id === c.first.id)?.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL',
    'First stage missing from API',
  ),
);
add("the second client's list data identifies the Tax Operations approval stage", async (c) =>
  c.assert(
    c.list.find((x) => x.id === c.second.id)?.pendingChangeStatus === 'PENDING_TAX_APPROVAL',
    'Second stage missing from API',
  ),
);
const summary = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
add('the pending count includes both moves', (c) =>
  checkText(c, summary(c).locator('.figure'), /2/, 'Pending count should include both'),
);
add(
  [
    'the summary notes and subtitle include both moves',
    'the pending count, summary notes and subtitle include both moves',
  ],
  async (c) => {
    await checkText(c, summary(c).locator('.figure'), /2/, 'Count missing');
    await checkText(c, summary(c).locator('.stat-note'), /2/, 'Summary missing both');
    await checkText(c, c.page.locator('.page-hd .subtitle'), /2/, 'Subtitle missing both');
  },
);
add('the filtered list shows both clients', async (c) => {
  await row(c, c.first).waitFor();
  await row(c, c.second).waitFor();
});
add('the summary does not say either move is waiting for the Advisor', async (c) =>
  c.assert(
    !/waiting for you/i.test(await summary(c).innerText()),
    'Advisor should not be waiting reviewer',
  ),
);
add(
  'the list identifies the Supervising Principal stage as waiting for the current reviewer',
  (c) =>
    checkText(c, row(c, c.first), /waiting for you/i, 'Principal stage not assigned to reviewer'),
);
add(
  'the list does not identify the Tax Operations stage as waiting for the current reviewer',
  async (c) =>
    c.assert(
      !/waiting for you/i.test(await row(c, c.second).innerText()),
      'Wrong stage assigned to reviewer',
    ),
);
add('the list identifies the Tax Operations stage as waiting for the current reviewer', (c) =>
  checkText(c, row(c, c.second), /waiting for you/i, 'Tax stage not assigned to reviewer'),
);
add(
  'the list does not identify the Supervising Principal stage as waiting for the current reviewer',
  async (c) =>
    c.assert(
      !/waiting for you/i.test(await row(c, c.first).innerText()),
      'Wrong stage assigned to reviewer',
    ),
);
add('the move is no longer included in the pending count', async (c) => {
  const clients = (await get(c, '/api/clients')).clients;
  c.assert(!clients.find((x) => x.id === c.client.id)?.pendingChangeStatus, 'Move still pending');
  await checkText(
    c,
    summary(c).locator('.figure'),
    new RegExp(`^${clients.filter((x) => x.pendingChangeStatus).length}$`),
    'Pending count incorrect',
  );
});
add('the client is not shown by the To approve filter because of that move', async (c) => {
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button')
    .filter({ hasText: 'To approve' })
    .click();
  c.assert((await row(c, c.client).count()) === 0, 'Effective move still in filter');
});
add("the move's history remains on the client page", async (c) => {
  await open(c, 'TAX_OPERATIONS');
  await history(c).waitFor();
  await checkText(c, history(c), /Approved/i, 'Approval history missing');
});
add(
  'the change shows Supervising Principal approval as next beside the flagged tax documents',
  (c) =>
    checkText(
      c,
      card(c).locator('.docs'),
      /Supervising Principal[\s\S]*State tax residency certification[\s\S]*State withholding election form/i,
      'Next approval or flagged documents missing',
    ),
);
add('the change shows Tax Operations approval as next beside the flagged tax documents', (c) =>
  checkText(
    c,
    card(c).locator('.docs'),
    /Tax Operations[\s\S]*State tax residency certification[\s\S]*State withholding election form/i,
    'Next approval or flagged documents missing',
  ),
);
add('the mailing address card shows the current address and a pending note', async (c) => {
  await checkText(c, addressCard(c), new RegExp(c.old.line1), 'Current address missing');
  await checkText(c, addressCard(c), /waiting|pending/i, 'Pending note missing');
});
export default entries;
