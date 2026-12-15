/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Jordan Lee', role: 'TAX_OPERATIONS' };
const operations = { name: 'Sam Rivera', role: 'OPERATIONS' };
const proposed = { line1: '99 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const profile = async (c) => {
  await c.page.goto(c.baseUrl + '/clients/' + c.client.id);
  await c.page.getByRole('heading', { name: c.client.name, exact: true }).waitFor();
};
const list = async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  await c.page.getByRole('link', { name: c.client.name, exact: true }).waitFor();
};
const role = async (c, r) => {
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(r);
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const address = (c) => c.page.getByTestId('effective-address');
const checkText = async (c, loc, regex, message) => {
  const text = await loc.innerText();
  c.assert(regex.test(text), message);
};
const includes = async (c, loc, value, message) => {
  const text = await loc.innerText();
  c.assert(text.includes(value), message || `Expected ${value}`);
};
const setup = async (c, id = 'C-1001') => {
  const v = await get(c, '/api/clients/' + id);
  c.client = v.client;
  c.old = structuredClone(v.client.effectiveAddress);
  c.next = { ...proposed };
};
const create = async (c, channel = 'phone', verified = false) => {
  const r = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: advisor,
    proposedAddress: c.next,
    requestChannel: channel,
    phoneVerified: verified,
  });
  if (!r.ok()) throw Error('Setup proposal failed: ' + (await r.text()));
  const v = await r.json();
  c.changeId = v.addressChanges[0].id;
};
const approve = async (c, actor, reviewed = true) => {
  const r = await post(c, `/api/address-changes/${c.changeId}/approve`, {
    actor,
    documentsReviewed: reviewed,
  });
  return r;
};
const first = async (c) => {
  const r = await approve(c, principal);
  if (!r.ok()) throw Error('Setup principal approval failed: ' + (await r.text()));
};
const pending = async (c, taxStage = false) => {
  await setup(c);
  await create(c);
  if (taxStage) await first(c);
  await profile(c);
};
const refresh = async (c) => profile(c);
const snapshot = async (c) => {
  await profile(c);
  c.snapshotAddress = await address(c).innerText();
  c.snapshotHistory = await card(c)
    .getByRole('region', { name: 'History', exact: true })
    .innerText();
};
const sameSnapshot = async (c) => {
  await refresh(c);
  c.assert((await address(c).innerText()) === c.snapshotAddress, 'Address changed');
  c.assert(
    (await card(c).getByRole('region', { name: 'History', exact: true }).innerText()) ===
      c.snapshotHistory,
    'History changed',
  );
};
const status = async (c, expected) => {
  await profile(c);
  await includes(c, card(c).locator('.badge'), expected, 'Incorrect approval stage');
};
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const event = (c, name) =>
  history(c)
    .locator('li')
    .filter({ has: c.page.getByText(name, { exact: true }) });
