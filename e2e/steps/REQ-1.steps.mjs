/* eslint-disable -- generated code */
const actors = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX_OPERATIONS: { name: 'Jordan Lee', role: 'TAX_OPERATIONS' },
};
const primary = { id: 'C-1002', name: 'Maria Gonzalez', old: '2200 Ross Avenue, Dallas, TX 75201' };
const secondary = {
  id: 'C-1001',
  name: 'Jordan Lee',
  old: '41 Nassau Street, Princeton, NJ 08542',
};
const address = { line1: '123 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const add = (patterns, run) => ({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const row = (c, person = c.person) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: person.name, exact: true }) });
const stat = (c, label) =>
  c.page.locator('.stat').filter({ has: c.page.locator('dt').getByText(label, { exact: true }) });
const text = async (c, loc, re, msg) => c.assert(re.test(await loc.innerText()), msg);
async function role(c, r) {
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(r);
}
async function list(c, r = 'ADVISOR') {
  await c.page.goto(c.baseUrl + '/clients');
  await role(c, r);
  await c.page.locator('.summary').waitFor();
}
async function profile(c, r = 'ADVISOR') {
  await c.page.goto(c.baseUrl + '/clients/' + c.person.id);
  await role(c, r);
  await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
}
async function post(c, path, data) {
  const res = await c.page.request.post(c.baseUrl + path, { data });
  return { status: res.status(), body: await res.json() };
}
async function create(
  c,
  person = primary,
  details = { requestor: 'CLIENT', channel: 'PHONE', phoneConfirmed: false },
) {
  c.person = person;
  c.proposed = { ...address };
  c.old = person.old;
  const result = await post(c, `/api/clients/${person.id}/address-changes`, {
    actor: actors.ADVISOR,
    proposedAddress: c.proposed,
    requestDetails: details,
  });
  if (result.status !== 201) throw new Error('Setup proposal failed: ' + JSON.stringify(result));
  c.changeId = result.body.addressChanges[0].id;
}
async function apiApprove(c, r, name) {
  c.response = await post(c, `/api/address-changes/${c.changeId}/approve`, {
    actor: { ...actors[r], ...(name ? { name } : {}) },
  });
}
async function setup(c, tax = false, details) {
  await create(c, primary, details);
  if (tax) {
    await apiApprove(c, 'SUPERVISING_PRINCIPAL');
    if (c.response.status !== 200) throw new Error('Principal setup failed');
  }
}
async function uiPropose(c, details = {}, same = false) {
  c.person ||= primary;
  c.old = c.person.old;
  c.proposed = same ? { ...address, state: 'TX' } : { ...address };
  await profile(c);
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(c.proposed.line1);
  await f.getByLabel('City', { exact: true }).fill(c.proposed.city);
  await f.getByLabel('State', { exact: true }).selectOption(c.proposed.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(c.proposed.postalCode);
  if (details.requestor)
    await f.getByLabel('Requested by', { exact: true }).selectOption(details.requestor);
  if (details.channel)
    await f.getByLabel('Request received by', { exact: true }).selectOption(details.channel);
  if (details.phoneConfirmed)
    await f.getByLabel('Client confirmed by phone', { exact: true }).check();
  const [res] = await Promise.all([
    c.page.waitForResponse(
      (r) =>
        r.url().endsWith(`/api/clients/${c.person.id}/address-changes`) &&
        r.request().method() === 'POST',
    ),
    f.getByRole('button', { name: 'Submit address change', exact: true }).click(),
  ]);
  if (!res.ok()) throw new Error('Proposal failed: ' + res.status());
  await c.page.getByRole('article').first().waitFor();
  const view = await (await c.page.request.get(c.baseUrl + '/api/clients/' + c.person.id)).json();
  c.changeId = view.addressChanges[0].id;
}
async function uiApprove(c, r) {
  await profile(c, r);
  await Promise.all([
    c.page.waitForResponse(
      (res) =>
        res.url().endsWith(`/api/address-changes/${c.changeId}/approve`) &&
        res.request().method() === 'POST',
    ),
    card(c).getByRole('button', { name: 'Approve address change', exact: true }).click(),
  ]);
}
async function docs(c) {
  const items = card(c).locator('.doc-list li');
  await items.first().waitFor();
  const a = await items.allTextContents();
  c.assert(
    a.some((x) => /State tax residency certification/i.test(x)) &&
      a.some((x) => /State withholding election form/i.test(x)),
    'Both state tax documents should be flagged',
  );
}
async function checkRequest(c, who, channel) {
  const meta = card(c).locator('.meta');
  const all = await meta.allTextContents();
  c.assert(
    all.some((x) => x.includes('Alex Morgan')) &&
      all.some((x) => x.includes(who) && x.includes(channel)),
    'Requestor, channel and entering advisor',
  );
}
async function current(c, expected) {
  await c.page.getByTestId('effective-address').waitFor();
  c.assert(
    (await c.page.getByTestId('effective-address').innerText()).includes(expected),
    'Effective address',
  );
}
async function status(c, label) {
  await text(c, card(c).locator('.badge'), new RegExp(label, 'i'), 'Change stage');
}
async function checkNoHistory(c, roleName) {
  const h = history(c);
  await h.waitFor();
  const events = h.locator('li');
  const n = await events.count();
  for (let i = 0; i < n; i++) {
    const e = events.nth(i);
    const action = await e.locator('.timeline-hd b').innerText();
    const body = await e.innerText();
    c.assert(
      !(action === 'Approved' && (!roleName || body.includes(roleName))),
      'Unexpected approval in history',
    );
  }
}
async function saveHistory(c) {
  await profile(c);
  c.historyBefore = await history(c).locator('li').allTextContents();
}
async function noExtra(c) {
  const h = history(c);
  await h.waitFor();
  c.assert(
    JSON.stringify(await h.locator('li').allTextContents()) === JSON.stringify(c.historyBefore),
    'History changed after refusal',
  );
}
async function refusal(c, re) {
  c.assert(
    c.response.status >= 400 && !!c.response.body.error && re.test(c.response.body.error.message),
    'API should refuse with the required explanation',
  );
}
async function privacy(c) {
  const s = JSON.stringify(c.response.body);
  for (const v of [
    'Maria Gonzalez',
    'maria.gonzalez@example.com',
    '2200 Ross Avenue',
    '123 Broadway',
    'WS-400102',
  ])
    c.assert(!s.includes(v), 'Refusal must not expose client personal data');
}
async function counts(c) {
  await list(c);
  c.pending = Number(await stat(c, 'Address changes to approve').locator('.figure').innerText());
  c.closed = Number(await stat(c, 'No open changes').locator('.figure').innerText());
}
async function countCheck(c, label, expected) {
  c.assert(
    Number(await stat(c, label).locator('.figure').innerText()) === expected,
    `${label} count`,
  );
}
async function filter(c) {
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .click();
}
async function two(c) {
  await create(c, primary);
  c.first = { ...c.person, id: c.person.id, changeId: c.changeId };
}
async function second(c) {
  await create(c, secondary);
  await apiApprove(c, 'SUPERVISING_PRINCIPAL');
  if (c.response.status !== 200) throw new Error('Second setup approval failed');
  c.second = { ...c.person, changeId: c.changeId };
}
const steps = [
  add('A client has no pending address change', async (c) => {
    c.person = primary;
    c.old = primary.old;
  }),
  add('An Advisor proposes a valid move to another state requested by the client by phone', (c) =>
    uiPropose(c),
  ),
  add(
    "An Advisor proposes a valid move to another state on the client's behalf using a signed form",
    (c) => uiPropose(c, { requestor: 'ADVISOR', channel: 'SIGNED_FORM' }),
  ),
  add(
    'An Advisor proposes a valid move to another state requested by the client through the client portal',
    (c) => uiPropose(c, { channel: 'CLIENT_PORTAL' }),
  ),
  add(
    "An Advisor proposes a valid move to another state requested by the client by email and supplies the client's phone confirmation",
    (c) => uiPropose(c, { channel: 'EMAIL', phoneConfirmed: true }),
  ),
  add(
    'The client profile shows that the client requested the move, that it came by phone, and the name of the Advisor who entered it',
    (c) => checkRequest(c, 'Client', 'Phone'),
  ),
  add(
    "The client profile shows that the Advisor requested the move on the client's behalf, that it came by signed form, and the name of the Advisor who entered it",
    (c) => checkRequest(c, "Advisor on client's behalf", 'Signed form'),
  ),
  add(
    'The client profile shows that the client requested the move, that it came through the client portal, and the name of the Advisor who entered it',
    (c) => checkRequest(c, 'Client', 'Client portal'),
  ),
  add(
    'The client profile shows that the client requested the move, that it came by email, and the name of the Advisor who entered it',
    (c) => checkRequest(c, 'Client', 'Email'),
  ),
  add('The profile shows that the client confirmed the request by phone', (c) =>
    text(c, card(c).locator('.meta').nth(1), /client confirmed by phone/i, 'Phone confirmation'),
  ),
  add(
    'A move requested only by email is waiting for Tax Operations after Supervising Principal approval',
    (c) => setup(c, true, { requestor: 'CLIENT', channel: 'EMAIL', phoneConfirmed: false }),
  ),
  add("The client's phone confirmation has not been recorded", async (c) => {
    await profile(c);
    await text(
      c,
      card(c).locator('.meta').nth(1),
      /phone confirmation not recorded/i,
      'No phone confirmation',
    );
  }),
  add('The Tax Operations reviewer attempts to approve the move', (c) =>
    uiApprove(c, 'TAX_OPERATIONS'),
  ),
  add('The approval is refused', (c) =>
    text(
      c,
      card(c).locator('.approval'),
      /phone confirmation.*required/i,
      'Approval should be refused',
    ),
  ),
  add('An Advisor proposes a valid move to another state', (c) => uiPropose(c)),
  add("An Advisor proposes a valid different address in the client's current state", (c) =>
    uiPropose(c, {}, true),
  ),
  add(
    'The client profile shows the proposed address and that the move is waiting for Supervising Principal approval',
    async (c) => {
      await text(
        c,
        card(c).locator('.diff-new dd'),
        /123 Broadway.*New York.*NY 10001/i,
        'Proposed address',
      );
      await status(c, 'Supervising Principal');
    },
  ),
  add('The current mailing address remains in effect', async (c) => {
    if (!c.page.url().includes('/clients/' + c.person.id)) await profile(c);
    await current(c, c.old);
  }),
  add(
    [
      'The change shows the State tax residency certification and State withholding election form as flagged documents',
      'The change shows the State tax residency certification and State withholding election form for review',
    ],
    docs,
  ),
  add(
    [
      'The client profile shows the new mailing address as effective',
      'The client profile shows the proposed mailing address as effective',
      'The client profile still shows the same effective mailing address',
    ],
    (c) => current(c, fmt(c.proposed)),
  ),
  add('The change has no approval step and no flagged documents', async (c) => {
    await card(c).waitFor();
    c.assert(
      (await card(c).locator('.steps .step').count()) === 2 &&
        (await card(c).locator('.doc-list li').count()) === 0,
      'Same-state change has no approval or documents',
    );
  }),
  add('The client is not shown as waiting for approval on the Clients list', async (c) => {
    await list(c);
    await row(c).waitFor();
    c.assert((await row(c).locator('.badge').count()) === 0, 'No pending badge');
  }),
  add('A move to another state is waiting for Supervising Principal approval', (c) => setup(c)),
  add(
    'A move to another state is waiting for Tax Operations after Supervising Principal approval',
    (c) => setup(c, true),
  ),
  add('The Supervising Principal opens the client profile', (c) =>
    profile(c, 'SUPERVISING_PRINCIPAL'),
  ),
  add('The Tax Operations reviewer opens the client profile', (c) => profile(c, 'TAX_OPERATIONS')),
  add('An Advisor opens the client profile', (c) => profile(c)),
  add('The Supervising Principal approves the move', (c) => uiApprove(c, 'SUPERVISING_PRINCIPAL')),
  add('The Tax Operations reviewer approves the move', (c) => uiApprove(c, 'TAX_OPERATIONS')),
  add('Any required phone confirmation has been recorded', async (c) => {}),
  add(
    [
      'The client profile shows that the move is waiting for Tax Operations',
      'The client profile shows that the move is still waiting for Tax Operations',
    ],
    (c) => status(c, 'Tax Operations'),
  ),
  add('The notice and change card identify Tax Operations as the next reviewer', async (c) => {
    await text(
      c,
      c.page.getByRole('region', { name: 'Mailing address', exact: true }).locator('.pending-note'),
      /Tax Operations/i,
      'Next reviewer notice',
    );
    await text(
      c,
      card(c).locator('.card-hd .meta').last(),
      /Tax Operations/i,
      'Next reviewer card',
    );
  }),
  add(
    'The notice and change card identify the Supervising Principal as the next reviewer',
    async (c) => {
      await text(
        c,
        c.page
          .getByRole('region', { name: 'Mailing address', exact: true })
          .locator('.pending-note'),
        /Supervising Principal/i,
        'Next reviewer notice',
      );
      await text(
        c,
        card(c).locator('.card-hd .meta').last(),
        /Supervising Principal/i,
        'Next reviewer card',
      );
    },
  ),
  add('The approval step reflects that Tax Operations is the current stage', (c) =>
    text(
      c,
      card(c).locator('.steps [aria-current="step"] .step-label'),
      /Tax Operations/i,
      'Current stage',
    ),
  ),
  add('The approval step reflects that Supervising Principal approval is the current stage', (c) =>
    text(
      c,
      card(c).locator('.steps [aria-current="step"] .step-label'),
      /Principal approval/i,
      'Current stage',
    ),
  ),
  add(
    'The change history shows the old and new addresses, the time the new address took effect, and who made it effective',
    async (c) => {
      const e = history(c)
        .locator('li')
        .filter({ has: c.page.locator('.timeline-hd b', { hasText: 'Address effective' }) });
      await e.waitFor();
      const s = await e.innerText();
      c.assert(
        s.includes(c.old) &&
          s.includes(fmt(c.proposed)) &&
          s.includes('Jordan Lee') &&
          (await e.locator('time').count()) === 1,
        'Effective event details',
      );
    },
  ),
  add('The earlier change history remains visible', async (c) => {
    const old = c.page.getByRole('article', { name: 'Address change AC-1', exact: true });
    await old.waitFor();
    c.assert(
      (await old.getByRole('region', { name: 'History', exact: true }).locator('li').count()) === 2,
      'Earlier history',
    );
  }),
  add("The change history shows the Supervising Principal's name, role and approval time", (c) =>
    approvalHistory(c, 'Priya Shah', 'Supervising Principal'),
  ),
  add("The change history shows the Tax Operations reviewer's name, role and approval time", (c) =>
    approvalHistory(c, 'Jordan Lee', 'Tax Operations'),
  ),
  add(
    'The approval names are the named demo users for their respective acting roles',
    async (c) => {
      await approvalHistory(c, 'Priya Shah', 'Supervising Principal');
      await approvalHistory(c, 'Jordan Lee', 'Tax Operations');
    },
  ),
  add(
    'A move has become effective after Supervising Principal and Tax Operations approvals',
    async (c) => {
      await setup(c, true);
      await apiApprove(c, 'TAX_OPERATIONS');
      if (c.response.status !== 200) throw new Error('Final setup approval failed');
      await saveHistory(c);
    },
  ),
  add('The Tax Operations reviewer attempts to approve the same move again through the API', (c) =>
    apiApprove(c, 'TAX_OPERATIONS'),
  ),
  add(
    'The API refuses the approval and explains why without exposing client personal data',
    async (c) => {
      await refusal(c, /waiting|different|already|approv/i);
      await privacy(c);
    },
  ),
  add('The change history shows no additional approval or address-effective entry', noExtra),
  add(
    'An Advisor attempts to propose another valid address change for the same client through the API',
    async (c) => {
      c.response = await post(c, `/api/clients/${c.person.id}/address-changes`, {
        actor: actors.ADVISOR,
        proposedAddress: { ...address, line1: '456 Broadway' },
      });
    },
  ),
  add('The API refuses the new change because an address change is already pending', (c) =>
    refusal(c, /already.*(waiting|pending|approval)/i),
  ),
  add('An Operations user attempts to approve the move through the API', (c) =>
    apiApprove(c, 'OPERATIONS'),
  ),
  add('An Advisor attempts to approve the move through the API', (c) => apiApprove(c, 'ADVISOR')),
  add('The Tax Operations reviewer attempts to approve the move through the API', (c) =>
    apiApprove(c, 'TAX_OPERATIONS'),
  ),
  add(
    'The API refuses the approval and names the Supervising Principal as the required role',
    (c) => refusal(c, /Supervising Principal/i),
  ),
  add(
    'The API refuses the approval and explains that Supervising Principal approval is required first',
    (c) => refusal(c, /Supervising Principal/i),
  ),
  add('The API refuses the approval and names Tax Operations as the required role', (c) =>
    refusal(c, /Tax Operations/i),
  ),
  add('The refusal exposes no client personal data', privacy),
  add('The history shows no successful approval', async (c) => {
    await profile(c);
    await checkNoHistory(c);
  }),
  add('The history shows no successful Tax Operations approval', async (c) => {
    if (!c.page.url().includes('/clients/' + c.person.id)) await profile(c);
    await checkNoHistory(c, 'Tax Operations');
  }),
  add('The Supervising Principal attempts to approve the move again through the API', async (c) => {
    await saveHistory(c);
    await apiApprove(c, 'SUPERVISING_PRINCIPAL');
  }),
  add('The history shows no additional successful approval', noExtra),
  add(
    'An API caller attempts Tax Operations approval using the name of the Supervising Principal who approved the move',
    (c) => apiApprove(c, 'TAX_OPERATIONS', 'Priya Shah'),
  ),
  add(
    'A Supervising Principal attempts to approve a nonexistent address change through the API',
    async (c) => {
      c.changeId = 'AC-999999';
      await apiApprove(c, 'SUPERVISING_PRINCIPAL');
    },
  ),
  add(
    'The API refuses the approval and explains that the change does not exist without exposing client personal data',
    async (c) => {
      await refusal(c, /not found|does not exist/i);
      await privacy(c);
    },
  ),
  add(
    'An Advisor, an Operations user and a Tax Operations reviewer each open the client profile in their acting role',
    async (c) => {
      c.roles = ['ADVISOR', 'OPERATIONS', 'TAX_OPERATIONS'];
    },
  ),
  add(
    'An Advisor, an Operations user and a Supervising Principal each open the client profile in their acting role',
    async (c) => {
      c.roles = ['ADVISOR', 'OPERATIONS', 'SUPERVISING_PRINCIPAL'];
    },
  ),
  add('None of them sees an approval action for the move', async (c) => {
    for (const r of c.roles) {
      await profile(c, r);
      await card(c).waitFor();
      c.assert(
        (await card(c)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 0,
        `${r} must not see approval`,
      );
    }
  }),
  add(
    'An Advisor has opened the address change form for a client with no pending address change',
    async (c) => {
      c.person = primary;
      await profile(c);
    },
  ),
  add('The Advisor selects a state different from the current state', (c) =>
    c.page
      .getByRole('region', { name: 'Change mailing address', exact: true })
      .getByLabel('State', { exact: true })
      .selectOption('NY'),
  ),
  add(
    'The hint says the move needs Supervising Principal approval followed by Tax Operations approval',
    (c) =>
      text(
        c,
        c.page.locator('.route-hint'),
        /Supervising Principal.*(?:followed by|then).*Tax Operations/i,
        'Two approval hint',
      ),
  ),
  add('The hint does not describe the Supervising Principal as the only approver', async (c) => {
    const s = await c.page.locator('.route-hint').innerText();
    c.assert(
      !/only.*Supervising Principal|Supervising Principal.*only/i.test(s),
      'Not sole approver',
    );
  }),
  add('The application is open as Supervising Principal', (c) => list(c, 'SUPERVISING_PRINCIPAL')),
  add('The user selects Tax Operations in the acting-role picker', (c) =>
    role(c, 'TAX_OPERATIONS'),
  ),
  add('The picker also offers Advisor, Supervising Principal and Operations', async (c) => {
    const values = await c.page
      .getByLabel('Acting as', { exact: true })
      .locator('option')
      .allTextContents();
    c.assert(
      ['Advisor', 'Supervising Principal', 'Operations'].every((x) => values.includes(x)),
      'Role options',
    );
  }),
  add(
    [
      "The user chip shows the named Tax Operations demo user, distinct from the Supervising Principal's demo user",
      'The user chip shows the named Tax Operations demo user',
    ],
    (c) => text(c, c.page.locator('.user-chip .user-name'), /^Jordan Lee$/, 'Tax demo user'),
  ),
  add('The user has selected Tax Operations in the acting-role picker', async (c) => {
    await list(c, 'TAX_OPERATIONS');
  }),
  add('The user reloads the application', (c) => c.page.reload()),
  add('Tax Operations is selected in the acting-role picker', async (c) => {
    c.assert(
      (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
      'Restored role',
    );
  }),
  add(
    'The named Tax Operations demo user approves the move through the API as a Tax Operations actor',
    (c) => apiApprove(c, 'TAX_OPERATIONS'),
  ),
  add('The API accepts the approval', async (c) =>
    c.assert(c.response.status === 200, 'API approval accepted'),
  ),
  add('The response shows the proposed address as effective', async (c) =>
    c.assert(
      fmt(c.response.body.client.effectiveAddress) === fmt(c.proposed),
      'Response effective address',
    ),
  ),
  add('One client has a move waiting for Supervising Principal approval', two),
  add(
    'Another client has a move waiting for Tax Operations after Supervising Principal approval',
    second,
  ),
  add('An Advisor opens the Clients list', (c) => list(c)),
  add("The first client's row shows that the move is waiting for the Supervising Principal", (c) =>
    text(c, row(c, c.first).locator('.badge'), /Supervising Principal/i, 'First stage'),
  ),
  add("The second client's row shows that the move is waiting for Tax Operations", (c) =>
    text(c, row(c, c.second).locator('.badge'), /Tax Operations/i, 'Second stage'),
  ),
  add('Both rows show their current mailing addresses', async (c) => {
    for (const p of [c.first, c.second]) {
      const s = await row(c, p).locator('td').nth(3).innerText();
      c.assert(
        p.old.split(', ').every((part) => s.includes(part)),
        'Current address',
      );
    }
  }),
  add('The Tax Operations reviewer approves the move and opens the Clients list', async (c) => {
    await uiApprove(c, 'TAX_OPERATIONS');
    await list(c, 'TAX_OPERATIONS');
  }),
  add("The client's row is no longer marked as pending", async (c) => {
    await row(c).waitFor();
    c.assert((await row(c).locator('.badge').count()) === 0, 'No pending badge');
  }),
  add('The row shows the new mailing address', (c) =>
    text(
      c,
      row(c).locator('td').nth(3),
      /123 Broadway.*New York,\s*NY\s*10001/is,
      'New mailing address',
    ),
  ),
  add(
    'The address changes to approve count and the no open changes count are shown on the Clients list',
    counts,
  ),
  add(
    'An Advisor proposes a valid move to another state for that client and returns to the Clients list',
    async (c) => {
      await uiPropose(c);
      c.expectedPending = c.pending + 1;
      await list(c);
    },
  ),
  add('The Supervising Principal approves the move and returns to the Clients list', async (c) => {
    await uiApprove(c, 'SUPERVISING_PRINCIPAL');
    c.expectedPending = c.pending;
    await list(c, 'SUPERVISING_PRINCIPAL');
  }),
  add(
    'The Tax Operations reviewer approves the move and returns to the Clients list',
    async (c) => {
      await uiApprove(c, 'TAX_OPERATIONS');
      c.expectedPending = c.pending - 1;
      await list(c, 'TAX_OPERATIONS');
    },
  ),
  add('The address changes to approve count is higher by one', (c) =>
    countCheck(c, 'Address changes to approve', c.pending + 1),
  ),
  add('The address changes to approve count stays the same', (c) =>
    countCheck(c, 'Address changes to approve', c.pending),
  ),
  add('The address changes to approve count is lower by one', (c) =>
    countCheck(c, 'Address changes to approve', c.pending - 1),
  ),
  add('The no open changes count is lower by one', (c) =>
    countCheck(c, 'No open changes', c.closed - 1),
  ),
  add('The no open changes count stays the same', (c) =>
    countCheck(c, 'No open changes', c.closed),
  ),
  add('The no open changes count is higher by one', (c) =>
    countCheck(c, 'No open changes', c.closed + 1),
  ),
  add(
    ['The subtitle reflects the updated pending count', 'The subtitle reflects the pending count'],
    async (c) => {
      const n = c.expectedPending;
      const s = await c.page.locator('.subtitle').innerText();
      c.assert(
        n === 0
          ? /open a client/i.test(s)
          : new RegExp(`\\b${n}\\b.*address.*approval`, 'i').test(s),
        'Subtitle pending count',
      );
    },
  ),
  add('The Supervising Principal opens the Clients list', (c) => list(c, 'SUPERVISING_PRINCIPAL')),
  add('The Tax Operations reviewer opens the Clients list', (c) => list(c, 'TAX_OPERATIONS')),
  add('The pending count note says the moves are waiting for the selected reviewer', (c) =>
    text(
      c,
      stat(c, 'Address changes to approve').locator('.stat-note'),
      /waiting for you/i,
      'Selected reviewer note',
    ),
  ),
  add(
    'At least one move is waiting for Tax Operations and no move is waiting for Supervising Principal approval',
    (c) => setup(c, true),
  ),
  add(
    'At least one move is waiting for Supervising Principal approval and no move is waiting for Tax Operations',
    (c) => setup(c),
  ),
  add('The pending count note names Tax Operations as the next reviewer', (c) =>
    text(
      c,
      stat(c, 'Address changes to approve').locator('.stat-note'),
      /Tax Operations/i,
      'Tax reviewer note',
    ),
  ),
  add('The pending count note names the Supervising Principal as the next reviewer', (c) =>
    text(
      c,
      stat(c, 'Address changes to approve').locator('.stat-note'),
      /Supervising Principal/i,
      'Principal reviewer note',
    ),
  ),
  add('The note does not say the moves are waiting for the selected reviewer', async (c) => {
    const s = await stat(c, 'Address changes to approve').locator('.stat-note').innerText();
    c.assert(!/waiting for you/i.test(s), 'Not waiting for selected reviewer');
  }),
  add('An Advisor opens the Clients list and selects the To approve filter', async (c) => {
    await list(c);
    await filter(c);
  }),
  add(
    'The Supervising Principal opens the Clients list and selects the To approve filter',
    async (c) => {
      await list(c, 'SUPERVISING_PRINCIPAL');
      await filter(c);
    },
  ),
  add(
    'The Tax Operations reviewer opens the Clients list and selects the To approve filter',
    async (c) => {
      await list(c, 'TAX_OPERATIONS');
      await filter(c);
    },
  ),
  add('The list includes both clients', async (c) => {
    await row(c, c.first).waitFor();
    await row(c, c.second).waitFor();
  }),
  add(
    'The Tax Operations reviewer approves the move and selects the To approve filter on the Clients list',
    async (c) => {
      await uiApprove(c, 'TAX_OPERATIONS');
      await list(c, 'TAX_OPERATIONS');
      await filter(c);
    },
  ),
  add("The client's row is absent from the filtered list", async (c) => {
    await c.page.locator('.table-card').waitFor();
    c.assert((await row(c).count()) === 0, 'Completed client absent from filtered rows');
  }),
];
async function approvalHistory(c, name, roleName) {
  const events = history(c).locator('li');
  await events.first().waitFor();
  const n = await events.count();
  let found = false;
  for (let i = 0; i < n; i++) {
    const e = events.nth(i);
    if (
      (await e.locator('.timeline-hd b').innerText()) === 'Approved' &&
      (await e.innerText()).includes(name) &&
      (await e.innerText()).includes(roleName) &&
      (await e.locator('time').count()) === 1
    )
      found = true;
  }
  c.assert(found, `${roleName} approval with name and time`);
}
export default steps;
