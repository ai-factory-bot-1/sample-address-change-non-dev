/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Chen', role: 'TAX_OPERATIONS' };
const ops = { name: 'Sam Rivera', role: 'OPERATIONS' };
const original = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const proposed = { line1: '123 Test Avenue', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '99 Test Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const entries = [];
const step = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
const api = async (c, method, path, data) => {
  const r = await c.page.request.fetch(c.baseUrl + '/api' + path, {
    method,
    ...(data ? { data } : {}),
  });
  const body = await r.json();
  return { status: r.status(), body };
};
const setup = (c) => {
  c.id = 'C-1001';
  c.name = 'Jordan Lee';
  c.original = original;
  c.proposed = proposed;
};
const propose = async (c, id = c.id, address = c.proposed) => {
  const r = await api(c, 'POST', `/clients/${id}/address-changes`, {
    actor: advisor,
    proposedAddress: address,
  });
  if (r.status !== 201) throw new Error('Setup proposal failed: ' + JSON.stringify(r.body));
  return r.body.addressChanges[0].id;
};
const approve = async (c, actor, id = c.change) =>
  api(c, 'POST', `/address-changes/${id}/approve`, { actor });
const setupMove = async (c, stage) => {
  setup(c);
  c.change = await propose(c);
  if (stage > 0) {
    const r = await approve(c, principal);
    if (r.status !== 200) throw new Error(JSON.stringify(r.body));
  }
  if (stage > 1) {
    const r = await approve(c, tax);
    if (r.status !== 200) throw new Error(JSON.stringify(r.body));
  }
};
const open = async (c, role = 'ADVISOR') => {
  await c.page.goto(c.baseUrl + `/clients/${c.id}`);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  await c.page.getByRole('heading', { name: c.name, exact: true }).waitFor();
};
const select = async (c, role) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.change}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const mailing = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const ensureCard = async (c) => {
  if (!(await card(c).count())) await open(c);
  await card(c).waitFor();
};
const textCheck = async (c, loc, re, msg) => {
  const t = await loc.innerText();
  c.assert(re.test(t), msg + ': ' + t);
};
const status = async (c, stage) => {
  await ensureCard(c);
  await textCheck(
    c,
    card(c).locator('.badge'),
    stage === 'principal' ? /awaiting.*supervising principal/i : /awaiting.*tax operations/i,
    'Wrong approval stage',
  );
};
const effective = async (c, address) => {
  await mailing(c).waitFor();
  c.assert(
    (await mailing(c).getByTestId('effective-address').innerText()) === fmt(address),
    'Wrong effective address',
  );
};
const docs = async (c) => {
  await ensureCard(c);
  const items = await card(c).locator('.doc-list li').allTextContents();
  c.assert(
    items.some((x) => /state tax residency certification/i.test(x)) &&
      items.some((x) => /state withholding election form/i.test(x)),
    'Flagged tax documents missing',
  );
};
const getClient = async (c) => {
  c.response = await api(c, 'GET', `/clients/${c.id}`);
};
const uiApprove = async (c, role) => {
  await open(c, role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
};
const list = async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await select(c, 'ADVISOR');
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  await c.page.locator('.summary').waitFor();
};
const row = (c, name) =>
  c.page.getByRole('row').filter({ has: c.page.getByRole('link', { name, exact: true }) });
const stat = (c) =>
  c.page
    .locator('.stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const counts = async (c) => ({
  summary: Number(await stat(c).locator('.figure').innerText()),
  subtitle: Number((await c.page.locator('.subtitle').innerText()).match(/^\d+/)?.[0] || 0),
  filter: Number(
    await c.page
      .locator('.segment-count')
      .first()
      .textContent()
      .catch(() => '0'),
  ),
});
const filter = async (c) => {
  await list(c);
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .click();
};
const submitUI = async (c, address) => {
  await open(c);
  const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await form.getByLabel('Street address', { exact: true }).fill(address.line1);
  await form.getByLabel('City', { exact: true }).fill(address.city);
  await form.getByLabel('State', { exact: true }).selectOption(address.state);
  await form.getByLabel('ZIP code', { exact: true }).fill(address.postalCode);
  const [r] = await Promise.all([
    c.page.waitForResponse(
      (r) => r.url().includes('/address-changes') && r.request().method() === 'POST',
    ),
    form.getByRole('button', { name: 'Submit address change', exact: true }).click(),
  ]);
  const b = await r.json();
  c.change = b.addressChanges?.[0]?.id;
};
const historyEvent = async (c, action, actor, role) => {
  const h = history(c);
  await h.waitFor();
  const item = h
    .locator('li')
    .filter({ has: c.page.getByText(action, { exact: true }) })
    .filter({ hasText: actor });
  const n = await item.count();
  c.assert(n === 1, `Missing ${action} event for ${actor}`);
  if (!n) return;
  const t = await item.first().innerText();
  c.assert(
    t.includes(role) && !!(await item.first().locator('time').getAttribute('datetime')),
    'History event missing role or time',
  );
};

