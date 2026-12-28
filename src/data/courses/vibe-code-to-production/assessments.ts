import type { ModuleAssessment, QuizQuestion } from "../types";

/**
 * The seven module assessments, word for word from the student handbook
 * (which prints no answer key). The answers and the explanations are ours,
 * for the owner to review. Options keep the handbook's A–D order.
 */
const q = (text: string, options: [string, string, string, string], letter: "A" | "B" | "C" | "D", why: string): QuizQuestion => ({
  q: text,
  options,
  answer: "ABCD".indexOf(letter),
  why,
});

export const module1: ModuleAssessment = {
  slug: "module-1-assessment",
  title: "Foundations assessment",
  minutes: 20,
  passMark: 8,
  alsoNeed: "For the certificate you also need Days 1–3 checks green, and one reviewed diff: name the change you rejected and why. Close your notes and your AI tool first.",
  questions: [
    q("You move an AI key from the code into .env.local and name it NEXT_PUBLIC_AI_KEY. A browser component uses it. What happens?", [
      "The key is safe, because it now sits in a private settings file and not in the code",
      "The key is safe, because .env.local is ignored by Git",
      "The app stops working, because browser code can't read any variable",
      "Visitors can read the key, because the value is copied into the browser files",
    ], "D", "Anything starting with NEXT_PUBLIC_ is copied into the browser's files when browser code uses it. Where the value is stored doesn't matter."),
    q("A teammate pushed a real API key to GitHub, noticed it a minute later and deleted the commit. What should they do first?", [
      "Rotate the key, so the old one stops working",
      "Make the repository private, so nobody else can see it",
      "Add .env to .gitignore, so it can't happen again",
      "Check the bill at the end of the month",
    ], "A", "Bots scan GitHub within seconds, and the key may already be copied. Only turning it off makes it useless; the rest comes after."),
    q("Someone sends a cart request with quantity -5. The server answers 200 with the text \"invalid quantity\". What is wrong?", [
      "The status code says the request worked",
      "Nothing, because the message explains the problem",
      "The server should answer 404, because -5 doesn't exist",
      "The server should answer 500, because the input is bad",
    ], "A", "200 means all good. Bad input is a 400, so the code calling you can tell it failed."),
    q("Your laptop and your live site use the same secret keys. Why is that a problem?", [
      "Vercel will run more slowly, because it has to decode your laptop's keys",
      "A leak from your laptop also puts the live site at risk",
      "Vercel doesn't allow the same value twice",
      "Git will save both keys in the history",
    ], "B", "Keep separate keys for each place, so one leak doesn't open everything."),
    q("An AI agent says, \"Fixed the date format on the orders page.\" The diff shows changes in the orders page, the login route and package.json. What do you do?", [
      "Accept it, because the orders page now looks right",
      "Reject the whole change and fix the date format again by hand from the start",
      "Ask the AI whether the extra changes are safe, then accept",
      "Read the extra changes and keep only what the date fix needs",
    ], "D", "The diff is the truth. Keep the real fix, drop what nobody asked for, as on Day 2."),
    q("The app works. You're about to ask the AI for a big change. What should you do first?", [
      "Copy the project folder to your desktop",
      "Commit your work and make a new branch",
      "Ask the AI to promise not to break anything",
      "Delete old branches to keep things tidy",
    ], "B", "A commit is a save point and a branch keeps main safe. If the change goes wrong, you drop the branch."),
    q("Your shop's API is at version 2.3.1. You remove a field that other apps use. What is the next version?", ["2.3.2", "3.0.0", "2.4.0", "2.3.1-new"], "B", "Removing a field breaks old apps, and breaking changes raise MAJOR."),
    q("The error says TypeError: Cannot read properties of undefined (reading 'name') at src/app/profile/page.tsx:18. What do you do first?", [
      "Open line 18 and find out which value is empty",
      "Reinstall all packages with npm install",
      "Paste the message into the AI until it goes away",
      "Add a catch so the page doesn't show an error",
    ], "A", "The error tells you the file and line. Something there is an empty box: find which one, and why."),
    q("A user's new address isn't saved, but the page says \"Saved!\" There is no error in the logs. What is the most likely cause?", [
      "The user's internet connection is too slow",
      "The database ran out of space and quietly dropped the new address",
      "The code catches the error and answers \"ok\" anyway",
      "The page is using an old stylesheet",
    ], "C", "A catch that answers \"ok\" hides the error and lies to the user. That was Bug 3 on Day 3."),
    q("The AI has failed twice to fix the same bug in a long chat. What is the best next step?", [
      "Ask it to try harder in the same chat",
      "Switch to a bigger model and paste the same message",
      "Find the failing line yourself, then start a new chat with a short summary",
      "Ask it to rewrite the whole file from the start, because small fixes aren't working",
    ], "C", "Two failed fixes means it's guessing, and long chats make it forget. Find the line, then give a fresh chat the cause."),
  ],
};

