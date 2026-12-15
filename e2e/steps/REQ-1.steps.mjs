/* eslint-disable -- generated code */
const actors = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  principal: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  tax: { name: 'Jordan Lee', role: 'TAX_OPERATIONS' },
  operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
};
const proposed = { line1: '99 Test Avenue', city: 'Albany', state: 'NY', postalCode: '12207' };
const same = { line1: '99 Test Avenue', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const post = async (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const profile = (c) => get(c, `/api/clients/${c.id}`);
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const mailing = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const progress = (c) => card(c).getByRole('list', { name: 'Progress', exact: true });
const checkText = async (c, loc, re, msg) => c.assert(re.test(await loc.innerText()), msg);
const open = async (c, role = 'Advisor', path = `/clients/${c.id}`) => {
  await c.page.goto(c.baseUrl + path);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption({ label: role });
};
const setup = async (c, id = 'C-1001', stage = 'none') => {
  c.id = id;
  const v = await profile(c);
  c.current = v.client.effectiveAddress;
  c.client = v.client;
  c.proposed = proposed;
  if (stage !== 'none') {
    const r = await post(c, `/api/clients/${id}/address-changes`, {
      actor: actors.advisor,
      proposedAddress: proposed,
    });
    const v2 = await r.json();
    c.changeId = v2.addressChanges?.[0]?.id;
    if (!r.ok()) throw Error('Setup proposal failed: ' + JSON.stringify(v2));
    if (stage === 'tax' || stage === 'effective') {
      const a = await post(c, `/api/address-changes/${c.changeId}/approve`, {
        actor: actors.principal,
      });
      if (!a.ok()) throw Error('Setup principal approval failed: ' + (await a.text()));
    }
    if (stage === 'effective') {
      const a = await post(c, `/api/address-changes/${c.changeId}/approve`, {
        actor: actors.tax,
        documentReviewConfirmed: true,
      });
      if (!a.ok()) throw Error('Setup tax approval failed: ' + (await a.text()));
    }
  }
};
const submitUI = async (c, address) => {
  c.proposed = address;
  await open(c);
  const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await form.getByLabel('Street address', { exact: true }).fill(address.line1);
  await form.getByLabel('City', { exact: true }).fill(address.city);
  await form.getByLabel('State', { exact: true }).selectOption(address.state);
  await form.getByLabel('ZIP code', { exact: true }).fill(address.postalCode);
  await form.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.getByRole('article').first().waitFor();
  c.changeId = (await profile(c)).addressChanges[0].id;
};
const approveUI = async (c, role) => {
  await open(c, role);
  if (role === 'Tax Operations')
    await card(c)
      .getByLabel('I confirm I reviewed the flagged tax documents', { exact: true })
      .check();
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
};
const apiApproval = async (c, actor, confirmed = true) => {
  c.before = await profile(c);
  c.response = await post(c, `/api/address-changes/${c.changeId}/approve`, {
    actor,
    documentReviewConfirmed: confirmed,
  });
  c.body = await c.response.json();
};
const status = async (c, role) => {
  await open(c);
  await checkText(c, card(c).locator('.approval'), new RegExp(role, 'i'), 'Wrong next reviewer');
};
const addressCheck = async (c, a) => {
  await mailing(c).getByTestId('effective-address').waitFor();
  const t = await mailing(c).getByTestId('effective-address').innerText();
  c.assert(
    [a.line1, a.city, a.state, a.postalCode].every((x) => t.includes(x)),
    'Wrong effective address',
  );
};
const summary = (c) =>
  c.page
    .locator('.stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const counts = async (c) => {
  await summary(c).locator('.figure').waitFor();
  return {
    summary: Number(await summary(c).locator('.figure').innerText()),
    subtitle: Number((await c.page.locator('.subtitle').innerText()).match(/^\d+/)?.[0] || 0),
    filter: Number(
      await c.page
        .locator('.segment-count')
        .innerText()
        .catch(() => 0),
    ),
  };
};
const list = async (c, role = 'Advisor') => open(c, role, '/clients');
const row = (c, id) =>
  c.page.getByRole('row').filter({ has: c.page.getByRole('cell', { name: id, exact: true }) });
const historyApproval = async (c, name, role, doc = false) => {
  const items = history(c).locator('li');
  const item = items
    .filter({ has: c.page.getByText('Approved', { exact: true }) })
    .filter({ hasText: name });
  await item.waitFor();
  const text = await item.innerText();
  c.assert(
    text.includes(role) && (!doc || /confirm.*document|document.*confirm/i.test(text)),
    'Approval details missing',
  );
  c.assert(!!(await item.locator('time').getAttribute('datetime')), 'Approval time missing');
};
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('A fictional client has a current mailing address and no pending address change', (c) =>
  setup(c),
);
add('A fictional client has a move waiting for Supervising Principal approval', (c) =>
  setup(c, 'C-1001', 'principal'),
);
add(
  'A fictional client has a move waiting for Tax Operations after the named demo Supervising Principal approved it',
  (c) => setup(c, 'C-1001', 'tax'),
);
add("A fictional client's move is effective after both approvals and the document review", (c) =>
  setup(c, 'C-1001', 'effective'),
);
add('One fictional client has a move waiting for Supervising Principal approval', async (c) => {
  await setup(c, 'C-1001', 'principal');
  c.first = { id: c.id, changeId: c.changeId };
});
add(
  'Another fictional client has a move waiting for Tax Operations after the named demo Supervising Principal approved it',
  async (c) => {
    await setup(c, 'C-1002', 'tax');
    c.second = { id: c.id, changeId: c.changeId };
  },
);
add('A third fictional client has no pending address change', async (c) => {
  c.third = { id: 'C-1003' };
});
add('An Advisor submits a different valid address in the same state', (c) => submitUI(c, same));
add('An Advisor submits a valid address in another state', (c) => submitUI(c, proposed));
add(
  'An Advisor submits a valid address in another state for the client and returns to the Clients list',
  async (c) => {
    await submitUI(c, proposed);
    await list(c);
  },
);
add('The named demo Supervising Principal approves the move', (c) =>
  approveUI(c, 'Supervising Principal'),
);
add(
  'The named demo Supervising Principal approves the move and returns to the Clients list',
  async (c) => {
    await approveUI(c, 'Supervising Principal');
    await list(c, 'Supervising Principal');
  },
);
add(
  'A Tax Operations reviewer with a different name confirms review of the flagged documents and approves the move',
  (c) => approveUI(c, 'Tax Operations'),
);
add('A Tax Operations reviewer opens the client profile', (c) => open(c, 'Tax Operations'));
add('An Advisor opens the client profile', (c) => open(c));
add('A Supervising Principal opens the Clients list', (c) => list(c, 'Supervising Principal'));
add('An Advisor opens the Clients list', (c) => list(c));
add(
  [
    'A Tax Operations reviewer opens the Clients list',
    'The Tax Operations reviewer returns to the Clients list',
  ],
  (c) => list(c, 'Tax Operations'),
);
add(
  [
    'A Tax Operations reviewer opens the Clients list and selects To approve',
    'The Tax Operations reviewer returns to the Clients list and selects To approve',
  ],
  async (c) => {
    await list(c, 'Tax Operations');
    await c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: /^To approve/ })
      .click();
  },
);
add(
  'The Clients summary and subtitle counts of address changes to approve are shown',
  async (c) => {
    await list(c);
    c.baseline = await counts(c);
  },
);
add('The To approve count is shown on the Clients list', async (c) => {
  await list(c);
  c.baseline = await counts(c);
});
add('An Operations user requests the first approval through the API', (c) =>
  apiApproval(c, actors.operations),
);
add(
  'A Supervising Principal with a name different from the named demo Supervising Principal requests the first approval through the API',
  (c) => apiApproval(c, { name: 'Other Principal', role: 'SUPERVISING_PRINCIPAL' }),
);
add('The named demo Supervising Principal requests the first approval again through the API', (c) =>
  apiApproval(c, actors.principal),
);
add(
  [
    'A Tax Operations reviewer requests the second approval through the API with document review confirmed',
    'A Tax Operations actor with a different name requests approval through the API with document review confirmed',
    'The Tax Operations reviewer requests the second approval again through the API',
  ],
  (c) => apiApproval(c, actors.tax),
);
add(
  'An Operations user requests the Tax Operations approval through the API with document review confirmed',
  (c) => apiApproval(c, actors.operations),
);
add(
  'An Advisor requests the Tax Operations approval through the API with document review confirmed',
  (c) => apiApproval(c, actors.advisor),
);
add(
  'A Tax Operations actor with the same name as the first reviewer requests the second approval through the API with document review confirmed',
  (c) => apiApproval(c, { ...actors.tax, name: actors.principal.name }),
);
add(
  'A Tax Operations reviewer with a different name requests approval through the API without confirming document review',
  (c) => apiApproval(c, actors.tax, false),
);
add('An Advisor requests another valid address change through the API', async (c) => {
  c.response = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: actors.advisor,
    proposedAddress: { ...proposed, line1: '100 Other Street' },
  });
  c.body = await c.response.json();
});
add(
  ['The API refuses the request', 'The API refuses the approval with an explanation'],
  async (c) => {
    c.assert(!c.response.ok() && !!c.body.error?.message, 'Expected refusal with explanation');
  },
);
for (const [text, re] of [
  ['that the first approval is missing', /principal|first/i],
  ['the reviewer must be different', /different/i],
  ['that document review must be confirmed', /confirm.*(document|review)/i],
  ['that it was already given', /already|effective/i],
])
  add(
    `The API refuses the approval and explains ${text} without including client personal data`,
    async (c) => {
      const m = c.body.error?.message || '';
      c.assert(!c.response.ok() && re.test(m), 'Wrong refusal explanation');
      c.assert(
        ![c.client.name, c.client.email, c.current.line1, c.proposed.line1].some((x) =>
          m.includes(x),
        ),
        'Refusal contains personal data',
      );
    },
  );