step('A synthetic client has a current mailing address and no pending address change', async (c) =>
  setup(c),
);
step('A synthetic client has a move waiting for Supervising Principal approval', async (c) =>
  setupMove(c, 0),
);
step(
  'A synthetic client has a move waiting for Tax Operations approval after a Supervising Principal approved it',
  async (c) => setupMove(c, 1),
);
step(
  'A synthetic client has an out-of-state address change made effective after both approvals',
  async (c) => setupMove(c, 2),
);
step('An Advisor submits a valid address in another state for the client', async (c) =>
  submitUI(c, proposed),
);
step('An Advisor submits a different valid address in the same state for the client', async (c) => {
  c.proposed = same;
  await submitUI(c, same);
});
step(
  'An Advisor submits a different valid address in the same state for the client through the API',
  async (c) => {
    c.proposed = same;
    c.change = await propose(c);
  },
);
step('The change is waiting for Supervising Principal approval', async (c) =>
  status(c, 'principal'),
);
step(
  [
    'The move is waiting for Tax Operations approval',
    'The page shows that the move is waiting for Tax Operations',
  ],
  async (c) => status(c, 'tax'),
);
step(
  [
    'The change shows the state tax residency certification and state withholding election form as flagged',
    'The state tax residency certification and state withholding election form remain flagged',
    'The move shows the state tax residency certification and state withholding election form as flagged',
    'The state tax residency certification and state withholding election form are visible',
  ],
  docs,
);
step("The client's current mailing address remains unchanged", async (c) => {
  await ensureCard(c);
  await effective(c, c.original);
});
step(
  [
    "The client's mailing address is the proposed address",
    "The new address is the client's effective mailing address",
    'The new mailing address is effective',
  ],
  async (c) => {
    await ensureCard(c);
    await effective(c, c.proposed);
  },
);
step('A Supervising Principal approves the move', async (c) => {
  const r = await approve(c, principal);
  if (r.status !== 200) throw new Error(JSON.stringify(r.body));
});
step(
  'A Tax Operations reviewer with a different name from the Principal approves the move',
  async (c) => {
    const r = await approve(c, tax);
    if (r.status !== 200) throw new Error(JSON.stringify(r.body));
  },
);
step(
  'The change card shows the request entry, requester, request time, previous address and proposed address',
  async (c) => {
    await open(c);
    await historyEvent(c, 'Address change requested', advisor.name, 'Advisor');
    c.requestSnapshot = await card(c).locator('.meta').first().innerText();
    c.diffSnapshot = await card(c).locator('.diff').innerText();
    c.assert(
      c.diffSnapshot.includes(fmt(original)) && c.diffSnapshot.includes(fmt(proposed)),
      'Addresses missing',
    );
  },
);
step(
  'The request entry, requester, request time, previous address and proposed address remain visible and unchanged',
  async (c) => {
    await open(c);
    await historyEvent(c, 'Address change requested', advisor.name, 'Advisor');
    c.assert(
      (await card(c).locator('.meta').first().innerText()) === c.requestSnapshot &&
        (await card(c).locator('.diff').innerText()) === c.diffSnapshot,
      'Request changed',
    );
  },
);
step(
  [
    "The change history shows the Principal's approval with the approver's name, role and approval time",
    "The card shows the Principal approver's name, role and approval time",
  ],
  async (c) => {
    // Approvals above may be made through the API while the page is already open.
    await open(c);
    await historyEvent(c, 'Approved', principal.name, 'Supervising Principal');
  },
);
step(
  [
    "The change history shows both approvers' names, roles and approval times",
    "The change card shows both approvers' names, roles and approval times",
  ],
  async (c) => {
    await open(c);
    await historyEvent(c, 'Approved', principal.name, 'Supervising Principal');
    await historyEvent(c, 'Approved', tax.name, 'Tax Operations');
  },
);
step(
  'The change history shows when the address took effect, the previous address, the new address and the requester',
  async (c) => {
    await ensureCard(c);
    await historyEvent(c, 'Address effective', 'System', 'System');
    await historyEvent(c, 'Address change requested', advisor.name, 'Advisor');
    const t = await card(c).locator('.diff').innerText();
    c.assert(t.includes(fmt(original)) && t.includes(fmt(proposed)), 'History addresses missing');
  },
);
const reqApproval = (patterns, actor) =>
  step(patterns, async (c) => {
    c.response = await approve(c, actor);
  });