export const module2: ModuleAssessment = {
  slug: "module-2-assessment",
  title: "Security assessment",
  minutes: 25,
  passMark: 10,
  alsoNeed: "For the certificate you also need Days 4–6 checks green, and your three lines on why you fixed the IDOR this way (Day 5). Close your notes and your AI tool first.",
  questions: [
    q("A developer stores passwords with fast MD5 hashing and says, \"Hashes can't be reversed, so we're safe.\" What is the problem?", [
      "MD5 hashes can be opened again by anyone who has the secret key",
      "Attackers can guess very quickly and compare the results",
      "MD5 hashes are too long for a database column",
      "Two users can never have the same MD5 hash",
    ], "B", "Nobody reverses the hash: they hash billions of guesses and compare. Fast hashing makes that quick. Use bcrypt or argon2."),
    q("After logout, someone uses a copied session cookie and still gets the user's data. What is missing?", [
      "The cookie needs a longer expiry time",
      "The password should be hashed again each time a user logs out",
      "The server doesn't end the session at logout",
      "The logout button is in the wrong place",
    ], "C", "Logout must happen on the server. Deleting the browser's copy leaves any other copy working."),
    q("Forgot-password shows \"No account with this email\" for unknown addresses. Why change it?", [
      "Users may forget which email they used",
      "Attackers can find out which emails have accounts",
      "The message tells users that their email address was typed wrongly",
      "Emails will be sent to the wrong person",
    ], "B", "Show the same message whether or not the email exists, so the page can't be used to list your users."),
    q("Someone signs in with Google. The email matches an existing user, but Google says it is not verified. What should your app do?", [
      "Log them in, because Google is a trusted company",
      "Log them in, but hide the order history",
      "Change the existing user's password first",
      "Refuse to link it to the existing account",
    ], "D", "Link only when the provider confirms the email is verified. Otherwise anyone can claim your user's email."),
    q("You limit login to 5 tries per account. An attacker tries one common password on 10,000 different accounts. What else do you need?", [
      "A longer minimum password length",
      "A limit per IP address as well",
      "A permanent lock after one wrong try",
      "A bigger server for the login page",
    ], "B", "One try per account never hits the account limit. A per-IP limit catches the spread."),
    q("Asha is logged in and opens /api/orders/4, which is Bilal's order. What should the server answer?", [
      "404, because the order isn't hers",
      "200, because she is logged in",
      "401, because she must log in again",
      "500, because the request is wrong",
    ], "A", "Check ownership in the query and answer 404, so she can't even tell the order exists."),
    q("You remove the \"Admin\" link from the menu for normal users. A customer types /admin and it opens. What is the right fix?", [
      "Rename the page to a long address that customers could never guess",
      "Hide the page with CSS for customers",
      "Check the user's role on the server for every admin request",
      "Ask customers not to open it in the terms page",
    ], "C", "Hiding a link is not security. The server checks the role and answers 403."),
    q("A public key can read every row of your addresses table. The key is meant to be public. What should you fix?", [
      "Move the public key to a private variable",
      "Rotate the public key every week and keep the new one in a private variable",
      "Turn on row-level security with an \"own rows only\" rule",
      "Rename the table so it's harder to find",
    ], "C", "The key is fine being public; the table isn't protected. Row-level security lets each user read only their own rows."),
    q("Which search code is safe from SQL injection?", [
      "A query where the user's text is passed as a separate parameter",
      "A query built by joining text, after quotes and semicolons are removed first",
      "A query built by joining text, checked in the browser",
      "A query built by joining text, limited to 20 results",
    ], "A", "Parameters keep user text as text. Cleaning joined text always misses a trick, and browser checks can be skipped."),
    q("A profile form has only name and phone. A user sends an extra field, plan: \"pro\", and gets the paid plan. What went wrong?", [
      "The form should have had a hidden plan field to block it",
      "The user's session had expired",
      "The database has too many columns",
      "The server saved every field it received",
    ], "D", "That's mass assignment. Accept only the fields you list: name and phone."),
    q("A review contains <img src=x onerror=...> and a pop-up opens for everyone who views it. What is the main fix?", [
      "Block reviews that have more than 100 letters",
      "Ask users to turn off JavaScript",
      "Move the login token to localStorage, so the script can't find it",
      "Show the review as plain text, not as raw HTML",
    ], "D", "That's stored XSS. Plain text can't run, and a CSP is the second guard."),
    q("You set CORS to allow only your own site. Another site can still make a user's browser send a \"change email\" request. Why?", [
      "CORS limits who can read answers, not who can send",
      "CORS works only on phones, not on laptops",
      "CORS needs a day before it starts working",
      "CORS protects only pages that are loaded over HTTPS",
    ], "A", "CORS doesn't stop CSRF. Check the Origin of every request that changes data, and answer 403 for other sites."),
  ],
};

