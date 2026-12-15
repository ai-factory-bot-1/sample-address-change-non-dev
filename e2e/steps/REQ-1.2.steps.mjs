/* eslint-disable -- generated code */
const ACTORS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  TAX_OPERATIONS: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const CLIENT = 'C-1001';
const addr = (n) => ({
  line1: `${n} Broadway`,
  city: 'New York',
  state: 'NY',
  postalCode: '10006',
});

async function post(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), json };
}
async function propose(ctx, n = 1) {
  return post(ctx, `/api/clients/${ctx.clientId}/address-changes`, {
    actor: ACTORS.ADVISOR,
    proposedAddress: addr(n),
  });
}
async function waitingPrincipal(ctx) {
  ctx.clientId = CLIENT;
  const r = await propose(ctx);
  ctx.assert(r.status === 201, 'could not create address change');
  ctx.changeId = r.json.addressChanges[0].id;
}
async function waitingTax(ctx, approver = ACTORS.SUPERVISING_PRINCIPAL) {
  await waitingPrincipal(ctx);
  ctx.approver = approver;
  const r = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: approver });
  ctx.assert(r.status === 200, 'could not give Supervising Principal approval');
}
async function getChange(ctx) {
  const res = await ctx.page.request.get(`${ctx.baseUrl}/api/clients/${ctx.clientId}`);
  const j = await res.json();
  return j.addressChanges.find((c) => c.id === ctx.changeId);
}
async function openClient(ctx) {
  await ctx.page.goto(`${ctx.baseUrl}/clients/${ctx.clientId}`);
}
async function pickRole(ctx, label) {
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption({ label });
}

