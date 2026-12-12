/* eslint-disable -- generated code */
const CLIENT = 'C-1001';
const ACTORS = {
  ADVISOR: { name: 'Alex Morgan', role: 'ADVISOR' },
  SP: { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  OPS: { name: 'Sam Rivera', role: 'OPERATIONS' },
  TAX: { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const OUT_STATE = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const SAME_STATE = {
  line1: '99 Witherspoon Street',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08542',
};
const LABELS = {
  ADVISOR: 'Advisor',
  SP: 'Supervising Principal',
  OPS: 'Operations',
  TAX: 'Tax Operations',
};

async function call(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), body: json };
}
async function getView(ctx) {
  const res = await ctx.page.request.get(ctx.baseUrl + '/api/clients/' + ctx.clientId);
  return await res.json();
}
async function getChange(ctx) {
  const v = await getView(ctx);
  return v.addressChanges.find((c) => c.id === ctx.changeId);
}
async function propose(ctx, address = OUT_STATE, clientId = CLIENT) {
  ctx.clientId = clientId;
  const r = await call(ctx, `/api/clients/${clientId}/address-changes`, {
    actor: ACTORS.ADVISOR,
    proposedAddress: address,
  });
  if (r.status !== 201) throw new Error('could not create change: ' + r.status);
  ctx.changeId = r.body.addressChanges[0].id;
}
const approve = (ctx, actor) =>
  call(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor });
const refuse = (ctx, actor, reason) =>
  call(ctx, `/api/address-changes/${ctx.changeId}/refuse`, { actor, reason });
async function waitingSP(ctx) {
  await propose(ctx);
}
async function waitingTax(ctx) {
  await propose(ctx);
  const r = await approve(ctx, ACTORS.SP);
  if (r.status !== 200) throw new Error('SP approval failed');
}
async function effective(ctx) {
  await waitingTax(ctx);
  const r = await approve(ctx, ACTORS.TAX);
  if (r.status !== 200) throw new Error('tax approval failed');
}
async function refused(ctx, reason = 'Documents are incomplete') {
  await waitingTax(ctx);
  ctx.reason = reason;
  const r = await refuse(ctx, ACTORS.TAX, reason);
  if (r.status !== 200) throw new Error('refusal failed');
}
async function openApp(ctx) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
}
async function actAs(ctx, key) {
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption({ label: LABELS[key] });
}
async function openClient(ctx, key) {
  await ctx.page.goto(ctx.baseUrl + '/clients/' + (ctx.clientId || CLIENT));
  await ctx.page.getByRole('heading', { level: 1 }).waitFor();
  await actAs(ctx, key);
}
const card = (ctx) =>
  ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
const form = (ctx) => ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
async function fillForm(ctx, address) {
  const f = form(ctx);
  await f.getByLabel('Street address', { exact: true }).fill(address.line1);
  await f.getByLabel('City', { exact: true }).fill(address.city);
  await f.getByLabel('State', { exact: true }).selectOption(address.state);
  await f.getByLabel('ZIP code', { exact: true }).fill(address.postalCode);
}
async function submitForm(ctx, address) {
  await fillForm(ctx, address);
  await form(ctx).getByRole('button', { name: 'Submit address change', exact: true }).click();
}
async function lastChangeId(ctx) {
  const v = await getView(ctx);
  ctx.changeId = v.addressChanges[0].id;
}

