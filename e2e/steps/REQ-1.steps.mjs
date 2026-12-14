/* eslint-disable -- generated code */
const USERS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR', label: 'Advisor' },
  SUPERVISING_PRINCIPAL: {
    name: 'Priya Shah',
    role: 'SUPERVISING_PRINCIPAL',
    label: 'Supervising Principal',
  },
  OPERATIONS: { name: 'Sam Rivera', role: 'OPERATIONS', label: 'Operations' },
  TAX_OPERATIONS: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS', label: 'Tax Operations' },
};
const NY = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const CA = { line1: '9 Mission Street', city: 'San Francisco', state: 'CA', postalCode: '94105' };
const REASON = 'Tax residency documents are missing';

const actorOf = (r) => ({ name: USERS[r].name, role: r });

async function api(ctx, method, path, body) {
  const res = await ctx.page.request.fetch(ctx.baseUrl + '/api' + path, {
    method,
    data: body,
    headers: { 'content-type': 'application/json' },
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* none */
  }
  return { status: res.status(), body: json };
}

async function actAs(ctx, role) {
  ctx.role = role;
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption(role);
}

async function openClient(ctx, role, clientId) {
  await actAs(ctx, role);
  await ctx.page.goto(ctx.baseUrl + '/clients/' + (clientId || ctx.clientId));
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
}

function card(ctx) {
  return ctx.page.getByRole('article', { name: 'Address change ' + ctx.changeId, exact: true });
}

async function getView(ctx, clientId) {
  const r = await api(ctx, 'GET', '/clients/' + (clientId || ctx.clientId));
  return r.body;
}

async function propose(ctx, clientId, address, role = 'ADVISOR') {
  const r = await api(ctx, 'POST', `/clients/${clientId}/address-changes`, {
    actor: actorOf(role),
    proposedAddress: address,
  });
  return r;
}

async function setupPrincipal(ctx) {
  ctx.clientId = 'C-1001';
  const r = await propose(ctx, ctx.clientId, NY);
  ctx.changeId = r.body.addressChanges[0].id;
  ctx.originalAddress = r.body.client.effectiveAddress;
}

async function setupTax(ctx) {
  await setupPrincipal(ctx);
  await api(ctx, 'POST', `/address-changes/${ctx.changeId}/approve`, {
    actor: actorOf('SUPERVISING_PRINCIPAL'),
  });
}

async function refuseApi(ctx, role, reason) {
  return api(ctx, 'POST', `/address-changes/${ctx.changeId}/refuse`, {
    actor: actorOf(role),
    reason,
  });
}

function stepItem(ctx, label) {
  return card(ctx)
    .getByRole('list', { name: 'Progress', exact: true })
    .getByRole('listitem')
    .filter({ has: ctx.page.locator('.step-label', { hasText: new RegExp('^' + label + '$') }) });
}

function change(view) {
  return view.addressChanges.find((c) => c.id === undefined || true);
}

async function currentChange(ctx) {
  const v = await getView(ctx);
  return { view: v, change: v.addressChanges.find((c) => c.id === ctx.changeId) };
}

function sameAddr(a, b) {
  return (
    a.line1 === b.line1 && a.city === b.city && a.state === b.state && a.postalCode === b.postalCode
  );
}

async function approveViaUi(ctx, role) {
  await openClient(ctx, role);
  ctx.historyBefore = (await currentChange(ctx)).change.history.map((h) => JSON.stringify(h));
  await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
  await ctx.page
    .getByText(/^Approved\./)
    .first()
    .waitFor();
}

async function refuseViaUi(ctx) {
  await openClient(ctx, 'TAX_OPERATIONS');
  await card(ctx).getByRole('textbox', { name: 'Refusal reason', exact: true }).fill(REASON);
  await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
  await ctx.page.getByText('The change was refused.').first().waitFor();
}

async function setupMixed(ctx) {
  // C-1001 waits at the principal step, C-1002 at the Tax Operations step.
  await propose(ctx, 'C-1001', NY);
  const r = await propose(ctx, 'C-1002', CA);
  const id = r.body.addressChanges[0].id;
  await api(ctx, 'POST', `/address-changes/${id}/approve`, {
    actor: actorOf('SUPERVISING_PRINCIPAL'),
  });
  ctx.waitingClients = ['C-1001', 'C-1002'];
}

async function openClients(ctx, role) {
  await actAs(ctx, role);
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.getByRole('heading', { name: 'Clients', level: 1, exact: true }).waitFor();
}

function figure(ctx) {
  return ctx.page
    .locator('.stat')
    .filter({ has: ctx.page.locator('dt', { hasText: /^Address changes to approve$/ }) });
}

const rowOf = (ctx, id) => ctx.page.getByRole('row').filter({ hasText: id });

export default [
  // T01
  {
    patterns: ['a user is on any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['the user looks at the Acting as picker in the top bar'],
    run: async (ctx) => {
      ctx.picker = ctx.page.getByLabel('Acting as', { exact: true });
      await ctx.picker.waitFor();
    },
  },
  {
    patterns: [
      'the picker offers Tax Operations alongside Advisor, Supervising Principal and Operations',
    ],
    run: async (ctx) => {
      const texts = (await ctx.picker.locator('option').allTextContents()).map((t) => t.trim());
      for (const l of ['Tax Operations', 'Advisor', 'Supervising Principal', 'Operations']) {
        ctx.assert(texts.includes(l), 'Picker has no option ' + l);
      }
    },
  },
  {
    patterns: ['Tax Operations is shown as a selectable role'],
    run: async (ctx) => {
      await ctx.picker.selectOption({ label: 'Tax Operations' });
      const v = await ctx.picker.inputValue();
      ctx.assert(v === 'TAX_OPERATIONS', 'Tax Operations could not be selected');
    },
  },
  // T02
  {
    patterns: ['a user is acting as Tax Operations'],
    run: async (ctx) => {
      await actAs(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the user looks at the top bar'],
    run: async (ctx) => {
      ctx.topbar = ctx.page.locator('header.topbar');
      await ctx.topbar.waitFor();
    },
  },
  {
    patterns: ['the top bar shows the named demo user for Tax Operations'],
    run: async (ctx) => {
      const t = await ctx.topbar.locator('.user-chip').innerText();
      ctx.assert(
        t.includes(USERS.TAX_OPERATIONS.name),
        'Top bar does not show ' + USERS.TAX_OPERATIONS.name,
      );
    },
  },
  {
    patterns: ["the top bar shows that user's initials"],
    run: async (ctx) => {
      const t = (await ctx.topbar.locator('.user-chip').innerText()).replace(/\s+/g, '');
      ctx.assert(t.includes('TB'), 'Top bar does not show initials TB');
    },
  },
  // T03
  {
    patterns: ['an actor is Tax Operations'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      ctx.role = 'TAX_OPERATIONS';
    },
  },
  {
    patterns: ['Tax Operations proposes an address change with an invalid address'],
    run: async (ctx) => {
      ctx.before = (await getView(ctx)).addressChanges.length;
      const r = await propose(
        ctx,
        ctx.clientId,
        { line1: '', city: '', state: 'ZZ', postalCode: 'x' },
        'TAX_OPERATIONS',
      );
      ctx.status = r.status;
    },
  },
  {
    patterns: ['the system refuses the proposal with a 403 response'],
    run: async (ctx) => {
      ctx.assert(ctx.status === 403, 'Expected 403 but got ' + ctx.status);
    },
  },
  {
    patterns: ['no address change is saved for the client'],
    run: async (ctx) => {
      const n = (await getView(ctx)).addressChanges.length;
      ctx.assert(n === ctx.before, 'An address change was saved');
    },
  },
  // T04
  {
    patterns: ['a Tax Operations user opens a client page'],
    run: async (ctx) => {
      ctx.clientId = 'C-1001';
      await openClient(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the change mailing address card is shown'],
    run: async (ctx) => {
      ctx.formCard = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await ctx.formCard.waitFor();
    },
  },
  {
    patterns: ['the card shows the locked note instead of the change form'],
    run: async (ctx) => {
      await ctx.formCard.locator('.locked').waitFor();
    },
  },
  {
    patterns: ['there is no address change form for Tax Operations'],
    run: async (ctx) => {
      const n = await ctx.page
        .getByRole('button', { name: 'Submit address change', exact: true })
        .count();
      ctx.assert(n === 0, 'Submit address change button is shown');
      const f = await ctx.page.getByLabel('Street address').count();
      ctx.assert(f === 0, 'Address form fields are shown');
    },
  },
  // T05, T06
  {
    patterns: ['a move to another state is waiting at the principal approval step'],
    run: setupPrincipal,
  },
  {
    patterns: ['a change is waiting at the principal approval step'],
    aliasOf: 'a move to another state is waiting at the principal approval step',
  },
  {
    patterns: ['a Supervising Principal approves the change'],
    run: async (ctx) => {
      await approveViaUi(ctx, 'SUPERVISING_PRINCIPAL');
    },
  },
  {
    patterns: ['the change does not take effect'],
    run: async (ctx) => {
      const { view, change: c } = await currentChange(ctx);
      ctx.assert(c.status !== 'EFFECTIVE', 'Change took effect');
      ctx.assert(!sameAddr(view.client.effectiveAddress, NY), 'New address is in effect');
    },
  },
  {
    patterns: ['the change moves to a waiting step for Tax Operations'],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_OPS_APPROVAL', 'Change status is ' + c.status);
    },
  },
  {
    patterns: ["the client's current mailing address stays in effect"],
    run: async (ctx) => {
      const { view } = await currentChange(ctx);
      ctx.assert(
        sameAddr(view.client.effectiveAddress, ctx.originalAddress),
        'Effective address changed',
      );
    },
  },
  {
    patterns: [
      "the history gains an entry for the principal's approval with that principal's name, role and time",
    ],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      const e = c.history.find((h) => /principal approved/i.test(h.action));
      ctx.assert(e, 'No principal approval entry');
      ctx.assert(
        e.actor === USERS.SUPERVISING_PRINCIPAL.name && e.role === 'SUPERVISING_PRINCIPAL' && e.at,
        'Entry lacks name, role or time',
      );
      const item = card(ctx)
        .getByRole('region', { name: 'History', exact: true })
        .getByRole('listitem')
        .filter({ hasText: /principal approved/i });
      const t = await item.first().innerText();
      ctx.assert(
        t.includes(USERS.SUPERVISING_PRINCIPAL.name) &&
          t.includes('Supervising Principal') &&
          item.first().locator('time'),
        'History on card lacks details',
      );
    },
  },
  {
    patterns: ['all earlier history entries stay in place'],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      const now = c.history.map((h) => JSON.stringify(h));
      ctx.historyBefore.forEach((h, i) =>
        ctx.assert(now[i] === h, 'Earlier history entry changed'),
      );
    },
  },
  // T07, T08
  {
    patterns: [
      'a move to another state is shown on the change card while it waits for Tax Operations',
    ],
    run: setupTax,
  },
  {
    patterns: ["the card's steps are shown to a Tax Operations user"],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ["the card's steps are shown to a user who is not Tax Operations"],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['Principal approval is shown as done'],
    run: async (ctx) => {
      await stepItem(ctx, 'Principal approval')
        .and(ctx.page.locator('.is-done'))
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: [
      "Tax Operations approval is shown as the current step captioned 'Needs you'",
      "Tax Operations approval is shown as the current step captioned 'Waiting for approval'",
    ],
    run: async (ctx) => {
      const caption = /Needs you/.test(ctx.role === 'TAX_OPERATIONS' ? 'Needs you' : '')
        ? 'Needs you'
        : 'Waiting for approval';
      const s = stepItem(ctx, 'Tax Operations approval');
      await s.and(ctx.page.locator('[aria-current="step"]')).waitFor({ timeout: 3000 });
      const t = await s.locator('.step-caption').innerText();
      ctx.assert(t.trim() === caption, `Caption is "${t}"`);
    },
  },
  {
    patterns: ['the In effect step is shown as upcoming'],
    run: async (ctx) => {
      await stepItem(ctx, 'In effect')
        .and(ctx.page.locator('.is-upcoming'))
        .waitFor({ timeout: 3000 });
    },
  },
  // T09
  {
    patterns: ['a Tax Operations user looks at the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the user sees no approve control'],
    run: async (ctx) => {
      const n = await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .count();
      ctx.assert(n === 0, 'Approve control is shown');
    },
  },
  {
    patterns: ['a locked note names the Supervising Principal as the role the change waits for'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.locked').innerText();
      ctx.assert(
        t.includes('Supervising Principal'),
        'Locked note does not name Supervising Principal',
      );
    },
  },
  // T10
  { patterns: ['a change is waiting at the Tax Operations approval step'], run: setupTax },
  {
    patterns: ['a move to another state is waiting at the Tax Operations approval step'],
    aliasOf: 'a change is waiting at the Tax Operations approval step',
  },
  {
    patterns: ['an Advisor looks at the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['a locked note names Tax Operations as the role the change waits for'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.locked').innerText();
      ctx.assert(t.includes('Tax Operations'), 'Locked note does not name Tax Operations');
    },
  },
  // T11
  {
    patterns: ["a client's change is waiting at the Tax Operations approval step"],
    aliasOf: 'a change is waiting at the Tax Operations approval step',
  },
  {
    patterns: ['the client list is shown'],
    run: async (ctx) => {
      await openClients(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the client is marked as waiting'],
    run: async (ctx) => {
      const c = ctx.page.locator('tr.needs-person').filter({ hasText: ctx.clientId });
      await c.waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ["the client's row shows the waiting status"],
    run: async (ctx) => {
      const t = await rowOf(ctx, ctx.clientId).innerText();
      ctx.assert(/awaiting approval/i.test(t), 'Row lacks waiting status');
    },
  },
  // T12
  {
    patterns: [
      'clients include one waiting at the principal approval step and one waiting at the Tax Operations approval step',
    ],
    run: setupMixed,
  },
  {
    patterns: ["the user turns on the 'To approve' switch on the client list"],
    run: async (ctx) => {
      await openClients(ctx, 'ADVISOR');
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
    },
  },
  {
    patterns: ['both waiting clients are shown'],
    run: async (ctx) => {
      for (const id of ctx.waitingClients) await rowOf(ctx, id).waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['clients with no waiting change are not shown'],
    run: async (ctx) => {
      for (const id of ['C-1003', 'C-1004']) {
        const n = await rowOf(ctx, id).count();
        ctx.assert(n === 0, id + ' is shown');
      }
    },
  },
  // T13
  {
    patterns: [
      'clients have changes waiting at the principal approval step and at the Tax Operations approval step',
    ],
    run: setupMixed,
  },
  {
    patterns: ['the client list is shown to a Supervising Principal'],
    run: async (ctx) => {
      await openClients(ctx, 'SUPERVISING_PRINCIPAL');
    },
  },
  {
    patterns: ["the 'Address changes to approve' figure counts changes waiting at either step"],
    run: async (ctx) => {
      await figure(ctx).waitFor();
      const v = (await figure(ctx).locator('.figure').innerText()).trim();
      ctx.assert(v === '2', 'Figure is ' + v);
    },
  },
  {
    patterns: ['its note is correct for the step each waiting change is at for that role'],
    run: async (ctx) => {
      const t = await figure(ctx).locator('.stat-note').innerText();
      ctx.assert(
        /1 waiting for you/i.test(t) && /another approver/i.test(t),
        'Note is "' + t + '"',
      );
    },
  },
  // T14
  {
    patterns: ['the client list is shown to a Tax Operations user'],
    run: async (ctx) => {
      await openClients(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ["the 'Address changes to approve' figure counts that change"],
    run: async (ctx) => {
      await figure(ctx).waitFor();
      const v = (await figure(ctx).locator('.figure').innerText()).trim();
      ctx.assert(v === '1', 'Figure is ' + v);
    },
  },
  {
    patterns: ['its note is correct for the Tax Operations step for that role'],
    run: async (ctx) => {
      const t = await figure(ctx).locator('.stat-note').innerText();
      ctx.assert(/waiting for you/i.test(t), 'Note is "' + t + '"');
    },
  },
  // T15
  {
    patterns: ['an Advisor proposes another address change for that client'],
    run: async (ctx) => {
      const r = await propose(ctx, ctx.clientId, CA);
      ctx.status = r.status;
    },
  },
  {
    patterns: ['the second change is refused'],
    run: async (ctx) => {
      ctx.assert(ctx.status >= 400, 'Second change was accepted: ' + ctx.status);
    },
  },
  {
    patterns: ['the client still has only the one waiting change'],
    run: async (ctx) => {
      const v = await getView(ctx);
      const waiting = v.addressChanges.filter((c) => /^PENDING/.test(c.status));
      ctx.assert(waiting.length === 1, 'Waiting changes: ' + waiting.length);
    },
  },
  // T16, T18
  {
    patterns: ['Tax Operations approves the change'],
    run: async (ctx) => {
      await approveViaUi(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ["the proposed address becomes the client's effective mailing address"],
    run: async (ctx) => {
      const { view } = await currentChange(ctx);
      ctx.assert(
        sameAddr(view.client.effectiveAddress, NY),
        'Effective address is not the proposed one',
      );
    },
  },
  {
    patterns: ['the change is done'],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      ctx.assert(c.status === 'EFFECTIVE', 'Status is ' + c.status);
    },
  },
  // T17
  {
    patterns: [
      'a change is waiting at the Tax Operations approval step and the actor is a Supervising Principal',
    ],
    run: async (ctx) => {
      await setupTax(ctx);
      ctx.role = 'SUPERVISING_PRINCIPAL';
    },
  },
  {
    patterns: ['the Supervising Principal tries to approve the change'],
    run: async (ctx) => {
      const r = await api(ctx, 'POST', `/address-changes/${ctx.changeId}/approve`, {
        actor: actorOf('SUPERVISING_PRINCIPAL'),
      });
      ctx.status = r.status;
    },
  },
  {
    patterns: ['the approval is refused'],
    run: async (ctx) => {
      ctx.assert(ctx.status >= 400, 'Approval was accepted: ' + ctx.status);
    },
  },
  {
    patterns: [
      "the change stays waiting at the Tax Operations step and the client's address does not change",
    ],
    run: async (ctx) => {
      const { view, change: c } = await currentChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_OPS_APPROVAL', 'Status is ' + c.status);
      ctx.assert(sameAddr(view.client.effectiveAddress, ctx.originalAddress), 'Address changed');
    },
  },
  // T18
  {
    patterns: [
      "the history gains a Tax Operations approval entry with that approver's name, role and time",
    ],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      const e = c.history.find((h) => /tax operations approved/i.test(h.action));
      ctx.assert(e, 'No Tax Operations approval entry');
      ctx.assert(
        e.actor === USERS.TAX_OPERATIONS.name && e.role === 'TAX_OPERATIONS' && e.at,
        'Entry lacks name, role or time',
      );
      const item = card(ctx)
        .getByRole('region', { name: 'History', exact: true })
        .getByRole('listitem')
        .filter({ hasText: /tax operations approved/i })
        .first();
      const t = await item.innerText();
      ctx.assert(
        t.includes(USERS.TAX_OPERATIONS.name) && t.includes('Tax Operations'),
        'History on card lacks details',
      );
    },
  },
  {
    patterns: ['an entry follows that the address is effective'],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      const i = c.history.findIndex((h) => /tax operations approved/i.test(h.action));
      const next = c.history[i + 1];
      ctx.assert(
        next && /effective/i.test(next.action + ' ' + next.detail),
        'No effective entry after approval',
      );
    },
  },
  {
    patterns: ['the previous address and all earlier entries stay visible on the card'],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      const t = await card(ctx).innerText();
      ctx.assert(t.includes(ctx.originalAddress.line1), 'Previous address not on card');
      for (const h of c.history)
        ctx.assert(t.includes(h.action), 'History entry missing: ' + h.action);
      ctx.historyBefore.forEach((h, i) =>
        ctx.assert(JSON.stringify(c.history[i]) === h, 'Earlier entry changed'),
      );
    },
  },
  {
    patterns: ['no history entry is overwritten'],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      ctx.historyBefore.forEach((h, i) =>
        ctx.assert(JSON.stringify(c.history[i]) === h, 'Entry overwritten'),
      );
      ctx.assert(c.history.length > ctx.historyBefore.length, 'No new entries');
    },
  },
  // T19
  {
    patterns: [
      'a Supervising Principal has approved a move to another state but Tax Operations has not',
    ],
    run: setupTax,
  },
  {
    patterns: ['the client is checked'],
    run: async (ctx) => {
      ctx.view = await getView(ctx);
    },
  },
  {
    patterns: ['the new address is not in effect'],
    run: async (ctx) => {
      ctx.assert(!sameAddr(ctx.view.client.effectiveAddress, NY), 'New address is in effect');
    },
  },
  {
    patterns: ["the client's current address stays in effect"],
    run: async (ctx) => {
      ctx.assert(
        sameAddr(ctx.view.client.effectiveAddress, ctx.originalAddress),
        'Address changed',
      );
    },
  },
  // T20, T21
  {
    patterns: ['Tax Operations tries to refuse the change without a reason'],
    run: async (ctx) => {
      const r = await refuseApi(ctx, 'TAX_OPERATIONS', '');
      ctx.status = r.status;
      ctx.res = r.body;
    },
  },
  {
    patterns: ['Tax Operations tries to refuse the change with a reason over 200 characters'],
    run: async (ctx) => {
      const r = await refuseApi(ctx, 'TAX_OPERATIONS', 'x'.repeat(201));
      ctx.status = r.status;
      ctx.res = r.body;
    },
  },
  {
    patterns: ['the system refuses the refusal with a field error on the reason'],
    run: async (ctx) => {
      ctx.assert(ctx.status === 400, 'Status is ' + ctx.status);
      ctx.assert(
        ctx.res && ctx.res.error && ctx.res.error.fields && ctx.res.error.fields.reason,
        'No field error on reason',
      );
    },
  },
  {
    patterns: ['the change stays waiting at the Tax Operations step'],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_OPS_APPROVAL', 'Status is ' + c.status);
    },
  },
  // T22, T23
  {
    patterns: ['Tax Operations looks at the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX_OPERATIONS');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the card offers a refuse action with a reason field'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Refuse address change', exact: true })
        .waitFor({ timeout: 3000 });
      await card(ctx)
        .getByRole('textbox', { name: 'Refusal reason', exact: true })
        .waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['the card does not offer a refuse action'],
    run: async (ctx) => {
      const n = await card(ctx)
        .getByRole('button', { name: /refuse/i })
        .count();
      ctx.assert(n === 0, 'Refuse action is shown');
    },
  },
  {
    patterns: ['the card does not show a reason field for refusing'],
    run: async (ctx) => {
      const n = await card(ctx).getByRole('textbox').count();
      ctx.assert(n === 0, 'Reason field is shown');
    },
  },
  // T24
  {
    patterns: [
      'a change is waiting at the Tax Operations approval step and the actor is an Advisor',
    ],
    run: async (ctx) => {
      await setupTax(ctx);
      ctx.role = 'ADVISOR';
    },
  },
  {
    patterns: ['the Advisor tries to refuse the change with a reason'],
    run: async (ctx) => {
      const r = await refuseApi(ctx, 'ADVISOR', REASON);
      ctx.status = r.status;
    },
  },
  {
    patterns: ['the system refuses the refusal'],
    run: async (ctx) => {
      ctx.assert(ctx.status >= 400, 'Refusal accepted: ' + ctx.status);
    },
  },
  // T25, T26
  {
    patterns: ['Tax Operations refuses the change with a reason'],
    run: async (ctx) => {
      await refuseViaUi(ctx);
    },
  },
  {
    patterns: ["the client's mailing address does not change"],
    run: async (ctx) => {
      const { view } = await currentChange(ctx);
      ctx.assert(sameAddr(view.client.effectiveAddress, ctx.originalAddress), 'Address changed');
    },
  },
  {
    patterns: ['the change is no longer waiting for anyone'],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      ctx.assert(!/^PENDING/.test(c.status), 'Status is ' + c.status);
    },
  },
  {
    patterns: [
      'the history records the refusal with the reason and the name, role and time of the person who refused',
    ],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      const e = c.history.find((h) => /refus/i.test(h.action));
      ctx.assert(e, 'No refusal entry');
      ctx.assert(
        e.actor === USERS.TAX_OPERATIONS.name && e.role === 'TAX_OPERATIONS' && e.at,
        'Entry lacks name, role or time',
      );
      const item = card(ctx)
        .getByRole('region', { name: 'History', exact: true })
        .getByRole('listitem')
        .filter({ hasText: /refus/i })
        .first();
      const t = await item.innerText();
      ctx.assert(t.includes(REASON), 'Reason not in history entry');
      ctx.assert(
        t.includes(USERS.TAX_OPERATIONS.name) && t.includes('Tax Operations'),
        'Name or role missing in history',
      );
    },
  },
  {
    patterns: ['the previous and proposed addresses stay on the card'],
    run: async (ctx) => {
      const t = await card(ctx).innerText();
      ctx.assert(t.includes(ctx.originalAddress.line1), 'Previous address missing');
      ctx.assert(t.includes(NY.line1), 'Proposed address missing');
    },
  },
  // T27
  {
    patterns: ['a change has been refused by Tax Operations with a reason'],
    run: async (ctx) => {
      await setupTax(ctx);
      await refuseApi(ctx, 'TAX_OPERATIONS', REASON);
    },
  },
  {
    patterns: ['an Advisor opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the advisor sees the refusal reason on the change card'],
    run: async (ctx) => {
      await card(ctx).getByText(REASON).first().waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['the advisor sees the refusal reason in the change history'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('region', { name: 'History', exact: true })
        .getByText(REASON)
        .first()
        .waitFor({ timeout: 3000 });
    },
  },
  // T28
  {
    patterns: ['Tax Operations has refused a change with a specific reason'],
    run: async (ctx) => {
      await setupTax(ctx);
      await refuseApi(ctx, 'TAX_OPERATIONS', REASON);
    },
  },
  {
    patterns: ['the client page is shown and an error message appears'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      // Force an error: a second refusal attempt by the Advisor is rejected and the message is read.
      const r = await refuseApi(ctx, 'ADVISOR', REASON);
      ctx.errorText = JSON.stringify(r.body);
      // Also try a missing client page to see an error on screen.
      const errPage = await ctx.page.context().newPage();
      await errPage.goto(ctx.baseUrl + '/clients/C-9999');
      await errPage.waitForLoadState();
      ctx.errorText += ' ' + (await errPage.locator('body').innerText());
      await errPage.close();
    },
  },
  {
    patterns: ['the refusal reason is shown on the client page'],
    run: async (ctx) => {
      await card(ctx).getByText(REASON).first().waitFor({ timeout: 3000 });
    },
  },
  {
    patterns: ['the refusal reason does not appear in the web address'],
    run: async (ctx) => {
      const u = decodeURIComponent(ctx.page.url());
      ctx.assert(!u.includes(REASON), 'Reason is in the URL');
    },
  },
  {
    patterns: ['the refusal reason does not appear in any error message'],
    run: async (ctx) => {
      ctx.assert(!ctx.errorText.includes(REASON), 'Reason appears in an error message');
      const alerts = await ctx.page.getByRole('alert').allInnerTexts();
      ctx.assert(!alerts.join(' ').includes(REASON), 'Reason appears in an alert');
    },
  },
  // T29
  {
    patterns: ["a client's change has been refused by Tax Operations"],
    run: async (ctx) => {
      await setupTax(ctx);
      await refuseApi(ctx, 'TAX_OPERATIONS', REASON);
    },
  },
  {
    patterns: ['an Advisor proposes a new address change for that client straight away'],
    run: async (ctx) => {
      const r = await propose(ctx, ctx.clientId, CA);
      ctx.status = r.status;
      ctx.res = r.body;
    },
  },
  {
    patterns: ['the new address change is accepted'],
    run: async (ctx) => {
      ctx.assert(ctx.status === 201, 'Status is ' + ctx.status);
    },
  },
  {
    patterns: ["the refused change stays in the client's history"],
    run: async (ctx) => {
      const { change: c } = await currentChange(ctx);
      ctx.assert(c && c.status === 'REFUSED', 'Refused change missing from history');
    },
  },
];
