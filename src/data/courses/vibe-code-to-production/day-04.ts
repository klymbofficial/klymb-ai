import type { CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, table, passQuiz } from "../blocks";
import { clip, prompt, shell } from "./shared";

/** Day 4 of Vibe Code to Production: two videos, Part A and Part B. From the student handbook. */
export const day04: CourseModule = {
  slug: "day-04",
  number: 4,
  title: "Logins attackers love",
  summary: "Store passwords and sessions safely, then stop attacks on login, OTP, password reset and Google login.",
  minutes: 90,
  blocks: [
    clip("day-04-a", "Day 4 Part A: Passwords aur sessions", 4, { part: "Part A · Passwords and sessions" }),
    clip("day-04-b", "Day 4 Part B: Login attacks", 4, { part: "Part B · Login attacks" }),

    h2("goal", "Goal"),
    p("Store passwords and sessions safely, then stop attacks on login, OTP, password reset and Google login. Two sittings of about 45 minutes. Check: `npm run check:day4`."),

    h2("part-a", "Part A: Passwords and sessions"),
    note("Your database leaks. Does the attacker now have everyone's password?", "Think first"),
    h3("Learn"),
    ul(
      "**Encryption is a locked box:** with the key, it opens again. **Hashing is a mixer:** fruit becomes juice, and juice never becomes fruit. Passwords are hashed.",
      "**Use a slow hash.** MD5 is fast, so attackers can try huge numbers of guesses. bcrypt and argon2 are slow on purpose.",
      "**Salt** adds random data to each password, so two people with the same password get different hashes. bcrypt and argon2 do this for you.",
      "**A login token is a wristband.** It should live in a cookie that page scripts can't read (HttpOnly), that travels only over a safe connection (Secure), and that most other sites can't send (SameSite).",
      "**Short passes, fresh coupons.** The access token lasts 15 minutes. A refresh token gets a new one and works only once.",
      "**Logout must happen on the server.** Deleting the token in the browser is not enough.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day04-crack-md5\nnpm run attack:day04-read-token"),
    ol(
      "Look at the first result: 11 of 14 passwords cracked in under a second, including the admin's.",
      "Log in, press F12, open **Console** and type `localStorage.getItem('token')`. If you can read the token, so can any script on the page.",
    ),
    h3("Prompt for your AI"),
    prompt(`Review how this app stores passwords and sessions. Switch password hashing to argon2 or bcrypt and re-hash old hashes on the next login. Store the session in an HttpOnly, Secure, SameSite=Lax cookie instead of localStorage. Make access tokens expire in 15 minutes with a rotating refresh token, and make logout revoke the session on the server. List any place a password or token could end up in logs.

To match our app:
- Keep the access token a JWT signed with AUTH_SECRET, and set the cookie in POST /api/auth/login.
- Set Secure on the cookie on my laptop too, not only in production. Chrome allows it on localhost.
- POST /api/auth/refresh gives a new refresh token every time and answers 401 for a used one.
- After logout, GET /api/auth/me answers 401 for the old session, so keep sessions in a database table.`),
    p("This is a big change, so send this right after it:"),
    prompt("Do this in four steps, and stop after each one so I can test it: hashing, then the cookie, then expiry and refresh, then logout."),
    h3("Your task"),
    ol(
      "Work through the four steps. After each one, log in and out by hand.",
      "If the AI made a new table, run `npm run db:migrate`.",
      "Search the code for md5 and sha1. Are they gone from the password code? (Yes. A small MD5 check may stay only to upgrade old passwords at login.) Is any login data still in localStorage? (No.)",
      "Run `npm run check:day4`. The first five items should be green. The other five belong to Part B.",
    ),

    h2("part-b", "Part B: Login attacks"),
    note("Someone uses \"Continue with Google\". Their email matches one of your users. Should you log them in?", "Think first"),
    h3("Learn"),
    ul(
      "**Brute force** means guessing passwords again and again. Limit the tries per account and per IP address, and answer 429.",
      "**Lock for a short time, a little longer each time.** A permanent lock lets attackers shut out real users.",
      "**Every OTP costs money.** Limit how many one phone number can ask for.",
      "**Reset links work once and expire in 15 minutes.** Show the same message whether or not the email exists.",
      "**Google login (OAuth):** link to an existing account only if the provider says the email is verified. Ask only for openid, email and profile.",
      "**state** is a random number your app sends to Google and checks when the user comes back. It proves that your app started this login, not an attacker.",
      "**Know these names:** two-factor login (2FA), magic links and passkeys.",
    ),
    h3("Build it with me"),
    shell("npm run attack:day04-brute-force\nnpm run attack:day04-otp-flood\nnpm run attack:day04-reset-twice\nnpm run attack:day04-social-takeover"),
    p("Now try the last one by hand. Click **Continue with Google**, type userb@vibekart.test, untick **verified** and continue. You're in Bilal's account without a password."),
    h3("Prompt for your AI"),
    prompt(`Add abuse protection to login, OTP and password reset. Allow 5 login tries per account per 15 minutes and 20 per IP, with a temporary lockout that grows each time. Allow 3 OTP sends per phone number per 10 minutes. Make reset tokens single-use and expire in 15 minutes. Return the same message whether or not the email exists. For Google and GitHub login, only link to an existing account when the provider confirms the email is verified, and check the state value on the callback. Put every limit in a config file I can change.

To match our app:
- Answer 429 when a limit is reached. Read the visitor's IP from the first entry of x-forwarded-for.
- Keep the routes /api/auth/google and /api/auth/github and their /callback.`),
    h3("Your task"),
    ol(
      "Run the prompt and read the diff. Find the config file with your limits.",
      "Open src/app/api/auth/google/route.ts and remove the extra scopes. A shop doesn't need your contacts or Drive.",
      "Run all four attacks again. This time VibeKart should refuse.",
      "Review: does Google and GitHub login check that the email is verified before linking accounts? (Yes.)",
    ),

    h2("check", "Check"),
    p("Run `npm run check:day4`. Your target is **10 of 10**."),
    note("\"I never store passwords. I store an argon2 or bcrypt hash with a salt, limit login attempts, and keep the session in an HttpOnly cookie that expires.\"", "Say it in an interview"),

    h2("assignment", "Assignment"),
    p("Submit your green check and three lines: which attack surprised you most, what the fix was, and which number you put in the config file and why."),
    p("**Bonus:** change the login limit from 5 to 3 in your config file and test it. Did you have to touch any other file?"),
    p("**Share it:** \"11 of 14 passwords cracked in under a second. Today I learned why the hash you choose matters.\""),

    h2("google", "Optional bonus: connect real Google login"),
    p("About 30 minutes. It's free, and it doesn't count toward your score. Finish Day 4 first, with 10 of 10."),
    ul(
      "The practice page and real Google work the same way. Your app sends the user to Google. Google sends the user back with a one-time code. Your server swaps that code for the user's details.",
      "**The client ID is public. The client secret is not.** Only your server may read the secret.",
      "**The redirect URL** is the address Google sends users back to. It must match exactly, even the last slash.",
      "**sub** is Google's permanent ID for a user. Emails can change, so save sub and use it to find the user next time.",
    ),
    ol(
      "Open console.cloud.google.com and make a project called vibekart.",
      "Go to **Google Auth Platform** and click **Get started**. Enter the app name and your email, and choose **External** as the audience.",
      "Open **Clients → Create client** and choose **Web application**.",
      "Under **Authorized redirect URIs**, add `http://localhost:3000/api/auth/google/callback` exactly, then click **Create**.",
      "Copy the client ID and the client secret straight away. Google shows the full secret only once. If you lose it, add a new secret and switch off the old one.",
      "Add these lines to .env.local. GOOGLE_CLIENT_ID is already there, so fill it in:",
    ),
    shell("GOOGLE_LOGIN_MODE=real\nGOOGLE_CLIENT_ID=<your client ID>\nGOOGLE_CLIENT_SECRET=<your client secret>", ".env.local"),
    prompt(`Connect real Google login in src/lib/social-login.ts. First show me how the practice login works now, then make the smallest change.

Add a setting called GOOGLE_LOGIN_MODE with two values. "practice" is the default and must keep working with the fake Google, so npm run check:day4 still passes. "real" uses Google. GitHub stays on the practice service.

In real mode:
- Send the user to https://accounts.google.com/o/oauth2/v2/auth and ask only for openid, email and profile.
- On the server, swap the code at https://oauth2.googleapis.com/token. Send a form-encoded POST with code, client_id, client_secret, redirect_uri and grant_type=authorization_code.
- Read the user from https://openidconnect.googleapis.com/v1/userinfo.

Security rules:
- Keep the state check. Store a random state in an HttpOnly, SameSite=Lax cookie for 10 minutes, use it once, and refuse a callback that doesn't match.
- Save the provider and Google's sub with our user ID in a new table with a unique rule. Look users up by sub first, not by email.
- Create a new account only when email_verified is true.
- If the email already belongs to an account with a password, ask for that password once before linking the two.
- Never log the code, the tokens or the client secret, and never send the secret to the browser.

If the user cancels or Google returns an error, go back to /login with a friendly message. Add the new settings to .env.example with empty values. Don't add any package. Show me the diff file by file.`),
    ol(
      "Read the diff. Is the client secret used in any browser code? (No.) Are the scopes only openid, email and profile? (Yes.)",
      "Run `npm run db:migrate` and restart `npm run dev`.",
      "Click **Continue with Google** and log in with your own Google account. Log out, then log in again. You should reach the same VibeKart account.",
      "Start again, but press **Cancel** on Google's page. You should see a friendly message.",
      "Test state. Open `/api/auth/google/callback?code=test&state=wrong` in your browser. Your app must refuse it.",
      "Set `GOOGLE_LOGIN_MODE=practice`, restart, and run `npm run check:day4`. It must still show 10 of 10. The check uses the fake Google, so keep practice on while you do the course labs.",
      "On your live site: run the migration on your live database first. Add `https://<your-app>.vercel.app/api/auth/google/callback` as a second redirect URL. In Vercel, add the three settings and set APP_URL to your live address. Then deploy and test.",
    ),
    tip("While your Google app is in Testing, anyone can use a login that asks only for these three basic scopes. Before a real launch, click **Publish app** on the Audience page. If you want your own logo on Google's page, Google may ask you to verify the app first."),
    table(
      ["Problem", "Fix"],
      [
        ["redirect_uri_mismatch", "The address isn't exactly the same. Check http or https, the port and the last slash. A new address can take from 5 minutes to a few hours to work."],
        ["invalid_client", "The client ID or secret is wrong. Check for spaces, then restart the app."],
        ["invalid_grant", "The code was already used or is too old. Start the login again."],
        ["You always land back on the login page", "The state cookie may be SameSite=Strict. It must be Lax, or the browser won't send it when Google returns the user."],
      ],
    ),
    warn(
      "The client secret is only on the server and never in Git. Only the scopes you need. state is checked and used once. email_verified is checked. Users are found by sub, not by email. Redirect URLs are only your own addresses.",
      "Safety checklist for any Google login",
    ),
    note("\"I send the user to Google with a random state, swap the code on my server, check that the email is verified, and store Google's sub as the user's ID. The client secret never reaches the browser.\"", "Say it in an interview"),

    h2("quiz", "Day 4 quiz"),
    p("Six questions. Answer at least **four** correctly to complete Day 4; Day 5 then opens the next day."),
    passQuiz(
      4,
      {
        q: "Why is MD5 bad for passwords?",
        options: [
          "It's too fast, so guessing is easy",
          "It's too slow for big sites",
          "It can't handle long passwords",
          "It needs a paid licence",
        ],
        answer: 0,
        why: "Fast hashes let attackers try huge numbers of guesses. bcrypt and argon2 are slow on purpose.",
      },
      {
        q: "Why keep the login token in an HttpOnly cookie?",
        options: [
          "Page scripts can't read it",
          "It makes the page load faster",
          "It never expires",
          "Google requires it",
        ],
        answer: 0,
        why: "A token in localStorage can be read by any script on the page. HttpOnly hides it from them.",
      },
      {
        q: "When may Google login open an existing account?",
        options: [
          "Only when the provider says the email is verified",
          "Whenever the email matches",
          "When the user ticks \"remember me\"",
          "Only on weekdays",
        ],
        answer: 0,
        why: "Without that check, anyone who types your email at an unverified provider gets your account.",
      },
      {
        q: "What's the difference between hashing and encryption?",
        options: [
          "Encryption opens again with the key; a hash can never be turned back",
          "They are the same thing",
          "Hashing needs a key, encryption doesn't",
          "Encryption is only for images",
        ],
        answer: 0,
        why: "A locked box opens with the key; juice never becomes fruit again. Passwords are hashed.",
      },
      {
        q: "Someone tries hundreds of passwords on one account. What should the app answer after the limit?",
        options: ["429, with a short lockout that grows each time", "200", "A permanent ban on the account", "404"],
        answer: 0,
        why: "429 means too many requests. A permanent lock would let attackers shut out real users.",
      },
      {
        q: "A user clicks Log out. What must happen?",
        options: [
          "The server revokes the session, so the old token stops working",
          "Only the browser deletes its copy of the token",
          "Nothing, tokens expire anyway",
          "The password is reset",
        ],
        answer: 0,
        why: "Deleting the token in the browser isn't enough: a stolen copy would still work.",
      },
    ),
  ],
};
