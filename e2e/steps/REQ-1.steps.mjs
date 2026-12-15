/* eslint-disable -- generated code */
const actors = {
  ADVISOR: 'Alex Morgan',
  SUPERVISING_PRINCIPAL: 'Priya Shah',
  TAX_OPERATIONS: 'Taylor Chen',
  OPERATIONS: 'Sam Rivera',
};
const actor = (role, name = actors[role]) => ({ role, name });
const old = { line1: '41 Nassau Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const proposed = { line1: '123 Test Avenue', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '456 Test Road', city: 'Princeton', state: 'NJ', postalCode: '08540' };
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const api = (c, path) => c.baseUrl + '/api' + path;
const get = async (c, path) => (await c.page.request.get(api(c, path))).json();
const post = async (c, path, data) => c.page.request.post(api(c, path), { data });
const view = (c) => get(c, '/clients/' + c.id);
const setup = async (c, stage, id = 'C-1001') => {
  c.id = id;
  c.original =
    id === 'C-1001'
      ? old
      : { line1: '500 Pine Street', city: 'Seattle', state: 'WA', postalCode: '98101' };
  c.newAddress = proposed;
  if (!stage) return;
  const r = await post(c, `/clients/${id}/address-changes`, {
    actor: actor('ADVISOR'),
    proposedAddress: proposed,
  });
  if (!r.ok()) throw new Error('Setup submission failed: ' + (await r.text()));
  c.change = (await r.json()).addressChanges[0].id;
  if (stage !== 'principal') {
    const p = await post(c, `/address-changes/${c.change}/approve`, {
      actor: actor('SUPERVISING_PRINCIPAL'),
    });
    if (!p.ok()) throw new Error('Setup principal approval failed: ' + (await p.text()));
  }
  if (stage === 'effective') {
    const t = await post(c, `/address-changes/${c.change}/approve`, {
      actor: actor('TAX_OPERATIONS'),
    });
    if (!t.ok()) throw new Error('Setup tax approval failed: ' + (await t.text()));
  }
};
const open = async (c, role = 'ADVISOR') => {
  await c.page.goto(c.baseUrl + '/clients/' + c.id);
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  await c.page
    .getByRole('heading', { name: c.id === 'C-1001' ? 'Jordan Lee' : 'Daniel Kim', exact: true })
    .waitFor();
};
const list = async (c, role = 'ADVISOR') => {
  await c.page.goto(c.baseUrl + '/clients');
  await c.page.getByLabel('Acting as', { exact: true }).selectOption(role);
  await c.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  await c.page.locator('.summary').waitFor();
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.change}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const checkText = async (c, loc, re, message) => {
  const text = await loc.innerText();
  c.assert(re.test(text), message + ': ' + text);
};
const addressCheck = async (c, a) =>
  checkText(
    c,
    c.page.getByTestId('effective-address'),
    new RegExp(fmt(a).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')),
    'Effective address',
  );
const submitUI = async (c, a) => {
  await open(c);
  const form = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await form.getByLabel('Street address', { exact: true }).fill(a.line1);
  await form.getByLabel('City', { exact: true }).fill(a.city);
  await form.getByLabel('State', { exact: true }).selectOption(a.state);
  await form.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  await form.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await form
    .getByRole('button', { name: 'Submit address change', exact: true })
    .waitFor({ state: 'hidden' })
    .catch(() => {});
  const v = await view(c);
  c.change = v.addressChanges[0].id;
  c.newAddress = a;
};
const approveUI = async (c, role) => {
  await open(c, role);
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await card(c)
    .getByRole('button', { name: 'Approve address change', exact: true })
    .waitFor({ state: 'hidden' });
};
const requestApproval = async (c, role, name) => {
  c.response = await post(c, `/address-changes/${c.change}/approve`, { actor: actor(role, name) });
  c.error = await c.response.json();
};
const snapshot = async (c) => {
  const v = await view(c);
  c.before = v.addressChanges.find((x) => x.id === c.change);
};
const entry = (patterns, run) => ({
  patterns: Array.isArray(patterns) ? patterns : [patterns],
  run,
});
const status = async (c, s) => {
  const v = c.result || (await view(c));
  c.assert(
    v.addressChanges.find((x) => x.id === c.change).status === s,
    'Unexpected change status',
  );
};
const approvalHistory = async (c, roles) => {
  const v = c.result || (await view(c));
  const h = v.addressChanges.find((x) => x.id === c.change).history;
  const approvals = h.filter((x) => x.action === 'Approved');
  c.assert(
    approvals.length === roles.length &&
      roles.every(
        (r, i) =>
          approvals[i].role === r &&
          approvals[i].actor === actors[r] &&
          !!approvals[i].at &&
          !isNaN(Date.parse(approvals[i].at)),
      ),
    'Approval history incorrect',
  );
};
const summary = (c) =>
  c.page
    .locator('.summary .stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const count = async (c) => {
  const x = c.page.locator('.segments .segment').nth(1).locator('.segment-count');
  return (await x.count()) ? Number(await x.innerText()) : 0;
};
const row = (c, name) =>
  c.page.getByRole('row').filter({ has: c.page.getByRole('link', { name, exact: true }) });
export default [
  entry(
    'A synthetic client has a current mailing address and no change waiting for approval',
    (c) => setup(c),
  ),
  entry('A synthetic client has an interstate move waiting for the Supervising Principal', (c) =>
    setup(c, 'principal'),
  ),
  entry(
    [
      'A synthetic client has an interstate move waiting for Tax Operations after Principal approval',
      'A synthetic client has an interstate move waiting for Tax Operations after approval by the named demo Supervising Principal',
    ],
    (c) => setup(c, 'tax'),
  ),
  entry(
    "A synthetic client's interstate move is effective after Principal and Tax Operations approvals",
    (c) => setup(c, 'effective'),
  ),
  entry(
    'Another synthetic client has an interstate move waiting for Tax Operations after Principal approval',
    async (c) => {
      const id = c.id,
        change = c.change,
        original = c.original;
      await setup(c, 'tax', 'C-1003');
      c.secondId = c.id;
      c.id = id;
      c.change = change;
      c.original = original;
    },
  ),
  entry('An Advisor submits a valid address in another state for the client', (c) =>
    submitUI(c, proposed),
  ),
  entry('An Advisor submits a valid different address in the same state', (c) => submitUI(c, same)),
  entry('The named demo Supervising Principal approves the move', (c) =>
    approveUI(c, 'SUPERVISING_PRINCIPAL'),
  ),
  entry(
    'The Tax Operations reviewer reviews the flagged documents and approves the change',
    async (c) => {
      await card(c).locator('.doc-list').waitFor();
      await approveUI(c, 'TAX_OPERATIONS');
    },
  ),
  entry(['The named demo Supervising Principal opens the client profile'], (c) =>
    open(c, 'SUPERVISING_PRINCIPAL'),
  ),
  entry('The named demo Tax Operations reviewer opens the client profile', (c) =>
    open(c, 'TAX_OPERATIONS'),
  ),
  entry('An Advisor opens the client profile', (c) => open(c)),
  entry(
    'A client profile with an interstate move waiting for Tax Operations is open while acting as Advisor',
    async (c) => {
      await setup(c, 'tax');
      await open(c);
    },
  ),
  entry(
    'An Advisor is viewing the address change form for a synthetic client with no change waiting for approval',
    async (c) => {
      await setup(c);
      await open(c);
    },
  ),
  entry("The Advisor selects a state different from the client's current state", (c) =>
    c.page
      .getByRole('region', { name: 'Change mailing address', exact: true })
      .getByLabel('State', { exact: true })
      .selectOption('NY'),
  ),
  entry('The application is open without sign-in', (c) => c.page.goto(c.baseUrl + '/clients')),
  entry(['An Advisor opens the Clients list', 'The Advisor opens the Clients list'], (c) =>
    list(c),
  ),
  entry(
    [
      'The Supervising Principal opens the Clients list',
      'The named demo Supervising Principal opens the Clients list',
    ],
    (c) => list(c, 'SUPERVISING_PRINCIPAL'),
  ),
  entry('The named demo Tax Operations reviewer opens the Clients list', (c) =>
    list(c, 'TAX_OPERATIONS'),
  ),
  entry(
    [
      'The Advisor selects the To approve filter',
      'The Supervising Principal selects the To approve filter',
    ],
    (c) => c.page.locator('.segments .segment').nth(1).click(),
  ),
  entry('The To approve count is shown on the Clients list', async (c) => {
    await list(c);
    c.baseline = await count(c);
  }),
  entry('The To approve count is higher by one', async (c) =>
    c.assert((await count(c)) === c.baseline + 1, 'Count should increase by one'),
  ),
  entry('The To approve count is unchanged', async (c) =>
    c.assert((await count(c)) === c.baseline, 'Count should remain unchanged'),
  ),
  entry('The user selects Tax Operations in the Acting as picker', (c) =>
    c.page.getByLabel('Acting as', { exact: true }).selectOption('TAX_OPERATIONS'),
  ),
  entry(
    'The user selects Supervising Principal in the Acting as picker and then selects Tax Operations',
    async (c) => {
      const picker = c.page.getByLabel('Acting as', { exact: true });
      await picker.selectOption('SUPERVISING_PRINCIPAL');
      c.principalName = await c.page.locator('.topbar .user-name').innerText();
      await picker.selectOption('TAX_OPERATIONS');
    },
  ),
  entry('The user reloads the page', (c) => c.page.reload()),
  entry(
    ['The picker shows Tax Operations as the acting role', 'Tax Operations is still selected'],
    async (c) =>
      c.assert(
        (await c.page.getByLabel('Acting as', { exact: true }).inputValue()) === 'TAX_OPERATIONS',
        'Tax Operations should be selected',
      ),
  ),
  entry(
    [
      'The top bar shows the named demo Tax Operations reviewer',
      'The same named demo reviewer is shown',
    ],
    (c) => checkText(c, c.page.locator('.topbar .user-name'), /Taylor Chen/i, 'Reviewer'),
  ),
  entry(
    'The Tax Operations reviewer has a different name from the Supervising Principal',
    async (c) =>
      c.assert(
        (await c.page.locator('.topbar .user-name').innerText()) !== c.principalName,
        'Reviewers must differ',
      ),
  ),
  entry('The picker also offers Operations as a separate role', async (c) =>
    c.assert(
      (await c.page
        .getByLabel('Acting as', { exact: true })
        .locator('option[value="OPERATIONS"]')
        .count()) === 1,
      'Operations option missing',
    ),
  ),
  entry(
    [
      'The Supervising Principal can approve the change',
      'The Tax Operations approval action is available without reloading',
    ],
    async (c) =>
      c.assert(
        await card(c)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .isEnabled(),
        'Approval unavailable',
      ),
  ),
  entry(
    [
      'The change is waiting for the Supervising Principal',
      'The change is still waiting for the Supervising Principal',
    ],
    (c) => status(c, 'PENDING_PRINCIPAL_APPROVAL'),
  ),
  entry(
    ['The change is waiting for Tax Operations', 'The change is still waiting for Tax Operations'],
    (c) => status(c, 'PENDING_TAX_OPERATIONS_APPROVAL'),
  ),
  entry(
    [
      'The current mailing address remains effective',
      'The original mailing address remains effective',
    ],
    async (c) => {
      const v = c.result || (await view(c));
      c.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(c.original),
        'Original address should remain effective',
      );
    },
  ),
  entry(
    [
      "The proposed address is the client's effective mailing address",
      "The new address is the client's effective mailing address",
      'The new mailing address remains effective',
    ],
    async (c) => {
      const v = c.result || (await view(c));
      c.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(c.newAddress),
        'New address should be effective',
      );
    },
  ),
  entry(
    [
      'The change flags the State tax residency certification and State withholding election form',
      'The change shows the State tax residency certification and State withholding election form',
    ],
    async (c) => {
      const docs = card(c).locator('.doc-list');
      await checkText(c, docs, /State tax residency certification/i, 'Certification');
      await checkText(c, docs, /State withholding election form/i, 'Withholding');
    },
  ),
  entry(
    [
      'The change history shows the earlier entries, previous address, proposed address and Advisor who entered the change',
      'The change history shows its existing entries',
      "The change history shows the Principal's approval",
      'The change history shows both approvals',
    ],
    async (c) => {
      await snapshot(c);
      const x = c.before;
      c.assert(
        x.history.length >= 2 &&
          JSON.stringify(x.previousAddress) === JSON.stringify(c.original) &&
          JSON.stringify(x.proposedAddress) === JSON.stringify(c.newAddress) &&
          x.requestedBy === actors.ADVISOR &&
          x.history[0].actor === actors.ADVISOR &&
          x.history[0].role === 'ADVISOR',
        'Earlier history or addresses missing',
      );
      if (x.status !== 'PENDING_PRINCIPAL_APPROVAL')
        await approvalHistory(
          c,
          x.status === 'EFFECTIVE'
            ? ['SUPERVISING_PRINCIPAL', 'TAX_OPERATIONS']
            : ['SUPERVISING_PRINCIPAL'],
        );
    },
  ),
  entry(
    "The history shows the Principal's approval after the earlier entries, with the approver's name, role and time",
    async (c) => {
      await approvalHistory(c, ['SUPERVISING_PRINCIPAL']);
      const v = await view(c);
      c.assert(
        JSON.stringify(v.addressChanges[0].history.slice(0, c.before.history.length)) ===
          JSON.stringify(c.before.history),
        'Earlier entries changed',
      );
    },
  ),
  entry(
    'The earlier entries, previous address, proposed address and Advisor who entered the change remain unchanged',
    async (c) => {
      const x = (await view(c)).addressChanges.find((x) => x.id === c.change);
      c.assert(
        JSON.stringify(x.history.slice(0, c.before.history.length)) ===
          JSON.stringify(c.before.history) &&
          JSON.stringify(x.previousAddress) === JSON.stringify(c.before.previousAddress) &&
          JSON.stringify(x.proposedAddress) === JSON.stringify(c.before.proposedAddress) &&
          x.requestedBy === c.before.requestedBy,
        'Earlier data changed',
      );
    },
  ),
  entry(
    "The history shows the Principal approval followed by the Tax Operations approval, each with the approver's name, role and time",
    (c) => approvalHistory(c, ['SUPERVISING_PRINCIPAL', 'TAX_OPERATIONS']),
  ),
  entry('The history shows when the address took effect', async (c) => {
    const h = (await view(c)).addressChanges[0].history;
    c.assert(
      h.some((x) => x.action === 'Address effective' && !!x.at && !isNaN(Date.parse(x.at))),
      'Effective time missing',
    );
  }),
  entry(
    ['The history shows no new approval', 'The history shows no additional approval'],
    async (c) =>
      c.assert(
        JSON.stringify(c.result.addressChanges.find((x) => x.id === c.change).history) ===
          JSON.stringify(c.before.history),
        'History changed after refusal',
      ),
  ),
  entry('An Advisor requests approval of the change through the API', (c) =>
    requestApproval(c, 'ADVISOR'),
  ),
  entry(
    'The named demo Supervising Principal requests approval of the change through the API',
    (c) => requestApproval(c, 'SUPERVISING_PRINCIPAL'),
  ),
  entry('An Operations user requests approval of the change through the API', (c) =>
    requestApproval(c, 'OPERATIONS'),
  ),
  entry(
    "A caller requests approval through the API using the Principal's name with the Tax Operations role",
    (c) => requestApproval(c, 'TAX_OPERATIONS', actors.SUPERVISING_PRINCIPAL),
  ),
  entry(
    'The named demo Tax Operations reviewer requests approval of the change through the API',
    (c) => requestApproval(c, 'TAX_OPERATIONS'),
  ),
  entry('A caller requests approval through the API with an unknown actor role', (c) =>
    requestApproval(c, 'UNKNOWN', 'Unknown'),
  ),
  entry(
    'An Advisor submits another valid address change for the client through the API',
    async (c) => {
      c.response = await post(c, `/clients/${c.id}/address-changes`, {
        actor: actor('ADVISOR'),
        proposedAddress: same,
      });
      c.error = await c.response.json();
    },
  ),
  entry(
    [
      'The API refuses the approval with a message explaining why',
      'The API refuses the submission with a message explaining why',
    ],
    async (c) =>
      c.assert(
        c.response.status() >= 400 && c.response.status() < 500 && !!c.error.error?.message,
        'Expected explanatory refusal',
      ),
  ),
  entry(
    'The API refuses the approval with a message explaining that a Supervising Principal is required',
    async (c) =>
      c.assert(
        c.response.status() >= 400 &&
          c.response.status() < 500 &&
          /Supervising Principal/i.test(c.error.error?.message || ''),
        'Expected Principal refusal',
      ),
  ),
  entry(
    'The API refuses the approval with a message explaining that Tax Operations is required',
    async (c) =>
      c.assert(
        c.response.status() >= 400 &&
          c.response.status() < 500 &&
          /Tax Operations/i.test(c.error.error?.message || ''),
        'Expected Tax Operations refusal',
      ),
  ),
  entry('The API rejects the request as invalid', async (c) =>
    c.assert(c.response.status() === 400, 'Expected invalid request'),
  ),
  entry('The refusal message contains no client personal data', async (c) => {
    const m = c.error.error?.message || '';
    const client = (await view(c)).client;
    c.assert(
      ![
        client.name,
        client.email,
        client.accountNumber,
        client.effectiveAddress.line1,
        proposed.line1,
      ].some((x) => m.includes(x)),
      'Personal data in refusal',
    );
  }),
  entry(
    [
      'The Advisor requests the client through the API',
      'The Supervising Principal requests the client through the API',
      'The Operations user requests the client through the API',
      'The caller requests the client through the API',
      'The Tax Operations reviewer requests the client through the API',
    ],
    async (c) => {
      c.result = await view(c);
    },
  ),
  entry('A caller requests the client list through the API', async (c) => {
    c.clients = (await get(c, '/clients')).clients;
  }),
  entry(
    "The client's entry indicates that the move is waiting for the Supervising Principal",
    async (c) =>
      c.assert(
        c.clients.find((x) => x.id === c.id)?.pendingChangeStatus === 'PENDING_PRINCIPAL_APPROVAL',
        'Principal status missing',
      ),
  ),
  entry("The client's entry indicates that the move is waiting for Tax Operations", async (c) =>
    c.assert(
      c.clients.find((x) => x.id === c.id)?.pendingChangeStatus ===
        'PENDING_TAX_OPERATIONS_APPROVAL',
      'Tax status missing',
    ),
  ),
  entry("The client's entry has no waiting change status", async (c) =>
    c.assert(
      !c.clients.find((x) => x.id === c.id)?.pendingChangeStatus,
      'Unexpected pending status',
    ),
  ),
  entry(
    'The hint says the move needs Supervising Principal approval followed by Tax Operations approval',
    (c) =>
      checkText(
        c,
        c.page.locator('.route-hint'),
        /Supervising Principal approval[\s\S]*Tax Operations approval/i,
        'Approval hint',
      ),
  ),
  entry('The hint identifies the Supervising Principal as the next reviewer', (c) =>
    checkText(
      c,
      c.page.locator('.route-hint'),
      /Supervising Principal is next/i,
      'Next reviewer hint',
    ),
  ),
  entry(
    'The change card shows Principal approval followed by Tax Operations approval as separate steps',
    async (c) => {
      const labels = await card(c).locator('.steps .step-label').allTextContents();
      c.assert(
        labels.indexOf('Principal approval') >= 0 &&
          labels.indexOf('Tax Operations approval') > labels.indexOf('Principal approval'),
        'Approval steps missing or out of order',
      );
    },
  ),
  entry('The Principal approval step is waiting for a person', async (c) =>
    c.assert(
      (await card(c).locator('.steps li[aria-current="step"] .step-label').innerText()) ===
        'Principal approval',
      'Principal step not current',
    ),
  ),
  entry('The Tax Operations approval step is waiting for a person', async (c) =>
    c.assert(
      (await card(c).locator('.steps li[aria-current="step"] .step-label').innerText()) ===
        'Tax Operations approval',
      'Tax step not current',
    ),
  ),
  entry(
    'The pending-approval locked note names the Supervising Principal as the next reviewer',
    (c) =>
      checkText(
        c,
        card(c).locator('.approval'),
        /Waiting for Supervising Principal/i,
        'Locked note',
      ),
  ),
  entry('The pending-approval locked note names Tax Operations as the next reviewer', (c) =>
    checkText(c, card(c).locator('.approval'), /Waiting for Tax Operations/i, 'Locked note'),
  ),
  entry('The change card has no approval step', async (c) => {
    const labels = await card(c).locator('.steps .step-label').allTextContents();
    c.assert(
      !labels.includes('Principal approval') && !labels.includes('Tax Operations approval'),
      'Unexpected approval steps',
    );
  }),
  entry("The first client's row says it is waiting for the Supervising Principal", (c) =>
    checkText(
      c,
      row(c, 'Jordan Lee').locator('.badge'),
      /Waiting for Supervising Principal/i,
      'First row status',
    ),
  ),
  entry("The second client's row says it is waiting for Tax Operations", (c) =>
    checkText(
      c,
      row(c, 'Daniel Kim').locator('.badge'),
      /Waiting for Tax Operations/i,
      'Second row status',
    ),
  ),
  entry('Both clients are included in the filtered list', async (c) => {
    await row(c, 'Jordan Lee').waitFor();
    await row(c, 'Daniel Kim').waitFor();
  }),
  entry("The client's row is included and says it is waiting for Tax Operations", (c) =>
    checkText(
      c,
      row(c, 'Jordan Lee').locator('.badge'),
      /Waiting for Tax Operations/i,
      'Row status',
    ),
  ),
  entry(
    'The summary and subtitle count moves waiting at either stage as address changes to approve',
    async (c) => {
      const n = 2;
      c.assert(Number(await summary(c).locator('.figure').innerText()) === n, 'Summary count');
      await checkText(
        c,
        c.page.locator('.page-hd .subtitle'),
        new RegExp(`\\b${n} address changes?`, 'i'),
        'Subtitle count',
      );
    },
  ),
  entry(
    'The summary and subtitle make clear how many moves are waiting for the Supervising Principal and how many are waiting for Tax Operations',
    async (c) => {
      for (const loc of [summary(c).locator('.stat-note'), c.page.locator('.page-hd .subtitle')]) {
        await checkText(c, loc, /1 waiting for Supervising Principal/i, 'Principal breakdown');
        await checkText(c, loc, /1 waiting for Tax Operations/i, 'Tax breakdown');
      }
    },
  ),
  entry(
    [
      'The waiting-for-you note applies to the moves waiting for the Supervising Principal',
      'The waiting-for-you note applies to the moves waiting for Tax Operations',
    ],
    async (c) => {
      await checkText(c, summary(c).locator('.stat-note'), /1 waiting for you/i, 'Waiting for you');
    },
  ),
  entry('The mailing address card shows the original address', (c) => addressCheck(c, c.original)),
  entry('The mailing address card shows the new address', (c) => addressCheck(c, c.newAddress)),
  entry('The card says the change is waiting for the Supervising Principal', (c) =>
    checkText(
      c,
      c.page.getByRole('region', { name: 'Mailing address', exact: true }).locator('.pending-note'),
      /waiting for Supervising Principal/i,
      'Pending note',
    ),
  ),
  entry('The card says the change is waiting for Tax Operations', (c) =>
    checkText(
      c,
      c.page.getByRole('region', { name: 'Mailing address', exact: true }).locator('.pending-note'),
      /waiting for Tax Operations/i,
      'Pending note',
    ),
  ),
  entry('The address change card shows the old and new addresses', async (c) => {
    await checkText(
      c,
      card(c).locator('.diff-was dd'),
      /41 Nassau Street.*Princeton.*NJ.*08542/i,
      'Old address',
    );
    await checkText(
      c,
      card(c).locator('.diff-new dd'),
      /123 Test Avenue.*New York.*NY.*10001/i,
      'New address',
    );
  }),
  entry(
    'The history shows both approval records in order and the time the change took effect',
    async (c) => {
      const items = history(c).locator('.timeline > li');
      const texts = await items.allTextContents();
      const p = texts.findIndex(
        (x) => /Approved/.test(x) && /Priya Shah.*Supervising Principal/.test(x),
      );
      const t = texts.findIndex((x) => /Approved/.test(x) && /Taylor Chen.*Tax Operations/.test(x));
      const e = texts.findIndex((x) => /Address effective/.test(x));
      c.assert(
        p >= 0 &&
          t > p &&
          e > t &&
          (await items.nth(p).locator('time[datetime]').count()) === 1 &&
          (await items.nth(t).locator('time[datetime]').count()) === 1 &&
          (await items.nth(e).locator('time[datetime]').count()) === 1,
        'History order or times incorrect',
      );
    },
  ),
];