reqApproval('An Advisor requests approval of the move through the API', advisor);
reqApproval(
  [
    'The Supervising Principal requests approval of the move again through the API',
    'A Supervising Principal requests approval of the change through the API',
  ],
  principal,
);
reqApproval(
  [
    'A Tax Operations reviewer requests approval of the move through the API',
    'A Tax Operations reviewer requests approval of the change through the API',
    'A Tax Operations reviewer with a different name from the Principal requests approval through the API',
  ],
  tax,
);
reqApproval('An Operations user requests approval of the move through the API', ops);
reqApproval(
  "A Tax Operations reviewer using the Principal approver's name requests approval through the API",
  { ...tax, name: principal.name },
);
const refusal = (patterns, re) =>
  step(patterns, async (c) => {
    c.assert(
      c.response.status >= 400 && re.test(c.response.body.error?.message || ''),
      'Expected refusal with explanation',
    );
  });
refusal(
  [
    'The API refuses the approval and explains that Supervising Principal approval is required',
    'The API refuses the approval and explains that Principal approval is needed first',
  ],
  /supervising principal/i,
);
refusal('The API refuses the approval and explains why', /.+/);
refusal(
  [
    'The API refuses the approval and explains that the change is no longer waiting for approval',
    'The API refuses the approval and explains that the change is already effective',
  ],
  /not waiting|already effective|no longer/i,
);
refusal(
  'The API refuses the approval and identifies Tax Operations as the required role',
  /tax operations/i,
);
refusal(
  'The API refuses the approval and explains that the reviewer must have a different name',
  /different/i,
);
refusal(['The API refuses the approval', 'The API refuses the second change'], /.+/);
step('The error message contains no client name, address or email', async (c) => {
  const m = c.response.body.error?.message || '';
  c.assert(
    ![c.name, 'jordan.lee@example.com', original.line1, proposed.line1].some((x) => m.includes(x)),
    'Error exposes personal data',
  );
});
step(
  [
    'The Advisor requests the client through the API',
    'The Supervising Principal requests the client through the API',
    'The Tax Operations reviewer requests the client through the API',
    'The Operations user requests the client through the API',
  ],
  getClient,
);
const checkResponse = (patterns, st, addr) =>
  step(patterns, async (c) => {
    const b = c.response.body;
    c.assert(
      b.addressChanges?.some((x) => x.id === c.change && x.status === st) &&
        JSON.stringify(b.client?.effectiveAddress) === JSON.stringify(addr),
      'Wrong client state',
    );
  });
