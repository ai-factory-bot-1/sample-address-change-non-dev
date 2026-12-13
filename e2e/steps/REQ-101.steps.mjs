/* eslint-disable -- generated code */
const CLIENT = 'C-1001';
const ROLE_KEYS = {
  Advisor: 'ADVISOR',
  'Supervising Principal': 'SUPERVISING_PRINCIPAL',
  Operations: 'OPERATIONS',
  'Tax Operations': 'TAX_OPERATIONS',
};
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX_OPERATIONS: { name: 'Tara Nguyen', role: 'TAX_OPERATIONS' },
};
const OUT = { line1: '100 Broadway', city: 'New York', state: 'NY', postalCode: '10005' };
const SAME = { line1: '7 Witherspoon Street', city: 'Princeton', state: 'NJ', postalCode: '08542' };

const actor = (label) => USERS[ROLE_KEYS[label]];
const rolesOf = (text) =>
  text
    .split(/,| or /)
    .map((s) => s.trim())
    .filter(Boolean);

async function setRole(ctx, label) {
  const key = ROLE_KEYS[label];
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.evaluate((k) => window.localStorage.setItem('advisor-workstation.role', k), key);
}
async function openClient(ctx, label) {
  await setRole(ctx, label);
  await ctx.page.goto(ctx.baseUrl + '/clients/' + CLIENT);
  await ctx.page.getByTestId('effective-address').waitFor();
}
async function post(ctx, url, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + url, { data: body });
  const json = await res.json().catch(() => null);
  return { ok: res.ok(), status: res.status(), json };
}
async function getView(ctx) {
  const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + CLIENT);
  return res.json();
}
async function propose(ctx, address) {
  const r = await post(ctx, `/api/clients/${CLIENT}/address-changes`, {
    actor: USERS.ADVISOR,
    proposedAddress: address,
  });
  ctx.assert(r.ok, 'could not propose address change: ' + JSON.stringify(r.json));
  ctx.changeId = r.json.addressChanges[0].id;
  ctx.proposed = address;
}
async function approveApi(ctx, label, who) {
  return post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: who ?? actor(label) });
}
async function givenFirst(ctx) {
  const before = await getView(ctx);
  ctx.original = before.client.effectiveAddress;
  await propose(ctx, OUT);
}
async function givenSecond(ctx, who) {
  const view = await getView(ctx);
  const open = (view.addressChanges || []).find((c) => c.status === 'PENDING_TAX_APPROVAL');
  if (open) {
    ctx.changeId = open.id;
    return;
  }
  const first = (view.addressChanges || []).find((c) => c.status === 'PENDING_PRINCIPAL_APPROVAL');
  if (first) {
    ctx.changeId = first.id;
    const r0 = await approveApi(ctx, 'Supervising Principal', who);
    ctx.assert(r0.ok, 'first approval failed');
    return;
  }
  await givenFirst(ctx);
  const r = await approveApi(ctx, 'Supervising Principal', who);
  ctx.assert(r.ok, 'first approval failed');
}
async function givenEffective(ctx) {
  await givenSecond(ctx);
  const r = await approveApi(ctx, 'Tax Operations');
  ctx.assert(r.ok, 'second approval failed');
}
const card = (ctx) => ctx.page.locator('article[aria-label^="Address change"]').first();
const effectiveText = async (ctx) => await ctx.page.getByTestId('effective-address').innerText();
const norm = (s) => s.replace(/\s+/g, ' ').toLowerCase();

async function approveUi(ctx, label) {
  await openClient(ctx, label);
  await ctx.page.getByRole('button', { name: 'Approve address change' }).click();
  await ctx.page.waitForTimeout(500);
}
async function fillForm(ctx, a) {
  const p = ctx.page;
  await p.getByLabel('Street address').fill(a.line1);
  await p.getByLabel('City').fill(a.city);
  await p.getByLabel('State', { exact: true }).selectOption(a.state);
  await p.getByLabel('ZIP code').fill(a.postalCode);
}
async function checkWaitingFor(ctx, label, expected) {
  await ctx.page.waitForTimeout(100);
  const c = card(ctx);
  await c.waitFor();
  const text = await c.innerText();
  ctx.assert(
    norm(text).includes('waiting for') && text.includes(expected),
    `card should say waiting for ${expected}: ${text}`,
  );
  ctx.assert(
    (await c.getByRole('button', { name: /approve/i }).count()) === 0,
    `${label} should not be offered approval`,
  );
}
async function historyText(ctx) {
  return card(ctx).locator('.history').innerText();
}