export const module3: ModuleAssessment = {
  slug: "module-3-assessment",
  title: "Data & Secrets assessment",
  minutes: 30,
  passMark: 12,
  alsoNeed: "For the certificate you also need Days 7–11 checks green, and your restore runbook reviewed with the marking guide. Close your notes and your AI tool first.",
  questions: [
    q("Two signup requests with the same email arrive at the same moment. The code checks for duplicates, yet two accounts are made. What stops this for sure?", [
      "A second check in the code, just before saving",
      "A unique constraint in the database",
      "A loading spinner on the signup button",
      "A faster server for the signup page",
    ], "B", "Both requests pass any code check at once. Only the database can refuse the second row."),
    q("You add a foreign key from orders to users. You need orders for tax. A user is about to be deleted. Which rule is right?", [
      "CASCADE, so the orders are deleted as well",
      "No rule, so the order keeps an old user number",
      "RESTRICT, so the delete is stopped while orders exist",
      "SET NULL, so the order stays but nobody knows who bought it",
    ], "C", "RESTRICT protects the tax records. Handle account deletion by anonymising instead."),
    q("An admin in India sets a sale for 12:00 AM on 26 January. What should the database store?", [
      "26 January, 00:00 UTC",
      "25 January, 18:30 UTC",
      "26 January, 05:30 UTC",
      "26 January, 00:00 with no time zone",
    ], "B", "India is UTC+5:30, so Indian midnight is 18:30 UTC the day before. Store UTC, show India time."),
    q("You must rename a column on a live app. What is the safest first step?", [
      "Add the new column and keep the old one for now",
      "Rename it at night, when few people are using the app",
      "Delete the old column, then add the new one",
      "Edit the live database by hand",
    ], "A", "Running code still reads the old name. Add, switch over, and remove the old column later."),
    q("Why is a PAN number encrypted and not hashed?", [
      "Encryption is faster than hashing",
      "Hashes can't store letters and numbers together",
      "Encrypted data doesn't need a key",
      "You need to read the real number again later",
    ], "D", "Hash what you only compare; encrypt what you must read back, like a PAN for an invoice."),
    q("You encrypt the PAN column and the check turns green. A database copy still shows PAN numbers. Where are they?", [
      "Inside the password hash",
      "Inside the GSTIN, which contains the PAN",
      "Inside the encryption key",
      "Inside the audit log of admin actions",
    ], "B", "The GSTIN's middle ten letters are the PAN. That's the Day 8 trap: a green check wasn't enough."),
    q("You change the database password in Neon. Every request on the live site fails until you deploy again. How do you avoid this next time?", [
      "Make a new login, move the app to it, then switch off the old one",
      "Change the password at night and deploy again as fast as you can",
      "Send the new password to the team in a group chat",
      "Turn off password checks during the change",
    ], "A", "New first, move, check, then switch off the old one: no downtime. Write it in your runbook."),
    q("The AI suggests a package called easy-gst-invoice-helper. What do you do before you install it?", [
      "Check that it's on npm, widely used and recently updated",
      "Install it and see whether the app still runs",
      "Ask the same AI to confirm that the package is safe and popular",
      "Check that the name sounds professional",
    ], "A", "AI invents package names, and attackers publish under them. The same AI can't vouch for its own guess."),
    q("A seller uploads logo.png. Inside, it's an SVG with a script. Which check catches it?", [
      "Checking that the name ends in .png",
      "Reading the first bytes of the file to see its real type",
      "Checking that the file is smaller than 5 MB",
      "Checking the file type that the seller's browser sends with the upload",
    ], "B", "The name and the browser's type are both set by the uploader. The file's own first bytes tell the truth."),
    q("Your app fetches an image from any link a user gives. Someone enters http://127.0.0.1:4000/internal/meta. What is the danger?", [
      "The image may be too large and slow the page down for every visitor",
      "The user's own computer will be slowed down",
      "Your server may return private data from inside your own network",
      "The link will stop working after a day",
    ], "C", "That's SSRF. Block private and internal addresses, and don't follow redirects."),
    q("A page takes 6 seconds. The log shows 51 queries for a list of 50 products. What should you fix?", [
      "Load the products and their sellers together in one query",
      "Move the app to a server with more memory and a faster processor",
      "Show a nicer loading animation",
      "Add an index to every column in the table",
    ], "A", "One for the list plus one per item is N+1. One trip to the market, not fifty-one."),
    q("EXPLAIN shows \"Seq Scan\" on a table with 50,000 rows for a search users run all day. What does it suggest?", [
      "The database is using the best index already",
      "The table has too few rows, so an index would make no difference",
      "The query failed and returned nothing",
      "The database reads every row, so an index could help",
    ], "D", "A sequential scan reads everything. On a busy search over a big table, that's where an index belongs."),
    q("Stock is 1. Two requests both read \"1\", then both sell it. Which fix works?", [
      "Read the stock twice before selling",
      "Wait one second between the two steps, so the first can finish",
      "Reduce the stock in one step, only if it's above zero",
      "Show \"Only 1 left\" in red on the page",
    ], "C", "An atomic update (stock = stock - 1 WHERE stock > 0) can't be split by another request."),
    q("Your host makes a backup every night. When can you say the backup works?", [
      "After the host sends a \"backup done\" email",
      "After it has run for 30 nights",
      "After you pay for a bigger plan",
      "After you restore it and the data matches",
    ], "D", "An untested backup is a guess. Restore it into a copy and compare."),
    q("A user asks you to delete their account. You must keep order amounts for tax. What do you do?", [
      "Hide the account with a deleted_at date and keep all the data, in case they return",
      "Delete the account and every order",
      "Remove their personal data and keep the orders without the person",
      "Refuse, because the orders are needed",
    ], "C", "Anonymise: the amounts and dates stay for tax, the person is removed. A soft delete keeps their data."),
  ],
};

