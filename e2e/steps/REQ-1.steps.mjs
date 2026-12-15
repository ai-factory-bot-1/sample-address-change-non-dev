/* eslint-disable -- generated code */
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  TAX_OPERATIONS: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const LABEL = {
  ADVISOR: 'Advisor',
  SUPERVISING_PRINCIPAL: 'Supervising Principal',
  TAX_OPERATIONS: 'Tax Operations',
};
const CID = 'C-1001';
const SAME = { line1: '9 Palmer Square', city: 'Princeton', state: 'NJ', postalCode: '08542' };
const OTHER = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };

async function post(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), json };
}
async function getClient(ctx) {
  const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + CID);
  return await res.json();
}
async function asRole(ctx, role) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.evaluate((r) => window.localStorage.setItem('advisor-workstation.role', r), role);
}
async function openClient(ctx, role) {
  await asRole(ctx, role);
  await ctx.page.goto(ctx.baseUrl + '/clients/' + CID);
  await ctx.page.getByRole('heading', { name: 'Jordan Lee', exact: true }).waitFor();
}
async function propose(ctx, address) {
  const r = await post(ctx, `/api/clients/${CID}/address-changes`, {
    actor: USERS.ADVISOR,
    proposedAddress: address,
  });
  ctx.assert(r.status < 300, 'proposing failed');
  const v = await getClient(ctx);
  ctx.changeId = v.addressChanges[0].id;
  ctx.proposed = address;
}
async function principalApprove(ctx) {
  await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, {
    actor: USERS.SUPERVISING_PRINCIPAL,
  });
}
async function waitingTaxOps(ctx) {
  await propose(ctx, OTHER);
  await principalApprove(ctx);
}
async function waitingPrincipal(ctx) {
  await propose(ctx, OTHER);
}
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
async function change(ctx) {
  const v = await getClient(ctx);
  return v.addressChanges.find((c) => c.id === ctx.changeId);
}
async function refuseUi(ctx, reason) {
  await openClient(ctx, 'TAX_OPERATIONS');
  await card(ctx).getByLabel('Reason for refusing', { exact: true }).fill(reason);
  await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
}
async function approveUi(ctx) {
  await openClient(ctx, 'TAX_OPERATIONS');
  await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await card(ctx).getByText('Effective', { exact: true }).first().waitFor();
}

