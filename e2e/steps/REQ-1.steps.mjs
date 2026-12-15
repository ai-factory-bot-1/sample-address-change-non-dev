/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Jordan Ellis', role: 'TAX_OPERATIONS' };
const operations = { name: 'Sam Rivera', role: 'OPERATIONS' };
const address = { line1: '123 Test Avenue', city: 'Albany', state: 'NY', postalCode: '12207' };
const same = { line1: '456 Test Road', city: 'Trenton', state: 'NJ', postalCode: '08608' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const get = async (c, p) => (await c.page.request.get(c.baseUrl + p)).json();
const post = async (c, p, data) => {
  c.response = await c.page.request.post(c.baseUrl + p, { data });
  c.body = await c.response.json();
  return c.body;
};
const view = (c) => get(c, `/api/clients/${c.client.id}`);
const change = async (c) => (await view(c)).addressChanges.find((x) => x.id === c.changeId);
const setup = async (c) => {
  const v = await view(c);
  c.before = JSON.parse(JSON.stringify(v));
};
const client = async (c) => {
  c.client = (await get(c, '/api/clients')).clients.find((x) => x.id === 'C-1001');
  c.old = c.client.effectiveAddress;
  c.proposed = address;
};
const propose = async (c, actor = advisor, a = address) => {
  await post(c, `/api/clients/${c.client.id}/address-changes`, { actor, proposedAddress: a });
  if (c.response.ok()) c.changeId = c.body.addressChanges[0].id;
};
const approve = async (c, actor) =>
  post(c, `/api/address-changes/${c.changeId}/approve`, { actor });
const pending = async (c) => {
  await client(c);
  await propose(c);
  await setup(c);
};
const taxPending = async (c) => {
  await pending(c);
  await approve(c, principal);
  await setup(c);
};
const effective = async (c) => {
  await taxPending(c);
  await approve(c, tax);
  await setup(c);
};
const open = async (c, role, path) => {
  await c.page.goto(c.baseUrl + path);
  await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption(role);
};
const profile = (c, role) => open(c, role, `/clients/${c.client.id}`);
const list = (c, role) => open(c, role, '/clients');
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const steps = (c) => card(c).getByRole('list', { name: 'Progress', exact: true }).locator('li');
const row = (c) =>
  c.page
    .locator('tbody tr')
    .filter({ has: c.page.getByRole('link', { name: c.client.name, exact: true }) });
const stat = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const counts = async (c) => {
  await stat(c).locator('.figure').waitFor();
  const v = Number(await stat(c).locator('.figure').innerText());
  const text = await c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .locator('.segment-count')
    .allTextContents();
  return [v, text.length ? Number(text[0]) : 0];
};
const eq = (c, a, b, m) => c.assert(JSON.stringify(a) === JSON.stringify(b), m);
const check = (c, b, m) => c.assert(!!b, m);
const contains = async (c, loc, re, msg) => check(c, re.test(await loc.innerText()), msg);
const docs = async (c) => {
  const d = card(c).locator('.doc-list li');
  eq(
    c,
    await d.allTextContents(),
    ['State tax residency certification', 'State withholding election form'],
    'flagged documents',
  );
};
const refused = (c) =>
  check(c, c.response.status() >= 400 && c.response.status() < 500, 'request should be refused');
const historyApproval = (c, h, actor) =>
  check(
    c,
    h.some(
      (e) => e.action === 'Approved' && e.actor === actor.name && e.role === actor.role && e.at,
    ),
    'approval history missing',
  );
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('The Acting as picker is open', async (c) => {
  await c.page.goto(c.baseUrl);
  await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).focus();
});
add('A user selects Tax Operations', async (c) => {
  await c.page
    .getByRole('combobox', { name: 'Acting as', exact: true })
    .selectOption('TAX_OPERATIONS');
  c.taxName = await c.page.locator('.topbar .user-name').innerText();
});
add('The picker offers Advisor, Supervising Principal, Operations and Tax Operations', async (c) =>
  eq(
    c,
    await c.page
      .getByRole('combobox', { name: 'Acting as', exact: true })
      .locator('option')
      .allTextContents(),
    ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'],
    'roles',
  ),
);
add("The top bar shows the fictional Tax Operations reviewer's name", async (c) =>
  eq(c, await c.page.locator('.topbar .user-name').innerText(), tax.name, 'tax reviewer'),
);
add(
  "The Tax Operations reviewer's name differs from the Supervising Principal's and Operations' names",
  async (c) => {
    for (const role of ['SUPERVISING_PRINCIPAL', 'OPERATIONS']) {
      await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption(role);
      check(
        c,
        (await c.page.locator('.topbar .user-name').innerText()) !== c.taxName,
        'reviewers must differ',
      );
    }
    await c.page
      .getByRole('combobox', { name: 'Acting as', exact: true })
      .selectOption('TAX_OPERATIONS');
  },
);
add('The user reloads the application', async (c) => c.page.reload());
add('Tax Operations remains selected and the same reviewer name is shown', async (c) => {
  eq(
    c,
    await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).inputValue(),
    'TAX_OPERATIONS',
    'role persisted',
  );
  eq(c, await c.page.locator('.topbar .user-name').innerText(), c.taxName, 'name persisted');
});
add('A synthetic client has a current mailing address and no pending address change', client);
add("A synthetic client's move is waiting for Supervising Principal approval", pending);
add(
  "A synthetic client's move is waiting for Tax Operations approval after the Supervising Principal approved it",
  taxPending,
);
add("A synthetic client's move is effective after both approvals", effective);
add("A synthetic applicant's account application is waiting for approval", async (c) => {
  c.application = (await get(c, '/api/applications')).applications.find(
    (a) => a.status === 'SUBMITTED',
  );
});
add('A Tax Operations reviewer requests approval of the application through the API', async (c) =>
  post(c, `/api/applications/${c.application.id}/approve`, { actor: tax }),
);
add('The application remains waiting for approval', async (c) =>
  eq(
    c,
    (await get(c, `/api/applications/${c.application.id}`)).application.status,
    'SUBMITTED',
    'application status',
  ),
);
add(
  [
    'The named Tax Operations reviewer approves the move through the API',
    'The named Tax Operations reviewer approves the move',
    'The named Tax Operations reviewer requests approval through the API',
    'The named Tax Operations reviewer requests approval of the move again through the API',
  ],
  async (c) => approve(c, tax),
);
add('The named Supervising Principal approves the move', async (c) => approve(c, principal));
add('An Operations user requests approval of the move through the API', async (c) =>
  approve(c, operations),
);
add('A caller sends an approval request with an unknown actor role', async (c) =>
  approve(c, { name: 'Unknown', role: 'UNKNOWN' }),
);
add('A different named Supervising Principal requests approval through the API', async (c) =>
  approve(c, { ...principal, name: 'Other Principal' }),
);
add('A different named Tax Operations reviewer requests approval through the API', async (c) =>
  approve(c, { ...tax, name: 'Other Reviewer' }),
);
add(
  "A caller requests approval through the API using the first approver's name and the Tax Operations role",
  async (c) => approve(c, { name: principal.name, role: tax.role }),
);
add('An Operations user proposes a different valid address through the API', async (c) =>
  propose(c, operations),
);
add('A Tax Operations reviewer proposes a different valid address through the API', async (c) =>
  propose(c, tax),
);
add('An Advisor submits a valid address in another state for the client', async (c) => propose(c));
add('An Advisor submits a different valid address in the same state for the client', async (c) => {
  c.proposed = same;
  await propose(c, advisor, same);
});
add('An Advisor proposes another valid address for the client through the API', async (c) => {
  await setup(c);
  await propose(c, advisor, { ...address, line1: '999 Different Street' });
});
add(
  [
    'The API refuses the approval',
    'The API refuses the proposal',
    'The API refuses the second address change',
  ],
  refused,
);
add('The API rejects the request as an invalid actor', async (c) => {
  refused(c);
  eq(c, c.body.error.code, 'VALIDATION', 'invalid actor');
});
add('The API accepts the approval and shows the change as effective', async (c) => {
  check(c, c.response.ok(), 'approval accepted');
  eq(c, c.body.addressChanges.find((x) => x.id === c.changeId).status, 'EFFECTIVE', 'effective');
});
for (const [pattern, re] of [
  ['The API refuses the approval and explains that it is out of order', /order|first/i],
  [
    'The API refuses the approval and explains that the reviewer is not the named reviewer',
    /named reviewer/i,
  ],
  ['The API refuses the approval and explains why', /first approver|again/i],
  ['The API refuses the approval and explains that the role is wrong', /role/i],
  [
    'The API refuses the approval and explains that the move is already approved',
    /already approved/i,
  ],
])
  add(pattern, async (c) => {
    refused(c);
    check(c, re.test(c.body.error.message), 'refusal reason');
  });
