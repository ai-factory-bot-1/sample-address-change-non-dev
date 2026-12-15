/* eslint-disable -- generated code */
const ACTORS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX_OPERATIONS: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const LABELS = {
  ADVISOR: 'Advisor',
  SUPERVISING_PRINCIPAL: 'Supervising Principal',
  OPERATIONS: 'Operations',
  TAX_OPERATIONS: 'Tax Operations',
};
const CA = { line1: '10 Harbor Way', city: 'Oakland', state: 'CA', postalCode: '94601' };
const APPLICATION = {
  applicant: {
    firstName: 'Grace',
    lastName: 'Hopper',
    dateOfBirth: '1990-12-09',
    email: 'grace@example.com',
    phone: '555-010-2000',
    address: { line1: '1 Main Street', city: 'Boston', state: 'MA', postalCode: '02108' },
  },
  accountType: 'ROTH_IRA',
  investmentObjective: 'GROWTH',
  riskTolerance: 'AGGRESSIVE',
};

async function call(ctx, method, path, body) {
  const url = ctx.baseUrl + path;
  const res =
    method === 'GET'
      ? await ctx.page.request.get(url)
      : await ctx.page.request.post(url, { data: body });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), body: json };
}
const propose = (ctx, clientId, role = 'ADVISOR', address = CA) =>
  call(ctx, 'POST', `/api/clients/${clientId}/address-changes`, {
    actor: ACTORS[role],
    proposedAddress: address,
  });
const approve = (ctx, id, actor) =>
  call(ctx, 'POST', `/api/address-changes/${id}/approve`, { actor });
const refuse = (ctx, id, actor, reason) =>
  call(ctx, 'POST', `/api/address-changes/${id}/refuse`, { actor, reason });
const getClient = async (ctx, id) => (await call(ctx, 'GET', `/api/clients/${id}`)).body;
const getChange = async (ctx, clientId, id) =>
  (await getClient(ctx, clientId)).addressChanges.find((c) => c.id === id);

// Makes a change for a client, advanced to the wanted stage. Remembers it on ctx.
async function makeChange(ctx, clientId, stage, address = CA) {
  const original = (await getClient(ctx, clientId)).client.effectiveAddress;
  const r = await propose(ctx, clientId, 'ADVISOR', address);
  ctx.assert(r.status === 201, 'could not propose the change: ' + JSON.stringify(r.body));
  const id = r.body.addressChanges[0].id;
  if (stage !== 'pending1') {
    const a = await approve(ctx, id, ACTORS.SUPERVISING_PRINCIPAL);
    ctx.assert(a.status === 200, 'SP approval failed: ' + JSON.stringify(a.body));
  }
  if (stage === 'effective') {
    const a = await approve(ctx, id, ACTORS.TAX_OPERATIONS);
    ctx.assert(a.status === 200, 'Tax approval failed: ' + JSON.stringify(a.body));
  }
  if (stage === 'refused') {
    const a = await refuse(ctx, id, ACTORS.TAX_OPERATIONS, 'Documents are missing');
    ctx.assert(a.status === 200, 'refusal failed: ' + JSON.stringify(a.body));
  }
  ctx.clientId = clientId;
  ctx.changeId = id;
  ctx.originalAddress = original;
  ctx.proposed = address;
  return id;
}

async function openApp(ctx, path = '/clients') {
  await ctx.page.goto(ctx.baseUrl + path);
  await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
}
async function setRole(ctx, role) {
  const picker = ctx.page.getByLabel('Acting as', { exact: true });
  await picker.selectOption({ label: LABELS[role] });
}
async function openClientAs(ctx, role, clientId = ctx.clientId) {
  await openApp(ctx, `/clients/${clientId}`);
  await setRole(ctx, role);
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
}
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;

async function checkWaitingEverywhere(ctx) {
  await openClientAs(ctx, 'ADVISOR');
  const note = ctx.page
    .getByRole('region', { name: 'Mailing address', exact: true })
    .getByText(/waiting for approval/i);
  await note.waitFor();
  await openApp(ctx, '/clients');
  const row = ctx.page.getByRole('row').filter({ hasText: ctx.clientName });
  const text = await row.innerText();
  ctx.assert(/awaiting approval/i.test(text), 'client list row does not show waiting');
}

async function clientName(ctx, id) {
  return (await getClient(ctx, id)).client.name;
}