checkResponse(
  'The response shows the move still waiting for Supervising Principal approval and the current mailing address unchanged',
  'PENDING_PRINCIPAL_APPROVAL',
  original,
);
checkResponse(
  'The response shows the move still waiting for Tax Operations approval and the current mailing address unchanged',
  'PENDING_TAX_OPERATIONS_APPROVAL',
  original,
);
checkResponse(
  'The response shows the change still effective and the mailing address unchanged',
  'EFFECTIVE',
  proposed,
);
step('The API accepts the approval and shows the new mailing address as effective', async (c) => {
  c.assert(
    c.response.status === 200 &&
      JSON.stringify(c.response.body.client?.effectiveAddress) === JSON.stringify(proposed) &&
      c.response.body.addressChanges?.some((x) => x.id === c.change && x.status === 'EFFECTIVE'),
    'Approval not effective',
  );
});
step('An Advisor requests another address change for the client through the API', async (c) => {
  c.response = await api(c, 'POST', `/clients/${c.id}/address-changes`, {
    actor: advisor,
    proposedAddress: { ...proposed, line1: '456 Other Street' },
  });
});
step('The original move remains waiting for Supervising Principal approval', async (c) => {
  await getClient(c);
  c.assert(
    c.response.body.addressChanges.find((x) => x.id === c.change)?.status ===
      'PENDING_PRINCIPAL_APPROVAL',
    'Original stage changed',
  );
});
step('The original move remains waiting for Tax Operations approval', async (c) => {
  await getClient(c);
  c.assert(
    c.response.body.addressChanges.find((x) => x.id === c.change)?.status ===
      'PENDING_TAX_OPERATIONS_APPROVAL',
    'Original stage changed',
  );
});
step('The change has no flagged documents or approval steps', async (c) => {
  await ensureCard(c);
  c.assert(
    (await card(c).locator('.doc-list li').count()) === 0 &&
      (await card(c)
        .locator('.steps .step-label')
        .filter({ hasText: /approval/i })
        .count()) === 0,
    'Unexpected documents or approval steps',
  );
});
step(
  [
    'The Advisor opens the Clients list and selects the To approve filter',
    'The Advisor opens the Clients list and selects the To approve filter',
  ],
  filter,
);
step('The client is absent from the filtered list', async (c) => {
  await c.page.locator('.table-card').waitFor();
  c.assert((await row(c, c.name).count()) === 0, 'Client still listed');
});
step('The client page is open as Supervising Principal', async (c) =>
  open(c, 'SUPERVISING_PRINCIPAL'),
);
step('The Supervising Principal opens the Acting as picker', async (c) =>
  c.page.getByLabel('Acting as', { exact: true }).focus(),
);
step('The picker offers Tax Operations separately from Operations', async (c) => {
  const p = c.page.getByLabel('Acting as', { exact: true });
  c.assert(
    (await p.getByRole('option', { name: 'Tax Operations', exact: true }).count()) === 1 &&
      (await p.getByRole('option', { name: 'Operations', exact: true }).count()) === 1,
    'Roles missing',
  );
});
step(
  ['The user selects Tax Operations', 'The user selects Tax Operations in the Acting as picker'],
  async (c) => select(c, 'TAX_OPERATIONS'),
);
step('The user selects Operations in the Acting as picker', async (c) => select(c, 'OPERATIONS'));
step('The user selects Supervising Principal in the Acting as picker', async (c) =>
  select(c, 'SUPERVISING_PRINCIPAL'),
);
step(
  "The user chip shows a Tax Operations reviewer name different from the Principal's name",
  async (c) => {
    const t = await c.page.locator('.user-chip .user-name').innerText();
    c.assert(t === tax.name && t !== principal.name, 'Wrong reviewer');
  },
);
step(
  [
    'The Tax Operations approval action is available without reloading',
    'The Tax Operations approval action is available',
  ],
  async (c) => {
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).waitFor();
  },
);
step(
  ['The Tax Operations approval action is not available', 'The approval action is not available'],
  async (c) => {
    await ensureCard(c);
    c.assert(
      (await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count()) === 0,
      'Approval action available',
    );
  },
);
step('The Tax Operations user reloads the page', async (c) => c.page.reload());
step('Tax Operations is still selected and the reviewer name is shown', async (c) => {
  c.assert(
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS' &&
      (await c.page.locator('.user-chip .user-name').innerText()) === tax.name,
    'Role not retained',
  );
});
step('A synthetic applicant has an application waiting for Operations approval', async (c) => {
  c.application = 'APP-1';
});
step(
  'A Tax Operations reviewer requests approval of the application through the API',
  async (c) => {
    c.response = await api(c, 'POST', `/applications/${c.application}/approve`, { actor: tax });
  },
);
step('The Tax Operations reviewer opens the application', async (c) => {
  await c.page.goto(c.baseUrl + `/applications/${c.application}`);
  await select(c, 'TAX_OPERATIONS');
});
step('The application is still waiting for approval', async (c) => {
  await textCheck(c, c.page.locator('.profile .badge'), /awaiting approval/i, 'Application status');
});
step('A Tax Operations user opens the client page', async (c) => open(c, 'TAX_OPERATIONS'));
step('An Advisor opens the client page', async (c) => open(c));
step('A Supervising Principal opens the client page', async (c) =>
  open(c, 'SUPERVISING_PRINCIPAL'),
);
step('A Supervising Principal approves the move on the client page', async (c) =>
  uiApprove(c, 'SUPERVISING_PRINCIPAL'),
);
step('The Tax Operations user approves the move', async (c) => {
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
});
step(
  'The change card shows Supervising Principal approval followed by Tax Operations approval',
  async (c) => {
    const labels = await card(c).locator('.steps .step-label').allTextContents();
    c.assert(
      labels.indexOf('Supervising Principal approval') >= 0 &&
        labels.indexOf('Tax Operations approval') >
          labels.indexOf('Supervising Principal approval'),
      'Wrong approval order',
    );
  },
);
step('Supervising Principal approval is the current step', async (c) =>
  textCheck(
    c,
    card(c).locator('.steps [aria-current="step"] .step-label'),
    /supervising principal/i,
    'Wrong current step',
  ),
);
step('Tax Operations approval is the current step', async (c) =>
  textCheck(
    c,
    card(c).locator('.steps [aria-current="step"] .step-label'),
    /tax operations/i,
    'Wrong current step',
  ),
);
step('The proposed address is shown separately from the current mailing address', async (c) => {
  await effective(c, original);
  await textCheck(
    c,
    card(c).locator('.diff-new dd'),
    new RegExp(proposed.line1),
    'Proposed address missing',
  );
});
step(
  'The mailing address card shows the current address and a note that approval is pending',
  async (c) => {
    await effective(c, original);
    await textCheck(
      c,
      mailing(c).locator('.pending-note'),
      /waiting.*approval/i,
      'Pending note missing',
    );
  },
);
step('The notice and toast say that Tax Operations is next', async (c) => {
  await textCheck(c, c.page.locator('main .notice').first(), /tax operations/i, 'Notice');
  await textCheck(c, c.page.locator('.toast').first(), /tax operations/i, 'Toast');
});
step('The notice and toast say that the new address is effective', async (c) => {
  await textCheck(c, c.page.locator('main .notice').first(), /new address.*effective/i, 'Notice');
  await textCheck(c, c.page.locator('.toast').first(), /new address.*effective/i, 'Toast');
});
step('A caller requests the client list through the API', async (c) => {
  c.response = await api(c, 'GET', '/clients');
});
step("The client's entry reports that Supervising Principal approval is pending", async (c) =>
  c.assert(
    c.response.body.clients.find((x) => x.id === c.id)?.pendingChangeStatus ===
      'PENDING_PRINCIPAL_APPROVAL',
    'Wrong list status',
  ),
);
step("The client's entry reports that Tax Operations approval is pending", async (c) =>
  c.assert(
    c.response.body.clients.find((x) => x.id === c.id)?.pendingChangeStatus ===
      'PENDING_TAX_OPERATIONS_APPROVAL',
    'Wrong list status',
  ),
);
step("The client's entry has no pending change status", async (c) =>
  c.assert(
    !c.response.body.clients.find((x) => x.id === c.id)?.pendingChangeStatus,
    'Pending status remains',
  ),
);
step('A Supervising Principal approves the move through the API', async (c) => {
  c.response = await approve(c, principal);
});
step(
  'A Tax Operations reviewer with a different name from the Principal approves the move through the API',
  async (c) => {
    c.response = await approve(c, tax);
  },
);
step('One synthetic client has a move waiting for Supervising Principal approval', async (c) => {
  await setupMove(c, 0);
  c.first = { id: c.id, name: c.name, change: c.change };
});
step(
  'Another synthetic client has a move waiting for Tax Operations approval after a Supervising Principal approved it',
  async (c) => {
    const id = 'C-1003';
    const ch = await propose(c, id);
    const r = await approve(c, principal, ch);
    if (r.status !== 200) throw new Error(JSON.stringify(r.body));
    c.second = { id, name: 'Daniel Kim', change: ch };
  },
);
step(
  'Two synthetic clients each have a current mailing address and no pending address change',
  async (c) => {
    setup(c);
    c.first = { id: c.id, name: c.name };
    c.second = { id: 'C-1003', name: 'Daniel Kim' };
  },
);
step(
  [
    'The Clients list summary count and subtitle count of changes to approve are shown to an Advisor',
    'The To approve count is shown on the Clients list to an Advisor',
  ],
  async (c) => {
    await list(c);
    c.baseline = await counts(c);
  },
);
step('The Advisor submits an out-of-state move for each client', async (c) => {
  c.first.change = await propose(c, c.first.id);
  c.second.change = await propose(c, c.second.id);
});
step('A Supervising Principal approves one of the moves', async (c) => {
  const r = await approve(c, principal, c.second.change);
  if (r.status !== 200) throw new Error(JSON.stringify(r.body));
});
step(
  'A Tax Operations reviewer with a different name from the Principal approves the move waiting for Tax Operations',
  async (c) => {
    const r = await approve(c, tax, c.second.change);
    if (r.status !== 200) throw new Error(JSON.stringify(r.body));
  },
);
step(['An Advisor opens the Clients list', 'The Advisor opens the Clients list'], list);
const rowStatus = async (c, person, re) =>
  textCheck(c, row(c, person.name).locator('.badge'), re, 'Row status');