const original = async (c) => {
  await includes(c, card(c).locator('.diff-was'), fmt(c.old));
  await includes(c, card(c).locator('.diff-new'), fmt(c.next));
  await includes(c, event(c, 'Address change requested'), 'Alex Morgan');
  await event(c, 'Address change requested').locator('time').waitFor();
};
const approvalEvent = async (c, action, who, label) => {
  const e = event(c, action);
  await includes(c, e, who);
  await includes(c, e, label);
  await e.locator('time').waitFor();
};
const row = (c, client = c.client) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: client.name, exact: true }) });
const counts = async (c) => {
  await c.page.locator('.summary .stat').first().waitFor();
  const stat = (label) =>
    c.page
      .locator('.stat')
      .filter({ has: c.page.locator('dt').getByText(label, { exact: true }) })
      .locator('.figure');
  const subtitle = await c.page.locator('.page-hd .subtitle').innerText();
  return {
    approve: Number(await stat('Address changes to approve').innerText()),
    none: Number(await stat('No open changes').innerText()),
    filter: Number((await c.page.locator('.segment-count').allInnerTexts())[0] || 0),
    subtitle: Number(subtitle.match(/^\d+/)?.[0] || 0),
  };
};
const countCheck = async (c, key, delta) => {
  const n = await counts(c);
  c.assert(n[key] === c.baseline[key] + delta, `${key} count did not change by ${delta}`);
};
const openRole = async (c, r) => {
  await profile(c);
  await role(c, r);
};
const uiApprove = async (c, r, confirm = false) => {
  await openRole(c, r);
  if (confirm)
    await c.page.getByLabel('I confirm that I reviewed the tax documents', { exact: true }).check();
  const label = r === 'SUPERVISING_PRINCIPAL' ? 'Supervising Principal' : 'Tax Operations';
  await Promise.all([
    c.page.waitForResponse(
      (r) =>
        r.url().endsWith(`/api/address-changes/${c.changeId}/approve`) &&
        r.request().method() === 'POST',
    ),
    card(c)
      .getByRole('button', { name: `Approve address change as ${label}`, exact: true })
      .click(),
  ]);
};
const uiSubmit = async (c, same = false) => {
  await profile(c);
  await role(c, 'ADVISOR');
  if (same)
    c.next = {
      line1: '99 Main Street',
      city: 'Princeton',
      state: c.old.state,
      postalCode: '08542',
    };
  const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await form.getByLabel('Street address', { exact: true }).fill(c.next.line1);
  await form.getByLabel('City', { exact: true }).fill(c.next.city);
  await form.getByLabel('State', { exact: true }).selectOption(c.next.state);
  await form.getByLabel('ZIP code', { exact: true }).fill(c.next.postalCode);
  await form.getByLabel('Request received by', { exact: true }).selectOption('phone');
  await Promise.all([
    c.page.waitForResponse(
      (r) =>
        r.url().endsWith(`/api/clients/${c.client.id}/address-changes`) &&
        r.request().method() === 'POST',
    ),
    form.getByRole('button', { name: 'Submit address change', exact: true }).click(),
  ]);
  await c.page.getByRole('article').first().waitFor();
  const v = await get(c, '/api/clients/' + c.client.id);
  c.changeId = v.addressChanges[0].id;
};
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('A client has a current mailing address and no pending address change', async (c) => {
  await setup(c);
  await profile(c);
});
add('An Advisor submits a valid mailing address in another state', (c) => uiSubmit(c));
add('An Advisor submits a different valid mailing address in the same state', (c) =>
  uiSubmit(c, true),
);
add(
  [
    'The change is waiting for Supervising Principal approval',
    'The move remains waiting for Supervising Principal approval',
  ],
  (c) => status(c, 'Waiting for Supervising Principal'),
);
add(
  [
    'The move is waiting for Tax Operations approval',
    'The move remains waiting for Tax Operations approval',
  ],
  (c) => status(c, 'Waiting for Tax Operations'),
);
add(
  [
    'The current mailing address is still shown as effective',
    'The client profile still shows the current mailing address',
    'The client profile shows the current mailing address',
  ],
  async (c) => {
    await profile(c);
    await includes(c, address(c), fmt(c.old));
  },
);
add(
  [
    'The new mailing address is shown as effective',
    'The proposed mailing address is shown as effective',
  ],
  async (c) => {
    await profile(c);
    await includes(c, address(c), fmt(c.next));
  },
);
add(
  'The change shows the State tax residency certification and State withholding election form as flagged for review',
  async (c) => {
    await card(c).locator('.docs').waitFor();
    const docs = await card(c).locator('.doc-list li').allInnerTexts();
    c.assert(
      docs.includes('State tax residency certification') &&
        docs.includes('State withholding election form'),
      'Flagged documents missing',
    );
  },
);
add('The change has no approval step', async (c) => {
  const steps = card(c).locator('.step-label');
  const labels = await steps.allInnerTexts();
  c.assert(
    !labels.includes('Supervising Principal approval') &&
      !labels.includes('Tax Operations approval'),
    'Unexpected approval step',
  );
});
add('A client has a move waiting for Supervising Principal approval', (c) => pending(c));
add(
  'A client has a move waiting for Tax Operations approval after the named demo Supervising Principal approved it',
  (c) => pending(c, true),
);
add(
  'A move is effective after the named demo Supervising Principal and Tax Operations reviewer approved it',
  async (c) => {
    await pending(c, true);
    const r = await approve(c, tax);
    if (!r.ok()) throw Error(await r.text());
    await profile(c);
  },
);
add(
  [
    'The change history shows the original request details and the previous and proposed addresses',
    'The change history still shows the original request details and both addresses',
  ],
  original,
);
add('The named demo Supervising Principal approves the move', (c) =>
  uiApprove(c, 'SUPERVISING_PRINCIPAL'),
);
add("The change history shows the Principal's name, role and approval time", (c) =>
  approvalEvent(c, 'Principal approved', 'Priya Shah', 'Supervising Principal'),
);
add(
  [
    'The current mailing address and change history are shown',
    'The effective mailing address and change history are shown',
  ],
  snapshot,
);
add(
  [
    'The client profile shows the same current mailing address and change history',
    'The client profile shows the same effective mailing address and change history',
  ],
  sameSnapshot,
);
const request =
  (actor, reviewed = true) =>
  async (c) => {
    c.response = await approve(c, actor, reviewed);
  };
