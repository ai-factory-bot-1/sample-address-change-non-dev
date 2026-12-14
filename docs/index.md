# Docs index: ai-factory-bot-1/sample-app-address-change

Start here. One line per page; open the pages you need.

| Page | ID | Summary |
| --- | --- | --- |
| [Technical context](ai/context.md) | context | Stack, architecture, modules, conventions, data model |
| [Account opening](product/capabilities/CAP-ACCOUNT.md) | CAP-ACCOUNT | An advisor submits a new-account application for an applicant aged 18 or older. Operations reviews and approves it. Approval opens the account and adds the applicant as a client. |
| [Client address changes](product/capabilities/CAP-ADDRESS.md) | CAP-ADDRESS | An advisor changes a client's mailing address. A same-state change is effective at once. A move to another state flags two tax documents and waits for Supervising Principal approval. Each change keeps an append-only history. |
| [Client list](product/capabilities/CAP-CLIENTS.md) | CAP-CLIENTS | A page at /clients that lists every client with their mailing address and any address change waiting for approval. Users can search it, filter it to the clients to approve, and open a client. |
| [Acting as a role](product/capabilities/CAP-ROLES.md) | CAP-ROLES | There is no login. Users pick Advisor, Supervising Principal or Operations in the top bar. The app remembers the choice in the browser. The chosen role decides which actions the user can take. |
| [Global search](product/capabilities/CAP-SEARCH.md) | CAP-SEARCH | A search box that opens from the top bar or with Cmd/Ctrl+K. It jumps to a page, a client or an account application. It matches on name, ID, email, account number, account type or address. |
