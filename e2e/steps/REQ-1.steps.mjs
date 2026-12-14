/* eslint-disable -- generated code */
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SUPERVISING_PRINCIPAL: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  TAX_OPERATIONS: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS' },
};
const LABELS = {
  ADVISOR: 'Advisor',
  SUPERVISING_PRINCIPAL: 'Supervising Principal',
  TAX_OPERATIONS: 'Tax Operations',
  OPERATIONS: 'Operations',
};
const MOVE = { line1: '12 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const SAME = {
  line1: '99 Witherspoon Street',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08542',
};
const ORIGINAL = '41 Nassau Street';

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
const propose = (ctx, clientId, address, actor = USERS.ADVISOR) =>
  call(ctx, 'POST', `/api/clients/${clientId}/address-changes`, {
    actor,
    proposedAddress: address,
  });
const approve = (ctx, id, actor) =>
  call(ctx, 'POST', `/api/address-changes/${id}/approve`, { actor });
const refuse = (ctx, id, actor, reason) =>
  call(ctx, 'POST', `/api/address-changes/${id}/refuse`, { actor, reason });

async function view(ctx) {
  const r = await call(ctx, 'GET', `/api/clients/${ctx.clientId}`);
  return r.body;
}
async function currentChange(ctx) {
  const v = await view(ctx);
  return v.addressChanges.find((c) => c.id === ctx.changeId);
}
async function actAs(ctx, role, path) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.evaluate((r) => window.localStorage.setItem('advisor-workstation.role', r), role);
  await ctx.page.goto(ctx.baseUrl + path);
}
const article = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });

async function fillForm(ctx, a) {
  const p = ctx.page;
  await p.getByLabel('Street address', { exact: true }).fill(a.line1);
  await p.getByLabel('City', { exact: true }).fill(a.city);
  await p.getByLabel('State', { exact: true }).selectOption(a.state);
  await p.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
}
async function submitForm(ctx, a) {
  await fillForm(ctx, a);
  await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
  await ctx.page.getByRole('article').first().waitFor();
  ctx.changeId = (await ctx.page.getByRole('article').first().getAttribute('aria-label')).replace(
    'Address change ',
    '',
  );
}