add('An Advisor requests the first approval through the API', request(advisor));
add(
  'A Supervising Principal using a name other than the named demo Principal requests the first approval through the API',
  request({ name: 'Other Principal', role: 'SUPERVISING_PRINCIPAL' }),
);
add(
  'The named demo Supervising Principal requests the first approval again through the API',
  request(principal),
);
add(
  'The named demo Tax Operations reviewer requests the first approval through the API',
  request(tax),
);
add(
  'The named demo Tax Operations reviewer requests the second approval without confirming document review',
  request(tax, false),
);
add(
  'An Operations user requests the second approval through the API with document review confirmed',
  request(operations),
);
add(
  'An Advisor requests the second approval through the API with document review confirmed',
  request(advisor),
);
add(
  'The named demo Supervising Principal requests the second approval through the API with document review confirmed',
  request(principal),
);
add(
  'A Tax Operations actor with a name other than the named demo reviewer requests the second approval through the API with document review confirmed',
  request({ name: 'Other Reviewer', role: 'TAX_OPERATIONS' }),
);
add(
  "An actor using the Tax Operations role and the first approver's name requests the second approval through the API with document review confirmed",
  request({ name: principal.name, role: 'TAX_OPERATIONS' }),
);
add(
  [
    'The named demo Tax Operations reviewer requests the second approval through the API with document review confirmed',
    'The named demo Tax Operations reviewer requests the second approval again through the API with document review confirmed',
  ],
  request(tax),
);
add(
  ['The API refuses the approval and explains why', 'The approval is refused with an explanation'],
  async (c) => {
    const b = await c.response.json();
    c.assert(!c.response.ok() && !!b.error?.message, 'Expected refusal with explanation');
  },
);
add(['The API refuses the approval', 'The API refuses the proposal'], async (c) =>
  c.assert(!c.response.ok(), 'Expected refusal'),
);
add('The application is open without sign-in', async (c) => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByLabel('Acting as', { exact: true }).waitFor();
});
add(
  [
    'A user selects Tax Operations in the acting-as picker',
    'The user selects Tax Operations in the acting-as picker',
  ],
  (c) => role(c, 'TAX_OPERATIONS'),
);
add('The user selects Operations in the acting-as picker', (c) => role(c, 'OPERATIONS'));
add('The top bar shows a named Tax Operations reviewer', async (c) => {
  await includes(c, c.page.locator('.topbar .user-name'), tax.name);
});
add('The reviewer is distinct from the named demo Supervising Principal', async (c) => {
  const n = await c.page.locator('.topbar .user-name').innerText();
  c.assert(n === tax.name && n !== principal.name, 'Reviewer must be distinct');
});
add('Operations remains a separate role in the picker', async (c) => {
  await c.page
    .getByLabel('Acting as', { exact: true })
    .locator('option[value="OPERATIONS"]')
    .waitFor({ state: 'attached' });
  await c.page
    .getByLabel('Acting as', { exact: true })
    .locator('option[value="TAX_OPERATIONS"]')
    .waitFor({ state: 'attached' });
});
add('An account application is waiting for Operations approval', async (c) => {
  c.appId = 'APP-1';
});
add('A Tax Operations reviewer requests approval of the application through the API', async (c) => {
  c.response = await post(c, `/api/applications/${c.appId}/approve`, { actor: tax });
});
add('The application remains waiting for Operations approval', async (c) => {
  const v = await get(c, `/api/applications/${c.appId}`);
  c.assert(v.application.status === 'SUBMITTED', 'Application no longer waiting');
});
add('A Tax Operations reviewer submits a valid address change through the API', async (c) => {
  c.response = await post(c, `/api/clients/${c.client.id}/address-changes`, {
    actor: tax,
    proposedAddress: c.next,
  });
});
add('The named demo Tax Operations reviewer opens the client profile', (c) =>
  openRole(c, 'TAX_OPERATIONS'),
);
add('The named demo Supervising Principal opens the client profile', (c) =>
  openRole(c, 'SUPERVISING_PRINCIPAL'),
);
add('An Advisor opens the client profile', (c) => openRole(c, 'ADVISOR'));
add('The reviewer can explicitly confirm that the documents were reviewed', async (c) => {
  await card(c)
    .getByRole('checkbox', { name: 'I confirm that I reviewed the tax documents', exact: true })
    .waitFor();
});
add(
  'The change history shows the original request details, both addresses and the Principal approval',
  async (c) => {
    await original(c);
    await approvalEvent(c, 'Principal approved', 'Priya Shah', 'Supervising Principal');
  },
);
add('The request was not received by email alone', async (c) => {
  const v = await get(c, '/api/clients/' + c.client.id);
  c.assert(v.addressChanges[0].requestChannel === 'phone', 'Request was not by phone');
});
add(
  [
    'The named demo Tax Operations reviewer confirms review of the flagged documents and approves the move',
    'The named demo Tax Operations reviewer confirms document review and approves the move',
    'The named demo Tax Operations reviewer confirms document review and requests the second approval',
  ],
  (c) => uiApprove(c, 'TAX_OPERATIONS', true),
);
add(
  "The change history shows the Tax Operations reviewer's name, role, approval time and review confirmation",
  async (c) => {
    await approvalEvent(c, 'Tax Operations approved', 'Jordan Lee', 'Tax Operations');
    await checkText(
      c,
      event(c, 'Tax Operations approved'),
      /reviewed/i,
      'Review confirmation missing',
    );
  },
);
add(
  'The change history still shows the Principal approval, the previous and new addresses, the requester, who entered the change and the request channel where recorded',
  async (c) => {
    await original(c);
    await approvalEvent(c, 'Principal approved', 'Priya Shah', 'Supervising Principal');
    await includes(c, event(c, 'Address change requested'), 'phone');
  },
);
add('The change history shows the effective time and who made the change', async (c) => {
  await approvalEvent(c, 'Address effective', 'System', 'System');
});
add(
  'A move received by email alone is waiting for Tax Operations approval after the named demo Supervising Principal approved it',
  async (c) => {
    await setup(c);
    c.emailSetup = true;
  },
);
add('The request has not been verified by phone', async (c) => {
  await create(c, 'email', false);
  await first(c);
  await profile(c);
});
add('The request has been verified by phone', async (c) => {
  await create(c, 'email', true);
  await first(c);
  await profile(c);
});
add('The move remains pending and the current mailing address remains effective', async (c) => {
  await status(c, 'Waiting for Tax Operations');
  await includes(c, address(c), fmt(c.old));
});
add('The application explains that phone verification is required', async (c) => {
  await checkText(
    c,
    card(c).locator('.approval'),
    /phone verification.*required/i,
    'Phone verification explanation missing',
  );
});
add('The change history shows both approvals and the review confirmation', async (c) => {
  await approvalEvent(c, 'Principal approved', 'Priya Shah', 'Supervising Principal');
  await approvalEvent(c, 'Tax Operations approved', 'Jordan Lee', 'Tax Operations');
  await checkText(c, event(c, 'Tax Operations approved'), /reviewed/i, 'Review missing');
});
add('An Advisor selects a different state in the address change form', async (c) => {
  await role(c, 'ADVISOR');
  await c.page
    .getByRole('region', { name: 'Change mailing address', exact: true })
    .getByLabel('State', { exact: true })
    .selectOption('NY');
});
add(
  'The hint says the move needs approval from a Supervising Principal and Tax Operations',
  async (c) => {
    const hint = c.page
      .getByRole('region', { name: 'Change mailing address', exact: true })
      .locator('.route-hint');
    await checkText(c, hint, /Supervising Principal/i, 'Principal missing');
    await checkText(c, hint, /Tax Operations/i, 'Tax missing');
  },
);
const step = (c, label) =>
  card(c)
    .locator('.steps li')
    .filter({ has: c.page.locator('.step-label').getByText(label, { exact: true }) });