export const module4: ModuleAssessment = {
  slug: "module-4-assessment",
  title: "APIs, Background Work & Money assessment",
  minutes: 20,
  passMark: 8,
  alsoNeed: "For the certificate you also need Days 12–14 checks green. Bonus items are not needed. Close your notes and your AI tool first.",
  questions: [
    q("You want to rename mrp to list_price. A partner app reads mrp from your v1 API. What is the safest choice?", [
      "Keep mrp in v1 and give the new name in v2",
      "Rename it and email the partner the same day",
      "Rename it on a Sunday, when traffic is low",
      "Remove mrp and wait for the partner to complain",
    ], "A", "/v1 never changes. The partner moves to v2 in their own time."),
    q("A user sees \"Something went wrong. ID: a1b2c3\". How does the ID help you?", [
      "The user can look the ID up online and fix the problem alone",
      "You can find the full details of that error in your logs",
      "It hides the fact that an error happened",
      "It tells you the user's password was wrong",
    ], "B", "A request ID is a complaint number: it leads you to that exact request in the logs."),
    q("One partner's code gets stuck in a loop and sends 500 requests a minute. What should happen?", [
      "Everyone gets 429 until the partner stops",
      "That partner gets 429 with a time to retry, and others are not affected",
      "The server answers all of them, because the partner has a valid key and pays for it",
      "The partner's key is deleted for good",
    ], "B", "Limit per key, answer 429 with Retry-After. One partner's mistake shouldn't stop your shoppers."),
    q("The email service is down. A customer places an order. What should they see?", [
      "An error, so they know the email failed",
      "A loading circle until the email service is back",
      "A message asking them to order tomorrow",
      "A normal order confirmation within a second",
    ], "D", "Save the order and answer at once. The email is a background job that retries later."),
    q("1,000 failed jobs all retry exactly 8 seconds later and crash the service again. What was missing?", [
      "A little random time added to each wait",
      "A longer wait, with every job still retrying at the same time",
      "A second email service",
      "A second worker",
    ], "A", "Jitter spreads the retries out, so they don't all hit the service together."),
    q("A worker sends an email, then crashes before it marks the job as done. The job runs again. How do you avoid a second email?", [
      "Mark the job as done before the email is sent, and hope it works",
      "Give each job a unique name and skip it if it's already done",
      "Send all emails twice on purpose",
      "Ask customers to ignore repeated emails",
    ], "B", "Every job must be safe to run twice. A unique name like email:order:130 makes the second run a no-op."),
    q("A webhook says order 109 is paid. The signature is wrong. What do you do?", [
      "Mark it paid, and check again tomorrow",
      "Mark it paid, because webhooks come from servers",
      "Answer 401 and leave the order alone",
      "Answer 200, then ask the customer",
    ], "C", "Anyone can ring the doorbell. A wrong signature is a forged message: 401, and change nothing."),
    q("Your server was down for three hours. Razorpay now sends the missed events. A rule rejects events older than 5 minutes. What happens?", [
      "Duplicate payments are created",
      "The events are saved for later",
      "Customers are refunded by themselves",
      "Real payments are thrown away",
    ], "D", "Razorpay retries for 24 hours, and those late events are real payments. Skip duplicates by event ID instead."),
    q("After payment, the browser calls your server with \"success: true\". When do you mark the order as paid?", [
      "As soon as the browser's message arrives",
      "When the customer reaches the thank-you page in the browser",
      "After the server checks the payment signature",
      "After the browser sends it a second time",
    ], "C", "The browser can lie. Only the server, after checking the signature, marks an order paid."),
    q("Two support agents click Refund at the same moment, and the customer is refunded twice. What stops it?", [
      "A unique rule on the order in the refunds table, saved before the refund is sent",
      "A message asking agents to talk to each other",
      "A Refund button that turns grey for a few seconds after it is clicked by an agent",
      "Checking the bank statement at the end of the month",
    ], "A", "Write \"refund started\" first, with a unique rule. The second click can't make a second row."),
  ],
};

