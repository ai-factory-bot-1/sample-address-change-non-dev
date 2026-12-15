/* eslint-disable -- generated code */
const NY = { line1: '200 Park Avenue', city: 'New York', state: 'NY', postalCode: '10166' };
const USERS = {
  advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  principal: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  tax: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const CLIENT = 'C-1001';

async function post(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  ctx.assert(res.ok(), `POST ${path} failed: ${res.status()}`);
  return res.json();
}
async function propose(ctx) {
  const view = await post(ctx, `/api/clients/${CLIENT}/address-changes`, {
    actor: USERS.advisor,
    proposedAddress: NY,
  });
  return view.addressChanges[0].id;
}
async function openClient(ctx, role) {
  await ctx.page.goto(ctx.baseUrl + '/');
  await ctx.page.evaluate((r) => window.localStorage.setItem('advisor-workstation.role', r), role);
  await ctx.page.goto(ctx.baseUrl + '/clients/' + CLIENT);
}

export default [
  {
    patterns: ['a user is on any page of the app'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/');
    },
  },
  {
    patterns: ['the user opens the Acting as picker in the top bar'],
    run: async (ctx) => {
      ctx.picker = ctx.page.getByLabel('Acting as', { exact: true });
      await ctx.picker.waitFor();
    },
  },
  {
    patterns: ['Tax Operations is offered alongside Advisor, Supervising Principal and Operations'],
    run: async (ctx) => {
      const opts = (await ctx.picker.locator('option').allTextContents()).map((t) => t.trim());
      for (const o of ['Tax Operations', 'Advisor', 'Supervising Principal', 'Operations'])
        ctx.assert(opts.includes(o), `Option ${o} missing`);
    },
  },
  {
    patterns: ['the user chooses Tax Operations'],
    run: async (ctx) => {
      await ctx.picker.selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: ['the top bar shows an acting user for Tax Operations'],
    run: async (ctx) => {
      const header = ctx.page.locator('header.topbar');
      await header.getByText('Taylor Brooks').waitFor();
      const label = await ctx.page
        .getByLabel('Acting as', { exact: true })
        .locator('option:checked')
        .textContent();
      ctx.assert(label.includes('Tax Operations'), 'Picker does not show Tax Operations');
    },
  },
  {
    patterns: ['the app is reloaded'],
    run: async (ctx) => {
      await ctx.page.reload();
    },
  },
  {
    patterns: ['Tax Operations is still the acting role'],
    run: async (ctx) => {
      const picker = ctx.page.getByLabel('Acting as', { exact: true });
      await picker.waitFor();
      const label = await picker.locator('option:checked').textContent();
      ctx.assert(label.includes('Tax Operations'), 'Tax Operations not kept after reload');
      await ctx.page.locator('header.topbar').getByText('Taylor Brooks').waitFor();
    },
  },
  {
    patterns: [
      'an out-of-state change waiting for Tax Operations has been approved by a Supervising Principal',
    ],
    run: async (ctx) => {
      ctx.changeId = await propose(ctx);
      await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: USERS.principal });
    },
  },
  {
    patterns: ['a Tax Operations user refuses the change with a reason'],
    run: async (ctx) => {
      ctx.reason = 'Wrong tax forms';
      await openClient(ctx, 'TAX_OPERATIONS');
      const card = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      await card.getByLabel('Refusal reason', { exact: true }).fill(ctx.reason);
      await card.getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await card.getByText(ctx.reason).first().waitFor();
    },
  },
  {
    patterns: ['the change is marked rejected and can never become effective'],
    run: async (ctx) => {
      const card = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      const text = await card.textContent();
      ctx.assert(/reject|refus/i.test(text), 'Change not marked rejected');
      ctx.assert(
        (await card.getByRole('button', { name: /approve|refuse/i }).count()) === 0,
        'Change still has approve/refuse actions',
      );
      ctx.assert(
        (await card.getByText('In effect', { exact: true }).count()) === 0,
        'Change shows In effect',
      );
    },
  },
  {
    patterns: ['the client keeps the old address'],
    run: async (ctx) => {
      const text = await ctx.page.getByTestId('effective-address').textContent();
      ctx.assert(!/New York|NY|10166/.test(text), 'Address changed: ' + text);
    },
  },
  {
    patterns: ['the history records the refusal, its reason and who refused it with role and time'],
    run: async (ctx) => {
      const card = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      const items = card
        .getByRole('region', { name: 'History', exact: true })
        .getByRole('listitem');
      const last = items.last();
      const text = await last.textContent();
      ctx.assert(/refus|reject/i.test(text), 'No refusal entry');
      ctx.assert(text.includes(ctx.reason), 'Reason missing');
      ctx.assert(
        text.includes('Taylor Brooks') && text.includes('Tax Operations'),
        'Actor/role missing',
      );
      ctx.assert((await last.locator('time').getAttribute('datetime')) !== null, 'Time missing');
    },
  },
  {
    patterns: ['the Supervising Principal approval remains visible in the history'],
    run: async (ctx) => {
      const card = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      const hist = card.getByRole('region', { name: 'History', exact: true });
      const text = await hist.textContent();
      ctx.assert(
        /Approved/i.test(text) &&
          text.includes('Priya Shah') &&
          text.includes('Supervising Principal'),
        'Principal approval missing',
      );
    },
  },
  {
    patterns: ['entries already recorded are unchanged'],
    run: async (ctx) => {
      const card = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      const hist = card.getByRole('region', { name: 'History', exact: true });
      const items = hist.getByRole('listitem');
      ctx.assert((await items.count()) >= 3, 'Expected request, approval and refusal entries');
      const first = await items.first().textContent();
      ctx.assert(/Alex Morgan/.test(first), 'Request entry changed');
      const texts = await items.allTextContents();
      ctx.assert(
        texts.some((t) => /Approved/i.test(t) && t.includes('Priya Shah')),
        'Approval entry changed',
      );
    },
  },
  {
    patterns: ['a client has a refused out-of-state change'],
    run: async (ctx) => {
      ctx.changeId = await propose(ctx);
      await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: USERS.principal });
      await post(ctx, `/api/address-changes/${ctx.changeId}/reject`, {
        actor: USERS.tax,
        reason: 'Wrong tax forms',
      });
    },
  },
  {
    patterns: ['an Advisor submits a fresh address change for the client'],
    run: async (ctx) => {
      const res = await ctx.page.request.post(
        ctx.baseUrl + `/api/clients/${CLIENT}/address-changes`,
        {
          data: { actor: USERS.advisor, proposedAddress: NY },
        },
      );
      ctx.freshStatus = res.status();
      ctx.freshOk = res.ok();
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the fresh change is accepted'],
    run: async (ctx) => {
      ctx.assert(ctx.freshOk, 'Fresh change refused, status ' + ctx.freshStatus);
    },
  },
  {
    patterns: ['the refused change stays on the client page'],
    run: async (ctx) => {
      const card = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      await card.waitFor();
      ctx.assert(
        /refus|reject/i.test(await card.textContent()),
        'Refused change not shown as refused',
      );
    },
  },
];
