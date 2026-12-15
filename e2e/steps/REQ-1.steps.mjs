/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Chen', role: 'TAX_OPERATIONS' };
const operations = { name: 'Sam Rivera', role: 'OPERATIONS' };
const other = { line1: '123 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = async (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const view = (c) => get(c, `/api/clients/${c.client.id}`);
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.change.id}`, exact: true });
const mail = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const selectRole = async (c, role) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
const open = async (c, role = 'ADVISOR') => {
  await c.page.goto(c.baseUrl + `/clients/${c.client.id}`);
  await selectRole(c, role);
  await c.page.getByRole('heading', { name: c.client.name, exact: true }).waitFor();
};
const setup = async (c) => {
  const list = await get(c, '/api/clients');
  c.client = list.clients.find((x) => x.id === 'C-1001');
  c.original = c.client.effectiveAddress;
  c.proposed = other;
};
const propose = async (c, address = other) => {
  c.proposed = address;
  const r = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: advisor,
    proposedAddress: address,
  });
  const body = await r.json();
  if (!r.ok()) throw new Error(`Setup request failed: ${JSON.stringify(body)}`);
  c.change = body.addressChanges[0];
};
const approve = async (c, actor) => {
  c.response = await post(c, `/api/address-changes/${c.change.id}/approve`, { actor });
  c.body = await c.response.json();
};
const pending = async (c, stage) => {
  await setup(c);
  await propose(c);
  if (stage !== 'principal') {
    await approve(c, principal);
    if (!c.response.ok()) throw new Error('Could not set up principal approval');
  }
  if (stage === 'complete') {
    await approve(c, tax);
    if (!c.response.ok()) throw new Error('Could not set up final approval');
  }
  c.before = await view(c);
};
const uiApprove = async (c, role) => {
  await open(c, role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
};
const checkStatus = async (c, status) => {
  const v = await view(c);
  c.assert(
    v.addressChanges.find((x) => x.id === c.change.id)?.status === status,
    `Expected ${status}`,
  );
};
const checkApproval = async (c, name, role) => {
  const items = history(c).locator('li');
  const item = items
    .filter({ has: c.page.getByText('Approved', { exact: true }) })
    .filter({ hasText: name });
  const text = await item.innerText();
  c.assert(
    text.includes(name) &&
      text.includes(role) &&
      !!(await item.locator('time').getAttribute('datetime')),
    `Approval by ${name}, role and time expected`,
  );
};
const docs = async (c) => {
  const items = card(c).locator('.doc-list li');
  const texts = await items.allTextContents();
  c.assert(
    texts.some((x) => x.includes('State tax residency certification')) &&
      texts.some((x) => x.includes('State withholding election form')),
    'Both flagged tax documents expected',
  );
};
const badge = async (c, text) => {
  const t = await card(c).locator('.badge').innerText();
  c.assert(t.includes(text), `Expected status ${text}, got ${t}`);
};
const listRow = (c, client = c.client) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: client.name, exact: true }) });
const stat = (c, label) =>
  c.page.locator('.summary .stat').filter({ has: c.page.getByText(label, { exact: true }) });
export default [
  entry('A synthetic client has a current mailing address and no pending address change', setup),
  entry(
    'A synthetic client has an out-of-state move waiting for Supervising Principal approval',
    (c) => pending(c, 'principal'),
  ),
  entry(
    'A synthetic client has an out-of-state move waiting for Tax Operations after Supervising Principal approval',
    (c) => pending(c, 'tax'),
  ),
  entry(
    "A synthetic client's out-of-state move has both approvals and the new address is effective",
    (c) => pending(c, 'complete'),
  ),
  entry('An Advisor submits a valid address in another state', async (c) => {
    await propose(c);
    await open(c);
  }),
  entry('An Advisor submits a different valid address in the same state', async (c) => {
    await propose(c, { ...c.original, line1: '99 Main Street' });
    await open(c);
  }),
  entry('The change is shown as waiting for Supervising Principal approval', (c) =>
    badge(c, 'Waiting for Supervising Principal'),
  ),
  entry('The change is shown as waiting for Tax Operations', (c) =>
    badge(c, 'Waiting for Tax Operations'),
  ),
  entry('The current mailing address remains in effect', async (c) => {
    if (!c.page.url().includes('/clients/')) await open(c);
    c.assert(
      (await mail(c).getByTestId('effective-address').innerText()) === fmt(c.original),
      'Original address must remain effective',
    );
  }),
  entry(
    ['The new address is shown as effective', 'The new mailing address is shown as effective'],
    async (c) => {
      c.assert(
        (await mail(c).getByTestId('effective-address').innerText()) === fmt(c.proposed),
        'New address must be effective',
      );
    },
  ),
  entry(
    [
      'The change shows the State tax residency certification and State withholding election form as flagged for review',
      'The card shows the State tax residency certification and State withholding election form',
    ],
    docs,
  ),
  entry('The change has no flagged documents or approval step', async (c) => {
    c.assert(
      (await card(c).locator('.doc-list li').count()) === 0 &&
        (await card(c).locator('.steps .step').count()) === 2,
      'Same-state change should have no documents or approval steps',
    );
  }),
  entry('The named demo Supervising Principal opens the client profile', (c) =>
    open(c, principal.role),
  ),
  entry('The named demo Tax Operations reviewer opens the client profile', (c) =>
    open(c, tax.role),
  ),
  entry(['An Advisor opens the client profile', 'An Advisor has the client profile open'], (c) =>
    open(c),
  ),
  entry(
    'The change card shows the Supervising Principal approval as the current step and Tax Operations approval as the next step',
    async (c) => {
      const steps = card(c).getByRole('list', { name: 'Progress', exact: true });
      const p = steps
        .locator('li')
        .filter({ has: c.page.getByText('Supervising Principal approval', { exact: true }) });
      const t = steps
        .locator('li')
        .filter({ has: c.page.getByText('Tax Operations approval', { exact: true }) });
      c.assert(
        (await p.getAttribute('aria-current')) === 'step' &&
          (await t.getAttribute('class')).includes('is-upcoming'),
        'Principal must be current, tax upcoming',
      );
    },
  ),
  entry(
    'The change card shows Supervising Principal approval completed and Tax Operations approval as the current step',
    async (c) => {
      const steps = card(c).getByRole('list', { name: 'Progress', exact: true });
      const p = steps
        .locator('li')
        .filter({ has: c.page.getByText('Supervising Principal approval', { exact: true }) });
      const t = steps
        .locator('li')
        .filter({ has: c.page.getByText('Tax Operations approval', { exact: true }) });
      c.assert(
        (await p.getAttribute('class')).includes('is-done') &&
          (await t.getAttribute('aria-current')) === 'step',
        'Principal must be complete, tax current',
      );
    },
  ),
  entry(
    [
      'The approve action is available',
      'The final approval action becomes available without reloading the page',
    ],
    async (c) => {
      c.assert(
        await card(c)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .isEnabled(),
        'Approve action should be enabled',
      );
    },
  ),
  entry('The approve action is not available', async (c) => {
    await card(c).locator('.approval').waitFor();
    c.assert(
      (await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count()) === 0,
      'Approve action should be absent',
    );
  }),
  entry('The named demo Supervising Principal approves the move', (c) =>
    uiApprove(c, principal.role),
  ),
  entry('The named demo Tax Operations reviewer approves the move', (c) => uiApprove(c, tax.role)),
  entry(
    [
      "The change history shows the Supervising Principal's approval with name, role and time",
      'The card shows the Supervising Principal approval with name, role and time',
      'The card shows the completed Supervising Principal approval with name, role and time',
    ],
    (c) => checkApproval(c, 'Priya Shah', 'Supervising Principal'),
  ),
  entry(
    [
      "The change history shows both approvals with each reviewer's name, role and time",
      'The history shows both approvals with name, role and time',
    ],
    async (c) => {
      await checkApproval(c, 'Priya Shah', 'Supervising Principal');
      await checkApproval(c, 'Taylor Chen', 'Tax Operations');
    },
  ),
  entry('The change history shows the earlier request and approval entries', async (c) => {
    await open(c);
    const h = history(c);
    await h.waitFor();
    c.earlier = await h.locator('li').allTextContents();
    c.assert(
      c.earlier.some((x) => x.includes('Address change requested')) &&
        c.earlier.some((x) => x.includes('Approved')),
      'Request and approval expected',
    );
  }),
  entry('The earlier history entries remain visible', async (c) => {
    const now = await history(c).locator('li').allTextContents();
    c.assert(
      c.earlier.every((x) => now.includes(x)),
      'Earlier history must remain',
    );
  }),
  entry(
    'The client history shows the previous address, new address, effective time and who made the change',
    async (c) => {
      const h = history(c);
      const t = await h.innerText();
      c.assert(
        t.includes(fmt(c.original)) &&
          t.includes(fmt(c.proposed)) &&
          t.includes('Alex Morgan') &&
          (await h
            .locator('li')
            .filter({ has: c.page.getByText('Address effective', { exact: true }) })
            .locator('time[datetime]')
            .count()) === 1,
        'History must show addresses, requester and effective time',
      );
    },
  ),
  entry('The move is no longer shown as pending', async (c) => {
    await card(c).waitFor();
    c.assert(
      (await card(c).locator('.badge-flag').count()) === 0 &&
        (await mail(c).locator('.pending-note').count()) === 0,
      'Move must not be pending',
    );
  }),
  entry('An Advisor attempts to approve the move through the API', (c) => approve(c, advisor)),
  entry('An Operations user attempts to approve the move through the API', (c) =>
    approve(c, operations),
  ),
  entry(
    'The named demo Supervising Principal attempts to approve the move again through the API',
    (c) => approve(c, principal),
  ),
  entry(
    [
      'The named demo Tax Operations reviewer attempts to approve the move through the API',
      'The named demo Tax Operations reviewer attempts to approve the move again through the API',
      'The named demo Tax Operations reviewer approves the move through the API',
    ],
    (c) => approve(c, tax),
  ),
  entry(
    'A caller attempts approval through the API using the Supervising Principal role and a name other than the named demo Supervising Principal',
    (c) => approve(c, { ...principal, name: 'Another Principal' }),
  ),
  entry(
    "A caller attempts approval through the API using the Tax Operations role and the named Supervising Principal's name",
    (c) => approve(c, { ...tax, name: principal.name }),
  ),
  entry('The API refuses the approval and explains why', async (c) =>
    c.assert(
      !c.response.ok() && !!c.body.error?.message,
      'Approval must be refused with an explanation',
    ),
  ),
  entry(
    [
      'The client API shows the same address and unchanged change history',
      'The client API shows the effective address and change history unchanged',
    ],
    async (c) => {
      const v = await view(c);
      c.assert(
        JSON.stringify(v.client.effectiveAddress) ===
          JSON.stringify(c.before.client.effectiveAddress) &&
          JSON.stringify(v.addressChanges) === JSON.stringify(c.before.addressChanges),
        'Address and history must be unchanged',
      );
    },
  ),
  entry('The move remains waiting for Supervising Principal approval', (c) =>
    checkStatus(c, 'PENDING_PRINCIPAL_APPROVAL'),
  ),
  entry('The move remains waiting for Tax Operations', (c) =>
    checkStatus(c, 'PENDING_TAX_OPERATIONS_APPROVAL'),
  ),
  entry('The move remains complete', (c) => checkStatus(c, 'EFFECTIVE')),
  entry('An Advisor attempts to submit another address change through the API', async (c) => {
    c.response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
      actor: advisor,
      proposedAddress: { ...other, line1: '987 Broadway' },
    });
    c.body = await c.response.json();
  }),
  entry('The API refuses the new address change', async (c) =>
    c.assert(!c.response.ok(), 'Second request must be refused'),
  ),
  entry(
    'The client API shows the original move still pending and the current address still in effect',
    async (c) => {
      const v = await view(c);
      c.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(c.original) &&
          JSON.stringify(v.addressChanges) === JSON.stringify(c.before.addressChanges),
        'Original pending move and address must remain',
      );
    },
  ),
  entry('The address change form is locked', async (c) => {
    const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
    await form.waitFor();
    c.assert(
      (await form.locator('form').count()) === 0 &&
        (await form.getByRole('button', { name: 'Submit address change', exact: true }).count()) ===
          0,
      'Form should be locked',
    );
  }),
  entry(
    'The mailing address card says the current address stays in effect until both approvals are recorded',
    async (c) => {
      const t = await mail(c).locator('.pending-note').innerText();
      c.assert(
        /current address.*stays in effect/i.test(t) && /both approvals/i.test(t),
        'Both approvals must be required',
      );
    },
  ),
  entry(
    'The mailing address card shows the move is waiting for the Supervising Principal',
    async (c) =>
      c.assert(
        (await mail(c).locator('.pending-note').innerText()).includes('Supervising Principal'),
        'Must wait for principal',
      ),
  ),
  entry('The mailing address card shows the move is waiting for Tax Operations', async (c) =>
    c.assert(
      (await mail(c).locator('.pending-note').innerText()).includes('Tax Operations'),
      'Must wait for tax',
    ),
  ),
  entry('The change card shows that the move is waiting for Tax Operations', (c) =>
    badge(c, 'Waiting for Tax Operations'),
  ),
  entry('An Advisor chooses a different state in the address change form', async (c) => {
    await open(c);
    await c.page.getByLabel('State', { exact: true }).selectOption('NY');
  }),
  entry(
    'The form explains that Supervising Principal and Tax Operations approvals are required before the new address takes effect',
    async (c) => {
      const t = await c.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .locator('.route-hint')
        .innerText();
      c.assert(
        /Supervising Principal/i.test(t) &&
          /Tax Operations/i.test(t) &&
          /before.*takes effect/i.test(t),
        'Hint must describe both approvals before effect',
      );
    },
  ),
  entry('The application is open without signing in', async (c) =>
    c.page.goto(c.baseUrl + '/clients'),
  ),
  entry('A user opens the acting role picker', async (c) =>
    c.page.getByLabel('Acting as', { exact: true }).click(),
  ),
  entry(
    'The picker offers Advisor, Supervising Principal, Operations and Tax Operations',
    async (c) => {
      const texts = await c.page
        .getByLabel('Acting as', { exact: true })
        .locator('option')
        .allTextContents();
      c.assert(
        ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'].every((x) =>
          texts.includes(x),
        ),
        'All four roles expected',
      );
    },
  ),
  entry(
    [
      'A user selects Tax Operations in the acting role picker',
      'The user selects Tax Operations in the acting role picker',
    ],
    (c) => selectRole(c, tax.role),
  ),
  entry('A user has selected Tax Operations in the acting role picker', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await selectRole(c, tax.role);
  }),
  entry('The user reloads the application', async (c) => c.page.reload()),
  entry('Tax Operations is selected in the acting role picker', async (c) =>
    c.assert(
      (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === tax.role,
      'Tax Operations should be restored',
    ),
  ),
  entry("The top bar shows the named Tax Operations demo user's name and initials", async (c) => {
    const chip = c.page.locator('.topbar .user-chip');
    const t = await chip.innerText();
    c.assert(
      t.includes('Taylor Chen') && t.includes('TC'),
      'Tax reviewer name and initials expected',
    );
  }),
  entry(
    'The name is different from the named Operations user and the named Supervising Principal',
    async (c) => {
      const name = await c.page.locator('.topbar .user-name').innerText();
      c.assert(
        name === tax.name && name !== operations.name && name !== principal.name,
        'Reviewer must be distinct',
      );
    },
  ),
  entry('The API accepts the approval and shows the new address as effective', async (c) =>
    c.assert(
      c.response.ok() &&
        JSON.stringify(c.body.client?.effectiveAddress) === JSON.stringify(c.proposed) &&
        c.body.addressChanges?.find((x) => x.id === c.change.id)?.status === 'EFFECTIVE',
      'Final approval should make address effective',
    ),
  ),
  entry('A caller requests the client list through the API', async (c) => {
    c.list = await get(c, '/api/clients');
  }),
  entry(
    "The client's entry shows that the move is waiting for the Supervising Principal",
    async (c) =>
      c.assert(
        c.list.clients.find((x) => x.id === c.client.id)?.pendingChangeStatus ===
          'PENDING_PRINCIPAL_APPROVAL',
        'Principal status expected',
      ),
  ),
  entry("The client's entry shows that the move is waiting for Tax Operations", async (c) =>
    c.assert(
      c.list.clients.find((x) => x.id === c.client.id)?.pendingChangeStatus ===
        'PENDING_TAX_OPERATIONS_APPROVAL',
      'Tax status expected',
    ),
  ),
  entry("The client's entry has no pending address change status", async (c) =>
    c.assert(
      !c.list.clients.find((x) => x.id === c.client.id)?.pendingChangeStatus,
      'No pending status expected',
    ),
  ),
  entry(
    'Three synthetic clients exist: one has a move waiting for the Supervising Principal, one has a move waiting for Tax Operations, and one has no open change',
    async (c) => {
      await pending(c, 'principal');
      c.first = c.client;
      const all = (await get(c, '/api/clients')).clients;
      c.client = all.find((x) => x.id === 'C-1002');
      c.second = c.client;
      c.secondOriginal = c.client.effectiveAddress;
      await propose(c);
      await approve(c, principal);
      if (!c.response.ok()) throw new Error('Tax setup failed');
      c.third = all.find((x) => x.id === 'C-1003');
      // Restrict this scenario's list to its three clients; the seed contains others.
      await c.page.route('**/api/clients', async (route) => {
        const response = await route.fetch();
        const body = await response.json();
        const ids = new Set([c.first.id, c.second.id, c.third.id]);
        body.clients = body.clients.filter((client) => ids.has(client.id));
        await route.fulfill({ response, json: body });
      });
    },
  ),
  entry(
    'A Supervising Principal opens the Clients list and selects the To approve filter',
    async (c) => {
      await c.page.goto(c.baseUrl + '/clients');
      await selectRole(c, principal.role);
      await c.page.getByRole('button', { name: /To approve/ }).click();
    },
  ),
  entry(
    'The list shows both clients with pending moves and excludes the client with no open change',
    async (c) => {
      await listRow(c, c.first).waitFor();
      await listRow(c, c.second).waitFor();
      c.assert((await listRow(c, c.third).count()) === 0, 'Only pending clients should appear');
    },
  ),
  entry(
    'The approval count, subtitle and To approve filter count show two pending moves',
    async (c) => {
      const n = await stat(c, 'Address changes to approve').locator('.figure').innerText();
      const sub = await c.page.locator('.page-hd .subtitle').innerText();
      const filter = await c.page.getByRole('button', { name: /To approve/ }).innerText();
      c.assert(
        n === '2' && /\b2\b/.test(sub) && /\b2\b/.test(filter),
        'All pending counts should be two',
      );
    },
  ),
  entry('The no-open-changes count is one', async (c) =>
    c.assert(
      (await stat(c, 'No open changes').locator('.figure').innerText()) === '1',
      'One client should have no open changes',
    ),
  ),
  entry(
    "Each pending row identifies the role it is waiting for and shows the client's current mailing address",
    async (c) => {
      for (const [client, role] of [
        [c.first, 'Supervising Principal'],
        [c.second, 'Tax Operations'],
      ]) {
        const row = listRow(c, client);
        const text = await row.innerText();
        c.assert(
          (await row.locator('.badge').innerText()).includes(role) &&
            text.includes(client.effectiveAddress.line1) &&
            text.includes(client.effectiveAddress.state),
          'Row should show role and current address',
        );
      }
    },
  ),
  entry('The count note says the Supervising Principal has approval work waiting', async (c) =>
    c.assert(
      (await stat(c, 'Address changes to approve').locator('.stat-note').innerText()).includes(
        'Waiting for you',
      ),
      'Principal should have work waiting',
    ),
  ),
  entry('A Tax Operations user opens the Clients list', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await selectRole(c, tax.role);
  }),
  entry('The approval count note says work is waiting for the Tax Operations user', async (c) =>
    c.assert(
      (await stat(c, 'Address changes to approve').locator('.stat-note').innerText()).includes(
        'Waiting for you',
      ),
      'Tax reviewer should have work waiting',
    ),
  ),
  entry(
    "The client's row shows that the move is waiting for Tax Operations and shows the current mailing address",
    async (c) => {
      const row = listRow(c);
      const t = await row.innerText();
      c.assert(
        (await row.locator('.badge').innerText()).includes('Tax Operations') &&
          t.includes(c.original.line1) &&
          t.includes(c.original.state),
        'Tax status and current address expected',
      );
    },
  ),
  entry('A user searches for the client in global search', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await c.page.getByRole('button', { name: /Search/ }).click();
    await c.page
      .getByRole('combobox', { name: 'Search clients and applications', exact: true })
      .fill(c.client.name);
  }),
  entry('The client result is marked as waiting for someone', async (c) => {
    const result = c.page
      .getByRole('option')
      .filter({ has: c.page.getByText(c.client.name, { exact: true }) });
    await result.waitFor();
    c.assert(
      (await result.locator('.dot').count()) === 1,
      'Client result should be marked waiting',
    );
  }),
];
