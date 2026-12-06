# Roles and Permissions in code, who-has-what in the database, no review step

Access is central role-based: a Permission is one action with a reach (all records, own records, linked Companies, or one program), and a Role bundles Permissions. The list of Permissions and each Role's contents live in code. Which Roles and direct Permissions each person holds, and which Companies each Company Rep is linked to, live in the database and are managed by the Admin. We chose this because there are four stable Roles and about 15 accounts: one-off exceptions (a Company Rep who also writes Articles) are covered by giving that person a Role or a single Permission at runtime, so a screen for editing what a Role means would add risk and gain nothing. A new kind of action needs code to enforce it anyway.

Nothing goes through review. Authors are hand-picked and trusted, so their Articles go live when they publish or save, and Company Reps' Jobs go live immediately. The safeguards are instead: Authors can't write the official Article Types (such as News), Editors can unpublish anything and the owner can't republish it, and an audit trail records who published, unpublished, deleted or changed access.

## Considered Options

- **Database-driven RBAC** (Role contents editable at runtime): rejected, because the flexibility isn't needed and one wrong click could hand every Company Rep all Submissions.
- **Full ABAC policy matrix**: we keep only its reach rules. Four Roles don't need the rest of the machinery.
- **Review before publishing for Authors**: rejected, because Authors are few and trusted, and review would slow them down for no real benefit.

## Consequences

- Every Permission is checked on the server, against current data, on every action. Roles are never cached in login tokens, so a removal takes effect on the person's next action.
- The content store must support checks that depend on the record itself. Below Enterprise pricing, that means Payload or our own database (see #4, #7).
- If review is ever needed, it is a new state on Articles, not a change to this model.

> Since #5 (content model), the Role first called Partner is named **Company Rep**. Partner now means a kind of Company.