add('The refusal message contains no client name, address or other personal data', async (c) => {
  const msg = c.body.error.message;
  for (const x of [
    c.client.name,
    c.client.email,
    ...Object.values(c.old),
    ...Object.values(c.proposed),
  ])
    check(c, !msg.includes(x), 'personal data in refusal');
});
add('The request and its history remain unchanged', async (c) =>
  eq(c, await view(c), c.before, 'request changed'),
);
add('The original move remains pending', async (c) => {
  const v = await view(c);
  eq(
    c,
    v.addressChanges.find((x) => x.id === c.changeId),
    c.before.addressChanges.find((x) => x.id === c.changeId),
    'original pending move changed',
  );
  check(c, (await change(c)).status.startsWith('PENDING_'), 'not pending');
});
add('The move remains pending with the current address in effect', async (c) => {
  check(c, (await change(c)).status.startsWith('PENDING_'), 'move pending');
  eq(c, (await view(c)).client.effectiveAddress, c.old, 'old address');
});
add('The change is waiting for Supervising Principal approval', async (c) =>
  eq(c, (await change(c)).status, 'PENDING_PRINCIPAL_APPROVAL', 'principal stage'),
);
add('The move is waiting for Tax Operations approval', async (c) =>
  eq(c, (await change(c)).status, 'PENDING_TAX_OPERATIONS_APPROVAL', 'tax stage'),
);
add('The current mailing address remains effective', async (c) =>
  eq(c, (await view(c)).client.effectiveAddress, c.old, 'current address'),
);
add(
  ['The new address is effective immediately', 'The new mailing address is effective'],
  async (c) => {
    eq(c, (await view(c)).client.effectiveAddress, c.proposed, 'new address');
    eq(c, (await change(c)).status, 'EFFECTIVE', 'effective');
  },
);
add(
  'The change shows the State tax residency certification and State withholding election form as flagged',
  async (c) =>
    eq(
      c,
      (await change(c)).flaggedDocuments,
      ['State tax residency certification', 'State withholding election form'],
      'documents',
    ),
);
add('The change shows who requested it and when', async (c) => {
  const x = await change(c);
  eq(c, x.requestedBy, advisor.name, 'requester');
  check(c, !!x.requestedAt, 'request time');
});
add('The change has no approval step and no flagged documents', async (c) => {
  const x = await change(c);
  eq(c, x.flaggedDocuments, [], 'documents');
  eq(
    c,
    x.history.filter((e) => e.action === 'Approved'),
    [],
    'approvals',
  );
  check(c, !x.changesState, 'same-state change');
});
add(
  "The change history shows the Supervising Principal's name, role and approval time",
  async (c) => historyApproval(c, (await change(c)).history, principal),
);
add("The change history shows the request and the Supervising Principal's approval", async (c) => {
  const h = (await change(c)).history;
  check(
    c,
    h.some((e) => e.action === 'Address change requested' && e.actor === advisor.name && e.at),
    'request',
  );
  historyApproval(c, h, principal);
  c.earlier = JSON.parse(JSON.stringify(h));
});
add(
  "The change history shows both approvals in order, each with the reviewer's name, role and approval time",
  async (c) => {
    const h = (await change(c)).history.filter((e) => e.action === 'Approved');
    eq(
      c,
      h.map((e) => [e.actor, e.role]),
      [
        [principal.name, principal.role],
        [tax.name, tax.role],
      ],
      'approval order',
    );
    check(
      c,
      h.every((e) => e.at),
      'approval times',
    );
  },
);
add('The earlier history entries remain unchanged', async (c) =>
  eq(c, (await change(c)).history.slice(0, c.earlier.length), c.earlier, 'history changed'),
);
add(
  'The change history shows the previous address, the new address, who made the change and when it took effect',
  async (c) => {
    const h = (await change(c)).history;
    const r = h.find((e) => e.action === 'Address change requested');
    check(
      c,
      r &&
        r.actor === advisor.name &&
        r.detail.includes(fmt(c.old)) &&
        r.detail.includes(fmt(c.proposed)),
      'request history',
    );
    check(
      c,
      h.some((e) => e.action === 'Address effective' && e.at),
      'effective time',
    );
  },
);
add('A caller requests the clients list through the API', async (c) => {
  c.clients = (await get(c, '/api/clients')).clients;
});
add(
  "The client's entry reports that the move is waiting for the Supervising Principal",
  async (c) =>
    eq(
      c,
      c.clients.find((x) => x.id === c.client.id).pendingChangeStatus,
      'PENDING_PRINCIPAL_APPROVAL',
      'principal status',
    ),
);
add("The client's entry reports that the move is waiting for Tax Operations", async (c) =>
  eq(
    c,
    c.clients.find((x) => x.id === c.client.id).pendingChangeStatus,
    'PENDING_TAX_OPERATIONS_APPROVAL',
    'tax status',
  ),
);
add(
  [
    "The client's entry has no pending address change status",
    'The client has no pending address change status',
  ],
  async (c) => {
    const clients = c.clients || (await get(c, '/api/clients')).clients;
    check(c, !clients.find((x) => x.id === c.client.id).pendingChangeStatus, 'pending status');
  },
);
for (const [p, r] of [
  ["The Supervising Principal opens the client's profile", principal.role],
  ["The Tax Operations reviewer opens the client's profile", tax.role],
  ["An Advisor opens the client's profile", advisor.role],
])
  add(p, async (c) => profile(c, r));
