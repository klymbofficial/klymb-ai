import type { ClassifyVisual, CourseModule, DecisionVisual, FlowVisual } from "../types";
import { h2, h3, p, ul, ol, note, warn, example, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const LIFECYCLE: FlowVisual = {
  kind: "flow",
  stateTitle: "Access state",
  steps: [
    { label: "Joiner: request and approve", detail: "A new analyst needs access. The manager requests it for the role, the data owner approves, and IT grants the least access the role needs.", state: { Access: "Role-based, minimal", "Review date": "Set" }, tone: "primary" },
    { label: "Use: sign in with MFA", detail: "The analyst signs in with her own account and a second factor. Actions on sensitive data are logged.", state: { Access: "Role-based, minimal", "Review date": "Set" }, tone: "primary" },
    { label: "Mover: change of role", detail: "She moves to the finance team. Old access to marketing data is removed the same day, and new access is requested for the new role.", state: { Access: "Old removed, new requested", "Review date": "Reset" }, tone: "danger" },
    { label: "Review: periodic check", detail: "Each quarter, owners confirm who still needs access. Unused and unexplained accounts are removed.", state: { Access: "Confirmed", "Review date": "Next quarter" }, tone: "primary" },
    { label: "Leaver: remove at once", detail: "On her last day, all accounts, keys and tokens are disabled, devices returned and shared secrets changed.", state: { Access: "None", "Review date": "n/a" }, tone: "success" },
  ],
};

const WHAT_TO_LOG: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "log", label: "Log it" },
    { id: "nolog", label: "Do not put it in logs" },
  ],
  items: [
    { text: "Successful and failed sign-ins, with time and source", bucket: "log", why: "Sign-in events show who got in and show attacks in progress." },
    { text: "Who ran which query on the customer table, and how many rows came back", bucket: "log", why: "Access to sensitive data must be traceable. The row count shows large exports." },
    { text: "A customer's full phone number and address inside an error message", bucket: "nolog", why: "Logs are widely readable and kept for a year or more. Do not write personal data or passwords into them." },
    { text: "Changes to user roles and permissions", bucket: "log", why: "Permission changes are a key signal of misuse and a core audit record." },
    { text: "The password a user typed on a failed sign-in", bucket: "nolog", why: "Passwords must never appear in logs, even wrong ones." },
    { text: "Exports and downloads of large datasets", bucket: "log", why: "A large export is a typical sign of data theft or careless copying." },
  ],
};

const SEND_FILE: DecisionVisual = {
  kind: "decision",
  start: "class",
  nodes: {
    class: {
      question: "Does the file contain personal or confidential data?",
      options: [
        { label: "No", next: "plain" },
        { label: "Yes", next: "need" },
      ],
    },
    plain: {
      outcome: "Use the normal channel",
      text: "Internal data can go through approved email or the shared workspace. Open data can be published.",
      tone: "success",
    },
    need: {
      question: "Does the recipient need the individual rows?",
      options: [
        { label: "No, totals are enough", next: "agg" },
        { label: "Yes", next: "approved" },
      ],
    },
    agg: {
      outcome: "Send the aggregate instead",
      text: "Counts and totals by group usually answer the question. Check small cells.",
      tone: "success",
    },
    approved: {
      question: "Has the owner approved this recipient and purpose in writing?",
      options: [
        { label: "Yes", next: "channel" },
        { label: "No", next: "ask" },
      ],
    },
    ask: {
      outcome: "Stop and get approval first",
      text: "Route the request through the sharing process in Module 9. Do not send until it is recorded.",
      tone: "danger",
    },
    channel: {
      outcome: "Use an approved secure channel",
      text: "Share through the approved workspace with named access, an expiry, encryption in transit and logging. Not personal email or chat. A password-protected attachment sent by email is not secure on its own.",
      tone: "primary",
    },
  },
};

