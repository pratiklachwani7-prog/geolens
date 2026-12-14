# V1 GitHub authorization diagnosis

Observed 2026-12-15. Credential values, tokens, device codes and local credential-store contents are intentionally absent from this evidence.

- Starting branch `main`, HEAD `ba41c5c`, three commits preserved, no remotes, clean working tree before verification-generated evidence.
- `gh auth status`: active `github.com` keyring account `pratiklachwani7-prog`, HTTPS Git, exit 0. Credential line was filtered before output. No GH_TOKEN/GITHUB_TOKEN/GH_HOST environment override was present.
- `gh api user`: HTTP 200, login `pratiklachwani7-prog`, public ID 259825041. No OAuth-scope header returned; no scope inference claimed from absence.
- Intended `pratiklachwani7-prog/GeoLens`: GraphQL could not resolve it before creation. This observation alone cannot distinguish absent from inaccessible private content; failed creation must not be called success or overwritten.
- Authorized `gh repo create GeoLens --private ... --source . --remote origin`: GraphQL denied `createRepository`, "Resource not accessible by personal access token". No origin created.
- Authorized REST `POST /user/repos`, name GeoLens, private true, auto_init false: HTTP 403, same error. Accepted-permissions header: `administration=write; repository_creation=write`. This establishes that the current credential is not authorized for creation; identity success is insufficient.
- Connected GitHub plugin discovery: enabled/installed, Primary connection; no granted scopes recorded. No repository-write connector tool is exposed in this session. Do not equate ChatGPT connection with local CLI authorization or treat empty scope metadata as a definitive permission denial.
- Started normal `gh auth login --hostname github.com --git-protocol https --web --scopes workflow`, which requests owner browser/device confirmation. The credential is not changed successfully until that flow actually completes. Do not automate permission grants or ask the owner to share a token.

Current result and whether the flow later completed are maintained in PROJECT_STATUS and HANDOVER. This file records the observed failure path, not a claim that authentication remains blocked forever. No unrelated repository, visibility, release, package or deployment was changed. Authentication may require an owner-controlled step; routine technical approval is already given.