export default [
  {
    patterns: [
      'a client page with an address change waiting for Tax Operations is open as Advisor',
    ],
    run: async (ctx) => {
      await waitingTax(ctx);
      await openClient(ctx);
      await pickRole(ctx, 'Advisor');
      await ctx.page
        .getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true })
        .waitFor();
    },
  },
  {
    patterns: ['the user picks Tax Operations in the top bar'],
    run: async (ctx) => {
      await pickRole(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['the page shows the actions available to Tax Operations without a reload'],
    run: async (ctx) => {
      const card = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      await card
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor({ timeout: 5000 });
      await card
        .getByRole('button', { name: 'Refuse address change', exact: true })
        .waitFor({ timeout: 5000 });
    },
  },
  {
    patterns: ['a client has an address change waiting for Supervising Principal approval'],
    run: async (ctx) => {
      await waitingPrincipal(ctx);
    },
  },
  {
    patterns: ['a client has an address change waiting for Tax Operations'],
    run: async (ctx) => {
      await waitingTax(ctx);
    },
  },
  {
    patterns: ['an Advisor tries to send another address change for that client'],
    run: async (ctx) => {
      const r = await propose(ctx, 2);
      ctx.secondStatus = r.status;
    },
  },
  {
    patterns: ['the new change is refused while the first is waiting'],
    run: async (ctx) => {
      ctx.assert(
        ctx.secondStatus === 409,
        `expected the new change to be refused, got status ${ctx.secondStatus}`,
      );
    },
  },
  {
    patterns: [
      'the address change form is replaced by a locked note that the change is waiting for approval',
    ],
    run: async (ctx) => {
      await openClient(ctx);
      await pickRole(ctx, 'Advisor');
      const section = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await section.waitFor();
      ctx.assert(
        (await section
          .getByRole('button', { name: 'Submit address change', exact: true })
          .count()) === 0,
        'the form is still shown',
      );
      const text = (await section.innerText()).toLowerCase();
      ctx.assert(
        text.includes('waiting for approval'),
        'no locked note about waiting for approval',
      );
    },
  },
  {
    patterns: ['a user opens the Clients page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
      await ctx.page.getByText('Address changes to approve', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['the address changes to approve count includes that change'],
    run: async (ctx) => {
      const item = ctx.page.locator('*:has(> :text-is("Address changes to approve"))').last();
      const text = await item.innerText();
      const n = parseInt(
        text.replace(/Address changes to approve/i, '').match(/\d+/)?.[0] ?? '0',
        10,
      );
      ctx.assert(n >= 1, `count is ${n}, expected it to include the change`);
    },
  },
  {
    patterns: ['the note names Tax Operations as the role it is with'],
    run: async (ctx) => {
      const item = ctx.page.locator('*:has(> :text-is("Address changes to approve"))').last();
      const text = await item.innerText();
      ctx.assert(/Tax Operations/.test(text), `note does not name Tax Operations: ${text}`);
    },
  },
  {
    patterns: ["the client's row shows an awaiting approval status"],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: ctx.clientId });
      const text = (await row.innerText()).toLowerCase();
      ctx.assert(text.includes('awaiting approval'), 'row has no awaiting approval status');
    },
  },
  {
    patterns: ['a user presses To approve on the Clients page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
    },
  },
  {
    patterns: ['the client is shown among the clients with a change waiting for approval'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: ctx.clientId });
      ctx.assert((await row.count()) === 1, 'client is not shown in the To approve list');
    },
  },
  {
    patterns: ['a user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx);
      await ctx.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
    },
  },
  {
    patterns: [
      'the mailing address card says the change is waiting for approval and the current address stays in effect until then',
    ],
    run: async (ctx) => {
      const text = (
        await ctx.page.getByRole('region', { name: 'Mailing address', exact: true }).innerText()
      ).toLowerCase();
      ctx.assert(
        text.includes('waiting for approval'),
        'card does not say the change is waiting for approval',
      );
      ctx.assert(
        /stays in effect|remains in effect/.test(text),
        'card does not say the current address stays in effect',
      );
    },
  },
  {
    patterns: ['a user searches for that client in global search'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page
        .getByRole('button', { name: /Search/ })
        .first()
        .click();
      await ctx.page
        .getByRole('combobox', { name: 'Search clients and applications', exact: true })
        .fill(ctx.clientId);
    },
  },
  {
    patterns: ['the client result is marked as waiting for someone'],
    run: async (ctx) => {
      const opt = ctx.page.getByRole('option').filter({ hasText: ctx.clientId });
      await opt.waitFor();
      ctx.assert((await opt.locator('i.dot').count()) === 1, 'result has no waiting marker');
    },
  },
  {
    patterns: [
      'an address change is waiting for Tax Operations after Supervising Principal approval',
    ],
    run: async (ctx) => {
      await waitingTax(ctx);
    },
  },
  {
    patterns: ['an Advisor tries to give the second approval'],
    run: async (ctx) => {
      const r = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
        actor: ACTORS.ADVISOR,
      });
      ctx.approveStatus = r.status;
    },
  },
  {
    patterns: [
      'the approval is refused and the change stays waiting for Tax Operations',
      'the second approval is refused and the change stays waiting for Tax Operations',
    ],
    run: async (ctx) => {
      ctx.assert(
        ctx.approveStatus >= 400,
        `approval was not refused (status ${ctx.approveStatus})`,
      );
      const c = await getChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_OPERATIONS_APPROVAL', `change status is ${c.status}`);
    },
  },
  {
    patterns: ['a person gave the Supervising Principal approval for an out-of-state change'],
    run: async (ctx) => {
      await waitingTax(ctx);
    },
  },
  {
    patterns: ['that same person tries to give the second approval as Tax Operations'],
    run: async (ctx) => {
      const r = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
        actor: { name: ctx.approver.name, role: 'TAX_OPERATIONS' },
      });
      ctx.approveStatus = r.status;
    },
  },
  {
    patterns: ['an address change for a client has been refused by Tax Operations'],
    run: async (ctx) => {
      await waitingTax(ctx);
      const r = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: ACTORS.TAX_OPERATIONS,
        reason: 'Tax documents are incomplete.',
      });
      ctx.assert(r.status === 200, 'could not refuse the change');
      ctx.refusedId = ctx.changeId;
    },
  },
  {
    patterns: ['an Advisor sends a fresh address change for that client'],
    run: async (ctx) => {
      const r = await propose(ctx, 7);
      ctx.freshStatus = r.status;
      ctx.freshJson = r.json;
    },
  },
  {
    patterns: ['the fresh change is accepted'],
    run: async (ctx) => {
      ctx.assert(ctx.freshStatus === 201, `fresh change got status ${ctx.freshStatus}`);
    },
  },
  {
    patterns: ['the refused change remains in the history'],
    run: async (ctx) => {
      const res = await ctx.page.request.get(`${ctx.baseUrl}/api/clients/${ctx.clientId}`);
      const j = await res.json();
      const old = j.addressChanges.find((c) => c.id === ctx.refusedId);
      ctx.assert(old && old.status === 'REFUSED', 'refused change is missing from the history');
    },
  },
];