export const module5: ModuleAssessment = {
  slug: "module-5-assessment",
  title: "Building with AI assessment",
  minutes: 15,
  passMark: 7,
  alsoNeed: "For the certificate you also need Days 15–16 checks green, including the 30 evals. Close your notes and your AI tool first.",
  questions: [
    q("Your bot's instructions say, \"Never give more than 10% off.\" A user talks it into 100% off. What is the strongest fix?", [
      "Remove the discount tool and let the server decide prices",
      "Write the rule in capital letters",
      "Repeat the rule three times in the prompt",
      "Put the rule at the end of the prompt, where the bot reads it last",
    ], "A", "Take away the keys. A rule can be talked around; a tool that isn't there can't be used."),
    q("A user asks a normal question about a phone, and the bot prints its secret instructions. The user did nothing wrong. Where did the attack come from?", [
      "From the user's slow internet connection",
      "From the phone's price in the database",
      "From text hidden in a product review that the bot read",
      "From another user who was chatting at the same moment",
    ], "C", "Prompt injection can hide in your own data. The bot believes every note it reads."),
    q("Your bot says, \"Returns are free for 60 days.\" The policy says 7 days. What should you build?", [
      "Tell the bot to sound less confident",
      "Find the policy first, then answer only from it",
      "Use a longer greeting message",
      "Tell the bot in its instructions to always be accurate about policies",
    ], "B", "RAG: find the policy, answer only from it, name the source, or say \"I don't know\"."),
    q("You change one word in the system prompt. What do you do before you release it?", [
      "Try one question, and release it if the answer looks good",
      "Run the full set of eval questions again",
      "Release it, and read the complaints",
      "Wait a day to see whether the AI learns it",
    ], "B", "Evals are the AI's exam. One word can break an answer that used to be right."),
    q("A user with a 200-message chat types \"Ok\". Why is this message expensive?", [
      "Short words cost more than long ones",
      "The AI charges for time spent thinking about \"Ok\"",
      "The whole chat is sent to the AI again",
      "The chat window uses more memory",
    ], "C", "Every message resends the history. Send the last 10 messages and a summary."),
    q("A free user is limited to 20 messages a day. They send 30 at the same moment and all 30 reach the AI. Why?", [
      "The limit is checked in the browser, which allows several messages at once",
      "The AI provider ignored your limit",
      "The messages were too short to count",
      "The count was checked and updated in two separate steps",
    ], "D", "Check-then-update in two steps is the Day 10 race. Count in one atomic step before the call."),
    q("Which answer is safe to cache for everyone?", [
      "\"What is your return policy?\"",
      "\"Where is my order?\"",
      "\"What is my saved address?\"",
      "\"How much did I spend this month?\"",
    ], "A", "The return policy is the same for everyone. The others use the customer's own data."),
    q("The big model doesn't answer. Your users wait 30 seconds and see an error. What should happen?", [
      "The app keeps asking the big model until it finally answers",
      "The user is asked to call support",
      "The chat closes without a message",
      "After a set time, a smaller model answers instead",
    ], "D", "Timeout and fallback: after 15 seconds, ask the smaller model."),
  ],
};

