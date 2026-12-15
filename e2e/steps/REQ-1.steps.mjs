/* eslint-disable -- generated code */
const actors = {
  ADVISOR: 'Alex Morgan',
  SUPERVISING_PRINCIPAL: 'Priya Shah',
  OPERATIONS: 'Sam Rivera',
  TAX_OPERATIONS: 'Taylor Chen',
};
const actor = (role, name = actors[role]) => ({ role, name });
const address = (state = 'NY') => ({
  line1: '123 Broadway',
  city: 'New York',
  state,
  postalCode: '10001',
});
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const text = async (l) => (await l.innerText()).toLowerCase();
const contains = (ctx, s, ...parts) =>
  ctx.assert(
    parts.every((p) => s.toLowerCase().includes(String(p).toLowerCase())),
    `Expected ${parts.join(', ')} in ${s}`,
  );
const req = async (ctx, method, path, data) => {
  const r = await ctx.page.request.fetch(ctx.baseUrl + path, { method, ...(data ? { data } : {}) });
  return { status: r.status(), body: await r.json() };
};
const setup = async (ctx, index = 0, stage = 'principal', same = false) => {
  const list = await req(ctx, 'GET', '/api/clients');
  const client = list.body.clients[index];
  const proposed = address(
    same ? client.effectiveAddress.state : client.effectiveAddress.state === 'NY' ? 'NJ' : 'NY',
  );
  let r = await req(ctx, 'POST', `/api/clients/${client.id}/address-changes`, {
    actor: actor('ADVISOR'),
    proposedAddress: proposed,
  });
  if (r.status !== 201) throw new Error('Setup proposal failed: ' + JSON.stringify(r));
  const id = r.body.addressChanges[0].id;
  if (!same && stage !== 'principal') {
    r = await req(ctx, 'POST', `/api/address-changes/${id}/approve`, {
      actor: actor('SUPERVISING_PRINCIPAL'),
    });
    if (r.status !== 200) throw new Error('Setup principal approval failed: ' + JSON.stringify(r));
  }
  if (!same && stage === 'effective') {
    r = await req(ctx, 'POST', `/api/address-changes/${id}/approve`, {
      actor: actor('TAX_OPERATIONS'),
      taxReviewConfirmed: true,
    });
    if (r.status !== 200) throw new Error('Setup tax approval failed: ' + JSON.stringify(r));
  }
  return { client, proposed, id, history: r.body.addressChanges[0].history };
};
const initial = async (ctx) => {
  const r = await req(ctx, 'GET', '/api/clients');
  ctx.item = { client: r.body.clients[0], proposed: address(), history: [] };
};
const approve = async (ctx, role, confirmed, name) => {
  ctx.response = await req(ctx, 'POST', `/api/address-changes/${ctx.item.id}/approve`, {
    actor: actor(role, name),
    ...(confirmed === undefined ? {} : { taxReviewConfirmed: confirmed }),
  });
};
const getClient = async (ctx) => {
  ctx.clientResponse = (await req(ctx, 'GET', `/api/clients/${ctx.item.client.id}`)).body;
};
const picker = (ctx) => ctx.page.getByRole('combobox', { name: 'Acting as', exact: true });
const go = async (ctx, path = '/clients') => ctx.page.goto(ctx.baseUrl + path);
const role = async (ctx, value) => {
  await picker(ctx).selectOption(value);
};
const profile = async (ctx, value) => {
  await go(ctx, `/clients/${ctx.item.client.id}`);
  await role(ctx, value);
};
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.item.id}`, exact: true });
const history = (ctx) => card(ctx).getByRole('region', { name: 'History', exact: true });
const mailing = (ctx) => ctx.page.getByRole('region', { name: 'Mailing address', exact: true });
const form = (ctx) => ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
const row = (ctx, item) =>
  ctx.page
    .getByRole('row')
    .filter({ has: ctx.page.getByRole('link', { name: item.client.name, exact: true }) });
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const submitUI = async (ctx, same) => {
  ctx.item.proposed = address(same ? ctx.item.client.effectiveAddress.state : 'NY');
  await profile(ctx, 'ADVISOR');
  await form(ctx).getByLabel('Street address', { exact: true }).fill(ctx.item.proposed.line1);
  await form(ctx).getByLabel('City', { exact: true }).fill(ctx.item.proposed.city);
  await form(ctx).getByLabel('State', { exact: true }).selectOption(ctx.item.proposed.state);
  await form(ctx).getByLabel('ZIP code', { exact: true }).fill(ctx.item.proposed.postalCode);
  const response = ctx.page.waitForResponse(
    (r) => r.url().includes('/address-changes') && r.request().method() === 'POST',
  );
  await form(ctx).getByRole('button', { name: 'Submit address change', exact: true }).click();
  const body = await (await response).json();
  ctx.item.id = body.addressChanges[0].id;
};
const checkAddress = async (ctx, a) => contains(ctx, await text(mailing(ctx)), fmt(a));
const checkStatus = async (ctx, status, a) => {
  const v = ctx.clientResponse;
  ctx.assert(
    eq(v.client.effectiveAddress, a) &&
      v.addressChanges.find((c) => c.id === ctx.item.id)?.status === status,
    'Client address or pending stage is wrong',
  );
};
const checkHistory = async (ctx) => {
  ctx.assert(
    eq(
      ctx.clientResponse.addressChanges.find((c) => c.id === ctx.item.id)?.history,
      ctx.item.history,
    ),
    'Approval history changed',
  );
};
const listSetup = async (ctx, effective = false, third = false) => {
  ctx.items = [
    await setup(ctx, 0, effective ? 'effective' : 'principal'),
    await setup(ctx, 1, effective ? 'principal' : 'tax', effective),
  ];
  if (third) {
    const l = await req(ctx, 'GET', '/api/clients');
    ctx.items.push({ client: l.body.clients[2] });
  }
};
const entries = [];
const add = (patterns, run) =>
  entries.push({ patterns: Array.isArray(patterns) ? patterns : [patterns], run });
add('A user opens the Acting as picker', async (ctx) => {
  await go(ctx);
  await picker(ctx).focus();
});
add(
  'The picker offers Advisor, Supervising Principal, Operations and Tax Operations as separate choices',
  async (ctx) => {
    const options = await picker(ctx).locator('option').allTextContents();
    ctx.assert(
      ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'].every(
        (x) => options.filter((y) => y === x).length === 1,
      ),
      'Role choices missing or duplicated',
    );
  },
);
add('A user selects each role in the Acting as picker', async (ctx) => {
  await go(ctx);
  ctx.names = {};
  for (const r of Object.keys(actors)) {
    await role(ctx, r);
    ctx.names[r] = await ctx.page.locator('.user-chip .user-name').innerText();
  }
});
add(
  'The Tax Operations user chip shows a fixed fictional reviewer name and initials avatar',
  async (ctx) => {
    const chip = ctx.page.locator('.user-chip');
    contains(ctx, await text(chip), 'Taylor Chen', 'TC');
    await role(ctx, 'ADVISOR');
    await role(ctx, 'TAX_OPERATIONS');
    contains(ctx, await text(chip), 'Taylor Chen', 'TC');
  },
);
add(
  'The Tax Operations reviewer name differs from the names shown for Advisor, Supervising Principal and Operations',
  async (ctx) =>
    ctx.assert(
      Object.keys(actors)
        .filter((r) => r !== 'TAX_OPERATIONS')
        .every((r) => ctx.names[r] !== ctx.names.TAX_OPERATIONS),
      'Reviewer identity is not distinct',
    ),
);
add('No sign-in or identity verification screen is shown', async (ctx) =>
  ctx.assert(
    (await ctx.page.getByRole('heading', { name: /sign in|identity verification/i }).count()) === 0,
    'Unexpected authentication screen',
  ),
);
add('A user selects Tax Operations in the Acting as picker', async (ctx) => {
  await go(ctx);
  await role(ctx, 'TAX_OPERATIONS');
});
add('The user reloads the application', async (ctx) => ctx.page.reload());
add('Tax Operations is selected in the Acting as picker', async (ctx) =>
  ctx.assert((await picker(ctx).inputValue()) === 'TAX_OPERATIONS', 'Tax Operations not selected'),
);
add('The browser has a saved acting role that is not a known role', async (ctx) => {
  await go(ctx);
  await ctx.page.evaluate(() => localStorage.setItem('advisor-workstation.role', 'UNKNOWN'));
});
add('The user opens the application', async (ctx) => go(ctx));
add('Advisor is selected in the Acting as picker', async (ctx) =>
  ctx.assert((await picker(ctx).inputValue()) === 'ADVISOR', 'Advisor not selected'),
);
add('A fictional account application is waiting for approval', async (ctx) => {
  const r = await req(ctx, 'GET', '/api/applications');
  ctx.application = r.body.applications.find((a) => a.status === 'SUBMITTED');
  if (!ctx.application) throw new Error('No submitted seed application');
});
add('A Tax Operations user requests approval of the application through the API', async (ctx) => {
  ctx.response = await req(ctx, 'POST', `/api/applications/${ctx.application.id}/approve`, {
    actor: actor('TAX_OPERATIONS'),
  });
});
add(['The API refuses the approval', 'The API refuses the new proposal'], async (ctx) =>
  ctx.assert(ctx.response.status >= 400, 'Request was not refused'),
);
add('The response explains that the role cannot approve the application', async (ctx) =>
  contains(ctx, ctx.response.body.error?.message || '', 'Operations', 'approve'),
);
add(
  [
    "A fictional client's move is waiting for Tax Operations approval",
    "A fictional client's move is waiting for Tax Operations approval after approval by a different named Supervising Principal",
    "A fictional client's move is waiting for Tax Operations approval after a named Supervising Principal approved it",
    "A fictional client's move is waiting for Tax Operations approval after Supervising Principal approval",
  ],
  async (ctx) => {
    ctx.item = await setup(ctx, 0, 'tax');
  },
);
add("A fictional client's move is waiting for Supervising Principal approval", async (ctx) => {
  ctx.item = await setup(ctx);
});
add(
  "A fictional client's move is effective after both approvals and confirmed tax review",
  async (ctx) => {
    ctx.item = await setup(ctx, 0, 'effective');
  },
);
add('A fictional client has a current mailing address', initial);
add('An Operations user requests approval of the move through the API', async (ctx) =>
  approve(ctx, 'OPERATIONS'),
);
add(
  [
    'The user requests the client through the API',
    'The reviewer requests the client through the API',
    'The actor requests the client through the API',
    'The Advisor requests the client through the API',
    'The Supervising Principal requests the client through the API',
  ],
  getClient,
);
add('The approval response explains that Operations cannot approve the move', async (ctx) => {
  ctx.assert(ctx.response.status >= 400, 'Approval accepted');
  contains(ctx, ctx.response.body.error?.message || '', 'Tax Operations', 'approve');
});
add('The refusal does not include client details', async (ctx) => {
  const b = ctx.response.body;
  ctx.assert(
    !b.client &&
      !b.addressChanges &&
      !JSON.stringify(b).includes(ctx.item.client.name) &&
      !JSON.stringify(b).includes(ctx.item.client.effectiveAddress.line1),
    'Refusal contains client details',
  );
});
add(
  'The client response shows the original mailing address and the change still waiting for Tax Operations',
  async (ctx) => checkStatus(ctx, 'PENDING_TAX_APPROVAL', ctx.item.client.effectiveAddress),
);
add(
  'The client response shows the original mailing address and the change still waiting for Supervising Principal approval',
  async (ctx) => checkStatus(ctx, 'PENDING_PRINCIPAL_APPROVAL', ctx.item.client.effectiveAddress),
);
add('The client response shows the proposed address as effective', async (ctx) =>
  checkStatus(ctx, 'EFFECTIVE', ctx.item.proposed),
);
add('The approval history is unchanged', checkHistory);
add('An Advisor submits a valid address in another state', async (ctx) => submitUI(ctx, false));
add('An Advisor submits a different valid address in the same state', async (ctx) =>
  submitUI(ctx, true),
);
add('The client profile shows the current mailing address as effective', async (ctx) =>
  checkAddress(ctx, ctx.item.client.effectiveAddress),
);
add(
  [
    'The client profile shows the new mailing address as effective',
    'The mailing address card shows the proposed address',
  ],
  async (ctx) => checkAddress(ctx, ctx.item.proposed),
);
add(
  'The change shows that Supervising Principal approval is next, followed by Tax Operations approval',
  async (ctx) => {
    const s = await text(card(ctx));
    ctx.assert(
      s.indexOf('supervising principal approval') >= 0 &&
        s.indexOf('tax operations approval') > s.indexOf('supervising principal approval'),
      'Approval order incorrect',
    );
    contains(
      ctx,
      await text(card(ctx).locator('.steps [aria-current="step"]')),
      'Supervising Principal approval',
    );
  },
);
add(
  'The change lists State tax residency certification and State withholding election form for review',
  async (ctx) =>
    contains(
      ctx,
      await text(card(ctx).locator('.docs')),
      'State tax residency certification',
      'State withholding election form',
    ),
);
add('The named Supervising Principal approves the move on the client profile', async (ctx) => {
  await profile(ctx, 'SUPERVISING_PRINCIPAL');
  await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
});
add(
  "The history shows the approval with the Supervising Principal's name, role and time",
  async (ctx) => {
    const li = history(ctx).getByRole('listitem').filter({ hasText: 'Priya Shah' });
    contains(ctx, await text(li), 'Approved', 'Priya Shah', 'Supervising Principal');
    ctx.assert(!!(await li.locator('time').getAttribute('datetime')), 'Approval time missing');
  },
);
add(
  [
    'The change shows Tax Operations approval as the current step',
    'The card shows Tax Operations approval as the current step',
  ],
  async (ctx) =>
    contains(
      ctx,
      await text(card(ctx).locator('.steps [aria-current="step"]')),
      'Tax Operations approval',
    ),
);
add(
  'The mailing address card shows the original address and a note that the change is waiting for approval',
  async (ctx) => {
    await checkAddress(ctx, ctx.item.client.effectiveAddress);
    contains(ctx, await text(mailing(ctx)), 'waiting', 'approval');
  },
);
add('The named Tax Operations reviewer opens the client profile', async (ctx) =>
  profile(ctx, 'TAX_OPERATIONS'),
);
add(
  'The reviewer reviews the two flagged document names, confirms the review and approves the move',
  async (ctx) => {
    await card(ctx).getByText('State tax residency certification', { exact: true }).waitFor();
    await card(ctx).getByText('State withholding election form', { exact: true }).waitFor();
    await card(ctx)
      .getByRole('checkbox', { name: 'I confirm that I reviewed the tax documents', exact: true })
      .check();
    await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
  },
);
add('The change is shown as effective', async (ctx) =>
  contains(ctx, await text(card(ctx)), 'effective'),
);
add(
  [
    'The change history shows the original request and both approvals in order',
    'The history shows the original request followed by the Supervising Principal and Tax Operations approvals in order',
  ],
  async (ctx) => {
    const s = await text(history(ctx));
    const a = s.indexOf('address change requested'),
      b = s.indexOf('priya shah'),
      c = s.indexOf('taylor chen');
    ctx.assert(a >= 0 && b > a && c > b, 'History order incorrect');
  },
);
add(
  'The Tax Operations reviewer requests approval without confirming the tax review',
  async (ctx) => approve(ctx, 'TAX_OPERATIONS', false),
);
add(
  'A Tax Operations actor with the same name requests approval with the tax review confirmed through the API',
  async (ctx) => approve(ctx, 'TAX_OPERATIONS', true, actors.SUPERVISING_PRINCIPAL),
);
add(
  'A Tax Operations user requests approval with the tax review confirmed through the API',
  async (ctx) => approve(ctx, 'TAX_OPERATIONS', true),
);
add('An Advisor requests approval of the move through the API', async (ctx) =>
  approve(ctx, 'ADVISOR'),
);
add('The Supervising Principal requests approval of the move again through the API', async (ctx) =>
  approve(ctx, 'SUPERVISING_PRINCIPAL'),
);
add(
  'The Tax Operations reviewer requests approval of the move again through the API',
  async (ctx) => approve(ctx, 'TAX_OPERATIONS', true),
);
add('The approval is refused with a reason', async (ctx) =>
  ctx.assert(
    ctx.response.status >= 400 && !!ctx.response.body.error?.message,
    'Approval not refused with a reason',
  ),
);
add('The approval is refused because the reviewer gave the first approval', async (ctx) => {
  ctx.assert(ctx.response.status >= 400, 'Approval accepted');
  contains(ctx, ctx.response.body.error?.message || '', 'first approval');
});
add('The change has no pending approval and its approval history is unchanged', async (ctx) => {
  await checkHistory(ctx);
  ctx.assert(
    ctx.clientResponse.addressChanges.find((c) => c.id === ctx.item.id)?.status === 'EFFECTIVE',
    'Change still pending',
  );
});
add('An Advisor opens the client profile', async (ctx) => profile(ctx, 'ADVISOR'));
add('A Tax Operations user opens the client profile', async (ctx) =>
  profile(ctx, 'TAX_OPERATIONS'),
);
add('A Supervising Principal opens the client profile', async (ctx) =>
  profile(ctx, 'SUPERVISING_PRINCIPAL'),
);
add('The Advisor requests another valid address change through the API', async (ctx) => {
  ctx.response = await req(ctx, 'POST', `/api/clients/${ctx.item.client.id}/address-changes`, {
    actor: actor('ADVISOR'),
    proposedAddress: address('CA'),
  });
});
add('The client profile shows a locked note instead of the address change form', async (ctx) => {
  contains(ctx, await text(form(ctx)), 'waiting', 'approval');
  ctx.assert(
    (await form(ctx)
      .getByRole('button', { name: 'Submit address change', exact: true })
      .count()) === 0,
    'Form remains available',
  );
});
add(
  [
    'The change card shows the previous and new addresses, who requested the change and when it took effect',
    'The change card shows the previous and new addresses, who made the change and when it took effect',
  ],
  async (ctx) => {
    const s = await text(card(ctx));
    contains(
      ctx,
      s,
      fmt(ctx.item.client.effectiveAddress),
      fmt(ctx.item.proposed),
      'Alex Morgan',
      'effect',
    );
    const effective = history(ctx).getByRole('listitem').filter({ hasText: 'Address effective' });
    ctx.assert(
      !!(await effective.locator('time').getAttribute('datetime')),
      'Effective time missing',
    );
  },
);
add("Each approval shows the reviewer's name, role and time", async (ctx) => {
  for (const [name, r] of [
    ['Priya Shah', 'Supervising Principal'],
    ['Taylor Chen', 'Tax Operations'],
  ]) {
    const li = history(ctx).getByRole('listitem').filter({ hasText: name });
    contains(ctx, await text(li), name, r, 'Approved');
    ctx.assert(!!(await li.locator('time').getAttribute('datetime')), 'Approval time missing');
  }
});
add('Earlier history entries remain unchanged', async (ctx) => {
  const r = await req(ctx, 'GET', `/api/clients/${ctx.item.client.id}`);
  ctx.assert(
    eq(r.body.addressChanges.find((c) => c.id === ctx.item.id).history, ctx.item.history),
    'Earlier history changed',
  );
});
add('The change card shows a locked note instead of an approve control', async (ctx) => {
  contains(ctx, await text(card(ctx).locator('.approval')), 'waiting');
  ctx.assert(
    (await card(ctx)
      .getByRole('button', { name: 'Approve address change', exact: true })
      .count()) === 0,
    'Approve control available',
  );
});
add('The card shows Supervising Principal approval as the current step', async (ctx) =>
  contains(
    ctx,
    await text(card(ctx).locator('.steps [aria-current="step"]')),
    'Supervising Principal approval',
  ),
);
add('An Advisor is entering an address change for a fictional client', async (ctx) => {
  await initial(ctx);
  await profile(ctx, 'ADVISOR');
});
add("The Advisor selects a state different from the client's current state", async (ctx) =>
  form(ctx).getByLabel('State', { exact: true }).selectOption('NY'),
);
add(
  'The hint says that Supervising Principal approval followed by Tax Operations approval is needed before the move takes effect',
  async (ctx) => {
    const s = await text(form(ctx).locator('.route-hint'));
    ctx.assert(
      s.indexOf('supervising principal') >= 0 &&
        s.indexOf('tax operations') > s.indexOf('supervising principal'),
      'Hint does not describe both approvals in order',
    );
    contains(ctx, s, 'approval', 'effect');
  },
);
add('The change shows no flagged documents, review or approval steps', async (ctx) => {
  const c = card(ctx);
  ctx.assert(
    (await c.locator('.docs, .approval').count()) === 0 &&
      !/supervising principal approval|tax operations approval/i.test(
        await c.locator('.steps').innerText(),
      ),
    'Unexpected review or approval',
  );
});
add('The change history shows the request and the address becoming effective', async (ctx) => {
  const s = await text(history(ctx));
  ctx.assert(
    s.indexOf('address change requested') >= 0 &&
      s.indexOf('address effective') > s.indexOf('address change requested'),
    'Same-state history incorrect',
  );
});
add(
  'One fictional client has a move waiting for Supervising Principal approval and another has a move waiting for Tax Operations approval',
  async (ctx) => listSetup(ctx),
);
add(
  'One fictional client has an effective move after both approvals and confirmed tax review and another has only a same-state change',
  async (ctx) => listSetup(ctx, true),
);
add(
  'One fictional client has a move waiting for Supervising Principal approval, another has a move waiting for Tax Operations approval, and a third has no pending change',
  async (ctx) => listSetup(ctx, false, true),
);
add('A user requests the client list through the API', async (ctx) => {
  ctx.list = (await req(ctx, 'GET', '/api/clients')).body.clients;
});
add(
  "The first client's entry shows it is waiting for Supervising Principal approval",
  async (ctx) =>
    ctx.assert(
      ctx.list.find((c) => c.id === ctx.items[0].client.id)?.pendingChangeStatus ===
        'PENDING_PRINCIPAL_APPROVAL',
      'First pending marker incorrect',
    ),
);
add("The second client's entry shows it is waiting for Tax Operations approval", async (ctx) =>
  ctx.assert(
    ctx.list.find((c) => c.id === ctx.items[1].client.id)?.pendingChangeStatus ===
      'PENDING_TAX_APPROVAL',
    'Second pending marker incorrect',
  ),
);
add("Neither client's entry has a pending marker", async (ctx) =>
  ctx.assert(
    ctx.items.every((i) => !ctx.list.find((c) => c.id === i.client.id)?.pendingChangeStatus),
    'Unexpected pending marker',
  ),
);
add('An Advisor opens the client list and selects the To approve filter', async (ctx) => {
  await go(ctx);
  await role(ctx, 'ADVISOR');
  await ctx.page.getByRole('button', { name: /^To approve/, exact: false }).click();
});
add('The address changes to approve count includes both pending moves', async (ctx) => {
  const stat = ctx.page
    .locator('.stat')
    .filter({ has: ctx.page.getByText('Address changes to approve', { exact: true }) });
  ctx.assert(Number(await stat.locator('.figure').innerText()) === 2, 'Pending count incorrect');
});
add(
  'The filtered list shows both pending clients and not the client without a pending change',
  async (ctx) => {
    await row(ctx, ctx.items[0]).waitFor();
    await row(ctx, ctx.items[1]).waitFor();
    ctx.assert((await row(ctx, ctx.items[2]).count()) === 0, 'Non-pending client displayed');
  },
);
add('Each pending row identifies the role whose approval is next', async (ctx) => {
  contains(ctx, await text(row(ctx, ctx.items[0])), 'Supervising Principal');
  contains(ctx, await text(row(ctx, ctx.items[1])), 'Tax Operations');
});
add('Each pending row shows the current mailing address', async (ctx) => {
  for (const item of ctx.items.slice(0, 2)) {
    const s = await text(row(ctx, item));
    contains(
      ctx,
      s,
      item.client.effectiveAddress.line1,
      item.client.effectiveAddress.city,
      item.client.effectiveAddress.state,
      item.client.effectiveAddress.postalCode,
    );
  }
});
add('A Supervising Principal opens the client list', async (ctx) => {
  await go(ctx);
  await role(ctx, 'SUPERVISING_PRINCIPAL');
});
add('A Tax Operations user opens the client list', async (ctx) => {
  await go(ctx);
  await role(ctx, 'TAX_OPERATIONS');
});
add(
  [
    'The first move is shown as waiting for the Supervising Principal',
    'The first move is shown as waiting for the Supervising Principal, not Tax Operations',
  ],
  async (ctx) => {
    const s = await text(row(ctx, ctx.items[0]));
    contains(ctx, s, 'Supervising Principal');
    ctx.assert(!s.includes('tax operations'), 'Wrong pending role');
  },
);
add(
  [
    'The second move is shown as waiting for Tax Operations',
    'The second move is shown as waiting for Tax Operations, not the Supervising Principal',
  ],
  async (ctx) => {
    const s = await text(row(ctx, ctx.items[1]));
    contains(ctx, s, 'Tax Operations');
    ctx.assert(!s.includes('supervising principal'), 'Wrong pending role');
  },
);
export default entries;
