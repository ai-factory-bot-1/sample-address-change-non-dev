/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Jordan Lee', role: 'TAX_OPERATIONS' };
const docs = ['State tax residency certification', 'State withholding election form'];
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const addr = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const card = (c) => c.page.getByRole('article', { name: `Address change ${c.id}`, exact: true });
const mailing = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const row = (c, client = c.client) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: client.name, exact: true }) });
const step = (c, label) =>
  card(c)
    .locator('.step')
    .filter({ has: c.page.locator('.step-label').getByText(label, { exact: true }) });
const textHas = async (c, loc, ...values) => {
  const text = await loc.innerText();
  c.assert(
    values.every((v) => text.toLowerCase().includes(v.toLowerCase())),
    `Expected ${values.join(', ')} in ${text}`,
  );
};
const get = async (c, path) => {
  const r = await c.page.request.get(c.baseUrl + path);
  if (!r.ok()) throw Error(`GET ${path}: ${r.status()}`);
  return r.json();
};
const post = async (c, path, data) => {
  const r = await c.page.request.post(c.baseUrl + path, { data });
  return { status: r.status(), body: await r.json() };
};
const view = (c) => get(c, `/api/clients/${c.client.id}`);
async function init(c, index = 0) {
  const list = await get(c, '/api/clients');
  c.client = list.clients[index];
  c.old = c.client.effectiveAddress;
  c.proposed = {
    line1: '123 Test Avenue',
    city: 'New York',
    state: c.old.state === 'NY' ? 'CA' : 'NY',
    postalCode: '10001',
  };
}
async function propose(c, same = false) {
  if (same)
    c.proposed = {
      line1: '456 Example Street',
      city: c.old.city,
      state: c.old.state,
      postalCode: c.old.postalCode,
    };
  const r = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: advisor,
    proposedAddress: c.proposed,
  });
  if (r.status !== 201) throw Error(`setup proposal: ${JSON.stringify(r)}`);
  c.id = r.body.addressChanges[0].id;
  c.initialHistory = r.body.addressChanges[0].history;
}
async function approve(c, actor) {
  return post(c, `/api/address-changes/${c.id}/approve`, { actor });
}
async function setup(c, stage) {
  await init(c);
  await propose(c);
  if (stage !== 'principal') {
    const r = await approve(c, principal);
    if (r.status !== 200) throw Error(`setup principal: ${JSON.stringify(r)}`);
  }
  if (stage === 'effective') {
    const r = await approve(c, tax);
    if (r.status !== 200) throw Error(`setup tax: ${JSON.stringify(r)}`);
  }
  c.before = await view(c);
}
async function open(c, role, profile = true) {
  await c.page.goto(c.baseUrl + (profile ? `/clients/${c.client.id}` : '/clients'));
  await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption(role);
  if (profile) await card(c).waitFor();
  else await row(c).waitFor();
}
async function uiApprove(c, actor) {
  await open(c, actor.role);
  await Promise.all([
    c.page.waitForResponse(
      (r) =>
        r.url().includes(`/api/address-changes/${c.id}/approve`) && r.request().method() === 'POST',
    ),
    card(c)
      .getByRole('button', {
        name: `Approve address change as ${actor === principal ? 'Supervising Principal' : 'Tax Operations'}`,
        exact: true,
      })
      .click(),
  ]);
  await card(c)
    .locator('.badge')
    .getByText(actor === principal ? 'Awaiting Tax Operations approval' : 'Effective', {
      exact: true,
    })
    .waitFor();
}
async function checkHistory(c, role, name) {
  const items = history(c).locator('li');
  const found = items
    .filter({ has: c.page.locator('b').getByText('Approved', { exact: true }) })
    .filter({ hasText: name });
  await textHas(c, found, name, role);
  c.assert(!!(await found.locator('time').getAttribute('datetime')), 'Approval time missing');
}
async function flags(c, loc) {
  await textHas(c, loc, ...docs);
}
async function status(c, expected) {
  await textHas(c, card(c).locator('.badge'), expected);
}
async function response(c, actor) {
  c.before = await view(c);
  c.result = await approve(c, actor);
}
async function refusal(c, required) {
  const msg = c.result.body?.error?.message || '';
  c.assert(c.result.status >= 400 && msg.length > 0, 'Expected explanatory refusal');
  if (required)
    c.assert(msg.toLowerCase().includes(required.toLowerCase()), 'Required reviewer not named');
  for (const value of [c.client.name, c.client.email, addr(c.old), c.old.line1, c.proposed.line1])
    c.assert(!msg.includes(value), 'Refusal contains client personal data');
}
const entries = [
  entry('A user opens the Acting as picker', async (c) => {
    await c.page.goto(c.baseUrl + '/clients');
    await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).click();
  }),
  entry(
    'The picker offers Advisor, Supervising Principal, Operations and Tax Operations',
    async (c) => {
      const options = await c.page
        .getByRole('combobox', { name: 'Acting as', exact: true })
        .locator('option')
        .allTextContents();
      c.assert(
        equal(options, ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations']),
        'Role options differ',
      );
    },
  ),
  entry('The user selects Tax Operations and reloads the page', async (c) => {
    await c.page
      .getByRole('combobox', { name: 'Acting as', exact: true })
      .selectOption('TAX_OPERATIONS');
    await c.page.reload();
  }),
  entry('Tax Operations is selected', async (c) =>
    c.assert(
      (await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).inputValue()) ===
        'TAX_OPERATIONS',
      'Tax Operations not selected',
    ),
  ),
  entry('The user chip shows the named Tax Operations demo reviewer', async (c) =>
    textHas(c, c.page.locator('.user-chip'), 'Jordan Lee'),
  ),
  entry('No sign-in or identity verification is requested', async (c) => {
    await c.page.getByRole('main').waitFor();
    c.assert(
      (await c.page.getByRole('textbox', { name: /password|verification|sign in/i }).count()) ===
        0 && (await c.page.getByRole('button', { name: /sign in|verify identity/i }).count()) === 0,
      'Identity requested',
    );
  }),
  entry("A synthetic client's move is waiting for Supervising Principal approval", (c) =>
    setup(c, 'principal'),
  ),
  entry(
    [
      "A synthetic client's move is waiting for Tax Operations approval",
      "A synthetic client's move is waiting for Tax Operations approval after Principal approval",
    ],
    (c) => setup(c, 'tax'),
  ),
  entry("A synthetic client's move is effective after both approvals", (c) =>
    setup(c, 'effective'),
  ),
  entry("A synthetic client's address change is already effective", async (c) => {
    await init(c);
    await propose(c, true);
    c.before = await view(c);
  }),
  entry('A synthetic client has a current mailing address', (c) => init(c)),
  entry('An Advisor submits a valid address in another state', async (c) => {
    await propose(c);
    await open(c, 'ADVISOR');
  }),
  entry('An Advisor submits a different valid address in the same state', async (c) => {
    await propose(c, true);
    await open(c, 'ADVISOR');
  }),
  entry('The named Supervising Principal reviewer approves the move', (c) =>
    uiApprove(c, principal),
  ),
  entry('The named Tax Operations reviewer approves the move', (c) => uiApprove(c, tax)),
  entry('The named Tax Operations reviewer approves the move through the API', async (c) => {
    c.result = await approve(c, tax);
  }),
  entry('The API accepts the approval and shows the proposed address as effective', (c) =>
    c.assert(
      c.result.status === 200 &&
        equal(c.result.body.client.effectiveAddress, c.proposed) &&
        c.result.body.addressChanges[0].status === 'EFFECTIVE',
      'Approval not effective',
    ),
  ),
  entry('A caller submits an approval through the API with an unknown actor role', async (c) => {
    c.result = await approve(c, { name: 'Unknown', role: 'UNKNOWN' });
  }),
  entry('The API rejects the request as invalid', (c) =>
    c.assert(
      c.result.status === 400 && c.result.body.error?.code === 'VALIDATION',
      'Expected validation error',
    ),
  ),
  entry('The change waits for Supervising Principal approval', (c) =>
    status(c, 'Awaiting Supervising Principal approval'),
  ),
  entry('The change waits for Tax Operations approval', (c) =>
    status(c, 'Awaiting Tax Operations approval'),
  ),
  entry('The current mailing address remains in effect', (c) =>
    textHas(c, mailing(c).getByTestId('effective-address'), addr(c.old)),
  ),
  entry(
    [
      'The change shows the previous and proposed addresses',
      'The change shows the old and new addresses',
    ],
    async (c) => {
      await textHas(c, card(c).locator('.diff-was dd'), addr(c.old));
      await textHas(c, card(c).locator('.diff-new dd'), addr(c.proposed));
    },
  ),
  entry(
    'The change shows the state tax residency certification and state withholding election form as flagged',
    (c) => flags(c, card(c).locator('.docs')),
  ),
  entry('The change history shows no effective time', async (c) => {
    const h = history(c);
    await h.waitFor();
    c.assert(
      (await h
        .locator('li')
        .filter({ has: c.page.locator('b').getByText('Address effective', { exact: true }) })
        .count()) === 0,
      'Effective entry exists',
    );
  }),
  entry(
    [
      'The new mailing address is shown as effective',
      'The proposed address is shown as the effective mailing address',
    ],
    (c) => textHas(c, mailing(c).getByTestId('effective-address'), addr(c.proposed)),
  ),
  entry('The change has no approval step', async (c) => {
    const progress = card(c).getByRole('list', { name: 'Progress', exact: true });
    await progress.waitFor();
    c.assert(
      (await progress.locator('.step-label').count()) === 2 &&
        (await progress.getByText('In effect', { exact: true }).count()) === 1,
      'Unexpected approval steps',
    );
  }),
  entry(
    "The history shows the Principal approval with the reviewer's name, role and approval time",
    (c) => checkHistory(c, 'Supervising Principal', principal.name),
  ),
  entry(
    "The history shows a separate Tax Operations approval with the reviewer's name, role and approval time",
    (c) => checkHistory(c, 'Tax Operations', tax.name),
  ),
  entry(
    "The history shows both approval entries with each reviewer's name, role and approval time",
    async (c) => {
      await checkHistory(c, 'Supervising Principal', principal.name);
      await checkHistory(c, 'Tax Operations', tax.name);
    },
  ),
  entry('The history shows who made the address effective and when', async (c) => {
    const item = history(c)
      .locator('li')
      .filter({ has: c.page.locator('b').getByText('Address effective', { exact: true }) });
    await textHas(c, item, tax.name, 'Tax Operations');
    c.assert(!!(await item.locator('time').getAttribute('datetime')), 'Effective time missing');
  }),
  entry(
    [
      'The history still shows the earlier request entries',
      'The history still shows the earlier request and Principal approval entries',
    ],
    async (c) => {
      const h = history(c);
      for (const e of c.initialHistory)
        await textHas(
          c,
          h.locator('li').filter({ has: c.page.locator('b').getByText(e.action, { exact: true }) }),
          e.detail,
          e.actor,
        );
      if (c.before?.addressChanges[0].status === 'PENDING_TAX_OPERATIONS_APPROVAL')
        await checkHistory(c, 'Supervising Principal', principal.name);
    },
  ),
  entry(
    'An actor with the Supervising Principal role but a different name submits a Principal approval through the API',
    (c) => response(c, { name: 'Other Reviewer', role: principal.role }),
  ),
  entry('An Advisor submits a Principal approval through the API', (c) => response(c, advisor)),
  entry(
    [
      'The named Supervising Principal reviewer submits another approval through the API',
      'The named Supervising Principal reviewer submits an approval through the API',
    ],
    (c) => response(c, principal),
  ),
  entry('An Operations user submits a final approval through the API', (c) =>
    response(c, { name: 'Sam Rivera', role: 'OPERATIONS' }),
  ),
  entry(
    "An actor using the first reviewer's name and the Tax Operations role submits a final approval through the API",
    (c) => response(c, { name: principal.name, role: tax.role }),
  ),
  entry(
    [
      'The named Tax Operations reviewer submits an approval through the API',
      'The named Tax Operations reviewer submits another approval through the API',
    ],
    (c) => response(c, tax),
  ),
  entry('The caller reads the client view through the API', async (c) => {
    c.after = await view(c);
  }),
  entry('The approval response explains the refusal without client personal data', (c) =>
    refusal(c),
  ),
  entry(
    'The approval response explains that Tax Operations is required without client personal data',
    (c) => refusal(c, 'Tax Operations'),
  ),
  entry(
    [
      'The client view shows the current address and change history unchanged',
      'The client view shows the effective address and change history unchanged',
    ],
    (c) =>
      c.assert(
        equal(c.after.client.effectiveAddress, c.before.client.effectiveAddress) &&
          equal(c.after.addressChanges, c.before.addressChanges),
        'Client view changed',
      ),
  ),
  entry('The client view shows the move still waiting for Tax Operations', (c) =>
    c.assert(
      c.after.addressChanges[0].status === 'PENDING_TAX_OPERATIONS_APPROVAL',
      'Wrong status',
    ),
  ),
  entry('The client view shows the move still waiting for Supervising Principal approval', (c) =>
    c.assert(c.after.addressChanges[0].status === 'PENDING_PRINCIPAL_APPROVAL', 'Wrong status'),
  ),
  entry('An Advisor opens the client profile', (c) => open(c, 'ADVISOR')),
  entry('The named Supervising Principal reviewer opens the client profile', (c) =>
    open(c, principal.role),
  ),
  entry('The named Tax Operations reviewer opens the client profile', (c) => open(c, tax.role)),
  entry('The address change form is locked', async (c) => {
    const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
    await textHas(c, form.locator('.locked'), 'waiting');
    c.assert((await form.locator('form').count()) === 0, 'Form is not locked');
  }),
  entry('An Advisor submits another address change through the API', async (c) => {
    c.result = await post(c, `/api/clients/${c.client.id}/address-changes`, {
      actor: advisor,
      proposedAddress: { ...c.proposed, line1: '789 Second Street' },
    });
  }),
  entry('The API refuses the second change', (c) =>
    c.assert(c.result.status === 409, 'Second change accepted'),
  ),
  entry(
    'The change card shows Principal approval followed by Tax Operations approval and then In effect',
    async (c) => {
      const labels = await card(c).locator('.step-label').allTextContents();
      c.assert(
        equal(labels, ['Requested', 'Principal approval', 'Tax Operations approval', 'In effect']),
        'Progress order incorrect',
      );
    },
  ),
  entry(
    'Principal approval is the current step with a caption for the acting reviewer',
    async (c) => {
      const s = step(c, 'Principal approval');
      c.assert((await s.getAttribute('aria-current')) === 'step', 'Principal not current');
      await textHas(c, s.locator('.step-caption'), 'Needs you');
    },
  ),
  entry(
    'Tax Operations approval is the current step with a caption for the acting reviewer',
    async (c) => {
      const s = step(c, 'Tax Operations approval');
      c.assert((await s.getAttribute('aria-current')) === 'step', 'Tax not current');
      await textHas(c, s.locator('.step-caption'), 'Needs you');
    },
  ),
  entry('The approval control names the reviewer the move is waiting for', async (c) => {
    const role =
      (await view(c)).addressChanges[0].status === 'PENDING_PRINCIPAL_APPROVAL'
        ? 'Supervising Principal'
        : 'Tax Operations';
    await card(c)
      .getByRole('button', { name: `Approve address change as ${role}`, exact: true })
      .waitFor();
  }),
  entry(
    "The change card shows the completed Principal step with the reviewer's name",
    async (c) => {
      const s = step(c, 'Principal approval');
      c.assert((await s.getAttribute('class')).includes('is-done'), 'Principal not completed');
      await textHas(c, s.locator('.step-caption'), principal.name);
    },
  ),
  entry(
    'The card shows the state tax residency certification and state withholding election form as flagged',
    (c) => flags(c, card(c).locator('.docs')),
  ),
  entry('The change card shows a locked note naming Tax Operations', (c) =>
    textHas(c, card(c).locator('.approval .locked'), 'Tax Operations'),
  ),
  entry('The card has no approval control for the Advisor', async (c) => {
    const a = card(c).locator('.approval');
    await a.waitFor();
    c.assert((await a.getByRole('button').count()) === 0, 'Approval control present');
  }),
  entry('The current step has a caption indicating that approval is awaited', (c) =>
    textHas(c, card(c).locator('.step[aria-current="step"] .step-caption'), 'Waiting for approval'),
  ),
  entry(
    "The change card shows the Principal and Tax Operations approval steps as completed with each reviewer's name",
    async (c) => {
      for (const [label, name] of [
        ['Principal approval', principal.name],
        ['Tax Operations approval', tax.name],
      ]) {
        const s = step(c, label);
        c.assert((await s.getAttribute('class')).includes('is-done'), 'Step not completed');
        await textHas(c, s.locator('.step-caption'), name);
      }
    },
  ),
];
entries.push(
  entry(
    'Synthetic clients include one move waiting for the Principal, one waiting for Tax Operations and one with no pending move',
    async (c) => {
      await setup(c, 'principal');
      c.first = c.client;
      const firstId = c.id;
      await init(c, 1);
      await propose(c);
      const r = await approve(c, principal);
      if (r.status !== 200) throw Error('Could not create tax-stage move');
      c.second = c.client;
      const clients = (await get(c, '/api/clients')).clients;
      c.third = clients[2];
      c.client = c.first;
      c.id = firstId;
    },
  ),
  entry('A caller requests the client list through the API', async (c) => {
    c.list = (await get(c, '/api/clients')).clients;
  }),
  entry('The response identifies the Principal stage for the first client', (c) =>
    c.assert(
      c.list.find((x) => x.id === c.first.id)?.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL',
      'Wrong Principal status',
    ),
  ),
  entry('The response identifies the Tax Operations stage for the second client', (c) =>
    c.assert(
      c.list.find((x) => x.id === c.second.id)?.pendingChangeStatus ===
        'PENDING_TAX_OPERATIONS_APPROVAL',
      'Wrong Tax status',
    ),
  ),
  entry('The client with no pending move has no pending status', (c) =>
    c.assert(
      !c.list.find((x) => x.id === c.third.id)?.pendingChangeStatus,
      'Unexpected pending status',
    ),
  ),
  entry('An Advisor opens the client list', (c) => open(c, advisor.role, false)),
  entry('The named Supervising Principal reviewer opens the client list', (c) =>
    open(c, principal.role, false),
  ),
  entry('The named Tax Operations reviewer opens the client list', (c) => open(c, tax.role, false)),
  entry("Each pending client's row names the reviewer its move is waiting for", async (c) => {
    await textHas(
      c,
      row(c, c.first).locator('td').nth(4).locator('.cell-sub'),
      'Supervising Principal',
    );
    await textHas(c, row(c, c.second).locator('td').nth(4).locator('.cell-sub'), 'Tax Operations');
  }),
  entry('The pending count and subtitle include both moves', async (c) => {
    const stat = c.page
      .locator('.stat')
      .filter({
        has: c.page.locator('dt').getByText('Address changes to approve', { exact: true }),
      });
    c.assert(Number(await stat.locator('.figure').innerText()) === 2, 'Wrong pending count');
    await textHas(c, c.page.locator('.page-hd .subtitle'), '2', 'approval');
  }),
  entry('The No open changes count includes the client with no pending move', async (c) => {
    const stat = c.page
      .locator('.stat')
      .filter({ has: c.page.locator('dt').getByText('No open changes', { exact: true }) });
    c.assert(Number(await stat.locator('.figure').innerText()) === 2, 'Wrong no-open count');
  }),
  entry('The Advisor selects the To approve filter', async (c) => {
    await c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: /To approve/ })
      .click();
  }),
  entry('Both pending clients are shown', async (c) => {
    await row(c, c.first).waitFor();
    await row(c, c.second).waitFor();
  }),
  entry('The client with no pending move is not shown', async (c) => {
    await c.page.getByRole('table').waitFor();
    c.assert((await row(c, c.third).count()) === 0, 'Nonpending client shown');
  }),
  entry('The pending note says the move is waiting for the selected reviewer', (c) =>
    textHas(c, row(c).locator('td').nth(4).locator('.cell-sub'), 'Waiting for you'),
  ),
  entry('The pending note names Tax Operations as the reviewer acting next', (c) =>
    textHas(c, row(c).locator('td').nth(4).locator('.cell-sub'), 'Tax Operations'),
  ),
  entry('The pending note names the Supervising Principal as the reviewer acting next', (c) =>
    textHas(c, row(c).locator('td').nth(4).locator('.cell-sub'), 'Supervising Principal'),
  ),
  entry('The note does not say the move is waiting for the selected reviewer', async (c) => {
    const note = row(c).locator('td').nth(4).locator('.cell-sub');
    const text = await note.innerText();
    c.assert(!/^waiting for you$/i.test(text.trim()), 'Incorrect waiting-for-you note');
  }),
  entry('The Mailing address card shows the current address as in effect', (c) =>
    textHas(c, mailing(c).getByTestId('effective-address'), addr(c.old)),
  ),
  entry('The card says the move is waiting for the Supervising Principal', (c) =>
    textHas(c, mailing(c).locator('.pending-note'), 'Supervising Principal'),
  ),
  entry('The card says the move is waiting for Tax Operations', (c) =>
    textHas(c, mailing(c).locator('.pending-note'), 'Tax Operations'),
  ),
  entry(
    'The card lists the state tax residency certification and state withholding election form as flagged',
    (c) => flags(c, mailing(c).locator('.pending-note')),
  ),
  entry('The change card shows the proposed address and the Principal waiting stage', async (c) => {
    await textHas(c, card(c).locator('.diff-new dd'), addr(c.proposed));
    await status(c, 'Awaiting Supervising Principal approval');
  }),
  entry(
    'The change card shows the proposed address and the Tax Operations waiting stage',
    async (c) => {
      await textHas(c, card(c).locator('.diff-new dd'), addr(c.proposed));
      await status(c, 'Awaiting Tax Operations approval');
    },
  ),
  entry('The Mailing address card shows the proposed address as current', (c) =>
    textHas(c, mailing(c).getByTestId('effective-address'), addr(c.proposed)),
  ),
);
export default entries;