// The role explanation uses slightly different grammar.
add(
  'The API refuses the approval and explains the required role without including client personal data',
  async (c) => {
    const m = c.body.error?.message || '';
    c.assert(!c.response.ok() && /tax operations/i.test(m), 'Wrong role explanation');
    c.assert(
      ![c.client.name, c.client.email, c.current.line1].some((x) => m.includes(x)),
      'Personal data in refusal',
    );
  },
);
add('The API accepts the approval', async (c) => c.assert(c.response.ok(), 'Approval refused'));
add('The response shows the proposed address as effective', async (c) =>
  c.assert(
    JSON.stringify(c.body.client?.effectiveAddress) === JSON.stringify(c.proposed),
    'Wrong response address',
  ),
);
add('The client view still shows the same change status, addresses and history', async (c) => {
  const after = await profile(c);
  c.assert(JSON.stringify(after) === JSON.stringify(c.before), 'Client view changed');
  await open(c);
  await card(c).waitFor();
});
add('The client view still shows the effective address and the same change history', async (c) => {
  const after = await profile(c);
  c.assert(JSON.stringify(after) === JSON.stringify(c.before), 'Client view changed');
  await open(c);
  await addressCheck(c, c.proposed);
});
add(
  [
    'The change is waiting for the Supervising Principal',
    'The client view still shows the existing change waiting for the Supervising Principal',
  ],
  (c) => status(c, 'Supervising Principal'),
);
add(
  [
    'The change is waiting for Tax Operations',
    'The client view still shows the existing change waiting for Tax Operations',
  ],
  (c) => status(c, 'Tax Operations'),
);
add(
  'The client view shows the move still waiting and the current address still effective',
  async (c) => {
    await open(c);
    await addressCheck(c, c.current);
    await card(c).locator('.approval').waitFor();
    c.assert((await card(c).locator('.approval').count()) === 1, 'Not waiting');
  },
);
add(
  [
    'The client profile shows the new address as effective',
    'The mailing address card shows the proposed address as effective',
  ],
  (c) => addressCheck(c, c.proposed),
);
add('The mailing address card still shows the current address as effective', (c) =>
  addressCheck(c, c.current),
);
add('The change shows no approval steps or flagged documents', async (c) => {
  await progress(c).waitFor();
  const labels = await progress(c).locator('.step-label').allInnerTexts();
  c.assert(!labels.some((x) => /approval/i.test(x)), 'Unexpected approval step');
  c.assert((await card(c).locator('.doc-list li').count()) === 0, 'Unexpected flagged documents');
});
add(
  'The change shows the State tax residency certification and State withholding election form as flagged documents',
  async (c) => {
    const docs = card(c).locator('.doc-list li');
    await docs.first().waitFor();
    const texts = await docs.allInnerTexts();
    c.assert(
      texts.includes('State tax residency certification') &&
        texts.includes('State withholding election form'),
      'Flagged documents missing',
    );
  },
);
add('The pending note names the Supervising Principal', (c) =>
  checkText(c, mailing(c).locator('.pending-note'), /Supervising Principal/i, 'Wrong pending note'),
);
add('The pending note names Tax Operations', (c) =>
  checkText(c, mailing(c).locator('.pending-note'), /Tax Operations/i, 'Wrong pending note'),
);
add(
  'The progress shows Supervising Principal approval before Tax Operations approval',
  async (c) => {
    const x = await progress(c).locator('.step-label').allInnerTexts();
    c.assert(
      x.indexOf('Principal approval') >= 0 &&
        x.indexOf('Tax Operations approval') > x.indexOf('Principal approval'),
      'Wrong progress order',
    );
  },
);
add("The change history shows the approval with the reviewer's name, role and time", (c) =>
  historyApproval(c, 'Priya Shah', 'Supervising Principal'),
);
add("The change shows the Supervising Principal's approval", (c) =>
  historyApproval(c, 'Priya Shah', 'Supervising Principal'),
);
add(
  "The change history shows the Tax Operations approval with the reviewer's name, role and time and the document review confirmation",
  (c) => historyApproval(c, 'Jordan Lee', 'Tax Operations', true),
);
add('The change card shows Tax Operations as the next role', (c) =>
  checkText(c, card(c).locator('.approval'), /Tax Operations/i, 'Wrong next role'),
);
add('The change card says it is waiting for the Supervising Principal', (c) =>
  checkText(c, card(c).locator('.approval'), /Supervising Principal/i, 'Wrong next role'),
);
add('The reviewer cannot approve the change from the card', async (c) => {
  await card(c).waitFor();
  c.assert(
    (await card(c).getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
      0,
    'Approval available',
  );
});
add('The address change form is unavailable', async (c) => {
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.waitFor();
  c.assert((await f.locator('form').count()) === 0, 'Form available');
});
add('The Advisor sees that the existing change is waiting', (c) =>
  checkText(
    c,
    c.page.getByRole('region', { name: 'Change mailing address', exact: true }),
    /waiting/i,
    'No waiting note',
  ),
);
add(
  'The change shows the previous and proposed addresses, who requested the change and when it took effect',
  async (c) => {
    const t = await card(c).innerText();
    c.assert(
      [c.current.line1, c.proposed.line1, 'Alex Morgan'].every((x) => t.includes(x)),
      'Change details missing',
    );
    await history(c).getByText('Address effective', { exact: true }).waitFor();
    c.assert(
      !!(await history(c)
        .locator('li')
        .filter({ has: c.page.getByText('Address effective', { exact: true }) })
        .locator('time')
        .getAttribute('datetime')),
      'Effective time missing',
    );
  },
);
add('The change shows both approvals in order with reviewer name, role and time', async (c) => {
  const steps = progress(c).locator('li');
  const texts = await steps.allInnerTexts();
  const a = texts.findIndex((x) => x.includes('Principal approval')),
    b = texts.findIndex((x) => x.includes('Tax Operations approval'));
  c.assert(
    a >= 0 &&
      b > a &&
      /Priya Shah.*Supervising Principal/s.test(texts[a]) &&
      /Jordan Lee.*Tax Operations/s.test(texts[b]),
    'Approval progress missing',
  );
});
add('The change history shows both approvals in order', async (c) => {
  await historyApproval(c, 'Priya Shah', 'Supervising Principal');
  await historyApproval(c, 'Jordan Lee', 'Tax Operations');
  const texts = await history(c).locator('li').allInnerTexts();
  c.assert(
    texts.findIndex((x) => x.includes('Priya Shah') && x.includes('Approved')) <
      texts.findIndex((x) => x.includes('Jordan Lee') && x.includes('Approved')),
    'Wrong history order',
  );
});
add('The change card is no longer marked as waiting', async (c) => {
  await card(c).waitFor();
  c.assert((await card(c).locator('.approval').count()) === 0, 'Still waiting');
});
add('A user opens the application and selects Tax Operations in the Acting as picker', (c) =>
  open(c, 'Tax Operations', '/clients'),
);
add('The picker offers both Tax Operations and Operations as separate roles', async (c) => {
  const opts = await c.page
    .getByLabel('Acting as', { exact: true })
    .locator('option')
    .allTextContents();
  c.assert(opts.includes('Tax Operations') && opts.includes('Operations'), 'Roles missing');
});
add(
  'The top bar shows a fictional named Tax Operations reviewer distinct from the named demo Supervising Principal',
  (c) => checkText(c, c.page.locator('.topbar .user-name'), /^Jordan Lee$/, 'Wrong reviewer'),
);
add('No sign-in is required', async (c) => {
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  c.assert(
    await c.page.getByLabel('Acting as', { exact: true }).isVisible(),
    'Application unavailable',
  );
});
add(
  'A fictional applicant has a submitted account application waiting for Operations approval',
  async (c) => {
    c.applicationId = 'APP-1';
  },
);
add('An Operations user approves the application', async (c) => {
  c.response = await post(c, `/api/applications/${c.applicationId}/approve`, {
    actor: actors.operations,
  });
  c.body = await c.response.json();
  c.assert(c.response.ok(), 'Application approval failed');
});
add('The application shows that the account was opened', async (c) => {
  await open(c, 'Operations', `/applications/${c.applicationId}`);
  await c.page.locator('main').getByText('Account opened', { exact: true }).waitFor();
});
add('A caller requests the client list through the API', async (c) => {
  c.listResponse = await get(c, '/api/clients');
});
add('A caller requests the client list and the client profile through the API', async (c) => {
  c.listResponse = await get(c, '/api/clients');
  c.profileResponse = await profile(c);
});
add('Both clients have a pending change status', async (c) => {
  const rows = c.listResponse.clients;
  c.assert(
    [c.first.id, c.second.id].every((id) => !!rows.find((x) => x.id === id)?.pendingChangeStatus),
    'Missing pending status',
  );
});
add('The two pending statuses are distinguishable', async (c) => {
  const rows = c.listResponse.clients;
  c.assert(
    rows.find((x) => x.id === c.first.id)?.pendingChangeStatus !==
      rows.find((x) => x.id === c.second.id)?.pendingChangeStatus,
    'Statuses identical',
  );
});
add('The client has no pending change status in the list response', async (c) =>
  c.assert(
    !c.listResponse.clients.find((x) => x.id === c.id)?.pendingChangeStatus,
    'Still pending',
  ),
);
add('The client profile response still shows the change history', async (c) =>
  c.assert(
    c.profileResponse.addressChanges.find((x) => x.id === c.changeId)?.history.length > 0,
    'History missing',
  ),
);
for (const [name, field, delta] of [
  ['summary count is higher by one', 'summary', 1],
  ['subtitle count is higher by one', 'subtitle', 1],
  ['summary count stays the same', 'summary', 0],
  ['subtitle count stays the same', 'subtitle', 0],
  ['summary count is lower by one', 'summary', -1],
  ['subtitle count is lower by one', 'subtitle', -1],
  ['To approve count is higher by one', 'filter', 1],
  ['To approve count stays the same', 'filter', 0],
  ['To approve count is lower by one', 'filter', -1],
])
  add('The ' + name, async (c) => {
    const now = await counts(c);
    c.assert(now[field] === c.baseline[field] + delta, `${field} count incorrect`);
  });
add(
  'The summary note identifies the waiting principal approval as work for the current role',
  (c) => checkText(c, summary(c).locator('.stat-note'), /waiting for you/i, 'Wrong summary note'),
);
add(
  "The summary note identifies the waiting Tax Operations approval as another reviewer's work",
  (c) =>
    checkText(c, summary(c).locator('.stat-note'), /with.*Tax Operations/i, 'Wrong summary note'),
);
add(
  'The summary note identifies the waiting Tax Operations approval as work for the current role',
  (c) => checkText(c, summary(c).locator('.stat-note'), /waiting for you/i, 'Wrong summary note'),
);
add("The first client's address change column identifies the Supervising Principal as next", (c) =>
  checkText(
    c,
    row(c, c.first.id).getByRole('cell').nth(4),
    /Supervising Principal/i,
    'Wrong row status',
  ),
);
add("The second client's address change column identifies Tax Operations as next", (c) =>
  checkText(c, row(c, c.second.id).getByRole('cell').nth(4), /Tax Operations/i, 'Wrong row status'),
);
add("The third client's address change column shows no open change", (c) =>
  checkText(c, row(c, c.third.id).getByRole('cell').nth(4), /none open/i, 'Wrong row status'),
);
add('The list includes the first and second clients', async (c) => {
  await row(c, c.first.id).waitFor();
  await row(c, c.second.id).waitFor();
});
add('The list excludes the third client', async (c) => {
  await c.page.getByRole('table').waitFor();
  c.assert((await row(c, c.third.id).count()) === 0, 'Unexpected client');
});
add('The client is absent from the filtered list', async (c) => {
  await c.page.getByRole('group', { name: 'Show', exact: true }).waitFor();
  c.assert((await row(c, c.id).count()) === 0, 'Client still listed');
});
add("The client's change history remains visible on the client profile", async (c) => {
  await open(c, 'Tax Operations');
  await history(c).locator('li').first().waitFor();
});
export default entries;