for (const [p, r] of [
  ['The Supervising Principal opens the client list', principal.role],
  ['The Tax Operations reviewer opens the client list', tax.role],
  ['An Advisor opens the client list', advisor.role],
])
  add(p, async (c) => list(c, r));
add(
  [
    'The change card shows Supervising Principal approval followed by Tax Operations approval',
    'The change card shows the Supervising Principal approval step followed by the Tax Operations approval step',
  ],
  async (c) => {
    const labels = await steps(c).locator('.step-label').allTextContents();
    check(
      c,
      labels.indexOf('Supervising Principal approval') >= 0 &&
        labels.indexOf('Tax Operations approval') >
          labels.indexOf('Supervising Principal approval'),
      'approval steps order',
    );
  },
);
for (const [p, role] of [
  [
    'The card identifies the Supervising Principal as the role that can act next',
    'Supervising Principal',
  ],
  ['The change card identifies Tax Operations as the role that can act next', 'Tax Operations'],
])
  add(p, async (c) =>
    contains(c, card(c).locator('.approval'), new RegExp(`${role} can act next`, 'i'), 'next role'),
  );
add('The card offers the approval action', async (c) =>
  check(
    c,
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      1,
    'approval action',
  ),
);
add(['The change card has no approval action', 'The card has no approval action'], async (c) => {
  await card(c).waitFor();
  eq(
    c,
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count(),
    0,
    'approval action absent',
  );
});
for (const role of ['Supervising Principal', 'Tax Operations'])
  add(
    `The card shows a locked note naming ${role === 'Supervising Principal' ? 'the ' : ''}${role} as the role that must act`,
    async (c) =>
      contains(
        c,
        card(c).locator('.approval'),
        new RegExp(`waiting for.*${role}`, 'i'),
        'locked note',
      ),
  );
