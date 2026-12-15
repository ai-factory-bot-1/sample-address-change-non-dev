/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Demo', role: 'TAX_OPERATIONS' };
const operations = { name: 'Sam Rivera', role: 'OPERATIONS' };
const old = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const proposed = { line1: '100 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '10 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
const page = async (c) => {
  await c.page.goto(c.baseUrl + '/clients/C-1001');
  await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
};
const role = async (c, value) =>
  c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption(value);
const form = (c) => c.page.getByRole('region', { name: 'Change mailing address', exact: true });
const card = (c) => c.page.getByRole('article', { name: `Address change ${c.id}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const fill = async (c, a) => {
  c.entered = a;
  const f = form(c);
  await f.getByLabel('Street address', { exact: true }).fill(a.line1);
  await f.getByLabel('City', { exact: true }).fill(a.city);
  await f.getByLabel('State', { exact: true }).selectOption(a.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
};
const submit = async (c, requester = 'Client', channel = 'Phone') => {
  if (requester)
    await form(c).getByLabel('Requester', { exact: true }).selectOption({ label: requester });
  if (channel)
    await form(c).getByLabel('Request channel', { exact: true }).selectOption({ label: channel });
  const response = c.page.waitForResponse(
    (r) =>
      r.url().includes('/api/clients/C-1001/address-changes') && r.request().method() === 'POST',
  );
  await form(c).getByRole('button', { name: 'Submit address change', exact: true }).click();
  await response;
};
const post = async (c, path, data) => {
  const r = await c.page.request.post(c.baseUrl + path, { data });
  c.response = { status: r.status(), body: await r.json() };
  return c.response;
};
const propose = async (c, channel = 'Phone', client = 'C-1001') => {
  const r = await post(c, `/api/clients/${client}/address-changes`, {
    actor: advisor,
    proposedAddress: proposed,
    requester: 'Client',
    requestChannel: channel,
  });
  if (r.status !== 201) throw Error('Setup request failed: ' + JSON.stringify(r));
  c.id = r.body.addressChanges[0].id;
};
const approve = async (c, actor, extra = {}) =>
  post(c, `/api/address-changes/${c.id}/approve`, { actor, ...extra });
const setup = async (c, stage = 'principal', channel = 'Phone') => {
  await propose(c, channel);
  if (stage !== 'principal') {
    const r = await approve(c, principal);
    if (r.status !== 200) throw Error('Principal setup failed ' + JSON.stringify(r));
  }
  if (stage === 'effective') {
    const r = await approve(c, tax, { taxDocumentsReviewed: true, phoneConfirmed: true });
    if (r.status !== 200) throw Error('Tax setup failed ' + JSON.stringify(r));
  }
  await page(c);
};
const getId = async (c) => {
  const r = await c.page.request.get(c.baseUrl + '/api/clients/C-1001');
  c.id = (await r.json()).addressChanges[0].id;
};
const text = async (loc) => (await loc.innerText()).toLowerCase();
const has = async (c, loc, ...words) => {
  const t = await text(loc);
  c.assert(
    words.every((w) => t.includes(w.toLowerCase())),
    `Expected ${words.join(', ')} in ${t}`,
  );
};
const status = async (c, value) => has(c, card(c).locator('.status-badge'), value);
const docs = async (c) => {
  await has(
    c,
    card(c).locator('.doc-list'),
    'State tax residency certification',
    'State withholding election form',
  );
};
const address = async (c, a) =>
  has(c, c.page.getByTestId('effective-address'), a.line1, a.city, a.state, a.postalCode);
const snapshot = async (c) => {
  c.beforeHistory = await history(c).locator('li').allTextContents();
  c.beforeAddress = await c.page.getByTestId('effective-address').innerText();
};
const uiApprove = async (c, who, review = false, phone = false) => {
  await role(c, who);
  if (review)
    await card(c)
      .getByRole('checkbox', {
        name: 'I confirm the flagged tax documents were reviewed',
        exact: true,
      })
      .check();
  if (phone)
    await card(c)
      .getByRole('checkbox', {
        name: 'I confirm the client was reached by phone to verify the request',
        exact: true,
      })
      .check();
  const response = c.page.waitForResponse(
    (r) =>
      r.url().includes(`/api/address-changes/${c.id}/approve`) && r.request().method() === 'POST',
  );
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await response;
};
const responseError = (c, ...words) => {
  c.assert(
    c.response.status >= 400 &&
      words.every((w) =>
        JSON.stringify(c.response.body.error).toLowerCase().includes(w.toLowerCase()),
      ),
    'Expected refusal: ' + words.join(', '),
  );
};
add('A client has a current mailing address and no pending address change', page);
add(
  [
    'An Advisor is completing the address change form for a client',
    'An Advisor is completing an address change for a client with no pending address change',
  ],
  page,
);
add(
  [
    'An Advisor has entered a valid address in another state for a client with no pending address change',
    'An Advisor is completing an interstate address change for a client with no pending address change',
  ],
  async (c) => {
    await page(c);
    await fill(c, proposed);
  },
);
add(
  'An Advisor submits a valid address in another state with the requester and request channel',
  async (c) => {
    await fill(c, proposed);
    await submit(c);
    await getId(c);
  },
);
add('An Advisor submits a different valid address in the same state', async (c) => {
  await fill(c, same);
  await submit(c, null, null);
  await getId(c);
});
add("The Advisor selects the client's current state", async (c) =>
  form(c).getByLabel('State', { exact: true }).selectOption('NJ'),
);
add("The Advisor selects a state different from the client's current state", async (c) =>
  form(c).getByLabel('State', { exact: true }).selectOption('NY'),
);
add('The form explains that the change takes effect immediately and needs no approval', async (c) =>
  has(c, form(c).locator('.route-hint'), 'takes effect', 'no approval'),
);
add(
  'The form explains that the change waits for Supervising Principal approval and then Tax Operations approval',
  async (c) => has(c, form(c).locator('.route-hint'), 'Supervising Principal', 'Tax Operations'),
);
add('The Advisor submits the change without a requester and request channel', async (c) =>
  submit(c, null, null),
);
add('The form indicates that the requester and request channel are required', async (c) => {
  await has(c, form(c).locator('#requester-error'), 'requester');
  await has(c, form(c).locator('#request-channel-error'), 'request channel');
});
add(
  ['The entered address remains visible', 'The entered address remains visible for correction'],
  async (c) => {
    for (const [label, key] of [
      ['Street address', 'line1'],
      ['City', 'city'],
      ['State', 'state'],
      ['ZIP code', 'postalCode'],
    ])
      c.assert(
        (await form(c).getByLabel(label, { exact: true }).inputValue()) === c.entered[key],
        `${label} retained`,
      );
  },
);
add(
  'The Advisor selects the client as requester and phone as the request channel and submits the valid change',
  async (c) => {
    await submit(c);
    await getId(c);
  },
);
add(
  "The Advisor selects the advisor on the client's behalf as requester and signed form as the request channel and submits the valid change",
  async (c) => {
    await submit(c, "Advisor on the client's behalf", 'Signed form');
    await getId(c);
  },
);
add(
  'The Advisor submits the valid change with client portal as the request channel and a requester',
  async (c) => {
    await submit(c, 'Client', 'Client portal');
    await getId(c);
  },
);
add(
  'The Advisor submits the valid change with email as the only request channel and a requester',
  async (c) => {
    await submit(c, 'Client', 'Email');
    await getId(c);
  },
);
add(
  'The change history shows the client as requester, phone as the channel, and the Advisor as the person who entered it',
  async (c) => has(c, history(c), 'requester: client', 'phone', 'Alex Morgan'),
);
add(
  "The change history shows the advisor on the client's behalf as requester, signed form as the channel, and the Advisor as the person who entered it",
  async (c) => has(c, history(c), "advisor on the client's behalf", 'signed form', 'Alex Morgan'),
);
add('The change history shows client portal as the request channel', async (c) =>
  has(c, history(c), 'client portal'),
);
add('The change history shows email as the request channel', async (c) =>
  has(c, history(c), 'email'),
);
add(
  'The change shows that the client must be reached by phone to confirm the request before it takes effect',
  async (c) =>
    has(
      c,
      card(c).locator('.card-section').first(),
      'phone confirmation',
      'required',
      'takes effect',
    ),
);
add('The Advisor submits an address with an invalid state and an invalid ZIP code', async (c) => {
  await fill(c, { ...proposed, state: '', postalCode: 'xyz' });
  await submit(c, null, null);
});
add('The form explains the errors for the state and ZIP code', async (c) => {
  await has(c, form(c).locator('#new-address-state-error'), 'state');
  await has(c, form(c).locator('#new-address-postalCode-error'), 'ZIP');
});
add(
  'The Advisor submits the current mailing address with differences in case and extra spaces',
  async (c) => {
    await fill(c, {
      line1: '  41 nassau street  ',
      city: ' princeton ',
      state: 'NJ',
      postalCode: '08542',
    });
    await submit(c, null, null);
  },
);
add("The form explains that the address is already the client's mailing address", async (c) =>
  has(c, form(c), 'already', 'mailing address'),
);
add(
  'The change shows as waiting for Supervising Principal approval followed by Tax Operations approval',
  async (c) => {
    const p = card(c).getByRole('list', { name: 'Progress', exact: true });
    await has(c, p.locator('.is-current'), 'Principal approval');
    await has(c, p.locator('.is-upcoming').first(), 'Tax Operations approval');
  },
);
add(["The client's current mailing address remains in effect"], async (c) => address(c, old));
add('The new mailing address is effective immediately', async (c) => address(c, same));
add('The new mailing address is effective', async (c) => address(c, proposed));
add(
  'The change shows the state tax residency certification and state withholding election form as flagged for review',
  docs,
);
add('The change has no approval step and no flagged documents', async (c) => {
  const p = card(c).getByRole('list', { name: 'Progress', exact: true });
  await p.waitFor();
  c.assert(
    (await p.locator('li').count()) === 2 && (await card(c).locator('.doc-list li').count()) === 0,
    'No approval steps or flagged documents',
  );
});
add('A client has a move waiting for Supervising Principal approval', async (c) => setup(c));
add(
  [
    'A client has a move waiting for Tax Operations approval',
    'A client has a phone-requested move waiting for Tax Operations approval',
    'A client has a move waiting for Tax Operations approval after a named Supervising Principal approved it',
  ],
  async (c) => setup(c, 'tax'),
);
add('A client has an email-only move waiting for Tax Operations approval', async (c) =>
  setup(c, 'tax', 'Email'),
);
add("A client's interstate move is effective after both approvals", async (c) =>
  setup(c, 'effective'),
);
add(
  'A Supervising Principal submits an invalid address change request through the API',
  async (c) =>
    post(c, '/api/clients/C-1001/address-changes', {
      actor: principal,
      proposedAddress: { ...proposed, state: 'XX', postalCode: 'bad' },
    }),
);
add(
  'The response refuses the request because the Advisor role is required rather than reporting address validation errors',
  (c) => {
    responseError(c, 'Advisor');
    c.assert(!c.response.body.error.fields, 'No address validation errors');
  },
);
add('An Advisor submits another valid address change request through the API', async (c) =>
  post(c, '/api/clients/C-1001/address-changes', {
    actor: advisor,
    proposedAddress: proposed,
    requester: 'Client',
    requestChannel: 'Phone',
  }),
);
add('The response explains that an address change is already waiting for approval', (c) =>
  responseError(c, 'already', 'waiting', 'approval'),
);
add('The change history shows the request, previous address and proposed address', async (c) => {
  await has(c, history(c), 'requested', old.line1, proposed.line1);
  await snapshot(c);
});
add("The change history shows the Supervising Principal's approval", async (c) => {
  await has(c, history(c), 'Approved', 'Priya Shah', 'Supervising Principal');
  await snapshot(c);
});
add('The Supervising Principal opens the change and approves it', async (c) =>
  uiApprove(c, 'SUPERVISING_PRINCIPAL'),
);
add(
  'The change shows the current and proposed addresses and both flagged tax documents',
  async (c) => {
    await has(c, card(c).locator('.diff'), old.line1, proposed.line1);
    await docs(c);
  },
);
const approvalHistory = async (c, name, label) => {
  const item = history(c).locator('li').filter({ hasText: name });
  await has(c, item, 'Approved', label);
  c.assert(!!(await item.locator('time').getAttribute('datetime')), 'Approval time recorded');
};
add(
  "The history shows the Supervising Principal's approval with the reviewer's name, role and time",
  async (c) => approvalHistory(c, 'Priya Shah', 'Supervising Principal'),
);
add(
  "The history shows the Tax Operations approval with the reviewer's name, role and time",
  async (c) => approvalHistory(c, 'Taylor Demo', 'Tax Operations'),
);
add("The history shows both approvals with each reviewer's name, role and time", async (c) => {
  await approvalHistory(c, 'Priya Shah', 'Supervising Principal');
  await approvalHistory(c, 'Taylor Demo', 'Tax Operations');
});
add('The earlier history entries remain unchanged', async (c) => {
  const now = await history(c).locator('li').allTextContents();
  c.assert(
    JSON.stringify(now.slice(0, c.beforeHistory.length)) === JSON.stringify(c.beforeHistory),
    'Earlier history unchanged',
  );
});
add(
  [
    'The change shows as waiting for Tax Operations approval',
    'The change remains waiting for Tax Operations approval',
  ],
  async (c) => {
    await has(
      c,
      card(c).getByRole('list', { name: 'Progress', exact: true }).locator('.is-current'),
      'Tax Operations',
    );
  },
);
add('The change remains waiting for Supervising Principal approval', async (c) =>
  has(
    c,
    card(c).getByRole('list', { name: 'Progress', exact: true }).locator('.is-current'),
    'Principal',
  ),
);
add('The flagged tax document review is not shown as confirmed', async (c) => {
  await history(c).waitFor();
  c.assert(
    (await history(c).locator('li').filter({ hasText: 'tax documents reviewed' }).count()) === 0,
    'Review not confirmed',
  );
});
add('An Advisor opens the client page', async (c) => {
  await page(c);
  await role(c, 'ADVISOR');
});
add('A Tax Operations reviewer opens the client page', async (c) => {
  await page(c);
  await role(c, 'TAX_OPERATIONS');
});
add(
  'The change card shows Supervising Principal approval as the current step and Tax Operations approval as the following step',
  async (c) => {
    const p = card(c).getByRole('list', { name: 'Progress', exact: true });
    await has(c, p.locator('.is-current'), 'Principal');
    await has(c, p.locator('.is-upcoming').first(), 'Tax Operations');
  },
);
add(
  'The change card shows the Supervising Principal approval as completed and Tax Operations approval as the current step',
  async (c) => {
    const p = card(c).getByRole('list', { name: 'Progress', exact: true });
    await has(c, p.locator('.is-done').nth(1), 'Principal');
    await has(c, p.locator('.is-current'), 'Tax Operations');
  },
);
add('The card shows the request channel and who entered the request', async (c) =>
  has(c, card(c).locator('.card-section').first(), 'Phone', 'Alex Morgan'),
);
add('The change history and current mailing address are shown', snapshot);
add('An Advisor requests Supervising Principal approval through the API', async (c) =>
  approve(c, advisor),
);
add('The Supervising Principal requests approval again through the API', async (c) =>
  approve(c, principal),
);
add('The response explains that the Supervising Principal role is required', (c) =>
  responseError(c, 'Supervising Principal', 'role'),
);
add(
  'The response explains that the change is not waiting for Supervising Principal approval',
  (c) => responseError(c, 'not waiting', 'Supervising Principal'),
);
add(
  'The client page shows the same current mailing address and unchanged change history',
  async (c) => {
    await page(c);
    c.assert(
      (await c.page.getByTestId('effective-address').innerText()) === c.beforeAddress &&
        JSON.stringify(await history(c).locator('li').allTextContents()) ===
          JSON.stringify(c.beforeHistory),
      'Address and history unchanged',
    );
  },
);
add(
  'A different named Tax Operations reviewer opens the change, confirms that the flagged tax documents were reviewed, and approves it',
  async (c) => uiApprove(c, 'TAX_OPERATIONS', true),
);
add(
  'A different named Tax Operations reviewer confirms the flagged tax documents were reviewed, confirms the client was reached by phone to verify the request, and approves it',
  async (c) => uiApprove(c, 'TAX_OPERATIONS', true, true),
);
add(
  'A different named Tax Operations reviewer attempts to approve without confirming the flagged tax document review',
  async (c) => uiApprove(c, 'TAX_OPERATIONS'),
);
add(
  'A different named Tax Operations reviewer confirms the flagged tax document review but attempts to approve without confirming phone contact with the client',
  async (c) => uiApprove(c, 'TAX_OPERATIONS', true),
);
add('The application explains that the tax document review confirmation is missing', async (c) =>
  has(c, card(c).locator('.approval'), 'confirm', 'tax documents', 'reviewed'),
);
add('The application explains that phone confirmation is missing', async (c) =>
  has(c, card(c).locator('.approval'), 'phone confirmation', 'required'),
);
add(
  "The change shows the request, the Supervising Principal's approval, and both flagged tax documents",
  async (c) => {
    await has(c, history(c), 'requested', 'Priya Shah', 'Supervising Principal');
    await docs(c);
  },
);
add(
  'The history shows the previous and new addresses, who made the change, and when it took effect',
  async (c) => {
    await has(c, history(c), old.line1, proposed.line1, 'Alex Morgan', 'Address effective');
    c.assert(
      !!(await history(c)
        .locator('li')
        .filter({ hasText: 'Address effective' })
        .locator('time')
        .getAttribute('datetime')),
      'Effective time recorded',
    );
  },
);
add(
  'An API caller using the same reviewer name with the Tax Operations role attempts to approve the change with the required confirmations',
  async (c) =>
    approve(
      c,
      { name: principal.name, role: tax.role },
      { taxDocumentsReviewed: true, phoneConfirmed: true },
    ),
);
add('An Operations user attempts to approve the change through the API', async (c) =>
  approve(c, operations),
);
add(
  [
    'A Tax Operations reviewer attempts to approve the change through the API',
    'A Tax Operations reviewer attempts to approve the change again through the API',
  ],
  async (c) => approve(c, tax, { taxDocumentsReviewed: true, phoneConfirmed: true }),
);
add('The response explains that the Tax Operations reviewer must be a different person', (c) =>
  responseError(c, 'different person'),
);
add('The response explains that the Tax Operations role is required', (c) =>
  responseError(c, 'Tax Operations', 'role'),
);
add(
  'The response explains that Supervising Principal approval is required before Tax Operations approval',
  (c) => responseError(c, 'Supervising Principal', 'before', 'Tax Operations'),
);
add('The response explains that the change is not waiting for Tax Operations approval', (c) =>
  responseError(c, 'not waiting', 'Tax Operations'),
);
add('The client page continues to show the effective mailing address', async (c) =>
  address(c, proposed),
);
const list = async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
};
const row = (c, name = 'Jordan Lee') =>
  c.page.getByRole('row').filter({ has: c.page.getByRole('link', { name, exact: true }) });
add(
  'A Supervising Principal opens the client list and selects the To approve filter',
  async (c) => {
    await list(c);
    await role(c, 'SUPERVISING_PRINCIPAL');
    await c.page.getByRole('button', { name: 'To approve 1', exact: true }).click();
  },
);
add(
  'A Tax Operations reviewer opens the client list and selects the To approve filter',
  async (c) => {
    await list(c);
    await role(c, 'TAX_OPERATIONS');
    await c.page.getByRole('button', { name: 'To approve 1', exact: true }).click();
  },
);
add('The list includes the client with a pending approval badge', async (c) =>
  has(c, row(c).locator('.badge'), 'approval'),
);
add('The list indicates that the change is waiting for the Supervising Principal', async (c) =>
  has(c, row(c).locator('td').nth(4).locator('.cell-sub'), 'Supervising Principal'),
);
add('The list indicates that the change is waiting for Tax Operations', async (c) =>
  has(c, row(c).locator('td').nth(4).locator('.cell-sub'), 'Tax Operations'),
);
add(
  "The client's mailing address card says the current address remains in effect while the change is pending",
  async (c) => {
    await row(c).getByRole('link', { name: 'Jordan Lee', exact: true }).click();
    await has(
      c,
      c.page.getByRole('region', { name: 'Mailing address', exact: true }).locator('.pending-note'),
      'stays in effect',
      'approval',
    );
  },
);
add(
  'One client has a move waiting for Supervising Principal approval and another has a move waiting for Tax Operations approval',
  async (c) => {
    await propose(c);
    c.firstId = c.id;
    await propose(c, 'Phone', 'C-1002');
    await approve(c, principal);
  },
);
add('A Supervising Principal opens the client list', async (c) => {
  await list(c);
  await role(c, 'SUPERVISING_PRINCIPAL');
});
add('A Tax Operations reviewer opens the client list', async (c) => {
  await list(c);
  await role(c, 'TAX_OPERATIONS');
});
add(
  'The list identifies the first move as waiting for the Supervising Principal and does not identify the second move as waiting for that role',
  async (c) => {
    await has(c, row(c).locator('td').nth(4).locator('.cell-sub'), 'Supervising Principal');
    c.assert(
      (await row(c, 'Maria Gonzalez').locator('td').nth(4).locator('.cell-sub').count()) === 0,
      'No waiting note for second',
    );
  },
);
add(
  'The list identifies the second move as waiting for Tax Operations and does not identify the first move as waiting for that role',
  async (c) => {
    await has(
      c,
      row(c, 'Maria Gonzalez').locator('td').nth(4).locator('.cell-sub'),
      'Tax Operations',
    );
    c.assert(
      (await row(c).locator('td').nth(4).locator('.cell-sub').count()) === 0,
      'No waiting note for first',
    );
  },
);
add('The application is open', list);
add('The user selects Tax Operations in the Acting as picker', async (c) =>
  role(c, 'TAX_OPERATIONS'),
);
add('The picker shows Tax Operations as selected', async (c) =>
  c.assert(
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
    'Tax Operations selected',
  ),
);
add(
  'The top bar shows a named demo user different from the Supervising Principal and Operations demo users',
  async (c) => {
    c.taxName = await c.page.locator('.topbar .user-name').innerText();
    await role(c, 'SUPERVISING_PRINCIPAL');
    const p = await c.page.locator('.topbar .user-name').innerText();
    await role(c, 'OPERATIONS');
    const o = await c.page.locator('.topbar .user-name').innerText();
    c.assert(!!c.taxName && c.taxName !== p && c.taxName !== o, 'Distinct named user');
    await role(c, 'TAX_OPERATIONS');
  },
);
add('The user reloads the application', async (c) => c.page.reload());
add('Tax Operations remains selected and the same demo user is shown', async (c) =>
  c.assert(
    (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS' &&
      (await c.page.locator('.topbar .user-name').innerText()) === c.taxName,
    'Role and identity persisted',
  ),
);
add(
  'An API caller with a valid Tax Operations actor distinct from the Principal reviewer confirms the tax document review and approves the change',
  async (c) => approve(c, tax, { taxDocumentsReviewed: true }),
);
add('The response shows the change as effective and includes the Tax Operations approval', (c) => {
  const ch = c.response.body.addressChanges?.[0];
  c.assert(
    c.response.status === 200 &&
      ch?.status === 'EFFECTIVE' &&
      ch.history.some(
        (e) => e.action === 'Approved' && e.role === 'TAX_OPERATIONS' && e.actor === tax.name,
      ),
    'Effective with tax approval',
  );
});
add('An account application is waiting for Operations approval', async (c) => {
  await list(c);
});
add('A Tax Operations reviewer requests approval through the API', async (c) =>
  post(c, '/api/applications/APP-1/approve', { actor: tax }),
);
add('The response refuses the request and names Operations as the required role', (c) =>
  responseError(c, 'Operations', 'role'),
);
add('The application remains waiting for Operations approval', async (c) => {
  const r = await c.page.request.get(c.baseUrl + '/api/applications/APP-1');
  const b = await r.json();
  c.assert(b.application.status === 'SUBMITTED', 'Application remains submitted');
});
add('A valid account application is ready to submit', async (c) => {
  await list(c);
});
add('A Tax Operations reviewer submits the application through the API', async (c) => {
  const r = await c.page.request.get(c.baseUrl + '/api/applications/APP-1');
  const b = await r.json();
  await post(c, '/api/applications', {
    actor: tax,
    applicant: b.application.applicant,
    accountType: b.application.accountType,
    investmentObjective: b.application.investmentObjective,
    riskTolerance: b.application.riskTolerance,
  });
});
add('The response refuses the request and names Advisor as the required role', (c) =>
  responseError(c, 'Advisor', 'role'),
);
const count = async (c) =>
  Number(
    await c.page
      .locator('.summary .stat')
      .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) })
      .locator('.figure')
      .innerText(),
  );
add(
  'A client has no pending address change and the Address changes to approve count is shown',
  async (c) => {
    await list(c);
    c.baseline = await count(c);
  },
);
add(
  'An Advisor submits a valid interstate move for that client and the client list is reopened',
  async (c) => {
    await page(c);
    await role(c, 'ADVISOR');
    await fill(c, proposed);
    await submit(c);
    await getId(c);
    await list(c);
  },
);
add('The Address changes to approve count is higher by one', async (c) =>
  c.assert((await count(c)) === c.baseline + 1, 'Count increased by one'),
);
add('The Supervising Principal approves that move and the client list is reopened', async (c) => {
  await page(c);
  await uiApprove(c, 'SUPERVISING_PRINCIPAL');
  await list(c);
});
add('The Address changes to approve count stays the same', async (c) =>
  c.assert((await count(c)) === c.baseline + 1, 'Count unchanged'),
);
add(
  'A different named Tax Operations reviewer confirms the required reviews and approves that move and the client list is reopened',
  async (c) => {
    await page(c);
    await uiApprove(c, 'TAX_OPERATIONS', true);
    await list(c);
  },
);
add('The Address changes to approve count is lower by one', async (c) =>
  c.assert((await count(c)) === c.baseline, 'Count decreased by one'),
);
export default entries;
