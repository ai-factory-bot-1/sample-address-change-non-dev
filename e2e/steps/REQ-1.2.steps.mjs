/* eslint-disable -- generated code */
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  TAX_OPERATIONS: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const CLIENT = 'C-1001';
const OLD_ADDR = '41 Nassau Street, Princeton, NJ 08542';
const OUT_STATE = { line1: '9 Elm Street', city: 'Austin', state: 'TX', postalCode: '73301' };
const SAME_STATE = {
  line1: '77 Witherspoon Street',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08540',
};

async function post(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  return { status: res.status(), body: await res.json().catch(() => null) };
}
async function propose(ctx, address) {
  const r = await post(ctx, `/api/clients/${CLIENT}/address-changes`, {
    actor: USERS.ADVISOR,
    proposedAddress: address,
  });
  ctx.assert(r.status === 201, 'could not create the address change');
  ctx.changeId = r.body.addressChanges[0].id;
  ctx.newAddress = address;
  return r;
}
const approve = (ctx, role) =>
  post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: USERS[role] });
async function openClient(ctx, role) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.evaluate((r) => window.localStorage.setItem('advisor-workstation.role', r), role);
  await ctx.page.goto(ctx.baseUrl + '/clients/' + CLIENT);
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
}
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
const fmt = (a) => `${a.line1}, ${a.city}, ${a.state} ${a.postalCode}`;
const effective = (ctx) => ctx.page.getByTestId('effective-address');

export default [
  {
    patterns: ['a client has an address change waiting for Supervising Principal approval'],
    run: async (ctx) => {
      await propose(ctx, OUT_STATE);
    },
  },
  {
    patterns: ['a Tax Operations user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['no address change form is shown'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('button', { name: 'Submit address change', exact: true })
        .waitFor({ state: 'detached' });
      ctx.assert(
        (await ctx.page.getByLabel('Street address').count()) === 0,
        'address change form is shown',
      );
    },
  },
  {
    patterns: ['no Supervising Principal approve button is shown'],
    run: async (ctx) => {
      const n = await ctx.page
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count();
      ctx.assert(n === 0, 'an approve button is shown');
    },
  },
  {
    patterns: ['an Advisor has submitted an out-of-state address change for a client'],
    run: async (ctx) => {
      await propose(ctx, OUT_STATE);
    },
  },
  {
    patterns: ['a Supervising Principal user approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'SUPERVISING_PRINCIPAL');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page
        .getByText(/Approved\./)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the change is held for Tax Operations instead of becoming effective'],
    run: async (ctx) => {
      const text = await card(ctx).innerText();
      ctx.assert(
        /Tax Operations/i.test(text) && !/In effect\s*\n?\s*\d/.test(text),
        'change not held for Tax Operations',
      );
      const r = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + CLIENT);
      const j = await r.json();
      const ch = j.addressChanges.find((c) => c.id === ctx.changeId);
      ctx.assert(ch.status === 'PENDING_TAX_APPROVAL', 'status is ' + ch.status);
    },
  },
  {
    patterns: ["the client's effective mailing address is unchanged"],
    run: async (ctx) => {
      const t = await effective(ctx).innerText();
      ctx.assert(t.includes(OLD_ADDR), 'effective address changed: ' + t);
    },
  },
  {
    patterns: ['a client lives in a state and an Advisor is acting'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the Advisor submits a different valid address in the same state'],
    run: async (ctx) => {
      const p = ctx.page;
      await p.getByLabel('Street address').fill(SAME_STATE.line1);
      await p.getByLabel('City').fill(SAME_STATE.city);
      await p
        .getByLabel('State')
        .selectOption(SAME_STATE.state)
        .catch(async () => {
          await p.getByLabel('State').fill(SAME_STATE.state);
        });
      await p.getByLabel('ZIP code').fill(SAME_STATE.postalCode);
      await p.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await p.getByText('The new address is effective.').waitFor();
      ctx.newAddress = SAME_STATE;
      const j = await (await p.request.get(ctx.baseUrl + '/api/clients/' + CLIENT)).json();
      ctx.changeId = j.addressChanges[0].id;
    },
  },
  {
    patterns: ['the change is effective immediately with no approval step'],
    run: async (ctx) => {
      const c = card(ctx);
      const text = await c.innerText();
      ctx.assert(/effective/i.test(text), 'change is not shown as effective');
      ctx.assert(
        (await c.getByRole('button', { name: 'Approve address change', exact: true }).count()) ===
          0,
        'approve button shown',
      );
      ctx.assert(!/Principal approval|Tax Operations approval/.test(text), 'approval step shown');
    },
  },
  {
    patterns: ['no tax documents are flagged'],
    run: async (ctx) => {
      const n = await card(ctx).getByText('Tax documents that may be affected').count();
      ctx.assert(n === 0, 'tax documents are flagged');
    },
  },
  {
    patterns: ["the client's effective mailing address is the new address"],
    run: async (ctx) => {
      const t = await effective(ctx).innerText();
      ctx.assert(t.includes(fmt(ctx.newAddress)), 'effective address is ' + t);
    },
  },
  {
    patterns: [
      'an out-of-state change has been approved by a Supervising Principal and is waiting for Tax Operations',
    ],
    run: async (ctx) => {
      await propose(ctx, OUT_STATE);
      const r = await approve(ctx, 'SUPERVISING_PRINCIPAL');
      ctx.assert(r.status === 200, 'principal approval failed');
    },
  },
  {
    patterns: ['the change card shows the old address and the new address'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(t.includes(OLD_ADDR), 'old address missing');
      ctx.assert(t.includes(fmt(OUT_STATE)), 'new address missing');
    },
  },
  {
    patterns: ['the flagged tax documents remain visible'],
    run: async (ctx) => {
      const c = card(ctx);
      await c.getByText('Tax documents that may be affected').waitFor();
      ctx.assert(
        (await c
          .getByRole('listitem')
          .filter({ hasText: 'State tax residency certification' })
          .count()) > 0,
        'flagged document missing',
      );
    },
  },
  {
    patterns: ['the whole history remains visible'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(/Address change requested/i.test(t), 'request entry missing');
      ctx.assert(/Approved/i.test(t) && /Priya Shah/.test(t), 'principal approval entry missing');
    },
  },
  {
    patterns: ['the card shows Tax Operations approval as the current step'],
    run: async (ctx) => {
      const step = card(ctx).locator('li[aria-current], [aria-current="step"]').first();
      const t = await step.innerText();
      ctx.assert(/Tax Operations/i.test(t), 'current step is: ' + t);
    },
  },
  {
    patterns: ['a Tax Operations user has approved a change waiting for tax review'],
    run: async (ctx) => {
      await propose(ctx, OUT_STATE);
      ctx.assert(
        (await approve(ctx, 'SUPERVISING_PRINCIPAL')).status === 200,
        'principal approval failed',
      );
      ctx.assert((await approve(ctx, 'TAX_OPERATIONS')).status === 200, 'tax approval failed');
    },
  },
  {
    patterns: ['a Tax Operations user attempts to approve the same change again'],
    run: async (ctx) => {
      ctx.second = await approve(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the second approval is refused'],
    run: async (ctx) => {
      ctx.assert(
        ctx.second.status >= 400 && ctx.second.status < 500,
        'second approval got status ' + ctx.second.status,
      );
    },
  },
];