add(
  'The change card shows separate Supervising Principal and Tax Operations approval steps',
  async (c) => {
    await step(c, 'Supervising Principal approval').waitFor();
    await step(c, 'Tax Operations approval').waitFor();
  },
);
add(
  'The Supervising Principal step is waiting and indicates that it needs the Principal',
  async (c) => {
    const s = step(c, 'Supervising Principal approval');
    c.assert((await s.getAttribute('aria-current')) === 'step', 'Principal step not current');
    await includes(c, s.locator('.step-caption'), 'Needs you');
  },
);
add('The Tax Operations step is waiting and indicates that it needs the reviewer', async (c) => {
  const s = step(c, 'Tax Operations approval');
  c.assert((await s.getAttribute('aria-current')) === 'step', 'Tax step not current');
  await includes(c, s.locator('.step-caption'), 'Needs you');
});
add('The approval action names the Supervising Principal as the next approver', async (c) => {
  await card(c)
    .getByRole('button', { name: 'Approve address change as Supervising Principal', exact: true })
    .waitFor();
});
add('The approval action names Tax Operations as the next approver', async (c) => {
  await card(c)
    .getByRole('button', { name: 'Approve address change as Tax Operations', exact: true })
    .waitFor();
});
add(
  [
    'The waiting step does not say that it needs the Advisor',
    'The waiting step does not say that it needs the Principal',
    'The waiting step does not say that it needs the reviewer',
  ],
  async (c) => {
    const s = card(c).locator('.steps li[aria-current="step"]');
    await s.waitFor();
    const caption = await s.locator('.step-caption').innerText();
    c.assert(!/needs you/i.test(caption), 'Wrong actor indicated');
  },
);
add('The locked note names Tax Operations as the next approver', (c) =>
  includes(c, card(c).locator('.approval'), 'Tax Operations'),
);
add('The locked note names the Supervising Principal as the next approver', (c) =>
  includes(c, card(c).locator('.approval'), 'Supervising Principal'),
);
add('The Advisor has no Tax Operations approval action', async (c) => {
  await card(c).locator('.approval').waitFor();
  c.assert(
    (await card(c)
      .getByRole('button', { name: 'Approve address change as Tax Operations', exact: true })
      .count()) === 0,
    'Unexpected approval action',
  );
});
add('One client has a move waiting for Supervising Principal approval', async (c) => {
  await pending(c);
  c.firstClient = c.client;
});
add(
  'Another client has a move waiting for Tax Operations approval after the named demo Supervising Principal approved it',
  async (c) => {
    await setup(c, 'C-1002');
    await create(c);
    await first(c);
    c.secondClient = c.client;
  },
);
add('A user requests the client list through the API', async (c) => {
  c.clientList = (await get(c, '/api/clients')).clients;
});
add("The first client's entry reports the Supervising Principal pending stage", async (c) =>
  c.assert(
    c.clientList.find((x) => x.id === c.firstClient.id)?.pendingChangeStatus ===
      'PENDING_PRINCIPAL_APPROVAL',
    'Incorrect first stage',
  ),
);
add("The second client's entry reports the Tax Operations pending stage", async (c) =>
  c.assert(
    c.clientList.find((x) => x.id === c.secondClient.id)?.pendingChangeStatus ===
      'PENDING_TAX_OPERATIONS_APPROVAL',
    'Incorrect second stage',
  ),
);
add('An Advisor opens the client list', async (c) => {
  await list(c);
  await role(c, 'ADVISOR');
});
add('The first client is shown as waiting for the Supervising Principal', (c) =>
  includes(c, row(c, c.firstClient).locator('.badge'), 'Waiting for Supervising Principal'),
);
add('The second client is shown as waiting for Tax Operations', (c) =>
  includes(c, row(c, c.secondClient).locator('.badge'), 'Waiting for Tax Operations'),
);
const filter = async (c) => {
  await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .click();
};
add('An Advisor opens the client list and selects the To approve view', async (c) => {
  await list(c);
  await role(c, 'ADVISOR');
  await filter(c);
});
add('The view includes both clients', async (c) => {
  await row(c, c.firstClient).waitFor();
  await row(c, c.secondClient).waitFor();
});
add('The view does not include clients without a pending address change', async (c) => {
  await c.page.getByRole('table').waitFor();
  for (const name of ['Daniel Kim', 'Aisha Patel'])
    c.assert(
      (await c.page.getByRole('link', { name, exact: true }).count()) === 0,
      'Unexpected client in filtered list',
    );
});
add(
  'The client list shows the address changes to approve count, the To approve count, the subtitle count and the no open changes count',
  async (c) => {
    await list(c);
    c.baseline = await counts(c);
  },
);
add(
  'An Advisor submits a valid mailing address in another state for the client and opens the client list',
  async (c) => {
    await uiSubmit(c);
    await list(c);
  },
);
add(
  'The named demo Supervising Principal approves the move and opens the client list',
  async (c) => {
    await uiApprove(c, 'SUPERVISING_PRINCIPAL');
    await list(c);
  },
);
add(
  'The named demo Tax Operations reviewer confirms document review, approves the move and opens the client list',
  async (c) => {
    await uiApprove(c, 'TAX_OPERATIONS', true);
    await list(c);
  },
);
for (const [label, key] of [
  ['address changes to approve', 'approve'],
  ['To approve', 'filter'],
  ['subtitle', 'subtitle'],
  ['no open changes', 'none'],
]) {
  for (const [phrase, delta] of [
    ['is higher by one', 1],
    ['is lower by one', -1],
    ['stays the same', 0],
  ])
    add(`The ${label} count ${phrase}`, (c) => countCheck(c, key, delta));
}
add('The client is shown as waiting for Tax Operations', (c) =>
  includes(c, row(c).locator('.badge'), 'Waiting for Tax Operations'),
);
add('The named demo Supervising Principal opens the client list', async (c) => {
  await list(c);
  await role(c, 'SUPERVISING_PRINCIPAL');
});
add('The named demo Tax Operations reviewer opens the client list', async (c) => {
  await list(c);
  await role(c, 'TAX_OPERATIONS');
});
const note = (c) =>
  c.page
    .locator('.stat')
    .filter({ has: c.page.locator('dt').getByText('Address changes to approve', { exact: true }) })
    .locator('.stat-note');
