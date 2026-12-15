/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Reed', role: 'TAX_OPERATIONS' };
const ops = { name: 'Sam Rivera', role: 'OPERATIONS' };
const proposed = { line1: '123 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '77 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const other = {
  line1: '456 Market Street',
  city: 'Philadelphia',
  state: 'PA',
  postalCode: '19103',
};
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const request = async (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const view = async (c) =>
  (await c.page.request.get(c.baseUrl + '/api/clients/' + c.client.id)).json();
const setup = async (c, id = 'C-1001') => {
  const v = await (await c.page.request.get(c.baseUrl + '/api/clients/' + id)).json();
  c.client = v.client;
  c.old = v.client.effectiveAddress;
};
const propose = async (c, address = proposed) => {
  c.proposed = address;
  const r = await request(c, '/api/clients/' + c.client.id + '/address-changes', {
    actor: advisor,
    proposedAddress: address,
  });
  const v = await r.json();
  if (!r.ok()) throw Error('Proposal setup failed: ' + JSON.stringify(v));
  c.change = v.addressChanges[0];
};
const approve = async (c, actor) => {
  const r = await request(c, '/api/address-changes/' + c.change.id + '/approve', { actor });
  c.response = r;
  c.body = await r.json();
};
const pending = async (c) => {
  await setup(c);
  await propose(c);
};
const second = async (c) => {
  await pending(c);
  await approve(c, principal);
};
const open = async (c, path = '/clients') => {
  await c.page.goto(c.baseUrl + path);
};
const profile = async (c) => {
  await open(c, '/clients/' + c.client.id);
  await c.page.getByRole('heading', { name: c.client.name, exact: true }).waitFor();
};
const role = async (c, label) => {
  await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption({ label });
};
const card = (c) =>
  c.page.getByRole('article', { name: 'Address change ' + c.change.id, exact: true });
const row = (c, client = c.client) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: client.name, exact: true }) });
const text = async (loc) => loc.innerText();
const check = (c, value, re, msg) => c.assert(re.test(value), msg);
const status = async (c, expected) => {
  const v = await view(c);
  c.assert(
    v.addressChanges.find((x) => x.id === c.change.id)?.status === expected,
    'Unexpected change status',
  );
};
const addr = async (c, expected) => {
  const v = await view(c);
  c.assert(
    JSON.stringify(v.client.effectiveAddress) === JSON.stringify(expected),
    'Unexpected effective address',
  );
};
const uiApprove = async (c, label) => {
  await profile(c);
  await role(c, label);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
};
const list = async (c, label) => {
  await open(c);
  await role(c, label);
  await row(c).waitFor();
};
const count = async (c) =>
  Number(
    await c.page
      .locator('.stat')
      .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) })
      .locator('.figure')
      .innerText(),
  );
const step = (c, label) =>
  card(c)
    .getByRole('list', { name: 'Progress', exact: true })
    .getByRole('listitem')
    .filter({ has: c.page.getByText(label, { exact: true }) });
const checkStep = async (c, label, state) =>
  c.assert(
    (await step(c, label).getAttribute('class')).includes('is-' + state),
    label + ' has wrong step state',
  );
const badge = async (c, client, roleName) =>
  check(
    c,
    await text(row(c, client).locator('.badge')),
    new RegExp(roleName, 'i'),
    'Wrong next approver',
  );
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const docs = async (c) => {
  const items = await card(c).locator('.doc-list li').allInnerTexts();
  c.assert(
    items.some((x) => /state tax residency certification/i.test(x)) &&
      items.some((x) => /state withholding election/i.test(x)),
    'Tax documents not flagged',
  );
};
const profileRole = (label) => async (c) => {
  await profile(c);
  await role(c, label);
};
const statusCheck = (s) => async (c) => status(c, s);
const current = async (c) => addr(c, c.old);
const effective = async (c) => addr(c, c.proposed);
const principalStatus = 'PENDING_PRINCIPAL_APPROVAL',
  taxStatus = 'PENDING_TAX_OPERATIONS_APPROVAL';
