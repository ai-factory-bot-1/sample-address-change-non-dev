/* eslint-disable -- generated code */
const actors = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX_OPERATIONS: { name: 'Jordan Lee', role: 'TAX_OPERATIONS' },
};
const old = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const proposed = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '20 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const entry = (patterns, run) => ({ patterns, run });
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = async (c, path, data) => {
  c.response = await c.page.request.post(c.baseUrl + path, { data });
  c.body = await c.response.json();
  return c.body;
};
const init = (c) => {
  c.id = 'C-1001';
  c.old = old;
  c.proposed = proposed;
};
const submit = async (c, role = 'ADVISOR', address = c.proposed) => {
  const b = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: actors[role],
    proposedAddress: address,
  });
  if (b.addressChanges) c.changeId = b.addressChanges[0].id;
};
const approve = async (c, actor) =>
  post(c, `/api/address-changes/${c.changeId}/approve`, { actor });
const principal = async (c) => {
  init(c);
  await submit(c);
};
const tax = async (c) => {
  await principal(c);
  await approve(c, actors.SUPERVISING_PRINCIPAL);
};
const open = async (c, role = 'ADVISOR') => {
  await c.page.goto(c.baseUrl + `/clients/${c.id}`);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  await c.page.getByRole('heading', { name: 'Address changes', exact: true }).waitFor();
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const text = async (c, loc, re, msg) => c.assert(re.test(await loc.innerText()), msg);
const addressMatches = async (c, loc, a) => {
  const value = await loc.innerText();
  c.assert(
    [a.line1, a.city, a.state, a.postalCode].every((part) => value.includes(part)),
    'Address does not match',
  );
};
const addresses = async (c) => {
  await addressMatches(c, card(c).locator('.diff-was dd'), c.old);
  await addressMatches(c, card(c).locator('.diff-new dd'), c.proposed);
};
const docs = async (c) => {
  const items = await card(c).locator('.doc-list li').allTextContents();
  c.assert(
    items.some((x) => /state tax residency certification/i.test(x)) &&
      items.some((x) => /state withholding election form/i.test(x)),
    'Tax documents missing',
  );
};
const action = (c) => card(c).getByRole('button', { name: 'Approve address change', exact: true });
const fill = async (c, a) => {
  await open(c);
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(a.line1);
  await f.getByLabel('City', { exact: true }).fill(a.city);
  await f.getByLabel('State', { exact: true }).selectOption(a.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  const v = await get(c, `/api/clients/${c.id}`);
  c.changeId = v.addressChanges[0].id;
};
const snapshot = async (c) => {
  c.before = await get(c, `/api/clients/${c.id}`);
  c.assert(
    !!c.before.client?.effectiveAddress &&
      Array.isArray(c.before.addressChanges?.[0]?.history) &&
      c.before.addressChanges[0].history.length > 0,
    'Current address or change history missing',
  );
};
const list = async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
};
const count = async (c) =>
  Number(
    await c.page
      .locator('.stat')
      .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) })
      .locator('.figure')
      .innerText(),
  );
