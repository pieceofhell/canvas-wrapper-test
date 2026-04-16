# Acceptance Test Generation Case Study

This folder applies the two-step approach from "Acceptance Test Generation with Large Language Models: An Industrial Case Study" to a real Janvas flow.

1. A user story describes the behavior of composing a new Canvas inbox message inside Janvas.
2. The story is refined into Gherkin acceptance scenarios.
3. The scenarios are translated into executable browser tests for the web app.

The paper generated Cypress tests from Gherkin plus HTML context. In Janvas, the same idea is adapted to Playwright because this monorepo did not yet have a browser test stack. To keep the generated tests stable and close to the paper's workflow, the compose-message UI now exposes `data-testid` anchors and the web app can run against a deterministic mock Canvas provider keyed by the acceptance-test API token.

For a full Portuguese walkthrough prepared for advisor review, see [README-ACCEPTANCE-TEST-GENERATION.md](C:\Users\henri\Documents\GitHub\canvas-wrapper-test\README-ACCEPTANCE-TEST-GENERATION.md).
