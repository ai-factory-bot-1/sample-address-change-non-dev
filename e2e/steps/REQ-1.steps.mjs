/* eslint-disable -- generated code */
const USERS = {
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
const KEY = 'advisor-workstation.role';
const NY = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const NJ2 = { line1: '99 Witherspoon Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };

async function call(ctx, method, path, body) {
  const res = await ctx.page.request.fetch(ctx.baseUrl + path, {
    method,
    data: body,
    headers: { 'content-type': 'application/json' },
  });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), body: json };
}
async function setRole(ctx, role) {
  ctx.role = role;
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.evaluate(([k, r]) => window.localStorage.setItem(k, r), [KEY, role]);
  await ctx.page.reload();
}
async function view(ctx) {
  const r = await call(ctx, 'GET', `/api/clients/${ctx.clientId}`);
  return r.body;
}
async function latest(ctx) {
  return (await view(ctx)).addressChanges[0];
}
async function propose(ctx, address = NY) {
  ctx.clientId = ctx.clientId || 'C-1001';
  const r = await call(ctx, 'POST', `/api/clients/${ctx.clientId}/address-changes`, {
    actor: USERS.ADVISOR,
    proposedAddress: address,
  });
  ctx.assert(r.status === 201, 'could not propose change: ' + JSON.stringify(r.body));
  ctx.changeId = r.body.addressChanges[0].id;
  return r;
}
async function principalApprove(ctx) {
  const r = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/approve`, {
    actor: USERS.SUPERVISING_PRINCIPAL,
  });
  ctx.assert(r.status === 200, 'principal approval failed: ' + JSON.stringify(r.body));
}
async function waitingPrincipal(ctx) {
  await propose(ctx);
}
async function waitingTax(ctx) {
  await propose(ctx);
  await principalApprove(ctx);
}
async function rejected(ctx) {
  await waitingTax(ctx);
  const r = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/reject`, {
    actor: USERS.TAX_OPERATIONS,
    reason: 'Residency documents do not match',
  });
  ctx.assert(r.status === 200, 'reject failed: ' + JSON.stringify(r.body));
  ctx.reason = 'Residency documents do not match';
}
async function openClient(ctx) {
  await ctx.page.goto(`${ctx.baseUrl}/clients/${ctx.clientId}`);
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
}
function card(ctx) {
  return ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}` });
}
async function openClientAs(ctx, role) {
  await setRole(ctx, role);
  await openClient(ctx);
  await card(ctx).waitFor();
}
async function openList(ctx, role) {
  await setRole(ctx, role);
  await ctx.page.getByRole('heading', { name: 'Clients', level: 1 }).waitFor();
  await ctx.page.locator('tbody tr').first().waitFor();
}
function row(ctx) {
  return ctx.page.locator('tbody tr', {
    hasText: ctx.clientId === 'C-1001' ? 'Jordan Lee' : ctx.clientId,
  });
}
function summaryNote(ctx) {
  return ctx.page
    .locator('.stat')
    .filter({ hasText: 'Address changes to approve' })
    .locator('.stat-note');
}
const text = async (loc) => (await loc.innerText()).replace(/\s+/g, ' ');

export default [
  {
    patterns: ['the app is open on any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as').waitFor();
    },
  },
  {
    patterns: ['a user looks at the top bar'],
    run: async (ctx) => {
      await ctx.page.locator('header.topbar').waitFor();
    },
  },
  {
    patterns: [
      'the Acting as picker offers Tax Operations beside Advisor, Supervising Principal and Operations',
    ],
    run: async (ctx) => {
      const opts = (await ctx.page.getByLabel('Acting as').locator('option').allInnerTexts()).map(
        (s) => s.trim(),
      );
      for (const l of Object.values(LABELS))
        ctx.assert(opts.includes(l), `picker lacks ${l}; has ${opts.join(', ')}`);
    },
  },
  {
    patterns: ['a user picks Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as').selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: ['the user reloads the page in the same browser'],
    run: async (ctx) => {
      await ctx.page.reload();
    },
  },
  {
    patterns: ['the app starts with Tax Operations as the chosen role'],
    run: async (ctx) => {
      const sel = ctx.page.getByLabel('Acting as');
      await sel.waitFor();
      const v = await sel.evaluate((el) => el.options[el.selectedIndex].text.trim());
      ctx.assert(v === 'Tax Operations', `chosen role is ${v}`);
    },
  },
  {
    patterns: ['the acting role is Tax Operations'],
    run: async (ctx) => {
      await setRole(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the top bar renders'],
    run: async (ctx) => {
      await ctx.page.locator('header.topbar').waitFor();
    },
  },
  {
    patterns: [
      "the top bar shows the Tax Operations user's initials and name the same way as the other roles",
    ],
    run: async (ctx) => {
      const chip = ctx.page.locator('header.topbar .user-chip');
      const t = await text(chip);
      ctx.assert(t.includes('Taylor Brooks'), `user chip shows "${t}"`);
      ctx.assert(/\bTB\b/.test(t), `user chip lacks initials TB: "${t}"`);
      // compare with another role's rendering
      await setRole(ctx, 'ADVISOR');
      const other = await text(ctx.page.locator('header.topbar .user-chip'));
      ctx.assert(
        /\bAM\b/.test(other) && other.includes('Alex Morgan'),
        `advisor chip shows "${other}"`,
      );
    },
  },
  {
    patterns: ['a Tax Operations user takes an action that is recorded'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await waitingTax(ctx);
      await openClientAs(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByRole('button', { name: 'Approve address change' }).click();
      await ctx.page
        .getByText(/new address is effective/i)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the history records that named Tax Operations user as the actor'],
    run: async (ctx) => {
      const t = await text(card(ctx).locator('.history'));
      ctx.assert(/Taylor Brooks\s*·\s*Tax Operations/.test(t), `history: ${t}`);
    },
  },
  {
    patterns: ['a Tax Operations user makes a write request'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await waitingTax(ctx);
      ctx.res = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/reject`, {
        actor: USERS.TAX_OPERATIONS,
        reason: 'Check',
      });
    },
  },
  { patterns: ['the system checks the actor'], run: async () => {} },
  {
    patterns: ['the Tax Operations role is accepted as a valid role'],
    run: async (ctx) => {
      ctx.assert(
        ctx.res.status === 200,
        `status ${ctx.res.status}: ${JSON.stringify(ctx.res.body)}`,
      );
    },
  },
  {
    patterns: [
      'a move to another state is waiting for Tax Operations approval',
      'a change is waiting for Tax Operations approval',
      "a client's change is waiting for Tax Operations approval",
      'a move to another state has Supervising Principal approval and is waiting for Tax Operations approval',
    ],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await waitingTax(ctx);
    },
  },
  {
    patterns: [
      'a Tax Operations user gives the second approval',
      'a Tax Operations user approves the change',
    ],
    run: async (ctx) => {
      ctx.res = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/approve`, {
        actor: USERS.TAX_OPERATIONS,
      });
    },
  },
  {
    patterns: ['the approval is accepted for the Tax Operations role'],
    run: async (ctx) => {
      ctx.assert(
        ctx.res.status === 200,
        `status ${ctx.res.status}: ${JSON.stringify(ctx.res.body)}`,
      );
    },
  },
  {
    patterns: ['a client lives in NJ'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      const v = await view(ctx);
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'client is not in NJ');
      ctx.before = v.client.effectiveAddress;
    },
  },
  {
    patterns: ['an Advisor submits a valid address in another state'],
    run: async (ctx) => {
      await propose(ctx, NY);
    },
  },
  {
    patterns: [
      'the change waits for Supervising Principal approval and then Tax Operations approval',
    ],
    run: async (ctx) => {
      const c = await latest(ctx);
      ctx.assert(c.status === 'PENDING_PRINCIPAL_APPROVAL', `status ${c.status}`);
      await principalApprove(ctx);
      const c2 = await latest(ctx);
      ctx.assert(c2.status === 'PENDING_TAX_OPERATIONS_APPROVAL', `after principal: ${c2.status}`);
    },
  },
  {
    patterns: ["the client's current address stays in effect until both have approved"],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'address changed before both approvals');
      ctx.assert(v.addressChanges[0].status !== 'EFFECTIVE', 'change is already effective');
    },
  },
  {
    patterns: ['a move to another state is waiting for approval'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await waitingPrincipal(ctx);
    },
  },
  {
    patterns: ['a move to another state is waiting for Supervising Principal approval'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await waitingPrincipal(ctx);
    },
  },
  {
    patterns: ['the change is shown', 'the change card is shown'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
    },
  },
  {
    patterns: [
      'the state tax documents that may be affected stay flagged for review on the change',
    ],
    run: async (ctx) => {
      const docs = card(ctx).locator('.docs');
      const t = await text(docs);
      ctx.assert(/tax documents/i.test(t), `no tax document flag: ${t}`);
      ctx.assert((await docs.locator('li').count()) > 0, 'no flagged documents listed');
    },
  },
  {
    patterns: ['a Supervising Principal user approves the change'],
    run: async (ctx) => {
      await openClientAs(ctx, 'SUPERVISING_PRINCIPAL');
      await card(ctx).getByRole('button', { name: 'Approve address change' }).click();
      await ctx.page
        .getByText(/^Approved\./)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the change does not take effect'],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(v.addressChanges[0].status !== 'EFFECTIVE', 'change took effect');
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'address changed');
    },
  },
  {
    patterns: ['the change waits for Tax Operations approval', 'the change stays waiting'],
    run: async (ctx) => {
      const c = await latest(ctx);
      ctx.assert(
        c.status === 'PENDING_TAX_OPERATIONS_APPROVAL' || c.status === 'PENDING_PRINCIPAL_APPROVAL',
        `status ${c.status}`,
      );
      if (ctx.expectStatus) ctx.assert(c.status === ctx.expectStatus, `status ${c.status}`);
    },
  },
  {
    patterns: ["the Principal's approval is added to the change's history"],
    run: async (ctx) => {
      const c = await latest(ctx);
      ctx.assert(
        c.history.some((e) => e.action === 'Approved' && e.role === 'SUPERVISING_PRINCIPAL'),
        'no principal approval in history',
      );
      const t = await text(card(ctx).locator('.history'));
      ctx.assert(/Priya Shah\s*·\s*Supervising Principal/.test(t), `history UI: ${t}`);
    },
  },
  {
    patterns: ['the proposed address becomes effective'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 200, `approve status ${ctx.res.status}`);
      const v = await view(ctx);
      ctx.assert(
        v.addressChanges[0].status === 'EFFECTIVE',
        `status ${v.addressChanges[0].status}`,
      );
      ctx.assert(v.client.effectiveAddress.state === 'NY', 'client address not updated');
    },
  },
  {
    patterns: ['the mailing address on the client page updates to the proposed address'],
    run: async (ctx) => {
      await openClient(ctx);
      const t = await text(ctx.page.getByTestId('effective-address'));
      ctx.assert(t.includes('10 Broadway') && t.includes('New York'), `mailing address: ${t}`);
    },
  },
  {
    patterns: [
      "the history gains an entry with the approver's name, role and time after the Principal's entry and before the address takes effect",
    ],
    run: async (ctx) => {
      const h = (await latest(ctx)).history;
      const p = h.findIndex((e) => e.action === 'Approved' && e.role === 'SUPERVISING_PRINCIPAL');
      const t = h.findIndex((e) => e.action === 'Approved' && e.role === 'TAX_OPERATIONS');
      ctx.assert(p >= 0 && t > p, 'tax operations approval not after principal approval');
      ctx.assert(h[t].actor === 'Taylor Brooks' && h[t].at, 'entry lacks name or time');
      const eff = h.findIndex((e, i) => i > t && /effect/i.test(e.action + ' ' + e.detail));
      ctx.assert(eff === -1 || eff > t, 'order wrong');
      const ui = await text(card(ctx).locator('.history'));
      ctx.assert(/Taylor Brooks\s*·\s*Tax Operations/.test(ui), `history UI: ${ui}`);
    },
  },
  {
    patterns: [
      'the change card is shown to a Tax Operations user and to a user acting in another role',
    ],
    run: async (ctx) => {
      await openClientAs(ctx, 'TAX_OPERATIONS');
      ctx.taxApprove = await card(ctx)
        .getByRole('button', { name: /approve/i })
        .count();
      ctx.taxLocked = await text(card(ctx));
      await openClientAs(ctx, 'ADVISOR');
      ctx.otherApprove = await card(ctx)
        .getByRole('button', { name: /approve/i })
        .count();
      ctx.otherText = await text(card(ctx).locator('.approval'));
    },
  },
  {
    patterns: ['the approve action is shown only to the Tax Operations user'],
    run: async (ctx) => {
      ctx.assert(ctx.taxApprove > 0, 'Tax Operations user has no approve action');
      ctx.assert(ctx.otherApprove === 0, 'other role sees an approve action');
    },
  },
  {
    patterns: [
      'the locked note for the other user names Tax Operations as the approver the change is waiting for',
    ],
    run: async (ctx) => {
      ctx.assert(/Tax Operations/.test(ctx.otherText), `locked note: ${ctx.otherText}`);
    },
  },
  {
    patterns: ['a user acting in another role attempts to approve the change'],
    run: async (ctx) => {
      ctx.expectStatus = 'PENDING_TAX_OPERATIONS_APPROVAL';
      ctx.res = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/approve`, {
        actor: USERS.ADVISOR,
      });
    },
  },
  {
    patterns: ['the system refuses the approval with a message naming the role needed'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 403, `status ${ctx.res.status}`);
      ctx.assert(
        /Tax Operations/.test(ctx.res.body?.error?.message ?? ''),
        JSON.stringify(ctx.res.body),
      );
    },
  },
  {
    patterns: [
      "a Tax Operations user with the same person's name as the Supervising Principal approval attempts to approve it",
    ],
    run: async (ctx) => {
      ctx.expectStatus = 'PENDING_TAX_OPERATIONS_APPROVAL';
      ctx.res = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/approve`, {
        actor: { name: USERS.SUPERVISING_PRINCIPAL.name, role: 'TAX_OPERATIONS' },
      });
    },
  },
  {
    patterns: [
      'the system refuses the approval and explains that the two approvals must come from different people',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.res.status >= 400 && ctx.res.status < 500, `status ${ctx.res.status}`);
      const m = ctx.res.body?.error?.message ?? '';
      ctx.assert(/differ|different|same|two/i.test(m), `message: ${m}`);
    },
  },
  {
    patterns: ['a Tax Operations user rejects the change with a reason'],
    run: async (ctx) => {
      ctx.reason = 'Documents incomplete';
      ctx.res = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/reject`, {
        actor: USERS.TAX_OPERATIONS,
        reason: ctx.reason,
      });
    },
  },
  {
    patterns: ['the change is rejected with that reason'],
    run: async (ctx) => {
      ctx.assert(
        ctx.res.status === 200,
        `status ${ctx.res.status}: ${JSON.stringify(ctx.res.body)}`,
      );
      const c = await latest(ctx);
      ctx.assert(c.status === 'REJECTED', `status ${c.status}`);
      const r = c.history.find((e) => e.action === 'Rejected');
      ctx.assert(r && r.detail.includes(ctx.reason), 'reason not recorded');
    },
  },
  {
    patterns: ['a Tax Operations user attempts to reject the change without a reason'],
    run: async (ctx) => {
      ctx.expectStatus = 'PENDING_TAX_OPERATIONS_APPROVAL';
      ctx.res = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/reject`, {
        actor: USERS.TAX_OPERATIONS,
        reason: '   ',
      });
    },
  },
  {
    patterns: ['the system refuses the rejection'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status >= 400 && ctx.res.status < 500, `status ${ctx.res.status}`);
    },
  },
  {
    patterns: ['a user acting in another role attempts to reject the change'],
    run: async (ctx) => {
      ctx.expectStatus = 'PENDING_TAX_OPERATIONS_APPROVAL';
      ctx.res = await call(ctx, 'POST', `/api/address-changes/${ctx.changeId}/reject`, {
        actor: USERS.ADVISOR,
        reason: 'No',
      });
    },
  },
  {
    patterns: ['the system refuses the rejection with a message naming the role needed'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 403, `status ${ctx.res.status}`);
      ctx.assert(
        /Tax Operations/.test(ctx.res.body?.error?.message ?? ''),
        JSON.stringify(ctx.res.body),
      );
    },
  },
  {
    patterns: [
      'a move to another state has been rejected by a Tax Operations user',
      "a client's latest address change has been rejected",
    ],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await rejected(ctx);
    },
  },
  {
    patterns: ['the change and its history are shown', 'the client page is shown'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ["the client's current address stays in effect"],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'address changed');
      const t = await text(ctx.page.getByTestId('effective-address'));
      ctx.assert(t.includes('Nassau'), `mailing address: ${t}`);
    },
  },
  {
    patterns: [
      "the history gains a rejection entry with the reason, the rejecting person's name, role and time",
    ],
    run: async (ctx) => {
      const t = await text(card(ctx).locator('.history'));
      ctx.assert(/Rejected/.test(t) && t.includes(ctx.reason), `history: ${t}`);
      ctx.assert(/Taylor Brooks\s*·\s*Tax Operations/.test(t), `no actor/role: ${t}`);
      ctx.assert((await card(ctx).locator('.history time').count()) >= 3, 'entries lack time');
    },
  },
  {
    patterns: [
      "the history keeps the earlier request, the flagged tax documents and the Principal's approval",
    ],
    run: async (ctx) => {
      const t = await text(card(ctx).locator('.history'));
      ctx.assert(/Requested|Submitted|Proposed/i.test(t), `no request entry: ${t}`);
      ctx.assert(/Priya Shah\s*·\s*Supervising Principal/.test(t), `no principal approval: ${t}`);
      ctx.assert(/tax|document|flag/i.test(t), `no flagged documents in history: ${t}`);
      ctx.assert(/tax documents/i.test(await text(card(ctx))), 'card lacks flagged tax documents');
    },
  },
  {
    patterns: ['an Advisor submits a corrected change for that client'],
    run: async (ctx) => {
      ctx.rejectedId = ctx.changeId;
      ctx.res = await call(ctx, 'POST', `/api/clients/${ctx.clientId}/address-changes`, {
        actor: USERS.ADVISOR,
        proposedAddress: { ...NY, line1: '12 Broadway' },
      });
    },
  },
  {
    patterns: ['the corrected change is accepted'],
    run: async (ctx) => {
      ctx.assert(
        ctx.res.status === 201,
        `status ${ctx.res.status}: ${JSON.stringify(ctx.res.body)}`,
      );
    },
  },
  {
    patterns: ['the rejected change no longer counts as waiting for approval'],
    run: async (ctx) => {
      const v = await view(ctx);
      const old = v.addressChanges.find((c) => c.id === ctx.rejectedId);
      ctx.assert(old.status === 'REJECTED', 'old change not rejected');
      const pend = v.addressChanges.filter((c) => c.status.startsWith('PENDING'));
      ctx.assert(pend.length === 1 && pend[0].id !== ctx.rejectedId, 'wrong pending set');
    },
  },
  {
    patterns: [
      'the card shows the steps Requested, Supervising Principal approval, Tax Operations approval and In effect',
    ],
    run: async (ctx) => {
      const labels = (await card(ctx).locator('.step-label').allInnerTexts()).map((s) => s.trim());
      ctx.assert(
        JSON.stringify(labels) ===
          JSON.stringify([
            'Requested',
            'Supervising Principal approval',
            'Tax Operations approval',
            'In effect',
          ]),
        `steps: ${labels.join(' | ')}`,
      );
    },
  },
  {
    patterns: ['the card marks the step the change is waiting on'],
    run: async (ctx) => {
      const cur = card(ctx).locator('.step[aria-current="step"]');
      ctx.assert((await cur.count()) === 1, 'no single current step');
      ctx.assert(
        /Supervising Principal approval/.test(await text(cur)),
        `current: ${await text(cur)}`,
      );
    },
  },
  {
    patterns: [
      "the change card shows that it was rejected, with the reason and the rejecting person's name and time",
    ],
    run: async (ctx) => {
      const t = await text(card(ctx));
      ctx.assert(/Rejected/.test(t) && t.includes(ctx.reason), `card: ${t}`);
      ctx.assert(t.includes('Taylor Brooks'), 'rejecting name missing');
      ctx.assert(
        /Rejected:[^()]*\([^)]*Taylor Brooks,[^)]*\d/.test(t),
        `rejection time missing: ${t}`,
      );
    },
  },
  {
    patterns: ['the client page shows that the current address stays in effect'],
    run: async (ctx) => {
      const t = await text(ctx.page.locator('main'));
      ctx.assert(/current address stays in effect/i.test(t), 'no stays-in-effect note');
    },
  },
  {
    patterns: ['an Advisor is completing the address change form for a client'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await setRole(ctx, 'ADVISOR');
      await openClient(ctx);
    },
  },
  {
    patterns: ["the chosen state differs from the client's current state"],
    run: async (ctx) => {
      await ctx.page.getByLabel('State').selectOption('NY');
    },
  },
  {
    patterns: [
      'the route hint says the change needs Supervising Principal approval and then Tax Operations approval before it takes effect',
    ],
    run: async (ctx) => {
      const t = await text(ctx.page.locator('.route-hint'));
      ctx.assert(
        /Supervising Principal approval and then Tax Operations approval before it takes effect/i.test(
          t,
        ),
        `hint: ${t}`,
      );
    },
  },
  {
    patterns: ['an Advisor submits a valid new NJ address'],
    run: async (ctx) => {
      ctx.res = await call(ctx, 'POST', `/api/clients/${ctx.clientId}/address-changes`, {
        actor: USERS.ADVISOR,
        proposedAddress: NJ2,
      });
    },
  },
  {
    patterns: ['the change takes effect at once with no approval and no flagged documents'],
    run: async (ctx) => {
      ctx.assert(
        ctx.res.status === 201,
        `status ${ctx.res.status}: ${JSON.stringify(ctx.res.body)}`,
      );
      const c = ctx.res.body.addressChanges[0];
      ctx.assert(c.status === 'EFFECTIVE', `status ${c.status}`);
      ctx.assert(c.flaggedDocuments.length === 0, 'documents flagged');
      ctx.assert(ctx.res.body.client.effectiveAddress.line1 === NJ2.line1, 'address not updated');
      ctx.assert(!c.history.some((e) => e.action === 'Approved'), 'approval recorded');
    },
  },
  {
    patterns: ['a Tax Operations user opens the client list'],
    run: async (ctx) => {
      await openList(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['an Advisor opens the client list'],
    run: async (ctx) => {
      await openList(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['a user opens the client list'],
    run: async (ctx) => {
      await openList(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the client is labelled as waiting for Tax Operations approval'],
    run: async (ctx) => {
      const t = await text(row(ctx));
      ctx.assert(/Tax Operations/.test(t), `row: ${t}`);
    },
  },
  {
    patterns: ['the row is marked as needing a person'],
    run: async (ctx) => {
      const cls = (await row(ctx).getAttribute('class')) ?? '';
      ctx.assert(/needs-person/.test(cls), `row class: ${cls}`);
    },
  },
  {
    patterns: ['the row is not marked as needing the Advisor'],
    run: async (ctx) => {
      const cls = (await row(ctx).getAttribute('class')) ?? '';
      ctx.assert(!/needs-person/.test(cls), `row class: ${cls}`);
    },
  },
  {
    patterns: ['clients whose latest change is same-state or rejected are in the list'],
    run: async (ctx) => {
      // C-1001: rejected change; C-1003: same-state change; C-1002 has a seeded effective change
      ctx.clientId = 'C-1001';
      await rejected(ctx);
      ctx.rejectedClient = 'C-1001';
      const r = await call(ctx, 'POST', `/api/clients/C-1003/address-changes`, {
        actor: USERS.ADVISOR,
        proposedAddress: {
          line1: '600 Pine Street',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
        },
      });
      ctx.assert(
        r.status === 201 && r.body.addressChanges[0].status === 'EFFECTIVE',
        'same-state setup failed',
      );
    },
  },
  {
    patterns: ['those clients show no open change'],
    run: async (ctx) => {
      for (const name of ['Jordan Lee', 'Daniel Kim']) {
        const t = await text(ctx.page.locator('tbody tr', { hasText: name }));
        ctx.assert(/None open/i.test(t) && !/Awaiting/i.test(t), `${name} row: ${t}`);
      }
    },
  },
  {
    patterns: ['the summary note for address changes to approve says Waiting for you'],
    run: async (ctx) => {
      const t = await text(summaryNote(ctx));
      ctx.assert(/Waiting for you/i.test(t), `note: ${t}`);
    },
  },
  {
    patterns: ['the summary note for address changes to approve says whose turn it is'],
    run: async (ctx) => {
      const t = await text(summaryNote(ctx));
      ctx.assert(/Tax Operations/.test(t) && !/Waiting for you/i.test(t), `note: ${t}`);
    },
  },
];
