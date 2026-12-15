/* eslint-disable -- generated code */
const advisor = { name: 'Alex Morgan', role: 'ADVISOR' };
const principal = { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' };
const tax = { name: 'Taylor Chen', role: 'TAX_OPERATIONS' };
const ops = { name: 'Sam Rivera', role: 'OPERATIONS' };
const proposed = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '20 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const url = (c, p) => c.baseUrl + p;
const get = async (c, p) => (await c.page.request.get(url(c, p))).json();
const post = async (c, p, data) => {
  c.response = await c.page.request.post(url(c, p), { data });
  c.body = await c.response.json();
  return c.body;
};
const view = (c) => get(c, '/api/clients/C-1001');
const setup = async (c) => {
  c.clientId = 'C-1001';
  c.old = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
  c.proposed = proposed;
};
const propose = async (c, address = proposed) => {
  c.proposed = address;
  const b = await post(c, '/api/clients/C-1001/address-changes', {
    actor: advisor,
    proposedAddress: address,
  });
  c.changeId = b.addressChanges?.[0]?.id;
};
const approve = (c, actor, documentsReviewed = false) =>
  post(c, `/api/address-changes/${c.changeId}/approve`, { actor, documentsReviewed });
const pending = async (c) => {
  await setup(c);
  await propose(c);
};
const taxPending = async (c) => {
  await pending(c);
  await approve(c, principal);
};
const open = async (c, role = 'ADVISOR', path = '/clients/C-1001') => {
  await c.page.goto(url(c, path));
  await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption(role);
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const address = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const row = (c) =>
  c.page
    .getByRole('row')
    .filter({ has: c.page.getByRole('link', { name: 'Jordan Lee', exact: true }) });
const summary = (c) =>
  c.page
    .locator('.stat')
    .filter({ has: c.page.locator('dt').getByText('Address changes to approve', { exact: true }) });
const textCheck = async (c, loc, re, message) => {
  const t = await loc.innerText();
  c.assert(re.test(t), message || `Expected ${re}, got ${t}`);
};
const status = async (c, re) => textCheck(c, card(c).locator('.badge'), re, 'Wrong change status');
const openChange = async (c, role) => open(c, role);
const refresh = async (c) => {
  await c.page.reload();
  await card(c).waitFor();
};
const uiApprove = async (c, role, confirm = false) => {
  await openChange(c, role);
  if (confirm)
    await card(c)
      .getByRole('checkbox', {
        name: 'I confirm that I have reviewed the tax documents',
        exact: true,
      })
      .check();
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
};
const counts = async (c) => {
  const a = Number(await summary(c).locator('.figure').innerText());
  const s = c.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ });
  const n = await s.locator('.segment-count').count();
  return [a, n ? Number(await s.locator('.segment-count').innerText()) : 0];
};
const list = async (c, role = 'ADVISOR') => open(c, role, '/clients');
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
export default [
  entry('The application is open without signing in', (c) => open(c)),
  entry('The user opens the Acting as role picker', async (c) => {
    await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).click();
  }),
  entry(
    'Tax Operations is offered separately from Operations and Supervising Principal',
    async (c) => {
      const opts = await c.page
        .getByRole('combobox', { name: 'Acting as', exact: true })
        .locator('option')
        .allTextContents();
      for (const x of ['Tax Operations', 'Operations', 'Supervising Principal'])
        c.assert(opts.includes(x), `Missing role ${x}`);
    },
  ),
  entry('The user selects Tax Operations', (c) =>
    c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption('TAX_OPERATIONS'),
  ),
  entry('The top bar shows the named Tax Operations reviewer', (c) =>
    textCheck(c, c.page.locator('.topbar .user-name'), /Taylor Chen/),
  ),
  entry(
    'The reviewer is different from the named Supervising Principal and Operations user',
    async (c) => {
      const names = [];
      for (const r of ['TAX_OPERATIONS', 'SUPERVISING_PRINCIPAL', 'OPERATIONS']) {
        await c.page.getByRole('combobox', { name: 'Acting as', exact: true }).selectOption(r);
        names.push(await c.page.locator('.topbar .user-name').innerText());
      }
      c.assert(names[0] !== names[1] && names[0] !== names[2], 'Reviewers must differ');
    },
  ),
  entry('An account application is awaiting Operations approval', async (c) => {
    c.appId = 'APP-1';
  }),
  entry('A Tax Operations user requests approval through the API', (c) =>
    post(c, `/api/applications/${c.appId}/approve`, { actor: tax }),
  ),
  entry('The API refuses the approval with a message naming Operations', (c) => {
    c.assert(
      !c.response.ok() && /operations/i.test(c.body.error?.message || ''),
      'Expected Operations refusal',
    );
  }),
  entry('The application remains awaiting approval', async (c) => {
    const b = await get(c, `/api/applications/${c.appId}`);
    c.assert(b.application.status === 'SUBMITTED', 'Application should remain submitted');
  }),
  entry('An Operations user approves the application', (c) =>
    post(c, `/api/applications/${c.appId}/approve`, { actor: ops }),
  ),
  entry('The application shows that the account is opened', async (c) => {
    await c.page.goto(url(c, `/applications/${c.appId}`));
    await textCheck(c, c.page.locator('.badge'), /account opened/i);
  }),
  entry(
    [
      'A client has a move awaiting Supervising Principal approval',
      'Pending moves on the Clients page are waiting for Supervising Principal approval',
    ],
    pending,
  ),
  entry(
    [
      'A client has a move awaiting Tax Operations approval after the named Supervising Principal approved it',
      'Pending moves on the Clients page are waiting for Tax Operations approval',
    ],
    taxPending,
  ),
  entry('A move has become effective after both reviewers approved it', async (c) => {
    await taxPending(c);
    await approve(c, tax, true);
  }),
  entry('A client has a current mailing address and no pending address change', setup),
  entry('A caller requests approval through the API with an unknown actor role', (c) =>
    approve(c, { name: 'Unknown', role: 'UNKNOWN' }),
  ),
  entry('A caller requests approval through the API with an empty actor name', (c) =>
    approve(c, { name: '', role: 'SUPERVISING_PRINCIPAL' }),
  ),
  entry('The API rejects the request', (c) => c.assert(!c.response.ok(), 'Expected rejection')),
  entry('An Advisor submits a valid address in another state', async (c) => {
    await propose(c);
    await open(c);
  }),
  entry('An Advisor submits a different valid address in the same state', async (c) => {
    await propose(c, same);
    await open(c);
  }),
  entry('The change shows that it is awaiting Supervising Principal approval', (c) =>
    status(c, /awaiting supervising principal approval/i),
  ),
  entry(
    'The change flags the state tax residency certification and the state withholding election form',
    async (c) => {
      const docs = card(c).locator('.doc-list');
      await textCheck(c, docs, /state tax residency certification/i);
      await textCheck(c, docs, /state withholding election form/i);
    },
  ),
  entry(
    'The change shows the state tax residency certification and the state withholding election form',
    async (c) => {
      const docs = card(c).locator('.doc-list');
      await textCheck(c, docs, /state tax residency certification/i);
      await textCheck(c, docs, /state withholding election form/i);
    },
  ),
  entry("The client's current mailing address remains in effect", (c) =>
    textCheck(
      c,
      address(c).getByTestId('effective-address'),
      /41 Nassau Street.*Princeton.*NJ.*08542/i,
    ),
  ),
  entry('The change history and current mailing address are shown', async (c) => {
    await open(c);
    c.beforeHistory = await history(c).locator('li').allTextContents();
    c.beforeAddress = await address(c).getByTestId('effective-address').innerText();
  }),
  entry('The named Supervising Principal approves the move', (c) =>
    uiApprove(c, 'SUPERVISING_PRINCIPAL'),
  ),
  entry('The change shows that it is awaiting Tax Operations approval', (c) =>
    status(c, /awaiting tax operations approval/i),
  ),
  entry(
    "The history shows the Supervising Principal's approval with name, role and approval time",
    async (c) => {
      const item = history(c)
        .locator('li')
        .filter({ has: c.page.getByText('Approved', { exact: true }) })
        .first();
      await textCheck(c, item, /Priya Shah.*Supervising Principal/is);
      c.assert(!!(await item.locator('time').getAttribute('datetime')), 'Missing approval time');
    },
  ),
  entry('The earlier history entries remain visible', async (c) => {
    const now = await history(c).locator('li').allTextContents();
    c.assert(
      c.beforeHistory.every((x, i) => now[i] === x),
      'Earlier history changed',
    );
  }),
  entry('The confirmation notice says the move now waits for Tax Operations', (c) =>
    textCheck(c, c.page.locator('.notice').first(), /waits for Tax Operations/i),
  ),
  entry('The named Tax Operations reviewer opens the change', (c) =>
    openChange(c, 'TAX_OPERATIONS'),
  ),
  entry('The reviewer can confirm that the documents were reviewed when approving', async (c) => {
    const checkbox = card(c).getByRole('checkbox', {
      name: 'I confirm that I have reviewed the tax documents',
      exact: true,
    });
    await checkbox.waitFor();
    c.assert(await checkbox.isEnabled(), 'Confirmation must be enabled');
  }),
  entry(
    [
      'The named Tax Operations reviewer confirms the documents were reviewed and approves the move',
      'The named Tax Operations reviewer confirms document review and approves the move',
    ],
    (c) => uiApprove(c, 'TAX_OPERATIONS', true),
  ),
  entry(
    [
      'The proposed mailing address is shown as effective',
      'The new mailing address is shown as effective immediately',
      'The mailing address card shows the new address',
    ],
    async (c) => {
      await textCheck(c, address(c).getByTestId('effective-address'), new RegExp(c.proposed.line1));
    },
  ),
  entry('The change shows the time the new address took effect', async (c) => {
    const item = history(c)
      .locator('li')
      .filter({ has: c.page.getByText('Address effective', { exact: true }) });
    c.assert(!!(await item.locator('time').getAttribute('datetime')), 'Missing effective time');
  }),
  entry(
    "The history shows both approvals in order with each reviewer's name, role and approval time",
    async (c) => {
      const items = history(c)
        .locator('li')
        .filter({ has: c.page.getByText('Approved', { exact: true }) });
      const n = await items.count();
      c.assert(n === 2, 'Expected two approvals');
      if (n >= 2) {
        await textCheck(c, items.nth(0), /Priya Shah.*Supervising Principal/is);
        await textCheck(c, items.nth(1), /Taylor Chen.*Tax Operations/is);
        for (let i = 0; i < 2; i++)
          c.assert(
            !!(await items.nth(i).locator('time').getAttribute('datetime')),
            'Missing approval time',
          );
      }
    },
  ),
  entry(
    'The change shows the previous address, the new address and the Advisor who requested it',
    async (c) => {
      await textCheck(c, card(c).locator('.diff-was'), /41 Nassau Street/);
      await textCheck(c, card(c).locator('.diff-new'), /10 Broadway/);
      await textCheck(c, card(c).locator('.meta').first(), /Alex Morgan/);
    },
  ),
  entry(
    'The named Tax Operations reviewer confirms the documents were reviewed and requests approval through the API',
    (c) => approve(c, tax, true),
  ),
  entry('The API accepts the approval', (c) =>
    c.assert(c.response.ok(), 'Expected approval accepted'),
  ),
  entry('The response shows the proposed address as effective', (c) =>
    c.assert(
      JSON.stringify(c.body.client?.effectiveAddress) === JSON.stringify(c.proposed),
      'Wrong effective address',
    ),
  ),
  entry(
    'The named Tax Operations reviewer attempts to approve without confirming document review',
    (c) => uiApprove(c, 'TAX_OPERATIONS'),
  ),
  entry('The approval is refused', (c) =>
    textCheck(c, card(c).locator('.approval .notice'), /review/i),
  ),
  entry('The change remains awaiting Tax Operations approval', async (c) => {
    await refresh(c);
    await status(c, /awaiting tax operations approval/i);
  }),
  entry('The change remains awaiting Supervising Principal approval', async (c) => {
    await refresh(c);
    await status(c, /awaiting supervising principal approval/i);
  }),
  entry('The change remains effective', async (c) => {
    await refresh(c);
    await status(c, /effective/i);
  }),
  entry('The current mailing address and change history remain unchanged', async (c) => {
    await refresh(c);
    c.assert(
      (await address(c).getByTestId('effective-address').innerText()) === c.beforeAddress,
      'Address changed',
    );
    c.assert(
      JSON.stringify(await history(c).locator('li').allTextContents()) ===
        JSON.stringify(c.beforeHistory),
      'History changed',
    );
  }),
  entry('The named Tax Operations reviewer attempts to approve the move through the API', (c) =>
    approve(c, tax, true),
  ),
  entry('An Operations user attempts to approve the move through the API', (c) =>
    approve(c, ops, true),
  ),
  entry(
    'A Supervising Principal other than the named reviewer attempts to approve the move through the API',
    (c) => approve(c, { name: 'Other Principal', role: principal.role }),
  ),
  entry(
    'A Tax Operations actor other than the named reviewer attempts to approve the move through the API with document review confirmed',
    (c) => approve(c, { name: 'Other Reviewer', role: tax.role }, true),
  ),
  entry(
    'The first approver attempts Tax Operations approval through the API with document review confirmed',
    (c) => approve(c, { name: principal.name, role: tax.role }, true),
  ),
  entry('The named Supervising Principal attempts to approve the move again through the API', (c) =>
    approve(c, principal),
  ),
  entry(
    'The named Tax Operations reviewer attempts to approve the move again through the API',
    (c) => approve(c, tax, true),
  ),
  entry('The API refuses the approval and explains why', (c) =>
    c.assert(!c.response.ok() && !!c.body.error?.message, 'Expected refusal with explanation'),
  ),
  entry('An Advisor opens the client page', (c) => open(c)),
  entry(
    'The address change form is locked with a note that the move is waiting for approval',
    async (c) => {
      const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await textCheck(c, form, /waiting for approval/i);
      c.assert(
        (await form.getByRole('button', { name: 'Submit address change', exact: true }).count()) ===
          0,
        'Form should be locked',
      );
    },
  ),
  entry('The Advisor submits another valid address change through the API', (c) =>
    post(c, '/api/clients/C-1001/address-changes', { actor: advisor, proposedAddress: same }),
  ),
  entry('The API refuses the new change', (c) => c.assert(!c.response.ok(), 'Expected refusal')),
  entry('The change has no approval step', async (c) => {
    const steps = card(c).getByRole('list', { name: 'Progress', exact: true });
    await steps.waitFor();
    c.assert(
      (await steps
        .locator('.step-label')
        .filter({ hasText: /approval/i })
        .count()) === 0,
      'Unexpected approval step',
    );
  }),
  entry('An Advisor selects a different state in the address change form', async (c) => {
    await open(c);
    await c.page.getByRole('combobox', { name: 'State', exact: true }).selectOption('NY');
  }),
  entry(
    'The hint says the move needs Supervising Principal approval followed by Tax Operations approval',
    (c) =>
      textCheck(
        c,
        c.page
          .getByRole('region', { name: 'Change mailing address', exact: true })
          .locator('.route-hint'),
        /Supervising Principal approval.*Tax Operations approval/is,
      ),
  ),
  entry('The named Supervising Principal opens the client page', (c) =>
    open(c, 'SUPERVISING_PRINCIPAL'),
  ),
  entry(
    [
      'The named Tax Operations reviewer opens the client page',
      'A Tax Operations user opens the client page',
    ],
    (c) => open(c, 'TAX_OPERATIONS'),
  ),
  entry('A Supervising Principal opens the client page', (c) => open(c, 'SUPERVISING_PRINCIPAL')),
  entry('The change card identifies Supervising Principal as the next approver', (c) =>
    status(c, /awaiting supervising principal approval/i),
  ),
  entry('The change card identifies Tax Operations as the next approver', (c) =>
    status(c, /awaiting tax operations approval/i),
  ),
  entry('The change card says the move is waiting for the Supervising Principal', (c) =>
    textCheck(c, card(c).locator('.approval'), /waiting for Supervising Principal/i),
  ),
  entry('The change card says the move is waiting for Tax Operations', (c) =>
    textCheck(c, card(c).locator('.approval'), /waiting for Tax Operations/i),
  ),
  entry('The card offers the approval action', async (c) => {
    await card(c).getByRole('button', { name: 'Approve address change', exact: true }).waitFor();
  }),
  entry('The approval action is not offered', async (c) => {
    await card(c).locator('.approval').waitFor();
    c.assert(
      (await card(c)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count()) === 0,
      'Unexpected approval action',
    );
  }),
  entry(
    [
      'The progress steps include Supervising Principal approval followed by Tax Operations approval',
      'The progress steps include both approvals',
    ],
    async (c) => {
      const labels = await card(c)
        .getByRole('list', { name: 'Progress', exact: true })
        .locator('.step-label')
        .allTextContents();
      c.assert(
        labels.indexOf('Supervising Principal approval') >= 0 &&
          labels.indexOf('Tax Operations approval') >
            labels.indexOf('Supervising Principal approval'),
        'Wrong progress order',
      );
    },
  ),
  entry('A caller requests the client list through the API', async (c) => {
    c.listBody = await get(c, '/api/clients');
  }),
  entry(
    "The client's pending change status identifies the Supervising Principal as the next approver",
    (c) =>
      c.assert(
        c.listBody.clients.find((x) => x.id === c.clientId)?.pendingChangeStatus ===
          'PENDING_PRINCIPAL_APPROVAL',
        'Wrong pending status',
      ),
  ),
  entry(
    'The named Supervising Principal approves the move and the caller requests the client list through the API',
    async (c) => {
      await approve(c, principal);
      c.listBody = await get(c, '/api/clients');
    },
  ),
  entry("The client's pending change status identifies Tax Operations as the next approver", (c) =>
    c.assert(
      c.listBody.clients.find((x) => x.id === c.clientId)?.pendingChangeStatus ===
        'PENDING_TAX_OPERATIONS_APPROVAL',
      'Wrong pending status',
    ),
  ),
  entry(
    'The named Tax Operations reviewer confirms document review and approves the move and the caller requests the client list through the API',
    async (c) => {
      await approve(c, tax, true);
      c.listBody = await get(c, '/api/clients');
    },
  ),
  entry('The client has no pending change status', (c) =>
    c.assert(
      !c.listBody.clients.find((x) => x.id === c.clientId)?.pendingChangeStatus,
      'Pending status remains',
    ),
  ),
  entry("The client's new mailing address is shown", (c) =>
    c.assert(
      JSON.stringify(c.listBody.clients.find((x) => x.id === c.clientId)?.effectiveAddress) ===
        JSON.stringify(c.proposed),
      'Wrong address',
    ),
  ),
  entry(
    'The Clients page shows the address changes to approve count and the To approve count',
    async (c) => {
      await list(c);
      c.baseline = await counts(c);
    },
  ),
  entry(
    'An Advisor submits a valid address in another state and opens the Clients page',
    async (c) => {
      await propose(c);
      await list(c);
    },
  ),
  entry('Both counts are higher by one', async (c) => {
    c.first = await counts(c);
    c.assert(
      c.first.every((n, i) => n === c.baseline[i] + 1),
      'Counts did not increase',
    );
  }),
  entry(
    'The named Supervising Principal approves the move and opens the Clients page',
    async (c) => {
      await approve(c, principal);
      await list(c, 'SUPERVISING_PRINCIPAL');
    },
  ),
  entry('Both counts remain unchanged from the first pending stage', async (c) => {
    c.second = await counts(c);
    c.assert(
      c.second.every((n, i) => n === c.first[i]),
      'Counts changed',
    );
  }),
  entry(
    'The named Tax Operations reviewer confirms document review and approves the move and opens the Clients page',
    async (c) => {
      await approve(c, tax, true);
      await list(c, 'TAX_OPERATIONS');
    },
  ),
  entry('Both counts are lower by one than at the second pending stage', async (c) => {
    const n = await counts(c);
    c.assert(
      n.every((x, i) => x === c.second[i] - 1),
      'Counts did not decrease',
    );
  }),
  entry('A Supervising Principal opens the Clients page and selects To approve', async (c) => {
    await list(c, 'SUPERVISING_PRINCIPAL');
    await c.page.getByRole('button', { name: /^To approve/ }).click();
  }),
  entry(
    [
      'A Tax Operations user opens the Clients page and selects To approve',
      'The Tax Operations reviewer opens the Clients page and selects To approve',
    ],
    async (c) => {
      await list(c, 'TAX_OPERATIONS');
      await c.page.getByRole('button', { name: /^To approve/ }).click();
    },
  ),
  entry('The client is in the filtered list', async (c) => {
    await row(c).waitFor();
  }),
  entry('The row says it is waiting for the Supervising Principal', (c) =>
    textCheck(c, row(c).locator('.badge'), /awaiting supervising principal approval/i),
  ),
  entry('The row says it is waiting for Tax Operations', (c) =>
    textCheck(c, row(c).locator('.badge'), /awaiting tax operations approval/i),
  ),
  entry('The row shows the current mailing address', (c) =>
    textCheck(c, row(c).locator('td').nth(3), /41 Nassau Street.*Princeton.*NJ/s),
  ),
  entry('The row shows the new mailing address', (c) =>
    textCheck(c, row(c).locator('td').nth(3), /10 Broadway.*New York.*NY/s),
  ),
  entry('The client is absent from the filtered list', async (c) => {
    await c.page.locator('.table-card').waitFor();
    c.assert((await row(c).count()) === 0, 'Client still in filtered list');
  }),
  entry('The Tax Operations reviewer returns to the full client list', (c) =>
    c.page
      .getByRole('group', { name: 'Show', exact: true })
      .getByRole('button', { name: 'All', exact: true })
      .click(),
  ),
  entry("The client's row has no pending marker", async (c) => {
    await row(c).waitFor();
    c.assert((await row(c).locator('.badge-flag').count()) === 0, 'Pending marker remains');
  }),
  entry('A Supervising Principal opens the Clients page', (c) => list(c, 'SUPERVISING_PRINCIPAL')),
  entry('A Tax Operations user opens the Clients page', (c) => list(c, 'TAX_OPERATIONS')),
  entry('The summary says the moves are waiting for the reviewer', (c) =>
    textCheck(c, summary(c).locator('.stat-note'), /waiting for you/i),
  ),
  entry('The summary says the moves are with the Supervising Principal', (c) =>
    textCheck(c, summary(c).locator('.stat-note'), /with Supervising Principal/i),
  ),
  entry('The summary says the moves are with Tax Operations', (c) =>
    textCheck(c, summary(c).locator('.stat-note'), /with Tax Operations/i),
  ),
  entry(
    [
      'The summary does not say they are waiting for the Tax Operations user',
      'The summary does not say they are waiting for the Supervising Principal',
    ],
    async (c) => {
      const note = await summary(c).locator('.stat-note').innerText();
      c.assert(!/waiting for you/i.test(note), 'Summary incorrectly says waiting for you');
    },
  ),
  entry(
    'The mailing address card shows the current address and says the move is waiting for the Supervising Principal',
    async (c) => {
      await textCheck(c, address(c).getByTestId('effective-address'), /41 Nassau Street/);
      await textCheck(c, address(c).locator('.pending-note'), /Supervising Principal/i);
    },
  ),
  entry(
    'The mailing address card still shows the current address and says the move is waiting for Tax Operations',
    async (c) => {
      await textCheck(c, address(c).getByTestId('effective-address'), /41 Nassau Street/);
      await textCheck(c, address(c).locator('.pending-note'), /Tax Operations/i);
    },
  ),
  entry('The pending marker remains visible', async (c) => {
    await card(c).locator('.badge-flag').waitFor();
  }),
  entry('The waiting note and pending marker are no longer shown', async (c) => {
    await address(c).waitFor();
    await card(c).waitFor();
    c.assert(
      (await address(c).locator('.pending-note').count()) === 0 &&
        (await card(c).locator('.badge-flag').count()) === 0,
      'Pending indicators remain',
    );
  }),
  entry('A user searches for that client in the global search palette', async (c) => {
    await open(c);
    await c.page.getByRole('button', { name: /^Search/ }).click();
    await c.page
      .getByRole('combobox', { name: 'Search clients and applications', exact: true })
      .fill('Jordan Lee');
  }),
  entry('The client result is marked as waiting for someone', async (c) => {
    const opt = c.page.getByRole('option', { name: /Jordan Lee/ });
    await opt.waitFor();
    c.assert((await opt.locator('.dot').count()) === 1, 'Missing waiting marker');
  }),
];
