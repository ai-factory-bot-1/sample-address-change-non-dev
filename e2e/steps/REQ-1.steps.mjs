/* eslint-disable -- generated code */
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  TAX_OPERATIONS: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const ROLE_NAMES = {
  ADVISOR: 'Advisor',
  SUPERVISING_PRINCIPAL: 'Supervising Principal',
  TAX_OPERATIONS: 'Tax Operations',
};
const CLIENT_ID = 'C-1001';
const CLIENT_NAME = 'Jordan Lee';
const NEW_ADDRESS = { line1: '100 Main Street', city: 'Austin', state: 'TX', postalCode: '73301' };

async function call(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  return { status: res.status(), json: await res.json().catch(() => null) };
}
async function getView(ctx) {
  const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + CLIENT_ID);
  return await res.json();
}
async function createChange(ctx, toTax) {
  const r = await call(ctx, `/api/clients/${CLIENT_ID}/address-changes`, {
    actor: USERS.ADVISOR,
    proposedAddress: NEW_ADDRESS,
  });
  ctx.changeId = r.json.addressChanges[0].id;
  if (toTax) {
    await call(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
      actor: USERS.SUPERVISING_PRINCIPAL,
    });
  }
}
async function currentChange(ctx) {
  const v = await getView(ctx);
  return v.addressChanges.find((c) => c.id === ctx.changeId);
}
async function actAs(ctx, role) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.evaluate((r) => window.localStorage.setItem('advisor-workstation.role', r), role);
}
async function openClient(ctx, role) {
  await actAs(ctx, role);
  await ctx.page.goto(ctx.baseUrl + '/clients/' + CLIENT_ID);
  await ctx.page.getByRole('heading', { name: CLIENT_NAME, exact: true, level: 1 }).waitFor();
}
async function openList(ctx) {
  await actAs(ctx, ctx.role || 'ADVISOR');
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME }).waitFor();
}
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
const figure = (ctx) =>
  ctx.page
    .locator('dl.summary .stat')
    .filter({ hasText: 'Address changes to approve' })
    .locator('.figure');

async function waitingTax(ctx) {
  await createChange(ctx, true);
}
async function waitingPrincipal(ctx) {
  await createChange(ctx, false);
}
async function remainsStatus(ctx, status) {
  const c = await currentChange(ctx);
  ctx.assert(c.status === status, `change status is ${c.status}, expected ${status}`);
}
async function refused(ctx) {
  ctx.assert(ctx.lastStatus >= 400, `expected an error status, got ${ctx.lastStatus}`);
}
async function searchFor(ctx) {
  await ctx.page.getByRole('button', { name: /Search/ }).click();
  const box = ctx.page.getByRole('combobox', { name: 'Search clients and applications' });
  await box.fill(CLIENT_NAME);
  const opt = ctx.page.getByRole('option').filter({ hasText: CLIENT_NAME });
  await opt.waitFor();
  ctx.searchOption = opt;
}
async function tryRefuseUi(ctx, reason) {
  await openClient(ctx, 'TAX_OPERATIONS');
  const c = card(ctx);
  if (reason) await c.getByLabel('Refusal reason').fill(reason);
  await c.getByRole('button', { name: 'Refuse address change', exact: true }).click();
  await ctx.page.waitForTimeout(500);
}

