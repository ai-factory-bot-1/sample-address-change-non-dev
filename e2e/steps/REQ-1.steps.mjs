/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Reed', role: 'TAX_OPERATIONS' };
const old = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const proposed = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '12 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const request = (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const view = async (c) =>
  (await c.page.request.get(c.baseUrl + '/api/clients/' + (c.id || 'C-1001'))).json();
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const row = (c, name = 'Jordan Lee') =>
  c.page.getByRole('row').filter({ has: c.page.getByRole('link', { name, exact: true }) });
const summary = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const checkText = async (c, loc, re, message) => c.assert(re.test(await loc.innerText()), message);
const open = async (c, role = 'ADVISOR', path = '/clients/C-1001') => {
  await c.page.goto(c.baseUrl + path);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
};
const setup = async (c, id = 'C-1001') => {
  c.id = id;
  const r = await request(c, `/api/clients/${id}/address-changes`, {
    actor: advisor,
    proposedAddress: proposed,
  });
  if (!r.ok()) throw new Error('Setup proposal failed: ' + (await r.text()));
  const v = await r.json();
  c.changeId = v.addressChanges[0].id;
};
const approveApi = async (c, actor) => {
  const r = await request(c, `/api/address-changes/${c.changeId}/approve`, { actor });
  return r;
};
const setupTax = async (c) => {
  await setup(c);
  const r = await approveApi(c, principal);
  if (!r.ok()) throw new Error('Principal setup failed: ' + (await r.text()));
};
const setupDone = async (c) => {
  await setupTax(c);
  const r = await approveApi(c, tax);
  if (!r.ok()) throw new Error('Tax setup failed: ' + (await r.text()));
};
const uiApprove = async (c, role) => {
  await open(c, role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page
    .getByRole('button', { name: 'Approve address change', exact: true })
    .waitFor({ state: 'hidden' });
};
const submit = async (c, a) => {
  await open(c);
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(a.line1);
  await f.getByLabel('City', { exact: true }).fill(a.city);
  await f.getByLabel('State', { exact: true }).selectOption(a.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.getByRole('article').first().waitFor();
  const v = await view(c);
  c.changeId = v.addressChanges[0].id;
};
const docs = async (c) => {
  const d = card(c).locator('.docs');
  await checkText(c, d, /State tax residency certification/i, 'Residency document missing');
  await checkText(c, d, /State withholding election form/i, 'Withholding document missing');
};
const status = async (c, s) => {
  const v = await view(c);
  c.assert(v.addressChanges[0].status === s, 'Unexpected change status');
};
const address = async (c, a) => {
  const v = await view(c);
  c.assert(
    JSON.stringify(v.client.effectiveAddress) === JSON.stringify(a),
    'Effective address differs',
  );
};
const audit = async (c, actor) => {
  const v = await view(c);
  const e = v.addressChanges[0].history.find(
    (x) => x.action === 'Approved' && x.role === actor.role,
  );
  c.assert(
    !!e && e.actor === actor.name && !!e.at && !isNaN(Date.parse(e.at)),
    'Approval audit missing name, role or time',
  );
};
const order = async (c) => {
  const h = (await view(c)).addressChanges[0].history;
  const p = h.findIndex((x) => x.action === 'Approved' && x.role === principal.role);
  const t = h.findIndex((x) => x.action === 'Approved' && x.role === tax.role);
  c.assert(p >= 0 && t > p, 'Approval order incorrect');
};
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('A synthetic client has a saved mailing address', async (c) => {
  c.id = 'C-1001';
  await open(c);
});
add('A synthetic client has a move waiting for Supervising Principal approval', setup);
add(
  'A synthetic client has a move waiting for Tax Operations approval after Supervising Principal approval',
  setupTax,
);
add("A synthetic client's move has become effective after both approvals", setupDone);
add('An Advisor submits a valid mailing address in another state', (c) => submit(c, proposed));
add('An Advisor submits a valid different mailing address in the same state', (c) =>
  submit(c, same),
);
add(["A Supervising Principal opens the client's pending change"], (c) => open(c, principal.role));
add(
  [
    "A Tax Operations reviewer opens the client's pending change",
    "A Tax Operations reviewer opens the client's pending change without approving it",
  ],
  (c) => open(c, tax.role),
);
add("An Advisor opens the client's address change card", (c) => open(c));
add('A Supervising Principal approves the move', (c) => uiApprove(c, principal.role));
add('A distinct Tax Operations reviewer approves the move', (c) => uiApprove(c, tax.role));
add(
  'The Supervising Principal approves the move and a Tax Operations reviewer opens the pending change',
  async (c) => {
    await uiApprove(c, principal.role);
    await open(c, tax.role);
  },
);
add(['The move waits for Supervising Principal approval'], (c) =>
  status(c, 'PENDING_PRINCIPAL_APPROVAL'),
);
add(
  [
    'The move waits for Tax Operations approval',
    'The move remains pending for Tax Operations approval',
  ],
  (c) => status(c, 'PENDING_TAX_APPROVAL'),
);
add(
  [
    "The client's current mailing address remains in effect",
    'The proposed address is not yet effective',
  ],
  (c) => address(c, old),
);
add(
  [
    'The proposed mailing address becomes effective',
    'The effective mailing address remains unchanged',
  ],
  (c) => address(c, proposed),
);
add('The new mailing address becomes effective immediately', (c) => address(c, same));
add(
  [
    'The change flags the State tax residency certification and State withholding election form for review',
    'The Supervising Principal sees the State tax residency certification and State withholding election form flagged for review',
    'The Tax Operations reviewer sees the same flagged documents',
  ],
  docs,
);
add("The change history records the Supervising Principal's name, role and approval time", (c) =>
  audit(c, principal),
);
add("The change history records the Tax Operations reviewer's name, role and approval time", (c) =>
  audit(c, tax),
);
add(
  [
    'The history shows the Supervising Principal approval before the Tax Operations approval',
    'The history lists the Supervising Principal approval before the Tax Operations approval',
  ],
  order,
);
add(
  'The history retains the old and new addresses, who made the change effective and when it took effect',
  async (c) => {
    const h = (await view(c)).addressChanges[0].history;
    const text = JSON.stringify(h);
    const e = h.find((x) => x.action === 'Address effective');
    c.assert(
      text.includes(fmt(old)) &&
        text.includes(fmt(proposed)) &&
        e?.actor === tax.name &&
        !!e.at &&
        !isNaN(Date.parse(e.at)),
      'Effective audit incomplete',
    );
  },
);
const apiTry = (actor) => async (c) => {
  c.before = (await view(c)).addressChanges[0].history;
  c.response = await approveApi(c, actor);
};
add('A Tax Operations reviewer requests approval through the API', apiTry(tax));
add(
  'An Operations user requests approval through the API',
  apiTry({ name: 'Sam Rivera', role: 'OPERATIONS' }),
);
add('An Advisor requests approval through the API', apiTry(advisor));
add(
  'An API caller requests Tax Operations approval using the same name as the Supervising Principal reviewer',
  apiTry({ ...tax, name: principal.name }),
);
add(
  'A Supervising Principal requests approval of the principal step again through the API',
  apiTry(principal),
);
add('A Tax Operations reviewer requests approval of the change again through the API', apiTry(tax));
add(
  'The distinct fictional Tax Operations reviewer requests approval through the API',
  apiTry(tax),
);
add('The approval is refused with an explanation', async (c) => {
  const body = await c.response.json();
  c.assert(!c.response.ok() && !!body.error?.message, 'Expected explained refusal');
});
add('The approval is accepted', async (c) => c.assert(c.response.ok(), 'Approval was refused'));
add(['No approval is recorded', 'No additional approval is recorded'], async (c) => {
  const after = (await view(c)).addressChanges[0].history;
  c.assert(
    JSON.stringify(after.filter((x) => x.action === 'Approved')) ===
      JSON.stringify(c.before.filter((x) => x.action === 'Approved')),
    'Approval recorded',
  );
});
add('An Advisor requests another address change through the API', async (c) => {
  c.response = await request(c, `/api/clients/${c.id}/address-changes`, {
    actor: advisor,
    proposedAddress: same,
  });
});
add('The new address change request is refused', async (c) =>
  c.assert(!c.response.ok(), 'Request was accepted'),
);
add('An Advisor selects a different state in the address change form', async (c) => {
  await c.page
    .getByRole('region', { name: 'Change mailing address', exact: true })
    .getByLabel('State', { exact: true })
    .selectOption('NY');
});
add(
  'The hint says the change needs Supervising Principal approval followed by Tax Operations approval',
  async (c) => {
    const text = await c.page
      .getByRole('region', { name: 'Change mailing address', exact: true })
      .locator('.route-hint')
      .innerText();
    c.assert(
      /Supervising Principal/i.test(text) &&
        /Tax Operations/i.test(text) &&
        text.indexOf('Supervising Principal') < text.indexOf('Tax Operations'),
      'Hint does not describe ordered approvals',
    );
  },
);
add('The change requires no approval and has no flagged documents', async (c) => {
  const x = (await view(c)).addressChanges[0];
  c.assert(
    x.status === 'EFFECTIVE' &&
      x.flaggedDocuments.length === 0 &&
      !x.history.some((e) => e.action === 'Approved'),
    'Same-state change requires review',
  );
});
add(
  'The card shows Supervising Principal approval followed by Tax Operations approval before the change takes effect',
  async (c) => {
    const t = await card(c).locator('.steps').innerText();
    const p = t.indexOf('Supervising Principal');
    const x = t.indexOf('Tax Operations');
    const e = t.indexOf('In effect');
    c.assert(p >= 0 && x > p && e > x, 'Steps not in order');
  },
);
add('The card says the move is waiting for the Supervising Principal', (c) =>
  checkText(
    c,
    card(c).locator('.approval'),
    /waiting for\s+Supervising Principal/i,
    'Wrong current reviewer',
  ),
);
add('The card says the move is waiting for Tax Operations', (c) =>
  checkText(
    c,
    card(c).locator('.approval'),
    /waiting for\s+Tax Operations/i,
    'Wrong current reviewer',
  ),
);
add(
  [
    'The Supervising Principal sees the approve action',
    'The Tax Operations reviewer sees the approve action',
  ],
  async (c) =>
    c.assert(
      await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .isVisible(),
      'Approve action missing',
    ),
);
add(
  [
    'The Tax Operations reviewer does not see an approve action',
    'The Supervising Principal does not see an approve action',
  ],
  async (c) =>
    c.assert(
      !(await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .isVisible()),
      'Approve action visible',
    ),
);
const stepAudit = async (c, name, actor) => {
  const step = card(c).locator('.steps li').filter({ hasText: name });
  const text = await step.innerText();
  c.assert(text.includes(actor.name) && /\d/.test(text), 'Step lacks reviewer or time');
};
add('The principal approval step shows who approved it and when', (c) =>
  stepAudit(c, 'Supervising Principal approval', principal),
);
add('The principal and tax approval steps each show who approved and when', async (c) => {
  await stepAudit(c, 'Supervising Principal approval', principal);
  await stepAudit(c, 'Tax Operations approval', tax);
});
add('The application is open without signing in', (c) => open(c));
add('A user opens the acting role picker and chooses Tax Operations', async (c) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption(tax.role),
);
add('Tax Operations is offered separately from Operations', async (c) => {
  const p = c.page.getByLabel('Acting as', { exact: true });
  c.assert(
    (await p.getByRole('option', { name: 'Tax Operations', exact: true }).count()) === 1 &&
      (await p.getByRole('option', { name: 'Operations', exact: true }).count()) === 1,
    'Separate roles missing',
  );
});
add("The top bar shows the fictional Tax Operations reviewer's name and initials", async (c) => {
  const chip = c.page.locator('header.topbar .user-chip');
  const text = await chip.innerText();
  c.assert(/Taylor Reed/i.test(text) && /\bTR\b/.test(text), 'Reviewer name or initials missing');
});
add('The reviewer is distinct from the fictional Supervising Principal reviewer', async (c) => {
  const t = await c.page.locator('header.topbar .user-chip').innerText();
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(principal.role);
  const p = await c.page.locator('header.topbar .user-chip').innerText();
  c.assert(t !== p && t.includes(tax.name) && p.includes(principal.name), 'Reviewers not distinct');
});
add('No identity verification is required', async (c) =>
  c.assert(
    (await c.page.getByLabel('Acting as', { exact: true }).isVisible()) &&
      !(await c.page.getByRole('button', { name: /sign in|verify identity/i }).count()),
    'Identity verification required',
  ),
);
add('The demo is using its supplied data', async (c) => {
  c.id = 'C-1001';
  await setup(c);
});
add("An Advisor opens the client list and a client's address change", async (c) => {
  await open(c, 'ADVISOR', '/clients');
  await c.page.getByRole('link', { name: 'Jordan Lee', exact: true }).click();
});
add('The displayed client and document data are synthetic', async (c) => {
  await checkText(
    c,
    c.page.locator('header.profile'),
    /Jordan Lee[\s\S]*example\.com/i,
    'Synthetic client missing',
  );
  await docs(c);
});
add('The displayed reviewers are fictional', async (c) => {
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(principal.role);
  await checkText(c, c.page.locator('.user-chip'), /Priya Shah/i, 'Principal missing');
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(tax.role);
  await checkText(c, c.page.locator('.user-chip'), /Taylor Reed/i, 'Tax reviewer missing');
});
add(['An Advisor opens the client list', 'An Advisor opens the client list again'], (c) =>
  open(c, 'ADVISOR', '/clients'),
);
add(
  'A Supervising Principal approves the move and an Advisor opens the client list again',
  async (c) => {
    await uiApprove(c, principal.role);
    await open(c, 'ADVISOR', '/clients');
  },
);
add(
  'A distinct Tax Operations reviewer approves the move and an Advisor opens the client list again',
  async (c) => {
    await uiApprove(c, tax.role);
    await open(c, 'ADVISOR', '/clients');
  },
);
add('The client is marked pending for Supervising Principal approval', (c) =>
  checkText(c, row(c), /principal/i, 'Principal pending not shown'),
);
add('The client is marked pending for Tax Operations approval', (c) =>
  checkText(c, row(c), /tax operations/i, 'Tax pending not shown'),
);
add('The client is no longer marked pending', (c) =>
  checkText(c, row(c), /none open/i, 'Client remains pending'),
);
add(
  "One synthetic client's move waits for Supervising Principal approval and another's waits for Tax Operations approval",
  async (c) => {
    await setup(c, 'C-1002');
    let r = await approveApi(c, principal);
    if (!r.ok()) throw new Error('Tax-stage setup failed');
    await setup(c, 'C-1001');
  },
);
add('Another synthetic client has no pending change', async (c) => {
  const v = await (await c.page.request.get(c.baseUrl + '/api/clients/C-1003')).json();
  c.assert(!v.addressChanges.some((x) => x.status !== 'EFFECTIVE'), 'Client has pending change');
});
add('An Advisor opens the client list and selects the To approve filter', async (c) => {
  await open(c, 'ADVISOR', '/clients');
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /To approve/ })
    .click();
});
add(
  'Both pending clients are shown once and the client with no pending change is excluded',
  async (c) => {
    c.assert(
      (await row(c).count()) === 1 &&
        (await row(c, 'Maria Gonzalez').count()) === 1 &&
        (await row(c, 'Daniel Kim').count()) === 0,
      'Filtered rows incorrect',
    );
  },
);
add('Each pending row shows the role whose approval it awaits', async (c) => {
  await checkText(c, row(c), /principal/i, 'Principal row missing role');
  await checkText(c, row(c, 'Maria Gonzalez'), /tax operations/i, 'Tax row missing role');
});
add('The filter count includes each pending move once', (c) =>
  checkText(
    c,
    c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: /To approve/ }),
    /2/,
    'Filter count incorrect',
  ),
);
add('A Supervising Principal opens the client list', (c) => open(c, principal.role, '/clients'));
add('A Tax Operations reviewer opens the client list', (c) => open(c, tax.role, '/clients'));
add('The summary counts each pending move once', (c) =>
  checkText(c, summary(c).locator('.figure'), /^2$/, 'Summary count incorrect'),
);
add(
  [
    'The summary identifies the principal-stage move as waiting for the Supervising Principal and the tax-stage move as waiting for someone else',
    'The summary identifies the tax-stage move as waiting for Tax Operations and the principal-stage move as waiting for someone else',
  ],
  (c) =>
    checkText(
      c,
      summary(c),
      /1\s+waiting for you[\s\S]*1\s+waiting for someone else/i,
      'Summary split incorrect',
    ),
);
add('No moves are waiting for Supervising Principal approval', async (c) => {
  const r = await c.page.request.get(c.baseUrl + '/api/clients');
  const data = await r.json();
  c.assert(
    !data.clients.some((x) => x.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL'),
    'Principal move exists',
  );
});
add(
  'The summary shows that no moves are waiting for the Supervising Principal and the pending move is waiting for someone else',
  (c) =>
    checkText(
      c,
      summary(c),
      /0\s+waiting for you[\s\S]*1\s+waiting for someone else/i,
      'Summary split incorrect',
    ),
);
add(
  'The summary counts each pending move once and shows that the moves are waiting for someone else',
  async (c) => {
    await checkText(c, summary(c).locator('.figure'), /^2$/, 'Count incorrect');
    await checkText(
      c,
      summary(c),
      /0\s+waiting for you[\s\S]*2\s+waiting for someone else/i,
      'Summary split incorrect',
    );
  },
);
add('The address changes to approve note and subtitle follow the same distinction', async (c) => {
  const note = await summary(c).locator('.stat-note').innerText();
  const sub = await c.page.locator('.page-hd .subtitle').innerText();
  const expected =
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'ADVISOR'
      ? [0, 2]
      : (await summary(c).locator('.figure').innerText()).trim() === '1'
        ? [0, 1]
        : [1, 1];
  for (const text of [note, sub])
    c.assert(
      new RegExp(
        `${expected[0]}\\s+waiting for you[\\s\\S]*${expected[1]}\\s+waiting for someone else`,
        'i',
      ).test(text),
      'Note or subtitle split incorrect',
    );
});
add(
  [
    'An Advisor opens the client from the client list',
    'An Advisor opens the client from the client list again',
  ],
  async (c) => {
    await open(c, 'ADVISOR', '/clients');
    await c.page.getByRole('link', { name: 'Jordan Lee', exact: true }).click();
  },
);
add(
  'A Supervising Principal approves the move and an Advisor opens the client from the client list again',
  async (c) => {
    await uiApprove(c, principal.role);
    await open(c, 'ADVISOR', '/clients');
    await c.page.getByRole('link', { name: 'Jordan Lee', exact: true }).click();
  },
);
add(
  [
    'The client page shows the current mailing address and the pending change',
    'The client page still shows the current mailing address and the pending change',
  ],
  async (c) => {
    await checkText(
      c,
      c.page.getByRole('region', { name: 'Mailing address', exact: true }),
      /41 Nassau Street/i,
      'Old address missing',
    );
    await checkText(c, card(c), /waiting for/i, 'Pending change missing');
  },
);
add('The client page shows the proposed address as the current mailing address', (c) =>
  checkText(
    c,
    c.page.getByRole('region', { name: 'Mailing address', exact: true }),
    /10 Broadway/i,
    'New address missing',
  ),
);
export default entries;