const approvalCheck = async (c, name, role) => {
  const rows = history(c).locator('li');
  const all = await rows.all();
  let found = false;
  for (const row of all) {
    const t = await row.innerText();
    if (
      /approved/i.test(t) &&
      t.includes(name) &&
      t.includes(role) &&
      (await row.locator('time[datetime]').count())
    )
      found = true;
  }
  c.assert(found, `Approval by ${name} missing`);
};
export default [
  entry(['the application is open without signing in'], async (c) => {
    await c.page.goto(c.baseUrl + '/');
  }),
  entry(['the user selects Tax Operations in the acting-as picker'], async (c) => {
    await c.page.getByLabel('Acting as', { exact: true }).selectOption('TAX_OPERATIONS');
  }),
  entry(['the picker offers Tax Operations separately from Operations'], async (c) => {
    const p = c.page.getByLabel('Acting as', { exact: true });
    c.assert(
      (await p.locator('option[value="TAX_OPERATIONS"]').count()) === 1 &&
        (await p.locator('option[value="OPERATIONS"]').count()) === 1,
      'Distinct roles missing',
    );
  }),
  entry(
    [
      'the top bar shows a named Tax Operations reviewer different from the Supervising Principal and Operations reviewers',
    ],
    async (c) => {
      const p = c.page.getByLabel('Acting as', { exact: true });
      const n = c.page.locator('.topbar .user-name');
      const taxName = await n.innerText();
      await p.selectOption('SUPERVISING_PRINCIPAL');
      const principalName = await n.innerText();
      await p.selectOption('OPERATIONS');
      const ops = await n.innerText();
      c.assert(
        !!taxName && taxName !== principalName && taxName !== ops,
        'Reviewer names not distinct',
      );
    },
  ),
  entry(['the client page is open with a change waiting for Tax Operations'], async (c) => {
    await tax(c);
    await open(c);
  }),
  entry(['the acting role is Advisor'], async (c) => {
    await c.page.getByLabel('Acting as', { exact: true }).selectOption('ADVISOR');
  }),
  entry(
    ['the Tax Operations reviewer name and second-approval action appear without reloading'],
    async (c) => {
      c.reviewer = await c.page.locator('.topbar .user-name').innerText();
      c.assert(c.reviewer === 'Jordan Lee', 'Wrong reviewer');
      await action(c).waitFor();
    },
  ),
  entry(
    [
      'after the page is reloaded, Tax Operations remains selected and the same reviewer name is shown',
    ],
    async (c) => {
      await c.page.reload();
      c.assert(
        (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS' &&
          (await c.page.locator('.topbar .user-name').innerText()) === c.reviewer,
        'Role not remembered',
      );
    },
  ),
  entry(
    [
      'a client has no address change waiting for approval',
      'a client has a mailing address and no address change waiting for approval',
    ],
    async (c) => init(c),
  ),
  entry(['a client has an address change waiting for Supervising Principal approval'], principal),
  entry(['a client has an address change waiting for Tax Operations'], tax),
  entry(
    ["a client's out-of-state address change has taken effect after both approvals"],
    async (c) => {
      await tax(c);
      await approve(c, actors.TAX_OPERATIONS);
    },
  ),
  entry(['the Tax Operations demo reviewer approves the change through the API'], async (c) =>
    approve(c, actors.TAX_OPERATIONS),
  ),
  entry(
    ['the Supervising Principal demo reviewer approves the change through the API'],
    async (c) => approve(c, actors.SUPERVISING_PRINCIPAL),
  ),
  entry(['the API accepts the approval and shows the change as effective'], async (c) => {
    c.assert(
      c.response.ok() &&
        c.body.addressChanges?.[0]?.status === 'EFFECTIVE' &&
        JSON.stringify(c.body.client.effectiveAddress) === JSON.stringify(c.proposed),
      'Approval not effective',
    );
  }),
  entry(
    ['a Tax Operations actor submits a valid address change request through the API'],
    async (c) => submit(c, 'TAX_OPERATIONS'),
  ),
  entry(['the API refuses the request and names Advisor as the required role'], async (c) => {
    c.assert(
      !c.response.ok() && /advisor/i.test(c.body.error?.message || ''),
      'Expected Advisor role refusal',
    );
  }),
  entry(['an Advisor submits a valid address in another state'], async (c) => fill(c, c.proposed)),
  entry(['an Advisor submits a different valid address in the same state'], async (c) => {
    c.proposed = same;
    await fill(c, same);
  }),
  entry(['the client page shows the change waiting for the Supervising Principal'], async (c) =>
    text(c, card(c).locator('.badge'), /awaiting.*supervising principal/i, 'Wrong status'),
  ),
  entry(
    [
      'the mailing address remains the previous address',
      'the mailing address card shows the previous address',
    ],
    async (c) => addressMatches(c, c.page.getByTestId('effective-address'), c.old),
  ),
  entry(['the change card shows the old and proposed addresses'], addresses),
  entry(
    [
      'the change card flags the state tax residency certification and state withholding election form',
      'the change card shows the state tax residency certification and state withholding election form',
    ],
    docs,
  ),
  entry(['the change history shows the request'], async (c) =>
    text(c, history(c).locator('li').first(), /address change requested/i, 'Request missing'),
  ),
  entry(
    [
      'the client page shows the new mailing address as effective',
      'the mailing address shows the proposed address',
    ],
    async (c) => addressMatches(c, c.page.getByTestId('effective-address'), c.proposed),
  ),
  entry(['the change card shows no approval steps'], async (c) => {
    const labels = await card(c).locator('.step-label').allTextContents();
    c.assert(!labels.some((x) => /approval/i.test(x)), 'Unexpected approval step');
  }),
  entry(['an Advisor selects a different state in the address change form'], async (c) => {
    await open(c);
    await c.page
      .getByRole('region', { name: 'Change mailing address', exact: true })
      .getByLabel('State', { exact: true })
      .selectOption('NY');
  }),
  entry(
    [
      'the form explains that Supervising Principal approval comes first and Tax Operations review and approval come second',
    ],
    async (c) =>
      text(
        c,
        c.page
          .getByRole('region', { name: 'Change mailing address', exact: true })
          .locator('.route-hint'),
        /supervising principal.*first.*tax operations.*review and approval/i,
        'Routing explanation missing',
      ),
  ),
  entry(['an Advisor submits another valid address change through the API'], async (c) =>
    submit(c),
  ),
  entry(
    [
      'the API refuses the request with a clear message identifying the pending Supervising Principal approval',
    ],
    async (c) => {
      c.assert(
        !c.response.ok() && /supervising principal/i.test(c.body.error?.message || ''),
        'Expected principal pending refusal',
      );
    },
  ),
  entry(
    [
      'the API refuses the request with a clear message identifying the pending Tax Operations approval',
    ],
    async (c) => {
      c.assert(
        !c.response.ok() && /tax operations/i.test(c.body.error?.message || ''),
        'Expected tax pending refusal',
      );
    },
  ),
  entry(['an Advisor opens the client page'], async (c) => open(c)),
  entry(['the Supervising Principal opens the client page'], async (c) =>
    open(c, 'SUPERVISING_PRINCIPAL'),
  ),
  entry(['the Tax Operations demo reviewer opens the client page'], async (c) =>
    open(c, 'TAX_OPERATIONS'),
  ),
  entry(['an Operations user opens the client page'], async (c) => open(c, 'OPERATIONS')),
  entry(['the address change form is locked'], async (c) => {
    const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
    await f.locator('.locked').waitFor();
    c.assert(
      (await f.getByRole('button', { name: 'Submit address change', exact: true }).count()) === 0,
      'Form not locked',
    );
  }),
  entry(['the card offers the first-approval action'], async (c) => action(c).waitFor()),
  entry(['the change card shows its addresses, flagged tax documents and history'], async (c) => {
    await open(c);
    await addresses(c);
    await docs(c);
    c.earlier = await history(c).locator('li').allTextContents();
  }),
  entry(['the Supervising Principal demo reviewer approves the change'], async (c) => {
    await c.page.getByLabel('Acting as', { exact: true }).selectOption('SUPERVISING_PRINCIPAL');
    await action(c).click();
  }),
  entry(['the Tax Operations demo reviewer approves the change'], async (c) => {
    await action(c).click();
  }),
  entry(['a toast confirms the first approval'], async (c) =>
    text(c, c.page.locator('.toast'), /first approval/i, 'First approval toast missing'),
  ),
  entry(['a toast confirms the second approval'], async (c) =>
    text(c, c.page.locator('.toast'), /second approval/i, 'Second approval toast missing'),
  ),
  entry(['a page notice confirms the approval and says Tax Operations is next'], async (c) =>
    text(
      c,
      c.page.locator('main .notice').first(),
      /approved.*tax operations.*next/i,
      'First approval notice missing',
    ),
  ),
  entry(['a page notice confirms that the new address is effective'], async (c) =>
    text(
      c,
      c.page.locator('main .notice').first(),
      /approved.*new address.*effective/i,
      'Effective notice missing',
    ),
  ),
  entry(
    [
      'the change is shown as waiting for Tax Operations, not effective',
      'the page shows that the change is waiting for Tax Operations',
    ],
    async (c) =>
      text(
        c,
        card(c).locator('.badge'),
        /awaiting.*tax operations/i,
        'Not waiting for Tax Operations',
      ),
  ),
  entry(
    ['the change card still shows the same old and proposed addresses and flagged tax documents'],
    async (c) => {
      await addresses(c);
      await docs(c);
    },
  ),
  entry(
    [
      "the history shows a new approval entry with the Supervising Principal reviewer's name, role and approval time",
    ],
    async (c) => approvalCheck(c, 'Priya Shah', 'Supervising Principal'),
  ),
  entry(['the earlier history entries are unchanged'], async (c) => {
    const now = await history(c).locator('li').allTextContents();
    c.assert(
      c.earlier.every((v, i) => now[i] === v),
      'Earlier history changed',
    );
  }),
  entry(['the client API response shows the current address and change history'], snapshot),
  entry(['an Advisor attempts to approve the change through the API'], async (c) =>
    approve(c, actors.ADVISOR),
  ),
  entry(['an Operations actor attempts to approve the change through the API'], async (c) =>
    approve(c, actors.OPERATIONS),
  ),
  entry(
    [
      'the Tax Operations demo reviewer attempts to approve the change through the API',
      'the Tax Operations demo reviewer attempts to approve the change again through the API',
    ],
    async (c) => approve(c, actors.TAX_OPERATIONS),
  ),
  entry(
    [
      'the Supervising Principal demo reviewer attempts to approve the change again through the API',
    ],
    async (c) => approve(c, actors.SUPERVISING_PRINCIPAL),
  ),
  entry(
    [
      'an API approval request claims the Tax Operations role with the name of the Supervising Principal who gave the first approval',
    ],
    async (c) => approve(c, { name: 'Priya Shah', role: 'TAX_OPERATIONS' }),
  ),
  entry(['the API refuses the approval and explains why'], async (c) => {
    c.assert(!c.response.ok() && !!c.body.error?.message, 'Approval not refused with explanation');
  }),
  entry(
    ['a subsequent client API response shows the same current address and change history'],
    async (c) => {
      const v = await get(c, `/api/clients/${c.id}`);
      c.assert(
        JSON.stringify(v.client.effectiveAddress) ===
          JSON.stringify(c.before.client.effectiveAddress) &&
          JSON.stringify(v.addressChanges) === JSON.stringify(c.before.addressChanges),
        'Address or history changed',
      );
    },
  ),
  entry(
    ['the change card shows the flagged tax documents and offers the second-approval action'],
    async (c) => {
      await docs(c);
      await action(c).waitFor();
    },
  ),
  entry(['the history shows the old and new addresses and the effective time'], async (c) => {
    await text(c, history(c), /41 Nassau Street.*10 Broadway/s, 'Addresses missing from history');
    const rows = await history(c).locator('li').all();
    let ok = false;
    for (const r of rows)
      if (/effective/i.test(await r.innerText()) && (await r.locator('time[datetime]').count()))
        ok = true;
    c.assert(ok, 'Effective time missing');
  }),
  entry(
    ["the history shows both approvals with each reviewer's name, role and approval time"],
    async (c) => {
      await approvalCheck(c, 'Priya Shah', 'Supervising Principal');
      await approvalCheck(c, 'Jordan Lee', 'Tax Operations');
    },
  ),
  entry(["the change card shows the Supervising Principal's approval"], async (c) =>
    approvalCheck(c, 'Priya Shah', 'Supervising Principal'),
  ),
  entry(['the card offers no second-approval action'], async (c) => {
    await card(c).waitFor();
    c.assert((await action(c).count()) === 0, 'Unexpected approval action');
  }),
  entry(
    [
      'the change card shows Supervising Principal approval before Tax Operations approval, followed by In effect',
    ],
    async (c) => {
      const labels = await card(c).locator('.step-label').allTextContents();
      c.assert(
        labels.indexOf('Supervising Principal approval') >= 0 &&
          labels.indexOf('Tax Operations approval') >
            labels.indexOf('Supervising Principal approval') &&
          labels.indexOf('In effect') > labels.indexOf('Tax Operations approval'),
        'Incorrect progress order',
      );
    },
  ),
  entry(['Supervising Principal approval is the current step'], async (c) =>
    text(
      c,
      card(c).locator('.step[aria-current="step"] .step-label'),
      /^Supervising Principal approval$/i,
      'Wrong current step',
    ),
  ),
  entry(['Tax Operations approval is the current step'], async (c) =>
    text(
      c,
      card(c).locator('.step[aria-current="step"] .step-label'),
      /^Tax Operations approval$/i,
      'Wrong current step',
    ),
  ),
  entry(['a caller requests the client list through the API'], async (c) => {
    c.list = await get(c, '/api/clients');
  }),
  entry(
    ["the client's pending change status identifies Supervising Principal approval"],
    async (c) =>
      c.assert(
        c.list.clients.find((x) => x.id === c.id)?.pendingChangeStatus ===
          'PENDING_PRINCIPAL_APPROVAL',
        'Wrong pending status',
      ),
  ),
  entry(["the client's pending change status identifies Tax Operations approval"], async (c) =>
    c.assert(
      c.list.clients.find((x) => x.id === c.id)?.pendingChangeStatus ===
        'PENDING_TAX_OPERATIONS_APPROVAL',
      'Wrong pending status',
    ),
  ),
  entry(['the client has no pending change status'], async (c) =>
    c.assert(
      !c.list.clients.find((x) => x.id === c.id)?.pendingChangeStatus,
      'Pending status remains',
    ),
  ),
  entry(['the address-changes-to-approve count is shown on the client list'], async (c) => {
    await list(c);
    c.baseline = await count(c);
  }),
  entry(
    [
      'an Advisor submits a valid address in another state and the Supervising Principal approves it',
    ],
    async (c) => {
      await submit(c);
      await approve(c, actors.SUPERVISING_PRINCIPAL);
    },
  ),
  entry(['the client list is opened again'], list),
  entry(['the address-changes-to-approve count is higher by one'], async (c) =>
    c.assert((await count(c)) === c.baseline + 1, 'Count did not increase'),
  ),
  entry(
    ['the Tax Operations demo reviewer approves the change and the client list is opened again'],
    async (c) => {
      await approve(c, actors.TAX_OPERATIONS);
      await list(c);
    },
  ),
  entry(['the address-changes-to-approve count returns to its original value'], async (c) =>
    c.assert((await count(c)) === c.baseline, 'Count did not return'),
  ),
  entry(['another client has no address change waiting for approval'], async (c) => {
    c.other = 'Maria Gonzalez';
  }),
  entry(['an Advisor opens the client list and selects the To approve filter'], async (c) => {
    await list(c);
    await c.page.getByLabel('Acting as', { exact: true }).selectOption('ADVISOR');
    await c.page.getByRole('button', { name: /To approve/ }).click();
  }),
  entry(['the waiting client is shown in the filtered list'], async (c) => {
    await c.page.locator('table').waitFor();
    c.assert(
      (await c.page.getByRole('link', { name: 'Jordan Lee', exact: true }).count()) === 1,
      'Waiting client absent',
    );
  }),
  entry(['the client with no pending change is absent from the filtered list'], async (c) => {
    await c.page.locator('table').waitFor();
    c.assert(
      (await c.page.getByRole('link', { name: c.other, exact: true }).count()) === 0,
      'Nonpending client present',
    );
  }),
  entry(['the mailing address card shows that the change is pending'], async (c) => {
    const m = c.page.getByRole('region', { name: 'Mailing address', exact: true });
    await text(c, m.locator('.pending-note'), /waiting.*tax operations/i, 'Pending note missing');
  }),
  entry(['an Advisor searches for the client in global search'], async (c) => {
    await list(c);
    await c.page.getByLabel('Acting as', { exact: true }).selectOption('ADVISOR');
    await c.page.getByRole('button', { name: /^Search/ }).click();
    await c.page
      .getByRole('combobox', { name: 'Search clients and applications', exact: true })
      .fill('C-1001');
  }),
  entry(["the client's result shows the waiting-for-someone marker"], async (c) => {
    const result = c.page.getByRole('option', { name: /Jordan Lee/ });
    await result.waitFor();
    c.assert((await result.locator('.dot').count()) === 1, 'Waiting marker missing');
  }),
];