export default [
  entry('the application is open', (c) => open(c)),
  entry('the user opens the Acting as picker', async (c) =>
    c.page.getByRole('combobox', { name: 'Acting as', exact: true }).click(),
  ),
  entry('Tax Operations and Operations are separate choices', async (c) => {
    const s = c.page.getByRole('combobox', { name: 'Acting as', exact: true });
    c.assert(
      (await s.getByRole('option', { name: 'Tax Operations', exact: true }).count()) === 1 &&
        (await s.getByRole('option', { name: 'Operations', exact: true }).count()) === 1,
      'Missing separate roles',
    );
  }),
  entry('the user selects Supervising Principal', (c) => role(c, 'Supervising Principal')),
  entry("the top bar shows the Supervising Principal's name", async (c) => {
    c.principalName = await text(c.page.locator('.topbar .user-name'));
    c.assert(c.principalName === 'Priya Shah', 'Wrong principal name');
  }),
  entry('the user selects Tax Operations', (c) => role(c, 'Tax Operations')),
  entry("the top bar shows the Tax Operations user's name and initials", async (c) => {
    c.taxName = await text(c.page.locator('.topbar .user-name'));
    c.taxInitials = await text(c.page.locator('.topbar .user-chip .avatar'));
    c.assert(c.taxName === 'Taylor Reed' && c.taxInitials === 'TR', 'Wrong tax user');
  }),
  entry("the Tax Operations user's name differs from the Supervising Principal's name", async (c) =>
    c.assert(c.taxName !== c.principalName, 'Names are the same'),
  ),
  entry('the Tax Operations user reloads the application', (c) => c.page.reload()),
  entry('Tax Operations remains selected', async (c) =>
    c.assert(
      (await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).inputValue()) ===
        'TAX_OPERATIONS',
      'Role not restored',
    ),
  ),
  entry("the top bar shows the same Tax Operations user's name and initials", async (c) =>
    c.assert(
      (await text(c.page.locator('.topbar .user-name'))) === c.taxName &&
        (await text(c.page.locator('.topbar .user-chip .avatar'))) === c.taxInitials,
      'User not restored',
    ),
  ),
  entry('a client has a current mailing address and no pending address change', (c) => setup(c)),
  entry('an Advisor submits a valid address in another state', (c) => propose(c)),
  entry('an Advisor submits a different valid address in the same state', (c) => propose(c, same)),
  entry(
    [
      'the change is pending Supervising Principal approval',
      'the move remains pending Supervising Principal approval',
      'the original move remains pending Supervising Principal approval',
    ],
    statusCheck(principalStatus),
  ),
  entry(["the client's current mailing address remains in effect"], current),
  entry(
    [
      'the state tax residency certification and state withholding election form are flagged for review',
      'the state tax residency certification and state withholding election form remain flagged for review',
    ],
    async (c) => {
      await profile(c);
      await docs(c);
    },
  ),
  entry('the new mailing address is effective immediately', async (c) => {
    await status(c, 'EFFECTIVE');
    await effective(c);
  }),
  entry('the change has no approval step or flagged documents', async (c) => {
    await profile(c);
    const p = card(c).getByRole('list', { name: 'Progress', exact: true });
    c.assert(
      (await p.getByRole('listitem').count()) === 2 &&
        (await card(c).locator('.doc-list li').count()) === 0,
      'Unexpected approvals or documents',
    );
  }),
  entry('a client has a move pending Supervising Principal approval', pending),
  entry(
    'a client has a move pending Tax Operations approval after a Supervising Principal approved it',
    second,
  ),
  entry('a Supervising Principal approves the move', (c) => approve(c, principal)),
  entry('a Tax Operations reviewer with a different name approves the move', (c) =>
    approve(c, tax),
  ),
  entry(
    [
      'the move is pending Tax Operations approval',
      'the move remains pending Tax Operations approval',
      'the original move remains pending Tax Operations approval',
    ],
    statusCheck(taxStatus),
  ),
  entry('the change is effective', statusCheck('EFFECTIVE')),
  entry(
    [
      "the client's mailing address is the proposed address",
      "the proposed address remains the client's effective mailing address",
    ],
    effective,
  ),
  entry('a Tax Operations reviewer requests approval through the API', (c) => approve(c, tax)),
  entry('an Operations user requests approval through the API', (c) => approve(c, ops)),
  entry(
    "a Tax Operations reviewer using the first reviewer's name requests approval through the API",
    (c) => approve(c, { ...tax, name: principal.name }),
  ),
  entry('the Supervising Principal requests approval again through the API', (c) =>
    approve(c, principal),
  ),
  entry(
    "a client's interstate move has been approved by the Supervising Principal and Tax Operations and is effective",
    async (c) => {
      await second(c);
      await approve(c, tax);
    },
  ),
  entry('a Tax Operations reviewer requests approval again through the API', (c) =>
    approve(c, tax),
  ),
  entry(
    'the API refuses the approval with a clear reason containing no client personal data',
    async (c) => {
      const m = c.body.error?.message || '';
      c.assert(
        !c.response.ok() &&
          m.length > 5 &&
          ![c.client.name, c.client.email, c.old.line1, c.proposed.line1].some((x) =>
            m.includes(x),
          ),
        'Approval refusal missing, unclear or contains personal data',
      );
    },
  ),
  entry('an Advisor submits another valid address proposal through the API', async (c) => {
    c.response = await request(c, '/api/clients/' + c.client.id + '/address-changes', {
      actor: advisor,
      proposedAddress: other,
    });
    c.body = await c.response.json();
  }),
  entry('the API refuses the new proposal', async (c) =>
    c.assert(!c.response.ok(), 'Proposal accepted'),
  ),
  entry('the change history shows the original request', async (c) => {
    await profile(c);
    c.original = await history(c).locator('li').first().innerText();
    check(c, c.original, /address change requested/i, 'Request missing');
  }),
  entry('the change history shows the original request unchanged', async (c) => {
    await profile(c);
    c.assert(
      (await history(c).locator('li').first().innerText()) === c.original,
      'Request changed',
    );
  }),
  entry(
    "the history shows both approvals in order with each reviewer's name, role and time",
    async (c) => {
      await profile(c);
      const h = history(c);
      const items = h.locator('li').filter({ has: c.page.getByText('Approved', { exact: true }) });
      c.assert((await items.count()) === 2, 'Expected two approvals');
      for (const [i, name, roleName] of [
        [0, 'Priya Shah', 'Supervising Principal'],
        [1, 'Taylor Reed', 'Tax Operations'],
      ]) {
        const t = await text(items.nth(i));
        c.assert(
          t.includes(name) &&
            t.includes(roleName) &&
            (await items.nth(i).locator('time[datetime]').count()) === 1,
          'Approval audit missing',
        );
      }
    },
  ),
  entry(
    'the history shows the previous and new addresses, when the change took effect and who made it',
    async (c) => {
      const h = history(c);
      const t = await text(h);
      c.assert(
        t.includes(c.old.line1) &&
          t.includes(c.proposed.line1) &&
          t.includes('Taylor Reed') &&
          (await h.locator('time[datetime]').count()) > 0,
        'Effective audit incomplete',
      );
    },
  ),
  entry('an Advisor selects a different state in the address change form', async (c) => {
    await profile(c);
    await role(c, 'Advisor');
    await c.page.getByRole('combobox', { name: 'State', exact: true }).selectOption('NY');
  }),
  entry('the hint says the Supervising Principal must approve before Tax Operations', async (c) =>
    check(
      c,
      await text(c.page.locator('.route-hint')),
      /Supervising Principal.*before Tax Operations/i,
      'Hint missing sequence',
    ),
  ),
  entry('a Supervising Principal opens the client profile', profileRole('Supervising Principal')),
  entry('a Tax Operations user opens the client profile', profileRole('Tax Operations')),
  entry('an Advisor opens the client profile', profileRole('Advisor')),
  entry(
    'the change card shows Supervising Principal approval as the current step and Tax Operations approval as the following step',
    async (c) => {
      await checkStep(c, 'Supervising Principal approval', 'current');
      await checkStep(c, 'Tax Operations approval', 'upcoming');
    },
  ),
  entry(
    [
      'the principal is offered the approval action',
      'the Tax Operations user is offered the approval action',
    ],
    async (c) =>
      c.assert(
        (await card(c)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 1,
        'Approval missing',
      ),
  ),
  entry('the change card shows a locked note for the first approval', async (c) =>
    check(
      c,
      await text(card(c).locator('.approval')),
      /waiting for Supervising Principal/i,
      'Wrong locked note',
    ),
  ),
  entry('the approval action is not offered', async (c) => {
    await card(c).waitFor();
    c.assert(
      (await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count()) === 0,
      'Approval offered',
    );
  }),
  entry(
    'the change card shows the Supervising Principal step completed and Tax Operations approval as the current step',
    async (c) => {
      await checkStep(c, 'Supervising Principal approval', 'done');
      await checkStep(c, 'Tax Operations approval', 'current');
    },
  ),
  entry('the change card shows a locked note for the Tax Operations approval', async (c) =>
    check(
      c,
      await text(card(c).locator('.approval')),
      /waiting for Tax Operations/i,
      'Wrong locked note',
    ),
  ),
  entry('a Supervising Principal approves the move on the client profile', (c) =>
    uiApprove(c, 'Supervising Principal'),
  ),
  entry(
    'a Tax Operations reviewer with a different name approves the move on the client profile',
    (c) => uiApprove(c, 'Tax Operations'),
  ),
  entry('a Supervising Principal opens the client profile and approves the move', (c) =>
    uiApprove(c, 'Supervising Principal'),
  ),
  entry('the confirmation says the move now waits for Tax Operations', async (c) =>
    check(
      c,
      await text(c.page.locator('.page > .notice').first()),
      /waits for Tax Operations/i,
      'Wrong confirmation',
    ),
  ),
  entry('the confirmation says the new address is effective', async (c) =>
    check(
      c,
      await text(c.page.locator('.page > .notice').first()),
      /new address is effective/i,
      'Wrong confirmation',
    ),
  ),
  entry(
    'the page address contains no client name, address or other client personal data',
    async (c) => {
      const u = decodeURIComponent(c.page.url()).toLowerCase();
      c.assert(
        ![
          c.client.name,
          c.client.email,
          c.old.line1,
          c.proposed.line1,
          c.old.city,
          c.old.postalCode,
        ].some((x) => u.includes(x.toLowerCase())),
        'URL contains personal data',
      );
    },
  ),
  entry('one client has a move pending Supervising Principal approval', async (c) => {
    await pending(c);
    c.first = c.client;
    c.firstChange = c.change;
  }),
  entry(
    'another client has a move pending Tax Operations approval after a Supervising Principal approved it',
    async (c) => {
      await setup(c, 'C-1002');
      await propose(c);
      await approve(c, principal);
      c.second = c.client;
      c.secondChange = c.change;
    },
  ),
  entry('a caller requests the clients list through the API', async (c) => {
    c.clients = (await (await c.page.request.get(c.baseUrl + '/api/clients')).json()).clients;
  }),
  entry(
    "the first client's entry shows that the move is waiting for the Supervising Principal",
    async (c) =>
      c.assert(
        c.clients.find((x) => x.id === c.first.id)?.pendingChangeStatus === principalStatus,
        'Wrong first status',
      ),
  ),
  entry(
    "the second client's entry shows that the move is pending Tax Operations approval",
    async (c) =>
      c.assert(
        c.clients.find((x) => x.id === c.second.id)?.pendingChangeStatus === taxStatus,
        'Wrong second status',
      ),
  ),
  entry("the second client's move is not shown as effective", async (c) => {
    if (c.clients)
      c.assert(
        c.clients.find((x) => x.id === c.second.id)?.pendingChangeStatus === taxStatus,
        'Not pending',
      );
    else await badge(c, c.second, 'Tax Operations');
  }),
  entry('an Advisor opens the Clients list', (c) => list(c, 'Advisor')),
  entry('a Supervising Principal opens the Clients list', (c) => list(c, 'Supervising Principal')),
  entry('a Tax Operations user opens the Clients list', (c) => list(c, 'Tax Operations')),
  entry('an Operations user opens the Clients list', (c) => list(c, 'Operations')),
  entry('an Advisor opens the Clients list and selects the To approve filter', async (c) => {
    await list(c, 'Advisor');
    await c.page.getByRole('button', { name: /To approve/ }).click();
  }),
  entry(
    [
      "the first client's row shows that the move is waiting for the Supervising Principal",
      'the list identifies the first move as waiting for the Supervising Principal',
      'the list identifies the Supervising Principal as the next approver for the first move',
    ],
    (c) => badge(c, c.first, 'Supervising Principal'),
  ),
  entry(
    [
      "the second client's row shows that the move is pending Tax Operations approval",
      'the list identifies Tax Operations as the next approver for the second move',
      'the list identifies the second move as waiting for Tax Operations',
    ],
    (c) => badge(c, c.second, 'Tax Operations'),
  ),
  entry('the filtered list includes both clients', async (c) =>
    c.assert(
      (await row(c, c.first).count()) === 1 && (await row(c, c.second).count()) === 1,
      'Missing pending clients',
    ),
  ),
  entry('the list shows which role acts next for each move', async (c) => {
    await badge(c, c.first, 'Supervising Principal');
    await badge(c, c.second, 'Tax Operations');
  }),
  entry('the Address changes to approve count is shown on the Clients list', async (c) => {
    await open(c);
    c.baseline = await count(c);
  }),
  entry(
    'an Advisor submits a valid address in another state for the client and opens the Clients list',
    async (c) => {
      await propose(c);
      await list(c, 'Advisor');
    },
  ),
  entry('a Supervising Principal approves the move and opens the Clients list', async (c) => {
    await approve(c, principal);
    await list(c, 'Supervising Principal');
  }),
  entry(
    'a Tax Operations reviewer with a different name approves the move and opens the Clients list',
    async (c) => {
      await approve(c, tax);
      await list(c, 'Tax Operations');
    },
  ),
  entry('the Address changes to approve count is higher by one', async (c) =>
    c.assert((await count(c)) === c.baseline + 1, 'Count did not increase'),
  ),
  entry('the Address changes to approve count is unchanged', async (c) =>
    c.assert((await count(c)) === c.baseline, 'Count changed'),
  ),
  entry('the Address changes to approve count is lower by one', async (c) =>
    c.assert((await count(c)) === c.baseline - 1, 'Count did not decrease'),
  ),
  entry(
    [
      "the client's row shows that Tax Operations acts next",
      "the client's row identifies Tax Operations as the next approver",
    ],
    (c) => badge(c, c.client, 'Tax Operations'),
  ),
  entry('the approval notes and subtitle reflect the two approval roles', async (c) => {
    const sub = await text(c.page.locator('.page-hd .subtitle'));
    c.assert(
      /Supervising Principal/i.test(sub) && /Tax Operations/i.test(sub),
      'Subtitle missing roles',
    );
    const note = await text(
      c.page
        .locator('.stat')
        .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) })
        .locator('.stat-note'),
    );
    c.assert(/waiting for you/i.test(note), 'Note does not identify waiting work');
  }),
  entry(
    'the list does not indicate that the move is waiting for Operations to approve',
    async (c) => {
      await row(c).waitFor();
      c.assert(
        (await row(c).locator('.cell-sub').filter({ hasText: 'Waiting for you' }).count()) === 0,
        'Operations shown as approver',
      );
    },
  ),
  entry('the profile shows Supervising Principal approval as the current step', (c) =>
    checkStep(c, 'Supervising Principal approval', 'current'),
  ),
  entry('the profile shows Tax Operations approval as the current step', (c) =>
    checkStep(c, 'Tax Operations approval', 'current'),
  ),
  entry(
    'the profile shows the state tax residency certification and state withholding election form flagged for review',
    docs,
  ),
  entry('the mailing address card shows the current address and a pending note', async (c) => {
    const r = c.page.getByRole('region', { name: 'Mailing address', exact: true });
    c.assert(
      (await text(r.getByTestId('effective-address'))).includes(c.old.line1) &&
        (await r.locator('.pending-note').count()) === 1,
      'Current address or pending note missing',
    );
  }),
  entry('the mailing address card shows the proposed address', async (c) =>
    check(
      c,
      await text(
        c.page
          .getByRole('region', { name: 'Mailing address', exact: true })
          .getByTestId('effective-address'),
      ),
      new RegExp(c.proposed.line1),
      'Proposed address missing',
    ),
  ),
  entry("the change history shows the principal's approval", async (c) =>
    check(
      c,
      await text(history(c)),
      /Approved[\s\S]*Priya Shah[\s\S]*Supervising Principal/i,
      'Principal approval missing',
    ),
  ),
  entry('the change history shows both approvals', async (c) => {
    const t = await text(history(c));
    c.assert(/Priya Shah/.test(t) && /Taylor Reed/.test(t), 'Approvals missing');
  }),
];
