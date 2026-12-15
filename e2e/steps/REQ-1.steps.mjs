/* eslint-disable -- generated code */
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
const actors = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  principal: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  tax: { name: 'Jordan Lee', role: 'TAX_OPERATIONS' },
  ops: { name: 'Sam Rivera', role: 'OPERATIONS' },
};
const proposed = { line1: '123 Test Avenue', city: 'Albany', state: 'NY', postalCode: '12207' };
const same = { line1: '456 Test Road', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const api = (c, p) => c.baseUrl + '/api' + p;
const get = async (c, p) => (await c.page.request.get(api(c, p))).json();
const post = async (c, p, data) => c.page.request.post(api(c, p), { data });
const init = async (c, id = 'C-1001') => {
  c.id = id;
  const v = await get(c, `/clients/${id}`);
  c.client = v.client;
  c.old = v.client.effectiveAddress;
  c.newAddress = proposed;
};
const setupMove = async (c) => {
  const r = await post(c, `/clients/${c.id}/address-changes`, {
    actor: actors.advisor,
    proposedAddress: proposed,
  });
  const v = await r.json();
  c.changeId = v.addressChanges[0].id;
};
const approveApi = async (c, actor) => {
  c.response = await post(c, `/address-changes/${c.changeId}/approve`, { actor });
};
const select = async (c, role) => {
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(actors[role].role);
};
const profile = async (c, role) => {
  await c.page.goto(c.baseUrl + `/clients/${c.id}`);
  if (role) await select(c, role);
  await c.page.getByRole('region', { name: 'Address changes', exact: true }).waitFor();
};
const list = async (c, role) => {
  await c.page.goto(c.baseUrl + '/clients');
  if (role) await select(c, role);
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  await c.page.locator('.summary').waitFor();
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const row = (c, id = c.id) =>
  c.page
    .locator('tbody tr')
    .filter({
      has: c.page.getByRole('link', {
        name: id === 'C-1001' ? 'Jordan Lee' : 'Maria Gonzalez',
        exact: true,
      }),
    });
const stat = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.locator('dt', { hasText: 'Address changes to approve' }) });
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const checkText = async (c, loc, re, msg) => c.assert(re.test(await loc.innerText()), msg);
const step = (c, label) =>
  card(c)
    .locator('.steps li')
    .filter({ has: c.page.locator('.step-label', { hasText: label }) });