export default [
  // ---------- T01-T03
  {
    patterns: ['a page is open'],
    run: async (ctx) => {
      await openApp(ctx);
    },
  },
  {
    patterns: ['a user looks at the Acting as picker in the top bar'],
    run: async (ctx) => {
      ctx.options = await ctx.page
        .getByLabel('Acting as', { exact: true })
        .locator('option')
        .allInnerTexts();
    },
  },
  {
    patterns: [
      'Tax Operations is shown as an option alongside Advisor, Supervising Principal and Operations',
    ],
    run: async (ctx) => {
      for (const l of Object.values(LABELS)) {
        ctx.assert(ctx.options.map((o) => o.trim()).includes(l), `option ${l} missing`);
      }
    },
  },
  {
    patterns: ['Tax Operations is the acting role'],
    run: async (ctx) => {
      await openApp(ctx);
      await setRole(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the top bar is shown'],
    run: async (ctx) => {
      await ctx.page.locator('header.topbar').waitFor();
    },
  },
  {
    patterns: [
      'a Tax Operations acting person is shown by name and initials, separate from the Advisor, Supervising Principal and Operations acting people',
    ],
    run: async (ctx) => {
      const chip = ctx.page.locator('header.topbar .user-chip');
      const text = await chip.innerText();
      ctx.assert(text.includes('Taylor Brooks'), 'Tax Operations name not shown');
      ctx.assert(/\bTB\b/.test(text), 'Tax Operations initials not shown');
      for (const r of ['ADVISOR', 'SUPERVISING_PRINCIPAL', 'OPERATIONS']) {
        ctx.assert(!text.includes(ACTORS[r].name), `shows ${ACTORS[r].name}`);
      }
    },
  },
  {
    patterns: ['a user chooses Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await openApp(ctx);
      await setRole(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the app is visited again'],
    run: async (ctx) => {
      await openApp(ctx);
    },
  },
  {
    patterns: ['Tax Operations is restored as the acting role'],
    run: async (ctx) => {
      const label = await ctx.page
        .getByLabel('Acting as', { exact: true })
        .evaluate((s) => s.options[s.selectedIndex].text);
      ctx.assert(label.trim() === 'Tax Operations', 'acting role is ' + label);
    },
  },

  // ---------- T04
  {
    patterns: ['a Tax Operations acting person with a valid name sends a write request'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
      ctx.res = await approve(ctx, ctx.changeId, ACTORS.TAX_OPERATIONS);
    },
  },
  {
    patterns: ['the system checks the acting person'],
    run: async (ctx) => {
      ctx.blank = await approve(ctx, ctx.changeId, { name: '   ', role: 'TAX_OPERATIONS' });
    },
  },
  {
    patterns: [
      'Tax Operations is accepted as a known role, with the same name checks as the other roles',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 200, 'Tax Operations write not accepted: ' + ctx.res.status);
      ctx.assert(ctx.blank.status === 400, 'blank name not rejected: ' + ctx.blank.status);
    },
  },

  // ---------- T05
  {
    patterns: ['a change waiting for Tax Operations is shown to an Advisor'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
      await openClientAs(ctx, 'ADVISOR');
      await card(ctx).waitFor();
      await ctx.page.evaluate(() => {
        window.__noReload = true;
      });
    },
  },
  {
    patterns: ['the user switches the Acting as picker to Tax Operations'],
    run: async (ctx) => {
      await setRole(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: [
      'the page updates without a reload and shows the Tax Operations approval action for that change',
    ],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor();
      const kept = await ctx.page.evaluate(() => window.__noReload === true);
      ctx.assert(kept, 'the page was reloaded');
    },
  },

  // ---------- T06
  {
    patterns: ['the Advisor, Supervising Principal and Operations roles are available'],
    run: async (ctx) => {
      await openApp(ctx);
    },
  },
  {
    patterns: ['each role performs an action it is allowed to perform'],
    run: async (ctx) => {
      ctx.results = [];
      ctx.results.push(
        await propose(ctx, 'C-1003', 'ADVISOR', {
          line1: '9 Pike Place',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
        }),
      );
      const r = await propose(ctx, 'C-1001', 'ADVISOR');
      ctx.results.push(r);
      const id = r.body.addressChanges[0].id;
      ctx.results.push(await approve(ctx, id, ACTORS.SUPERVISING_PRINCIPAL));
      ctx.results.push(
        await call(ctx, 'POST', '/api/applications/APP-1/approve', { actor: ACTORS.OPERATIONS }),
      );
    },
  },
  {
    patterns: ['each action works as it did before Tax Operations was added'],
    run: async (ctx) => {
      for (const r of ctx.results) ctx.assert(r.status < 300, 'action failed: ' + r.status);
    },
  },

  // ---------- T07-T09
  {
    patterns: ['a Tax Operations acting person tries to propose an address change'],
    run: async (ctx) => {
      ctx.res = await propose(ctx, 'C-1001', 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the system refuses the proposal, as it refuses other roles that are not Advisors'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 403, 'status was ' + ctx.res.status);
      const o = await propose(ctx, 'C-1001', 'OPERATIONS');
      ctx.assert(o.status === 403, 'other roles not refused');
    },
  },
  {
    patterns: ['a Tax Operations acting person tries to submit an account application'],
    run: async (ctx) => {
      ctx.res = await call(ctx, 'POST', '/api/applications', {
        actor: ACTORS.TAX_OPERATIONS,
        ...APPLICATION,
      });
    },
  },
  {
    patterns: [
      'the system refuses the submission, as it refuses other roles that are not Advisors',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 403, 'status was ' + ctx.res.status);
    },
  },
  {
    patterns: ['Tax Operations is the acting role and an application is waiting for Operations'],
    run: async (ctx) => {
      await openApp(ctx);
      await setRole(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['a Tax Operations acting person tries to approve the application'],
    run: async (ctx) => {
      ctx.res = await call(ctx, 'POST', '/api/applications/APP-1/approve', {
        actor: ACTORS.TAX_OPERATIONS,
      });
    },
  },
  {
    patterns: [
      'the system refuses the approval, as it refuses other roles that are not Operations, and the application stays waiting',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 403, 'status was ' + ctx.res.status);
      const app = await call(ctx, 'GET', '/api/applications/APP-1');
      ctx.assert(app.body.application.status === 'SUBMITTED', 'application no longer waiting');
    },
  },

  // ---------- T10-T11
  {
    patterns: ['a client has a current mailing address in one state'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      ctx.originalAddress = (await getClient(ctx, ctx.clientId)).client.effectiveAddress;
    },
  },
  {
    patterns: ['an Advisor proposes a mailing address in a different state'],
    run: async (ctx) => {
      ctx.res = await propose(ctx, ctx.clientId);
      ctx.assert(ctx.res.status === 201, 'proposal failed: ' + ctx.res.status);
      ctx.changeId = ctx.res.body.addressChanges[0].id;
    },
  },
  {
    patterns: [
      'the change waits for Supervising Principal approval and then Tax Operations approval',
    ],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      const steps = card(ctx).getByRole('list', { name: 'Progress', exact: true });
      const t = await steps.innerText();
      ctx.assert(
        /Principal approval/.test(t) && /Tax Operations approval/.test(t),
        'steps missing',
      );
      const change = await getChange(ctx, ctx.clientId, ctx.changeId);
      ctx.assert(change.status === 'PENDING_PRINCIPAL_APPROVAL', 'status is ' + change.status);
    },
  },
  {
    patterns: ['the current address stays in force'],
    run: async (ctx) => {
      const { client } = await getClient(ctx, ctx.clientId);
      ctx.assert(fmt(client.effectiveAddress) === fmt(ctx.originalAddress), 'address changed');
      await openClientAs(ctx, 'ADVISOR');
      const shown = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(shown.includes(ctx.originalAddress.line1), 'page does not show current address');
    },
  },
  {
    patterns: ['the two affected tax documents are flagged'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      const n = await card(ctx).locator('.doc-list li').count();
      ctx.assert(n === 2, 'flagged documents: ' + n);
    },
  },
  {
    patterns: [
      "an Advisor is entering an address in a different state from a client's current address",
    ],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await openClientAs(ctx, 'ADVISOR');
      await ctx.page.getByLabel('State', { exact: true }).selectOption('CA');
    },
  },
  {
    patterns: ['the Advisor looks at the hint before submitting'],
    run: async (ctx) => {
      ctx.hint = await ctx.page.locator('.route-hint').innerText();
    },
  },
  {
    patterns: [
      'the hint says an out-of-state move waits for both the Supervising Principal and Tax Operations approvals',
    ],
    run: async (ctx) => {
      ctx.assert(
        /Supervising Principal/.test(ctx.hint) && /Tax Operations/.test(ctx.hint),
        'hint: ' + ctx.hint,
      );
    },
  },

  // ---------- T12
  {
    patterns: ['a client has an out-of-state address change waiting for approval'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending1');
    },
  },
  {
    patterns: ['an Advisor proposes another address change for that client'],
    run: async (ctx) => {
      ctx.res = await propose(ctx, ctx.clientId, 'ADVISOR', {
        line1: '5 Elm St',
        city: 'Austin',
        state: 'TX',
        postalCode: '73301',
      });
    },
  },
  {
    patterns: ['the system refuses the second change while the first is waiting'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 409, 'status was ' + ctx.res.status);
    },
  },

  // ---------- T13-T14
  {
    patterns: ['an out-of-state address change is waiting for Supervising Principal approval'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending1');
    },
  },
  {
    patterns: ['a Supervising Principal approves the change'],
    run: async (ctx) => {
      ctx.res = await approve(ctx, ctx.changeId, ACTORS.SUPERVISING_PRINCIPAL);
      ctx.assert(ctx.res.status === 200, 'approval failed: ' + ctx.res.status);
    },
  },
  {
    patterns: ['the new address does not take effect'],
    run: async (ctx) => {
      const { client } = await getClient(ctx, ctx.clientId);
      ctx.assert(fmt(client.effectiveAddress) !== fmt(ctx.proposed), 'new address is in effect');
    },
  },
  {
    patterns: ['the change continues to wait for Tax Operations'],
    run: async (ctx) => {
      const change = await getChange(ctx, ctx.clientId, ctx.changeId);
      ctx.assert(change.status === 'PENDING_TAX_APPROVAL', 'status is ' + change.status);
    },
  },
  {
    patterns: [
      'an out-of-state address change has been approved by a Supervising Principal and is waiting for Tax Operations',
    ],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
    },
  },
  {
    patterns: ['a Tax Operations acting person approves the change'],
    run: async (ctx) => {
      ctx.res = await approve(ctx, ctx.changeId, ACTORS.TAX_OPERATIONS);
      ctx.assert(ctx.res.status === 200, 'approval failed: ' + ctx.res.status);
    },
  },
  {
    patterns: ['the new address becomes effective'],
    run: async (ctx) => {
      const change = await getChange(ctx, ctx.clientId, ctx.changeId);
      ctx.assert(change.status === 'EFFECTIVE', 'status is ' + change.status);
    },
  },
  {
    patterns: ["the client's mailing address is updated to the new address"],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      const shown = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(shown.trim() === fmt(ctx.proposed), 'shown address: ' + shown);
    },
  },

  // ---------- T15-T17
  {
    patterns: ['a change is waiting for Tax Operations'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
    },
  },
  {
    patterns: ['a Tax Operations acting person views the change'],
    run: async (ctx) => {
      await openClientAs(ctx, 'TAX_OPERATIONS');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the approve action is shown to that person'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor();
    },
  },
  {
    patterns: ['an Advisor views the change'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['no approve button is shown'],
    run: async (ctx) => {
      const n = await card(ctx)
        .getByRole('button', { name: /approve/i })
        .count();
      ctx.assert(n === 0, 'approve buttons: ' + n);
    },
  },
  {
    patterns: ['a note says the change is waiting for Tax Operations'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.approval').innerText();
      ctx.assert(/waiting for Tax Operations/i.test(t), 'note: ' + t);
    },
  },
  {
    patterns: [
      'a person who is not acting as Tax Operations tries to approve the change through the API',
    ],
    run: async (ctx) => {
      ctx.res = await approve(ctx, ctx.changeId, ACTORS.SUPERVISING_PRINCIPAL);
    },
  },
  {
    patterns: ['the system refuses the approval and the change stays waiting'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 403, 'status was ' + ctx.res.status);
      const change = await getChange(ctx, ctx.clientId, ctx.changeId);
      ctx.assert(change.status === 'PENDING_TAX_APPROVAL', 'status is ' + change.status);
    },
  },

  // ---------- T18
  {
    patterns: ['a person gave the Supervising Principal approval for a change'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
    },
  },
  {
    patterns: ['that same person tries to give the Tax Operations approval for the same change'],
    run: async (ctx) => {
      ctx.res = await approve(ctx, ctx.changeId, {
        name: ACTORS.SUPERVISING_PRINCIPAL.name,
        role: 'TAX_OPERATIONS',
      });
    },
  },
  {
    patterns: ['the system refuses the second approval'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status >= 400, 'status was ' + ctx.res.status);
      const change = await getChange(ctx, ctx.clientId, ctx.changeId);
      ctx.assert(change.status === 'PENDING_TAX_APPROVAL', 'status is ' + change.status);
    },
  },

  // ---------- T19-T20
  {
    patterns: [
      'an out-of-state change has been approved by a Supervising Principal and then by Tax Operations',
    ],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'effective');
    },
  },
  {
    patterns: ['the change history is shown'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      ctx.history = card(ctx).getByRole('region', { name: 'History', exact: true });
      await ctx.history.waitFor();
    },
  },
  {
    patterns: ["both approvals are recorded with each person's name, role and time"],
    run: async (ctx) => {
      const items = ctx.history.getByRole('listitem').filter({ hasText: 'Approved' });
      ctx.assert((await items.count()) === 2, 'approval entries: ' + (await items.count()));
      const t = await items.allInnerTexts();
      ctx.assert(
        t[0].includes('Priya Shah') && t[0].includes('Supervising Principal'),
        'first approval: ' + t[0],
      );
      ctx.assert(
        t[1].includes('Taylor Brooks') && t[1].includes('Tax Operations'),
        'second approval: ' + t[1],
      );
      ctx.assert((await items.locator('time').count()) === 2, 'times missing');
    },
  },
  {
    patterns: ['earlier entries are kept'],
    run: async (ctx) => {
      const t = await ctx.history.innerText();
      ctx.assert(/Address change requested/.test(t), 'requested entry missing');
      ctx.assert(/Sent for approval/.test(t), 'sent entry missing');
    },
  },
  {
    patterns: ['the old and new addresses are kept'],
    run: async (ctx) => {
      if (!ctx.history) await openClientAs(ctx, 'ADVISOR');
      const t = await (ctx.history ?? card(ctx)).innerText();
      ctx.assert(t.includes(fmt(ctx.originalAddress)), 'old address missing');
      ctx.assert(t.includes(fmt(ctx.proposed)), 'new address missing');
    },
  },
  {
    patterns: ['an out-of-state address change exists'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending1');
    },
  },
  {
    patterns: ['the change card is shown'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['both approval steps are shown'],
    run: async (ctx) => {
      const t = await card(ctx).getByRole('list', { name: 'Progress', exact: true }).innerText();
      ctx.assert(/Principal approval/.test(t), 'principal step missing');
      ctx.assert(/Tax Operations approval/.test(t), 'tax step missing');
    },
  },
  {
    patterns: ['the step needed now identifies who is needed now'],
    run: async (ctx) => {
      const cur = card(ctx).locator('li[aria-current="step"]');
      const t = await cur.innerText();
      ctx.assert(/Supervising Principal/.test(t), 'current step: ' + t);
    },
  },

  // ---------- T21
  {
    patterns: ['a client has an out-of-state change waiting at the first approval step'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending1');
      ctx.clientName = await clientName(ctx, 'C-1001');
    },
  },
  {
    patterns: ['the client page and the client list are shown'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
    },
  },
  {
    patterns: [
      'the change is shown as waiting',
      'the client page and the client list still show the change as waiting',
    ],
    run: async (ctx) => {
      await checkWaitingEverywhere(ctx);
    },
  },
  {
    patterns: ['the Supervising Principal approves and the change waits at the second step'],
    run: async (ctx) => {
      const r = await approve(ctx, ctx.changeId, ACTORS.SUPERVISING_PRINCIPAL);
      ctx.assert(r.status === 200, 'approval failed');
    },
  },

  // ---------- T22
  {
    patterns: [
      'a change is waiting for Tax Operations and a Tax Operations acting person approves it',
    ],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
      await openClientAs(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
    },
  },
  {
    patterns: ['the page updates'],
    run: async (ctx) => {
      await ctx.page.locator('main .notice').first().waitFor();
    },
  },
  {
    patterns: ['a toast confirms the approval'],
    run: async (ctx) => {
      const t = await ctx.page.locator('.toasts .toast').first().innerText();
      ctx.assert(/approved/i.test(t), 'toast: ' + t);
    },
  },
  {
    patterns: ['a notice on the page confirms the approval'],
    run: async (ctx) => {
      const t = await ctx.page.locator('main .notice').first().innerText();
      ctx.assert(/approved/i.test(t), 'notice: ' + t);
    },
  },

  // ---------- T23-T24
  {
    patterns: ['an address change is already effective'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'effective');
    },
  },
  {
    patterns: [
      'an address change has been refused by Tax Operations',
      'a change has been refused by Tax Operations',
    ],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'refused');
    },
  },
  {
    patterns: [
      'a Tax Operations acting person tries to approve it again',
      'a Tax Operations acting person tries to approve it',
    ],
    run: async (ctx) => {
      ctx.res = await approve(ctx, ctx.changeId, ACTORS.TAX_OPERATIONS);
    },
  },
  {
    patterns: ['the system refuses the approval'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status >= 400, 'status was ' + ctx.res.status);
    },
  },

  // ---------- T25-T26
  {
    patterns: ['a client has an out-of-state change waiting for Supervising Principal approval'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending1');
    },
  },
  {
    patterns: ['the client is listed'],
    run: async (ctx) => {
      ctx.list = await call(ctx, 'GET', '/api/clients');
    },
  },
  {
    patterns: [
      'the client is marked as having a change waiting',
      'the client is still marked as having a change waiting',
    ],
    run: async (ctx) => {
      const c = ctx.list.body.clients.find((x) => x.id === ctx.clientId);
      ctx.assert(Boolean(c.pendingChangeStatus), 'client not marked waiting');
    },
  },
  {
    patterns: ['the Supervising Principal approves and the change waits for Tax Operations'],
    run: async (ctx) => {
      const r = await approve(ctx, ctx.changeId, ACTORS.SUPERVISING_PRINCIPAL);
      ctx.assert(r.status === 200, 'approval failed');
      ctx.list = await call(ctx, 'GET', '/api/clients');
    },
  },
  {
    patterns: ['Tax Operations approves the change'],
    run: async (ctx) => {
      const r = await approve(ctx, ctx.changeId, ACTORS.TAX_OPERATIONS);
      ctx.assert(r.status === 200, 'approval failed');
      ctx.list = await call(ctx, 'GET', '/api/clients');
    },
  },
  {
    patterns: ['the client is no longer marked as having a change waiting'],
    run: async (ctx) => {
      ctx.list = await call(ctx, 'GET', '/api/clients');
      const c = ctx.list.body.clients.find((x) => x.id === ctx.clientId);
      ctx.assert(!c.pendingChangeStatus, 'client still marked waiting');
    },
  },
  {
    patterns: ['a client has a change waiting for Tax Operations'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
    },
  },
  {
    patterns: ['Tax Operations refuses the change'],
    run: async (ctx) => {
      const r = await refuse(ctx, ctx.changeId, ACTORS.TAX_OPERATIONS, 'Not acceptable');
      ctx.assert(r.status === 200, 'refusal failed');
    },
  },

  // ---------- T27-T29
  {
    patterns: ['clients have out-of-state changes waiting at the first and second approval steps'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending1');
      ctx.first = { clientId: 'C-1001', changeId: ctx.changeId };
      await makeChange(ctx, 'C-1002', 'pending2');
      ctx.second = { clientId: 'C-1002', changeId: ctx.changeId };
      ctx.names = [await clientName(ctx, 'C-1001'), await clientName(ctx, 'C-1002')];
    },
  },
  {
    patterns: ['a client has a change waiting at either approval step'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending1');
      ctx.first = { clientId: 'C-1001', changeId: ctx.changeId };
      await makeChange(ctx, 'C-1002', 'pending2');
      ctx.second = { clientId: 'C-1002', changeId: ctx.changeId };
      ctx.names = [await clientName(ctx, 'C-1001'), await clientName(ctx, 'C-1002')];
    },
  },
  {
    patterns: ["a client's waiting change becomes effective or is refused"],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'effective');
      ctx.first = { clientId: 'C-1001', changeId: ctx.changeId };
      await makeChange(ctx, 'C-1002', 'refused');
      ctx.second = { clientId: 'C-1002', changeId: ctx.changeId };
      ctx.names = [await clientName(ctx, 'C-1001'), await clientName(ctx, 'C-1002')];
    },
  },
  {
    patterns: ['the client list is shown'],
    run: async (ctx) => {
      await openApp(ctx, '/clients');
      await ctx.page.getByRole('table').waitFor();
    },
  },
  {
    patterns: ['the summary strip counts clients waiting through either step'],
    run: async (ctx) => {
      const stat = ctx.page
        .locator('.summary .stat')
        .filter({ hasText: 'Address changes to approve' });
      const n = (await stat.locator('.figure').innerText()).trim();
      ctx.assert(n === '2', 'count is ' + n);
    },
  },
  {
    patterns: ['the rows show the change as waiting'],
    run: async (ctx) => {
      for (const name of ctx.names) {
        const t = await ctx.page.getByRole('row').filter({ hasText: name }).innerText();
        ctx.assert(/awaiting approval/i.test(t), name + ' row not waiting');
      }
    },
  },
  {
    patterns: ['the waiting filter shows clients waiting through either step'],
    run: async (ctx) => {
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
      const rows = ctx.page.locator('tbody tr');
      ctx.assert((await rows.count()) === 2, 'filtered rows: ' + (await rows.count()));
      for (const name of ctx.names) {
        ctx.assert((await rows.filter({ hasText: name }).count()) === 1, name + ' not in filter');
      }
    },
  },
  {
    patterns: ['the mailing address card notes the change is waiting'],
    run: async (ctx) => {
      for (const c of [ctx.first, ctx.second]) {
        await openClientAs(ctx, 'ADVISOR', c.clientId);
        await ctx.page
          .getByRole('region', { name: 'Mailing address', exact: true })
          .getByText(/waiting for approval/i)
          .waitFor();
      }
    },
  },
  {
    patterns: ['the client list summary, rows, waiting filter and mailing address card are shown'],
    run: async (ctx) => {
      await openApp(ctx, '/clients');
      await ctx.page.getByRole('table').waitFor();
    },
  },
  {
    patterns: ['the client is no longer counted or shown as waiting'],
    run: async (ctx) => {
      const stat = ctx.page
        .locator('.summary .stat')
        .filter({ hasText: 'Address changes to approve' });
      const n = (await stat.locator('.figure').innerText()).trim();
      ctx.assert(n === '0', 'count is ' + n);
      for (const name of ctx.names) {
        const t = await ctx.page.getByRole('row').filter({ hasText: name }).innerText();
        ctx.assert(!/awaiting approval/i.test(t), name + ' row still waiting');
      }
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
      ctx.assert(
        (await ctx.page.locator('tbody tr:visible').count()) === 0,
        'filter still shows rows',
      );
      for (const c of [ctx.first, ctx.second]) {
        await openClientAs(ctx, 'ADVISOR', c.clientId);
        const n2 = await ctx.page
          .getByRole('region', { name: 'Mailing address', exact: true })
          .getByText(/waiting for approval/i)
          .count();
        ctx.assert(n2 === 0, 'mailing address card still notes waiting');
      }
    },
  },
  {
    patterns: ['global search results and the list waiting switches are shown'],
    run: async (ctx) => {
      await openApp(ctx, '/clients');
      await ctx.page.getByRole('table').waitFor();
      await ctx.page.getByRole('button', { name: /^Search/ }).click();
      const box = ctx.page.getByRole('dialog').getByRole('combobox');
      await box.fill('');
      await ctx.page.locator('.palette-item').first().waitFor();
      ctx.dots = [];
      for (const name of ctx.names) {
        const opt = ctx.page.locator('.palette-item').filter({ hasText: name });
        ctx.dots.push(await opt.locator('i.dot').count());
      }
      await ctx.page.keyboard.press('Escape');
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
      ctx.switchRows = await ctx.page.locator('tbody tr:visible').count();
    },
  },
  {
    patterns: ['the client is treated as waiting'],
    run: async (ctx) => {
      ctx.assert(
        ctx.dots.every((d) => d === 1),
        'search shows no waiting dot: ' + ctx.dots,
      );
      ctx.assert(ctx.switchRows === 2, 'waiting switch rows: ' + ctx.switchRows);
    },
  },
  {
    patterns: ['the change becomes effective or is refused'],
    run: async (ctx) => {
      let r = await approve(ctx, ctx.first.changeId, ACTORS.SUPERVISING_PRINCIPAL);
      ctx.assert(r.status === 200, 'SP approval failed');
      r = await approve(ctx, ctx.first.changeId, ACTORS.TAX_OPERATIONS);
      ctx.assert(r.status === 200, 'Tax approval failed');
      r = await refuse(ctx, ctx.second.changeId, ACTORS.TAX_OPERATIONS, 'Not acceptable');
      ctx.assert(r.status === 200, 'refusal failed');
    },
  },
  {
    patterns: [
      'the client is no longer treated as waiting in global search or the waiting switches',
    ],
    run: async (ctx) => {
      await openApp(ctx, '/clients');
      await ctx.page.getByRole('table').waitFor();
      await ctx.page.getByRole('button', { name: /^Search/ }).click();
      await ctx.page.getByRole('dialog').getByRole('combobox').fill('');
      await ctx.page.locator('.palette-item').first().waitFor();
      for (const name of ctx.names) {
        const opt = ctx.page.locator('.palette-item').filter({ hasText: name });
        ctx.assert((await opt.locator('i.dot').count()) === 0, name + ' still has waiting dot');
      }
      await ctx.page.keyboard.press('Escape');
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
      ctx.assert(
        (await ctx.page.locator('tbody tr:visible').count()) === 0,
        'switch still shows rows',
      );
    },
  },

  // ---------- T30-T32
  {
    patterns: [
      'a Tax Operations acting person refuses the change with a reason of up to 200 characters',
    ],
    run: async (ctx) => {
      ctx.reason = 'x'.repeat(200);
      await openClientAs(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByLabel('Reason for refusing', { exact: true }).fill(ctx.reason);
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await ctx.page.locator('.toasts .toast').first().waitFor();
    },
  },
  {
    patterns: ['the refusal is saved'],
    run: async (ctx) => {
      const change = await getChange(ctx, ctx.clientId, ctx.changeId);
      ctx.assert(change.status === 'REFUSED', 'status is ' + change.status);
      ctx.assert(change.refusalReason === ctx.reason, 'reason not saved');
    },
  },
  {
    patterns: [
      'a Tax Operations acting person tries to refuse a change waiting for them with an empty reason',
    ],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
      ctx.reason = '';
      await openClientAs(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: [
      'a Tax Operations acting person tries to refuse a change waiting for them with a reason longer than 200 characters',
    ],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'pending2');
      ctx.reason = 'y'.repeat(201);
      await openClientAs(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByLabel('Reason for refusing', { exact: true }).fill(ctx.reason);
    },
  },
  {
    patterns: ['the refusal is submitted'],
    run: async (ctx) => {
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
    },
  },
  {
    patterns: ['a message appears next to the reason field'],
    run: async (ctx) => {
      const field = card(ctx)
        .locator('.field')
        .filter({ has: ctx.page.getByLabel('Reason for refusing', { exact: true }) });
      await field.locator('.field-error').waitFor();
    },
  },
  {
    patterns: ['nothing is saved'],
    run: async (ctx) => {
      const change = await getChange(ctx, ctx.clientId, ctx.changeId);
      ctx.assert(change.status === 'PENDING_TAX_APPROVAL', 'status is ' + change.status);
      ctx.assert(!change.refusalReason, 'a reason was saved');
    },
  },

  // ---------- T33-T35
  {
    patterns: ['Tax Operations refuses a change waiting for them'],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'refused');
      ctx.reason = 'Documents are missing';
    },
  },
  {
    patterns: ['the client is shown'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the refused change never takes effect'],
    run: async (ctx) => {
      const change = await getChange(ctx, ctx.clientId, ctx.changeId);
      ctx.assert(change.status === 'REFUSED', 'status is ' + change.status);
      const shown = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(shown.trim() !== fmt(ctx.proposed), 'new address is shown as current');
    },
  },
  {
    patterns: ["the client's current address is unchanged"],
    run: async (ctx) => {
      const shown = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(shown.trim() === fmt(ctx.originalAddress), 'current address: ' + shown);
    },
  },
  {
    patterns: [
      "the refused change stays in the client's history with the reason, who refused it and when",
    ],
    run: async (ctx) => {
      const item = card(ctx)
        .getByRole('region', { name: 'History', exact: true })
        .getByRole('listitem')
        .filter({ hasText: 'Refused' });
      const t = await item.innerText();
      ctx.assert(t.includes(ctx.reason), 'reason missing');
      ctx.assert(t.includes('Taylor Brooks'), 'who missing');
      ctx.assert((await item.locator('time').count()) === 1, 'time missing');
    },
  },
  {
    patterns: ['an Advisor views the change card and the change history'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the refusal reason is shown on the change card and in the history'],
    run: async (ctx) => {
      const reason = 'Documents are missing';
      const c = card(ctx);
      const hist = await c.getByRole('region', { name: 'History', exact: true }).innerText();
      ctx.assert(hist.includes(reason), 'reason missing in history');
      const outside = await c
        .locator('.card-section')
        .filter({
          hasText: reason,
          hasNot: c.getByRole('region', { name: 'History', exact: true }),
        })
        .count();
      ctx.assert(outside > 0, 'reason missing on the card');
      ctx.reason = reason;
    },
  },
  {
    patterns: ["a client's change has been refused by Tax Operations"],
    run: async (ctx) => {
      await makeChange(ctx, 'C-1001', 'refused');
    },
  },
  {
    patterns: [
      'an Advisor proposes a fresh address change for that client, even to the same new address',
    ],
    run: async (ctx) => {
      ctx.res = await propose(ctx, ctx.clientId, 'ADVISOR', ctx.proposed);
    },
  },
  {
    patterns: ['the fresh change is accepted, as the refused change no longer counts as waiting'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 201, 'status was ' + ctx.res.status);
    },
  },
];
