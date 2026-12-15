/* eslint-disable -- generated code */
const actors = {
  Advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  'Supervising Principal': { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  Operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
  'Tax Operations': { name: 'Jordan Lee', role: 'TAX_OPERATIONS' },
};
const proposed = { line1: '123 Broadway', city: 'New York', state: 'NY', postalCode: '10001' };
const same = { line1: '99 Main Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const get = async (c, path) => (await c.page.request.get(c.baseUrl + path)).json();
const view = (c) => get(c, `/api/clients/${c.id}`);
const change = async (c) => (await view(c)).addressChanges.find((x) => x.id === c.changeId);
const post = (c, path, data) => c.page.request.post(c.baseUrl + path, { data });
const init = async (c, id = 'C-1001') => {
  c.id = id;
  const v = await view(c);
  c.old = v.client.effectiveAddress;
  c.clientName = v.client.name;
  c.proposed = proposed;
};
const make = async (c, address = proposed) => {
  const r = await post(c, `/api/clients/${c.id}/address-changes`, {
    actor: actors.Advisor,
    proposedAddress: address,
  });
  const v = await r.json();
  c.changeId = v.addressChanges[0].id;
  c.proposed = address;
};
const apiApprove = async (c, actor, confirmed = true) =>
  post(c, `/api/address-changes/${c.changeId}/approve`, { actor, taxReviewConfirmed: confirmed });
const setup = async (c, stage = 'principal', id = 'C-1001') => {
  await init(c, id);
  await make(c);
  if (stage === 'tax' || stage === 'effective')
    await apiApprove(c, actors['Supervising Principal']);
  if (stage === 'effective') await apiApprove(c, actors['Tax Operations']);
};
const role = async (c, name) =>
  c.page.getByLabel('Acting as', { exact: true }).selectOption({ label: name });
const open = async (c, name, list = false) => {
  await c.page.goto(c.baseUrl + (list ? '/clients' : `/clients/${c.id}`));
  await role(c, name);
};
const card = (c) =>
  c.page.getByRole('article', { name: `Address change ${c.changeId}`, exact: true });
const history = (c) => card(c).getByRole('region', { name: 'History', exact: true });
const steps = (c) => card(c).getByRole('list', { name: 'Progress', exact: true });
const address = (c) => c.page.getByRole('region', { name: 'Mailing address', exact: true });
const text = async (l) => l.innerText();
const has = async (c, l, re, msg) => c.assert(re.test(await text(l)), msg);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const snapshot = async (c) => {
  const v = await view(c);
  return {
    address: v.client.effectiveAddress,
    change: v.addressChanges.find((x) => x.id === c.changeId),
  };
};
const uiSubmit = async (c, a) => {
  await open(c, 'Advisor');
  const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
  await f.getByLabel('Street address', { exact: true }).fill(a.line1);
  await f.getByLabel('City', { exact: true }).fill(a.city);
  await f.getByLabel('State', { exact: true }).selectOption(a.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
  await f.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await c.page.getByRole('article').first().waitFor();
  const v = await view(c);
  c.changeId = v.addressChanges[0].id;
  c.proposed = a;
};
const uiApprove = async (c, r) => {
  await open(c, r);
  if (r === 'Tax Operations')
    await card(c)
      .getByRole('checkbox', {
        name: 'I confirm the review of the impact on state withholding and reporting',
        exact: true,
      })
      .check();
  await card(c).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await c.page.locator('.page > .notice').first().waitFor();
};
const row = (c, id = c.id) =>
  c.page
    .getByRole('row')
    .filter({
      has: c.page.getByRole('link', {
        name: id === 'C-1001' ? 'Jordan Lee' : 'Maria Gonzalez',
        exact: true,
      }),
    });
const summary = (c) =>
  c.page
    .locator('.stat')
    .filter({ has: c.page.getByText('Address changes to approve', { exact: true }) });
const subtitle = (c) => c.page.locator('.page-hd .subtitle');
const notice = (c) => c.page.locator('.page > .notice').first();
const toast = (c) => c.page.getByRole('status').locator('.toast');
const reg = (patterns, run) => ({ patterns, run });
export default [
  reg(['A fictional client has a current mailing address'], async (c) => init(c)),
  reg(
    [
      "A fictional client's move is waiting for the Supervising Principal",
      "One fictional client's move is waiting for the Supervising Principal",
      'The only pending move in the client list is waiting for the Supervising Principal',
    ],
    async (c) => setup(c),
  ),
  reg(
    [
      "A fictional client's move is waiting for Tax Operations after the Supervising Principal's approval",
      'The only pending move in the client list is waiting for Tax Operations',
    ],
    async (c) => setup(c, 'tax'),
  ),
  reg(
    [
      "Another fictional client's move is waiting for Tax Operations after the Supervising Principal's approval",
    ],
    async (c) => {
      c.firstId = c.id;
      await setup(c, 'tax', 'C-1002');
    },
  ),
  reg(
    ["A fictional client's move has been approved by both reviewers and is effective"],
    async (c) => setup(c, 'effective'),
  ),
  reg(['A fictional client has an effective same-state address change'], async (c) => {
    await init(c);
    await make(c, same);
  }),
  reg(['An Advisor submits a valid address in another state for the client'], async (c) =>
    uiSubmit(c, proposed),
  ),
  reg(
    ['An Advisor submits a different valid address in the same state for the client'],
    async (c) => uiSubmit(c, same),
  ),
  reg(['The named Supervising Principal demo reviewer approves the move'], async (c) =>
    uiApprove(c, 'Supervising Principal'),
  ),
  reg(
    [
      'The named Tax Operations demo reviewer reviews their impact on state withholding and reporting, confirms the review and approves the move',
      'The named Tax Operations demo reviewer confirms the tax review and approves the move',
    ],
    async (c) => uiApprove(c, 'Tax Operations'),
  ),
  reg(['An Operations user requests approval through the API'], async (c) => {
    c.before = await snapshot(c);
    c.response = await apiApprove(c, actors.Operations);
  }),
  reg(
    [
      'A Supervising Principal who is not the named demo reviewer requests approval through the API',
    ],
    async (c) => {
      c.before = await snapshot(c);
      c.response = await apiApprove(c, { name: 'Other Principal', role: 'SUPERVISING_PRINCIPAL' });
    },
  ),
  reg(
    ['The named Supervising Principal demo reviewer requests approval again through the API'],
    async (c) => {
      c.before = await snapshot(c);
      c.response = await apiApprove(c, actors['Supervising Principal']);
    },
  ),
  reg(
    [
      'The named Tax Operations demo reviewer requests approval through the API',
      'The named Tax Operations demo reviewer requests approval again through the API',
    ],
    async (c) => {
      c.before = await snapshot(c);
      c.response = await apiApprove(c, actors['Tax Operations']);
    },
  ),
  reg(
    [
      'A Tax Operations user who is not the named demo reviewer requests approval through the API with tax review confirmation',
    ],
    async (c) => {
      c.before = await snapshot(c);
      c.response = await apiApprove(c, { name: 'Other Reviewer', role: 'TAX_OPERATIONS' });
    },
  ),
  reg(['The approval is refused', 'The second address change is refused'], async (c) =>
    c.assert(c.response.status() >= 400, 'Request should be refused'),
  ),
  reg(
    ['The approval is refused and the refusal names Tax Operations as the required role'],
    async (c) => {
      c.assert(c.response.status() >= 400, 'Approval should be refused');
      c.assert(
        /Tax Operations/i.test(JSON.stringify(await c.response.json())),
        'Refusal should name Tax Operations',
      );
    },
  ),
  reg(['The address, move status and change history remain unchanged'], async (c) => {
    const now = await snapshot(c);
    c.assert(eq(now, c.before), 'Address, status and history must remain unchanged');
  }),
  reg(['The move is pending with the Supervising Principal as the next reviewer'], async (c) =>
    c.assert(
      (await change(c)).status === 'PENDING_PRINCIPAL_APPROVAL',
      'Expected principal review',
    ),
  ),
  reg(['The move is waiting for Tax Operations'], async (c) =>
    c.assert((await change(c)).status === 'PENDING_TAX_APPROVAL', 'Expected tax review'),
  ),
  reg(["The client's current mailing address remains in effect"], async (c) =>
    c.assert(
      eq((await view(c)).client.effectiveAddress, c.old),
      'Current address must remain effective',
    ),
  ),
  reg(
    ['The proposed address becomes effective', 'The new address becomes effective immediately'],
    async (c) =>
      c.assert(
        eq((await view(c)).client.effectiveAddress, c.proposed),
        'New address must be effective',
      ),
  ),
  reg(
    [
      'The State tax residency certification and State withholding election form are flagged for review',
    ],
    async (c) => {
      const d = (await change(c)).flaggedDocuments;
      c.assert(
        d.includes('State tax residency certification') &&
          d.includes('State withholding election form'),
        'Both tax documents should be flagged',
      );
    },
  ),
  reg(
    [
      'The reviewer can see the State tax residency certification and State withholding election form flagged for review',
    ],
    async (c) => {
      await has(
        c,
        card(c).locator('.docs'),
        /State tax residency certification/i,
        'Certification missing',
      );
      await has(
        c,
        card(c).locator('.docs'),
        /State withholding election form/i,
        'Election missing',
      );
    },
  ),
  reg(
    [
      "The change history records the reviewer's name, role and approval time",
      'The second approval is recorded',
      "The change history shows both approvals with each reviewer's name, role and approval time",
    ],
    async (c) => {
      const h = (await change(c)).history;
      const roles = h.filter((x) => x.action === 'Approved');
      const required =
        (await change(c)).status === 'EFFECTIVE'
          ? ['SUPERVISING_PRINCIPAL', 'TAX_OPERATIONS']
          : ['SUPERVISING_PRINCIPAL'];
      for (const r of required)
        c.assert(
          roles.some(
            (x) =>
              x.role === r &&
              x.actor === Object.values(actors).find((a) => a.role === r).name &&
              !!x.at,
          ),
          `Missing approval ${r}`,
        );
    },
  ),
  reg(['The change history contains the original request and earlier entries'], async (c) => {
    c.historyBefore = (await change(c)).history;
    c.assert(
      c.historyBefore.some((x) => /requested/i.test(x.action)),
      'Request missing',
    );
  }),
  reg(['The original request and earlier history entries remain unchanged'], async (c) =>
    c.assert(
      eq((await change(c)).history.slice(0, c.historyBefore.length), c.historyBefore),
      'Earlier history changed',
    ),
  ),
  reg(
    [
      'The change retains the old and proposed addresses, who made the change and when it took effect',
    ],
    async (c) => {
      const x = await change(c);
      c.assert(
        eq(x.previousAddress, c.old) &&
          eq(x.proposedAddress, c.proposed) &&
          !!x.requestedBy &&
          x.history.some((e) => e.action === 'Address effective' && !!e.at),
        'Change details missing',
      );
    },
  ),
  reg(['The application is open'], async (c) => c.page.goto(c.baseUrl)),
  reg(['A user opens the acting role picker'], async (c) =>
    c.page.getByLabel('Acting as', { exact: true }).focus(),
  ),
  reg(['Tax Operations and Operations are offered as separate roles'], async (c) => {
    const s = c.page.getByLabel('Acting as', { exact: true });
    c.assert(
      (await s.getByRole('option', { name: 'Tax Operations', exact: true }).count()) === 1 &&
        (await s.getByRole('option', { name: 'Operations', exact: true }).count()) === 1,
      'Roles must be separate',
    );
  }),
  reg(
    ['The user selects Tax Operations', 'The user changes the acting role to Tax Operations'],
    async (c) => role(c, 'Tax Operations'),
  ),
  reg(['The user changes the acting role to Supervising Principal'], async (c) =>
    role(c, 'Supervising Principal'),
  ),
  reg(['The top bar shows its fixed fictional demo reviewer name'], async (c) => {
    c.taxName = await text(c.page.locator('.topbar .user-name'));
    c.assert(c.taxName === 'Jordan Lee', 'Wrong tax reviewer');
  }),
  reg(
    ['That name differs from the Supervising Principal and Operations demo user names'],
    async (c) => {
      await role(c, 'Supervising Principal');
      const a = await text(c.page.locator('.topbar .user-name'));
      await role(c, 'Operations');
      const b = await text(c.page.locator('.topbar .user-name'));
      c.assert(c.taxName !== a && c.taxName !== b, 'Demo names should differ');
    },
  ),
  reg(['The user selects another role and then selects Tax Operations again'], async (c) => {
    await role(c, 'Advisor');
    await role(c, 'Tax Operations');
  }),
  reg(['The top bar shows the same Tax Operations demo reviewer name'], async (c) =>
    c.assert((await text(c.page.locator('.topbar .user-name'))) === c.taxName, 'Tax name changed'),
  ),
  reg(
    [
      "The named Tax Operations demo reviewer opens the client's move",
      'A Tax Operations user opens the client page',
      'The Tax Operations user opens the client page',
    ],
    async (c) => open(c, 'Tax Operations'),
  ),
  reg(["An Operations user opens the client's move"], async (c) => open(c, 'Operations')),
  reg(['An Advisor opens the client page', 'The Advisor opens the client page'], async (c) =>
    open(c, 'Advisor'),
  ),
  reg(['A Supervising Principal opens the client page'], async (c) =>
    open(c, 'Supervising Principal'),
  ),
  reg(['An Advisor opens the client list'], async (c) => open(c, 'Advisor', true)),
  reg(['A Supervising Principal opens the client list'], async (c) =>
    open(c, 'Supervising Principal', true),
  ),
  reg(['A Tax Operations user opens the client list'], async (c) =>
    open(c, 'Tax Operations', true),
  ),
  reg(
    [
      'The named Tax Operations demo reviewer attempts to approve without confirming the tax review',
    ],
    async (c) => {
      await open(c, 'Tax Operations');
      c.before = await snapshot(c);
    },
  ),
  reg(
    ['The approval is unavailable and the page explains that the review must be confirmed'],
    async (c) => {
      c.assert(
        await card(c)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .isDisabled(),
        'Approval must be disabled',
      );
      await has(
        c,
        card(c).locator('.approval'),
        /confirm.*(tax )?review/i,
        'Confirmation explanation missing',
      );
    },
  ),
  reg(
    ["The move remains pending and the client's current mailing address remains in effect"],
    async (c) => {
      c.assert(
        (await change(c)).status === 'PENDING_TAX_APPROVAL' &&
          eq((await view(c)).client.effectiveAddress, c.old),
        'Move should remain pending',
      );
    },
  ),
  reg(
    [
      'The page explains why approval is unavailable',
      'The page explains why approval is unavailable to the Operations user',
    ],
    async (c) => {
      await has(
        c,
        card(c),
        /waiting for|already effective/i,
        'Approval unavailability explanation missing',
      );
    },
  ),
  reg(
    ['The address change form is locked with a note that a change is waiting for approval'],
    async (c) => {
      const f = c.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await has(c, f, /waiting for approval/i, 'Locked note missing');
      c.assert(
        (await f.getByRole('button', { name: 'Submit address change', exact: true }).count()) === 0,
        'Form must be locked',
      );
    },
  ),
  reg(['The Advisor requests another address change through the API'], async (c) => {
    c.response = await post(c, `/api/clients/${c.id}/address-changes`, {
      actor: actors.Advisor,
      proposedAddress: same,
    });
  }),
  ...['Supervising Principal', 'Tax Operations'].flatMap((r) => [
    reg(
      [
        `The change card and its steps show ${r === 'Supervising Principal' ? 'the ' : ''}${r} as the next reviewer`,
      ],
      async (c) => {
        await has(c, card(c), new RegExp(r, 'i'), 'Card reviewer missing');
        await has(
          c,
          steps(c).locator('[aria-current="step"]'),
          new RegExp(r === 'Supervising Principal' ? 'Principal' : r, 'i'),
          'Steps reviewer missing',
        );
      },
    ),
    reg(
      [
        `The confirmation notice and toast show ${r === 'Supervising Principal' ? 'the ' : ''}${r} as the next reviewer`,
      ],
      async (c) => {
        await has(c, notice(c), new RegExp(r, 'i'), 'Notice reviewer missing');
        await has(c, toast(c), new RegExp(r, 'i'), 'Toast reviewer missing');
      },
    ),
  ]),
  reg(
    ['The card, steps, notice and toast do not say that the proposed address is effective'],
    async (c) => {
      for (const l of [card(c), steps(c), notice(c), toast(c)])
        c.assert(
          !/new address is effective|proposed address is effective/i.test(await text(l)),
          'Must not say new address is effective',
        );
    },
  ),
  reg(['The current approval step is described as needing the user'], async (c) =>
    has(
      c,
      steps(c).locator('[aria-current="step"]'),
      /needs you/i,
      'Current step should need user',
    ),
  ),
  reg(['The current approval step is not described as needing the user'], async (c) =>
    c.assert(
      !/needs you/i.test(await text(steps(c).locator('[aria-current="step"]'))),
      'Current step should not need user',
    ),
  ),
  reg(['The change requires no approval and has no flagged documents'], async (c) => {
    const x = await change(c);
    c.assert(
      x.status === 'EFFECTIVE' && !x.changesState && x.flaggedDocuments.length === 0,
      'Same state change must require no review',
    );
  }),
  reg(['The change does not appear as pending'], async (c) =>
    c.assert(
      !(await get(c, '/api/clients')).clients.find((x) => x.id === c.id).pendingChangeStatus,
      'Should not be pending',
    ),
  ),
  reg(['A caller requests the client list through the API'], async (c) => {
    c.list = await get(c, '/api/clients');
  }),
  reg(["The client's entry reports a pending status for the Supervising Principal"], async (c) =>
    c.assert(
      c.list.clients.find((x) => x.id === c.id).pendingChangeStatus ===
        'PENDING_PRINCIPAL_APPROVAL',
      'Expected principal status',
    ),
  ),
  reg(["The client's entry reports a pending status for Tax Operations"], async (c) =>
    c.assert(
      c.list.clients.find((x) => x.id === c.id).pendingChangeStatus === 'PENDING_TAX_APPROVAL',
      'Expected tax status',
    ),
  ),
  reg(["The client's entry reports no pending status"], async (c) =>
    c.assert(
      !c.list.clients.find((x) => x.id === c.id).pendingChangeStatus,
      'Expected no pending status',
    ),
  ),
  reg(['Both moves are included in the address changes to approve count'], async (c) =>
    c.assert(Number(await text(summary(c).locator('.figure'))) === 2, 'Both moves should count'),
  ),
  reg(['The move is no longer included in the address changes to approve count'], async (c) =>
    c.assert(
      Number(await text(summary(c).locator('.figure'))) === 0,
      'Completed move should not count',
    ),
  ),
  reg(
    [
      'The Advisor selects the To approve filter',
      'The Tax Operations user selects the To approve filter',
    ],
    async (c) =>
      c.page
        .getByRole('group', { name: 'Show', exact: true })
        .getByRole('button', { name: /^To approve/ })
        .click(),
  ),
  reg(['Both clients appear in the filtered list'], async (c) => {
    c.assert(
      (await row(c, 'C-1001').isVisible()) && (await row(c, 'C-1002').isVisible()),
      'Both clients should appear',
    );
  }),
  reg(["Each client's row identifies its next reviewer"], async (c) => {
    await has(c, row(c, 'C-1001'), /Supervising Principal/i, 'Principal missing');
    await has(c, row(c, 'C-1002'), /Tax Operations/i, 'Tax missing');
  }),
  reg(['The client no longer appears in the filtered list because of that move'], async (c) =>
    c.assert((await row(c).count()) === 0, 'Completed move should be filtered out'),
  ),
  reg(['The move and its approval history remain visible'], async (c) => {
    await card(c).waitFor();
    await has(c, history(c), /Priya Shah/i, 'Principal history missing');
    await has(c, history(c), /Jordan Lee/i, 'Tax history missing');
  }),
  reg(
    ['The summary note and page subtitle describe the move as waiting for the user'],
    async (c) => {
      for (const l of [summary(c).locator('.stat-note'), subtitle(c)])
        await has(c, l, /waiting for you/i, 'Should say waiting for you');
    },
  ),
  reg(
    ['The summary note and page subtitle name the Supervising Principal as the reviewer'],
    async (c) => {
      for (const l of [summary(c).locator('.stat-note'), subtitle(c)])
        await has(c, l, /Supervising Principal/i, 'Principal missing');
    },
  ),
  reg(['The summary note and page subtitle name Tax Operations as the reviewer'], async (c) => {
    for (const l of [summary(c).locator('.stat-note'), subtitle(c)])
      await has(c, l, /Tax Operations/i, 'Tax missing');
  }),
  reg(['Neither describes the move as waiting for the user'], async (c) => {
    for (const l of [summary(c).locator('.stat-note'), subtitle(c)])
      c.assert(!/waiting for you/i.test(await text(l)), 'Should not say waiting for you');
  }),
  reg(["The client's row shows the Supervising Principal as the next reviewer"], async (c) =>
    has(c, row(c), /Supervising Principal/i, 'Principal missing from row'),
  ),
  reg(["The client's row shows Tax Operations as the next reviewer"], async (c) =>
    has(c, row(c), /Tax Operations/i, 'Tax missing from row'),
  ),
  reg(['The profile shows the Supervising Principal as the next reviewer'], async (c) =>
    has(c, address(c), /Supervising Principal/i, 'Principal missing from profile'),
  ),
  reg(['The profile shows Tax Operations as the next reviewer'], async (c) =>
    has(c, address(c), /Tax Operations/i, 'Tax missing from profile'),
  ),
  reg(
    ['The mailing address card shows the current address and says the move is waiting'],
    async (c) => {
      await has(c, address(c), new RegExp(c.old.line1, 'i'), 'Current address missing');
      await has(c, address(c), /waiting/i, 'Waiting note missing');
    },
  ),
  reg(['The mailing address card shows the new address'], async (c) =>
    has(c, address(c), new RegExp(c.proposed.line1, 'i'), 'New address missing'),
  ),
];
