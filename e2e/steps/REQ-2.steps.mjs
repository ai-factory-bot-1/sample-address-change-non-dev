/* eslint-disable -- generated code */
const CLIENT = 'C-1001';
const ACTORS = {
  Advisor: { name: 'Alex Morgan', role: 'ADVISOR' },
  'Supervising Principal': { name: 'Priya Shah', role: 'SUPERVISING_PRINCIPAL' },
  'Tax Operations': { name: 'Taylor Brooks', role: 'TAX_OPERATIONS' },
};
const OTHER_STATE = { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' };
const SAME_STATE = {
  line1: '99 Witherspoon Street',
  city: 'Princeton',
  state: 'NJ',
  postalCode: '08542',
};

async function post(ctx, path, body) {
  const res = await ctx.page.request.post(ctx.baseUrl + path, { data: body });
  let json = null;
  try {
    json = await res.json();
  } catch {}
  return { status: res.status(), json };
}
async function propose(ctx, address) {
  const cur = await ctx.page.request.get(ctx.baseUrl + `/api/clients/${CLIENT}`);
  const curState = (await cur.json()).client?.effectiveAddress?.state;
  if (address === OTHER_STATE && curState === address.state) {
    address =
      curState === 'CA'
        ? { line1: '10 Broadway', city: 'New York', state: 'NY', postalCode: '10004' }
        : { line1: '1 Market Street', city: 'San Francisco', state: 'CA', postalCode: '94105' };
  }
  const r = await post(ctx, `/api/clients/${CLIENT}/address-changes`, {
    actor: ACTORS.Advisor,
    proposedAddress: address,
  });
  ctx.assert(r.status < 300, 'could not create the address change');
  ctx.changeId = r.json.addressChanges[0].id;
}
async function approveApi(ctx, who) {
  const r = await post(ctx, `/api/address-changes/${ctx.changeId}/approve`, { actor: ACTORS[who] });
  return r;
}
async function openClient(ctx, roleLabel) {
  await ctx.page.goto(ctx.baseUrl + '/clients/' + CLIENT);
  await actAs(ctx, roleLabel);
  await ctx.page.getByRole('heading', { name: 'Address changes', exact: true }).waitFor();
}
async function actAs(ctx, roleLabel) {
  await ctx.page.getByLabel('Acting as', { exact: true }).selectOption({ label: roleLabel });
}
function card(ctx) {
  return ctx.page.getByRole('article', { name: `Address change ${ctx.changeId}`, exact: true });
}
async function fillForm(ctx, a) {
  const p = ctx.page;
  await p.getByLabel('Street address', { exact: true }).fill(a.line1);
  await p.getByLabel('City', { exact: true }).fill(a.city);
  await p.getByLabel('State', { exact: true }).selectOption(a.state);
  await p.getByLabel('ZIP code', { exact: true }).fill(a.postalCode);
}
async function stepLabels(ctx) {
  const list = card(ctx).getByRole('list', { name: 'Progress', exact: true });
  return list.locator('.step-label').allInnerTexts();
}
function stepItem(ctx, label) {
  return card(ctx)
    .getByRole('list', { name: 'Progress', exact: true })
    .getByRole('listitem')
    .filter({
      has: ctx.page.locator('.step-label', { hasText: new RegExp('^' + label + '$') }),
    });
}
const ORDER = [
  'Requested',
  'Supervising Principal approval',
  'Tax Operations approval',
  'In effect',
];
async function checkOrder(ctx) {
  const labels = (await stepLabels(ctx)).map((s) => s.trim());
  ctx.assert(JSON.stringify(labels) === JSON.stringify(ORDER), 'steps were: ' + labels.join(', '));
}
async function openList(ctx, roleLabel) {
  await ctx.page.goto(ctx.baseUrl + '/clients');
  await actAs(ctx, roleLabel);
  await ctx.page.getByRole('heading', { name: 'Clients', exact: true }).waitFor();
}

export default [
  {
    patterns: ['a page is open'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['an Advisor user looks at the Acting as picker in the top bar'],
    run: async (ctx) => {
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['Tax Operations is offered alongside Advisor, Supervising Principal and Operations'],
    run: async (ctx) => {
      const opts = (
        await ctx.page.getByLabel('Acting as', { exact: true }).locator('option').allInnerTexts()
      ).map((s) => s.trim());
      for (const o of ['Advisor', 'Supervising Principal', 'Operations', 'Tax Operations']) {
        ctx.assert(opts.includes(o), `missing option ${o}`);
      }
    },
  },
  {
    patterns: ['a user picks Tax Operations in the Acting as picker'],
    run: async (ctx) => {
      await actAs(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['a named Tax Operations user with initials is shown in the top bar'],
    run: async (ctx) => {
      const chip = ctx.page.locator('.topbar .user-chip');
      const text = (await chip.innerText()).replace(/\s+/g, ' ').trim();
      ctx.assert(
        /[A-Za-z]+ [A-Za-z]+/.test(text) && /\b[A-Z]{2}\b/.test(text),
        'user chip: ' + text,
      );
    },
  },
  {
    patterns: ['a user is acting as Tax Operations'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await actAs(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['the app is opened again'],
    run: async (ctx) => {
      await ctx.page.goto(ctx.baseUrl + '/clients');
      await ctx.page.getByLabel('Acting as', { exact: true }).waitFor();
    },
  },
  {
    patterns: ['Tax Operations is selected in the Acting as picker'],
    run: async (ctx) => {
      const sel = ctx.page.getByLabel('Acting as', { exact: true });
      const text = await sel.locator('option:checked').innerText();
      ctx.assert(text.trim() === 'Tax Operations', 'selected: ' + text);
    },
  },
  {
    patterns: ['a write request is sent with a Tax Operations actor'],
    run: async (ctx) => {
      ctx.resp = await post(ctx, `/api/clients/${CLIENT}/address-changes`, {
        actor: ACTORS['Tax Operations'],
        proposedAddress: OTHER_STATE,
      });
    },
  },
  { patterns: ['the request is checked'], run: async () => {} },
  {
    patterns: ['Tax Operations is accepted as a valid actor role'],
    run: async (ctx) => {
      const msg = JSON.stringify(ctx.resp.json);
      ctx.assert(
        ctx.resp.status !== 400 &&
          !/actor/i.test(
            ctx.resp.json?.error?.fields ? Object.keys(ctx.resp.json.error.fields).join() : '',
          ),
        'rejected as invalid: ' + msg,
      );
    },
  },
  {
    patterns: ['a write request is sent with an actor role that is not one of the four roles'],
    run: async (ctx) => {
      ctx.resp = await post(ctx, `/api/clients/${CLIENT}/address-changes`, {
        actor: { name: 'Eve Auditor', role: 'AUDITOR' },
        proposedAddress: OTHER_STATE,
      });
    },
  },
  {
    patterns: ['the write request is rejected'],
    run: async (ctx) => {
      ctx.assert(ctx.resp.status >= 400 && ctx.resp.status < 500, 'status was ' + ctx.resp.status);
    },
  },
  {
    patterns: ['an Advisor user is completing a move to another state on a client page'],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
      await fillForm(ctx, OTHER_STATE);
    },
  },
  {
    patterns: ['an Advisor user is completing a same-state address change on a client page'],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
      await fillForm(ctx, SAME_STATE);
    },
  },
  {
    patterns: ['the Advisor user looks at the address change form before submitting'],
    run: async (ctx) => {
      ctx.hint = ctx.page
        .getByRole('region', { name: 'Change mailing address', exact: true })
        .locator('.route-hint');
      await ctx.hint.waitFor();
    },
  },
  {
    patterns: [
      'the form says the change needs two approvals, from the Supervising Principal and then Tax Operations, and that the current address stays in effect until both have approved',
    ],
    run: async (ctx) => {
      const t = await ctx.hint.innerText();
      ctx.assert(
        /two approvals/i.test(t) &&
          /Supervising Principal/.test(t) &&
          /Tax Operations/.test(t) &&
          /current address stays in effect until both have approved/i.test(t),
        'hint: ' + t,
      );
    },
  },
  {
    patterns: ['the hint still says the change takes effect as soon as it is submitted'],
    run: async (ctx) => {
      const t = await ctx.hint.innerText();
      ctx.assert(/takes effect as soon as you submit/i.test(t), 'hint: ' + t);
    },
  },
  {
    patterns: [
      'an Advisor user has submitted a move to another state for a client',
      'an Advisor user has submitted a move to another state',
    ],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
      await fillForm(ctx, OTHER_STATE);
      await ctx.page.getByRole('button', { name: 'Submit address change', exact: true }).click();
      await ctx.page.getByRole('article').first().waitFor();
      const label = await ctx.page.getByRole('article').first().getAttribute('aria-label');
      ctx.changeId = label.replace('Address change ', '');
    },
  },
  {
    patterns: ['the client page updates'],
    run: async (ctx) => {
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      'the page tells the Advisor user the change must be approved by a Supervising Principal and then by Tax Operations, and that the current address stays in effect until both have approved',
    ],
    run: async (ctx) => {
      const t = await ctx.page.locator('.notice').first().innerText();
      ctx.assert(
        /Supervising Principal/.test(t) &&
          /Tax Operations/.test(t) &&
          /current address stays in effect until both have approved/i.test(t),
        'notice: ' + t,
      );
    },
  },
  {
    patterns: ['the tax documents that may be affected are still flagged for review'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.docs').innerText();
      ctx.assert(
        /Tax documents that may be affected/i.test(t) && card(ctx).locator('.doc-list li'),
        'docs: ' + t,
      );
      ctx.assert((await card(ctx).locator('.doc-list li').count()) > 0, 'no flagged documents');
    },
  },
  {
    patterns: ['a move to another state is waiting for Supervising Principal approval'],
    run: async (ctx) => {
      await propose(ctx, OTHER_STATE);
    },
  },
  {
    patterns: [
      'a move to another state has been approved by a Supervising Principal and is waiting for Tax Operations',
      'a Supervising Principal user has approved a move to another state that is now waiting for Tax Operations',
      'a move to another state has been approved by a Supervising Principal',
    ],
    run: async (ctx) => {
      await propose(ctx, OTHER_STATE);
      const r = await approveApi(ctx, 'Supervising Principal');
      ctx.assert(r.status < 300, 'approval failed');
    },
  },
  {
    patterns: ['a Supervising Principal user approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'Supervising Principal');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page.locator('.notice').first().waitFor();
    },
  },
  {
    patterns: ['the new address is not made effective and the change now waits for Tax Operations'],
    run: async (ctx) => {
      const addr = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(!addr.includes(OTHER_STATE.line1), 'address became effective: ' + addr);
      const t = await card(ctx).innerText();
      ctx.assert(/Tax Operations/.test(t), 'card does not mention Tax Operations');
      ctx.assert(
        /Awaiting Tax Operations/i.test(
          await card(ctx)
            .locator('.badge, [class*=badge]')
            .first()
            .innerText()
            .catch(() => t),
        ),
        'status not awaiting Tax Operations',
      );
    },
  },
  {
    patterns: ['the page says the current address stays in effect until Tax Operations approves'],
    run: async (ctx) => {
      const t = await ctx.page.locator('.notice').first().innerText();
      ctx.assert(
        /current address stays in effect until Tax Operations approves/i.test(t),
        'notice: ' + t,
      );
    },
  },
  {
    patterns: ['a confirmation toast and a page notice for this step are shown'],
    run: async (ctx) => {
      await ctx.page.locator('.toast').first().waitFor({ timeout: 3000 });
      const toast = await ctx.page.locator('.toast').first().innerText();
      ctx.assert(/approved/i.test(toast), 'toast: ' + toast);
      const n = await ctx.page.locator('.notice').first().innerText();
      ctx.assert(/approved/i.test(n), 'notice: ' + n);
    },
  },
  {
    patterns: ['a Tax Operations user approves the change'],
    run: async (ctx) => {
      await openClient(ctx, 'Tax Operations');
      await card(ctx).getByRole('button', { name: 'Approve address change', exact: true }).click();
      await ctx.page.locator('.notice').first().waitFor();
    },
  },
  {
    patterns: [
      'the proposed address becomes effective and the client mailing address shows the new address',
    ],
    run: async (ctx) => {
      const addr = await ctx.page.getByTestId('effective-address').innerText();
      ctx.assert(
        addr.includes(OTHER_STATE.line1) && addr.includes(OTHER_STATE.city),
        'address: ' + addr,
      );
    },
  },
  {
    patterns: [
      "the history adds an entry for the Tax Operations approval with that person's name, role and time, followed by an entry saying the address is effective",
    ],
    run: async (ctx) => {
      const items = await card(ctx).locator('.history li').all();
      const texts = [];
      for (const li of items) texts.push((await li.innerText()).replace(/\s+/g, ' '));
      const n = texts.length;
      ctx.assert(n >= 2, 'history too short');
      const approval = texts[n - 2];
      ctx.assert(
        /Approved/.test(approval) &&
          /Taylor Brooks/.test(approval) &&
          /Tax Operations/.test(approval),
        'approval entry: ' + approval,
      );
      ctx.assert((await items[n - 2].locator('time').count()) > 0, 'no time on approval entry');
      ctx.assert(/effective/i.test(texts[n - 1]), 'last entry: ' + texts[n - 1]);
    },
  },
  {
    patterns: ['every earlier history entry is kept'],
    run: async (ctx) => {
      const t = await card(ctx).locator('.history').innerText();
      ctx.assert(
        /Address change requested/.test(t) && /Sent for approval/.test(t),
        'earlier entries missing',
      );
      ctx.assert(/Priya Shah/.test(t), 'Supervising Principal approval entry missing');
    },
  },
  {
    patterns: ['a Supervising Principal user tries to approve the change again through the API'],
    run: async (ctx) => {
      ctx.resp = await approveApi(ctx, 'Supervising Principal');
    },
  },
  {
    patterns: [
      'the approval is refused with an error naming the Tax Operations role that is needed and the change stays waiting for Tax Operations',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.resp.status >= 400, 'status ' + ctx.resp.status);
      ctx.assert(
        /Tax Operations/.test(ctx.resp.json?.error?.message ?? ''),
        'message: ' + JSON.stringify(ctx.resp.json),
      );
      const r = await ctx.page.request.get(ctx.baseUrl + `/api/clients/${CLIENT}`);
      const j = await r.json();
      const c = j.addressChanges.find((x) => x.id === ctx.changeId);
      ctx.assert(c.status === 'PENDING_TAX_OPERATIONS_APPROVAL', 'status: ' + c.status);
    },
  },
  {
    patterns: ['an Advisor user looks at the change card'],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      'the card shows a locked note that the change now waits for Tax Operations and shows no approve button',
    ],
    run: async (ctx) => {
      const locked = await card(ctx).locator('.approval').innerText();
      ctx.assert(/Tax Operations/.test(locked), 'note: ' + locked);
      ctx.assert(
        (await card(ctx)
          .getByRole('button', { name: /approve/i })
          .count()) === 0,
        'approve button shown',
      );
    },
  },
  {
    patterns: ['that same person or role tries to approve the change again'],
    run: async (ctx) => {
      ctx.resp = await approveApi(ctx, 'Supervising Principal');
    },
  },
  {
    patterns: [
      'the approval is refused and states that the two approvals must come from different people',
    ],
    run: async (ctx) => {
      ctx.assert(ctx.resp.status >= 400, 'status ' + ctx.resp.status);
      ctx.assert(
        /different people/i.test(ctx.resp.json?.error?.message ?? ''),
        'message: ' + JSON.stringify(ctx.resp.json),
      );
    },
  },
  {
    patterns: ['the change card is shown to a Supervising Principal user'],
    run: async (ctx) => {
      await actAs(ctx, 'Supervising Principal');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the change card is shown to the Advisor user'],
    run: async (ctx) => {
      await actAs(ctx, 'Advisor');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the change card is shown to a Tax Operations user'],
    run: async (ctx) => {
      await openClient(ctx, 'Tax Operations');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: [
      'the steps are Requested, Supervising Principal approval, Tax Operations approval and In effect, in that order',
    ],
    run: async (ctx) => {
      await checkOrder(ctx);
    },
  },
  {
    patterns: ['the Supervising Principal approval step is current and captioned Needs you'],
    run: async (ctx) => {
      const li = stepItem(ctx, 'Supervising Principal approval');
      ctx.assert((await li.getAttribute('aria-current')) === 'step', 'step not current');
      ctx.assert(/Needs you/.test(await li.innerText()), 'caption: ' + (await li.innerText()));
    },
  },
  {
    patterns: [
      'the Supervising Principal approval step is current and captioned Waiting for approval',
    ],
    run: async (ctx) => {
      const li = stepItem(ctx, 'Supervising Principal approval');
      ctx.assert((await li.getAttribute('aria-current')) === 'step', 'step not current');
      ctx.assert(
        /Waiting for approval/.test(await li.innerText()),
        'caption: ' + (await li.innerText()),
      );
    },
  },
  {
    patterns: ['the Tax Operations approval step is current and captioned Needs you'],
    run: async (ctx) => {
      const li = stepItem(ctx, 'Tax Operations approval');
      ctx.assert((await li.getAttribute('aria-current')) === 'step', 'step not current');
      ctx.assert(/Needs you/.test(await li.innerText()), 'caption: ' + (await li.innerText()));
    },
  },
  {
    patterns: ['a client has a same-state address change'],
    run: async (ctx) => {
      await propose(ctx, SAME_STATE);
    },
  },
  {
    patterns: ['its change card is shown'],
    run: async (ctx) => {
      await openClient(ctx, 'Advisor');
      await card(ctx).waitFor();
    },
  },
  {
    patterns: ['the steps have no approval step'],
    run: async (ctx) => {
      const labels = await stepLabels(ctx);
      ctx.assert(labels.length > 0, 'no steps shown');
      ctx.assert(!labels.some((l) => /approval/i.test(l)), 'steps: ' + labels.join(', '));
    },
  },
  {
    patterns: ['the client list is shown'],
    run: async (ctx) => {
      await openList(ctx, 'Advisor');
    },
  },
  {
    patterns: ['the client is shown as waiting for Tax Operations'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: 'Jordan Lee' });
      const t = await row.innerText();
      ctx.assert(/Tax Operations/.test(t), 'row: ' + t);
    },
  },
  {
    patterns: ['the client is shown as waiting for approval'],
    run: async (ctx) => {
      const row = ctx.page.getByRole('row').filter({ hasText: 'Jordan Lee' });
      const t = await row.innerText();
      ctx.assert(/approval/i.test(t) && !/Tax Operations/.test(t), 'row: ' + t);
    },
  },
  {
    patterns: ['a Tax Operations user looks at the client list summary'],
    run: async (ctx) => {
      await openList(ctx, 'Tax Operations');
    },
  },
  {
    patterns: ['an Advisor user looks at the client list summary'],
    run: async (ctx) => {
      await openList(ctx, 'Advisor');
    },
  },
  {
    patterns: ['the summary note for address changes to approve says Waiting for you'],
    run: async (ctx) => {
      const stat = ctx.page
        .locator('.summary .stat')
        .filter({ has: ctx.page.getByText('Address changes to approve', { exact: true }) });
      const t = await stat.innerText();
      ctx.assert(/Waiting for you/.test(t), 'stat: ' + t);
    },
  },
  {
    patterns: ['the summary note says the change is waiting for Tax Operations'],
    run: async (ctx) => {
      const stat = ctx.page
        .locator('.summary .stat')
        .filter({ has: ctx.page.getByText('Address changes to approve', { exact: true }) });
      const t = await stat.innerText();
      ctx.assert(/Tax Operations/.test(t), 'stat: ' + t);
    },
  },
];
