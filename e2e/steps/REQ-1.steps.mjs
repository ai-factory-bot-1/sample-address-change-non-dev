/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Jordan Lee', role: 'TAX_OPERATIONS' };
const addr = (state = 'NY') => ({
  line1: '123 Example Street',
  city: 'Albany',
  state,
  postalCode: '12207',
});
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = async (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const detail = (c, client = c.clients[0]) => get(c, `/api/clients/${client.id}`);
async function init(c) {
  if (!c.clients) {
    c.clients = (await get(c, '/api/clients')).clients;
    c.original = c.clients.map((x) => x.effectiveAddress);
  }
}
async function propose(c, i = 0, same = false) {
  await init(c);
  const client = c.clients[i];
  const proposed = addr(
    same ? client.effectiveAddress.state : client.effectiveAddress.state === 'NY' ? 'NJ' : 'NY',
  );
  const r = await post(c, `/api/clients/${client.id}/address-changes`, {
    actor: advisor,
    proposedAddress: proposed,
  });
  if (!r.ok()) throw new Error(`Setup proposal failed: ${r.status()} ${await r.text()}`);
  const v = await r.json();
  c.changes ||= [];
  c.changes[i] = v.addressChanges[0];
  c.proposed ||= [];
  c.proposed[i] = proposed;
}
async function approve(c, i, actor) {
  const r = await post(c, `/api/address-changes/${c.changes[i].id}/approve`, { actor });
  if (!r.ok()) throw new Error(`Setup approval failed: ${r.status()} ${await r.text()}`);
  return r.json();
}
async function setup(c, i, stage) {
  await propose(c, i, stage === 'same');
  if (stage === 'tax' || stage === 'effective') await approve(c, i, principal);
  if (stage === 'effective') await approve(c, i, tax);
}
async function open(c, role, path = '/clients') {
  await c.page.goto(c.baseUrl + path);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
}
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changes[0].id}`, exact: true });
const row = (c, i) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: c.clients[i].name, exact: true }) });
const summary = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.locator('dt', { hasText: 'Address changes to approve' }) });
async function clientPage(c, role) {
  await open(c, role, `/clients/${c.clients[0].id}`);
}
async function uiApprove(c, role) {
  await clientPage(c, role);
  const response = c.page.waitForResponse(
    (r) => r.url().includes('/approve') && r.request().method() === 'POST',
  );
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await response;
}
async function apiAttempt(c, actor) {
  c.before = await detail(c);
  c.response = await post(c, `/api/address-changes/${c.changes[0].id}/approve`, { actor });
  c.body = await c.response.json();
}
const entries = [];
const step = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
const check = (c, condition, message) => c.assert(condition, message);
step(
  [
    'A fictional client has a current mailing address and no pending address change',
    'A fictional client has no pending address change',
    'A fictional client has an account number',
    'A fictional client has a name and a current mailing address',
  ],
  init,
);
step('A fictional client has a state move waiting for Supervising Principal approval', (c) =>
  setup(c, 0, 'principal'),
);
step(
  [
    'A fictional client has a state move waiting for Tax Operations approval',
    'A fictional client has a state move waiting for Tax Operations approval after a named Supervising Principal approved it',
  ],
  async (c) => {
    await setup(c, 0, 'tax');
    await clientPage(c, 'TAX_OPERATIONS');
  },
);
step("A fictional client's state move is effective after both approvals", (c) =>
  setup(c, 0, 'effective'),
);
step('Another fictional client has a state move waiting for Tax Operations approval', (c) =>
  setup(c, 1, 'tax'),
);
step('A third fictional client has an effective state move', (c) => setup(c, 2, 'effective'));
step('A fourth fictional client has an effective same-state change', (c) => setup(c, 3, 'same'));
step('Two fictional clients have state moves waiting for Tax Operations approval', async (c) => {
  await setup(c, 0, 'tax');
  await setup(c, 1, 'tax');
});
step('Only one of those clients matches a chosen client-list search text', async (c) => {
  c.search = c.clients[0].name;
});
step(
  'A fictional client has a state move that was already waiting for Supervising Principal approval at go-live',
  async () => {
    throw new Error(
      'Cannot set up a go-live pending change: the seed contains none and the API cannot create a legacy record',
    );
  },
);
step('The change has existing history entries', async (c) => {
  c.earlier = (await detail(c)).addressChanges[0].history;
});
step(
  [
    'An Advisor submits a valid address in another state for the client',
    'An Advisor submits a valid state move for the client',
  ],
  async (c) => {
    await propose(c);
    await clientPage(c, 'ADVISOR');
  },
);
step('An Advisor submits a different valid address in the same state for the client', async (c) => {
  await propose(c, 0, true);
  await clientPage(c, 'ADVISOR');
});
step(
  [
    'A Supervising Principal approves the change',
    'A Supervising Principal approves the existing change',
  ],
  async (c) => {
    c.earlier = (await detail(c)).addressChanges[0].history;
    await uiApprove(c, 'SUPERVISING_PRINCIPAL');
  },
);
step(
  [
    'A Tax Operations user reviews the flagged tax documents and approves the change',
    'A different Tax Operations demo user approves the change',
  ],
  async (c) => {
    c.earlier = (await detail(c)).addressChanges[0].history;
    await uiApprove(c, 'TAX_OPERATIONS');
  },
);
step(
  [
    'A Tax Operations user requests approval through the API',
    'A Tax Operations user requests approval again through the API',
    'A different Tax Operations demo user requests approval through the API',
  ],
  (c) => apiAttempt(c, tax),
);
step('An Advisor requests approval through the API', (c) => apiAttempt(c, advisor));
step('A Supervising Principal requests approval through the API', (c) => apiAttempt(c, principal));
step('A Tax Operations actor with the same name requests approval through the API', (c) =>
  apiAttempt(c, { ...tax, name: principal.name }),
);
step(
  [
    "The user requests the client's details through the API",
    "The Advisor requests the client's details through the API",
    "The Supervising Principal requests the client's details through the API",
    "The actor requests the client's details through the API",
  ],
  async (c) => {
    c.after = await detail(c);
  },
);
step(
  [
    'The client details show the same current address, approval stage and change history as before the attempt',
    'The client details show the same current address, effective status and change history as before the attempt',
  ],
  async (c) => {
    check(
      c,
      JSON.stringify(c.after.client.effectiveAddress) ===
        JSON.stringify(c.before.client.effectiveAddress) &&
        JSON.stringify(c.after.addressChanges) === JSON.stringify(c.before.addressChanges),
      'Client state changed after refusal',
    );
  },
);
step(
  [
    'The approval response explains that Tax Operations cannot approve at this step without including client personal data',
    'The approval response explains the role mismatch without including client personal data',
    'The approval response explains why the approval was refused without including client personal data',
    'The approval response explains that the same identity cannot give both approvals without including client personal data',
  ],
  async (c) => {
    const text = JSON.stringify(c.body);
    check(
      c,
      !c.response.ok() &&
        !!c.body.error?.message &&
        ![
          c.clients[0].name,
          c.clients[0].email,
          c.clients[0].accountNumber,
          c.original[0].line1,
        ].some((x) => text.includes(x)),
      'Refusal must explain the error without personal data',
    );
  },
);
step(
  [
    'An Advisor requests another valid address change for the client through the API',
    'An Advisor submits another valid address change for the client through the API',
  ],
  async (c) => {
    c.response = await post(c, `/api/clients/${c.clients[0].id}/address-changes`, {
      actor: advisor,
      proposedAddress: { ...addr('CA'), line1: '456 Example Road' },
    });
    c.body = await c.response.json();
  },
);
step('The request is refused because an address change is already pending', (c) =>
  check(
    c,
    c.response.status() === 409 && /already|pending|waiting/i.test(c.body.error?.message || ''),
    'Expected pending-change refusal',
  ),
);
step('The request is accepted', (c) => check(c, c.response.ok(), 'Expected request accepted'));
step('The response shows the change as effective', (c) =>
  check(c, c.body.addressChanges[0].status === 'EFFECTIVE', 'Expected effective change'),
);
step('The change is waiting for Supervising Principal approval', async (c) => {
  check(
    c,
    /Supervising Principal/i.test(await card(c).locator('.approval > p').first().innerText()),
    'Expected Principal next',
  );
});
step('The change is waiting for Tax Operations approval', async (c) => {
  check(
    c,
    /Tax Operations/i.test(await card(c).locator('.approval > p').first().innerText()),
    'Expected Tax Operations next',
  );
});
step(
  [
    "The client's current mailing address remains unchanged",
    'The current mailing address is shown',
    'The original mailing address is shown as current',
  ],
  async (c) => {
    check(
      c,
      (await c.page.getByTestId('effective-address').innerText()) === fmt(c.original[0]),
      'Original address should remain current',
    );
  },
);
step(
  [
    "The new address is the client's current mailing address",
    "The proposed address is the client's current mailing address",
  ],
  async (c) =>
    check(
      c,
      (await c.page.getByTestId('effective-address').innerText()) === fmt(c.proposed[0]),
      'Proposed address should be current',
    ),
);
step(
  [
    'The change shows the State tax residency certification and State withholding election form for review',
    'Both flagged tax documents are shown',
  ],
  async (c) => {
    const docs = await card(c).locator('.doc-list li').allTextContents();
    check(
      c,
      docs.includes('State tax residency certification') &&
        docs.includes('State withholding election form'),
      'Both tax documents must be flagged',
    );
  },
);
step('The change is effective with no approval step and no flagged documents', async (c) => {
  const a = card(c);
  check(
    c,
    /effective/i.test(await a.locator('.badge').innerText()) &&
      (await a.locator('.doc-list li').count()) === 0 &&
      (await a.locator('.steps li').count()) === 2,
    'Same-state change should be effective without approval or documents',
  );
});
step('The change is effective', async (c) => {
  check(
    c,
    /effective/i.test(await card(c).locator('.badge').innerText()),
    'Change should be effective',
  );
});
step("The change history shows the Supervising Principal's approval", async (c) => {
  const items = await card(c)
    .getByRole('region', { name: 'History', exact: true })
    .locator('li')
    .allTextContents();
  check(
    c,
    items.some(
      (t) => /Approved/i.test(t) && /Supervising Principal/i.test(t) && t.includes(principal.name),
    ),
    'Principal approval missing',
  );
});
step('The earlier history entries remain visible', async (c) => {
  const items = await card(c)
    .getByRole('region', { name: 'History', exact: true })
    .locator('li')
    .allTextContents();
  check(
    c,
    c.earlier.every((e) => items.some((t) => t.includes(e.action) && t.includes(e.detail))),
    'Earlier history missing',
  );
});
step('The change history shows the approval and the existing history entries', async (c) => {
  const h = (await detail(c)).addressChanges[0].history;
  check(
    c,
    c.earlier.every((e) => h.some((x) => JSON.stringify(x) === JSON.stringify(e))) &&
      h.some((e) => e.action === 'Approved' && e.role === 'SUPERVISING_PRINCIPAL'),
    'History must preserve existing entries and approval',
  );
});
step(
  "The change history shows each approval with the approver's name, role and time",
  async (c) => {
    const items = card(c).getByRole('region', { name: 'History', exact: true }).locator('li');
    const contents = await items.allTextContents();
    const times = await items
      .locator('time')
      .evaluateAll((xs) => xs.map((x) => x.getAttribute('datetime')));
    check(
      c,
      [
        [principal, 'Supervising Principal'],
        [tax, 'Tax Operations'],
      ].every(([a, role]) =>
        contents.some(
          (t, i) => /Approved/i.test(t) && t.includes(a.name) && t.includes(role) && !!times[i],
        ),
      ),
      'Both approvals need name, role and time',
    );
  },
);
step(
  'The change history shows the previous address, the new address, when it took effect and who made it effective',
  async (c) => {
    const items = card(c).getByRole('region', { name: 'History', exact: true }).locator('li');
    const text = await items.allTextContents();
    const times = await items
      .locator('time')
      .evaluateAll((xs) => xs.map((x) => x.getAttribute('datetime')));
    check(
      c,
      text.some(
        (t, i) =>
          t.includes('Address effective') &&
          t.includes(tax.name) &&
          t.includes(fmt(c.original[0])) &&
          t.includes(fmt(c.proposed[0])) &&
          !!times[i],
      ),
      'Effective history missing details',
    );
  },
);
step('An Advisor chooses a different state in the address change form', async (c) => {
  await clientPage(c, 'ADVISOR');
  await c.page.getByLabel('State', { exact: true }).selectOption('NY');
});
step(
  'The hint shows that the Supervising Principal approves first and Tax Operations approves second',
  async (c) => {
    const t = await c.page.locator('.route-hint').innerText();
    check(
      c,
      /Supervising Principal.*first.*Tax Operations/i.test(t),
      'Hint should show approval order',
    );
  },
);
step(
  'The hint says the current address stays in effect until the approvals are complete',
  async (c) => {
    check(
      c,
      /current address.*(stays|effective).*approvals.*complete/i.test(
        await c.page.locator('.route-hint').innerText(),
      ),
      'Hint should preserve current address',
    );
  },
);
step('A Supervising Principal opens the client page', (c) =>
  clientPage(c, 'SUPERVISING_PRINCIPAL'),
);
step('A Tax Operations user opens the client page', (c) => clientPage(c, 'TAX_OPERATIONS'));
step('The pending change names the Supervising Principal as next', async (c) =>
  check(
    c,
    /Supervising Principal/i.test(await card(c).locator('.approval > p').first().innerText()),
    'Principal should be next',
  ),
);
step('The pending change names Tax Operations as next', async (c) =>
  check(
    c,
    /Tax Operations/i.test(await card(c).locator('.approval > p').first().innerText()),
    'Tax Operations should be next',
  ),
);
step(
  'The progress steps include Supervising Principal approval followed by Tax Operations approval',
  async (c) => {
    const labels = await card(c).locator('.steps .step-label').allTextContents();
    check(
      c,
      labels.indexOf('Supervising Principal approval') >= 0 &&
        labels.indexOf('Tax Operations approval') >
          labels.indexOf('Supervising Principal approval'),
      'Approval order missing',
    );
  },
);
step(
  'The progress steps show the Principal approval completed and Tax Operations approval current',
  async (c) => {
    const steps = card(c).locator('.steps li');
    check(
      c,
      (await steps.nth(1).getAttribute('class')).includes('is-done') &&
        (await steps.nth(2).getAttribute('aria-current')) === 'step',
      'Incorrect progress',
    );
  },
);
step(
  [
    'The approval action is available to the Supervising Principal',
    'The approval action is available to Tax Operations',
  ],
  async (c) =>
    check(
      c,
      await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .isEnabled(),
      'Approval should be available',
    ),
);
step('The approval action is not available', async (c) => {
  await card(c).locator('.approval').waitFor();
  check(
    c,
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Approval should not be offered',
  );
});
step('The locked note identifies the Supervising Principal as the next approver', async (c) =>
  check(
    c,
    /Supervising Principal/i.test(await card(c).locator('.approval .locked').innerText()),
    'Locked note should name Principal',
  ),
);
step('The locked note identifies Tax Operations as the next approver', async (c) =>
  check(
    c,
    /Tax Operations/i.test(await card(c).locator('.approval .locked').innerText()),
    'Locked note should name Tax Operations',
  ),
);
step('The application is open', (c) => open(c, 'ADVISOR'));
step(
  [
    'A user selects Tax Operations in the Acting as picker',
    'The user selects Tax Operations in the Acting as picker',
  ],
  (c) => c.page.getByLabel('Acting as', { exact: true }).selectOption('TAX_OPERATIONS'),
);
step('A user has selected Tax Operations in the Acting as picker', (c) =>
  open(c, 'TAX_OPERATIONS'),
);
step('The user reloads the application', (c) => c.page.reload());
step(
  'The picker includes Advisor, Supervising Principal, Operations and Tax Operations',
  async (c) => {
    const options = await c.page
      .getByLabel('Acting as', { exact: true })
      .locator('option')
      .allTextContents();
    check(
      c,
      ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'].every((x) =>
        options.includes(x),
      ),
      'Role missing',
    );
  },
);
step('Tax Operations remains selected', async (c) =>
  check(
    c,
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
    'Role not restored',
  ),
);
step(
  [
    "The top bar shows a Tax Operations demo identity distinct from the Supervising Principal's identity",
    'The top bar shows the Tax Operations demo identity',
  ],
  async (c) =>
    check(
      c,
      (await c.page.locator('.topbar .user-name').innerText()) === tax.name &&
        tax.name !== principal.name,
      'Incorrect demo identity',
    ),
);
step('A caller requests the client list through the API', async (c) => {
  c.list = (await get(c, '/api/clients')).clients;
});
step("The first client's entry identifies the Supervising Principal approval step", (c) =>
  check(
    c,
    c.list.find((x) => x.id === c.clients[0].id).pendingChangeStatus ===
      'PENDING_PRINCIPAL_APPROVAL',
    'First stage wrong',
  ),
);
step("The second client's entry identifies the Tax Operations approval step", (c) =>
  check(
    c,
    c.list.find((x) => x.id === c.clients[1].id).pendingChangeStatus ===
      'PENDING_TAX_OPERATIONS_APPROVAL',
    'Second stage wrong',
  ),
);
step("The third and fourth clients' entries have no pending approval step", (c) =>
  check(
    c,
    [2, 3].every((i) => !c.list.find((x) => x.id === c.clients[i].id).pendingChangeStatus),
    'Effective changes should not be pending',
  ),
);
step(
  ['A Tax Operations user opens the client list', 'The Tax Operations user opens the client list'],
  (c) => open(c, 'TAX_OPERATIONS'),
);
step(
  [
    'A Supervising Principal opens the client list',
    'The Supervising Principal opens the client list',
  ],
  (c) => open(c, 'SUPERVISING_PRINCIPAL'),
);
step('The Advisor opens the client list', (c) => open(c, 'ADVISOR'));
step(
  "The first client's row names the Supervising Principal as next and shows the current mailing address",
  async (c) => {
    const t = await row(c, 0).innerText();
    check(
      c,
      /Supervising Principal/i.test(t) && t.includes(c.original[0].line1),
      'First row should show next role and address',
    );
  },
);
step(
  "The second client's row names Tax Operations as next and shows the current mailing address",
  async (c) => {
    const t = await row(c, 1).innerText();
    check(
      c,
      /Tax Operations/i.test(t) && t.includes(c.original[1].line1),
      'Second row should show next role and address',
    );
  },
);
step('The address changes to approve count is shown on the client list', async (c) => {
  await open(c, 'ADVISOR');
  c.baseline = Number(await summary(c).locator('.figure').innerText());
});
step('The address changes to approve count is higher by one', async (c) => {
  c.submittedCount = Number(await summary(c).locator('.figure').innerText());
  check(c, c.submittedCount === c.baseline + 1, 'Count should increase by one');
});
step('The address changes to approve count is unchanged from after submission', async (c) =>
  check(
    c,
    Number(await summary(c).locator('.figure').innerText()) === c.submittedCount,
    'Count should remain unchanged',
  ),
);
step('The address changes to approve count is lower by one than after submission', async (c) =>
  check(
    c,
    Number(await summary(c).locator('.figure').innerText()) === c.submittedCount - 1,
    'Count should decrease by one',
  ),
);
step(
  [
    "The summary identifies the Principal's pending work as waiting for the acting role",
    'The summary identifies Tax Operations pending work as waiting for the acting role',
  ],
  async (c) =>
    check(
      c,
      /Waiting for you:\s*[1-9]/i.test(await summary(c).locator('.stat-note').innerText()),
      'Summary should identify waiting work',
    ),
);
step("The client's row shows only the last four digits of the account number", async (c) => {
  const t = await row(c, 0).locator('td').nth(2).innerText();
  check(
    c,
    t.includes(c.clients[0].accountNumber.slice(-4)) && !t.includes(c.clients[0].accountNumber),
    'Account must be masked',
  );
});
step('The list offers no action to reveal the full account number', async (c) => {
  await c.page.locator('.table-card').waitFor();
  check(
    c,
    (await c.page
      .locator('.table-card')
      .getByRole('button', { name: /reveal|show.*account/i })
      .count()) === 0,
    'Reveal action must not exist',
  );
});
async function filter(c, kind = 'tax') {
  await open(c, 'TAX_OPERATIONS');
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', {
      name: kind === 'tax' ? 'Awaiting Tax Operations' : /To approve/,
      ...(kind === 'tax' ? { exact: true } : {}),
    })
    .click();
}
step(
  [
    'A Tax Operations user opens the client list and selects the Awaiting Tax Operations filter',
    'A Tax Operations user selects the Awaiting Tax Operations filter on the client list',
    'A Tax Operations user has selected the Awaiting Tax Operations filter on the client list',
  ],
  (c) => filter(c),
);
step('A Tax Operations user opens the client list and selects the general pending filter', (c) =>
  filter(c, 'pending'),
);
step(
  'A Tax Operations user selects the Awaiting Tax Operations filter and enters the search text in the client list',
  async (c) => {
    await filter(c);
    await c.page.getByLabel('Filter clients', { exact: true }).fill(c.search);
  },
);
step("A Tax Operations user searches the client list for the client's name", async (c) => {
  await open(c, 'TAX_OPERATIONS');
  await c.page.getByLabel('Filter clients', { exact: true }).fill(c.clients[0].name);
});
step('The Tax Operations user enters search text that matches no client', (c) =>
  c.page.getByLabel('Filter clients', { exact: true }).fill('zzzz-no-client'),
);
step('The list explains that no clients match', async (c) => {
  const title = c.page.locator('.table-card .empty-title');
  check(
    c,
    /no clients match/i.test(await title.innerText()),
    'Empty list should explain that no clients match',
  );
});
step('A way back to all clients is offered', async (c) => {
  await c.page.getByRole('button', { name: 'Show all clients', exact: true }).waitFor();
});
step('The Tax Operations user returns to all clients', (c) =>
  c.page.getByRole('button', { name: 'Show all clients', exact: true }).click(),
);
step('The Tax Operations filter and search text are cleared', async (c) =>
  check(
    c,
    (await c.page.getByLabel('Filter clients', { exact: true }).inputValue()) === '' &&
      (await c.page
        .getByRole('button', { name: 'Awaiting Tax Operations', exact: true })
        .getAttribute('aria-pressed')) === 'false',
    'Filters should clear',
  ),
);
step('The client list is shown without those filters', async (c) => {
  await c.page.locator('.table-card').waitFor();
  check(
    c,
    (await c.page
      .getByRole('button', { name: 'All', exact: true })
      .getAttribute('aria-pressed')) === 'true',
    'All clients should be selected',
  );
});
step(
  [
    'The list includes the client waiting for Tax Operations',
    'The list includes the matching client',
    "The client's row is shown",
  ],
  async (c) => {
    const i = c.search ? 0 : c.changes?.[1] ? 1 : 0;
    check(c, (await row(c, i).count()) === 1, 'Expected client row');
  },
);
step('The list includes both pending clients', async (c) =>
  check(
    c,
    (await row(c, 0).count()) === 1 && (await row(c, 1).count()) === 1,
    'Both pending clients should appear',
  ),
);
step(
  'The list excludes the client waiting for the Supervising Principal and the two clients with effective changes',
  async (c) => {
    await c.page.locator('.table-card').waitFor();
    check(
      c,
      (await Promise.all([0, 2, 3].map((i) => row(c, i).count()))).every((n) => n === 0),
      'Excluded clients appeared',
    );
  },
);
step('The list excludes the other client', async (c) => {
  await c.page.locator('.table-card').waitFor();
  check(c, (await row(c, 1).count()) === 0, 'Other client appeared');
});
step('The list excludes the client with the effective change', async (c) => {
  await c.page.locator('.table-card').waitFor();
  check(c, (await row(c, 2).count()) === 0, 'Effective client appeared');
});
step("The client's link uses the client record ID without client personal data", async (c) => {
  const href = await row(c, 0)
    .getByRole('link', { name: c.clients[0].name, exact: true })
    .getAttribute('href');
  check(c, href === `/clients/${c.clients[0].id}`, 'Client link must use record ID only');
});
step(
  'The filter page address, any filter links and filter messages contain no client personal data',
  async (c) => {
    const text =
      c.page.url() +
      ' ' +
      (await c.page.locator('.toolbar').innerText()) +
      ' ' +
      (await c.page.locator('.toolbar a').evaluateAll((as) => as.map((a) => a.href).join(' ')));
    check(
      c,
      ![
        c.clients[0].name,
        c.clients[0].email,
        c.clients[0].accountNumber,
        c.original[0].line1,
      ].some((x) => text.includes(x)),
      'Filter exposes personal data',
    );
  },
);
export default entries;
