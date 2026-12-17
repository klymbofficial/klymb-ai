import assert from "node:assert/strict";
import { test } from "node:test";
import { challenges } from "../../src/data/tracks";
import { challengeWelcomeEmail } from "../../src/lib/mail";

// Render the actual templates, without sending email or connecting to a database.
for (const challenge of challenges) {
  test(`${challenge.slug}: the welcome email promises the correct duration in text and HTML`, () => {
    const days = challenge.slug === "claude" ? 30 : 60;
    const mail = challengeWelcomeEmail({
      name: "Learner", challengeName: challenge.name, challengeSlug: challenge.slug,
      siteUrl: "https://example.test", supportEmail: "support@example.test",
    });
    for (const body of [mail.text, mail.html]) {
      assert.match(body, new RegExp(`${days}-day challenge`));
      assert.match(body, new RegExp(`Your ${days} days`));
      if (challenge.slug === "claude") assert.doesNotMatch(body, /60[ -]day|sixty/i);
    }
  });
}