const status = async (c, role) => {
  await profile(c);
  await checkText(c, card(c).locator('.badge'), new RegExp(role, 'i'), 'Wrong approval stage');
};
const uiSubmit = async (c, address) => {
  c.newAddress = address;
  await profile(c, 'advisor');
  const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await form.getByLabel('Street address', { exact: true }).fill(address.line1);
  await form.getByLabel('City', { exact: true }).fill(address.city);
  await form.getByLabel('State', { exact: true }).selectOption(address.state);
  await form.getByLabel('ZIP code', { exact: true }).fill(address.postalCode);
  const response = c.page.waitForResponse(
    (r) => r.url().includes('/address-changes') && r.request().method() === 'POST',
  );
  await form.getByRole('button', { name: 'Submit address change', exact: true }).click();
  const v = await (await response).json();
  c.changeId = v.addressChanges[0].id;
};
const uiApprove = async (c, role) => {
  await profile(c, role);
  const response = c.page.waitForResponse(
    (r) => r.url().includes('/approve') && r.request().method() === 'POST',
  );
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await response;
};
const listApi = async (c) => {
  c.list = (await get(c, '/clients')).clients;
};
const entry = (c) => c.list.find((x) => x.id === c.id);
const noPersonal = (c, text) => {
  for (const s of [
    c.client?.name,
    c.client?.email,
    c.client?.accountNumber,
    c.old?.line1,
    c.newAddress?.line1,
  ].filter(Boolean))
    c.assert(!text.includes(s), 'Personal data exposed');
};
add('the acting role is Supervising Principal', async (c) => {
  await c.page.goto(c.baseUrl);
  await select(c, 'principal');
  c.principalName = await c.page.locator('.topbar .user-name').innerText();
});
add('the user selects Tax Operations in the Acting as picker', async (c) => select(c, 'tax'));
add('the picker also offers Advisor, Supervising Principal and Operations', async (c) => {
  const options = await c.page
    .getByLabel('Acting as', { exact: true })
    .locator('option')
    .allTextContents();
  for (const x of ['Advisor', 'Supervising Principal', 'Operations'])
    c.assert(options.includes(x), 'Missing role ' + x);
});
add(
  'the top bar shows a named Tax Operations reviewer different from the Supervising Principal demo user',
  async (c) => {
    c.taxName = await c.page.locator('.topbar .user-name').innerText();
    c.assert(!!c.taxName && c.taxName !== c.principalName, 'Reviewer must be distinct');
  },
);
add('the user reloads the application', async (c) => c.page.reload());
add('Tax Operations is selected', async (c) =>
  c.assert(
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
    'Role not restored',
  ),
);
add('the same reviewer is shown in the top bar', async (c) =>
  c.assert(
    (await c.page.locator('.topbar .user-name').innerText()) === c.taxName,
    'Reviewer changed',
  ),
);
add('a synthetic account application is waiting for Operations approval', async (c) => {
  c.appId = 'APP-1';
});
add('a Tax Operations reviewer attempts to approve the application through the API', async (c) => {
  c.response = await post(c, `/applications/${c.appId}/approve`, { actor: actors.tax });
});
add('the API refuses the approval and names Operations as the required role', async (c) => {
  const b = await c.response.json();
  c.assert(!c.response.ok() && /Operations/i.test(b.error.message), 'Expected Operations refusal');
});
add('the application remains waiting for approval', async (c) => {
  const v = await get(c, `/applications/${c.appId}`);
  c.assert(v.application.status === 'SUBMITTED', 'Application not pending');
});
add(
  [
    'a synthetic client has a current mailing address and no pending address change',
    'a synthetic client has an account number',
    'a synthetic client exists',
  ],
  async (c) => init(c),
);
add('a synthetic client has a move waiting for Supervising Principal approval', async (c) => {
  await init(c);
  await setupMove(c);
});
add(
  'a synthetic client has a move waiting for Tax Operations approval after approval by the named Supervising Principal',
  async (c) => {
    await init(c);
    await setupMove(c);
    await approveApi(c, actors.principal);
  },
);
add(
  "a synthetic client's move has been approved by the Supervising Principal and Tax Operations",
  async (c) => {
    await init(c);
    await setupMove(c);
    await approveApi(c, actors.principal);
    await approveApi(c, actors.tax);
  },
);
add('one synthetic client has a move waiting for Supervising Principal approval', async (c) => {
  await init(c);
  await setupMove(c);
  c.firstId = c.id;
});
add(
  'another synthetic client has a move waiting for Tax Operations approval after approval by the named Supervising Principal',
  async (c) => {
    await init(c, 'C-1002');
    await setupMove(c);
    await approveApi(c, actors.principal);
    c.secondId = c.id;
  },
);
add('an Advisor submits a valid address in another state', async (c) => uiSubmit(c, proposed));
add('an Advisor submits a different valid address in the same state', async (c) =>
  uiSubmit(c, same),
);
add(
  'an Advisor submits a valid address in another state and returns to the client list',
  async (c) => {
    await uiSubmit(c, proposed);
    await list(c);
  },
);
add(
  'an Advisor submits a different valid address in the same state and returns to the client list',
  async (c) => {
    await uiSubmit(c, same);
    await list(c);
  },
);
add(['the named Supervising Principal approves the move'], async (c) => uiApprove(c, 'principal'));
add(
  [
    'the Tax Operations reviewer approves the move',
    'the different named Tax Operations reviewer approves the move',
  ],
  async (c) => uiApprove(c, 'tax'),
);
add(
  'the named Supervising Principal approves the move and returns to the client list',
  async (c) => {
    await uiApprove(c, 'principal');
    await list(c);
  },
);
add(
  'the different named Tax Operations reviewer approves the move and returns to the client list',
  async (c) => {
    await uiApprove(c, 'tax');
    await list(c);
  },
);
add(
  'the named Supervising Principal approves the move and the caller requests the client list again',
  async (c) => {
    await uiApprove(c, 'principal');
    await listApi(c);
  },
);
add(
  'the different named Tax Operations reviewer approves the move and the caller requests the client list again',
  async (c) => {
    await uiApprove(c, 'tax');
    await listApi(c);
  },
);
add('a caller requests the client list through the API', listApi);
add(
  'a different named actor claiming the Supervising Principal role attempts to approve the move through the API',
  async (c) => {
    c.before = (await get(c, `/clients/${c.id}`)).addressChanges[0].history;
    await approveApi(c, { name: 'Other Principal', role: 'SUPERVISING_PRINCIPAL' });
  },
);
add('an Operations user attempts to approve the move through the API', async (c) => {
  c.before = (await get(c, `/clients/${c.id}`)).addressChanges[0].history;
  await approveApi(c, actors.ops);
});
add(
  [
    'the named Tax Operations reviewer attempts to approve the move through the API',
    'the named Tax Operations reviewer attempts to approve the completed move again through the API',
  ],
  async (c) => {
    c.before = (await get(c, `/clients/${c.id}`)).addressChanges[0].history;
    await approveApi(c, actors.tax);
  },
);
add(
  "an actor using the first reviewer's name and the Tax Operations role attempts to approve the move through the API",
  async (c) => {
    c.before = (await get(c, `/clients/${c.id}`)).addressChanges[0].history;
    await approveApi(c, { name: actors.principal.name, role: 'TAX_OPERATIONS' });
  },
);
add('an Advisor submits another address change through the API', async (c) => {
  c.response = await post(c, `/clients/${c.id}/address-changes`, {
    actor: actors.advisor,
    proposedAddress: same,
  });
});
add('the API refuses the change', async (c) => c.assert(!c.response.ok(), 'Change accepted'));
add('the API refuses the approval and explains why without including personal data', async (c) => {
  const b = await c.response.json();
  c.assert(!c.response.ok() && !!b.error?.message, 'Expected explanation');
  noPersonal(c, JSON.stringify(b));
});
add(
  'the API refuses the approval and identifies Tax Operations as the required role',
  async (c) => {
    const b = await c.response.json();
    c.assert(
      !c.response.ok() && /Tax Operations/i.test(b.error?.message),
      'Expected Tax Operations refusal',
    );
  },
);
add('the refusal contains no personal data', async (c) =>
  noPersonal(c, JSON.stringify(await c.response.json())),
);
add(
  [
    'the move is waiting for Supervising Principal approval',
    'the move remains waiting for Supervising Principal approval',
    'the original move remains waiting for Supervising Principal approval',
  ],
  async (c) => status(c, 'Supervising Principal'),
);
add(
  [
    'the move is waiting for Tax Operations approval',
    'the move remains waiting for Tax Operations approval',
    'the original move remains waiting for Tax Operations approval',
  ],
  async (c) => status(c, 'Tax Operations'),
);
const addressCheck = async (c, expected) => {
  await profile(c);
  c.assert(
    (await c.page.getByTestId('effective-address').innerText()) === fmt(expected),
    'Wrong current address',
  );
};
add("the client's current mailing address remains unchanged", async (c) => addressCheck(c, c.old));
add(
  [
    "the client's current mailing address is the proposed address",
    "the client's current mailing address remains the new address",
    "the client's current mailing address is the new address",
  ],
  async (c) => addressCheck(c, c.newAddress),
);
add(
  [
    'the change shows the State tax residency certification and State withholding election form as flagged documents',
    'the tax review shows the State tax residency certification and State withholding election form',
    'the tax review shows the flagged documents without sensitive identifiers',
  ],
  async (c) => {
    const docs = card(c).locator('.doc-list');
    for (const x of ['State tax residency certification', 'State withholding election form'])
      await docs.getByText(x, { exact: true }).waitFor();
    noPersonal(c, await docs.innerText());
  },
);
add("the change history shows the Advisor's request", async (c) => {
  await checkText(
    c,
    history(c).locator('li').first(),
    /Address change requested[\s\S]*Alex Morgan[\s\S]*Advisor/i,
    'Missing request',
  );
});
add(
  "the change history shows the Supervising Principal's approval with the reviewer's name, role and time",
  async (c) => {
    const h = history(c)
      .locator('li')
      .filter({ has: c.page.getByText('Approved', { exact: true }) })
      .first();
    await checkText(c, h, /Priya Shah[\s\S]*Supervising Principal/i, 'Missing principal approval');
    c.assert((await h.locator('time').count()) === 1, 'Missing time');
  },
);
add('the change history still shows the original request before the approval', async (c) => {
  const h = await history(c).locator('li b').allTextContents();
  c.assert(
    h.indexOf('Address change requested') >= 0 &&
      h.indexOf('Address change requested') < h.indexOf('Approved'),
    'Wrong history order',
  );
});
add('the change history shows no new approval', async (c) => {
  const h = (await get(c, `/clients/${c.id}`)).addressChanges.find(
    (x) => x.id === c.changeId,
  ).history;
  c.assert(JSON.stringify(h) === JSON.stringify(c.before), 'History changed');
});
add(
  'the change history shows the original request followed by the Supervising Principal approval and the Tax Operations approval',
  async (c) => {
    await profile(c);
    const items = await history(c).locator('li').allInnerTexts();
    const r = items.findIndex((x) => x.includes('Address change requested'));
    const p = items.findIndex((x) => x.includes('Approved') && x.includes('Priya Shah'));
    const t = items.findIndex((x) => x.includes('Approved') && x.includes('Jordan Lee'));
    c.assert(r >= 0 && r < p && p < t, 'Wrong history order');
  },
);
add("the approval entries show each reviewer's name, role and time", async (c) => {
  for (const [name, role] of [
    ['Priya Shah', 'Supervising Principal'],
    ['Jordan Lee', 'Tax Operations'],
  ]) {
    const h = history(c)
      .locator('li')
      .filter({ has: c.page.getByText(name + ' · ' + role, { exact: true }) });
    c.assert((await h.locator('time').count()) === 1, 'Missing approval time');
  }
});
add(
  'the history shows the previous and new addresses, the effective time and who made the change',
  async (c) => {
    const h = history(c);
    await checkText(
      c,
      h.locator('li').first(),
      new RegExp(fmt(c.old).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
      'Missing old address',
    );
    await checkText(
      c,
      h.locator('li').first(),
      new RegExp(fmt(c.newAddress).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
      'Missing new address',
    );
    const effective = h
      .locator('li')
      .filter({ has: c.page.getByText('Address effective', { exact: true }) });
    c.assert((await effective.locator('time').count()) === 1, 'Missing effective time');
    await checkText(c, effective, /System|Jordan Lee/i, 'Missing actor');
  },
);
add('the change is effective without approval', async (c) => {
  await profile(c);
  await checkText(c, card(c).locator('.badge'), /Effective/i, 'Not effective');
  c.assert(
    (await history(c).getByText('Approved', { exact: true }).count()) === 0,
    'Unexpected approval',
  );
});
add(
  [
    "the client's entry in the client list API has no pending marker",
    "the client's entry has no pending marker",
  ],
  async (c) => {
    await listApi(c);
    c.assert(!('pendingChangeStatus' in entry(c)), 'Unexpected pending marker');
  },
);
add(
  "the client's entry reports that the move is waiting for the Supervising Principal",
  async (c) =>
    c.assert(entry(c).pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL', 'Wrong API stage'),
);
add("the client's entry reports that the move is waiting for Tax Operations", async (c) =>
  c.assert(entry(c).pendingChangeStatus === 'PENDING_TAX_APPROVAL', 'Wrong API stage'),
);
add(
  'an Advisor has opened the address change form for a synthetic client with no pending change',
  async (c) => {
    await init(c);
    await profile(c, 'advisor');
  },
);
add("the Advisor selects a state different from the client's current state", async (c) =>
  c.page
    .getByRole('region', { name: 'Change mailing address', exact: true })
    .getByLabel('State', { exact: true })
    .selectOption('NY'),
);
add(
  'the hint says the move needs both Supervising Principal and Tax Operations approval',
  async (c) => {
    const t = await c.page.locator('.route-hint').innerText();
    c.assert(
      /Supervising Principal/i.test(t) && /Tax Operations/i.test(t) && /approval/i.test(t),
      'Hint missing approvals',
    );
  },
);
add(['the Supervising Principal opens the client profile'], async (c) => profile(c, 'principal'));
add(
  [
    'the Tax Operations reviewer opens the client profile',
    'the different named Tax Operations reviewer opens the client profile',
  ],
  async (c) => profile(c, 'tax'),
);
add(
  'the Supervising Principal approval step is current and described as needing the viewer',
  async (c) => {
    const s = step(c, 'Supervising Principal approval');
    c.assert((await s.getAttribute('aria-current')) === 'step', 'Not current');
    await checkText(c, s.locator('.step-caption'), /Needs you/i, 'Not needed');
  },
);
add('the Supervising Principal approval step is current', async (c) =>
  c.assert(
    (await step(c, 'Supervising Principal approval').getAttribute('aria-current')) === 'step',
    'Not current',
  ),
);
add('the Tax Operations approval step is current', async (c) =>
  c.assert(
    (await step(c, 'Tax Operations approval').getAttribute('aria-current')) === 'step',
    'Not current',
  ),
);
add(
  'the Tax Operations approval step is current and described as needing the viewer',
  async (c) => {
    const s = step(c, 'Tax Operations approval');
    c.assert((await s.getAttribute('aria-current')) === 'step', 'Not current');
    await checkText(c, s.locator('.step-caption'), /Needs you/i, 'Not needed');
  },
);
add(
  [
    'the current step is not described as needing the Tax Operations reviewer',
    'the current step is not described as needing the Supervising Principal',
  ],
  async (c) => {
    await checkText(
      c,
      card(c).locator('.step[aria-current="step"] .step-caption'),
      /Waiting for approval/i,
      'Wrong viewer caption',
    );
  },
);
add('the Tax Operations approval step follows the Supervising Principal step', async (c) => {
  const labels = await card(c).locator('.step-label').allTextContents();
  c.assert(
    labels.indexOf('Tax Operations approval') > labels.indexOf('Supervising Principal approval'),
    'Wrong order',
  );
});
add(
  "the Supervising Principal approval step is shown as done with the reviewer's name, role and time",
  async (c) => {
    const s = step(c, 'Supervising Principal approval');
    c.assert((await s.getAttribute('class')).includes('is-done'), 'Not done');
    await checkText(
      c,
      s.locator('.step-caption'),
      /Priya Shah.*Supervising Principal.*\d/i,
      'Missing reviewer or time',
    );
  },
);
add(
  'the Supervising Principal and Tax Operations approval steps are shown as done in that order',
  async (c) => {
    const labels = await card(c).locator('.step.is-done .step-label').allTextContents();
    c.assert(
      labels.indexOf('Supervising Principal approval') >= 0 &&
        labels.indexOf('Tax Operations approval') >
          labels.indexOf('Supervising Principal approval'),
      'Wrong completed steps',
    );
  },
);
add("each step shows its reviewer's name, role and time", async (c) => {
  for (const [label, re] of [
    ['Supervising Principal approval', /Priya Shah.*Supervising Principal.*\d/i],
    ['Tax Operations approval', /Jordan Lee.*Tax Operations.*\d/i],
  ])
    await checkText(c, step(c, label).locator('.step-caption'), re, 'Missing reviewer or time');
});
add(
  [
    'the mailing address card shows the current address and a pending note',
    'the mailing address card still shows the current address and a pending note',
  ],
  async (c) => {
    const a = c.page.getByRole('region', { name: 'Mailing address', exact: true });
    c.assert(
      (await a.getByTestId('effective-address').innerText()) === fmt(c.old),
      'Wrong address',
    );
    await a.locator('.pending-note').waitFor();
  },
);
add('the mailing address card shows the proposed address', async (c) => {
  const a = c.page.getByRole('region', { name: 'Mailing address', exact: true });
  c.assert(
    (await a.getByTestId('effective-address').innerText()) === fmt(c.newAddress),
    'Wrong address',
  );
});
add('the pending note is no longer shown', async (c) => {
  const a = c.page.getByRole('region', { name: 'Mailing address', exact: true });
  await a.waitFor();
  c.assert((await a.locator('.pending-note').count()) === 0, 'Pending note remains');
});
add('the address changes to approve count is shown on the client list', async (c) => {
  await list(c);
  c.baseline = Number(await stat(c).locator('.figure').innerText());
});
add('the address changes to approve count is higher by one', async (c) => {
  const n = Number(await stat(c).locator('.figure').innerText());
  c.assert(n === c.baseline + 1, 'Count did not increase');
  c.pendingCount = c.baseline + 1;
});
add('the address changes to approve count is unchanged from the pending count', async (c) =>
  c.assert(
    Number(await stat(c).locator('.figure').innerText()) === c.pendingCount,
    'Pending count changed',
  ),
);
add('the address changes to approve count is lower by one', async (c) =>
  c.assert(
    Number(await stat(c).locator('.figure').innerText()) === c.pendingCount - 1,
    'Count did not decrease',
  ),
);
add('the address changes to approve count is unchanged', async (c) =>
  c.assert(Number(await stat(c).locator('.figure').innerText()) === c.baseline, 'Count changed'),
);
const rowStage = async (c, role) => {
  const r = row(c);
  await checkText(c, r.locator('.badge'), new RegExp(role, 'i'), 'Wrong stage');
  await checkText(c, r.locator('td').nth(3), new RegExp(c.old.line1), 'Wrong address');
};
add(
  "the client's row shows that the move is waiting for the Supervising Principal and shows the current address",
  async (c) => rowStage(c, 'Supervising Principal'),
);
add(
  "the client's row shows that the move is waiting for Tax Operations and shows the current address",
  async (c) => rowStage(c, 'Tax Operations'),
);
add("the client's row shows the current address", async (c) =>
  checkText(c, row(c).locator('td').nth(3), new RegExp(c.old.line1), 'Wrong address'),
);
add("the client's row shows the new address without a pending marker", async (c) => {
  const r = row(c);
  await checkText(c, r.locator('td').nth(3), new RegExp(c.newAddress.line1), 'Wrong address');
  c.assert((await r.locator('.badge').count()) === 0, 'Pending marker remains');
});
add('an Advisor opens the client list and selects the To approve filter', async (c) => {
  await list(c, 'advisor');
  await c.page.getByRole('button', { name: /To approve/ }).click();
});
add(
  'the Tax Operations reviewer opens the client list and selects the To approve filter',
  async (c) => {
    await list(c, 'tax');
    await c.page.getByRole('button', { name: /To approve/ }).click();
  },
);
add('the list includes both clients', async (c) => {
  await row(c, c.firstId).waitFor();
  await row(c, c.secondId).waitFor();
});
add("each client's row identifies the role whose approval is awaited", async (c) => {
  await checkText(
    c,
    row(c, c.firstId).locator('.badge'),
    /Supervising Principal/i,
    'Wrong first stage',
  );
  await checkText(c, row(c, c.secondId).locator('.badge'), /Tax Operations/i, 'Wrong second stage');
});
add('the list includes the client as waiting for Tax Operations', async (c) =>
  checkText(c, row(c).locator('.badge'), /Tax Operations/i, 'Wrong stage'),
);
add('the Supervising Principal opens the client list', async (c) => list(c, 'principal'));
add('the Tax Operations reviewer opens the client list', async (c) => list(c, 'tax'));
add('an Advisor opens the client list', async (c) => list(c, 'advisor'));
add('the pending summary identifies the move as waiting for the viewer', async (c) =>
  checkText(c, stat(c).locator('.stat-note'), /Waiting for you/i, 'Not waiting for viewer'),
);
add(
  'the pending summary identifies the move as with Tax Operations rather than waiting for the viewer',
  async (c) => checkText(c, stat(c).locator('.stat-note'), /With Tax Operations/i, 'Wrong summary'),
);
add(
  'the pending summary identifies the move as with the Supervising Principal rather than waiting for the viewer',
  async (c) =>
    checkText(c, stat(c).locator('.stat-note'), /With the Supervising Principal/i, 'Wrong summary'),
);
add("the client's account number is masked except for its last four digits", async (c) => {
  const t = await row(c).locator('td').nth(2).innerText();
  c.assert(
    t.includes('••••' + c.client.accountNumber.slice(-4)) && !t.includes(c.client.accountNumber),
    'Account not masked',
  );
});
add('the client profile shows the move and its history', async (c) => {
  await profile(c);
  await card(c).waitFor();
  await history(c).waitFor();
  c.savedHistory = await history(c).innerText();
});
add('an Advisor opens the client from the client list', async (c) => {
  await list(c, 'advisor');
  c.link = await row(c)
    .getByRole('link', { name: c.client.name, exact: true })
    .getAttribute('href');
  await row(c).getByRole('link', { name: c.client.name, exact: true }).click();
});
add('the client profile shows the same move and history', async (c) => {
  await card(c).waitFor();
  c.assert((await history(c).innerText()) === c.savedHistory, 'History changed');
});
add('the client link and page address contain no client personal data', async (c) => {
  noPersonal(c, c.link);
  noPersonal(c, c.page.url());
});
add('an Advisor opens the client list and the list request fails', async (c) =>
  c.scenarioWrong('No supported way to cause the client list request to fail'),
);
add('the displayed error message contains no client personal data', async (c) => {
  const error = c.page.getByRole('alert');
  await error.waitFor();
  noPersonal(c, await error.innerText());
});
export default entries;