export const m13: CourseModule = {
  slug: "access-logging-encryption",
  number: 13,
  title: "Identity, access, logging and encryption",
  summary: "How organisations control who can reach data, record what happens to it, protect it with encryption and recover it, and what an analyst does to support each.",
  minutes: 30,
  blocks: [
    h2("why", "The four things Rule 6 asks for most"),
    p("Four controls carry most of the weight of the DPDP Rules' security safeguards, and most of the weight of real-world data protection: **control who gets in, record what they do, protect the data itself and be able to recover it.** This module covers each, with what you, as an analyst, can check and do."),
    note("You will not build most of these. IT and security teams do. Your value is knowing what good looks like, noticing when it is missing from a system you use, and following the habits that make them work."),

    h2("identity", "Identity: proving who you are"),
    p("**Authentication** proves who you are. **Authorisation** decides what you may do. Both matter."),
    table(
      ["Factor", "Example", "Weakness"],
      [
        ["Something you know", "Password, PIN", "Guessed, phished, reused"],
        ["Something you have", "Phone app code, hardware key, SIM-based code", "Lost or stolen; SIM swap for SMS codes"],
        ["Something you are", "Fingerprint, face", "Cannot be changed if leaked"],
      ],
    ),
    ul(
      "**Multi-factor authentication (MFA)** combines two factors, so a stolen password alone is not enough. App-based or hardware codes are stronger than SMS codes.",
      "**Single sign-on (SSO)** lets one managed identity open many tools, so access can be turned off in one place.",
      "**A password manager** with unique, long passwords beats reuse. Never share a login.",
      "**Service accounts and API keys** are identities for programs. They need an owner, least privilege and rotation, and must never be pasted into notebooks or repositories.",
    ),
    code("python", "Keep secrets out of code", `import os
import sqlalchemy

# the password comes from the environment or a secrets manager,
# never from a string typed into the notebook
db_url = os.environ["ANALYTICS_DB_URL"]
engine = sqlalchemy.create_engine(db_url)`, "Add credential files and .env files to .gitignore, and rotate any secret that has ever been committed, even briefly."),

    h2("access", "Access: who can reach what"),
    ul(
      "**Role-based access control (RBAC)** gives permissions to roles, such as 'marketing analyst', and people get roles. It is easier to review than permissions given one by one.",
      "**Least privilege**: the minimum access needed, for the shortest time needed.",
      "**Separation of duties**: the person who approves a change is not the person who makes it.",
      "**Privileged access** (administrators, database owners) needs extra care: separate admin accounts, stronger authentication, approvals and recorded sessions.",
    ),
    visual(
      "Joiners, movers and leavers",
      "Press Start, or click a step. The panel shows the state of a person's access.",
      LIFECYCLE,
      "Most access problems are not about hackers. They are about people who changed role or left, and whose access nobody removed.",
    ),
    h3("Running an access review"),
    ol(
      "**List the accounts** with access to a system or dataset, from the system, not from memory.",
      "**Ask the owner** to confirm each person and their level of access against their current job.",
      "**Remove or reduce** access that is not justified. Disable first, delete later.",
      "**Check special accounts**: shared, generic, service and administrator accounts.",
      "**Record** who reviewed, when, and what changed. Repeat on a schedule, such as every quarter for sensitive data.",
    ),

    h2("logging", "Logging: knowing what happened"),
    p("Rule 6 asks for **visibility on access to personal data, through appropriate logs, monitoring and review**, so that unauthorised access can be detected, investigated and prevented from recurring. Without logs, a breach cannot be scoped: you cannot say who saw what."),
    visual(
      "What belongs in a log?",
      "Place each item. After each answer you see why.",
      WHAT_TO_LOG,
      "Logs should show who did what, when and from where, without becoming a second copy of the personal data.",
    ),
    ul(
      "**Log**: sign-ins, access to sensitive data, exports, permission changes, administrator actions and configuration changes.",
      "**Keep clocks in sync** across systems, so events from different sources can be lined up.",
      "**Protect the logs** from change and from wide access.",
      "**Review them**: automated alerts for unusual events, such as many failed sign-ins or a very large export, and periodic human review.",
      "**Keep them long enough.** Rule 6 asks for logs and personal data to be kept for one year, unless other law requires otherwise. The CERT-In Directions ask covered entities to keep logs of ICT systems for a rolling 180 days within India. Your security team sets the period and place. Keep the longer where both apply.",
    ),
    warn("Do not write personal data, passwords or secrets into logs. Logs are widely readable, long-lived and copied to monitoring tools. Mask or leave out sensitive values in error messages.", "Logs can leak too"),
    example("A small cloud-storage mistake exposes a customer file. Without access logs, the organisation cannot say whether anyone downloaded it, so it must assume the worst and notify 40,000 people. With logs, it shows that only two internal accounts opened it, and the notification is narrow. Logs are what make a breach smaller.", "Why logs matter"),

    h2("encryption", "Encryption and other ways to protect the data itself"),
    p("Controls on access can fail. **Protecting the data itself** keeps it useless if they do."),
    table(
      ["Technique", "What it does", "Notes for analysts"],
      [
        ["Encryption at rest", "Scrambles stored data, so a stolen disk or backup cannot be read", "Check disks, databases and backups are encrypted; encrypt laptops"],
        ["Encryption in transit", "Protects data moving over a network (TLS, the 'https' padlock, SFTP)", "Use https and secure file transfer. Never use plain FTP or open Wi-Fi for sensitive data"],
        ["Key management", "Keeps the keys that unlock encrypted data safe and separate from it", "Keys stored with the data they protect defeat the point"],
        ["Masking", "Hides part of a value, such as showing only the last four digits", "Good for views and test data"],
        ["Tokenisation", "Replaces a value with a token, with the real value held elsewhere. Rule 6 mentions virtual tokens mapped to personal data", "The token store must be protected as carefully as the data"],
        ["Pseudonymisation", "Replaces identifiers with codes, keeping the key apart", "Still personal data if it can be linked back"],
      ],
    ),
    warn("A password on a zip or spreadsheet attached to an email is weak protection, and sending the password in the same email defeats it. Use a managed secure channel for sensitive files.", "Password-protected attachments are not enough"),
    visual(
      "How should I send this?",
      "Answer each question to reach the right route.",
      SEND_FILE,
      "The best way to protect a file is often not to send it. Share totals, or share access under control.",
    ),

    h2("recover", "Backups and recovery"),
    p("Rule 6 asks for reasonable measures so that processing can continue after data is destroyed or access lost, such as backups. Three ideas guide recovery:"),
    ul(
      "**The 3-2-1 idea**: keep three copies, on two kinds of storage, with one off-site or offline.",
      "**Test restores.** A backup that has never been restored is a hope, not a control.",
      "**Know the targets**: how much data you can afford to lose (recovery point objective, RPO) and how long you can be without it (recovery time objective, RTO).",
      "**Protect backups** against ransomware with immutable or offline copies, and encrypt them.",
    ),
    p("Analysts help by saying which datasets and notebooks are critical, so they are included in backups and recovery plans, and by not relying on a single laptop for anything important."),

    exercise({
      title: "Run a small access review",
      brief: "You review access to the customer analytics workspace. The list shows: (1) Asha, marketing analyst, joined last month, read access to customer tables; (2) Ravi, moved to Finance four months ago, still has marketing access and edit rights; (3) a shared account 'analytics-team' used by six people; (4) Meera, left the company two months ago, account active, last used last week; (5) a service account 'etl-loader' with owner field blank, full admin rights; (6) Imran, contractor, access ended in the contract last month, still active; (7) Dev, data engineer, full admin, approved by the platform owner.",
      tasks: [
        "Mark each line as fine, reduce or remove, with a reason.",
        "Name the most urgent item and why.",
        "Say what controls would stop the same problems next time.",
      ],
      hints: [
        "An account used after the person left is the most serious signal.",
        "Shared and ownerless accounts cannot be traced to a person.",
      ],
      model: [
        "(1) Fine: matches role. (2) Reduce or remove: old marketing access after a role change; confirm new access for Finance. (3) Remove or replace with named accounts: shared accounts hide who did what. (4) Remove at once and investigate. (5) Assign an owner, reduce to the privileges the job needs, rotate its secret. (6) Remove. (7) Fine, if admin is justified and reviewed, with a separate admin account and MFA.",
        "(4) Meera's account: someone used a leaver's login last week, which may mean a former employee or someone else has access. Disable it, preserve the logs and report it to security as a possible incident.",
        "Joiner-mover-leaver process tied to HR events, automatic expiry for contractors, no shared accounts, owners for service accounts, quarterly reviews and alerts on use of dormant accounts.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Why is multi-factor authentication stronger than a password alone?",
        options: [
          "It makes passwords longer",
          "A stolen password alone is not enough; the attacker also needs a second factor",
          "It removes the need for logs",
          "It encrypts the database",
        ],
        answer: 1,
        why: "MFA adds something you have or are, so a phished password is not enough.",
      },
      {
        q: "A colleague moved teams four months ago and still has old access. What is the best process fix?",
        options: [
          "Remind everyone to be honest",
          "Tie access to HR events so moves and exits trigger reviews and removal, and run periodic access reviews",
          "Give everyone admin rights",
          "Stop reviewing access",
        ],
        answer: 1,
        why: "Access that is not removed on role change or exit is a leading cause of incidents.",
      },
      {
        q: "What does Rule 6 ask for on logs?",
        options: [
          "No logs, to protect privacy",
          "Logs, monitoring and review so unauthorised access can be detected and investigated, and logs and personal data kept for one year unless other law says otherwise",
          "Logs kept for one day",
          "Logs sent to the Data Protection Board daily",
        ],
        answer: 1,
        why: "Rule 6(1)(c) and (e) ask for visibility through logs and one-year retention, subject to other laws.",
      },
      {
        q: "A password-protected zip with customer data is emailed, and the password is in the same email. How secure is this?",
        options: [
          "Very secure",
          "Weak: anyone who reads the email has both, so use a managed secure channel",
          "Secure if the zip is small",
          "Secure on weekdays",
        ],
        answer: 1,
        why: "The password travels with the lock. Use approved secure sharing with named access and logging.",
      },
      {
        q: "What makes a backup trustworthy?",
        options: [
          "That it exists",
          "That restores have been tested, copies are kept apart from the originals and protected from ransomware",
          "That it is stored on the same laptop",
          "That it is unencrypted",
        ],
        answer: 1,
        why: "An untested backup is a hope. Keep copies separate, protected and test the restore.",
      },
    ),

    takeaways(
      "Authentication proves who you are, authorisation decides what you may do. Use MFA, unique passwords and your own account.",
      "Least privilege, role-based access and regular reviews, tied to joiner, mover and leaver events, prevent most access problems.",
      "Logs show who did what. Log sign-ins, sensitive access, exports and permission changes, protect them, review them and keep them as required. Do not put personal data in them.",
      "Encrypt data at rest and in transit, manage keys separately, and use masking and tokens. Password-protected attachments are not enough.",
      "Backups need tested restores, separate copies and protection from ransomware.",
      "Keep secrets out of code, and tell the security team quickly about anything odd.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.certInDirections, S.nistCsf),
  ],
};