step("The first client's row shows that Supervising Principal approval is pending", async (c) =>
  rowStatus(c, c.first, /supervising principal/i),
);
step("The second client's row shows that Tax Operations approval is pending", async (c) =>
  rowStatus(c, c.second, /tax operations/i),
);
step("Both clients' rows show their respective pending approval stages", async (c) => {
  await rowStatus(c, c.first, /supervising principal/i);
  await rowStatus(c, c.second, /tax operations/i);
});
step('The summary note describes the pending approvals correctly for an Advisor', async (c) =>
  textCheck(
    c,
    stat(c).locator('.stat-note'),
    /supervising principal.*tax operations/i,
    'Summary note',
  ),
);
step(
  [
    'The summary note describes the pending approvals correctly for a Supervising Principal',
    'The summary note describes the pending approvals correctly for Tax Operations',
  ],
  async (c) =>
    textCheck(c, stat(c).locator('.stat-note'), /waiting for you.*another role/i, 'Summary note'),
);
const countCheck = (pattern, key, delta) =>
  step(pattern, async (c) => {
    const n = (await counts(c))[key];
    c.assert(n === c.baseline[key] + delta, `Wrong ${key} count: ${n}`);
  });
countCheck('The summary count of changes to approve is higher by two', 'summary', 2);
countCheck('The subtitle count of changes to approve is higher by two', 'subtitle', 2);
countCheck('The summary count of changes to approve is lower by one', 'summary', 1);
countCheck('The subtitle count of changes to approve is lower by one', 'subtitle', 1);
countCheck('The To approve count is higher by two', 'filter', 2);
countCheck('The To approve count is lower by one', 'filter', 1);
step('Both clients are included in the filtered list', async (c) => {
  await row(c, c.first.name).waitFor();
  await row(c, c.second.name).waitFor();
});
step('The client whose move is effective is absent from the filtered list', async (c) => {
  await c.page.locator('.table-card').waitFor();
  c.assert((await row(c, c.second.name).count()) === 0, 'Effective client listed');
});
step(
  'The client waiting for Supervising Principal approval remains in the filtered list',
  async (c) => row(c, c.first.name).waitFor(),
);
step(
  [
    'An Advisor opens global search and searches for the client',
    'The Advisor opens global search again and searches for the client',
  ],
  async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await select(c, 'ADVISOR');
    await c.page.getByRole('button', { name: /^Search/ }).click();
    await c.page
      .getByRole('combobox', { name: 'Search clients and applications', exact: true })
      .fill(c.name);
    await c.page.locator('.palette-title').getByText(c.name, { exact: true }).waitFor();
  },
);
step("The client's result has a pending marker", async (c) => {
  const item = c.page
    .getByRole('option')
    .filter({ has: c.page.locator('.palette-title').getByText(c.name, { exact: true }) });
  c.assert((await item.locator('.dot').count()) === 1, 'Pending marker missing');
});
step("The client's result has no pending marker", async (c) => {
  const item = c.page
    .getByRole('option')
    .filter({ has: c.page.locator('.palette-title').getByText(c.name, { exact: true }) });
  await item.waitFor();
  c.assert((await item.locator('.dot').count()) === 0, 'Pending marker remains');
});
export default entries;
