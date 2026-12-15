/* eslint-disable -- generated code */
const USERS = {
  Advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  'Supervising Principal': { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  'Tax Operations': { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
  Operations: { name: 'Sam Rivera', role: 'OPERATIONS' },
};
const CLIENT = 'C-1001';

async function setRole(ctx, label) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption({ label });
}

async function createChange(ctx) {
  const res = await ctx.page.request.post(`${ctx.baseUrl}/api/clients/${CLIENT}/address-changes`, {
    data: {
      actor: USERS.Advisor,
      proposedAddress: { line1: '1 Main Street', city: 'Austin', state: 'TX', postalCode: '73301' },
    },
  });
  const body = await res.json();
  ctx.changeId = body.addressChanges[0].id;
  ctx.clientId = CLIENT;
}

async function act(ctx, who, what) {
  const res = await ctx.page.request.post(
    `${ctx.baseUrl}/api/address-changes/${ctx.changeId}/${what}`,
    {
      data: { actor: USERS[who] },
    },
  );
  ctx.lastStatus = res.status();
  return res;
}

async function changeStatus(ctx) {
  const res = await ctx.page.request.get(`${ctx.baseUrl}/api/clients/${ctx.clientId}`);
  const body = await res.json();
  return body.addressChanges.find((c) => c.id === ctx.changeId).status;
}

async function refusedAndStays(ctx, status) {
  ctx.assert(ctx.lastStatus >= 400 && ctx.lastStatus < 500, 'the approval should be refused');
  ctx.assert((await changeStatus(ctx)) === status, `the change should stay ${status}`);
}

export default [
  {
    patterns: ['a user is on any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['the user opens the Acting as picker in the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).focus();
    },
  },
  {
    patterns: ['Tax Operations is offered alongside Advisor, Supervising Principal and Operations'],
    run: async (ctx) => {
      const texts = (
        await ctx.page.getByLabel('Acting as', { exact: true }).locator('option').allTextContents()
      ).map((t) => t.trim());
      for (const r of ['Tax Operations', 'Advisor', 'Supervising Principal', 'Operations']) {
        ctx.assert(texts.includes(r), `${r} should be offered`);
      }
    },
  },
  {
    patterns: ['a user is acting as Advisor'],
    run: async (ctx) => {
      await setRole(ctx, 'Advisor');
    },
  },
  {
    patterns: ['the user chooses Tax Operations in the top bar'],
    run: async (ctx) => {
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: ['the user reloads the app'],
    run: async (ctx) => {
      await ctx.page.reload();
    },
  },
  {
    patterns: ['Tax Operations is still the selected acting role'],
    run: async (ctx) => {
      const sel = ctx.page.getByLabel('Acting as', { exact: true });
      const text = await sel.locator('option:checked').textContent();
      ctx.assert(text.trim() === 'Tax Operations', 'Tax Operations should be selected');
    },
  },
  {
    patterns: ['the acting role is Tax Operations'],
    run: async (ctx) => {
      await setRole(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['the user looks at the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ["the acting user's name and initials are shown"],
    run: async (ctx) => {
      const chip = ctx.page.locator('header.topbar .user-chip');
      const text = await chip.textContent();
      ctx.assert(text.includes('Taylor Brooks'), 'name should be shown');
      ctx.assert(/\bTB/.test(text), 'initials should be shown');
    },
  },
  {
    patterns: ['a Tax Operations user opens a client page'],
    run: async (ctx) => {
      await setRole(ctx, 'Tax Operations');
      await ctx.page.goto(`${ctx.baseUrl}/clients/${CLIENT}`);
    },
  },
  {
    patterns: ['the user looks at the change mailing address card'],
    run: async (ctx) => {
      await ctx.page.getByRole('region', { name: 'Change mailing address', exact: true }).waitFor();
    },
  },
  {
    patterns: ['no address change form is shown to Tax Operations'],
    run: async (ctx) => {
      const card = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      ctx.assert((await card.locator('form').count()) === 0, 'no form should be shown');
      ctx.assert(
        (await card.getByRole('button', { name: 'Submit address change' }).count()) === 0,
        'no submit button',
      );
    },
  },
  {
    patterns: ['a locked note is shown instead'],
    run: async (ctx) => {
      const card = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      const text = (await card.textContent()).replace('Change mailing address', '').trim();
      ctx.assert(text.length > 0, 'a locked note should be shown');
    },
  },
  {
    patterns: [
      'an address change is waiting for Supervising Principal approval',
      'an address change is still waiting for Supervising Principal approval',
    ],
    run: async (ctx) => {
      await createChange(ctx);
    },
  },
  {
    patterns: [
      'a Tax Operations user tries to give the first approval',
      'a Tax Operations user tries to give the second approval',
    ],
    run: async (ctx) => {
      await act(ctx, 'Tax Operations', 'approve');
    },
  },
  {
    patterns: ['an Operations user tries to give the first approval'],
    run: async (ctx) => {
      await act(ctx, 'Operations', 'approve');
    },
  },
  {
    patterns: [
      'the approval is refused and the change stays waiting for the Supervising Principal',
    ],
    run: async (ctx) => {
      await refusedAndStays(ctx, 'PENDING_PRINCIPAL_APPROVAL');
    },
  },
  {
    patterns: [
      'an out-of-state address change has been requested and sent for Supervising Principal approval',
    ],
    run: async (ctx) => {
      await createChange(ctx);
    },
  },
  {
    patterns: ['a Supervising Principal approves the change'],
    run: async (ctx) => {
      const res = await act(ctx, 'Supervising Principal', 'approve');
      ctx.assert(res.ok(), 'principal approval should work');
      await ctx.page.goto(`${ctx.baseUrl}/clients/${ctx.clientId}`);
    },
  },
  {
    patterns: [
      'the history shows who approved, their role and the time, keeping the earlier entries',
    ],
    run: async (ctx) => {
      const article = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      const history = article.getByRole('region', { name: 'History', exact: true });
      const items = history.getByRole('listitem');
      const approved = items
        .filter({ hasText: 'Approved' })
        .filter({ hasText: 'Priya Shah' })
        .filter({ hasText: 'Supervising Principal' });
      ctx.assert((await approved.count()) > 0, 'approval entry with name and role should be shown');
      ctx.assert(
        (await approved.first().locator('time').count()) > 0,
        'approval time should be shown',
      );
      ctx.assert(
        (await items.filter({ hasText: 'Address change requested' }).count()) > 0,
        'requested entry kept',
      );
      ctx.assert(
        (await items.filter({ hasText: 'Sent for approval' }).count()) > 0,
        'sent entry kept',
      );
    },
  },
  {
    patterns: ['the history then records that the change is waiting for Tax Operations'],
    run: async (ctx) => {
      const article = ctx.page.getByRole('article', {
        name: `Address change ${ctx.changeId}`,
        exact: true,
      });
      const history = article.getByRole('region', { name: 'History', exact: true });
      const entry = history.getByRole('listitem').filter({ hasText: 'Waiting for Tax Operations' });
      ctx.assert((await entry.count()) > 0, 'history should record waiting for Tax Operations');
    },
  },
  {
    patterns: ['an address change is already effective'],
    run: async (ctx) => {
      await createChange(ctx);
      await act(ctx, 'Supervising Principal', 'approve');
      await act(ctx, 'Tax Operations', 'approve');
      ctx.assert((await changeStatus(ctx)) === 'EFFECTIVE', 'change should be effective');
    },
  },
  {
    patterns: ['a Tax Operations user tries to approve it again'],
    run: async (ctx) => {
      await act(ctx, 'Tax Operations', 'approve');
    },
  },
  {
    patterns: ['the approval is refused because the change is not waiting for Tax Operations'],
    run: async (ctx) => {
      ctx.assert(ctx.lastStatus >= 400 && ctx.lastStatus < 500, 'the approval should be refused');
      ctx.assert((await changeStatus(ctx)) === 'EFFECTIVE', 'change should stay effective');
    },
  },
];
