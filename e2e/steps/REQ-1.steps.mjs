/* eslint-disable -- generated code */
const ACTORS = {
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
const CLIENT = 'C-1001';
const CLIENT_NAME = 'Jordan Lee';
const OTHER_STATE = {
  line1: '350 West 42nd Street',
  city: 'New York',
  state: 'NY',
  postalCode: '10036',
};
const SAME_STATE = {
  line1: '10 Palmer Square',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08542',
};

async function call(ctx, method, path, body) {
  const res = await ctx.page.request.fetch(ctx.baseUrl + path, {
    method,
    headers: { 'content-type': 'application/json' },
    data: body === undefined ? undefined : JSON.stringify(body),
  });
  let json = null;
  try {
    json = await res.json();
  } catch {
    /* none */
  }
  return { status: res.status(), body: json };
}
async function propose(ctx, clientId, address, role = 'ADVISOR') {
  return call(ctx, 'POST', `/api/clients/${clientId}/address-changes`, {
    actor: ACTORS[role],
    proposedAddress: address,
  });
}
async function approve(ctx, id, role) {
  return call(ctx, 'POST', `/api/address-changes/${id}/approve`, { actor: ACTORS[role] });
}
async function refuse(ctx, id, role, reason) {
  return call(ctx, 'POST', `/api/address-changes/${id}/refuse`, { actor: ACTORS[role], reason });
}
async function view(ctx) {
  return (await call(ctx, 'GET', `/api/clients/${ctx.clientId}`)).body;
}
async function pendingPrincipal(ctx) {
  ctx.clientId = CLIENT;
  const r = await propose(ctx, CLIENT, OTHER_STATE);
  ctx.changeId = r.body.addressChanges[0].id;
}
async function pendingTax(ctx) {
  await pendingPrincipal(ctx);
  await approve(ctx, ctx.changeId, 'SUPERVISING_PRINCIPAL');
}
async function asRole(ctx, role) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption({ label: LABELS[role] });
  await ctx.page.getByText(ACTORS[role].name, { exact: true }).first().waitFor();
}
async function openClient(ctx) {
  await ctx.page.goto(ctx.baseUrl + `/clients/${ctx.clientId || CLIENT}`);
  await ctx.page.getByRole('region', { name: 'Mailing address', exact: true }).waitFor();
}
// switches role in the app (keeps it in localStorage), then opens the client page
async function openClientAs(ctx, role) {
  await asRole(ctx, role);
  await openClient(ctx);
}
function card(ctx) {
  return ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
}
function clientRow(ctx) {
  return ctx.page.getByRole('row').filter({ hasText: CLIENT_NAME });
}
async function openList(ctx) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await clientRow(ctx).first().waitFor();
}
async function searchRecord(ctx) {
  await ctx.page
    .getByRole('button', { name: /Search/ })
    .first()
    .click();
  const input = ctx.page.getByRole('combobox', {
    name: 'Search clients and applications',
    exact: true,
  });
  await input.fill(CLIENT_NAME);
  const option = ctx.page.getByRole('option').filter({ hasText: CLIENT_NAME });
  await option.first().waitFor();
  return option.first();
}
async function toggleWaiting(ctx) {
  await ctx.page
    .getByRole('group', { name: 'Show', exact: true })
    .getByRole('button', { name: /^To approve/ })
    .click();
}

