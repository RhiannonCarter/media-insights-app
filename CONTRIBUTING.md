# How we work

This is the team handbook for **media-insights-app**. It's written for someone who has never used GitHub before.

**Who does what**
- **Claude (AI engineer):** writes the code, tests and documents, opens pull requests, and explains every change in plain English.
- **You (product owner / tech lead):** approve what gets built, review pull requests, merge them into `main`, and publish releases.

---

## The loop every change goes through

| # | Step | Who | In plain terms |
|---|---|---|---|
| 1 | **Issue** written and approved | Claude writes, you approve | A to-do card describing what's needed and how we'll know it's done. |
| 2 | **Branch** created | Claude | A private copy of the product to work in, so the official version isn't touched. |
| 3 | **Commits** made | Claude | Saved checkpoints, each with a note saying what changed. |
| 4 | **Pull request (PR)** opened | Claude | A formal request: "please add these changes to the official version." GitLab calls it a merge request (MR). |
| 5 | **CI** runs | GitHub robot | Automatic checks run. A green tick means they passed; a red cross means something broke. |
| 6 | **Review** | You | You read the plain-English walkthrough, ask questions, and request changes or approve. |
| 7 | **Merge to main** | You | Click "Squash and merge". The change officially becomes part of the product. |
| 8 | **Release** | You | Publish a named version (e.g. v0.2.0). The live website updates automatically. |

---

## How to review a pull request (in the browser)
1. Open the repo and click the **Pull requests** tab, then the PR's title.
2. **Conversation** tab: read the description and the plain-English walkthrough. Check the bottom of the page for the green tick (CI passed).
3. **Files changed** tab: the exact changes. Green lines were added, red lines removed. You don't need to understand the code; compare it with the walkthrough.
4. To ask a question about a line, hover over it and click the blue **+**, write your comment, then click **Start a review**.
5. Click **Review changes** (top right), then choose:
   - **Comment:** a question or remark, without a decision yet.
   - **Request changes:** something must be fixed before merging.
   - **Approve:** it's ready. (GitHub doesn't let you approve a PR opened from your own account. In that case leave a **Comment** saying "Approved", and merge.)
6. Click **Submit review**.

## How to merge a pull request
1. On the **Conversation** tab, scroll to the bottom.
2. Check that CI is green and the review is done.
3. Click the arrow next to the merge button and pick **Squash and merge**, then **Confirm**.
4. Click **Delete branch** to tidy up. The linked issue closes automatically.

## How to publish a release
1. On the repo's main page, click **Releases** (right side), then **Draft a new release**.
2. **Choose a tag:** type the version (e.g. `v0.2.0`) and click **Create new tag**.
3. **Title:** the same version. **Description:** paste that version's section from `CHANGELOG.md`.
4. Click **Publish release**. The website robot runs; watch it under the **Actions** tab.

---

## Glossary
| Term | Meaning |
|---|---|
| **Repository (repo)** | The shared project folder. It remembers every change, who made it and why. |
| **main** | The official, approved version of the product. |
| **Branch** | A separate copy for working on a change without affecting `main`. |
| **Commit** | A saved checkpoint with a message describing the change. |
| **Pull request (PR) / Merge request (MR)** | A request to add a branch's changes to `main`, where they get reviewed. |
| **Review** | A second person checking a change before it's accepted. |
| **CI (continuous integration)** | Robots that automatically test every change. |
| **Merge** | Combining a branch's changes into `main`. |
| **Squash and merge** | Merge that turns a branch's many commits into one tidy commit. |
| **Branch protection** | A rule that stops anyone changing `main` without a reviewed PR and passing tests. |
| **Issue** | A to-do card: a feature request, bug report or task. |
| **User story** | "As a [user], I want [thing] so that [benefit]." |
| **Acceptance criteria** | The checklist that proves a story is done. |
| **Milestone / Sprint** | A short period with a fixed set of work. |
| **Unit test** | A small automatic check that one piece of logic gives the right answer. |
| **Release / Tag** | A named version of the product, like v0.2.0. |
| **Deploy** | Putting a version on the live website. |
| **Semantic versioning** | MAJOR.MINOR.PATCH: patch = small fix, minor = new feature, major = big or breaking change. |
| **Hotfix** | A quick, focused fix for a problem on the live site. |
| **Postmortem** | A blameless write-up of what went wrong and how to prevent it. |
| **ADR (architecture decision record)** | A short memo explaining an important technical choice. |
| **AI SDLC** | The development lifecycle when AI does much of the work, with humans directing, checking and approving. |