add(
  [
    'The card shows the State tax residency certification and State withholding election form',
    'The profile shows the State tax residency certification and State withholding election form',
  ],
  docs,
);
add(
  "The card shows the Supervising Principal's name and approval time on the first approval step",
  async (c) => {
    const s = steps(c).filter({
      has: c.page.getByText('Supervising Principal approval', { exact: true }),
    });
    await contains(c, s.locator('.step-caption'), /Priya Shah\s*·\s*\S+/, 'principal caption');
  },
);
add("Each approval step shows the approver's name and approval time", async (c) => {
  for (const [label, name] of [
    ['Supervising Principal approval', principal.name],
    ['Tax Operations approval', tax.name],
  ]) {
    const s = steps(c).filter({ has: c.page.getByText(label, { exact: true }) });
    await contains(
      c,
      s.locator('.step-caption'),
      new RegExp(`${name}\\s*·\\s*\\\u0053+`),
      'approval caption',
    );
  }
});
add(
  'The profile shows the current effective address separately from the proposed address',
  async (c) => {
    eq(
      c,
      await c.page.getByTestId('effective-address').innerText(),
      fmt(c.old),
      'effective address',
    );
    eq(c, await card(c).locator('.diff-new dd').innerText(), fmt(c.proposed), 'proposed address');
  },
);
for (const role of ['Supervising Principal', 'Tax Operations'])
  add(
    `The pending note names ${role === 'Supervising Principal' ? 'the ' : ''}${role} as the next approver`,
    async (c) =>
      contains(
        c,
        c.page
          .getByRole('region', { name: 'Mailing address', exact: true })
          .locator('.pending-note'),
        new RegExp(role, 'i'),
        'pending note',
      ),
  );