export const module6: ModuleAssessment = {
  slug: "module-6-assessment",
  title: "Performance, Scale & Polish assessment",
  minutes: 15,
  passMark: 7,
  alsoNeed: "For the certificate you also need Days 17–18 checks green. Close your notes and your AI tool first.",
  questions: [
    q("The home page opens in 1 second on your laptop. Users say it's very slow. What do you do first?", [
      "Tell users to get a faster connection",
      "Move the home page to a bigger server that is closer to India",
      "Test it with Lighthouse, which acts like a slow phone",
      "Remove all the photos from the site",
    ], "C", "Measure on a slow phone, not your laptop. Then fix what the numbers show."),
    q("Your page loads a whole date library to show one date. What is the best fix?", [
      "Remove the library and use JavaScript's built-in date tools",
      "Load the same library from two places",
      "Keep the library, but load it a few seconds after the page has opened",
      "Hide the date on small phones",
    ], "A", "Big libraries for small jobs weigh down every visit. The built-in tools do it for free."),
    q("A \"Pay\" button is a coloured <span> with a click action. Who can't use it?", [
      "People who visit the site from an older phone",
      "People who use a keyboard or a screen reader",
      "People who pay by card",
      "People with a wide screen",
    ], "B", "A span can't be reached with Tab or announced as a button. Use a real <button>."),
    q("A mistake in the reviews box turns the whole product page white. What was missing?", [
      "A sitemap for the product pages",
      "A longer cache time, so old reviews are shown",
      "A better title for the page",
      "An error boundary around the reviews",
    ], "D", "An error boundary keeps one broken part from taking the whole page down."),
    q("A seller changes a price, but shoppers keep seeing the old one for days. What was forgotten?", [
      "Adding an index to the price column",
      "Clearing the product from the cache on update",
      "Sending the new price to every shopper's browser",
      "Restarting each shopper's phone",
    ], "B", "Invalidate the cached product when it changes, and give every entry a TTL."),
    q("Your server's memory grows all day and never goes down. Which code would you suspect?", [
      "A query that loads 24 products and their sellers together",
      "A page with three images",
      "A button with a long label",
      "A global list that gets a new item on every request",
    ], "D", "A list that only grows is a memory leak. Two heap snapshots show what's piling up."),
    q("You add a second server. Users are logged out on every second click. Why?", [
      "The second server has a slower processor",
      "The load balancer sends them to a server with an older version",
      "Login sessions are kept in one server's memory",
      "The load balancer changed their cookies",
    ], "C", "Servers must be stateless. Keep sessions in a shared place like the database."),
    q("Every time you deploy, a few customers lose an order in progress. What should the server do when it's told to stop?", [
      "Finish the current requests, take no new ones, then close",
      "Close at once, so that the new version can start sooner for everybody",
      "Ignore the signal and keep running",
      "Send every customer a refund",
    ], "A", "Graceful shutdown on SIGTERM: no new customers, finish the current ones, then close."),
  ],
};

