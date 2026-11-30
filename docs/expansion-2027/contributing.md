# Contributing lessons, fixtures and research

Open an issue or pull request for review. Describe the learner need, the existing activity you checked for overlap and the expected outcome. Keep an activity ID stable once learners have saved work against it.

## Research and writeups

Record the publisher, author when verified, date, original source, access date, and the status of any reuse permission. Point readers to the original source. Write your own description of the evidence, its limits, the defensive response, and a question the learner can answer. Use clearly fictional names and evidence in original cases. Add related practice and at least one verifiable follow-up to the writeup prompt.

Run `npm run review:research-sources` to spot URLs that need a human recheck. A connection failure or redirect warrants an editorial review. Update source dates only after inspecting the publisher's current content.

## Browser exercises

Use the existing Studio fixture structures. Keep input bounded and use fixed synthetic data. Cover a failing configuration, an accepted configuration and an unanswered state. A decision lab should explain why its answer works and what remains outside the fixture. When a normal workflow could regress, include an allowed case as well as a denied case.

Use the Skill Record's existing evidence labels. A locally checked fixture can appear as local practice evidence. A rubric comparison remains the learner's own review.

## Before asking for review

- Check the license, source links, exercise outputs and accessibility of the normal entry point.
- Verify saved work and backups can reopen. Keep original IDs and older record formats readable.
- Run `npm run build`, `npm run test:studio`, `npm run test:studio-ui` and applicable route or offline tests.
- Commit the generated pages and update the implementation tracker with the verification result. Keep live rollout status separate from local checks.
