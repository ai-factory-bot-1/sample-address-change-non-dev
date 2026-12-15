/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Jordan Lee', role: 'TAX_OPERATIONS' };
const operations = { name: 'Sam Rivera', role: 'OPERATIONS' };
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = async (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const view = (c, id = c.id) => get(c, `/api/clients/${id}`);
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const mailing = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const form = (c) => c.page.getByRole('region', { name: 'Change mailing address', exact: true });
const row = (c, client) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: client.name, exact: true }) });
const summary = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const has = async (c, loc, text) =>
  c.assert((await loc.innerText()).toLowerCase().includes(text.toLowerCase()), `Expected ${text}`);
const role = async (c, r) => c.page.getByLabel('Acting as', { exact: true }).selectOption(r);
const open = async (c, r = 'ADVISOR', id = c.id) => {
  await c.page.goto(`${c.baseUrl}/clients/${id}`);
  await role(c, r);
  await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
};
const setup = async (c, index = 0) => {
  const list = await get(c, '/api/clients');
  c.client = list.clients[index];
  c.id = c.client.id;
  c.previous = c.client.effectiveAddress;
  c.proposed = {
    line1: '77 Test Avenue',
    city: 'New York',
    state: c.previous.state === 'NY' ? 'CA' : 'NY',
    postalCode: '10001',
  };
};
const propose = async (c, same = false) => {
  if (same) c.proposed = { ...c.previous, line1: '77 Test Avenue' };
  const res = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: advisor,
    proposedAddress: c.proposed,
  });
  if (!res.ok()) throw Error(`setup proposal: ${res.status()} ${await res.text()}`);
  const v = await res.json();
  c.changeId = v.addressChanges[0].id;
};
const submitUI = async (c, same) => {
  if (same) c.proposed = { ...c.previous, line1: '77 Test Avenue' };
  await open(c);
  await form(c).getByLabel('Street address', { exact: true }).fill(c.proposed.line1);
  await form(c).getByLabel('City', { exact: true }).fill(c.proposed.city);
  await form(c).getByLabel('State', { exact: true }).selectOption(c.proposed.state);
  await form(c).getByLabel('ZIP code', { exact: true }).fill(c.proposed.postalCode);
  await form(c).getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.getByRole('article').first().waitFor();
  const v = await view(c);
  c.changeId = v.addressChanges[0].id;
};
const approve = async (c, actor, reviewed = true) =>
  post(c, `/api/address-changes/${c.changeId}/approve`, { actor, documentsReviewed: reviewed });
const advance = async (c, actor) => {
  const r = await approve(c, actor);
  if (!r.ok()) throw Error(`setup approval: ${r.status()} ${await r.text()}`);
};
const initPending = async (c, index = 0, stage = 1) => {
  await setup(c, index);
  await propose(c);
  if (stage > 1) await advance(c, principal);
  if (stage > 2) await advance(c, tax);
};
const remember = (c) => ({
  id: c.id,
  client: c.client,
  previous: c.previous,
  proposed: c.proposed,
  changeId: c.changeId,
});
const docs = async (c) => {
  const items = card(c).locator('.doc-list li');
  const texts = await items.allTextContents();
  c.assert(
    texts.length === 2 &&
      texts.some((x) => x.includes('State tax residency certification')) &&
      texts.some((x) => x.includes('State withholding election form')),
    'Expected both flagged documents',
  );
};
const status = async (c, text) => has(c, card(c).locator('.badge'), text);
const current = async (c, address) =>
  has(c, mailing(c).getByTestId('effective-address'), fmt(address));