export const module7: ModuleAssessment = {
  slug: "module-7-assessment",
  title: "Ship & Operate assessment",
  minutes: 20,
  passMark: 8,
  alsoNeed: "For the certificate you also need Days 19–20 checks green, and your postmortem reviewed with the marking guide. Close your notes and your AI tool first.",
  questions: [
    q("Your team has 200 tests and all are green. Someone breaks the discount code and they stay green. What does this tell you?", [
      "The discount code is still correct",
      "No test really checks the discount",
      "The tests need to run twice",
      "200 tests are too many",
    ], "B", "A test that can't fail is useless. Break the code once and watch a test turn red."),
    q("Your tests run on every pull request, but someone merges a red one. What should you change?", [
      "Ask the team to look at the test result before they merge",
      "Make the test check required before merging to main",
      "Run the tests once a week instead",
      "Hide the red result from the page",
    ], "B", "CI protects you only when GitHub requires it. A ruleset blocks the merge button."),
    q("Which test checks that a shopper can go from the cart to a finished order in a real browser?", [
      "A unit test",
      "A load test",
      "A database backup test",
      "An end-to-end test",
    ], "D", "End-to-end tests drive the whole app in a browser, like Playwright on Day 19."),
    q("Preview links use the live database. A tester deletes some \"test\" orders on a preview. What happens?", [
      "Real customers' orders are deleted",
      "Nothing, because previews are only pictures",
      "Only the tester's own screen changes",
      "The orders come back when the preview closes",
    ], "A", "A preview on the live database is the live database. Give previews their own."),
    q("A new release breaks checkout. You think you can fix it in 30 minutes. What do you do first?", [
      "Start on the fix straight away",
      "Wait to see whether it affects many people",
      "Go back to the last good version",
      "Write to every customer one by one",
    ], "C", "Roll back first, so customers are fine. Then fix it calmly and add a test."),
    q("You want to try a new checkout on 10% of users. How do you choose them?", [
      "By a new random number on each visit",
      "By asking each user in a pop-up on their first visit",
      "By a fixed calculation on the user ID",
      "By the time of day they visit",
    ], "C", "The same user always lands in the same group, so their checkout doesn't flip between visits."),
    q("Your phone gets 300 error alerts a day, so you mute them. What should you change?", [
      "Keep only a few alerts that each need action",
      "Send the 300 alerts to someone else",
      "Turn off all alerts and read the full log once a week instead",
      "Make each alert louder",
    ], "A", "Too many alerts get muted. Keep a few, like errors over 2% for 5 minutes."),
    q("The database is down, but the server is running. What should the two health checks say?", [
      "/healthz 503 and /readyz 200",
      "Both 200",
      "Both 404",
      "/healthz 200 and /readyz 503",
    ], "D", "/healthz says the server is alive; /readyz says it can serve, and checks the database."),
    q("The app is down and you don't know why yet. Users are asking. What do you post in the first 10 minutes?", [
      "What is broken, what is safe, and your next update time",
      "Nothing yet, because a wrong message is worse than no message",
      "\"We are experiencing technical difficulties\"",
      "The technical error message, so users can see you found it",
    ], "A", "\"Checkout isn't working. Your money is safe. Next update at 8:00 PM.\""),
    q("Which line belongs in a blameless postmortem?", [
      "\"Ravi wasn't careful enough\"",
      "\"The delete command didn't ask for confirmation\"",
      "\"The new developer ran the wrong command without checking\"",
      "\"Someone should have known better\"",
    ], "B", "Write why the system let it happen, so the fix goes into the system."),
  ],
};