add(
  [
    'The pending move is indicated as waiting for the Principal',
    'The pending move is indicated as waiting for the reviewer',
  ],
  (c) => includes(c, note(c), 'Waiting for you'),
);
add(
  [
    'The pending move is not indicated as waiting for the Tax Operations reviewer',
    'The pending move is not indicated as waiting for the Operations user',
  ],
  async (c) => {
    const t = await note(c).innerText();
    c.assert(!/waiting for you/i.test(t), 'Wrong actor indicated');
  },
);
add('The indication names the Supervising Principal as the next approver', (c) =>
  includes(c, note(c), 'Supervising Principal'),
);
add('The indication names Tax Operations as the next approver', (c) =>
  includes(c, note(c), 'Tax Operations'),
);
add('The client list shows the current mailing address', async (c) => {
  const cell = row(c).locator('td').nth(3);
  for (const part of [c.old.line1, c.old.city, c.old.state, c.old.postalCode])
    await includes(c, cell, part);
});
add('The client list and client profile show the new mailing address', async (c) => {
  for (const part of [c.next.line1, c.next.city, c.next.state, c.next.postalCode])
    await includes(c, row(c).locator('td').nth(3), part);
  await profile(c);
  await includes(c, address(c), fmt(c.next));
  await list(c);
});
add('The client is absent from the To approve view', async (c) => {
  await list(c);
  await filter(c);
  await c.page.getByRole('group', { name: 'Show', exact: true }).waitFor();
  c.assert(
    (await c.page.getByRole('link', { name: c.client.name, exact: true }).count()) === 0,
    'Client still in approval view',
  );
});
export default entries;
