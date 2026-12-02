# Rules for AI assistants in this repo

This repo is a learning simulation of the software development lifecycle. AI (Claude) writes the code; a human product owner reviews, approves, merges and releases.

## Always
- Work from an approved GitHub issue. Follow its acceptance criteria and "AI instructions" section.
- Make the smallest change that meets the acceptance criteria.
- Work on a branch named `feature/<issue-number>-<short-name>`, `hotfix/<issue-number>-<short-name>` or `chore/<short-name>`. Never commit directly to `main`.
- Add or update a unit test in `test/` for any change to calculations in `src/metrics.js`, and show that it fails without the fix.
- Run `npm test` before opening a pull request.
- Fill in the pull request template, including a plain-English walkthrough of every file changed and the "AI involvement" section.
- Explain changes so a non-technical reader can follow them.

## Never
- Merge pull requests, publish releases or change repository settings. Those are the human's decisions.
- Add real company, customer or personal data. All data is fictitious.
- Add secrets, API keys or passwords.
- Add new libraries or a build step without an approved issue.

## Code style
- Plain HTML, CSS and JavaScript; d3 v7 from cdnjs is the only library.
- Keep calculations in `src/metrics.js` (no browser code there) and page drawing in `src/app.js`.
- Colors come from CSS variables in `src/styles.css`.