add("The named Tax Operations reviewer approves the move on the client's profile", async (c) => {
  await profile(c, tax.role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await card(c).locator('.badge-ok').waitFor();
});
add('The mailing address shows the new address as effective', async (c) =>
  eq(
    c,
    await c.page.getByTestId('effective-address').innerText(),
    fmt(c.proposed),
    'effective address',
  ),
);
add('The move no longer shows as pending', async (c) => {
  await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
  eq(
    c,
    await c.page
      .getByRole('region', { name: 'Mailing address', exact: true })
      .locator('.pending-note')
      .count(),
    0,
    'pending note',
  );
  await contains(c, card(c).locator('.badge'), /effective/i, 'effective status');
});
add(
  'The client list shows the pending count and the Address changes to approve figure',
  async (c) => {
    await list(c, advisor.role);
    c.baseline = await counts(c);
  },
);
add(
  'An Advisor submits a valid address in another state for the client and opens the client list',
  async (c) => {
    await propose(c);
    await list(c, advisor.role);
  },
);
add(
  'The pending count and the Address changes to approve figure are each higher by one',
  async (c) => {
    const now = await counts(c);
    eq(
      c,
      now,
      c.baseline.map((x) => x + 1),
      'counts +1',
    );
    c.baseline = now;
  },
);
add(
  'The pending count and the Address changes to approve figure remain unchanged from before that approval',
  async (c) => {
    const now = await counts(c);
    eq(c, now, c.baseline, 'counts unchanged');
    c.baseline = now;
  },
);
add(
  'The pending count and the Address changes to approve figure are each lower by one than before that approval',
  async (c) =>
    eq(
      c,
      await counts(c),
      c.baseline.map((x) => x - 1),
      'counts -1',
    ),
);
for (const [p, actor] of [
  ['The named Supervising Principal approves the move and opens the client list', principal],
  ['The named Tax Operations reviewer approves the move and opens the client list', tax],
])
  add(p, async (c) => {
    c.baseline = await counts(c);
    await approve(c, actor);
    await list(c, actor.role);
  });
for (const p of [
  'The Advisor selects the To approve view',
  'The Supervising Principal selects the To approve view',
  'The Tax Operations reviewer selects the To approve view',
])
  add(p, async (c) =>
    c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: /^To approve/ })
      .click(),
  );
add('The view includes the client', async (c) =>
  check(c, (await row(c).count()) === 1, 'client included'),
);
add('The view does not include the client', async (c) => {
  await c.page.getByRole('group', { name: 'Show', exact: true }).waitFor();
  eq(c, await row(c).count(), 0, 'client excluded');
});
for (const [p, role] of [
  [
    "The client's row shows that the move is waiting for the Supervising Principal",
    'Supervising Principal',
  ],
  ["The client's row shows that the move is waiting for Tax Operations", 'Tax Operations'],
])
  add(p, async (c) =>
    contains(c, row(c).locator('.badge'), new RegExp(`waiting for ${role}`, 'i'), 'row status'),
  );
for (const [p, re] of [
  [
    'The summary indicates that the move is waiting for the Supervising Principal to act',
    /waiting for you.*Supervising Principal/i,
  ],
  [
    'The summary indicates that the move is with the Supervising Principal',
    /with the Supervising Principal/i,
  ],
  [
    'The summary indicates that the move is waiting for Tax Operations to act',
    /waiting for you.*Tax Operations/i,
  ],
  ['The summary indicates that the move is with Tax Operations', /with Tax Operations/i],
])
  add(p, async (c) => contains(c, stat(c).locator('.stat-note'), re, 'summary note'));
export default entries;
