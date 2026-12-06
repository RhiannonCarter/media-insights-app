# Roadmap

*In plain terms:* what we plan to build, in what order, and why. The product owner sets the priorities; the order can change as we learn.

| Version | What | Why it matters | Status |
|---|---|---|---|
| **0.1.0** | Dashboard: ROAS, Spend, Impressions; brand filter; campaign and channel tables | The core view marketers asked for | ✅ Done |
| **0.2.0** | **Show the ROAS target** (3.0x) on the ROAS card, green when met and red when missed | Answers "are we on target?" at a glance | 📋 Next (this sprint) |
| **0.2.x** | Fixes found after release | Keep the live product trustworthy | As needed |

## Ideas for later (not committed)
- Target per brand instead of one shared target.
- Choose between a 4-week and an 8-week view.
- Download a table as a CSV file.
- Build the brand list from the data instead of typing it in.
- Switch the dashboard to React (front end) and Python (data processing), to match our workplace's tech stack. Needs its own design decision (ADR) first: it's a large migration with a build step and updated automation.

## How items move
**Idea → Issue (with acceptance criteria) → Approved → Built in a pull request → Reviewed → Merged → Released**