const snapshot = async (c) => {
  c.before = await view(c);
  await open(c);
};
const unchanged = async (c) => {
  c.assert(
    JSON.stringify(c.after.client.effectiveAddress) ===
      JSON.stringify(c.before.client.effectiveAddress) &&
      JSON.stringify(c.after.addressChanges) === JSON.stringify(c.before.addressChanges),
    'Address and history should not change',
  );
};
const listOpen = async (c, r) => {
  await c.page.goto(c.baseUrl + '/clients');
  await role(c, r);
  await c.page.getByRole('button', { name: /To approve/ }).click();
};
const step = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
export default [
  step('A synthetic client has a current mailing address and no pending address change', (c) =>
    setup(c),
  ),
  step(
    'A synthetic client has an interstate move waiting for Supervising Principal approval',
    (c) => initPending(c),
  ),
  step(
    'A synthetic client has an interstate move waiting for Tax Operations after Supervising Principal approval',
    (c) => initPending(c, 0, 2),
  ),
  step("A synthetic client's interstate move is effective after both approvals", (c) =>
    initPending(c, 0, 3),
  ),
  step(
    'One synthetic client has an interstate move waiting for Supervising Principal approval',
    async (c) => {
      await initPending(c);
      c.first = remember(c);
    },
  ),
  step(
    'Another synthetic client has an interstate move waiting for Tax Operations after Supervising Principal approval',
    async (c) => {
      await initPending(c, 1, 2);
      c.second = remember(c);
    },
  ),
  step('One synthetic client has an effective same-state change', async (c) => {
    await setup(c);
    await propose(c, true);
    c.first = remember(c);
  }),
  step(
    "Another synthetic client's interstate move is effective after both approvals",
    async (c) => {
      await initPending(c, 1, 3);
      c.second = remember(c);
    },
  ),
  step('An Advisor submits a valid address in another state', (c) => submitUI(c, false)),
  step('An Advisor submits a different valid address in the same state', (c) => submitUI(c, true)),
  step('The named demo Supervising Principal approves the move', async (c) => {
    await advance(c, principal);
    await open(c, principal.role);
  }),
  step(
    'The named demo Tax Operations reviewer confirms review of the flagged documents and approves the move',
    async (c) => {
      await open(c, tax.role);
      await card(c)
        .getByRole('checkbox', {
          name: 'I confirm I reviewed the flagged state tax documents',
          exact: true,
        })
        .check();
      await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await card(c).locator('.badge').getByText('Effective', { exact: true }).waitFor();
    },
  ),
  step('The client page shows the current address and change history', snapshot),
  step(
    'An Advisor, an Operations user or a Tax Operations reviewer attempts the first approval through the API',
    async (c) => {
      c.responses = await Promise.all([advisor, operations, tax].map((a) => approve(c, a)));
    },
  ),
  step(
    'A Supervising Principal with a name other than the named demo Supervising Principal attempts the first approval through the API',
    async (c) => {
      c.responses = [await approve(c, { ...principal, name: 'Another Principal' })];
    },
  ),
  step(
    'The named demo Supervising Principal attempts the first approval again through the API',
    async (c) => {
      c.responses = [await approve(c, principal)];
    },
  ),
  step(
    'An Advisor, an Operations user or a Supervising Principal attempts Tax Operations approval through the API with the document review confirmed',
    async (c) => {
      c.responses = await Promise.all([advisor, operations, principal].map((a) => approve(c, a)));
    },
  ),
  step(
    [
      'The named demo Tax Operations reviewer attempts approval through the API with the document review confirmed',
      'The named demo Tax Operations reviewer attempts approval again through the API with the document review confirmed',
    ],
    async (c) => {
      c.responses = [await approve(c, tax)];
    },
  ),
  step(
    'A Tax Operations reviewer using the name of the first approver attempts approval through the API with the document review confirmed',
    async (c) => {
      c.responses = [await approve(c, { ...tax, name: principal.name })];
    },
  ),
  step('The client view is requested through the API', async (c) => {
    c.after = await view(c);
  }),
  step('The approval response refuses the attempt with an explanation', async (c) => {
    for (const r of c.responses) {
      const body = await r.json();
      c.assert(!r.ok() && !!body.error?.message, 'Approval should be refused with explanation');
    }
  }),
  step(
    [
      'The client view shows the same current address and unchanged change history',
      'The client view shows the move still pending, the same current address and unchanged change history',
    ],
    async (c) => {
      await unchanged(c);
      if (c.before.addressChanges[0].status !== 'EFFECTIVE')
        c.assert(
          c.after.addressChanges[0].status.startsWith('PENDING_'),
          'Move should remain pending',
        );
    },
  ),
  step('An Advisor opens the client page', (c) => open(c)),
  step('The named demo Supervising Principal opens the client page', (c) =>
    open(c, principal.role),
  ),
  step('The named demo Tax Operations reviewer opens the client page', (c) => open(c, tax.role)),
  step('The Advisor submits another valid address change through the API', async (c) => {
    c.response = await post(c, `/api/clients/${c.id}/address-changes`, {
      actor: advisor,
      proposedAddress: { ...c.proposed, line1: '99 Other Street' },
    });
  }),
  step(['The API refuses the second change', 'The API refuses the approval'], (c) =>
    c.assert(!c.response.ok(), 'API should refuse'),
  ),
  step(
    'The named demo Tax Operations reviewer attempts approval without confirming the document review',
    async (c) => {
      await open(c, tax.role);
      await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
    },
  ),
  step('The page explains why the approval is refused', (c) =>
    has(c, card(c).locator('.approval'), 'reviewed'),
  ),
  step(
    'The move remains pending and the mailing address card shows the same current address',
    async (c) => {
      await status(c, 'Tax Operations');
      await current(c, c.before.client.effectiveAddress);
    },
  ),
  step('The change history is unchanged', async (c) => {
    const after = await view(c);
    c.assert(
      JSON.stringify(after.addressChanges[0].history) ===
        JSON.stringify(c.before.addressChanges[0].history),
      'History changed',
    );
  }),
  step('The client page shows the move waiting for Supervising Principal approval', (c) =>
    status(c, 'Awaiting approval'),
  ),
  step(
    [
      'The current mailing address remains in effect',
      'The mailing address card shows the previous address as current',
    ],
    (c) => current(c, c.previous),
  ),
  step(
    [
      'The client page shows the new mailing address as effective',
      'The mailing address card shows the proposed address as effective',
    ],
    (c) => current(c, c.proposed),
  ),
  step(
    [
      'The change card shows the State tax residency certification and State withholding election form flagged for review',
      'The change card shows both flagged state tax documents',
      'The card shows the State tax residency certification and State withholding election form',
    ],
    docs,
  ),
  step('The change card has no approval step and shows no flagged documents', async (c) => {
    await card(c).waitFor();
    c.assert(
      (await card(c).locator('.steps li').count()) === 2 &&
        (await card(c).locator('.doc-list li').count()) === 0,
      'Same-state change should have no approval steps or documents',
    );
  }),
  step(
    [
      'The change card shows the move waiting for Tax Operations',
      'The change card shows that the move needs Tax Operations',
    ],
    (c) => status(c, 'Awaiting Tax Operations approval'),
  ),
  step(
    [
      'The change card shows the previous and proposed addresses',
      'The change card shows the previous and new addresses',
    ],
    async (c) => {
      await has(c, card(c).locator('.diff-was dd'), fmt(c.previous));
      await has(c, card(c).locator('.diff-new dd'), fmt(c.proposed));
    },
  ),
  step(
    "The change history shows the Supervising Principal's name, role and approval time",
    async (c) => {
      const entry = history(c)
        .locator('li')
        .filter({ has: c.page.getByText('Approved', { exact: true }) })
        .first();
      await has(c, entry, 'Priya Shah');
      await has(c, entry, 'Supervising Principal');
      c.assert(!!(await entry.locator('time').getAttribute('datetime')), 'Approval time missing');
    },
  ),
  step('The change history still shows the original request', (c) =>
    has(c, history(c).locator('li').first(), 'Address change requested'),
  ),
  step("The change history shows both reviewers' names, roles and approval times", async (c) => {
    const entries = history(c)
      .locator('li')
      .filter({ has: c.page.getByText('Approved', { exact: true }) });
    c.assert((await entries.count()) === 2, 'Expected two approvals');
    for (const [i, name, r] of [
      [0, 'Priya Shah', 'Supervising Principal'],
      [1, 'Jordan Lee', 'Tax Operations'],
    ]) {
      await has(c, entries.nth(i), name);
      await has(c, entries.nth(i), r);
      c.assert(
        !!(await entries.nth(i).locator('time').getAttribute('datetime')),
        'Missing approval time',
      );
    }
  }),
  step(
    'The change history shows when the address became effective and who made the change',
    async (c) => {
      const e = history(c)
        .locator('li')
        .filter({ has: c.page.getByText('Address effective', { exact: true }) });
      await has(c, e, 'System');
      c.assert(!!(await e.locator('time').getAttribute('datetime')), 'Missing effective time');
      await has(c, history(c).locator('li').first(), 'Alex Morgan');
    },
  ),
  step('The mailing address card shows a pending note', (c) =>
    has(c, mailing(c).locator('.pending-note'), 'waiting'),
  ),
  step('The address change form is locked', async (c) => {
    await form(c).locator('.locked').waitFor();
    c.assert(
      (await form(c)
        .getByRole('button', { name: 'Submit address change', exact: true })
        .count()) === 0,
      'Form should be locked',
    );
  }),
  step(
    'An Advisor has opened the client page for a synthetic client with no pending address change',
    async (c) => {
      await setup(c);
      await open(c);
    },
  ),
  step(
    'The Advisor selects a state different from the current state in the address change form',
    (c) => form(c).getByLabel('State', { exact: true }).selectOption(c.proposed.state),
  ),
  step(
    'The pre-submit hint describes Supervising Principal approval followed by Tax Operations approval',
    async (c) => {
      const t = await form(c).locator('.route-hint').innerText();
      c.assert(
        /Supervising Principal[\s\S]*Tax Operations/i.test(t),
        'Expected both approvals in order',
      );
    },
  ),
  step(
    'The change card describes Supervising Principal approval followed by Tax Operations approval',
    async (c) => {
      const t = await card(c).locator('.card-section').first().innerText();
      c.assert(
        /Supervising Principal[\s\S]*Tax Operations/i.test(t),
        'Expected both approvals in order',
      );
    },
  ),
  step('The card shows that the move needs the Supervising Principal', async (c) => {
    await status(c, 'Awaiting approval');
    await has(c, card(c).locator('.step.is-current .step-label'), 'Principal approval');
  }),
  step('The card offers controls to confirm the review and approve the move', async (c) => {
    await card(c)
      .getByRole('checkbox', {
        name: 'I confirm I reviewed the flagged state tax documents',
        exact: true,
      })
      .waitFor();
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).waitFor();
  }),
  step('An Advisor opens each client page', async (c) => {
    await open(c, 'ADVISOR', c.first.id);
  }),
  step('The first change card shows a locked note naming the Supervising Principal', async (c) => {
    await open(c, 'ADVISOR', c.first.id);
    await has(
      c,
      c.page
        .getByRole('article', { name: `Address change ${c.first.changeId}`, exact: true })
        .locator('.approval .locked'),
      'Supervising Principal',
    );
  }),
  step('The second change card shows a locked note naming Tax Operations', async (c) => {
    await open(c, 'ADVISOR', c.second.id);
    await has(
      c,
      c.page
        .getByRole('article', { name: `Address change ${c.second.changeId}`, exact: true })
        .locator('.approval .locked'),
      'Tax Operations',
    );
  }),
  step('The application is open without signing in', (c) => c.page.goto(c.baseUrl + '/clients')),
  step('A user opens the acting role picker and selects Tax Operations', (c) => role(c, tax.role)),
  step(
    'The picker offers Tax Operations separately from Advisor, Supervising Principal and Operations',
    async (c) => {
      const opts = await c.page
        .getByLabel('Acting as', { exact: true })
        .locator('option')
        .allTextContents();
      c.assert(
        ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'].every((x) =>
          opts.includes(x),
        ),
        'Missing role options',
      );
    },
  ),
  step('The user chip shows the fixed named demo Tax Operations reviewer', async (c) => {
    c.taxName = await c.page.locator('.user-chip .user-name').innerText();
    c.assert(c.taxName === tax.name, 'Wrong tax reviewer');
  }),
  step(
    'The user selects Supervising Principal and then selects Tax Operations again',
    async (c) => {
      await role(c, principal.role);
      c.principalName = await c.page.locator('.user-chip .user-name').innerText();
      await role(c, tax.role);
    },
  ),
  step('The user chip again shows the same Tax Operations reviewer name', async (c) =>
    c.assert(
      (await c.page.locator('.user-chip .user-name').innerText()) === c.taxName,
      'Reviewer changed',
    ),
  ),
  step('That name differs from the Supervising Principal name', (c) =>
    c.assert(c.taxName !== c.principalName, 'Reviewers must differ'),
  ),
  step('A synthetic account application is waiting for Operations approval', async (c) => {
    const a = await get(c, '/api/applications');
    c.application = a.applications.find((x) => x.status === 'SUBMITTED');
    if (!c.application) throw Error('No submitted seed application');
  }),
  step(
    'A Tax Operations reviewer attempts to approve the application through the API',
    async (c) => {
      c.response = await post(c, `/api/applications/${c.application.id}/approve`, { actor: tax });
    },
  ),
  step('The response does not show the application as approved', async (c) => {
    const b = await c.response.json();
    c.assert(b.application?.status !== 'APPROVED', 'Application was approved');
  }),
  step('A caller requests the client list through the API', async (c) => {
    c.list = (await get(c, '/api/clients')).clients;
  }),
  step("The first client's pending change status indicates Supervising Principal approval", (c) =>
    c.assert(
      c.list.find((x) => x.id === c.first.id)?.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL',
      'Wrong first stage',
    ),
  ),
  step("The second client's pending change status indicates Tax Operations approval", (c) =>
    c.assert(
      c.list.find((x) => x.id === c.second.id)?.pendingChangeStatus === 'PENDING_TAX_APPROVAL',
      'Wrong second stage',
    ),
  ),
  step("Neither client's entry has a pending change status", (c) =>
    c.assert(
      [c.first, c.second].every((x) => !c.list.find((y) => y.id === x.id)?.pendingChangeStatus),
      'Effective changes must not be pending',
    ),
  ),
  step('A Supervising Principal opens the client list and selects the To approve filter', (c) =>
    listOpen(c, principal.role),
  ),
  step(
    [
      'A Tax Operations reviewer opens the client list and selects the To approve filter',
      'The Tax Operations reviewer opens the client list and selects the To approve filter',
    ],
    (c) => listOpen(c, tax.role),
  ),
  step('The Advisor opens the client list and selects the To approve filter', (c) =>
    listOpen(c, advisor.role),
  ),
  step(
    'Both clients appear in the filtered list and in the address changes to approve count',
    async (c) => {
      await row(c, c.first.client).waitFor();
      await row(c, c.second.client).waitFor();
      c.assert(
        Number(await summary(c).locator('.figure').innerText()) >= 2,
        'Expected both changes in count',
      );
    },
  ),
  step(
    [
      'Each row identifies the approval stage and makes clear which move is waiting for the Supervising Principal',
      'Each row identifies the approval stage and makes clear which move is waiting for Tax Operations',
    ],
    async (c) => {
      await has(c, row(c, c.first.client).locator('td').nth(4), 'Supervising Principal');
      await has(c, row(c, c.second.client).locator('td').nth(4), 'Tax Operations');
    },
  ),
  step(
    [
      'The summary notes make clear which move is waiting for the Supervising Principal',
      'The summary notes make clear which move is waiting for Tax Operations',
    ],
    async (c) => {
      await has(c, summary(c).locator('.stat-note'), 'Supervising Principal');
      await has(c, summary(c).locator('.stat-note'), 'Tax Operations');
      await has(c, summary(c).locator('.stat-note'), '(you)');
    },
  ),
  step('Both rows show their current mailing addresses', async (c) => {
    for (const x of [c.first, c.second]) {
      const cell = row(c, x.client).locator('td').nth(3);
      for (const part of [
        x.previous.line1,
        x.previous.city,
        x.previous.state,
        x.previous.postalCode,
      ])
        await has(c, cell, part);
    }
  }),
  step(
    'The client is absent from the filtered list and is not included in the address changes to approve count',
    async (c) => {
      await summary(c).waitFor();
      c.assert((await row(c, c.client).count()) === 0, 'Client should not be listed');
      c.assert(
        Number(await summary(c).locator('.figure').innerText()) === 0,
        'Completed change should not count',
      );
    },
  ),
  step('The Tax Operations reviewer selects All on the client list', (c) =>
    c.page.getByRole('button', { name: 'All', exact: true }).click(),
  ),
  step("The client's row shows the new mailing address", (c) =>
    has(c, row(c, c.client).locator('td').nth(3), c.proposed.line1),
  ),
];