export default [
  // T01
  {
    patterns: ['A user is on any page'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
    },
  },
  {
    patterns: ['the user opens the acting-as picker in the top bar'],
    run: async (ctx) => {
      ctx.picker = ctx.page.getByLabel('Acting as', { exact: true });
      await ctx.picker.waitFor();
    },
  },
  {
    patterns: [
      'Tax Operations is shown as a fourth choice alongside Advisor, Supervising Principal and Operations',
    ],
    run: async (ctx) => {
      const texts = (await ctx.picker.locator('option').allTextContents()).map((t) => t.trim());
      for (const l of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations']) {
        ctx.assert(texts.includes(l), `Picker lacks ${l}: ${texts.join(', ')}`);
      }
      ctx.assert(texts.length === 4, `Expected 4 choices, got ${texts.length}`);
    },
  },
  {
    patterns: [
      'the top bar shows the fixed demo person for Tax Operations as it does for each existing role',
    ],
    run: async (ctx) => {
      const chip = ctx.page.locator('.user-chip');
      for (const role of ['ADVISOR', 'SUPERVISING_PRINCIPAL', 'OPERATIONS', 'TAX_OPERATIONS']) {
        await ctx.picker.selectOption({ label: LABELS[role] });
        const text = (await chip.innerText()).trim();
        ctx.assert(text.includes(ACTORS[role].name), `Top bar for ${LABELS[role]} shows "${text}"`);
      }
    },
  },
  // T02
  {
    patterns: ['A user is acting as Advisor'],
    run: async (ctx) => {
      await asRole(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the user chooses Tax Operations in the acting-as picker'],
    run: async (ctx) => {
      await ctx.page.evaluate(() => {
        window.__noReload = true;
      });
      await ctx.page
        .getByLabel('Acting as', { exact: true })
        .selectOption({ label: 'Tax Operations' });
    },
  },
  {
    patterns: ['the Tax Operations role is applied at once without a reload'],
    run: async (ctx) => {
      await ctx.page
        .locator('.user-chip')
        .getByText(ACTORS.TAX_OPERATIONS.name)
        .waitFor({ timeout: 2000 });
      const kept = await ctx.page.evaluate(() => window.__noReload === true);
      ctx.assert(kept, 'The page reloaded when the role was chosen');
    },
  },
  {
    patterns: ['the Tax Operations role is still selected on the next visit'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      const picker = ctx.page.getByLabel('Acting as', { exact: true });
      await picker.waitFor();
      const label = await picker.evaluate((el) => el.options[el.selectedIndex].text.trim());
      ctx.assert(label === 'Tax Operations', `Selected role is ${label}`);
      await ctx.page.locator('.user-chip').getByText(ACTORS.TAX_OPERATIONS.name).waitFor();
    },
  },
  // T03
  {
    patterns: ['A Tax Operations user opens a client page'],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      await openClientAs(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the user looks at the change mailing address area'],
    run: async (ctx) => {
      ctx.area = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await ctx.area.waitFor();
    },
  },
  {
    patterns: ['no address-change proposal form is provided to a Tax Operations user'],
    run: async (ctx) => {
      const area = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      ctx.assert(
        (await area.getByRole('button', { name: 'Submit address change', exact: true }).count()) ===
          0,
        'A submit button is offered',
      );
      ctx.assert(
        (await area.getByLabel('Street address', { exact: true }).count()) === 0,
        'Address fields are offered',
      );
    },
  },
  {
    patterns: ['proposing an address change as a Tax Operations user is refused'],
    run: async (ctx) => {
      const before = JSON.stringify(await view(ctx));
      const r = await propose(ctx, CLIENT, OTHER_STATE, 'TAX_OPERATIONS');
      ctx.assert(r.status === 403, `Expected 403, got ${r.status}`);
      ctx.assert(JSON.stringify(await view(ctx)) === before, 'Data changed');
    },
  },
  // T04
  {
    patterns: ['A move to another state is waiting for Supervising Principal approval'],
    run: async (ctx) => {
      await pendingPrincipal(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user opens the client page'],
    run: async (ctx) => {
      await openClientAs(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['no first-approval action is provided to a Tax Operations user'],
    run: async (ctx) => {
      await card(ctx).waitFor();
      const n = await card(ctx)
        .getByRole('button', { name: /approve/i })
        .count();
      ctx.assert(n === 0, 'An approve action is offered');
    },
  },
  {
    patterns: ['giving the first approval as a Tax Operations user is refused'],
    run: async (ctx) => {
      const r = await approve(ctx, ctx.changeId, 'TAX_OPERATIONS');
      ctx.assert(r.status === 403, `Expected 403, got ${r.status}`);
      const v = await view(ctx);
      ctx.assert(v.addressChanges[0].status === 'PENDING_PRINCIPAL_APPROVAL', 'Status changed');
    },
  },
  // T05
  {
    patterns: ['An Advisor is proposing a move to another state for a client'],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      await openClientAs(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the advisor looks at the form before submission'],
    run: async (ctx) => {
      await ctx.page.getByRole('region', { name: 'Change mailing address', exact: true }).waitFor();
    },
  },
  {
    patterns: [
      'the advisor is told the move waits for Supervising Principal approval and then Tax Operations approval',
    ],
    run: async (ctx) => {
      const hint = await ctx.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .locator('.route-hint')
        .innerText();
      ctx.assert(
        /Supervising Principal/.test(hint) && /Tax Operations/.test(hint),
        `Hint is "${hint}"`,
      );
    },
  },
  // T06
  {
    patterns: ['A client has a current mailing address and an Advisor is acting'],
    run: async (ctx) => {
      ctx.clientId = CLIENT;
      await openClientAs(ctx, 'ADVISOR');
    },
  },
  {
    patterns: ['the advisor proposes a different address in the same state'],
    run: async (ctx) => {
      const form = ctx.page.getByRole('region', { name: 'Change mailing address', exact: true });
      await form.getByLabel('Street address', { exact: true }).fill(SAME_STATE.line1);
      await form.getByLabel('City', { exact: true }).fill(SAME_STATE.city);
      await form.getByLabel('State', { exact: true }).selectOption(SAME_STATE.state);
      await form.getByLabel('ZIP code', { exact: true }).fill(SAME_STATE.postalCode);
      await form.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await ctx.page.getByRole('article').first().waitFor();
    },
  },
  {
    patterns: ['the new address is effective at once with no approval step'],
    run: async (ctx) => {
      const addr = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(addr.includes(SAME_STATE.line1), `Address is "${addr}"`);
      const latest = ctx.page.getByRole('article').first();
      ctx.assert(
        (await latest.getByRole('button', { name: /approve/i }).count()) === 0,
        'Approve action shown',
      );
      ctx.assert(
        (await latest.getByText('Tax Operations approval').count()) === 0,
        'Approval step shown',
      );
      ctx.assert(
        (await latest.getByText('Principal approval').count()) === 0,
        'Approval step shown',
      );
      ctx.assert(/Effective/.test(await latest.innerText()), 'Change is not effective');
    },
  },
  {
    patterns: ['a move to another state still waits for the Supervising Principal step'],
    run: async (ctx) => {
      const r = await propose(ctx, 'C-1003', {
        line1: '1 Main Street',
        city: 'Austin',
        state: 'TX',
        postalCode: '73301',
      });
      ctx.assert(
        r.body?.addressChanges?.[0]?.status === 'PENDING_PRINCIPAL_APPROVAL',
        `Status is ${r.body?.addressChanges?.[0]?.status}`,
      );
    },
  },
  // T07
  {
    patterns: ['a Supervising Principal approves the move'],
    run: async (ctx) => {
      await openClientAs(ctx, 'SUPERVISING_PRINCIPAL');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await card(ctx).getByText('Waiting for Tax Operations').first().waitFor();
    },
  },
  {
    patterns: [
      'the proposed address does not take effect',
      'the proposed address never takes effect',
    ],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(
        v.client.effectiveAddress.line1 !== OTHER_STATE.line1,
        'Proposed address is in effect',
      );
      await openClient(ctx);
      const addr = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(!addr.includes(OTHER_STATE.line1), `Address shown is "${addr}"`);
    },
  },
  {
    patterns: ['the change waits for Tax Operations'],
    run: async (ctx) => {
      const v = await view(ctx);
      ctx.assert(
        v.addressChanges[0].status === 'PENDING_TAX_OPERATIONS_APPROVAL',
        `Status is ${v.addressChanges[0].status}`,
      );
      await openClient(ctx);
      const text = await card(ctx).innerText();
      ctx.assert(/Tax Operations/.test(text), 'Card does not mention Tax Operations');
    },
  },
  {
    patterns: ['the current address stays in effect'],
    run: async (ctx) => {
      await openClient(ctx);
      const addr = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(addr.includes('41 Nassau Street'), `Address shown is "${addr}"`);
    },
  },
  {
    patterns: ['the two flagged tax documents stay flagged'],
    run: async (ctx) => {
      await openClient(ctx);
      const n = await card(ctx).locator('.doc-list li').count();
      ctx.assert(n === 2, `Flagged documents: ${n}`);
    },
  },
  // T08
  {
    patterns: ['A Supervising Principal has approved a move to another state'],
    run: async (ctx) => {
      await pendingPrincipal(ctx);
      const r = await approve(ctx, ctx.changeId, 'SUPERVISING_PRINCIPAL');
      ctx.assert(r.status === 200, `Approval failed with ${r.status}`);
    },
  },
  {
    patterns: ['the client page is shown'],
    run: async (ctx) => {
      await openClient(ctx);
    },
  },
  {
    patterns: [
      "the change history has an added entry recording the approver's name, role and time",
    ],
    run: async (ctx) => {
      const role = ctx.approver || (ctx.tax ? 'TAX_OPERATIONS' : 'SUPERVISING_PRINCIPAL');
      const history = card(ctx).getByRole('region', { name: 'History', exact: true });
      const entry = history
        .getByRole('listitem')
        .filter({ hasText: ACTORS[role].name })
        .filter({ hasText: 'Approved' });
      await entry.first().waitFor();
      const text = await entry.first().innerText();
      ctx.assert(text.includes(LABELS[role]), `Entry lacks role: ${text}`);
      ctx.assert((await entry.first().locator('time').count()) === 1, 'Entry has no time');
    },
  },
  {
    patterns: [
      'the change card shows both approval steps with the Tax Operations step as the current one',
    ],
    run: async (ctx) => {
      const steps = card(ctx).getByRole('list', { name: 'Progress', exact: true });
      await steps.getByRole('listitem').filter({ hasText: 'Principal approval' }).waitFor();
      const tax = steps.getByRole('listitem').filter({ hasText: 'Tax Operations approval' });
      await tax.waitFor();
      const cur = await tax.getAttribute('aria-current');
      ctx.assert(cur === 'step', 'Tax Operations step is not the current one');
    },
  },
  // T09 / T10
  {
    patterns: [
      'A change is waiting for Tax Operations',
      'A change is waiting for the Tax Operations step',
    ],
    run: async (ctx) => {
      await pendingTax(ctx);
    },
  },
  {
    patterns: ['the client list and the client page are shown'],
    run: async (ctx) => {
      await openList(ctx);
    },
  },
  {
    patterns: ['the client list pending status describes the change as waiting for Tax Operations'],
    run: async (ctx) => {
      await openList(ctx);
      const badge = clientRow(ctx).locator('.badge');
      await badge.waitFor();
      ctx.assert(
        /Tax Operations/.test(await badge.innerText()),
        `Pending status is "${await badge.innerText()}"`,
      );
    },
  },
  {
    patterns: ['the approval count describes the change as waiting for Tax Operations'],
    run: async (ctx) => {
      await openList(ctx);
      const stat = ctx.page.locator('.stat').filter({ hasText: 'Address changes to approve' });
      const text = await stat.innerText();
      ctx.assert(/Tax Operations/.test(text), `Approval count says "${text}"`);
    },
  },
  {
    patterns: ['the row status describes the change as waiting for Tax Operations'],
    run: async (ctx) => {
      await openList(ctx);
      const text = await clientRow(ctx).innerText();
      ctx.assert(/Tax Operations/.test(text), `Row says "${text}"`);
    },
  },
  {
    patterns: ['the approval filter includes the client as waiting for Tax Operations'],
    run: async (ctx) => {
      await openList(ctx);
      await toggleWaiting(ctx);
      const row = clientRow(ctx);
      await row.first().waitFor();
      ctx.assert(
        /Tax Operations/.test(await row.first().innerText()),
        'Filtered row does not mention Tax Operations',
      );
    },
  },
  {
    patterns: ['the mailing-address note describes the change as waiting for Tax Operations'],
    run: async (ctx) => {
      await openClient(ctx);
      const text = await ctx.page
        .getByRole('region', { name: 'Mailing address', exact: true })
        .innerText();
      ctx.assert(/Tax Operations/.test(text), `Note says "${text}"`);
    },
  },
  {
    patterns: ['the user uses search and the list waiting filter'],
    run: async (ctx) => {
      await openList(ctx);
    },
  },
  {
    patterns: ['the search waiting marking describes the record as waiting for Tax Operations'],
    run: async (ctx) => {
      const option = await searchRecord(ctx);
      ctx.assert(
        /Tax Operations/.test(await option.innerText()),
        `Search result says "${await option.innerText()}"`,
      );
    },
  },
  {
    patterns: ['the list waiting filter includes the record as waiting for Tax Operations'],
    run: async (ctx) => {
      await openList(ctx);
      await toggleWaiting(ctx);
      const row = clientRow(ctx);
      await row.first().waitFor();
      ctx.assert(
        /Tax Operations/.test(await row.first().innerText()),
        'Filtered row does not mention Tax Operations',
      );
    },
  },
  // T11
  {
    patterns: [
      'A change is waiting for the Tax Operations step and a Tax Operations user is acting',
    ],
    run: async (ctx) => {
      await pendingTax(ctx);
      await openClientAs(ctx, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the Tax Operations user approves the change'],
    run: async (ctx) => {
      ctx.addrBefore = await ctx.page.getByTestId('effective-address').innerText();
      ctx.docsBefore = await card(ctx).locator('.doc-list li').count();
      ctx.tax = true;
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await card(ctx).getByText('Effective').first().waitFor();
    },
  },
  {
    patterns: ["only then does the proposed address become the client's address"],
    run: async (ctx) => {
      ctx.assert(
        ctx.addrBefore.includes('41 Nassau Street'),
        `Before approval address was "${ctx.addrBefore}"`,
      );
      const addr = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(addr.includes(OTHER_STATE.line1), `Address now "${addr}"`);
    },
  },
  {
    patterns: ['the flagged tax documents remain flagged until that approval'],
    run: async (ctx) => {
      ctx.assert(ctx.docsBefore === 2, `Flagged documents before approval: ${ctx.docsBefore}`);
    },
  },
  // T12
  {
    patterns: ['a user in another role tries to give the Tax Operations approval'],
    run: async (ctx) => {
      ctx.before = JSON.stringify(await view(ctx));
      ctx.results = [];
      for (const role of ['ADVISOR', 'SUPERVISING_PRINCIPAL', 'OPERATIONS']) {
        ctx.results.push(await approve(ctx, ctx.changeId, role));
      }
    },
  },
  {
    patterns: ['the application refuses the approval'],
    run: async (ctx) => {
      for (const r of ctx.results) ctx.assert(r.status === 403, `Expected 403, got ${r.status}`);
    },
  },
  {
    patterns: ['nothing is changed'],
    run: async (ctx) => {
      ctx.assert(JSON.stringify(await view(ctx)) === ctx.before, 'The data changed');
    },
  },
  // T13
  {
    patterns: ['A change is not waiting for the Tax Operations step'],
    run: async (ctx) => {
      await pendingPrincipal(ctx);
    },
  },
  {
    patterns: ['a Tax Operations user tries to approve the change'],
    run: async (ctx) => {
      ctx.before = JSON.stringify(await view(ctx));
      ctx.result = await approve(ctx, ctx.changeId, 'TAX_OPERATIONS');
    },
  },
  {
    patterns: ['the application refuses the approval with a clear message'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        `Status ${ctx.result.status}`,
      );
      const m = ctx.result.body?.error?.message;
      ctx.assert(typeof m === 'string' && m.length > 0, 'No message in the refusal');
    },
  },
  // T14
  {
    patterns: ['A Tax Operations user has approved a change waiting for Tax Operations'],
    run: async (ctx) => {
      await pendingTax(ctx);
      const r = await approve(ctx, ctx.changeId, 'TAX_OPERATIONS');
      ctx.assert(r.status === 200, `Approval failed with ${r.status}`);
      ctx.tax = true;
    },
  },
  {
    patterns: ['the change shows as in effect'],
    run: async (ctx) => {
      await openClient(ctx);
      const text = await card(ctx).locator('.badge').innerText();
      ctx.assert(/Effective/i.test(text), `Status is "${text}"`);
      const steps = card(ctx).getByRole('list', { name: 'Progress', exact: true });
      ctx.assert(
        (await steps.locator('.is-done').filter({ hasText: 'In effect' }).count()) === 1,
        'In effect step is not done',
      );
    },
  },
  {
    patterns: ["the client's mailing-address card shows the new address"],
    run: async (ctx) => {
      await openClient(ctx);
      const addr = await ctx.page
        .getByRole('region', { name: 'Mailing address', exact: true })
        .getByTestId('effective-address')
        .innerText();
      ctx.assert(addr.includes(OTHER_STATE.line1), `Address is "${addr}"`);
    },
  },
  // T15 / T16 / T20 / T21
  {
    patterns: ['Tax Operations has approved the change'],
    run: async (ctx) => {
      await pendingTax(ctx);
      const r = await approve(ctx, ctx.changeId, 'TAX_OPERATIONS');
      ctx.assert(r.status === 200, `Approval failed with ${r.status}`);
    },
  },
  {
    patterns: [
      'Tax Operations has refused the change',
      'Tax Operations has refused a change for a client',
    ],
    run: async (ctx) => {
      await pendingTax(ctx);
      const r = await refuse(ctx, ctx.changeId, 'TAX_OPERATIONS', 'Address could not be verified');
      ctx.assert(r.status === 200, `Refusal failed with ${r.status}`);
    },
  },
  {
    patterns: [
      'the client is no longer shown as awaiting approval in the pending status, approval count, row status, approval filter or mailing-address note',
    ],
    run: async (ctx) => {
      await openList(ctx);
      const row = await clientRow(ctx).innerText();
      ctx.assert(!/Tax Operations|Awaiting approval|waiting/i.test(row), `Row says "${row}"`);
      ctx.assert(
        (await clientRow(ctx).locator('.badge').count()) === 0,
        'Row still shows a status badge',
      );
      const stat = await ctx.page
        .locator('.stat')
        .filter({ hasText: 'Address changes to approve' })
        .innerText();
      ctx.assert(/\b0\b/.test(stat), `Approval count says "${stat}"`);
      await toggleWaiting(ctx);
      ctx.assert((await clientRow(ctx).count()) === 0, 'Client still in the approval filter');
      await openClient(ctx);
      const note = await ctx.page
        .getByRole('region', { name: 'Mailing address', exact: true })
        .innerText();
      ctx.assert(!/waiting|approval/i.test(note), `Mailing address note says "${note}"`);
    },
  },
  {
    patterns: [
      'the client is no longer shown as awaiting approval in the search waiting markings or list waiting filter',
    ],
    run: async (ctx) => {
      await openList(ctx);
      const option = await searchRecord(ctx);
      ctx.assert(
        !/waiting|approval/i.test(await option.innerText()),
        `Search result says "${await option.innerText()}"`,
      );
      ctx.assert(
        (await option.locator('.dot').count()) === 0,
        'Search result still has the waiting marking',
      );
      await ctx.page.keyboard.press('Escape');
      await toggleWaiting(ctx);
      ctx.assert((await clientRow(ctx).count()) === 0, 'Client still in the waiting filter');
    },
  },
  // T17
  {
    patterns: ['the user tries to refuse the change with an empty reason'],
    run: async (ctx) => {
      ctx.before = JSON.stringify(await view(ctx));
      ctx.result = await refuse(ctx, ctx.changeId, 'TAX_OPERATIONS', '   ');
    },
  },
  {
    patterns: ['the user tries to refuse the change with a reason longer than 200 characters'],
    run: async (ctx) => {
      ctx.before = JSON.stringify(await view(ctx));
      ctx.result = await refuse(ctx, ctx.changeId, 'TAX_OPERATIONS', 'x'.repeat(201));
    },
  },
  {
    patterns: ['the refusal is refused with a message and nothing is decided'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        `Status ${ctx.result.status}`,
      );
      const m = ctx.result.body?.error?.message;
      ctx.assert(typeof m === 'string' && m.length > 0, 'No message in the refusal');
      ctx.assert(JSON.stringify(await view(ctx)) === ctx.before, 'The data changed');
    },
  },
  // T18
  {
    patterns: ['a Tax Operations user tries to refuse the change with a reason'],
    run: async (ctx) => {
      ctx.before = JSON.stringify(await view(ctx));
      ctx.result = await refuse(ctx, ctx.changeId, 'TAX_OPERATIONS', 'Not acceptable');
    },
  },
  {
    patterns: ['the refusal is refused and nothing is decided'],
    run: async (ctx) => {
      ctx.assert(
        ctx.result.status >= 400 && ctx.result.status < 500,
        `Status ${ctx.result.status}`,
      );
      ctx.assert(JSON.stringify(await view(ctx)) === ctx.before, 'The data changed');
    },
  },
  // T19
  {
    patterns: ['a Tax Operations user refuses the change with a reason'],
    run: async (ctx) => {
      ctx.reason = 'Address could not be verified';
      await openClientAs(ctx, 'TAX_OPERATIONS');
      await card(ctx).getByLabel('Reason for refusal', { exact: true }).fill(ctx.reason);
      await card(ctx).getByRole('button', { name: 'Refuse address change', exact: true }).click();
      await card(ctx).getByText('Refused').first().waitFor();
    },
  },
  {
    patterns: [
      "the refusal is recorded in history with the refuser's name, role and time and the reason",
    ],
    run: async (ctx) => {
      await openClient(ctx);
      const history = card(ctx).getByRole('region', { name: 'History', exact: true });
      const entry = history.getByRole('listitem').filter({ hasText: 'Refused' });
      await entry.first().waitFor();
      const text = await entry.first().innerText();
      ctx.assert(text.includes(ACTORS.TAX_OPERATIONS.name), `Entry lacks name: ${text}`);
      ctx.assert(text.includes('Tax Operations'), `Entry lacks role: ${text}`);
      ctx.assert(text.includes(ctx.reason), `Entry lacks reason: ${text}`);
      ctx.assert((await entry.first().locator('time').count()) === 1, 'Entry has no time');
    },
  },
  {
    patterns: ["the refused change stays in the client's history"],
    run: async (ctx) => {
      await openClient(ctx);
      await card(ctx).waitFor();
      ctx.assert(
        /Refused/.test(await card(ctx).locator('.badge').innerText()),
        'Change is not shown as refused',
      );
    },
  },
  {
    patterns: ['the advisor can read the reason on the change card and in the history'],
    run: async (ctx) => {
      await openClientAs(ctx, 'ADVISOR');
      const c = card(ctx);
      await c.waitFor();
      const history = await c.getByRole('region', { name: 'History', exact: true }).innerText();
      ctx.assert(history.includes(ctx.reason), 'Reason missing from history');
      // The card itself (outside the history) must show the reason too.
      const outside = await c.evaluate((el) => {
        const clone = el.cloneNode(true);
        clone.querySelectorAll('.history').forEach((n) => n.remove());
        return clone.innerText || clone.textContent;
      });
      ctx.assert(outside.includes(ctx.reason), 'Reason missing from the change card');
    },
  },
  // T22
  {
    patterns: ['an Advisor proposes a fresh address change for the same client straight away'],
    run: async (ctx) => {
      ctx.result = await propose(ctx, ctx.clientId, SAME_STATE);
    },
  },
  {
    patterns: [
      'the fresh address change is accepted because the refused change is not an open change',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.result.status === 201, `Expected 201, got ${ctx.result.status}`);
    },
  },
];
