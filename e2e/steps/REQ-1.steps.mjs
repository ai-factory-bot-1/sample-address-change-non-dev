/* eslint-disable -- generated code */
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX_OPERATIONS: { name: 'Tara Nguyen', role: 'TAX_OPERATIONS' },
};
const LABELS = {
  ADVISOR: 'Advisor',
  SUPERVISING_PRINCIPAL: 'Supervising Principal',
  OPERATIONS: 'Operations',
  TAX_OPERATIONS: 'Tax Operations',
};
const CLIENT = 'C-1001'; // Jordan Lee, NJ
const OTHER_STATE = { line1: '10 Main Street', city: 'Austin', state: 'TX', postalCode: '73301' };
const SAME_STATE = {
  line1: '99 Witherspoon Street',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08542',
};

async function api(ctx, method, path, body) {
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
async function view(ctx, clientId = ctx.clientId || CLIENT) {
  return (await api(ctx, 'GET', `/api/clients/${clientId}`)).body;
}
async function propose(ctx, address, clientId = CLIENT) {
  const r = await api(ctx, 'POST', `/api/clients/${clientId}/address-changes`, {
    actor: USERS.ADVISOR,
    proposedAddress: address,
  });
  ctx.clientId = clientId;
  ctx.lastStatus = r.status;
  if (r.status === 201) ctx.changeId = r.body.addressChanges[0].id;
  return r;
}
async function approveApi(ctx, role, name) {
  const actor = { ...USERS[role], ...(name ? { name } : {}) };
  return api(ctx, 'POST', `/api/address-changes/${ctx.changeId}/approve`, { actor });
}
async function toTax(ctx) {
  await propose(ctx, OTHER_STATE);
  await approveApi(ctx, 'SUPERVISING_PRINCIPAL');
}
async function changeData(ctx) {
  const v = await view(ctx);
  return v.addressChanges.find((c) => c.id === ctx.changeId);
}
async function actAs(ctx, role, path) {
  await ctx.page.goto(ctx.baseUrl + '/');
  await ctx.page.evaluate((r) => window.localStorage.setItem('advisor-workstation.role', r), role);
  await ctx.page.goto(ctx.baseUrl + path);
}
function card(ctx) {
  return ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
}
async function viewCard(ctx, role) {
  ctx.viewRole = role;
  await actAs(ctx, role, `/clients/${ctx.clientId || CLIENT}`);
  await card(ctx).waitFor();
}
async function tryAction(ctx, kind, role, body = {}) {
  ctx.before = JSON.stringify(await view(ctx));
  const r = await api(ctx, 'POST', `/api/address-changes/${ctx.changeId}/${kind}`, {
    actor: USERS[role],
    ...body,
  });
  ctx.result = r;
}
async function unchanged(ctx) {
  ctx.assert(JSON.stringify(await view(ctx)) === ctx.before, 'the change or client was modified');
}
async function listAs(ctx, role) {
  await actAs(ctx, role, '/clients');
  await ctx.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
  await ctx.page.getByRole('table').waitFor();
}
function stat(ctx) {
  return ctx.page
    .locator('.stat')
    .filter({ has: ctx.page.getByText('Address changes to approve', { exact: true }) });
}
const approveBtn = (ctx) =>
  card(ctx).getByRole('button', { name: 'Approve address change', exact: true });
const refuseBtn = (ctx) =>
  card(ctx).getByRole('button', { name: 'Refuse address change', exact: true });
const reasonBox = (ctx) => card(ctx).getByLabel('Refusal reason', { exact: true });

export default [
  // T01
  {
    patterns: ['a user is on any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['the user looks at the Acting as picker'],
    run: async (ctx) => {
      ctx.picker = ctx.page.getByLabel('Acting as', { exact: true });
      await ctx.picker.waitFor();
    },
  },
  {
    patterns: ['the picker offers Advisor, Supervising Principal, Operations and Tax Operations'],
    run: async (ctx) => {
      const opts = (await ctx.picker.locator('option').allTextContents()).map((s) => s.trim());
      for (const l of Object.values(LABELS)) ctx.assert(opts.includes(l), `picker lacks ${l}`);
    },
  },
  // T02
  {
    patterns: ['a user is acting as Advisor'],
    run: async (ctx) => {
      await actAs(ctx, 'ADVISOR', '/clients');
    },
  },
  {
    patterns: ['the user chooses Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
      ctx.names = [(await ctx.page.locator('.user-name').textContent()).trim()];
    },
  },
  {
    patterns: ['the top bar shows one fixed named person for Tax Operations'],
    run: async (ctx) => {
      ctx.assert(ctx.names[0].length > 0, 'no person named in the top bar');
    },
  },
  {
    patterns: ['the same named person is shown every time Tax Operations is chosen'],
    run: async (ctx) => {
      const picker = ctx.page.getByLabel('Acting as', { exact: true });
      await picker.selectOption({ label: 'Advisor' });
      await picker.selectOption({ label: 'Tax Operations' });
      const again = (await ctx.page.locator('.user-name').textContent()).trim();
      ctx.assert(again === ctx.names[0], `name changed from ${ctx.names[0]} to ${again}`);
    },
  },
  // T03 etc.
  {
    patterns: [
      'a change is waiting for Tax Operations',
      'changes are waiting for Tax Operations',
      "a client's change is waiting for Tax Operations",
    ],
    run: async (ctx) => {
      await toTax(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user sends a write request for that change'],
    run: async (ctx) => {
      await tryAction(ctx, 'approve', 'TAX_OPERATIONS');
    },
  },
  {
    patterns: [
      'the request is accepted as coming from a known role rather than rejected as unknown',
    ],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status !== 400 && ctx.result.status !== 403,
        `rejected with ${ctx.result.status}`,
      );
      ctx.assert(ctx.result.status === 200, `status ${ctx.result.status}`);
    },
  },
  // T04
  {
    patterns: ['a client has a current mailing address'],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      ctx.current = (await view(ctx)).client.effectiveAddress;
    },
  },
  {
    patterns: ['an Advisor user submits a new address in the same state'],
    run: async (ctx) => {
      await propose(ctx, SAME_STATE);
    },
  },
  {
    patterns: ['the new address takes effect at once'],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(v.client.effectiveAddress.line1 === SAME_STATE.line1, 'new address not effective');
      ctx.assert(v.addressChanges[0].status === 'EFFECTIVE', 'change not effective');
    },
  },
  {
    patterns: ['there is no approval step and no tax documents are flagged'],
    run: async (ctx) => {
      const c = await changeData(ctx);
      ctx.assert(c.flaggedDocuments.length === 0, 'tax documents flagged');
      await viewCard(ctx, 'ADVISOR');
      ctx.assert(
        (await card(ctx)
          .getByText(/approval/i, { exact: false })
          .filter({ hasText: /Supervising Principal approval|Tax Operations approval/ })
          .count()) === 0,
        'approval step shown',
      );
      ctx.assert(
        (await card(ctx).getByText('Tax documents that may be affected').count()) === 0,
        'tax documents shown',
      );
    },
  },
  // T05
  {
    patterns: [
      'an Advisor user submits a new address in a different state',
      'an Advisor user submits a move to another state',
    ],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      ctx.current = (await view(ctx)).client.effectiveAddress;
      await propose(ctx, OTHER_STATE);
    },
  },
  {
    patterns: [
      'the change is held waiting first for a Supervising Principal and then for Tax Operations',
    ],
    run: async (ctx) => {
      const c = await changeData(ctx);
      ctx.assert(c.status === 'PENDING_PRINCIPAL_APPROVAL', `status ${c.status}`);
      await viewCard(ctx, 'ADVISOR');
      const t = await card(ctx).getByRole('list', { name: 'Progress', exact: true }).innerText();
      ctx.assert(
        t.indexOf('Supervising Principal') >= 0 &&
          t.indexOf('Supervising Principal') < t.indexOf('Tax Operations'),
        'order wrong',
      );
    },
  },
  {
    patterns: ['the current address stays in effect until both have approved'],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(ctx.current),
        'address changed',
      );
    },
  },
  {
    patterns: ['the two state tax documents stay flagged'],
    run: async (ctx) => {
      const c = await changeData(ctx);
      ctx.assert(c.flaggedDocuments.length === 2, `flagged ${c.flaggedDocuments.length}`);
    },
  },
  // T06
  {
    patterns: ['the change is shown', 'the change card is shown'],
    run: async (ctx) => {
      await viewCard(ctx, 'ADVISOR');
    },
  },
  {
    patterns: [
      'the change records the advisor who asked for it and that they entered it in the app',
    ],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(
        t.includes('Alex Morgan') && /in the app/i.test(t),
        'requester/in the app missing',
      );
    },
  },
  {
    patterns: ['the history starts with that request and the time of the request'],
    run: async (ctx) => {
      const c = await changeData(ctx);
      const first = card(ctx)
        .getByRole('region', { name: 'History', exact: true })
        .getByRole('listitem')
        .first();
      const t = await first.innerText();
      ctx.assert(
        /request|sent/i.test(c.history[0].action),
        'first history entry is not the request',
      );
      ctx.assert(
        t.includes(c.history[0].action) && (await first.locator('time').count()) === 1,
        'first entry lacks time',
      );
    },
  },
  // T07
  {
    patterns: ['an Advisor user is completing the change form for a client'],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      await actAs(ctx, 'ADVISOR', `/clients/${CLIENT}`);
    },
  },
  {
    patterns: ['the Advisor user chooses a state different from the current state'],
    run: async (ctx) => {
      await ctx.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .getByLabel('State', { exact: true })
        .selectOption('TX');
    },
  },
  {
    patterns: [
      'the Advisor user is told the move needs Supervising Principal approval and then Tax Operations approval before it takes effect',
    ],
    run: async (ctx) => {
      const t = await ctx.page.locator('.route-hint').innerText();
      ctx.assert(
        /Supervising Principal/.test(t) &&
          /Tax Operations/.test(t) &&
          t.indexOf('Supervising Principal') < t.indexOf('Tax Operations'),
        'hint missing',
      );
    },
  },
  // T08
  {
    patterns: [
      'a move to another state is waiting for approval',
      'a move to another state is waiting for a Supervising Principal',
      'a change is waiting for a Supervising Principal',
      "a client's change is waiting for a Supervising Principal",
      'changes are waiting for a Supervising Principal',
      'a move to another state has a request in its history',
    ],
    run: async (ctx) => {
      const r = await propose(ctx, OTHER_STATE);
      // The client already has a waiting change: use another client.
      if (r.status !== 201) {
        for (const id of ['C-1003', 'C-1004', 'C-1002']) {
          if ((await propose(ctx, OTHER_STATE, id)).status === 201) break;
        }
      }
    },
  },
  {
    patterns: [
      'the steps show a Supervising Principal approval step followed by a Tax Operations approval step and then the in-effect step',
    ],
    run: async (ctx) => {
      const labels = (await card(ctx).locator('.step-label').allTextContents()).map((s) =>
        s.trim(),
      );
      const a = labels.indexOf('Supervising Principal approval');
      const b = labels.indexOf('Tax Operations approval');
      const c = labels.indexOf('In effect');
      ctx.assert(a >= 0 && b > a && c > b, `steps: ${labels.join(', ')}`);
    },
  },
  {
    patterns: [
      'the step waiting for a person is the current step and is captioned for the role that must act',
    ],
    run: async (ctx) => {
      const cur = card(ctx).locator('li[aria-current="step"]');
      const t = await cur.innerText();
      ctx.assert(/Supervising Principal/.test(t), `current step: ${t}`);
      ctx.assert(/Waiting for Supervising Principal/i.test(t), `caption: ${t}`);
    },
  },
  {
    patterns: ['a same-state change shows no approval step'],
    run: async (ctx) => {
      const r = await api(ctx, 'POST', `/api/clients/C-1003/address-changes`, {
        actor: USERS.ADVISOR,
        proposedAddress: {
          line1: '1 Pike Place',
          city: 'Seattle',
          state: 'WA',
          postalCode: '98101',
        },
      });
      ctx.changeId = r.body.addressChanges[0].id;
      ctx.clientId = 'C-1003';
      await viewCard(ctx, 'ADVISOR');
      const labels = (await card(ctx).locator('.step-label').allTextContents()).join('|');
      ctx.assert(!/approval/i.test(labels), `approval step shown: ${labels}`);
    },
  },
  // T09
  {
    patterns: ['a move to another state has received its approvals'],
    run: async (ctx) => {
      await propose(ctx, OTHER_STATE);
      await approveApi(ctx, 'SUPERVISING_PRINCIPAL');
      await approveApi(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ["each approval given shows the approver's name, role and time on the change card"],
    run: async (ctx) => {
      const c = await changeData(ctx);
      const approvals = c.history.filter((e) => e.action === 'Approved');
      ctx.assert(approvals.length === 2, `approvals: ${approvals.length}`);
      const t = await card(ctx).innerText();
      for (const e of approvals) {
        ctx.assert(t.includes(e.actor) && t.includes(LABELS[e.role]), `missing ${e.actor}`);
      }
      const times = await card(ctx).locator('time').count();
      ctx.assert(times >= 3, 'times missing');
    },
  },
  // T10
  {
    patterns: [
      'the Supervising Principal has approved and the change now waits for Tax Operations',
    ],
    run: async (ctx) => {
      await approveApi(ctx, 'SUPERVISING_PRINCIPAL');
      await viewCard(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the tax documents that may be affected stay listed on the change card'],
    run: async (ctx) => {
      const docs = card(ctx).locator('.doc-list li');
      ctx.assert((await docs.count()) > 0, 'no tax documents listed');
    },
  },
  // T11
  {
    patterns: ['a Supervising Principal user approves the change'],
    run: async (ctx) => {
      ctx.history0 = (await changeData(ctx)).history;
      ctx.address0 = (await view(ctx)).client.effectiveAddress;
      await viewCard(ctx, 'SUPERVISING_PRINCIPAL');
      await approveBtn(ctx).click();
      await ctx.page
        .getByText(/Approved\./)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the change moves on to waiting for Tax Operations'],
    run: async (ctx) => {
      const c = await changeData(ctx);
      ctx.assert(c.status === 'PENDING_TAX_APPROVAL', `status ${c.status}`);
    },
  },
  {
    patterns: ["the client's current address stays in effect"],
    run: async (ctx) => {
      const c = await changeData(ctx);
      const v = await view(ctx);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(c.previousAddress),
        'address changed',
      );
    },
  },
  {
    patterns: [
      'the approval outcome says the change waits for Tax Operations and not that the new address is effective',
    ],
    run: async (ctx) => {
      const n = ctx.page
        .locator('.notice, [role="status"], [role="alert"]')
        .filter({ hasText: /Approved/ })
        .first();
      const t = await n.innerText();
      ctx.assert(/Tax Operations/.test(t), `outcome: ${t}`);
      ctx.assert(!/new address is effective/i.test(t), `outcome: ${t}`);
    },
  },
  // T12
  {
    patterns: ["the approval is appended to the history with the approver's name, role and time"],
    run: async (ctx) => {
      const c = await changeData(ctx);
      const last = c.history[c.history.length - 1];
      ctx.assert(
        last.action === 'Approved' &&
          last.role === 'SUPERVISING_PRINCIPAL' &&
          last.actor &&
          last.at,
        'approval not appended',
      );
      const h = await card(ctx).getByRole('region', { name: 'History', exact: true }).innerText();
      ctx.assert(
        h.includes(last.actor) && h.includes('Supervising Principal'),
        'history lacks approver',
      );
    },
  },
  {
    patterns: ['every earlier entry is kept as it was', 'every earlier entry is kept'],
    run: async (ctx) => {
      const c = await changeData(ctx);
      const before = ctx.history0;
      ctx.assert(
        JSON.stringify(c.history.slice(0, before.length)) === JSON.stringify(before),
        'earlier entries changed',
      );
    },
  },
  {
    patterns: ['no entry saying the address is effective is added yet'],
    run: async (ctx) => {
      const c = await changeData(ctx);
      ctx.assert(!c.history.some((e) => /effective/i.test(e.action)), 'effective entry present');
    },
  },
  // T13/T14
  {
    patterns: ['an Advisor user views the change card'],
    run: async (ctx) => {
      await viewCard(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['a Supervising Principal user views the change card'],
    run: async (ctx) => {
      await viewCard(ctx, 'SUPERVISING_PRINCIPAL');
    },
  },
  {
    patterns: ['a Tax Operations user views the change card'],
    run: async (ctx) => {
      await viewCard(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the locked note names the Supervising Principal as the role it is waiting for'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.locked').innerText();
      ctx.assert(/Supervising Principal/.test(t), `note: ${t}`);
    },
  },
  {
    patterns: ['the locked note names Tax Operations as the role it is waiting for'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.locked').innerText();
      ctx.assert(/Tax Operations/.test(t), `note: ${t}`);
    },
  },
  {
    patterns: [
      'the Advisor user sees no approve or refuse controls',
      'the Supervising Principal user sees no approve or refuse controls',
    ],
    run: async (ctx) => {
      ctx.assert((await approveBtn(ctx).count()) === 0, 'approve shown');
      ctx.assert((await refuseBtn(ctx).count()) === 0, 'refuse shown');
    },
  },
  {
    patterns: ['the Tax Operations user sees the approve and refuse controls'],
    run: async (ctx) => {
      ctx.assert((await approveBtn(ctx).count()) === 1, 'approve missing');
      ctx.assert((await refuseBtn(ctx).count()) === 1, 'refuse missing');
    },
  },
  // T15/16/18/19
  {
    patterns: ['a Supervising Principal user tries to approve the change'],
    run: async (ctx) => {
      await tryAction(ctx, 'approve', 'SUPERVISING_PRINCIPAL');
    },
  },
  {
    patterns: ['the approval is refused as a conflict and nothing changes'],
    run: async (ctx) => {
      ctx.assert(ctx.result.status === 409, `status ${ctx.result.status}`);
      await unchanged(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse the change'],
    run: async (ctx) => {
      await tryAction(ctx, 'refuse', 'TAX_OPERATIONS', { reason: 'Not allowed yet' });
    },
  },
  {
    patterns: ['the refusal is refused as a conflict and nothing changes'],
    run: async (ctx) => {
      ctx.assert(ctx.result.status === 409, `status ${ctx.result.status}`);
      await unchanged(ctx);
    },
  },
  {
    patterns: ['an Advisor user tries to approve the change'],
    run: async (ctx) => {
      await tryAction(ctx, 'approve', 'ADVISOR');
    },
  },
  {
    patterns: ['the approval is refused and nothing changes'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        `status ${ctx.result.status}`,
      );
      await unchanged(ctx);
    },
  },
  {
    patterns: [
      'a Supervising Principal user has approved a change that now waits for Tax Operations',
    ],
    run: async (ctx) => {
      await toTax(ctx);
    },
  },
  {
    patterns: [
      'a Tax Operations user with the same name as that Supervising Principal tries to approve the change',
    ],
    run: async (ctx) => {
      ctx.before = JSON.stringify(await view(ctx));
      ctx.result = await api(ctx, 'POST', `/api/address-changes/${ctx.changeId}/approve`, {
        actor: { name: USERS.SUPERVISING_PRINCIPAL.name, role: 'TAX_OPERATIONS' },
      });
    },
  },
  // T17
  {
    patterns: ['a move to another state is waiting for Tax Operations'],
    run: async (ctx) => {
      await toTax(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await viewCard(ctx, 'TAX_OPERATIONS');
      await approveBtn(ctx).click();
      await ctx.page
        .getByText(/Approved\./)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ["the proposed address becomes the client's effective mailing address"],
    run: async (ctx) => {
      const v = await view(ctx);
      const c = await changeData(ctx);
      ctx.assert(
        JSON.stringify(v.client.effectiveAddress) === JSON.stringify(c.proposedAddress),
        'address not effective',
      );
    },
  },
  {
    patterns: ['the change is complete'],
    run: async (ctx) => {
      ctx.assert((await changeData(ctx)).status === 'EFFECTIVE', 'not effective');
    },
  },
  {
    patterns: ['the change card shows the new address'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(t.includes(OTHER_STATE.line1), 'new address not on card');
    },
  },
  // T20-22
  {
    patterns: ['the card asks for a refusal reason of 1 to 200 characters'],
    run: async (ctx) => {
      await reasonBox(ctx).waitFor();
      const t = await card(ctx).innerText();
      ctx.assert(/1 to 200/.test(t), 'range hint missing');
    },
  },
  {
    patterns: [
      'the Tax Operations user refuses the change with a reason in that range',
      'a Tax Operations user refuses the change with a reason',
    ],
    run: async (ctx) => {
      if (!(await reasonBox(ctx).count())) await viewCard(ctx, 'TAX_OPERATIONS');
      ctx.history0 = (await changeData(ctx)).history;
      ctx.reason = 'Address could not be verified';
      await reasonBox(ctx).fill(ctx.reason);
      await refuseBtn(ctx).click();
      await ctx.page
        .getByText(/Refused\./)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the change is refused'],
    run: async (ctx) => {
      ctx.assert((await changeData(ctx)).status === 'REFUSED', 'not refused');
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse the change without a reason'],
    run: async (ctx) => {
      await viewCard(ctx, 'TAX_OPERATIONS');
      ctx.before = JSON.stringify(await view(ctx));
      await refuseBtn(ctx).click();
    },
  },
  {
    patterns: [
      'a Tax Operations user tries to refuse the change with a reason longer than 200 characters',
    ],
    run: async (ctx) => {
      await viewCard(ctx, 'TAX_OPERATIONS');
      ctx.before = JSON.stringify(await view(ctx));
      await reasonBox(ctx).fill('x'.repeat(201));
      await refuseBtn(ctx).click();
    },
  },
  {
    patterns: ['the refusal is refused and a message is shown next to the reason field'],
    run: async (ctx) => {
      const err = card(ctx)
        .locator('.field.has-error')
        .filter({ has: ctx.page.getByLabel('Refusal reason', { exact: true }) })
        .locator('.field-error');
      await err.waitFor();
      ctx.assert((await err.innerText()).trim().length > 0, 'empty message');
    },
  },
  {
    patterns: ['nothing changes'],
    run: async (ctx) => {
      await unchanged(ctx);
    },
  },
  // T23
  {
    patterns: ['the change no longer waits for anyone'],
    run: async (ctx) => {
      const c = await changeData(ctx);
      ctx.assert(
        c.status !== 'PENDING_PRINCIPAL_APPROVAL' && c.status !== 'PENDING_TAX_APPROVAL',
        `status ${c.status}`,
      );
      ctx.assert(
        (await approveBtn(ctx).count()) === 0 && (await card(ctx).locator('.locked').count()) === 0,
        'still waiting on card',
      );
    },
  },
  {
    patterns: [
      'the refused request, the reason, and who refused with their role and time stay in the history',
    ],
    run: async (ctx) => {
      const c = await changeData(ctx);
      const last = c.history[c.history.length - 1];
      ctx.assert(
        last.action === 'Refused' && last.role === 'TAX_OPERATIONS' && last.at,
        'refusal not recorded',
      );
      ctx.assert(c.refusalReason === ctx.reason, 'reason not stored');
      const h = await card(ctx).getByRole('region', { name: 'History', exact: true }).innerText();
      ctx.assert(
        h.includes(last.actor) && h.includes('Tax Operations') && h.includes(ctx.reason),
        'history lacks refusal details',
      );
      ctx.assert(c.history.length > 1, 'request missing');
    },
  },
  // T24
  {
    patterns: ['a change has been refused by Tax Operations', "a client's change has been refused"],
    run: async (ctx) => {
      await toTax(ctx);
      ctx.reason = 'Address could not be verified';
      await api(ctx, 'POST', `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: USERS.TAX_OPERATIONS,
        reason: ctx.reason,
      });
    },
  },
  {
    patterns: ['the card shows the refusal reason'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(t.includes(ctx.reason), 'reason not shown');
    },
  },
  // T25
  {
    patterns: ['an Advisor user proposes a new change for the same client'],
    run: async (ctx) => {
      ctx.refusedId = ctx.changeId;
      const r = await propose(ctx, { ...OTHER_STATE, line1: '77 Other Road' }, ctx.clientId);
      ctx.result = r;
    },
  },
  {
    patterns: ['the new change is accepted'],
    run: async (ctx) => {
      ctx.assert(ctx.result.status === 201, `status ${ctx.result.status}`);
    },
  },
  {
    patterns: ['the earlier refused change stays in the history'],
    run: async (ctx) => {
      const v = await view(ctx);
      const old = v.addressChanges.find((c) => c.id === ctx.refusedId);
      ctx.assert(old && old.status === 'REFUSED', 'refused change gone');
    },
  },
  // T26-30
  {
    patterns: ['the client list is shown'],
    run: async (ctx) => {
      await listAs(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the client is marked as having a change waiting for approval'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: 'Jordan Lee' });
      ctx.assert(/Awaiting approval/.test(await row.innerText()), 'not marked');
    },
  },
  {
    patterns: ["a client's change is effective or refused"],
    run: async (ctx) => {
      await propose(ctx, SAME_STATE, 'C-1001');
      await propose(ctx, OTHER_STATE, 'C-1003');
      await approveApi(ctx, 'SUPERVISING_PRINCIPAL');
      await api(ctx, 'POST', `/api/address-changes/${ctx.changeId}/refuse`, {
        actor: USERS.TAX_OPERATIONS,
        reason: 'No',
      });
    },
  },
  {
    patterns: ['the client is not marked as having a change waiting for approval'],
    run: async (ctx) => {
      for (const n of ['Jordan Lee', 'Daniel Kim']) {
        const row = ctx.page.getByRole('row').filter({ hasText: n });
        ctx.assert(!/Awaiting approval/.test(await row.innerText()), `${n} marked`);
      }
    },
  },
  {
    patterns: ['a Tax Operations user views the client list'],
    run: async (ctx) => {
      await listAs(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['an Advisor user views the client list'],
    run: async (ctx) => {
      await listAs(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the Address changes to approve note reads waiting for you'],
    run: async (ctx) => {
      ctx.assert(
        /waiting for you/i.test(await stat(ctx).innerText()),
        'note not "waiting for you"',
      );
    },
  },
  {
    patterns: [
      'the Address changes to approve note names Tax Operations as the role the changes are with',
    ],
    run: async (ctx) => {
      ctx.assert(
        /Tax Operations/.test(await stat(ctx).locator('.stat-note').innerText()),
        'Tax Operations not named',
      );
    },
  },
  {
    patterns: [
      'the Address changes to approve note names the Supervising Principal as the role the changes are with',
    ],
    run: async (ctx) => {
      // The list may have been loaded before the change existed: reload it.
      await ctx.page.reload();
      await ctx.page.getByRole('table').waitFor();
      const note = stat(ctx).locator('.stat-note');
      const named = await note
        .filter({ hasText: /Supervising Principal/i })
        .waitFor({ timeout: 5000 })
        .then(
          () => true,
          () => false,
        );
      ctx.assert(named, `SP not named: ${await note.innerText()}`);
    },
  },
];
