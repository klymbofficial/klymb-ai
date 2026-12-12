# Setting up the Klymb GitHub App

AI Engineering for Beginners (B2B Upskill) marks a day complete when the
employee pushes the right files to their own GitHub repository. Klymb learns
about each push through a GitHub App. Someone on the Klymb team creates the app
once; each employee then installs it on one repository.

You need: a GitHub account that owns (or is an admin of) the Klymb GitHub
organisation, and access to the Vercel project's environment variables.

## 1. Create the app

1. Go to GitHub → your organisation → **Settings** → **Developer settings** →
   **GitHub Apps** → **New GitHub App**.
2. Fill in:

   | Field | Value |
   | --- | --- |
   | GitHub App name | `Klymb Learning` (the slug GitHub makes from it goes in `GITHUB_APP_SLUG`) |
   | Homepage URL | `https://klymb.ai` |
   | Callback URL | leave empty |
   | Setup URL (optional) | `https://klymb.ai/api/github/setup` |
   | Redirect on update | **ticked** |
   | Webhook → Active | **ticked** |
   | Webhook URL | `https://klymb.ai/api/github/webhook` |
   | Webhook secret | a long random string (run `openssl rand -hex 32`) — this is `GITHUB_WEBHOOK_SECRET` |

3. **Repository permissions** — only these two, everything else "No access":
   - **Contents: Read-only** (to read the files at a pushed commit)
   - **Metadata: Read-only** (GitHub sets this automatically)
4. **Subscribe to events**: tick **Push**. (Installation events are always sent.)
5. **Where can this GitHub App be installed?** → **Any account**, so employees
   can install it on their personal repositories.
6. Click **Create GitHub App**.

## 2. Collect the keys

On the app's page:

- **App ID** (near the top) → `GITHUB_APP_ID`
- The slug in the app's public URL, `https://github.com/apps/<slug>` → `GITHUB_APP_SLUG`
- Scroll to **Private keys** → **Generate a private key**. A `.pem` file
  downloads. Its whole contents → `GITHUB_APP_PRIVATE_KEY`. On one line, write
  the line breaks as `\n`.

## 3. Add them to the environment

In Vercel (Production and Preview) and in your own `.env.local`:

```
GITHUB_APP_ID=123456
GITHUB_APP_SLUG=klymb-learning
GITHUB_WEBHOOK_SECRET=<the secret from step 1>
GITHUB_APP_PRIVATE_KEY="-----BEGIN RSA PRIVATE KEY-----\n...\n-----END RSA PRIVATE KEY-----\n"
```

Redeploy so the new values are read.

## 4. Testing on your own computer

GitHub can't reach `localhost`. Either:

- create a **second app** just for testing (for example `Klymb Learning Dev`)
  whose webhook and setup URLs point at a tunnel such as
  `https://<something>.ngrok-free.app/api/github/webhook`, or
- test against a preview deployment, with a dev app pointing at the preview URL.

Never point the production app at a tunnel.

## 5. Check it works

1. Assign AI Engineering for Beginners to yourself in a test company.
2. Open the course under **Upskill** and click **Connect GitHub**. Install the
   app on **one** repository.
3. You land back on the course page with the repository shown.
4. Add `day-01/prompts.md` to that repository (the Day 1 page has a template)
   and push to the default branch.
5. Within a few seconds Day 1 shows **Complete**. If it shows what's missing,
   fix the file and push again, or click **Check again**.

In the app's settings on GitHub, **Advanced → Recent deliveries** lists every
webhook GitHub sent and the response Klymb gave, which helps if a push doesn't
show up.

## Known limit

GitHub doesn't prove that the person coming back from the install page is
the one who installed the app. So, in theory, someone could link a
colleague's repository. Klymb refuses a repository that another learner has
already linked, which covers the usual case. To close it fully, tick
**Request user authorization (OAuth) during installation** on the app and add
a check that the installer is the person signed in. That isn't built yet.