const roleOpen = (label) => async (ctx) => {
  ctx.role = label;
  await openClient(ctx, label);
};

export default [
  {
    patterns: ['the application is open'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['the user opens the Acting as picker in the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as').waitFor();
      await ctx.page.getByLabel('Acting as').focus();
    },
  },
  {
    patterns: ['the choices are Advisor, Supervising Principal, Operations and Tax Operations'],
    run: async (ctx) => {
      const opts = (await ctx.page.getByLabel('Acting as').locator('option').allInnerTexts()).map(
        (s) => s.trim(),
      );
      for (const r of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations'])
        ctx.assert(opts.includes(r), `missing choice ${r}: ${opts}`);
      ctx.assert(opts.length === 4, 'expected exactly four choices: ' + opts);
    },
  },
  {
    patterns: ['the user selects Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as').selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: [
      "the top bar shows the fixed demo person for Tax Operations with that person's name and initials",
    ],
    run: async (ctx) => {
      const chip = ctx.page.locator('.topbar .user-chip');
      const t = await chip.innerText();
      ctx.assert(t.includes('Tara Nguyen'), 'top bar should show Tara Nguyen: ' + t);
      ctx.assert(/\bTN\b/.test(t), 'top bar should show initials TN: ' + t);
    },
  },

  // Givens
  {
    patterns: [
      'an out-of-state address change for a client is waiting for its first approval',
      'an out-of-state address change is waiting for its first approval',
    ],
    run: givenFirst,
  },
  {
    patterns: [
      'an out-of-state address change for a client has the Supervising Principal approval and is waiting for its second approval',
      'an out-of-state address change for a client is waiting for its second approval',
      'an out-of-state address change is waiting for its second approval',
      'an out-of-state address change for a client has the Supervising Principal approval and is waiting for Tax Operations',
    ],
    run: (ctx) => givenSecond(ctx),
  },
  {
    patterns: [
      'an out-of-state address change for a client was approved first by a named Supervising Principal',
    ],
    run: (ctx) => givenSecond(ctx, { name: 'Tara Nguyen', role: 'SUPERVISING_PRINCIPAL' }),
  },
  {
    patterns: [
      'an out-of-state address change for a client is already effective',
      'an out-of-state address change for a client has been approved by a Supervising Principal and then by Tax Operations',
    ],
    run: givenEffective,
  },
  {
    patterns: [
      'a client has a current mailing address in one state and no pending change',
      'a client has no pending address change',
    ],
    run: async (ctx) => {
      ctx.original = (await getView(ctx)).client.effectiveAddress;
    },
  },

  // Opening the client
  {
    patterns: ['a user acting as Supervising Principal opens the client'],
    run: roleOpen('Supervising Principal'),
  },
  {
    patterns: ['a user acting as Tax Operations opens the client'],
    run: roleOpen('Tax Operations'),
  },
  {
    patterns: ['a user acting as Advisor or Tax Operations opens the client'],
    run: async (ctx) => {
      ctx.roles = ['Advisor', 'Tax Operations'];
      await openClient(ctx, 'Advisor');
    },
  },
  {
    patterns: ['a user acting as Advisor or Supervising Principal opens the client'],
    run: async (ctx) => {
      ctx.roles = ['Advisor', 'Supervising Principal'];
      await openClient(ctx, 'Advisor');
    },
  },
  { patterns: ['a user opens the client page'], run: roleOpen('Advisor') },
  {
    patterns: ['the change offers the approval control'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: /approve/i })
        .waitFor({ timeout: 5000 });
    },
  },
  {
    patterns: [
      'the page says the change is waiting for a Supervising Principal instead of offering approval',
    ],
    run: async (ctx) => {
      for (const r of ctx.roles) {
        await openClient(ctx, r);
        await checkWaitingFor(ctx, r, 'Supervising Principal');
      }
    },
  },
  {
    patterns: [
      'the page says the change is waiting for Tax Operations instead of offering approval',
    ],
    run: async (ctx) => {
      for (const r of ctx.roles) {
        await openClient(ctx, r);
        await checkWaitingFor(ctx, r, 'Tax Operations');
      }
    },
  },

  // Summary
  ...[['Supervising Principal'], ['Tax Operations'], ['Advisor']].map(([r]) => ({
    patterns: [`a user acting as ${r} views the Clients summary`],
    run: async (ctx) => {
      await setRole(ctx, r);
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.locator('.summary').waitFor();
    },
  })),
  {
    patterns: ['the count of changes awaiting approval is described as waiting for the user'],
    run: async (ctx) => {
      const stat = ctx.page.locator('.summary .stat', { hasText: 'to approve' });
      const t = await stat.innerText();
      ctx.assert(
        /1/.test(t) && /waiting for you/i.test(t),
        'summary should say waiting for you: ' + t,
      );
    },
  },
  {
    patterns: ['the count of changes awaiting approval is described as with Tax Operations'],
    run: async (ctx) => {
      const stat = ctx.page.locator('.summary .stat', { hasText: 'to approve' });
      const t = await stat.innerText();
      ctx.assert(
        /1/.test(t) && /with tax operations/i.test(t),
        'summary should say with Tax Operations: ' + t,
      );
    },
  },

  // Proposing
  {
    patterns: ['a user acting as Advisor proposes a new mailing address in a different state'],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
      ctx.original = await effectiveText(ctx);
      ctx.proposed = OUT;
      await fillForm(ctx, OUT);
      await ctx.page.getByRole('button', { name: 'Submit address change' }).click();
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['a user acting as Advisor proposes a new mailing address in the same state'],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
      ctx.proposed = SAME;
      await fillForm(ctx, SAME);
      await ctx.page.getByRole('button', { name: 'Submit address change' }).click();
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      "a user acting as Advisor enters a proposed state different from the client's current state",
    ],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
      await ctx.page.getByLabel('State', { exact: true }).selectOption('NY');
    },
  },
  {
    patterns: [
      'a user acting as Advisor opens the address-change form without selecting a proposed state',
    ],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
    },
  },
  {
    patterns: ["the current address remains the client's effective address"],
    run: async (ctx) => {
      const t = norm(await effectiveText(ctx));
      ctx.assert(
        t.includes('nassau street') && !t.includes('broadway'),
        'effective address changed: ' + t,
      );
    },
  },
  {
    patterns: [
      'the change waits for Supervising Principal approval and then Tax Operations approval',
    ],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(
        /awaiting supervising principal approval/i.test(t),
        'status should await Supervising Principal: ' + t,
      );
      ctx.assert(
        /Supervising Principal approval/.test(t) && /Tax Operations approval/.test(t),
        'steps missing: ' + t,
      );
    },
  },
  {
    patterns: [
      'the State tax residency certification and State withholding election form are flagged for review',
    ],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(
        /State tax residency certification/i.test(t),
        'residency certification not flagged',
      );
      ctx.assert(/State withholding election form/i.test(t), 'withholding election not flagged');
    },
  },
  {
    patterns: ["the new address becomes the client's effective address immediately"],
    run: async (ctx) => {
      const t = norm(await effectiveText(ctx));
      ctx.assert(t.includes('witherspoon'), 'new address not effective: ' + t);
    },
  },
  {
    patterns: ['the change needs no Supervising Principal or Tax Operations approval'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(/effective/i.test(t), 'change should be effective: ' + t);
      ctx.assert(!/awaiting/i.test(t), 'change should not await approval: ' + t);
      ctx.assert(!/Needs you|Waiting for approval/.test(t), 'change should need no approval: ' + t);
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: /approve/i })
          .count()) === 0,
        'approval offered',
      );
      ctx.assert(/no approval needed/i.test(t), 'should say no approval needed: ' + t);
    },
  },
  {
    patterns: ['no tax documents are flagged for review'],
    run: async (ctx) => {
      const n = await card(ctx).locator('.doc-list li').count();
      ctx.assert(n === 0, 'documents flagged: ' + n);
    },
  },
  {
    patterns: [
      'the form says the move waits for Supervising Principal approval and then Tax Operations approval before it takes effect',
    ],
    run: async (ctx) => {
      const t = await ctx.page.locator('.route-hint').innerText();
      ctx.assert(
        /Supervising Principal/.test(t) &&
          /Tax Operations/.test(t) &&
          /before it takes effect/i.test(t),
        'hint: ' + t,
      );
    },
  },
  {
    patterns: [
      'the form says a move to another state needs both Supervising Principal and Tax Operations approval',
    ],
    run: async (ctx) => {
      const t = await ctx.page.locator('.route-hint').innerText();
      ctx.assert(
        /another state/i.test(t) && /Supervising Principal/.test(t) && /Tax Operations/.test(t),
        'hint: ' + t,
      );
    },
  },

  // Approving
  {
    patterns: ['a user acting as Supervising Principal approves the change'],
    run: (ctx) => approveUi(ctx, 'Supervising Principal'),
  },
  {
    patterns: ['a user acting as Tax Operations approves the change'],
    run: (ctx) => approveUi(ctx, 'Tax Operations'),
  },
  {
    patterns: ['a user acting as Tax Operations with the same name approves the change'],
    run: (ctx) => approveUi(ctx, 'Tax Operations'),
  },
  {
    patterns: ["the change history records the approval with the approver's name, role and time"],
    run: async (ctx) => {
      const t = await historyText(ctx);
      ctx.assert(
        /Approved/.test(t) && t.includes('Priya Shah') && t.includes('Supervising Principal'),
        'history: ' + t,
      );
      const time = await card(ctx).locator('.history time').allInnerTexts();
      ctx.assert(time.length >= 2 && time.every((x) => x.trim()), 'history times missing');
    },
  },
  {
    patterns: ['the change is passed on to Tax Operations'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(/awaiting tax operations approval/i.test(t), 'should await Tax Operations: ' + t);
    },
  },
  {
    patterns: ["the proposed address is not the client's effective address"],
    run: async (ctx) => {
      const view = await getView(ctx);
      const a = view.client.effectiveAddress;
      ctx.assert(
        a.line1 !== OUT.line1 && a.state !== OUT.state,
        'proposed address is effective: ' + JSON.stringify(a),
      );
    },
  },
  {
    patterns: ["the proposed address becomes the client's effective address"],
    run: async (ctx) => {
      const t = norm(await effectiveText(ctx));
      ctx.assert(t.includes('broadway'), 'proposed address not effective: ' + t);
    },
  },
  {
    patterns: ['the change is marked Effective'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.badge').innerText();
      ctx.assert(/^\s*effective\s*$/i.test(t), 'badge: ' + t);
    },
  },
  {
    patterns: [
      "the change history records the Tax Operations approval with the approver's name, role and time, followed by an address-effective event",
    ],
    run: async (ctx) => {
      const items = await card(ctx).locator('.history li').allInnerTexts();
      const i = items.findIndex(
        (x) => /Approved/.test(x) && x.includes('Tara Nguyen') && x.includes('Tax Operations'),
      );
      ctx.assert(i >= 0, 'no Tax Operations approval in history: ' + items.join(' | '));
      ctx.assert(
        i + 1 < items.length && /effective/i.test(items[i + 1]),
        'address-effective event should follow: ' + items.join(' | '),
      );
      const times = await card(ctx).locator('.history li').nth(i).locator('time').innerText();
      ctx.assert(times.trim(), 'approval time missing');
    },
  },
  {
    patterns: ['the app refuses the approval and says that two different people must approve'],
    run: async (ctx) => {
      const t = await ctx.page.locator('main').innerText();
      ctx.assert(/two different people/i.test(t), 'refusal message missing: ' + t);
    },
  },

  // Refused approvals
  {
    patterns: [
      'a user acting as Advisor, Operations or Tax Operations tries to approve the change',
    ],
    run: async (ctx) => {
      ctx.results = [];
      for (const r of ['Advisor', 'Operations', 'Tax Operations'])
        ctx.results.push(await approveApi(ctx, r));
    },
  },
  {
    patterns: [
      'a user acting as Advisor, Operations or Supervising Principal tries to approve the change',
    ],
    run: async (ctx) => {
      ctx.results = [];
      for (const r of ['Advisor', 'Operations', 'Supervising Principal'])
        ctx.results.push(await approveApi(ctx, r));
    },
  },
  {
    patterns: [
      'an actor acting as Tax Operations sends an approval request for the change directly to the API',
    ],
    run: async (ctx) => {
      ctx.results = [await approveApi(ctx, 'Tax Operations')];
    },
  },
  {
    patterns: ['a user acting as Supervising Principal requests approval of the change'],
    run: async (ctx) => {
      ctx.results = [await approveApi(ctx, 'Supervising Principal')];
    },
  },
  {
    patterns: ['a user acting as Tax Operations requests approval of the change again'],
    run: async (ctx) => {
      ctx.results = [await approveApi(ctx, 'Tax Operations')];
    },
  },
  {
    patterns: ['the app refuses the approval', 'the API refuses the approval'],
    run: async (ctx) => {
      ctx.assert(ctx.results?.length, 'no approval attempt recorded');
      for (const r of ctx.results)
        ctx.assert(
          !r.ok && r.status >= 400 && r.status < 500,
          'approval not refused, status ' + r.status,
        );
    },
  },
  {
    patterns: [
      'the app refuses the approval and applies nothing',
      'nothing is applied to the change',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.results?.length, 'no approval attempt recorded');
      for (const r of ctx.results)
        ctx.assert(
          !r.ok && r.status >= 400 && r.status < 500,
          'approval not refused, status ' + r.status,
        );
      const view = await getView(ctx);
      const change = view.addressChanges.find((c) => c.id === ctx.changeId);
      ctx.assert(change, 'change missing');
      const approvals = change.history.filter((e) => e.action === 'Approved').length;
      const status = change.status;
      const expected = ctx.expectedApprovals ?? null;
      if (expected !== null) ctx.assert(approvals === expected, 'approvals changed');
      ctx.assert(
        (status === 'PENDING_PRINCIPAL_APPROVAL' && approvals === 0) ||
          (status === 'PENDING_TAX_APPROVAL' && approvals === 1) ||
          (status === 'EFFECTIVE' && approvals === 2),
        `unexpected change state ${status} with ${approvals} approvals`,
      );
      ctx.assert(
        ctx.results.every((r) => !r.ok),
        'an approval went through',
      );
    },
  },
  {
    patterns: ['the change remains waiting for its first approval'],
    run: async (ctx) => {
      const view = await getView(ctx);
      const change = view.addressChanges.find((c) => c.id === ctx.changeId);
      ctx.assert(change.status === 'PENDING_PRINCIPAL_APPROVAL', 'status: ' + change.status);
      ctx.assert(!change.history.some((e) => e.action === 'Approved'), 'an approval was recorded');
    },
  },

  // Confirmation
  {
    patterns: ['the confirmation and outcome notice say the change now waits for Tax Operations'],
    run: async (ctx) => {
      const toast = ctx.page.locator('.toast').filter({ hasText: /approved/i });
      let ok = true;
      try {
        await toast.first().waitFor({ state: 'visible', timeout: 3000 });
      } catch {
        ok = false;
      }
      ctx.assert(ok, 'confirmation toast missing');
      const notice = ctx.page.locator('.notice').filter({ hasText: /tax operations/i });
      let found = true;
      try {
        await notice.first().waitFor({ state: 'visible', timeout: 3000 });
      } catch {
        found = false;
      }
      ctx.assert(found, 'outcome notice missing');
      const t = norm(await notice.first().innerText());
      ctx.assert(
        /waits? for tax operations/.test(t),
        'outcome notice does not say it waits for Tax Operations: ' + t,
      );
    },
  },
  {
    patterns: ["the client's displayed address is unchanged"],
    run: async (ctx) => {
      const t = norm(await effectiveText(ctx));
      ctx.assert(
        t.includes('nassau street') && !t.includes('broadway'),
        'displayed address changed: ' + t,
      );
    },
  },
  {
    patterns: ['the confirmation and outcome notice appear'],
    run: async (ctx) => {
      const t = await ctx.page.locator('body').innerText();
      ctx.assert(/Change AC-\S+ approved/i.test(t), 'confirmation toast missing');
      ctx.assert(/Approved\. The new address is effective/i.test(t), 'outcome notice missing');
    },
  },
  {
    patterns: ["the client's displayed address is updated to the proposed address"],
    run: async (ctx) => {
      const t = norm(await effectiveText(ctx));
      ctx.assert(t.includes('100 broadway') && t.includes('new york'), 'address not updated: ' + t);
    },
  },

  // Card
  {
    patterns: [
      'the change card shows progress through Requested, Supervising Principal approval, Tax Operations approval and In effect',
    ],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      const order = [
        'Requested',
        'Supervising Principal approval',
        'Tax Operations approval',
        'In effect',
      ].map((s) => t.indexOf(s));
      ctx.assert(
        order.every((i) => i >= 0),
        'steps missing: ' + t,
      );
      ctx.assert(
        order.every((x, i) => i === 0 || x > order[i - 1]),
        'steps out of order',
      );
    },
  },
  {
    patterns: ['the status says the change is waiting for Tax Operations approval'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.badge').innerText();
      ctx.assert(/Tax Operations/.test(t) && /await|wait/i.test(t), 'status: ' + t);
    },
  },
  {
    patterns: ["the change history shows both approvals with the approver's name, role and time"],
    run: async (ctx) => {
      const items = await card(ctx).locator('.history li').allInnerTexts();
      const sp = items.find(
        (x) =>
          /Approved/.test(x) && x.includes('Priya Shah') && x.includes('Supervising Principal'),
      );
      const tax = items.find(
        (x) => /Approved/.test(x) && x.includes('Tara Nguyen') && x.includes('Tax Operations'),
      );
      ctx.assert(sp && tax, 'both approvals not in history: ' + items.join(' | '));
      const times = await card(ctx).locator('.history time').allInnerTexts();
      ctx.assert(times.length >= 3 && times.every((x) => x.trim()), 'times missing');
    },
  },
  {
    patterns: [
      'the card shows the flagged tax documents, the previous and proposed addresses and the date the new address took effect',
    ],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(
        /State tax residency certification/i.test(t) && /State withholding election form/i.test(t),
        'flagged documents missing',
      );
      ctx.assert(/nassau street/i.test(t), 'previous address missing');
      ctx.assert(/100 Broadway/i.test(t), 'proposed address missing');
      const inEffect = await card(ctx)
        .locator('.steps, ol')
        .filter({ hasText: 'In effect' })
        .first()
        .innerText();
      ctx.assert(
        /\d{4}|\d{1,2}:\d{2}/.test(inEffect.split('In effect').pop()),
        'effective date missing: ' + inEffect,
      );
    },
  },

  // List
  {
    patterns: ['a user views the client list'],
    run: async (ctx) => {
      await setRole(ctx, 'Advisor');
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.locator('tbody tr').first().waitFor();
    },
  },
  {
    patterns: ["the client's row shows the change as awaiting Tax Operations approval"],
    run: async (ctx) => {
      const t = await ctx.page.locator('tbody tr', { hasText: 'Jordan Lee' }).innerText();
      ctx.assert(/Awaiting Tax Operations approval/i.test(t), 'row: ' + t);
    },
  },
  {
    patterns: ["the client's row shows the change as awaiting Supervising Principal approval"],
    run: async (ctx) => {
      const t = await ctx.page.locator('tbody tr', { hasText: 'Jordan Lee' }).innerText();
      ctx.assert(/Awaiting Supervising Principal approval/i.test(t), 'row: ' + t);
    },
  },
];
