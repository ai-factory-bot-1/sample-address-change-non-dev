/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Kim', role: 'TAX_OPERATIONS' };
const proposed = { line1: '123 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '123 Main Street', city: 'Trenton', state: 'NJ', postalCode: '08608' };
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const view = (c) => get(c, `/api/clients/${c.client.id}`);
const post = (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.change.id}`, exact: true });
const mail = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const textHas = async (c, loc, ...values) => {
  const t = await loc.innerText();
  for (const v of values)
    c.assert(t.toLowerCase().includes(String(v).toLowerCase()), `Expected ${v} in ${t}`);
};
const init = async (c) => {
  const list = await get(c, '/api/clients');
  c.client = list.clients.find((x) => x.id === 'C-1001');
  c.other = list.clients.find((x) => x.id === 'C-1002');
  c.old = c.client.effectiveAddress;
  c.proposed = proposed;
};
const create = async (c, address = proposed) => {
  c.proposed = address;
  const r = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: advisor,
    proposedAddress: address,
  });
  const v = await r.json();
  c.change = v.addressChanges[0];
  c.before = JSON.parse(JSON.stringify(c.change));
};
const approve = async (c, actor, action) => {
  c.response = await post(c, `/api/address-changes/${c.change.id}/${action}`, { actor });
};
const open = async (c, role = 'ADVISOR') => {
  await c.page.goto(c.baseUrl + `/clients/${c.client.id}`);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
};
const pending = async (c) => {
  await init(c);
  await create(c);
};
const taxPending = async (c) => {
  await pending(c);
  await approve(c, principal, 'approve');
  const v = await view(c);
  c.change = v.addressChanges[0];
  c.before = JSON.parse(JSON.stringify(c.change));
};
const saveBefore = async (c) => {
  c.before = (await view(c)).addressChanges[0];
};
const status = async (c, expected, address) => {
  const v = await view(c);
  c.assert(v.addressChanges[0].status === expected, `Expected ${expected}`);
  c.assert(
    JSON.stringify(v.client.effectiveAddress) === JSON.stringify(address),
    'Incorrect effective address',
  );
};
const refused = async (c, role) => {
  const body = await c.response.json();
  c.assert(!c.response.ok(), 'Approval should be refused');
  const message = body.error?.message || '';
  c.assert(message.length > 5, 'Reason missing');
  if (role) c.assert(message.includes(role), 'Required role missing');
  for (const s of [c.client.name, c.client.email, c.old.line1, c.proposed.line1])
    c.assert(!message.includes(s), 'Error contains personal data');
};
const checkAddress = (c, loc, addr) =>
  textHas(c, loc, addr.line1, addr.city, addr.state, addr.postalCode);
const changes = async (c) => {
  const v = await view(c);
  c.assert(
    JSON.stringify(v.addressChanges[0]) === JSON.stringify(c.before),
    'Change or history was altered',
  );
};
const docs = (c) =>
  textHas(
    c,
    card(c).locator('.doc-list'),
    'state tax residency certification',
    'state withholding election form',
  );
const details = async (c) => {
  await checkAddress(c, card(c).locator('.diff-was'), c.old);
  await checkAddress(c, card(c).locator('.diff-new'), c.proposed);
  await textHas(c, card(c).locator('.meta').first(), advisor.name);
};
const noButton = async (c, name) => {
  await card(c).waitFor();
  c.assert(
    (await card(c).getByRole('button', { name, exact: true }).count()) === 0,
    'Unexpected approval action',
  );
};
const uiSubmit = async (c, address) => {
  c.proposed = address;
  await open(c);
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(address.line1);
  await f.getByLabel('City', { exact: true }).fill(address.city);
  await f.getByLabel('State', { exact: true }).selectOption(address.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(address.postalCode);
  const response = c.page.waitForResponse(
    (r) =>
      r.url().endsWith(`/api/clients/${c.client.id}/address-changes`) &&
      r.request().method() === 'POST',
  );
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  const v = await (await response).json();
  c.change = v.addressChanges[0];
};
const notice = (c) => c.page.locator('main .notice').first();
const secondButton = 'Confirm review and approve address change';
export default [
  entry('A synthetic client has a current mailing address and no pending address change', init),
  entry('A synthetic client has a move waiting for Supervising Principal approval', pending),
  entry(
    'A synthetic client has a move waiting for Tax Operations after Supervising Principal approval',
    taxPending,
  ),
  entry(
    'One synthetic client has a move waiting for Tax Operations after Supervising Principal approval and another synthetic client has no pending change',
    taxPending,
  ),
  entry('A synthetic client has an effective same-state address change', async (c) => {
    await init(c);
    await create(c, same);
  }),
  entry("A synthetic client's move is effective after both approvals", async (c) => {
    await taxPending(c);
    await approve(c, tax, 'tax-approve');
    await saveBefore(c);
  }),
  entry('An Advisor submits a valid address in another state', (c) => uiSubmit(c, proposed)),
  entry('An Advisor submits a valid different address in the same state', (c) => uiSubmit(c, same)),
  entry('The named demo Supervising Principal approves the move', async (c) => {
    await open(c, principal.role);
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  }),
  entry('The named demo Supervising Principal opens the client page', (c) =>
    open(c, principal.role),
  ),
  entry('The Tax Operations reviewer opens the client page', (c) => open(c, tax.role)),
  entry(['An Advisor opens the client page', 'The client page is open as Advisor'], (c) => open(c)),
  entry('The Tax Operations reviewer has a different name from the Supervising Principal', (c) =>
    c.assert(tax.name !== principal.name, 'Reviewers must differ'),
  ),
  entry(
    'The Tax Operations reviewer confirms review of the flagged tax documents and gives the second approval on the client page',
    async (c) => {
      await open(c, tax.role);
      await card(c)
        .getByRole('checkbox', { name: 'I have reviewed the flagged tax documents', exact: true })
        .check();
      await card(c).getByRole('button', { name: secondButton, exact: true }).click();
    },
  ),
  entry(
    'A caller submits a first approval through the API as a Supervising Principal with a different name from the named demo Supervising Principal',
    (c) => approve(c, { ...principal, name: 'Other Principal' }, 'approve'),
  ),
  entry('An Advisor submits a first approval through the API', (c) =>
    approve(c, advisor, 'approve'),
  ),
  entry(
    [
      'The named demo Supervising Principal submits the first approval again through the API',
      'The named demo Supervising Principal submits a first approval for the change through the API',
    ],
    (c) => approve(c, principal, 'approve'),
  ),
  entry('An Operations user submits a second approval through the API', (c) =>
    approve(c, { name: 'Sam Rivera', role: 'OPERATIONS' }, 'tax-approve'),
  ),
  entry(
    'A caller submits a second approval through the API with the Tax Operations role and the same name as the first approver',
    (c) => approve(c, { ...tax, name: principal.name }, 'tax-approve'),
  ),
  entry(
    [
      'A Tax Operations reviewer submits a second approval through the API',
      'The Tax Operations reviewer submits a second approval again through the API',
    ],
    (c) => approve(c, tax, 'tax-approve'),
  ),
  entry('An Advisor submits another valid address change through the API', async (c) => {
    c.response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
      actor: advisor,
      proposedAddress: same,
    });
  }),
  entry('The API refuses the approval and explains the reason without client personal data', (c) =>
    refused(c),
  ),
  entry(
    'The API refuses the approval, names the Supervising Principal as the required role and explains the reason without client personal data',
    (c) => refused(c, 'Supervising Principal'),
  ),
  entry(
    'The API refuses the approval, names Tax Operations as the required role and explains the reason without client personal data',
    (c) => refused(c, 'Tax Operations'),
  ),
  entry('The API refuses the new change', (c) =>
    c.assert(!c.response.ok(), 'New change should be refused'),
  ),
  entry(
    'The response or client view shows the change still waiting for Supervising Principal approval with the current address in effect',
    (c) => status(c, 'PENDING_PRINCIPAL_APPROVAL', c.old),
  ),
  entry(
    [
      'The response or client view shows the change still waiting for Tax Operations with the current address in effect',
      'The response or client view shows the original change still waiting for Tax Operations with the current address in effect',
    ],
    (c) => status(c, 'PENDING_TAX_OPERATIONS_APPROVAL', c.old),
  ),
  entry(
    [
      'The response or client view shows the change remains effective',
      'The response or client view shows the change remains effective with the new address',
    ],
    (c) => status(c, 'EFFECTIVE', c.proposed),
  ),
  entry('The change details and history remain unchanged', changes),
  entry('The earlier history entries remain unchanged', async (c) => {
    const v = await view(c);
    c.assert(
      JSON.stringify(v.addressChanges[0].history.slice(0, c.before.history.length)) ===
        JSON.stringify(c.before.history),
      'Earlier history changed',
    );
  }),
  entry(
    ['The history shows no second approval', 'The history shows no additional approval'],
    async (c) => {
      const v = await view(c);
      c.assert(
        JSON.stringify(v.addressChanges[0].history) === JSON.stringify(c.before.history),
        'History changed',
      );
    },
  ),
  entry('The client page shows the change waiting for Supervising Principal approval', (c) =>
    textHas(c, card(c).locator('.step.is-current'), 'Supervising Principal', 'waiting'),
  ),
  entry(
    [
      'The mailing address card still shows the current address',
      'The mailing address card shows the current address, not the proposed address',
    ],
    (c) => checkAddress(c, mail(c), c.old),
  ),
  entry(
    'The change card shows the proposed address and flags the state tax residency certification and state withholding election form',
    async (c) => {
      await checkAddress(c, card(c).locator('.diff-new'), c.proposed);
      await docs(c);
    },
  ),
  entry('The submission message says the move waits for the Supervising Principal', (c) =>
    textHas(c, notice(c), 'Supervising Principal', 'approve'),
  ),
  entry(
    'The client page says the move now waits for Tax Operations and the current address remains in effect',
    (c) => textHas(c, notice(c), 'Tax Operations', 'current address', 'effect'),
  ),
  entry(
    [
      'The change card still shows the previous address, proposed address and requester',
      'The change card shows the previous address, the new address and who entered the request',
    ],
    details,
  ),
  entry(
    "The history shows the Supervising Principal's approval with their name, role and time after the earlier entries",
    async (c) => {
      const rows = history(c).locator('li');
      const n = await rows.count();
      c.assert(n > c.before.history.length, 'Approval not appended');
      const row = rows.nth(c.before.history.length);
      await textHas(c, row, 'Approved', principal.name, 'Supervising Principal');
      c.assert(!!(await row.locator('time').getAttribute('datetime')), 'Approval time missing');
    },
  ),
  entry('The client page shows the new address in effect immediately', async (c) => {
    await textHas(c, notice(c), 'effective');
    await checkAddress(c, mail(c), c.proposed);
  }),
  entry('The change card has no approval step', async (c) => {
    const labels = await card(c).locator('.step-label').allInnerTexts();
    c.assert(
      JSON.stringify(labels) === JSON.stringify(['Requested', 'In effect']),
      'Unexpected approval step',
    );
  }),
  entry(
    'The change card shows Requested, Supervising Principal approval, Tax Operations review and In effect in that order',
    async (c) => {
      const labels = await card(c).locator('.step-label').allInnerTexts();
      c.assert(
        JSON.stringify(labels) ===
          JSON.stringify([
            'Requested',
            'Supervising Principal approval',
            'Tax Operations review',
            'In effect',
          ]),
        'Incorrect progress steps',
      );
    },
  ),
  entry(
    'The card shows Supervising Principal approval as the current step and indicates that it is waiting for the principal',
    (c) =>
      textHas(
        c,
        card(c).locator('.step[aria-current="step"]'),
        'Supervising Principal approval',
        'Waiting for Supervising Principal',
      ),
  ),
  entry(
    'The card shows Tax Operations review as the current step and indicates that it is waiting for the reviewer',
    (c) =>
      textHas(
        c,
        card(c).locator('.step[aria-current="step"]'),
        'Tax Operations review',
        'Waiting for Tax Operations',
      ),
  ),
  entry('The card offers the first approval action', async (c) => {
    c.assert(
      await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .isVisible(),
      'First approval missing',
    );
  }),
  entry(
    [
      'The card does not offer the second approval action',
      'The card does not offer the Advisor a second approval action',
    ],
    (c) => noButton(c, secondButton),
  ),
  entry(
    'The card shows the state tax residency certification and state withholding election form',
    docs,
  ),
  entry(
    [
      'The card offers an action to confirm review and give the second approval',
      'The second approval action appears on the change card without reloading the page',
    ],
    async (c) => {
      c.assert(
        await card(c).getByRole('button', { name: secondButton, exact: true }).isVisible(),
        'Second approval missing',
      );
      c.assert(
        await card(c)
          .getByRole('checkbox', { name: 'I have reviewed the flagged tax documents', exact: true })
          .isVisible(),
        'Review confirmation missing',
      );
    },
  ),
  entry('The change card identifies Tax Operations as the current approver', (c) =>
    textHas(c, card(c).locator('.step[aria-current="step"]'), 'Tax Operations'),
  ),
  entry("The card's waiting or locked note says the move is waiting for Tax Operations", (c) =>
    textHas(c, card(c).locator('.approval'), 'Waiting for Tax Operations'),
  ),
  entry('The page says the new mailing address is in effect', (c) =>
    textHas(c, notice(c), 'new address', 'effective'),
  ),
  entry('The mailing address card shows the proposed address as the current address', (c) =>
    checkAddress(c, mail(c), c.proposed),
  ),
  entry(
    'The change card shows the previous and new addresses, who entered the request and when the change took effect',
    async (c) => {
      await details(c);
      const v = await view(c);
      c.assert(!!v.addressChanges[0].history.at(-1).at, 'Effective time missing');
      await textHas(c, card(c).locator('.step').last(), 'In effect');
    },
  ),
  entry(
    'The history shows the request, the Supervising Principal approval and the Tax Operations approval in that order',
    async (c) => {
      const rows = await history(c).locator('li').allInnerTexts();
      const a = rows.findIndex((x) => x.includes('Address change requested'));
      const b = rows.findIndex((x) => x.includes(principal.name));
      const d = rows.findIndex((x) => x.includes(tax.name));
      c.assert(a >= 0 && b > a && d > b, 'Incorrect history order');
    },
  ),
  entry("Both approval entries show the approver's name, role and time", async (c) => {
    const rows = history(c).locator('li');
    for (const [name, role] of [
      [principal.name, 'Supervising Principal'],
      [tax.name, 'Tax Operations'],
    ]) {
      const row = rows.filter({ hasText: name });
      await textHas(c, row, 'Approved', role);
      c.assert(!!(await row.locator('time').getAttribute('datetime')), 'Approval time missing');
    }
  }),
  entry(
    'The mailing address card shows the current address and says the change is waiting for approval',
    async (c) => {
      await checkAddress(c, mail(c), c.old);
      await textHas(c, mail(c).locator('.pending-note'), 'waiting for approval');
    },
  ),
  entry('The change card shows the move as waiting for Tax Operations', (c) =>
    textHas(c, card(c).locator('.step[aria-current="step"]'), 'Waiting for Tax Operations'),
  ),
  entry(
    'The address change form is locked with a note that the change is waiting for approval',
    async (c) => {
      const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await textHas(c, f.locator('.locked'), 'waiting for approval');
      c.assert(
        (await f.getByRole('button', { name: 'Submit address change', exact: true }).count()) === 0,
        'Form should be locked',
      );
    },
  ),
  entry('The app is open as Supervising Principal', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await c.page.getByLabel('Acting as', { exact: true }).selectOption(principal.role);
  }),
  entry('The user opens the Acting as picker', (c) =>
    c.page.getByLabel('Acting as', { exact: true }).click(),
  ),
  entry('The picker offers Tax Operations and Operations as separate roles', async (c) => {
    const p = c.page.getByLabel('Acting as', { exact: true });
    c.assert(
      (await p.getByRole('option', { name: 'Tax Operations', exact: true }).count()) === 1 &&
        (await p.getByRole('option', { name: 'Operations', exact: true }).count()) === 1,
      'Roles missing',
    );
  }),
  entry(
    ['The user selects Tax Operations', 'The user selects Tax Operations in the Acting as picker'],
    (c) => c.page.getByLabel('Acting as', { exact: true }).selectOption(tax.role),
  ),
  entry('The user has selected Tax Operations in the Acting as picker', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await c.page.getByLabel('Acting as', { exact: true }).selectOption(tax.role);
  }),
  entry('The user reloads the app', (c) => c.page.reload()),
  entry('The Acting as picker shows Tax Operations selected', async (c) =>
    c.assert(
      (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === tax.role,
      'Role not restored',
    ),
  ),
  entry(
    [
      'The top bar shows Tax Operations and its named demo reviewer',
      'The top bar shows the Tax Operations demo reviewer',
    ],
    async (c) => {
      c.assert(
        (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === tax.role,
        'Wrong role',
      );
      await textHas(c, c.page.locator('.topbar .user-name'), tax.name);
    },
  ),
  entry("The reviewer name differs from the Supervising Principal's name", async (c) => {
    const name = await c.page.locator('.topbar .user-name').innerText();
    c.assert(name === tax.name && name !== principal.name, 'Reviewer name incorrect');
  }),
  entry('The role choice is shown as a demo choice, not a login', async (c) => {
    await textHas(c, c.page.locator('.topbar'), 'Acting as', 'Sample data');
    c.assert(
      (await c.page.locator('.topbar input[type="password"]').count()) === 0,
      'Unexpected login',
    );
  }),
  entry('A caller requests the client list through the API', async (c) => {
    c.list = await get(c, '/api/clients');
  }),
  entry(
    "The client's entry has a pending change status indicating it is waiting for Tax Operations",
    (c) =>
      c.assert(
        c.list.clients.find((x) => x.id === c.client.id)?.pendingChangeStatus ===
          'PENDING_TAX_OPERATIONS_APPROVAL',
        'Wrong pending status',
      ),
  ),
  entry('The entry shows the current mailing address', (c) =>
    c.assert(
      JSON.stringify(c.list.clients.find((x) => x.id === c.client.id)?.effectiveAddress) ===
        JSON.stringify(c.old),
      'Wrong address',
    ),
  ),
  entry('A Tax Operations user opens the client list', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await c.page.getByLabel('Acting as', { exact: true }).selectOption(tax.role);
  }),
  entry(
    'The address changes to approve count includes the waiting move and its note identifies the waiting approver',
    async (c) => {
      const stat = c.page
        .locator('.stat')
        .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
      c.assert(Number(await stat.locator('.figure').innerText()) >= 1, 'Pending count missing');
      await textHas(c, stat.locator('.stat-note'), 'Tax Operations');
    },
  ),
  entry(
    'The subtitle includes the waiting move and says the current address stays in effect until approval',
    (c) =>
      textHas(
        c,
        c.page.locator('.subtitle'),
        '1 address change',
        'approval',
        'current address',
        'effect',
      ),
  ),
  entry(
    "The waiting client's row is marked as needing action, has an awaiting approval badge and shows the current address",
    async (c) => {
      const row = c.page
        .getByRole('row')
        .filter({ has: c.page.getByRole('link', { name: c.client.name, exact: true }) });
      c.assert((await row.getAttribute('class')).includes('needs-person'), 'Row not marked');
      await textHas(c, row.locator('.badge'), 'Awaiting approval');
      await checkAddress(c, row.locator('td').nth(3), c.old);
    },
  ),
  entry('The Tax Operations user selects the To approve filter', (c) =>
    c.page.getByRole('button', { name: /To approve/ }).click(),
  ),
  entry(
    'The waiting client is shown and the client with no pending change is not shown',
    async (c) => {
      const table = c.page.getByRole('table');
      await table.waitFor();
      c.assert(
        (await table.getByRole('link', { name: c.client.name, exact: true }).count()) === 1 &&
          (await table.getByRole('link', { name: c.other.name, exact: true }).count()) === 0,
        'Filter incorrect',
      );
    },
  ),
  entry('A Tax Operations user opens global search and searches for the client', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await c.page.getByLabel('Acting as', { exact: true }).selectOption(tax.role);
    await c.page.locator('.search-trigger').click();
    await c.page
      .getByRole('combobox', { name: 'Search clients and applications', exact: true })
      .fill(c.client.name);
  }),
  entry('The client result shows a waiting marker', async (c) => {
    const result = c.page
      .getByRole('option')
      .filter({ has: c.page.getByText(c.client.name, { exact: true }) });
    await result.waitFor();
    c.assert((await result.locator('.dot').count()) === 1, 'Waiting marker missing');
  }),
  entry('The result shows the current address', (c) =>
    checkAddress(
      c,
      c.page
        .getByRole('option')
        .filter({ has: c.page.getByText(c.client.name, { exact: true }) })
        .locator('.palette-sub'),
      c.old,
    ),
  ),
];