export default [
  // ---- Givens
  {
    patterns: ['a client with no pending address change and an Advisor acting'],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['an out-of-state address change waiting for the Supervising Principal'],
    run: async (ctx) => {
      await waitingSP(ctx);
    },
  },
  {
    patterns: ['an address change waiting for the Supervising Principal'],
    aliasOf: 'an out-of-state address change waiting for the Supervising Principal',
  },
  {
    patterns: ['an out-of-state address change'],
    aliasOf: 'an out-of-state address change waiting for the Supervising Principal',
  },
  {
    patterns: ['a client whose address change is waiting for the Supervising Principal'],
    aliasOf: 'an out-of-state address change waiting for the Supervising Principal',
  },
  {
    patterns: ['at least one address change waiting for the Supervising Principal'],
    aliasOf: 'an out-of-state address change waiting for the Supervising Principal',
  },
  {
    patterns: ['a client with an address change still waiting for approval'],
    aliasOf: 'an out-of-state address change waiting for the Supervising Principal',
  },
  {
    patterns: ['an address change waiting for Tax Operations'],
    run: async (ctx) => {
      await waitingTax(ctx);
    },
  },
  {
    patterns: ['a client whose address change is waiting for Tax Operations'],
    aliasOf: 'an address change waiting for Tax Operations',
  },
  {
    patterns: ['at least one address change waiting for Tax Operations'],
    aliasOf: 'an address change waiting for Tax Operations',
  },
  {
    patterns: ['an out-of-state change approved by the Supervising Principal'],
    aliasOf: 'an address change waiting for Tax Operations',
  },
  {
    patterns: ['an out-of-state change approved by a person who also acted as Tax Operations'],
    run: async (ctx) => {
      await propose(ctx);
      ctx.person = { name: 'Taylor Brooks', role: 'SUPERVISING_PRINCIPAL' };
      const r = await approve(ctx, ctx.person);
      if (r.status !== 200) throw new Error('first approval failed');
    },
  },
  {
    patterns: ['an address change that is already effective'],
    run: async (ctx) => {
      await effective(ctx);
    },
  },
  {
    patterns: ['an address change that is already refused'],
    run: async (ctx) => {
      await refused(ctx);
    },
  },
  {
    patterns: ['a client whose latest address change was refused'],
    aliasOf: 'an address change that is already refused',
  },
  {
    patterns: ['a client whose only address change was refused'],
    aliasOf: 'an address change that is already refused',
  },
  {
    patterns: ['a refused address change with a reason'],
    aliasOf: 'an address change that is already refused',
  },
  {
    patterns: ['a client whose latest address change was refused with a reason'],
    run: async (ctx) => {
      await refused(ctx, 'Residency proof missing');
    },
  },
  {
    patterns: ['a same-state address change'],
    run: async (ctx) => {
      await propose(ctx, SAME_STATE);
    },
  },
  {
    patterns: ['an Advisor can use the address-change form'],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the application is open'],
    run: async (ctx) => {
      await openApp(ctx);
    },
  },

  // ---- Whens
  {
    patterns: ['the Advisor submits a valid address in a different state'],
    run: async (ctx) => {
      await submitForm(ctx, OUT_STATE);
      await ctx.page.getByRole('article').first().waitFor();
      await lastChangeId(ctx);
    },
  },
  {
    patterns: ['a Supervising Principal approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'SP');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page.getByText(/^Approved\./).waitFor();
    },
  },
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page.getByText(/^Approved\./).waitFor();
    },
  },
  {
    patterns: ['a Tax Operations user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX');
    },
  },
  {
    patterns: ['an Advisor opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['a user opens the client page'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['that same person requests the Tax Operations approval for the change'],
    run: async (ctx) => {
      ctx.result = await approve(ctx, { name: ctx.person.name, role: 'TAX_OPERATIONS' });
    },
  },
  {
    patterns: ['an Advisor views the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['a Supervising Principal views the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'SP');
    },
  },
  {
    patterns: [
      'an actor who is not Tax Operations requests approval of the change through the API',
    ],
    run: async (ctx) => {
      ctx.before = await getChange(ctx);
      ctx.result = await approve(ctx, ACTORS.ADVISOR);
    },
  },
  {
    patterns: ['an actor requests approval of the change again'],
    run: async (ctx) => {
      ctx.before = await getChange(ctx);
      ctx.result = await approve(ctx, ACTORS.TAX);
    },
  },
  {
    patterns: ['an actor requests a further approval or refusal of the change'],
    run: async (ctx) => {
      ctx.before = await getChange(ctx);
      ctx.result = await approve(ctx, ACTORS.TAX);
      ctx.result2 = await refuse(ctx, ACTORS.TAX, 'Another reason');
    },
  },
  {
    patterns: ['a Tax Operations user attempts to refuse the change without a reason'],
    run: async (ctx) => {
      await openClient(ctx, 'TAX');
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await card(ctx)
        .getByText(/reason/i)
        .first()
        .waitFor();
    },
  },
  {
    patterns: [
      'a Tax Operations user attempts to refuse the change with a reason longer than 200 characters',
    ],
    run: async (ctx) => {
      ctx.result = await refuse(ctx, ACTORS.TAX, 'x'.repeat(201));
    },
  },
  {
    patterns: ['an actor who is not Tax Operations requests refusal of the change through the API'],
    run: async (ctx) => {
      ctx.before = await getChange(ctx);
      ctx.result = await refuse(ctx, ACTORS.ADVISOR, 'Not allowed');
    },
  },
  {
    patterns: ['a Tax Operations user refuses the change with a reason'],
    run: async (ctx) => {
      ctx.reason = 'Supporting documents missing';
      await openClient(ctx, 'TAX');
      await card(ctx).getByLabel('Reason for refusal', { exact: true }).fill(ctx.reason);
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await ctx.page
        .getByText(/^Refused\./)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['an Advisor submits a fresh address change for the same client straight away'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
      ctx.oldChangeId = ctx.changeId;
      await submitForm(ctx, SAME_STATE);
      await ctx.page.getByText('The new address is effective.').waitFor();
      await lastChangeId(ctx);
    },
  },
  {
    patterns: ['an Advisor views the address-change form'],
    run: async (ctx) => {
      await openClient(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ["the Advisor selects a state different from the client's current state"],
    run: async (ctx) => {
      await form(ctx).getByLabel('State', { exact: true }).selectOption('NY');
    },
  },
  {
    patterns: ['a user opens the Acting as picker'],
    run: async (ctx) => {
      ctx.picker = ctx.page.getByLabel('Acting as', { exact: true });
      await ctx.picker.waitFor();
    },
  },
  {
    patterns: ['a user selects Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await actAs(ctx, 'TAX');
    },
  },
  {
    patterns: ['a user opens the client list'],
    run: async (ctx) => {
      await openApp(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user views the Clients summary'],
    run: async (ctx) => {
      await openApp(ctx);
      await actAs(ctx, 'TAX');
    },
  },
  {
    patterns: ['an Advisor views the Clients summary'],
    run: async (ctx) => {
      await openApp(ctx);
      await actAs(ctx, 'ADVISOR');
    },
  },

  // ---- Thens
  {
    patterns: [
      "the client's current mailing address remains in effect and the change is waiting for approval",
    ],
    run: async (ctx) => {
      const v = await getView(ctx);
      const c = v.addressChanges[0];
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'effective address changed');
      ctx.assert(/^PENDING/.test(c.status), 'change is not waiting for approval: ' + c.status);
      await ctx.page
        .getByTestId('effective-address')
        .getByText(/Princeton/)
        .waitFor();
    },
  },
  {
    patterns: [
      'the state tax residency certification and state withholding election form stay flagged',
    ],
    run: async (ctx) => {
      const c = card(ctx);
      await c.getByText('State tax residency certification').waitFor();
      await c.getByText('State withholding election form').waitFor();
    },
  },
  {
    patterns: [
      'the proposed address does not become effective and the change is waiting for Tax Operations',
    ],
    run: async (ctx) => {
      const v = await getView(ctx);
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'proposed address became effective');
      ctx.assert(
        v.addressChanges[0].status === 'PENDING_TAX_APPROVAL',
        'not waiting for Tax Operations: ' + v.addressChanges[0].status,
      );
      await card(ctx)
        .getByText(/Tax Operations/)
        .first()
        .waitFor();
    },
  },
  {
    patterns: [
      "the approval is recorded in the change's history and the state tax documents stay flagged",
    ],
    run: async (ctx) => {
      const c = card(ctx);
      const h = c.getByRole('region', { name: 'History', exact: true });
      await h.getByText('Approved', { exact: true }).waitFor();
      await h.getByText(/Priya Shah/).waitFor();
      await c.getByText('State tax residency certification').waitFor();
      await c.getByText('State withholding election form').waitFor();
    },
  },
  {
    patterns: ['the change card offers the approval to Tax Operations'],
    run: async (ctx) => {
      await card(ctx)
        .getByRole('button', { name: 'Approve address change', exact: true })
        .waitFor();
    },
  },
  {
    patterns: ['the change card tells the Advisor the change is waiting for Tax Operations'],
    run: async (ctx) => {
      await card(ctx)
        .locator('.locked')
        .filter({ hasText: /Tax Operations/ })
        .waitFor();
    },
  },
  {
    patterns: [
      "the proposed address becomes the client's effective address and the change is marked effective",
    ],
    run: async (ctx) => {
      const v = await getView(ctx);
      const c = v.addressChanges.find((x) => x.id === ctx.changeId);
      ctx.assert(c.status === 'EFFECTIVE', 'change not effective: ' + c.status);
      ctx.assert(v.client.effectiveAddress.state === 'NY', 'effective address not updated');
      await ctx.page
        .getByTestId('effective-address')
        .getByText(/New York/)
        .waitFor();
    },
  },
  {
    patterns: [
      'history events naming the approver, their role and the time are added and the previous address stays in the history',
    ],
    run: async (ctx) => {
      const c = await getChange(ctx);
      const ev = c.history.find((e) => e.action === 'Approved' && e.role === 'TAX_OPERATIONS');
      ctx.assert(
        ev && ev.actor === 'Taylor Brooks' && ev.at,
        'no tax approval event with actor and time',
      );
      ctx.assert(
        c.history.some((e) => e.action === 'Address effective'),
        'no effective event',
      );
      ctx.assert(c.previousAddress.line1 === '41 Nassau Street', 'previous address lost');
      const h = card(ctx).getByRole('region', { name: 'History', exact: true });
      await h.getByText(/Taylor Brooks · Tax Operations/).waitFor();
      await h
        .getByText(/41 Nassau Street/)
        .first()
        .waitFor();
    },
  },
  {
    patterns: ['the Tax Operations approval is refused and the change is not made effective'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        'approval not refused: ' + ctx.result.status,
      );
      const c = await getChange(ctx);
      ctx.assert(c.status !== 'EFFECTIVE', 'change was made effective');
    },
  },
  {
    patterns: [
      'the card shows a locked note naming the Supervising Principal instead of the approval control',
    ],
    run: async (ctx) => {
      await card(ctx)
        .locator('.locked')
        .filter({ hasText: /Supervising Principal/ })
        .waitFor();
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 0,
        'approval control shown',
      );
    },
  },
  {
    patterns: [
      'the card shows a locked note naming Tax Operations instead of the approval control',
    ],
    run: async (ctx) => {
      await card(ctx)
        .locator('.locked')
        .filter({ hasText: /Tax Operations/ })
        .waitFor();
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: 'Approve address change', exact: true })
          .count()) === 0,
        'approval control shown',
      );
    },
  },
  {
    patterns: [
      'the approval is refused and the change is unchanged',
      'the refusal is refused and the change is unchanged',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.result.status === 403, 'expected 403, got ' + ctx.result.status);
      const after = await getChange(ctx);
      ctx.assert(JSON.stringify(after) === JSON.stringify(ctx.before), 'change was modified');
    },
  },
  {
    patterns: ['the approval is refused with a conflict response and is not applied again'],
    run: async (ctx) => {
      ctx.assert(ctx.result.status === 409, 'expected 409, got ' + ctx.result.status);
      const after = await getChange(ctx);
      ctx.assert(JSON.stringify(after) === JSON.stringify(ctx.before), 'change was modified');
    },
  },
  {
    patterns: ['the request is refused with a conflict response and is not applied again'],
    run: async (ctx) => {
      ctx.assert(ctx.result.status === 409, 'approval expected 409, got ' + ctx.result.status);
      ctx.assert(ctx.result2.status === 409, 'refusal expected 409, got ' + ctx.result2.status);
      const after = await getChange(ctx);
      ctx.assert(JSON.stringify(after) === JSON.stringify(ctx.before), 'change was modified');
    },
  },
  {
    patterns: ['the refusal is not accepted and the change remains waiting for Tax Operations'],
    run: async (ctx) => {
      if (ctx.result)
        ctx.assert(ctx.result.status === 400, 'expected 400, got ' + ctx.result.status);
      const c = await getChange(ctx);
      ctx.assert(c.status === 'PENDING_TAX_APPROVAL', 'status is ' + c.status);
    },
  },
  {
    patterns: [
      "the proposed address does not become effective, the client's current address stays in effect, and the change is marked refused",
    ],
    run: async (ctx) => {
      const v = await getView(ctx);
      ctx.assert(v.client.effectiveAddress.state === 'NJ', 'effective address changed');
      ctx.assert(
        v.addressChanges[0].status === 'REFUSED',
        'not refused: ' + v.addressChanges[0].status,
      );
      await ctx.page
        .getByTestId('effective-address')
        .getByText(/Princeton/)
        .waitFor();
    },
  },
  {
    patterns: [
      'an event naming the refuser, their role, the time and the reason is added to the history and the previous and proposed addresses are kept',
    ],
    run: async (ctx) => {
      const c = await getChange(ctx);
      const ev = c.history.find((e) => e.action === 'Refused');
      ctx.assert(
        ev && ev.actor === 'Taylor Brooks' && ev.role === 'TAX_OPERATIONS' && ev.at,
        'refusal event incomplete',
      );
      ctx.assert(ev.detail.includes(ctx.reason), 'reason missing in event');
      ctx.assert(
        c.previousAddress.state === 'NJ' && c.proposedAddress.state === 'NY',
        'addresses not kept',
      );
      const h = card(ctx).getByRole('region', { name: 'History', exact: true });
      await h.getByText(/Taylor Brooks · Tax Operations/).waitFor();
      await h.getByText(ctx.reason).waitFor();
    },
  },
  {
    patterns: ["the change card and the client's history show the reason given for the refusal"],
    run: async (ctx) => {
      await card(ctx)
        .locator('.card-section')
        .filter({ hasText: 'Refused. Reason:' })
        .getByText(ctx.reason)
        .waitFor();
      await card(ctx)
        .getByRole('region', { name: 'History', exact: true })
        .getByText(ctx.reason)
        .waitFor();
    },
  },
  {
    patterns: [
      'the progress steps show the request, the Supervising Principal approval, the Tax Operations approval and the address taking effect in that order',
    ],
    run: async (ctx) => {
      const labels = await card(ctx)
        .getByRole('list', { name: 'Progress', exact: true })
        .locator('.step-label')
        .allTextContents();
      ctx.assert(labels.length === 4, 'expected 4 steps, got ' + labels.length);
      const re = [/request/i, /principal/i, /tax operations/i, /effect/i];
      re.forEach((r, i) => ctx.assert(r.test(labels[i]), `step ${i + 1} is "${labels[i]}"`));
    },
  },
  {
    patterns: ['the change shows as waiting for Tax Operations'],
    run: async (ctx) => {
      const steps = card(ctx).getByRole('list', { name: 'Progress', exact: true });
      await steps
        .locator('li[aria-current="step"]')
        .filter({ hasText: /Tax Operations/ })
        .waitFor();
    },
  },
  {
    patterns: ['the progress steps show no approval steps'],
    run: async (ctx) => {
      const labels = await card(ctx)
        .getByRole('list', { name: 'Progress', exact: true })
        .locator('.step-label')
        .allTextContents();
      ctx.assert(
        !labels.some((l) => /approval/i.test(l)),
        'approval step shown: ' + labels.join(', '),
      );
    },
  },
  {
    patterns: ['the new change is accepted and the address-change form is available'],
    run: async (ctx) => {
      ctx.assert(ctx.changeId !== ctx.oldChangeId, 'no new change');
      await card(ctx).waitFor();
      await form(ctx).getByRole('button', { name: 'Submit address change', exact: true }).waitFor();
    },
  },
  {
    patterns: [
      'the form is replaced by a note that another change can be requested only after approval',
    ],
    run: async (ctx) => {
      const f = form(ctx);
      await f
        .locator('.locked')
        .filter({ hasText: /only after approval/ })
        .waitFor();
      ctx.assert(
        (await f.getByRole('button', { name: 'Submit address change', exact: true }).count()) === 0,
        'form still shown',
      );
    },
  },
  {
    patterns: ['the form shows the reason Tax Operations gave for the refusal'],
    run: async (ctx) => {
      await form(ctx).getByText(ctx.reason).waitFor();
    },
  },
  {
    patterns: [
      'the form hint says the move needs both Supervising Principal and Tax Operations approval',
    ],
    run: async (ctx) => {
      const hint = form(ctx).locator('.route-hint');
      await hint
        .filter({ hasText: /Supervising Principal/ })
        .filter({ hasText: /Tax Operations/ })
        .waitFor();
    },
  },
  {
    patterns: [
      'the picker offers Tax Operations alongside Advisor, Supervising Principal and Operations',
    ],
    run: async (ctx) => {
      const opts = (await ctx.picker.locator('option').allTextContents()).map((s) => s.trim());
      for (const o of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations']) {
        ctx.assert(opts.includes(o), `picker lacks ${o}: ${opts.join(', ')}`);
      }
    },
  },
  {
    patterns: ["the top bar shows Tax Operations' own fixed demo user"],
    run: async (ctx) => {
      await ctx.page
        .locator('.topbar .user-chip')
        .getByText('Taylor Brooks', { exact: true })
        .waitFor();
    },
  },
  {
    patterns: [
      'the client row shows an open change and the client remains when the waiting-only filter is selected',
    ],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: 'Jordan Lee' });
      ctx.assert(!/None open/.test(await row.innerText()), 'row shows no open change');
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
      await ctx.page.getByRole('row').filter({ hasText: 'Jordan Lee' }).waitFor();
    },
  },
  {
    patterns: [
      'the client row shows no open change and the client does not remain when the waiting-only filter is selected',
    ],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: 'Jordan Lee' });
      await row.getByText('None open').waitFor();
      await ctx.page.getByRole('button', { name: /^To approve/ }).click();
      await ctx.page.getByText('Nothing to approve').waitFor();
      ctx.assert(
        (await ctx.page.getByRole('row').filter({ hasText: 'Jordan Lee' }).count()) === 0,
        'client still listed',
      );
    },
  },
  {
    patterns: ['the client shows the waiting marker in the search palette'],
    run: async (ctx) => {
      await ctx.page.getByRole('button', { name: /^Search/ }).click();
      const opt = ctx.page.getByRole('option').filter({ hasText: 'Jordan Lee' });
      await opt.waitFor();
      await opt.locator('i.dot').waitFor({ state: 'attached' });
    },
  },
  {
    patterns: ['the client shows no waiting marker in the search palette'],
    run: async (ctx) => {
      await ctx.page.getByRole('button', { name: /^Search/ }).click();
      const opt = ctx.page.getByRole('option').filter({ hasText: 'Jordan Lee' });
      await opt.waitFor();
      ctx.assert((await opt.locator('i.dot').count()) === 0, 'waiting marker shown');
    },
  },
  {
    patterns: ['the waiting note says the approval count is waiting for the user'],
    run: async (ctx) => {
      const stat = ctx.page.locator('.stat').filter({ hasText: 'Address changes to approve' });
      await stat
        .locator('.stat-note')
        .filter({ hasText: /waiting for you/i })
        .waitFor();
    },
  },
  {
    patterns: ['the waiting note names the Supervising Principal as the approver for that stage'],
    run: async (ctx) => {
      const stat = ctx.page.locator('.stat').filter({ hasText: 'Address changes to approve' });
      await stat
        .locator('.stat-note')
        .filter({ hasText: /Supervising Principal/ })
        .waitFor();
    },
  },
];