async function makeWaitingPrincipal(ctx, clientId = 'C-1001', address = MOVE) {
  ctx.clientId = clientId;
  ctx.proposed = address;
  const r = await propose(ctx, clientId, address);
  const v = r.body;
  ctx.changeId = v.addressChanges[0].id;
  ctx.historyBefore = v.addressChanges[0].history;
}
async function makeWaitingTax(ctx, clientId = 'C-1001', address = MOVE) {
  await makeWaitingPrincipal(ctx, clientId, address);
  const r = await approve(ctx, ctx.changeId, USERS.SUPERVISING_PRINCIPAL);
  ctx.historyBefore = r.body.addressChanges.find((c) => c.id === ctx.changeId).history;
}
async function makeRefused(ctx, clientId = 'C-1001', address = MOVE) {
  await makeWaitingTax(ctx, clientId, address);
  ctx.reason = 'Documents are incomplete';
  await refuse(ctx, ctx.changeId, USERS.TAX_OPERATIONS, ctx.reason);
  ctx.refusedSnapshot = await currentChange(ctx);
}
async function waitingStatus(ctx, status) {
  const c = await currentChange(ctx);
  ctx.assert(c.status === status, `Expected change status ${status} but it is ${c.status}`);
}
async function refuseUi(ctx, reason) {
  await actAs(ctx, 'TAX_OPERATIONS', `/clients/${ctx.clientId}`);
  await article(ctx).getByRole('textbox', { name: 'Refusal reason' }).fill(reason);
  await article(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
}
async function approveUi(ctx, role) {
  await actAs(ctx, role, `/clients/${ctx.clientId}`);
  await article(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await ctx.page.getByText(/^Approved\./).waitFor();
}
const effectiveText = (ctx) => ctx.page.getByTestId('effective-address');

export default [
  {
    patterns: ['A page is open'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['a user looks at the acting-role picker in the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['Tax Operations is offered alongside Advisor, Supervising Principal and Operations'],
    run: async (ctx) => {
      const texts = await ctx.page
        .getByLabel('Acting as', { exact: true })
        .locator('option')
        .allInnerTexts();
      for (const l of Object.values(LABELS)) {
        ctx.assert(texts.includes(l), `Role picker does not offer ${l}`);
      }
    },
  },
  {
    patterns: ['a user is acting as Advisor'],
    run: async (ctx) => {
      await actAs(ctx, 'ADVISOR', '/clients');
    },
  },
  {
    patterns: ['the user chooses Tax Operations in the acting-role picker and the app is reloaded'],
    run: async (ctx) => {
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
      await ctx.page.reload();
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['Tax Operations is selected as the acting role'],
    run: async (ctx) => {
      const v = await ctx.page.getByLabel('Acting as', { exact: true }).inputValue();
      ctx.assert(v === 'TAX_OPERATIONS', `Selected role is ${v}`);
    },
  },
  {
    patterns: ['the acting Tax Operations user is shown in the top bar'],
    run: async (ctx) => {
      const t = await ctx.page.locator('.topbar .user-chip').innerText();
      ctx.assert(t.includes(USERS.TAX_OPERATIONS.name), `Top bar shows "${t}"`);
    },
  },
  {
    patterns: ['a write request is sent with Tax Operations as the acting role'],
    run: async (ctx) => {
      ctx.res = await propose(ctx, 'C-1001', MOVE, USERS.TAX_OPERATIONS);
    },
  },
  {
    patterns: ['the request is checked'],
    run: async () => {},
  },
  {
    patterns: ['Tax Operations is accepted as a valid acting role'],
    run: async (ctx) => {
      const code = ctx.res.body && ctx.res.body.error && ctx.res.body.error.code;
      ctx.assert(
        ctx.res.status !== 400 && code !== 'VALIDATION',
        `Request was rejected as invalid (status ${ctx.res.status})`,
      );
    },
  },
  {
    patterns: ['a client lives in a state and an Advisor opens the client page'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await actAs(ctx, 'ADVISOR', '/clients/C-1001');
      await effectiveText(ctx).waitFor();
    },
  },
  {
    patterns: ['the Advisor submits a different valid address in the same state'],
    run: async (ctx) => {
      ctx.proposed = SAME;
      await submitForm(ctx, SAME);
    },
  },
  {
    patterns: ['the new address is effective immediately', 'the new address is effective'],
    run: async (ctx) => {
      await ctx.page.waitForTimeout(300);
      const t = await effectiveText(ctx).innerText();
      ctx.assert(t.includes(ctx.proposed.line1), `Mailing address is "${t}"`);
    },
  },
  {
    patterns: ['there is no approval step and no flagged documents'],
    run: async (ctx) => {
      const a = article(ctx);
      ctx.assert((await a.getByText('Principal approval').count()) === 0, 'Approval step shown');
      ctx.assert((await a.locator('.doc-list li').count()) === 0, 'Flagged documents shown');
    },
  },
  {
    patterns: ['the Advisor submits a valid address in another state'],
    run: async (ctx) => {
      ctx.proposed = MOVE;
      await submitForm(ctx, MOVE);
    },
  },
  {
    patterns: ['the change waits for Supervising Principal approval first'],
    run: async (ctx) => {
      const a = article(ctx);
      const cur = await a.locator('li[aria-current="step"]').innerText();
      ctx.assert(/Principal/i.test(cur), `Current step is "${cur}"`);
      await waitingStatus(ctx, 'PENDING_PRINCIPAL_APPROVAL');
    },
  },
  {
    patterns: ['the two tax documents are flagged for review'],
    run: async (ctx) => {
      const n = await article(ctx).locator('.doc-list li').count();
      ctx.assert(n === 2, `${n} documents flagged`);
    },
  },
  {
    patterns: ['the current address stays in effect'],
    run: async (ctx) => {
      const t = await effectiveText(ctx).innerText();
      ctx.assert(t.includes(ORIGINAL), `Mailing address is "${t}"`);
    },
  },
  {
    patterns: ['a move to another state is waiting for Supervising Principal approval'],
    run: async (ctx) => {
      await makeWaitingPrincipal(ctx);
    },
  },
  {
    patterns: ['a Supervising Principal approves the change'],
    run: async (ctx) => {
      await approveUi(ctx, 'SUPERVISING_PRINCIPAL');
    },
  },
  {
    patterns: ['the new address is not effective yet'],
    run: async (ctx) => {
      const t = await effectiveText(ctx).innerText();
      ctx.assert(!t.includes(MOVE.line1), `Mailing address is "${t}"`);
    },
  },
  {
    patterns: ['the change is waiting for Tax Operations approval'],
    run: async (ctx) => {
      await waitingStatus(ctx, 'PENDING_TAX_OPERATIONS_APPROVAL');
      const cur = await article(ctx).locator('li[aria-current="step"]').innerText();
      ctx.assert(/Tax Operations/i.test(cur), `Current step is "${cur}"`);
    },
  },
  {
    patterns: [
      'a move to another state is waiting for Tax Operations approval',
      'a client has a change waiting for Tax Operations approval',
    ],
    run: async (ctx) => {
      await makeWaitingTax(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await approveUi(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the client mailing address shows the new address'],
    run: async (ctx) => {
      await ctx.page.reload();
      const t = await effectiveText(ctx).innerText();
      ctx.assert(t.includes(MOVE.line1), `Mailing address is "${t}"`);
    },
  },
  {
    patterns: ['a Tax Operations user tries to give the second approval'],
    run: async (ctx) => {
      ctx.res = await approve(ctx, ctx.changeId, USERS.TAX_OPERATIONS);
    },
  },
  {
    patterns: ['the change is not approved'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status >= 400, `Approval got status ${ctx.res.status}`);
      const c = await currentChange(ctx);
      ctx.assert(
        c.status !== 'EFFECTIVE' && c.status !== 'PENDING_TAX_OPERATIONS_APPROVAL',
        `Status is ${c.status}`,
      );
    },
  },
  {
    patterns: ['the change stays waiting for the Supervising Principal'],
    run: async (ctx) => {
      await waitingStatus(ctx, 'PENDING_PRINCIPAL_APPROVAL');
    },
  },
  {
    patterns: ['a user who is not Tax Operations tries to give the second approval'],
    run: async (ctx) => {
      ctx.res = await approve(ctx, ctx.changeId, USERS.SUPERVISING_PRINCIPAL);
    },
  },
  {
    patterns: [
      'the approval is refused',
      'the second approval is refused',
      'the refusal is refused',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.res.status === 403, `Request got status ${ctx.res.status}, expected 403`);
    },
  },
  {
    patterns: ['the change stays waiting for Tax Operations approval'],
    run: async (ctx) => {
      await waitingStatus(ctx, 'PENDING_TAX_OPERATIONS_APPROVAL');
    },
  },
  {
    patterns: ['a Supervising Principal has approved a move to another state'],
    run: async (ctx) => {
      await makeWaitingTax(ctx);
    },
  },
  {
    patterns: ['the same person tries to give the second approval as Tax Operations'],
    run: async (ctx) => {
      ctx.res = await approve(ctx, ctx.changeId, {
        name: USERS.SUPERVISING_PRINCIPAL.name,
        role: 'TAX_OPERATIONS',
      });
    },
  },
  {
    patterns: [
      'a move to another state has been approved by the Supervising Principal and then by Tax Operations',
    ],
    run: async (ctx) => {
      await makeWaitingTax(ctx);
      await approve(ctx, ctx.changeId, USERS.TAX_OPERATIONS);
    },
  },
  {
    patterns: ['the change history is read', 'the client history is read'],
    run: async (ctx) => {
      ctx.change = await currentChange(ctx);
    },
  },
  {
    patterns: ['each approval is recorded with the person name, role and time in order'],
    run: async (ctx) => {
      const ap = ctx.change.history.filter((e) => e.action === 'Approved');
      ctx.assert(ap.length === 2, `${ap.length} approvals recorded`);
      ctx.assert(
        ap[0].role === 'SUPERVISING_PRINCIPAL' && ap[1].role === 'TAX_OPERATIONS',
        'Approval roles out of order',
      );
      for (const e of ap) {
        ctx.assert(e.actor && e.actor !== 'System', 'Approval has no person name');
        ctx.assert(e.at && !Number.isNaN(Date.parse(e.at)), 'Approval has no valid time');
      }
      ctx.assert(Date.parse(ap[0].at) <= Date.parse(ap[1].at), 'Approvals out of time order');
    },
  },
  {
    patterns: ['earlier entries are kept and not edited'],
    run: async (ctx) => {
      const h = ctx.change ? ctx.change.history : (await currentChange(ctx)).history;
      const before = ctx.historyBefore;
      ctx.assert(
        JSON.stringify(h.slice(0, before.length)) === JSON.stringify(before),
        'Earlier history entries were changed',
      );
    },
  },
  {
    patterns: ['an Advisor is completing the address change form on the client page'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await actAs(ctx, 'ADVISOR', '/clients/C-1001');
      await ctx.page.getByLabel('Street address', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['the Advisor chooses a state different from the current one'],
    run: async (ctx) => {
      await ctx.page.getByLabel('State', { exact: true }).selectOption('NY');
    },
  },
  {
    patterns: [
      'the hint tells the Advisor the change waits for two approvals before it takes effect',
    ],
    run: async (ctx) => {
      const t = await ctx.page.locator('.route-hint').innerText();
      ctx.assert(/two approvals/i.test(t) && /effect/i.test(t), `Hint is "${t}"`);
    },
  },
  {
    patterns: ['a Tax Operations user tries to refuse the change without a reason'],
    run: async (ctx) => {
      await refuseUi(ctx, '');
    },
  },
  {
    patterns: ['the refusal is not accepted and the empty reason is clearly indicated'],
    run: async (ctx) => {
      const box = article(ctx).getByRole('textbox', { name: 'Refusal reason' });
      ctx.assert(
        (await box.getAttribute('aria-invalid')) === 'true',
        'Reason field is not marked invalid',
      );
      ctx.assert(
        (await article(ctx)
          .getByText(/reason/i)
          .count()) > 0,
        'No reason message',
      );
      await waitingStatus(ctx, 'PENDING_TAX_OPERATIONS_APPROVAL');
    },
  },
  {
    patterns: ['the limit of 200 characters is shown'],
    run: async (ctx) => {
      const t = await article(ctx).innerText();
      ctx.assert(/200/.test(t), 'The 200 character limit is not shown');
    },
  },
  {
    patterns: [
      'a Tax Operations user tries to refuse the change with a reason over 200 characters',
    ],
    run: async (ctx) => {
      await refuseUi(ctx, 'x'.repeat(201));
      await ctx.page.waitForTimeout(500);
    },
  },
  {
    patterns: ['the refusal is not accepted'],
    run: async (ctx) => {
      const c = await currentChange(ctx);
      ctx.assert(c.status !== 'REFUSED' && !c.refusalReason, 'The refusal was accepted');
    },
  },
  {
    patterns: ['a Tax Operations user refuses the change with a reason'],
    run: async (ctx) => {
      ctx.reason = 'Supporting documents are missing';
      await refuseUi(ctx, ctx.reason);
      await ctx.page.getByText(/^Refused\./).waitFor();
    },
  },
  {
    patterns: ['the new address never takes effect'],
    run: async (ctx) => {
      const c = await currentChange(ctx);
      ctx.assert(c.status === 'REFUSED', `Status is ${c.status}`);
      const v = await view(ctx);
      ctx.assert(v.client.effectiveAddress.line1 !== MOVE.line1, 'The new address took effect');
    },
  },
  {
    patterns: ['the client keeps the current mailing address'],
    run: async (ctx) => {
      await ctx.page.reload();
      const t = await effectiveText(ctx).innerText();
      ctx.assert(t.includes(ORIGINAL), `Mailing address is "${t}"`);
    },
  },
  {
    patterns: ['the history records the refusal with the person name, role, time and reason'],
    run: async (ctx) => {
      const c = await currentChange(ctx);
      const e = c.history.find((x) => x.action === 'Refused');
      ctx.assert(e, 'No refusal in history');
      ctx.assert(e.actor === USERS.TAX_OPERATIONS.name, `Refusal person is ${e.actor}`);
      ctx.assert(e.role === 'TAX_OPERATIONS', `Refusal role is ${e.role}`);
      ctx.assert(e.at && !Number.isNaN(Date.parse(e.at)), 'Refusal has no time');
      ctx.assert(e.detail.includes(ctx.reason), 'Refusal reason missing in history');
      ctx.change = c;
    },
  },
  {
    patterns: ['a user who is not Tax Operations tries to refuse the change'],
    run: async (ctx) => {
      ctx.res = await refuse(ctx, ctx.changeId, USERS.SUPERVISING_PRINCIPAL, 'Not allowed');
    },
  },
  {
    patterns: [
      'the refusal holds only the refusal reason and no other information for that refusal',
    ],
    run: async (ctx) => {
      const c = await currentChange(ctx);
      ctx.assert(c.refusalReason === ctx.reason, 'Refusal reason not stored');
      const extra = Object.keys(c).filter(
        (k) => /refus|reject|declin/i.test(k) && k !== 'refusalReason',
      );
      ctx.assert(extra.length === 0, `Extra refusal fields: ${extra.join(', ')}`);
    },
  },
  {
    patterns: [
      'a move to another state has been refused by Tax Operations with a reason',
      'a move to another state has been refused by Tax Operations',
      'a client has a refused address change',
    ],
    run: async (ctx) => {
      await makeRefused(ctx);
    },
  },
  {
    patterns: ['an Advisor opens the client page'],
    run: async (ctx) => {
      await actAs(ctx, 'ADVISOR', `/clients/${ctx.clientId}`);
      await article(ctx).waitFor();
    },
  },
  {
    patterns: ['the change card shows the change as refused'],
    run: async (ctx) => {
      const t = await article(ctx).locator('.badge').innerText();
      ctx.assert(/refused/i.test(t), `Badge says "${t}"`);
    },
  },
  {
    patterns: ['the card shows both approval steps for a move to another state'],
    run: async (ctx) => {
      const t = await article(ctx).getByRole('list', { name: 'Progress' }).innerText();
      ctx.assert(
        /Principal approval/i.test(t) && /Tax Operations approval/i.test(t),
        `Steps: "${t}"`,
      );
    },
  },
  {
    patterns: ['the refusal reason is shown on the card and in the change history'],
    run: async (ctx) => {
      const a = article(ctx);
      const hist = await a.getByRole('region', { name: 'History', exact: true }).innerText();
      ctx.assert(hist.includes(ctx.reason), 'Reason missing from the change history');
      const steps = await a.getByRole('list', { name: 'Progress' }).innerText();
      const body = (await a.innerText()).replace(hist, '');
      ctx.assert(
        steps.includes(ctx.reason) || body.includes(ctx.reason),
        'Reason missing from the card',
      );
    },
  },
  {
    patterns: ['a move to another state has been approved by the Supervising Principal'],
    run: async (ctx) => {
      await makeWaitingTax(ctx);
    },
  },
  {
    patterns: ['the client page is shown'],
    run: async (ctx) => {
      await actAs(ctx, 'ADVISOR', `/clients/${ctx.clientId}`);
      await article(ctx).waitFor();
    },
  },
  {
    patterns: [
      'the card shows both approval steps with the second step waiting for Tax Operations',
    ],
    run: async (ctx) => {
      const steps = article(ctx).getByRole('list', { name: 'Progress' });
      const t = await steps.innerText();
      ctx.assert(
        /Principal approval/i.test(t) && /Tax Operations approval/i.test(t),
        `Steps: "${t}"`,
      );
      const second = await steps.locator('li', { hasText: 'Tax Operations approval' }).innerText();
      ctx.assert(/waiting/i.test(second), `Second step says "${second}"`);
    },
  },
  {
    patterns: [
      'an Advisor submits a fresh address change for that client without clearing the refused change',
    ],
    run: async (ctx) => {
      await actAs(ctx, 'ADVISOR', `/clients/${ctx.clientId}`);
      ctx.oldChangeId = ctx.changeId;
      ctx.proposed = { line1: '7 Elm Street', city: 'Austin', state: 'TX', postalCode: '73301' };
      await fillForm(ctx, ctx.proposed);
      await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await ctx.page.getByRole('article').nth(1).waitFor();
      ctx.changeId = (
        await ctx.page.getByRole('article').first().getAttribute('aria-label')
      ).replace('Address change ', '');
    },
  },
  {
    patterns: ['the fresh change is accepted'],
    run: async (ctx) => {
      ctx.assert(ctx.changeId !== ctx.oldChangeId, 'No new change was created');
      const c = await currentChange(ctx);
      ctx.assert(c, 'The fresh change was not saved');
    },
  },
  {
    patterns: ['a fresh state change waits for the Supervising Principal approval first'],
    run: async (ctx) => {
      await waitingStatus(ctx, 'PENDING_PRINCIPAL_APPROVAL');
    },
  },
  {
    patterns: ['a client has a change waiting for an approval'],
    run: async (ctx) => {
      await makeWaitingPrincipal(ctx);
    },
  },
  {
    patterns: ['an Advisor tries to submit another address change for that client'],
    run: async (ctx) => {
      ctx.res = await propose(ctx, ctx.clientId, SAME);
    },
  },
  {
    patterns: ['the new change is not accepted while the other change is waiting'],
    run: async (ctx) => {
      ctx.assert(ctx.res.status >= 400, `Request got status ${ctx.res.status}`);
      const v = await view(ctx);
      ctx.assert(v.addressChanges.length === 1, 'A second change was saved');
    },
  },
  {
    patterns: ['a refused change does not count as waiting'],
    run: async (ctx) => {
      await makeRefused(ctx, 'C-1002', {
        line1: '5 Oak Street',
        city: 'Denver',
        state: 'CO',
        postalCode: '80202',
      });
      const r = await propose(ctx, 'C-1002', {
        line1: '8 Pine Street',
        city: 'Austin',
        state: 'TX',
        postalCode: '73301',
      });
      ctx.assert(r.status === 201, `Fresh change after a refusal got status ${r.status}`);
    },
  },
  {
    patterns: ['the refused change is kept with its old and new address and its refusal'],
    run: async (ctx) => {
      const c = ctx.change;
      ctx.assert(c && c.status === 'REFUSED', 'Refused change not in history');
      ctx.assert(c.previousAddress && c.previousAddress.line1 === ORIGINAL, 'Old address missing');
      ctx.assert(
        c.proposedAddress && c.proposedAddress.line1 === MOVE.line1,
        'New address missing',
      );
      ctx.assert(c.refusalReason === ctx.reason, 'Refusal missing');
    },
  },
  {
    patterns: ['it is not deleted or edited'],
    run: async (ctx) => {
      ctx.assert(
        JSON.stringify(ctx.change) === JSON.stringify(ctx.refusedSnapshot),
        'The refused change was edited',
      );
    },
  },
  {
    patterns: [
      'clients have changes waiting for the Supervising Principal and for Tax Operations and a refused change',
    ],
    run: async (ctx) => {
      await makeWaitingPrincipal(ctx, 'C-1001', MOVE);
      await makeWaitingTax(ctx, 'C-1002', {
        line1: '5 Oak Street',
        city: 'Denver',
        state: 'CO',
        postalCode: '80202',
      });
      await makeRefused(ctx, 'C-1003', {
        line1: '9 Lake Road',
        city: 'Boise',
        state: 'ID',
        postalCode: '83702',
      });
    },
  },
  {
    patterns: ['a user opens the client list'],
    run: async (ctx) => {
      await actAs(ctx, 'SUPERVISING_PRINCIPAL', '/clients');
      await ctx.page.getByRole('table').waitFor();
    },
  },
  {
    patterns: ['clients waiting for either approval are marked as waiting'],
    run: async (ctx) => {
      for (const [name, re] of [
        ['Jordan Lee', /Awaiting/],
        ['Maria Gonzalez', /Tax Operations/],
      ]) {
        const row = ctx.page.getByRole('row').filter({ hasText: name });
        ctx.assert(re.test(await row.innerText()), `${name} is not marked as waiting`);
      }
    },
  },
  {
    patterns: ['the refused change is not marked as waiting'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: 'Daniel Kim' });
      const t = await row.innerText();
      ctx.assert(!/Awaiting|Refused/i.test(t) || /None open/.test(t), `Daniel Kim row: "${t}"`);
      ctx.assert(
        !(await row.getAttribute('class')).includes('needs-person'),
        'Refused client is flagged as waiting',
      );
    },
  },
  {
    patterns: [
      'the counts and waiting filter include both waiting steps and exclude the refused change',
    ],
    run: async (ctx) => {
      const seg = await ctx.page
        .getByRole('group', { name: 'Show' })
        .getByRole('button', { name: /To approve/ })
        .innerText();
      ctx.assert(/\b2\b/.test(seg), `Waiting filter shows "${seg}"`);
      await ctx.page
        .getByRole('group', { name: 'Show' })
        .getByRole('button', { name: /To approve/ })
        .click();
      const t = await ctx.page.getByRole('table').innerText();
      ctx.assert(
        t.includes('Jordan Lee') && t.includes('Maria Gonzalez'),
        'Filter misses a waiting client',
      );
      ctx.assert(!t.includes('Daniel Kim'), 'Filter includes the refused client');
    },
  },
  {
    patterns: [
      'a user checks the mailing address note on the client page and searches for the client',
    ],
    run: async (ctx) => {
      await actAs(ctx, 'ADVISOR', `/clients/${ctx.clientId}`);
      ctx.note = await ctx.page
        .getByRole('region', { name: 'Mailing address', exact: true })
        .innerText();
      await ctx.page
        .getByRole('button', { name: /Search/ })
        .first()
        .click();
      await ctx.page
        .getByRole('combobox', { name: 'Search clients and applications' })
        .fill('Jordan');
      ctx.option = ctx.page.getByRole('option').filter({ hasText: 'Jordan Lee' });
      await ctx.option.waitFor();
      ctx.optionDot = await ctx.option.locator('.dot').count();
    },
  },
  {
    patterns: [
      'the mailing address note says a change is waiting for Tax Operations and the address stays in effect',
    ],
    run: async (ctx) => {
      ctx.assert(
        /waiting/i.test(ctx.note) && /Tax Operations/.test(ctx.note),
        `Note: "${ctx.note}"`,
      );
      ctx.assert(/stays in effect/i.test(ctx.note), `Note: "${ctx.note}"`);
    },
  },
  {
    patterns: ['the client is marked as waiting in global search and in list waiting filters'],
    run: async (ctx) => {
      ctx.assert(ctx.optionDot > 0, 'Client is not marked as waiting in search');
      await ctx.page.keyboard.press('Escape');
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page
        .getByRole('group', { name: 'Show' })
        .getByRole('button', { name: /To approve/ })
        .click();
      const t = await ctx.page.getByRole('table').innerText();
      ctx.assert(t.includes('Jordan Lee'), 'Client missing from the waiting filter');
    },
  },
];
