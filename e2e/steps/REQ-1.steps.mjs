/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' };
const ops = { name: 'Sam Rivera', role: 'OPERATIONS' };
const destination = {
  line1: '123 Example Avenue',
  city: 'New York',
  state: 'NY',
  postalCode: '10001',
};
const same = { line1: '88 Example Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const docs = ['State tax residency certification', 'State withholding election form'];
const entries = [];
const step = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
const url = (c, p) => c.baseUrl + p;
async function view(c, id = c.id) {
  return (await c.page.request.get(url(c, `/api/clients/${id}`))).json();
}
async function post(c, path, data) {
  return c.page.request.post(url(c, path), { data });
}
async function setup(c, id = 'C-1001') {
  c.id = id;
  c.before = await view(c);
  c.old = c.before.client.effectiveAddress;
  c.next = destination;
}
async function propose(c, channel = 'phone') {
  const r = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: advisor,
    proposedAddress: c.next,
    source: { requestedBy: 'Demo requester', channel, enteredBy: advisor.name },
  });
  if (!r.ok()) throw new Error(`Setup proposal failed: ${r.status()} ${await r.text()}`);
  c.change = (await r.json()).addressChanges[0];
}
async function apiApprove(c, actor) {
  return post(c, `/api/address-changes/${c.change.id}/approve`, { actor });
}
async function pending(c, channel = 'phone') {
  await setup(c);
  await propose(c, channel);
}
async function taxPending(c) {
  await pending(c);
  const r = await apiApprove(c, principal);
  if (!r.ok()) throw new Error('Principal setup approval failed');
}
async function open(c, role, path = `/clients/${c.id}`) {
  await c.page.goto(url(c, path));
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  if (path !== '/clients')
    await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
  else await c.page.getByRole('group', { name: 'Show', exact: true }).waitFor();
}
async function approveUI(c, actor) {
  await open(c, actor.role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page.locator('.toast, .notice').first().waitFor();
}
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.change.id}`, exact: true });
const region = (c, name) => c.page.getByRole('region', { name, exact: true });
const row = (c, id = c.id) =>
  c.page.getByRole('row').filter({ has: c.page.getByRole('cell', { name: id, exact: true }) });
const text = async (l) => (await l.innerText()).toLowerCase();
const has = (s, ...terms) => terms.every((t) => s.includes(t.toLowerCase()));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
async function latest(c) {
  const v = await view(c);
  return v.addressChanges.find((x) => x.id === c.change.id);
}
async function fill(c, address, channel) {
  await open(c, 'ADVISOR');
  const f = region(c, 'Change mailing address');
  await f.getByLabel('Street address', { exact: true }).fill(address.line1);
  await f.getByLabel('City', { exact: true }).fill(address.city);
  await f.getByLabel('State', { exact: true }).selectOption(address.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(address.postalCode);
  if (channel) {
    await f.getByLabel('Requested by', { exact: true }).fill('Demo requester');
    await f.getByLabel('Request channel', { exact: true }).selectOption(channel);
    await f.getByLabel('Entered by', { exact: true }).fill(advisor.name);
  }
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  if (address.postalCode.length === 5) {
    await c.page.getByRole('article').first().waitFor();
    c.change = (await view(c)).addressChanges[0];
  } else await f.locator('#new-address-postalCode[aria-invalid="true"]').waitFor();
}
async function assertDocs(c) {
  const s = await text(card(c).locator('.docs'));
  c.assert(has(s, ...docs), 'Both tax documents should be flagged');
}
async function effective(c, address) {
  const v = await view(c);
  c.assert(eq(v.client.effectiveAddress, address), 'Effective address differs');
}
async function filter(c) {
  await open(c, 'ADVISOR', '/clients');
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /To approve/i })
    .click();
}
async function listPending(c, role) {
  const s = await text(row(c));
  const count = await text(
    c.page.locator('.summary').filter({ hasText: 'Address changes to approve' }),
  );
  c.assert(
    has(s, role) && /pending|approval/i.test(s) && /[1-9]/.test(count),
    'Pending row, next role and count expected',
  );
}
async function sourceCheck(c, channel) {
  const s = await text(card(c));
  c.assert(has(s, 'Demo requester', channel, advisor.name), 'Request source should be shown');
}
async function flowText(c, locator) {
  const s = await text(locator);
  c.assert(
    s.indexOf('supervising principal') >= 0 &&
      s.indexOf('tax operations') > s.indexOf('supervising principal'),
    'Approvals should be described in order',
  );
}
async function stays(c, locator) {
  const s = await text(locator);
  c.assert(
    /current address|address stays/.test(s) &&
      /effective|effect/.test(s) &&
      /both approvals/.test(s),
    'Current address should remain effective until both approvals',
  );
}

step('a client has a saved mailing address and no pending address change', async (c) => setup(c));
step('an Advisor submits a valid address in another state', async (c) => fill(c, c.next));
step('an Advisor submits an address in another state with an invalid ZIP code', async (c) =>
  fill(c, { ...c.next, postalCode: 'bad' }),
);
step('an Advisor submits a valid different address in the same state', async (c) => {
  c.next = same;
  await fill(c, same);
});
for (const [phrase, channel] of [
  ['by phone', 'phone'],
  ['by signed form', 'signed form'],
  ['through the client portal', 'client portal'],
  ['by email alone', 'email'],
]) {
  step(
    `an Advisor submits a valid address in another state, recording who requested it, that it came ${phrase}, and who entered it`,
    async (c) => fill(c, c.next, channel),
  );
}
step('the move waits for Supervising Principal approval', async (c) =>
  c.assert(
    (await latest(c)).status === 'PENDING_PRINCIPAL_APPROVAL',
    'Expected principal approval pending',
  ),
);
step('the move waits for Tax Operations approval', async (c) =>
  c.assert((await latest(c)).status === 'PENDING_TAX_APPROVAL', 'Expected tax approval pending'),
);
step('the current mailing address remains effective', async (c) => effective(c, c.old));
step(
  'the state tax residency certification and state withholding election form are flagged',
  assertDocs,
);
step(
  'the named Supervising Principal and named Tax Operations reviewer can see both flagged documents',
  async (c) => {
    for (const a of [principal, tax]) {
      await open(c, a.role);
      await assertDocs(c);
    }
  },
);
step('the address change is refused with a field error', async (c) => {
  const f = region(c, 'Change mailing address');
  c.assert(
    (await f.locator('#new-address-postalCode[aria-invalid="true"]').count()) === 1 &&
      !!(await f.locator('#new-address-postalCode').getAttribute('aria-describedby')),
    'ZIP field error expected',
  );
});
step('no address change is saved', async (c) =>
  c.assert(
    eq((await view(c)).addressChanges, c.before.addressChanges),
    'No change should be saved',
  ),
);
step(
  ['the new address becomes effective immediately', 'the new mailing address becomes effective'],
  async (c) => effective(c, c.next),
);
step('the change requires neither Supervising Principal nor Tax Operations approval', async (c) => {
  const x = await latest(c);
  c.assert(
    x.status === 'EFFECTIVE' && !x.history.some((e) => e.action === 'Approved'),
    'Same-state change must not need approval',
  );
});
step('the change does not appear as pending or in the client approval filter', async (c) => {
  await filter(c);
  c.assert((await row(c).count()) === 0, 'Same-state change must not be in approval filter');
});
step('a client has an interstate move waiting for Supervising Principal approval', pending);
step(
  'a client has an interstate move waiting for Tax Operations approval after the named Supervising Principal approved it',
  taxPending,
);
step(
  'a client has an interstate move requested by email alone and waiting for Supervising Principal approval',
  async (c) => pending(c, 'email'),
);
step(
  'a client has an interstate move waiting for Supervising Principal approval with existing history entries',
  async (c) => {
    await pending(c);
    c.earlier = (await latest(c)).history;
  },
);
step('confirmation with the client by phone has been recorded', async (c) => {
  const r = await post(c, `/api/address-changes/${c.change.id}/confirm-phone`, { actor: advisor });
  if (!r.ok()) throw new Error('Phone confirmation setup failed');
});
step('the request is ready to take effect', async (c) => {
  const x = await latest(c);
  c.assert(x.source?.channel !== 'email' || !!x.phoneConfirmedAt, 'Request should be ready');
});
step('the named Supervising Principal approves the move', async (c) => approveUI(c, principal));
step(
  [
    'the named Tax Operations reviewer approves the move',
    'the named Tax Operations reviewer approves the move when the request is ready to take effect',
  ],
  async (c) => approveUI(c, tax),
);
step('the approval is recorded', async (c) => {
  const x = await latest(c);
  c.assert(
    x.history.some(
      (e) => e.action === 'Approved' && [principal.name, tax.name].includes(e.actor) && e.at,
    ),
    'Approval should be recorded',
  );
});
step('the named Tax Operations reviewer opens the client page', async (c) => open(c, tax.role));
step('the named Supervising Principal opens the client page', async (c) => open(c, principal.role));
step('an Operations user opens the client page', async (c) => open(c, ops.role));
step('an Advisor opens the client page', async (c) => open(c, advisor.role));
step(
  'the reviewer sees the state tax residency certification and state withholding election form',
  assertDocs,
);
step('the client page confirms that the new address is effective', async (c) => {
  const s = await text(region(c, 'Mailing address'));
  c.assert(
    has(s, c.next.line1, c.next.city, c.next.state, c.next.postalCode),
    'Client page should show the new effective address',
  );
});
for (const [phrase, actor] of [
  ['an Operations user', ops],
  [
    'a Supervising Principal other than the named reviewer',
    { name: 'Another Principal', role: principal.role },
  ],
  ['the named Tax Operations reviewer', tax],
  ['the named Supervising Principal', principal],
]) {
  const suffix = phrase === 'the named Supervising Principal' ? 'the same step again' : 'the move';
  step(`${phrase} attempts to approve ${suffix} through the API`, async (c) => {
    c.snapshot = await view(c);
    c.response = await apiApprove(c, actor);
    c.error = await c.response.json();
  });
}
step('the approval is refused with an explanation of why it is unavailable', async (c) =>
  c.assert(
    !c.response.ok() && !!c.error.error?.message,
    'Approval should be refused with an explanation',
  ),
);
step('the explanation contains no client personal data', async (c) => {
  const s = JSON.stringify(c.error).toLowerCase();
  const client = c.snapshot.client;
  c.assert(
    ![
      client.name,
      client.email,
      client.accountNumber,
      ...Object.values(client.effectiveAddress),
    ].some((x) => s.includes(String(x).toLowerCase())),
    'Error should not contain client personal data',
  );
});
step('the move, its history and the current mailing address remain unchanged', async (c) =>
  c.assert(eq(await view(c), c.snapshot), 'Refused approval must change nothing'),
);
step('no approve action is available to the Operations user', async (c) =>
  c.assert(
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Operations must not have an approve action',
  ),
);
for (const role of ['Supervising Principal', 'Tax Operations'])
  step(`the page identifies ${role} as the next approver`, async (c) =>
    c.assert(
      has(await text(card(c).locator('.approval')), role),
      'Next approver should be identified',
    ),
  );
step('an Advisor attempts to submit another valid address change through the API', async (c) => {
  c.snapshot = await view(c);
  c.response = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: advisor,
    proposedAddress: { ...destination, line1: '456 Example Road' },
  });
});
step('the new change is refused', async (c) =>
  c.assert(!c.response.ok(), 'Second change must be refused'),
);
step(['the original move remains pending', 'the move remains pending'], async (c) =>
  c.assert((await latest(c)).status.startsWith('PENDING_'), 'Original move should remain pending'),
);
for (const channel of ['phone', 'signed form', 'client portal', 'email'])
  step(`the request shows who requested it, the ${channel} channel and who entered it`, async (c) =>
    sourceCheck(c, channel),
  );
step(
  'the new address does not take effect while phone confirmation with the client has not been recorded',
  async (c) => {
    const x = await latest(c);
    c.assert(
      !x.phoneConfirmedAt && x.status !== 'EFFECTIVE',
      'Unconfirmed email request must not take effect',
    );
  },
);
step(
  'the named Tax Operations reviewer attempts to approve the move and the approval cannot be completed',
  async (c) => {
    await open(c, tax.role);
    const pattern = `**/api/address-changes/${c.change.id}/approve`;
    await c.page.route(pattern, (route) =>
      route.fulfill({
        status: 503,
        contentType: 'application/json',
        body: JSON.stringify({ error: { code: 'UNAVAILABLE', message: 'Approval unavailable' } }),
      }),
    );
    try {
      await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await card(c).getByText('Approval unavailable', { exact: true }).waitFor();
    } finally {
      await c.page.unroute(pattern);
    }
  },
);
step('the history retains the earlier entries unchanged', async (c) =>
  c.assert(
    eq((await latest(c)).history.slice(0, c.earlier.length), c.earlier),
    'Earlier history must be unchanged',
  ),
);
step('the Supervising Principal approval appears before the Tax Operations approval', async (c) => {
  const h = (await latest(c)).history.filter((e) => e.action === 'Approved');
  c.assert(
    h.findIndex((e) => e.role === principal.role) >= 0 &&
      h.findIndex((e) => e.role === tax.role) > h.findIndex((e) => e.role === principal.role),
    'Approvals must be in order',
  );
});
step("each approval shows the reviewer's name, role and approval time", async (c) => {
  const h = (await latest(c)).history;
  for (const a of [principal, tax])
    c.assert(
      h.some((e) => e.action === 'Approved' && e.actor === a.name && e.role === a.role && !!e.at),
      'Approval must show reviewer, role and time',
    );
});
step(
  'the history shows the previous address, new address, effective time and who made the change',
  async (c) => {
    const h = (await latest(c)).history;
    const s = JSON.stringify(h);
    c.assert(
      s.includes(c.old.line1) &&
        s.includes(c.next.line1) &&
        h.some((e) => /effective/i.test(e.action) && e.at) &&
        h.some((e) => e.actor === advisor.name),
      'History must include addresses, effective time and actor',
    );
  },
);
step(
  'the change card shows the Supervising Principal step followed by the Tax Operations step',
  async (c) => flowText(c, card(c).locator('.steps')),
);
for (const [role, name] of [
  ['Supervising Principal', principal.name],
  ['Tax Operations', tax.name],
])
  step(
    `the card marks ${role === 'Supervising Principal' ? 'the Supervising Principal' : 'Tax Operations'} approval as next and indicates that the named ${role === 'Supervising Principal' ? 'Supervising Principal' : 'Tax Operations reviewer'} is needed`,
    async (c) => {
      const item = card(c)
        .locator('.steps li')
        .filter({ hasText: `${role} approval` });
      const s = await text(item);
      c.assert(
        has(s, 'needs you') && (await item.getAttribute('aria-current')) === 'step',
        `${name} should be needed for the next step`,
      );
    },
  );
step(
  'the card explains that the current address stays effective until both approvals are recorded',
  async (c) => stays(c, card(c)),
);
for (const role of ['Tax Operations', 'Supervising Principal'])
  step(
    `the card does not indicate that ${role === 'Supervising Principal' ? 'the Supervising Principal is' : 'Tax Operations is'} needed for the current step`,
    async (c) =>
      c.assert(
        !(await text(card(c).locator('.steps'))).includes('needs you'),
        'Other reviewer should not be needed now',
      ),
  );
step('an Advisor selects a different state in the address change form', async (c) => {
  await open(c, advisor.role);
  await region(c, 'Change mailing address').getByLabel('State', { exact: true }).selectOption('NY');
});
step(
  'the hint explains that Supervising Principal approval is followed by Tax Operations approval',
  async (c) => flowText(c, region(c, 'Change mailing address').locator('.route-hint')),
);
step(
  'the hint says the current address stays effective until both approvals are recorded',
  async (c) => stays(c, region(c, 'Change mailing address').locator('.route-hint')),
);
step(
  'the notice explains that Supervising Principal approval is followed by Tax Operations approval',
  async (c) => flowText(c, c.page.locator('main .notice').first()),
);
step(
  'the notice says the current address stays effective until both approvals are recorded',
  async (c) => stays(c, c.page.locator('main .notice').first()),
);
step('the application is open', async (c) => {
  await c.page.goto(url(c, '/clients'));
});
step('a user opens the Acting as picker', async (c) =>
  c.page.getByLabel('Acting as', { exact: true }).focus(),
);
step(
  'a named Tax Operations demo reviewer is available separately from Operations and the named Supervising Principal',
  async (c) => {
    const picker = c.page.getByLabel('Acting as', { exact: true });
    const labels = await picker.locator('option').allTextContents();
    c.assert(
      ['Tax Operations', 'Operations', 'Supervising Principal'].every((x) => labels.includes(x)),
      'Distinct reviewer roles should be selectable',
    );
  },
);
step('the user selects the Tax Operations demo reviewer', async (c) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption(tax.role),
);
step("the top bar shows the reviewer's name and initials", async (c) =>
  c.assert(
    has(await text(c.page.locator('.topbar .user-chip')), tax.name, 'TB'),
    'Reviewer name and initials expected',
  ),
);
step(
  'the identity is presented as a fixed demo identity rather than a verified sign-in',
  async (c) =>
    c.assert(
      has(await text(c.page.locator('.topbar')), 'demo', 'not a verified sign-in'),
      'Demo identity should not be presented as verified',
    ),
);
step('an Advisor opens the client list and selects the approval filter', filter);
for (const role of ['Supervising Principal', 'Tax Operations'])
  step(
    `the client appears as pending, is included in the pending count, and shows ${role} as the next approver`,
    async (c) => listPending(c, role),
  );
step('the list shows the current effective address', async (c) =>
  c.assert(
    has(await text(row(c)), c.old.line1, c.old.city, c.old.state, c.old.postalCode),
    'List must show current address',
  ),
);
step(
  'the named Supervising Principal approves the move and an Advisor opens the filtered client list',
  async (c) => {
    await approveUI(c, principal);
    await filter(c);
  },
);
step(
  'the named Tax Operations reviewer approves the move and an Advisor opens the filtered client list',
  async (c) => {
    await approveUI(c, tax);
    await filter(c);
  },
);
step(
  'the client is no longer pending or included in the pending count or approval filter',
  async (c) => {
    c.assert((await row(c).count()) === 0, 'Client should be absent from approval filter');
    const s = await text(
      c.page.locator('.summary').filter({ hasText: 'Address changes to approve' }),
    );
    c.assert(/\b0\b/.test(s), 'Pending count should exclude client');
  },
);
step('the unfiltered list shows the new effective address', async (c) => {
  await c.page.getByRole('button', { name: 'All', exact: true }).click();
  c.assert(
    has(await text(row(c)), c.next.line1, c.next.city, c.next.state, c.next.postalCode),
    'List should show new address',
  );
});
step(
  'one client has an interstate move waiting for Supervising Principal approval and another has a move waiting for Tax Operations approval',
  async (c) => {
    await pending(c);
    c.firstId = c.id;
    await setup(c, 'C-1002');
    await propose(c);
    const r = await apiApprove(c, principal);
    if (!r.ok()) throw new Error('Second client approval setup failed');
    c.secondId = c.id;
  },
);
step('the named Tax Operations reviewer opens the client list', async (c) =>
  open(c, tax.role, '/clients'),
);
step('the named Supervising Principal opens the client list', async (c) =>
  open(c, principal.role, '/clients'),
);
step('each pending row identifies the role whose approval is next', async (c) => {
  c.assert(
    has(await text(row(c, c.firstId)), 'Supervising Principal') &&
      has(await text(row(c, c.secondId)), 'Tax Operations'),
    'Each row should show the next role',
  );
});
for (const [role, id] of [
  ['Tax Operations', 'secondId'],
  ['Supervising Principal', 'firstId'],
])
  step(`the list identifies the ${role} move as waiting for the selected reviewer`, async (c) =>
    c.assert(
      has(await text(row(c, c[id])), 'waiting for you'),
      'Selected reviewer should be needed',
    ),
  );
for (const [role, id] of [
  ['Supervising Principal', 'firstId'],
  ['Tax Operations', 'secondId'],
])
  step(
    `the summary and rows do not describe the ${role} move as waiting for the selected reviewer`,
    async (c) => {
      const s = await text(row(c, c[id]));
      const summary = await text(
        c.page.locator('.summary').filter({ hasText: 'Address changes to approve' }),
      );
      c.assert(
        !s.includes('waiting for you') && !/2 waiting for you/.test(summary),
        'Other reviewer move must not be counted as waiting for you',
      );
    },
  );
step(
  'the page shows the pending move, both flagged tax documents and the current approval step',
  async (c) => {
    await assertDocs(c);
    const s = await text(card(c));
    c.assert(
      has(s, 'Supervising Principal', c.next.line1),
      'Pending move and principal step expected',
    );
  },
);
step(
  'the page shows the pending move, both flagged tax documents and Tax Operations as the current approval step',
  async (c) => {
    await assertDocs(c);
    const s = await text(card(c).locator('.approval'));
    c.assert(has(s, 'Tax Operations'), 'Tax Operations should be next');
  },
);
step(
  'the mailing address card shows the current address and says it stays effective until both approvals are recorded',
  async (c) => {
    const l = region(c, 'Mailing address');
    c.assert(
      has(await text(l), c.old.line1, c.old.city, c.old.state, c.old.postalCode),
      'Current address expected',
    );
    await stays(c, l);
  },
);
step(
  'the named Supervising Principal opens and approves the move and the named Tax Operations reviewer opens and approves it',
  async (c) => {
    c.urls = [];
    await open(c, principal.role);
    c.urls.push(c.page.url());
    await approveUI(c, principal);
    await open(c, tax.role);
    c.urls.push(c.page.url());
    await approveUI(c, tax);
  },
);
step('the page addresses use record IDs rather than client personal data', async (c) => {
  const client = c.before.client;
  c.assert(
    c.urls.every(
      (u) =>
        u.includes(c.id) &&
        ![
          client.name,
          client.email,
          client.accountNumber,
          ...Object.values(client.effectiveAddress),
        ].some((x) => decodeURIComponent(u).toLowerCase().includes(String(x).toLowerCase())),
    ),
    'URLs should use record IDs, not personal data',
  );
});
step(
  'the application logs and tracking for the approval flow contain no client personal data and use record IDs instead',
  async (c) => c.scenarioWrong('No access to application logs or tracking is provided'),
);
step('the application is using its demo data', async (c) => {
  await c.page.goto(url(c, '/clients'));
});
step('a user views the Tax Operations demo reviewer and pending interstate moves', async (c) => {
  await pending(c);
  await open(c, tax.role, '/clients');
});
step(
  'the reviewer identity and pending move data are invented rather than copied client data',
  async (c) => c.scenarioWrong('The UI and API do not expose data provenance'),
);
export default entries;