export default [
  {
    patterns: ['an out-of-state change is waiting for Supervising Principal approval'],
    run: async (ctx) => waitingPrincipal(ctx),
  },
  {
    patterns: ['an out-of-state change is waiting for Tax Operations'],
    run: async (ctx) => waitingTax(ctx),
  },
  {
    patterns: ['a client has an out-of-state change waiting for Tax Operations'],
    aliasOf: 'an out-of-state change is waiting for Tax Operations',
  },
  {
    patterns: ['a user opens the client page'],
    run: async (ctx) => openClient(ctx, 'ADVISOR'),
  },
  {
    patterns: ['an Advisor opens the client page'],
    run: async (ctx) => {
      ctx.role = 'ADVISOR';
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the change card shows the Supervising Principal approval as the current step'],
    run: async (ctx) => {
      const step = card(ctx)
        .getByRole('list', { name: 'Progress', exact: true })
        .getByRole('listitem')
        .filter({ has: ctx.page.locator('.step-label', { hasText: /^Principal approval$/ }) });
      const cur = await step.getAttribute('aria-current');
      ctx.assert(cur === 'step', 'Principal approval is not the current step');
    },
  },
  {
    patterns: ['the address change form is locked'],
    run: async (ctx) => {
      const form = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await form.waitFor();
      ctx.assert(
        (await form.getByRole('button', { name: 'Submit address change' }).count()) === 0,
        'form still has a submit button',
      );
      ctx.assert((await form.getByRole('textbox').count()) === 0, 'form still has inputs');
    },
  },
  {
    patterns: [
      'the mailing address note says a change is waiting for approval and the current address stays in effect',
    ],
    run: async (ctx) => {
      const text = await ctx.page
        .getByRole('region', { name: 'Mailing address', exact: true })
        .innerText();
      ctx.assert(/waiting for approval/i.test(text), 'note does not say waiting for approval');
      ctx.assert(/stays in effect/i.test(text), 'note does not say the address stays in effect');
    },
  },
  {
    patterns: ['an Advisor submits another address change for the same client'],
    run: async (ctx) => {
      const r = await call(ctx, `/api/clients/${CLIENT_ID}/address-changes`, {
        actor: USERS.ADVISOR,
        proposedAddress: {
          line1: '9 Elm Street',
          city: 'Denver',
          state: 'CO',
          postalCode: '80201',
        },
      });
      ctx.lastStatus = r.status;
    },
  },
  {
    patterns: ['the second change is refused'],
    run: async (ctx) => {
      await refused(ctx);
      const v = await getView(ctx);
      ctx.assert(v.addressChanges.length === 1, 'a second change was created');
    },
  },
  {
    patterns: ['a user opens the client list'],
    run: async (ctx) => openList(ctx),
  },
  {
    patterns: ['the client is shown as waiting for approval in the list rows'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME });
      const t = await row.innerText();
      ctx.assert(/awaiting approval/i.test(t), 'row does not show waiting for approval');
    },
  },
  {
    patterns: ['the client is counted in the summary count of changes to approve'],
    run: async (ctx) => {
      const n = Number((await figure(ctx).innerText()).trim());
      ctx.assert(n >= 1, `count is ${n}`);
    },
  },
  {
    patterns: ['the client appears when the list is filtered to only changes waiting'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('group', { name: 'Show' })
        .getByRole('button', { name: /To approve/ })
        .click();
      const n = await ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME }).count();
      ctx.assert(n === 1, 'client not in filtered list');
    },
  },
  {
    patterns: ['the user opens global search and finds the client'],
    run: async (ctx) => searchFor(ctx),
  },
  {
    patterns: ['the user finds the client in global search'],
    aliasOf: 'the user opens global search and finds the client',
  },
  {
    patterns: ['the client shows the waiting mark in the search results'],
    run: async (ctx) => {
      const n = await ctx.searchOption.locator('i.dot').count();
      ctx.assert(n === 1, 'no waiting mark');
    },
  },
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page
        .getByRole('status')
        .filter({ hasText: /approved/i })
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the new address is effective at once'],
    run: async (ctx) => {
      const t = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(t.includes(NEW_ADDRESS.line1), 'effective address not updated');
      const c = await currentChange(ctx);
      ctx.assert(c.status === 'EFFECTIVE', 'change not effective');
    },
  },
  {
    patterns: ["the change history adds an entry with the approver's name, role and time"],
    run: async (ctx) => {
      const h = card(ctx).getByRole('region', { name: 'History', exact: true });
      const items = h.getByRole('listitem');
      const last = items.last();
      const t = await last.innerText();
      ctx.assert(t.includes('Taylor Brooks'), 'approver name missing');
      ctx.assert(t.includes('Tax Operations'), 'approver role missing');
      ctx.assert((await last.locator('time').count()) === 1, 'time missing');
    },
  },
  {
    patterns: ['an approval confirmation is shown as for a Supervising Principal approval'],
    run: async (ctx) => {
      const n = await ctx.page
        .getByRole('status')
        .filter({ hasText: /approved/i })
        .count();
      ctx.assert(n >= 1, 'no approval confirmation');
    },
  },
  {
    patterns: ['an Advisor attempts to approve the change for Tax Operations'],
    run: async (ctx) => {
      ctx.lastStatus = (
        await call(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: USERS.ADVISOR })
      ).status;
    },
  },
  {
    patterns: ['a Supervising Principal user attempts to approve the change for Tax Operations'],
    run: async (ctx) => {
      ctx.lastStatus = (
        await call(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
          actor: USERS.SUPERVISING_PRINCIPAL,
        })
      ).status;
    },
  },
  {
    patterns: ['a Tax Operations user attempts to approve the change'],
    run: async (ctx) => {
      ctx.lastStatus = (
        await call(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
          actor: USERS.TAX_OPERATIONS,
        })
      ).status;
    },
  },
  { patterns: ['the approval is refused'], run: async (ctx) => refused(ctx) },
  { patterns: ['the refusal is refused'], run: async (ctx) => refused(ctx) },
  {
    patterns: ['the change remains waiting for Tax Operations'],
    run: async (ctx) => remainsStatus(ctx, 'PENDING_TAX_APPROVAL'),
  },
  {
    patterns: ['the change remains waiting for Supervising Principal approval'],
    run: async (ctx) => remainsStatus(ctx, 'PENDING_PRINCIPAL_APPROVAL'),
  },
  {
    patterns: ['a Tax Operations user attempts to refuse the change without a reason'],
    run: async (ctx) => tryRefuseUi(ctx, ''),
  },
  {
    patterns: [
      'a Tax Operations user attempts to refuse the change with a reason over 200 characters',
    ],
    run: async (ctx) => tryRefuseUi(ctx, 'x'.repeat(201)),
  },
  {
    patterns: ['the refusal is not accepted'],
    run: async (ctx) => {
      const c = await currentChange(ctx);
      ctx.assert(c.status !== 'REJECTED', 'the change was rejected');
    },
  },
  {
    patterns: ['the reason field says a reason is required'],
    run: async (ctx) => {
      const field = card(ctx).getByLabel('Refusal reason');
      const id = await field.getAttribute('aria-describedby');
      ctx.assert(id, 'reason field has no error message');
      const t = await ctx.page
        .locator('#' + id.split(' ').join(', #'))
        .first()
        .innerText();
      ctx.assert(/required/i.test(t), 'message does not say a reason is required');
    },
  },
  {
    patterns: ['an Advisor attempts to refuse the change'],
    run: async (ctx) => {
      ctx.lastStatus = (
        await call(ctx, `/api/address-changes/${ctx.changeId}/reject`, {
          actor: USERS.ADVISOR,
          reason: 'No',
        })
      ).status;
    },
  },
  {
    patterns: ['a Tax Operations user attempts to refuse the change'],
    run: async (ctx) => {
      ctx.lastStatus = (
        await call(ctx, `/api/address-changes/${ctx.changeId}/reject`, {
          actor: USERS.TAX_OPERATIONS,
          reason: 'No',
        })
      ).status;
    },
  },
  {
    patterns: ['a Tax Operations user has refused an out-of-state change with a reason'],
    run: async (ctx) => {
      await createChange(ctx, true);
      ctx.reason = 'Incorrect state on file';
      await call(ctx, `/api/address-changes/${ctx.changeId}/reject`, {
        actor: USERS.TAX_OPERATIONS,
        reason: ctx.reason,
      });
    },
  },
  {
    patterns: ['a client has a refused out-of-state change and no other pending change'],
    aliasOf: 'a Tax Operations user has refused an out-of-state change with a reason',
  },
  {
    patterns: ['the refusal reason is shown on the change card'],
    run: async (ctx) => {
      const t = await card(ctx).locator('p.notice').innerText();
      ctx.assert(t.includes(ctx.reason), 'reason not on card');
    },
  },
  {
    patterns: ['the refusal reason is shown in the change history'],
    run: async (ctx) => {
      const t = await card(ctx).getByRole('region', { name: 'History', exact: true }).innerText();
      ctx.assert(t.includes(ctx.reason), 'reason not in history');
    },
  },
  {
    patterns: ['the client is not shown as waiting for approval in the rows'],
    run: async (ctx) => {
      const t = await ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME }).innerText();
      ctx.assert(!/awaiting approval/i.test(t), 'row shows waiting for approval');
    },
  },
  {
    patterns: ['the client is not counted in the summary count of changes to approve'],
    run: async (ctx) => {
      const n = Number((await figure(ctx).innerText()).trim());
      ctx.assert(n === 0, `count is ${n}`);
    },
  },
  {
    patterns: ['the client does not appear when the list is filtered to only changes waiting'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('group', { name: 'Show' })
        .getByRole('button', { name: /To approve/ })
        .click();
      const n = await ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME }).count();
      ctx.assert(n === 0, 'client still in filtered list');
    },
  },
  {
    patterns: ['the mailing address note does not say a change is waiting for approval'],
    run: async (ctx) => {
      const t = await ctx.page
        .getByRole('region', { name: 'Mailing address', exact: true })
        .innerText();
      ctx.assert(!/waiting for approval/i.test(t), 'note says waiting for approval');
    },
  },
  {
    patterns: ['the client does not show the waiting mark in the search results'],
    run: async (ctx) => {
      const n = await ctx.searchOption.locator('i.dot').count();
      ctx.assert(n === 0, 'waiting mark shown');
    },
  },
];
