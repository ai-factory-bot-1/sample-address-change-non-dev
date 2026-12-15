/* eslint-disable -- generated code */
const actors = {
  ADVISOR: 'Alex Morgan',
  SUPERVISING_PRINCIPAL: 'Priya Shah',
  OPERATIONS: 'Sam Rivera',
  TAX_OPERATIONS: 'Taylor Chen',
};
const actor = (role, name = actors[role]) => ({ role, name });
const proposed = { line1: '123 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '42 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const addr = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const api = async (c, path, data) => {
  const r = data
    ? await c.page.request.post(c.baseUrl + path, { data })
    : await c.page.request.get(c.baseUrl + path);
  return { status: r.status(), body: await r.json() };
};
const view = (c) => api(c, '/api/clients/C-1001');
const setup = async (c) => {
  c.id = 'C-1001';
  c.name = 'Jordan Lee';
  c.old = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
  c.newAddress = proposed;
};
const submit = async (c, address = proposed, role = 'ADVISOR') => {
  const r = await api(c, `/api/clients/${c.id}/address-changes`, {
    actor: actor(role),
    proposedAddress: address,
  });
  if (r.body.addressChanges) c.changeId = r.body.addressChanges[0].id;
  return r;
};
const approve = (c, role, name) =>
  api(c, `/api/address-changes/${c.changeId}/approve`, { actor: actor(role, name) });
const pending = async (c, stage = 'principal') => {
  await setup(c);
  c.stageExpected = stage === 'principal' ? 'PENDING_PRINCIPAL_APPROVAL' : 'PENDING_TAX_APPROVAL';
  await submit(c);
  if (stage !== 'principal') await approve(c, 'SUPERVISING_PRINCIPAL');
  if (stage === 'effective') await approve(c, 'TAX_OPERATIONS');
};
const open = async (c, role = 'ADVISOR', path = `/clients/${c.id}`) => {
  await c.page.goto(c.baseUrl + path);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const mailing = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const form = (c) => c.page.getByRole('region', { name: 'Change mailing address', exact: true });
const list = async (c) => open(c, undefined, '/clients');
const row = (c) =>
  c.page.getByRole('row').filter({ has: c.page.getByRole('link', { name: c.name, exact: true }) });
const check = (c, condition, message) => c.assert(condition, message);
const textHas = async (c, loc, re, message) => check(c, re.test(await loc.innerText()), message);
const countValues = async (c) => {
  const stats = c.page.locator('.summary .stat');
  const get = async (label) =>
    Number(
      await stats
        .filter({ has: c.page.getByText(label, { exact: true }) })
        .locator('.figure')
        .innerText(),
    );
  const button = c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ });
  return [
    await get('Address changes to approve'),
    await get('No open changes'),
    Number((await button.locator('.segment-count').allInnerTexts())[0] || 0),
  ];
};
const filter = (c) =>
  c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ });
const uiSubmit = async (c, address) => {
  c.newAddress = address;
  await open(c);
  const f = form(c);
  await f.getByLabel('Street address', { exact: true }).fill(address.line1);
  await f.getByLabel('City', { exact: true }).fill(address.city);
  await f.getByLabel('State', { exact: true }).selectOption(address.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(address.postalCode);
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.getByRole('article').first().waitFor();
  const v = await view(c);
  c.changeId = v.body.addressChanges[0].id;
};
const uiApprove = async (c, role) => {
  await open(c, role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await card(c)
    .locator('.badge')
    .getByText(
      role === 'SUPERVISING_PRINCIPAL' ? 'Awaiting Tax Operations approval' : 'Effective',
      { exact: true },
    )
    .waitFor();
};
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const docs = async (c) => {
  const items = await card(c).locator('.doc-list li').allInnerTexts();
  check(
    c,
    items.includes('State tax residency certification') &&
      items.includes('State withholding election form'),
    'Both tax documents should be flagged',
  );
};
const status = async (c, role) =>
  textHas(
    c,
    card(c).locator('.badge'),
    new RegExp(`awaiting ${role} approval`, 'i'),
    `Change should await ${role}`,
  );
const effective = async (c, address) =>
  textHas(
    c,
    mailing(c).getByTestId('effective-address'),
    new RegExp(addr(address).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    'Effective address differs',
  );
const privacy = (c, message) =>
  check(
    c,
    ![c.name, c.old?.line1, c.old?.postalCode, 'jordan.lee@example.com']
      .filter(Boolean)
      .some((x) => message.includes(x)),
    'Refusal exposes client data',
  );
const refused = (c, re) => {
  const e = c.response;
  check(c, e.status >= 400 && re.test(e.body.error?.message || ''), 'Expected refusal with reason');
  privacy(c, e.body.error?.message || '');
};
const history = async (c, approvals) => {
  const h = card(c).getByRole('region', { name: 'History', exact: true });
  const entries = h.locator('.timeline > li');
  const data = await entries.allInnerTexts();
  if (approvals) {
    const selected = [];
    for (let i = 0; i < (await entries.count()); i++)
      if ((await entries.nth(i).locator('.timeline-hd b').innerText()) === 'Approved')
        selected.push(entries.nth(i));
    for (let i = 0; i < approvals.length; i++) {
      if (selected[i]) {
        const t = await selected[i].innerText();
        check(
          c,
          t.includes(approvals[i][0]) &&
            t.includes(approvals[i][1]) &&
            !!(await selected[i].locator('time').getAttribute('datetime')),
          'Approval history must include reviewer, role and time',
        );
      } else check(c, false, 'Approval missing');
    }
  } else {
    const t = data.join(' ');
    check(
      c,
      t.includes(c.old.line1) &&
        t.includes(c.newAddress.line1) &&
        t.includes('Alex Morgan') &&
        /effective/i.test(t) &&
        (await entries.locator('time').count()) > 0,
      'History must record addresses, requester, effect and time',
    );
  }
};
export default [
  entry('A synthetic client has a current mailing address and no pending address change', setup),
  entry(
    'A synthetic client has an interstate address change waiting for the Supervising Principal',
    (c) => pending(c),
  ),
  entry(
    [
      'A synthetic client has an interstate address change waiting for Tax Operations',
      'A synthetic client has an interstate address change waiting for Tax Operations after a named Supervising Principal approved it',
    ],
    (c) => pending(c, 'tax'),
  ),
  entry("A synthetic client's interstate address change is effective after both approvals", (c) =>
    pending(c, 'effective'),
  ),
  entry('An Advisor submits a valid mailing address in another state', (c) =>
    uiSubmit(c, proposed),
  ),
  entry('An Advisor submits a different valid address in the same state', (c) => uiSubmit(c, same)),
  entry('The change is waiting for the Supervising Principal', async (c) => {
    if (!(await card(c).count())) await open(c);
    await status(c, 'Supervising Principal');
  }),
  entry('The change shows the Supervising Principal as next', (c) =>
    textHas(
      c,
      card(c).locator('.approval > p').first(),
      /Supervising Principal/i,
      'Principal must be next',
    ),
  ),
  entry(
    [
      'The current mailing address remains effective',
      "The client's current mailing address remains effective",
    ],
    async (c) => {
      if (!(await mailing(c).count())) await open(c);
      await effective(c, c.old);
    },
  ),
  entry(
    [
      'The change shows the State tax residency certification and State withholding election form as flagged documents',
      'The change shows the State tax residency certification and State withholding election form for review',
      'The card shows the flagged tax documents',
    ],
    docs,
  ),
  entry(
    'A Supervising Principal, an Operations user, and a Tax Operations reviewer each request an interstate address change through the API',
    async (c) => {
      c.responses = [];
      for (const r of ['SUPERVISING_PRINCIPAL', 'OPERATIONS', 'TAX_OPERATIONS'])
        c.responses.push(await submit(c, proposed, r));
    },
  ),
  entry('Each request is refused with a message naming the Advisor role as required', (c) => {
    for (const r of c.responses)
      check(c, r.status >= 400 && /advisor/i.test(r.body.error?.message || ''), 'Advisor required');
  }),
  entry('Each refusal message contains no client personal data', (c) => {
    for (const r of c.responses) privacy(c, r.body.error?.message || '');
  }),
  entry(
    'An Advisor submits an address with an invalid state and an invalid ZIP code through the API',
    async (c) => {
      c.response = await submit(c, { ...proposed, state: 'XX', postalCode: 'bad' });
    },
  ),
  entry('The response shows validation errors for the state and ZIP code', (c) =>
    check(
      c,
      c.response.status >= 400 &&
        !!c.response.body.error?.fields?.['proposedAddress.state'] &&
        !!c.response.body.error?.fields?.['proposedAddress.postalCode'],
      'Both validation errors required',
    ),
  ),
  entry(
    'An Advisor submits the current address with different letter case and extra spaces through the API',
    async (c) => {
      c.response = await submit(c, {
        ...c.old,
        line1: '  41  NASSAU STREET  ',
        city: ' princeton ',
      });
    },
  ),
  entry("The response refuses the address as the client's current mailing address", (c) =>
    refused(c, /already|current/i),
  ),
  entry(
    [
      'The new mailing address is effective immediately',
      'The proposed address becomes the effective mailing address',
      'The mailing address shows the proposed address as effective',
    ],
    (c) => effective(c, c.newAddress),
  ),
  entry('The change shows no approval steps or flagged documents', async (c) => {
    const a = card(c);
    check(
      c,
      (await a.locator('.steps .step').count()) === 2 &&
        (await a.locator('.doc-list li').count()) === 0,
      'Same-state change has no approvals or documents',
    );
  }),
  entry('The client is not shown as pending', async (c) => {
    check(
      c,
      (await mailing(c).locator('.pending-note').count()) === 0,
      'Client must not be pending',
    );
  }),
  entry(
    [
      'The change history shows the previous and new addresses, who requested and made the change, and when it took effect',
      'The change history shows the previous and new addresses, when the new address took effect and who made the change',
    ],
    (c) => history(c),
  ),
  entry('An Advisor submits another valid address change through the API', async (c) => {
    const id = c.changeId;
    c.response = await submit(c, same);
    c.changeId = id;
  }),
  entry('The request is refused because a change is already waiting for approval', (c) =>
    refused(c, /already.*(waiting|pending)/i),
  ),
  entry(
    [
      'The original change remains waiting for the Supervising Principal',
      'The original change remains waiting for Tax Operations',
    ],
    async (c) => {
      const v = await view(c);
      const expected =
        c.response && (await v.body.addressChanges.find((x) => x.id === c.changeId))?.status;
      check(
        c,
        expected === (c.stageExpected || 'PENDING_PRINCIPAL_APPROVAL'),
        'Original change should remain pending at the expected stage',
      );
    },
  ),
  entry(['An Advisor opens the client page', 'An Advisor has opened the client page'], (c) =>
    open(c),
  ),
  entry('The address change form is locked while approval is pending', async (c) => {
    await textHas(c, form(c).locator('.locked'), /waiting.*approval/i, 'Form locked while pending');
    check(
      c,
      (await form(c)
        .getByRole('button', { name: 'Submit address change', exact: true })
        .count()) === 0,
      'Form submit unavailable',
    );
  }),
  entry(
    [
      'A named Supervising Principal has opened the client page',
      'A Supervising Principal opens the client page',
    ],
    (c) => open(c, 'SUPERVISING_PRINCIPAL'),
  ),
  entry(
    [
      'A named Tax Operations reviewer different from the Supervising Principal has opened the client page',
      'A Tax Operations reviewer opens the client page',
    ],
    (c) => open(c, 'TAX_OPERATIONS'),
  ),
  entry('The Supervising Principal approves the change', async (c) => {
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
    await card(c)
      .locator('.badge')
      .getByText('Awaiting Tax Operations approval', { exact: true })
      .waitFor();
  }),
  entry('The Tax Operations reviewer approves the change', async (c) => {
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
    await card(c).locator('.badge').getByText('Effective', { exact: true }).waitFor();
  }),
  entry(
    ['The change is waiting for Tax Operations', 'The change is still waiting for Tax Operations'],
    (c) => status(c, 'Tax Operations'),
  ),
  entry(
    "The change history shows the Supervising Principal's approval with the reviewer's name, role and time",
    (c) => history(c, [['Priya Shah', 'Supervising Principal']]),
  ),
  entry(
    [
      "The change history shows the Supervising Principal approval followed by the Tax Operations approval, each with the reviewer's name, role and time",
      "The change history shows both approvals in order with each reviewer's name, role and time",
    ],
    (c) =>
      history(c, [
        ['Priya Shah', 'Supervising Principal'],
        ['Taylor Chen', 'Tax Operations'],
      ]),
  ),
  ...[
    ['An Advisor requests approval of the change through the API', 'ADVISOR'],
    ['A Tax Operations reviewer requests approval of the change through the API', 'TAX_OPERATIONS'],
    ['An Operations user requests approval of the change through the API', 'OPERATIONS'],
    [
      'A Tax Operations reviewer using the same name as the Supervising Principal requests approval through the API',
      'TAX_OPERATIONS',
      'Priya Shah',
    ],
    [
      'A Tax Operations reviewer requests approval of the change again through the API',
      'TAX_OPERATIONS',
    ],
  ].map(([p, r, n]) =>
    entry(p, async (c) => {
      c.before = (await view(c)).body;
      c.response = await approve(c, r, n);
    }),
  ),
  entry(
    'The response refuses the approval and explains the required role without client personal data',
    (c) => refused(c, /supervising principal|tax operations/i),
  ),
  entry(
    'The response refuses the out-of-order approval and explains the reason without client personal data',
    (c) => refused(c, /supervising principal|order/i),
  ),
  entry(
    'The response refuses the approval and explains the reason without client personal data',
    (c) => refused(c, /different|reviewer/i),
  ),
  entry(
    'The response refuses the repeat approval and explains the reason without client personal data',
    (c) => refused(c, /not waiting|already|effective/i),
  ),
  entry(
    'The current address, change status and approval history remain unchanged in the response',
    async (c) => {
      const after = (await view(c)).body;
      check(
        c,
        JSON.stringify(after.client.effectiveAddress) ===
          JSON.stringify(c.before.client.effectiveAddress) &&
          JSON.stringify(after.addressChanges) === JSON.stringify(c.before.addressChanges),
        'Refusal must not change address or history',
      );
    },
  ),
  entry('An address change ID does not identify an existing change', async (c) => {
    await setup(c);
    c.changeId = 'AC-999999';
  }),
  entry('A Supervising Principal requests approval of that change through the API', async (c) => {
    c.response = await approve(c, 'SUPERVISING_PRINCIPAL');
  }),
  entry(
    'The response refuses the approval and explains that the change was not found without client personal data',
    (c) => refused(c, /not found/i),
  ),
  entry(
    'The Advisor selects a state different from the current mailing address in the change form',
    (c) => form(c).getByLabel('State', { exact: true }).selectOption('NY'),
  ),
  entry('The Advisor selects the current state in the change form', (c) =>
    form(c).getByLabel('State', { exact: true }).selectOption('NJ'),
  ),
  entry(
    'The form says the change needs Supervising Principal approval followed by Tax Operations approval',
    (c) =>
      textHas(
        c,
        form(c).locator('.route-hint'),
        /Supervising Principal.*Tax Operations/i,
        'Both approvals in order required',
      ),
  ),
  entry('The form says the change takes effect as soon as it is submitted', (c) =>
    textHas(
      c,
      form(c).locator('.route-hint'),
      /takes effect.*(submit|immediate)/i,
      'Same-state takes effect immediately',
    ),
  ),
  ...[
    [
      'The change card shows the Supervising Principal approval as the current step and Tax Operations approval as the following step',
      'is-current',
      'is-upcoming',
    ],
    [
      'The change card shows the Supervising Principal approval as complete and Tax Operations approval as the current step',
      'is-done',
      'is-current',
    ],
  ].map(([p, a, b]) =>
    entry(p, async (c) => {
      const steps = card(c).locator('.steps li');
      const principal = steps.filter({
        has: c.page.getByText('Supervising Principal approval', { exact: true }),
      });
      const tax = steps.filter({
        has: c.page.getByText('Tax Operations approval', { exact: true }),
      });
      check(
        c,
        (await principal.getAttribute('class')).includes(a) &&
          (await tax.getAttribute('class')).includes(b),
        'Approval step states incorrect',
      );
    }),
  ),
  ...[
    [
      'The card names the Supervising Principal as next and offers the approval action',
      'Supervising Principal',
    ],
    ['The card names Tax Operations as next and offers the approval action', 'Tax Operations'],
  ].map(([p, r]) =>
    entry(p, async (c) => {
      await textHas(c, card(c).locator('.approval > p'), new RegExp(r, 'i'), 'Wrong next role');
      check(
        c,
        (await card(c)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 1,
        'Approval action required',
      );
    }),
  ),
  entry(
    'The page shows the current mailing address separately from the proposed address',
    async (c) => {
      await effective(c, c.old);
      await textHas(c, card(c).locator('.diff-new dd'), /123 Broadway/, 'Proposed address missing');
    },
  ),
  ...[
    [
      'An Advisor, an Operations user and a Tax Operations reviewer each open the client page',
      ['ADVISOR', 'OPERATIONS', 'TAX_OPERATIONS'],
    ],
    [
      'An Advisor, an Operations user and a Supervising Principal each open the client page',
      ['ADVISOR', 'OPERATIONS', 'SUPERVISING_PRINCIPAL'],
    ],
  ].map(([p, roles]) =>
    entry(p, async (c) => {
      c.roles = roles;
      await open(c, roles[0]);
    }),
  ),
  ...[
    ['Each sees a locked note naming the Supervising Principal as next', 'Supervising Principal'],
    ['Each sees a locked note naming Tax Operations as next', 'Tax Operations'],
  ].map(([p, r]) =>
    entry(p, async (c) => {
      for (const role of c.roles) {
        await open(c, role);
        await textHas(
          c,
          card(c).locator('.approval .locked'),
          new RegExp(r, 'i'),
          'Locked note must identify next reviewer',
        );
      }
    }),
  ),
  entry('None sees an approval action for the change', async (c) => {
    for (const role of c.roles) {
      await open(c, role);
      await card(c).locator('.approval').waitFor();
      check(
        c,
        (await card(c)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 0,
        'Wrong role must not see approval',
      );
    }
  }),
  entry('The application is open without signing in', (c) => c.page.goto(c.baseUrl)),
  entry('A user selects Tax Operations in the Acting as picker', (c) =>
    c.page.getByLabel('Acting as', { exact: true }).selectOption('TAX_OPERATIONS'),
  ),
  entry('The picker offers Tax Operations separately from Operations', async (c) => {
    const options = c.page.getByLabel('Acting as', { exact: true }).locator('option');
    check(
      c,
      (await options.getByText('Tax Operations', { exact: true }).count()) === 1 &&
        (await options.getByText('Operations', { exact: true }).count()) === 1,
      'Separate roles required',
    );
  }),
  entry(
    'The top bar shows a named Tax Operations demo reviewer distinct from the Operations demo user',
    async (c) => {
      const t = c.page.locator('.topbar .user-name');
      const tax = await t.innerText();
      await c.page.getByLabel('Acting as', { exact: true }).selectOption('OPERATIONS');
      const ops = await t.innerText();
      check(c, !!tax && !!ops && tax !== ops, 'Distinct named reviewers required');
    },
  ),
  entry('A synthetic account application is waiting for Operations approval', async (c) => {
    c.appId = 'APP-1';
  }),
  entry('An Operations user approves the application', async (c) => {
    await open(c, 'OPERATIONS', `/applications/${c.appId}`);
    await c.page.getByRole('button', { name: 'Approve and open account', exact: true }).click();
  }),
  entry('The application shows that the account is opened', (c) =>
    textHas(c, c.page.locator('.badge'), /account opened/i, 'Account must be opened'),
  ),
  entry(
    'A named Tax Operations reviewer different from the first reviewer approves the change on the client page',
    (c) => uiApprove(c, 'TAX_OPERATIONS'),
  ),
  entry('The note that the change is waiting for approval is no longer shown', async (c) => {
    await mailing(c).getByTestId('effective-address').waitFor();
    check(c, (await mailing(c).locator('.pending-note').count()) === 0, 'Pending note must clear');
  }),
  entry(
    'The Clients list shows the Address changes to approve count, the No open changes count and the To approve count',
    async (c) => {
      await list(c);
      c.baseline = await countValues(c);
    },
  ),
  entry(
    'An Advisor submits a valid mailing address in another state and opens the Clients list',
    async (c) => {
      await uiSubmit(c, proposed);
      await list(c);
    },
  ),
  entry(
    'An Advisor submits a different valid address in the same state and opens the Clients list',
    async (c) => {
      await uiSubmit(c, same);
      await list(c);
    },
  ),
  entry(
    'A named Supervising Principal approves the change and opens the Clients list',
    async (c) => {
      await uiApprove(c, 'SUPERVISING_PRINCIPAL');
      await list(c);
    },
  ),
  entry(
    'A named Tax Operations reviewer different from the first reviewer approves the change and opens the Clients list',
    async (c) => {
      await uiApprove(c, 'TAX_OPERATIONS');
      await list(c);
    },
  ),
  ...[
    [
      'The Address changes to approve count and the To approve count are each higher by one',
      [1, 0, 1],
      [0, 2],
    ],
    ['The No open changes count is lower by one', [0, -1, 0], [1]],
    [
      'The Address changes to approve count, the No open changes count and the To approve count are unchanged',
      [0, 0, 0],
      [0, 1, 2],
    ],
    [
      'The Address changes to approve count and the To approve count are each lower by one',
      [-1, 0, -1],
      [0, 2],
    ],
    ['The No open changes count is higher by one', [0, 1, 0], [1]],
  ].map(([p, delta, indices]) =>
    entry(p, async (c) => {
      const now = await countValues(c);
      for (const i of indices)
        check(c, now[i] === c.baseline[i] + delta[i], 'Count change incorrect');
    }),
  ),
  entry('The subtitle includes the pending change in its approval count', async (c) => {
    const n = (await countValues(c))[0];
    await textHas(
      c,
      c.page.locator('.page-hd .subtitle'),
      new RegExp(`^${n} address changes? need`, 'i'),
      'Subtitle approval count incorrect',
    );
  }),
  entry('The subtitle no longer includes that change in its approval count', async (c) => {
    const n = c.baseline[0] - 1;
    const t = await c.page.locator('.page-hd .subtitle').innerText();
    check(
      c,
      n === 0
        ? !/\d+ address changes? need/i.test(t)
        : new RegExp(`^${n} address changes? need`, 'i').test(t),
      'Subtitle must remove change',
    );
  }),
  ...[
    [
      "The client's row is marked as pending and names the Supervising Principal as next",
      'Supervising Principal',
    ],
    [
      "The client's row is marked as pending and names Tax Operations as next, not the Supervising Principal",
      'Tax Operations',
    ],
    ["The client's row names the Supervising Principal as next", 'Supervising Principal'],
    [
      "The client's row names Tax Operations as next, not the Supervising Principal",
      'Tax Operations',
    ],
  ].map(([p, r]) =>
    entry(p, async (c) => {
      await textHas(
        c,
        row(c).locator('.badge'),
        new RegExp(`awaiting ${r} approval`, 'i'),
        'Row must identify next role',
      );
    }),
  ),
  entry(
    [
      "The client's row is no longer marked as pending",
      "The client's row is not marked as pending",
    ],
    async (c) => {
      await row(c).getByText('None open', { exact: true }).waitFor();
      check(c, (await row(c).locator('.badge').count()) === 0, 'Row must not be pending');
    },
  ),
  entry('The To approve filter includes the client', async (c) => {
    await filter(c).click();
    await row(c).waitFor();
    check(c, (await row(c).count()) === 1, 'Client must be included');
  }),
  entry(
    [
      'The To approve filter excludes the client',
      'The client is absent from the To approve filter',
    ],
    async (c) => {
      if (!(await c.page.locator('.table-card').count())) await list(c);
      await filter(c).click();
      await c.page.locator('.toolbar').waitFor();
      check(c, (await row(c).count()) === 0, 'Client must be excluded');
    },
  ),
  ...[
    [
      'The client list API response shows the client as waiting for the Supervising Principal',
      'PENDING_PRINCIPAL_APPROVAL',
    ],
    [
      'The client list API response shows the client as waiting for Tax Operations',
      'PENDING_TAX_APPROVAL',
    ],
    ['The client list API response shows no pending change for the client', undefined],
  ].map(([p, s]) =>
    entry(p, async (c) => {
      const r = await api(c, '/api/clients');
      const client = r.body.clients.find((x) => x.id === c.id);
      check(c, client?.pendingChangeStatus === s, 'List API pending status incorrect');
    }),
  ),
  entry('A Supervising Principal opens the Clients list', (c) =>
    open(c, 'SUPERVISING_PRINCIPAL', '/clients'),
  ),
  entry('A Tax Operations reviewer opens the Clients list', (c) =>
    open(c, 'TAX_OPERATIONS', '/clients'),
  ),
  entry(
    [
      'The list shows the waiting-for-you note for work awaiting the Supervising Principal',
      'The list shows the waiting-for-you note for work awaiting Tax Operations',
    ],
    (c) =>
      textHas(
        c,
        c.page
          .locator('.stat')
          .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) })
          .locator('.stat-note'),
        /waiting for you/i,
        'Waiting for you note required',
      ),
  ),
];