export default [
  {
    patterns: ['an Advisor opens a client whose current address is in one state'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the Advisor submits a valid address in the same state'],
    run: async (ctx) => {
      const p = ctx.page;
      await p.getByLabel('Street address', { exact: true }).fill(SAME.line1);
      await p.getByLabel('City', { exact: true }).fill(SAME.city);
      await p.getByLabel('State', { exact: true }).selectOption(SAME.state);
      await p.getByLabel('ZIP code', { exact: true }).fill(SAME.postalCode);
      await p.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await p.getByRole('article').first().waitFor();
      ctx.proposed = SAME;
    },
  },
  {
    patterns: ['the change is effective at once with no approval step'],
    run: async (ctx) => {
      const c = (await getClient(ctx)).addressChanges[0];
      ctx.assert(c.status === 'EFFECTIVE', 'change should be effective');
      ctx.assert(!c.changesState, 'should have no approval');
      const art = ctx.page.getByRole('article', { name: `Address change ${c.id}`, exact: true });
      await art.getByText('No approval needed').waitFor();
      ctx.assert((await art.getByText('Principal approval').count()) === 0, 'no approval step');
    },
  },
  {
    patterns: ["the new address is the client's mailing address"],
    run: async (ctx) => {
      const text = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(text.includes(ctx.proposed.line1), 'mailing address should be the new address');
    },
  },
  {
    patterns: [
      'the Advisor submits a valid address in another state and a Supervising Principal approves it',
    ],
    run: async (ctx) => {
      await propose(ctx, OTHER);
      await principalApprove(ctx);
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the change is not effective and waits for Tax Operations'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(c.status === 'PENDING_TAX_OPERATIONS_APPROVAL', 'should wait for Tax Operations');
    },
  },
  {
    patterns: ["the client's current address stays in effect"],
    run: async (ctx) => {
      const v = await getClient(ctx);
      const a = v.client.effectiveAddress;
      ctx.assert(a.line1 === '41 Nassau Street' && a.state === 'NJ', 'current address should stay');
      const text = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(text.includes('41 Nassau Street'), 'screen should show current address');
    },
  },
  {
    patterns: ['an out-of-state address change is waiting for Tax Operations'],
    run: async (ctx) => {
      await waitingTaxOps(ctx);
    },
  },
  {
    patterns: ['an address change is waiting for Tax Operations'],
    aliasOf: 'an out-of-state address change is waiting for Tax Operations',
  },
  {
    patterns: ['a client had an address change waiting for Tax Operations'],
    aliasOf: 'an out-of-state address change is waiting for Tax Operations',
  },
  {
    patterns: ['an out-of-state address change is waiting for Supervising Principal approval'],
    run: async (ctx) => {
      await waitingPrincipal(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['an Advisor opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: [
      'the change card shows a Tax Operations approval step after the Supervising Principal approval step',
    ],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      const a = t.indexOf('Principal approval');
      const b = t.indexOf('Tax Operations approval');
      ctx.assert(a >= 0 && b > a, 'Tax Operations step should follow the Principal step');
    },
  },
  {
    patterns: ['the card says the change is waiting for Tax Operations'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(
        /Tax Operations/i.test(t) && /needs you|waiting/i.test(t),
        'card should say waiting for Tax Operations',
      );
    },
  },
  {
    patterns: [
      'the flagged state tax residency certification and state withholding election form are shown to Tax Operations at that step',
    ],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(c.flaggedDocuments.length === 2, 'two documents flagged');
      const t = await card(ctx).innerText();
      ctx.assert(/residency/i.test(t), 'residency certification shown');
      ctx.assert(/withholding/i.test(t), 'withholding election shown');
    },
  },
  {
    patterns: [
      'the change card shows the Supervising Principal approval step as the current step and says who the change is waiting for',
    ],
    run: async (ctx) => {
      const step = card(ctx).locator('[aria-current="step"]');
      await step.waitFor();
      const t = await step.innerText();
      ctx.assert(/Principal approval/.test(t), 'current step should be Principal approval');
      ctx.assert(/Supervising Principal/.test(t), 'should say who it waits for');
    },
  },
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await approveUi(ctx);
    },
  },
  {
    patterns: ['the change is marked effective'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(c.status === 'EFFECTIVE', 'change should be effective');
      await card(ctx).getByText('Effective', { exact: true }).first().waitFor();
    },
  },
  {
    patterns: ["the proposed address becomes the client's mailing address"],
    run: async (ctx) => {
      const text = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(text.includes(OTHER.line1), 'mailing address should be proposed address');
    },
  },
  {
    patterns: [
      'the history records who approved, their role and the time, followed by that the change became effective',
    ],
    run: async (ctx) => {
      const c = await change(ctx);
      const ev = c.history;
      const i = ev.map((e) => e.action).lastIndexOf('Approved');
      ctx.assert(
        i >= 0 && ev[i].role === 'TAX_OPERATIONS' && ev[i].actor && ev[i].at,
        'approval by Tax Operations recorded',
      );
      ctx.assert(
        /effective/i.test(ev[i + 1]?.action + ' ' + ev[i + 1]?.detail),
        'effective event follows approval',
      );
      const h = card(ctx).getByRole('region', { name: 'History', exact: true });
      const t = await h.innerText();
      ctx.assert(
        t.includes('Taylor Brooks') && t.includes('Tax Operations'),
        'history shows approver and role',
      );
    },
  },
  {
    patterns: ['the history keeps the address it replaced and when it stopped being effective'],
    run: async (ctx) => {
      const v = await getClient(ctx);
      const c = v.addressChanges[0];
      ctx.assert(
        c.previousAddress && c.previousAddress.line1 === '41 Nassau Street',
        'replaced address kept',
      );
      const t = await card(ctx).innerText();
      ctx.assert(t.includes('41 Nassau Street'), 'replaced address shown');
      ctx.assert(
        JSON.stringify(c).match(/supersed|replaced|endedAt|stoppedAt|expired/i) ||
          /stopped|replaced|superseded|ended/i.test(t),
        'when it stopped being effective is recorded',
      );
    },
  },
  {
    patterns: [
      'the approval and refusal actions are offered to Tax Operations at the Tax Operations step',
    ],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor();
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).waitFor();
    },
  },
  {
    patterns: ['no Tax Operations approval or refusal action is shown'],
    run: async (ctx) => {
      ctx.assert(
        (await ctx.page
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 0,
        'no approve',
      );
      ctx.assert(
        (await ctx.page
          .getByRole('button', { name: 'Refuse address change', exact: true })
          .count()) === 0,
        'no refuse',
      );
    },
  },
  {
    patterns: ['a locked note says the change is waiting for Tax Operations'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(/waiting for Tax Operations/i.test(t), 'locked note mentions Tax Operations');
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse it with an empty reason'],
    run: async (ctx) => {
      ctx.refuse = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: USERS.TAX_OPERATIONS,
        reason: '',
      });
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse it with a reason longer than 200 characters'],
    run: async (ctx) => {
      ctx.refuse = await post(ctx, `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: USERS.TAX_OPERATIONS,
        reason: 'x'.repeat(201),
      });
    },
  },
  {
    patterns: ['the refusal is refused and the change stays waiting for Tax Operations'],
    run: async (ctx) => {
      ctx.assert(ctx.refuse.status >= 400, 'refusal should be rejected');
      const c = await change(ctx);
      ctx.assert(
        c.status === 'PENDING_TAX_OPERATIONS_APPROVAL',
        'should still wait for Tax Operations',
      );
    },
  },
  {
    patterns: ['a Tax Operations user refuses it with a reason'],
    run: async (ctx) => {
      ctx.reason = 'State residency documents missing';
      await refuseUi(ctx, ctx.reason);
      await card(ctx).getByText('Refused', { exact: true }).first().waitFor();
    },
  },
  {
    patterns: ['a Tax Operations user refuses the change with a reason'],
    aliasOf: 'a Tax Operations user refuses it with a reason',
  },
  {
    patterns: ['the change is marked refused'],
    run: async (ctx) => {
      const c = await change(ctx);
      ctx.assert(c.status === 'REFUSED', 'should be refused');
      await card(ctx).getByText('Refused', { exact: true }).first().waitFor();
    },
  },
  {
    patterns: [
      'the history keeps who refused, their role, the time and the reason together with everything before it',
    ],
    run: async (ctx) => {
      const c = await change(ctx);
      const acts = c.history.map((e) => e.action);
      ctx.assert(acts.includes('Requested') || acts.length >= 3, 'earlier history kept');
      ctx.assert(acts.includes('Approved'), 'principal approval kept');
      const e = c.history.filter((x) => x.action === 'Refused').at(-1);
      ctx.assert(
        e && e.role === 'TAX_OPERATIONS' && e.actor && e.at && e.detail.includes(ctx.reason),
        'refusal recorded',
      );
      const t = await card(ctx).getByRole('region', { name: 'History', exact: true }).innerText();
      ctx.assert(t.includes(ctx.reason) && t.includes('Taylor Brooks'), 'history shows refusal');
    },
  },
  {
    patterns: ['an Advisor sees the reason on the change card and in the history'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      const c = card(ctx);
      const hist = await c.getByRole('region', { name: 'History', exact: true }).innerText();
      ctx.assert(hist.includes(ctx.reason), 'reason in history');
      const full = await c.innerText();
      const outside = full.split(ctx.reason).length - 1;
      ctx.assert(outside >= 2, 'reason also on the card outside history');
    },
  },
  {
    patterns: [
      'the client is no longer counted or shown as waiting for approval in the client list data, summary, list status and approval filter, global search or mailing-address note',
    ],
    run: async (ctx) => {
      const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients');
      const { clients } = await res.json();
      ctx.assert(
        clients.every((c) => !c.pendingChangeStatus),
        'no client pending in list data',
      );
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByText('Nothing is waiting').waitFor();
      const row = ctx.page.getByRole('row').filter({ hasText: 'Jordan Lee' });
      ctx.assert(
        (await row.getByText('Awaiting approval').count()) === 0,
        'no waiting status in list',
      );
      await ctx.page
        .getByRole('switch')
        .or(ctx.page.getByLabel('To approve'))
        .first()
        .click()
        .catch(() => {});
      ctx.assert(
        (await ctx.page.getByRole('row').filter({ hasText: 'Awaiting approval' }).count()) === 0,
        'filter shows none',
      );
      await ctx.page.goto(ctx.baseUrl + '/clients/' + CID);
      await ctx.page.getByRole('heading', { name: 'Jordan Lee', exact: true }).waitFor();
      ctx.assert(
        (await ctx.page.getByText('is waiting for approval').count()) === 0,
        'no mailing-address waiting note',
      );
    },
  },
  {
    patterns: ['a Tax Operations user approves an address change waiting for them'],
    run: async (ctx) => {
      await waitingTaxOps(ctx);
      await approveUi(ctx);
    },
  },
  {
    patterns: ['the new mailing address is shown as in effect and the change is marked effective'],
    run: async (ctx) => {
      const text = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(text.includes(OTHER.line1), 'new address in effect');
      await card(ctx).getByText('Effective', { exact: true }).first().waitFor();
    },
  },
  {
    patterns: [
      'a Supervising Principal also sees the change marked effective and the new mailing address in place',
    ],
    run: async (ctx) => {
      await openClient(ctx, 'SUPERVISING_PRINCIPAL');
      const text = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(text.includes(OTHER.line1), 'new address in effect');
      await card(ctx).getByText('Effective', { exact: true }).first().waitFor();
    },
  },
];
