import type { ClassifyVisual, CompareVisual, CourseModule } from "../types";
import { h2, h3, p, ul, ol, note, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const CONTROL_TYPES: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "prev", label: "Preventive" },
    { id: "det", label: "Detective" },
    { id: "corr", label: "Corrective" },
  ],
  items: [
    { text: "Multi-factor sign-in on the analytics workspace", bucket: "prev", why: "It stops an attacker with a stolen password from getting in at all." },
    { text: "An alert when a user exports 10,000 rows at midnight", bucket: "det", why: "It does not stop the export, but it lets someone notice and respond." },
    { text: "Restoring from a clean backup after ransomware", bucket: "corr", why: "It repairs the damage after an incident." },
    { text: "Encrypting laptop disks", bucket: "prev", why: "It prevents a stolen laptop from exposing its data." },
    { text: "Quarterly review of who has access to the customer database", bucket: "det", why: "It finds access that should have been removed." },
    { text: "Patching a vulnerability found in a scan", bucket: "corr", why: "It fixes a weakness that was found. Patching on schedule is also preventive." },
  ],
};

const FRAMEWORKS: CompareVisual = {
  kind: "compare",
  options: [
    { id: "iso", label: "ISO/IEC 27001", summary: "A standard for an information security management system" },
    { id: "nist", label: "NIST CSF 2.0", summary: "A voluntary framework of six functions" },
    { id: "cis", label: "CIS Controls v8", summary: "A prioritised list of 18 practical controls" },
  ],
  dimensions: [
    { label: "What it is", values: { iso: "Requirements for running a security management system, with a catalogue of controls (Annex A, 93 controls in four themes in the 2022 edition)", nist: "Six functions to organise security work: Govern, Identify, Protect, Detect, Respond, Recover", cis: "18 prioritised controls with 'implementation groups' that scale from basic to advanced" } },
    { label: "Certification", values: { iso: "Yes: an organisation can be audited and certified", nist: "No: it is a guide, not a certificate", cis: "No: it is a guide, with benchmarks" } },
    { label: "Good for", values: { iso: "Showing customers and regulators a formal, audited programme", nist: "Describing and communicating a programme to leaders", cis: "Deciding what to do first, with step-by-step safeguards" } },
  ],
  situations: [
    { label: "A small team with no security programme wants to know what to do first", best: "cis", why: "The first implementation group gives a short, practical list of basic safeguards to start with." },
    { label: "A company must show enterprise customers an independently audited security programme", best: "iso", why: "ISO/IEC 27001 can be certified by an accredited auditor." },
  ],
};

export const m12: CourseModule = {
  slug: "security-fundamentals",
  number: 12,
  title: "Security fundamentals for analysts",
  summary: "The vocabulary and thinking of information security: what can go wrong with data, how controls work, which frameworks matter, and the habits that keep an analyst's work safe.",
  minutes: 28,
  blocks: [
    h2("why", "Security is part of the analyst's job"),
    p("Analysts hold some of the most valuable files in an organisation: extracts, models, notebooks, dashboards. These live on laptops, shared drives and cloud notebooks that the security team may not see. The most common ways data leaves are not clever attacks. They are a phished password, a laptop left on a train, a shared link left open, a vendor with too much access."),
    p("Part of an analyst's job is **technical readiness**: knowing enough security to spot weak safeguards and to ask the right questions. This module gives you the vocabulary. Modules 13 to 15 apply it."),

    h2("cia", "Three properties of data"),
    p("Security protects three properties, often called the **CIA triad**."),
    table(
      ["Property", "Means", "A failure looks like"],
      [
        ["Confidentiality", "Only authorised people can see the data", "A customer file emailed to the wrong person"],
        ["Integrity", "The data is accurate and unaltered except by authority", "Someone changes payment amounts in a table"],
        ["Availability", "The data can be reached when needed", "Ransomware locks the database"],
      ],
    ),
    p("The DPDP Act's definition of a **personal data breach** covers all three: unauthorised processing or accidental disclosure, alteration, destruction or loss of access that compromises confidentiality, integrity or availability. So security failures and privacy failures often overlap."),

    h2("risk", "Threat, vulnerability and risk"),
    ul(
      "A **threat** is something that could cause harm: a phishing email, a thief, an angry insider.",
      "A **vulnerability** is a weakness it could use: no multi-factor sign-in, an unpatched server, an open storage bucket.",
      "A **risk** is the chance a threat uses a vulnerability, times the harm if it does. Likelihood and impact together.",
    ),
    p("Risk thinking stops you from treating every weakness equally. A missing patch on a server holding millions of customer records matters more than the same patch on a test machine with fake data."),
    table(
      ["", "Impact: low", "Impact: medium", "Impact: high"],
      [
        ["Likelihood: high", "Medium", "High", "High"],
        ["Likelihood: medium", "Low", "Medium", "High"],
        ["Likelihood: low", "Low", "Low", "Medium"],
      ],
      "A simple three-by-three grid. Use the same grid every time so scores can be compared.",
    ),
    h3("Common ways data is lost"),
    table(
      ["Cause", "Example", "Basic defence"],
      [
        ["Phishing and stolen credentials", "A fake login page collects a password", "Multi-factor sign-in; training; reporting button"],
        ["Misconfiguration", "A cloud storage folder set to public", "Review settings; automated checks; least privilege"],
        ["Lost or stolen devices", "An unencrypted laptop left in a taxi", "Disk encryption; remote wipe; fewer local copies"],
        ["Insider misuse", "An employee browses records out of curiosity", "Least privilege; logging; review"],
        ["Malware and ransomware", "A malicious attachment locks files", "Updates; endpoint protection; tested backups"],
        ["Vendor compromise", "A supplier's account is used to reach you", "Vendor due diligence; limited access"],
        ["Accidental disclosure", "An email goes to the wrong person", "Approved channels; checks before sending; DLP rules"],
      ],
    ),

    h2("controls", "Controls: how risk is reduced"),
    p("A **control** is anything that reduces risk. Controls are **technical** (encryption, firewalls), **administrative** (policies, training, approvals) or **physical** (locked rooms). They also work at different moments:"),
    ul(
      "**Preventive** controls stop something happening.",
      "**Detective** controls notice that it has happened.",
      "**Corrective** controls repair the damage.",
    ),
    visual(
      "Preventive, detective or corrective?",
      "Place each control. After each answer you see why.",
      CONTROL_TYPES,
      "Good security uses all three, in layers. This is called **defence in depth**: if one layer fails, another catches the problem.",
    ),

    h2("frameworks", "Frameworks you will hear about"),
    p("Job descriptions in this field often name ISO 27001, the NIST Cybersecurity Framework, CIS Controls and CERT-In guidelines. You do not need to memorise them. You need to know what each is for."),
    visual(
      "Three frameworks side by side",
      "Compare them, then pick a situation to see which fits.",
      FRAMEWORKS,
      "Frameworks are tools for organising and prioritising, not a checklist that guarantees safety.",
    ),
    table(
      ["Source", "In short"],
      [
        ["ISO/IEC 27001 (2022 edition)", "A management-system standard that can be audited and certified. Its Annex A catalogue has 93 controls in four themes: organisational, people, physical and technological"],
        ["NIST Cybersecurity Framework 2.0", "Six functions: **Govern** (set strategy, roles and policy), **Identify** (know assets and risks), **Protect** (safeguards), **Detect** (find events), **Respond** (act on incidents), **Recover** (restore)"],
        ["CIS Controls v8", "18 prioritised controls, such as inventory of assets, secure configuration, access control, data protection and incident response, with implementation groups so small teams can start with a basic set"],
        ["CERT-In Directions, 28 April 2022", "Indian directions under the IT Act. They ask covered entities to report specified cyber incidents to CERT-In within six hours of noticing them, and to keep logs of ICT systems for a rolling 180 days within India. Ask your security team which parts apply to you"],
        ["DPDP Rules, Rule 6", "The minimum reasonable security safeguards a Data Fiduciary must take for personal data (next section)"],
      ],
      "From the standards' public descriptions and secondary legal summaries. Read the primary documents before relying on a detail.",
    ),
    note("The NIST framework's newest function, **Govern**, reminds us that security starts with decisions: who is accountable, what risks are acceptable and what policies apply. This matches the governance theme of this course."),

    h2("rule6", "What the DPDP Rules require as a minimum"),
    p("Rule 6 lists the **minimum reasonable security safeguards** a Data Fiduciary must take for personal data, including data handled by its processors. Each one corresponds to something a security team builds and you work inside."),
    table(
      ["Rule 6 safeguard", "In plain words", "Module"],
      [
        ["(a) Data security measures", "Encryption, obfuscation, masking or virtual tokens for personal data", "13"],
        ["(b) Access control", "Controls on access to the computer resources of the fiduciary and its processors", "13"],
        ["(c) Visibility", "Logs, monitoring and review to detect unauthorised access, investigate and prevent recurrence", "13"],
        ["(d) Continuity", "Measures such as backups so that processing can continue after compromise or loss", "13"],
        ["(e) Retention of logs", "Logs and personal data kept for one year, unless another law requires otherwise", "13"],
        ["(f) Processor contracts", "Appropriate security provisions in contracts with processors", "14"],
        ["(g) Technical and organisational measures", "Measures to ensure the safeguards are actually observed", "12 to 15"],
      ],
      "From the Gazette text of Rule 6. Rule 6 comes into force about mid-May 2027. Failing to take reasonable safeguards carries a penalty of up to ₹250 crore under the Act's Schedule.",
    ),

    h2("habits", "Ten habits for the analyst's own work"),
    ol(
      "**Use multi-factor sign-in** everywhere it is offered, with a password manager and unique passwords.",
      "**Keep devices updated and encrypted,** with a screen lock.",
      "**Work in approved environments.** Do not move data to personal accounts, personal cloud drives or free online tools.",
      "**Keep fewer copies.** Delete extracts when the work is done.",
      "**Keep secrets out of code.** Passwords and keys do not belong in notebooks, scripts or repositories.",
      "**Check before you send.** The right person, the right file, the right channel.",
      "**Slow down on links and attachments.** If a message creates urgency, verify it another way.",
      "**Lock or log out** when you leave your device, and never leave data on a printer or a shared screen.",
      "**Report quickly.** A lost laptop, a mistaken email, a strange login: tell the security team at once.",
      "**Ask when unsure.** A two-minute question costs less than a breach.",
    ),
    warn("Never test an organisation's security without written permission, even to be helpful. Scanning or probing systems you are not authorised to test can be an offence and can disrupt services.", "Do not test without authorisation"),
    example("An analyst saves a customer extract to a personal cloud drive 'to work at home'. The drive's link is set to 'anyone with the link'. A search engine indexes it. No attacker was involved. The defences that would have prevented it are all basic: an approved workspace, fewer copies and a rule against personal storage.", "How most leaks happen"),

    exercise({
      title: "Think like a threat modeller",
      brief: "An analyst's weekly routine: she connects to the customer database with her password, exports 80,000 rows to a CSV on her laptop, cleans it in a notebook that has the database password typed into the first cell, emails a summary with 200 sample rows to a colleague, and keeps the CSV on her desktop.",
      tasks: [
        "List five risks in this routine, using the common causes in this module.",
        "For each, name a control and say whether it is preventive, detective or corrective.",
        "Say which two changes you would make first and why.",
      ],
      hints: [
        "Follow the data: database, laptop, notebook, email, desktop.",
        "A password in a notebook cell is a secret in code.",
      ],
      model: [
        "Risks: (1) single-factor sign-in, so a phished password gives full access; (2) 80,000 rows on a laptop, which could be lost or stolen; (3) database password in the notebook, which gets copied or shared; (4) sample rows of customer data emailed, which can be misdirected; (5) CSV kept indefinitely on the desktop, a stray copy with no owner.",
        "Controls: (1) multi-factor sign-in, preventive; (2) disk encryption, preventive, and a cloud workspace instead of local files, preventive; (3) a secrets manager or environment variables, preventive; (4) share aggregates or masked data through an approved workspace, preventive, with DLP alerts, detective; (5) a deletion rule and an inventory of extracts, preventive, and a periodic review, detective.",
        "First: move the work into an approved analytics workspace with MFA, which fixes risks 1 to 3 together; and stop emailing customer rows, replacing them with aggregates, which removes the easiest leak. Both are cheap and cut the most risk.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Ransomware locks a database. Which property of data is mainly affected, and which control type repairs it?",
        options: [
          "Confidentiality; preventive",
          "Availability; corrective, such as restoring from a clean backup",
          "Integrity; detective",
          "None",
        ],
        answer: 1,
        why: "Loss of access is an availability failure. Restoring from backup is corrective. Prevention and detection also matter.",
      },
      {
        q: "What is risk, in security?",
        options: [
          "Any weakness",
          "The likelihood that a threat uses a vulnerability, combined with the impact if it does",
          "Only attacks by hackers",
          "The cost of a firewall",
        ],
        answer: 1,
        why: "Risk combines likelihood and impact, which lets you prioritise.",
      },
      {
        q: "Which framework can an organisation be certified against?",
        options: ["NIST CSF 2.0", "CIS Controls v8", "ISO/IEC 27001", "None of them"],
        answer: 2,
        why: "ISO/IEC 27001 is a management-system standard that accredited auditors certify. NIST CSF and CIS Controls are guides.",
      },
      {
        q: "A cloud folder holding customer data is found set to 'anyone with the link'. Which cause does this illustrate?",
        options: ["Phishing", "Misconfiguration", "Ransomware", "Physical theft"],
        answer: 1,
        why: "A setting is wrong, and no attacker was needed. Review settings and automate checks.",
      },
      {
        q: "An analyst types the database password into a notebook cell and shares the notebook. What is the problem?",
        options: [
          "None, notebooks are private",
          "A secret in code is copied with the notebook; use a secrets manager or environment variables",
          "The password is too short",
          "Notebooks cannot use passwords",
        ],
        answer: 1,
        why: "Secrets in code travel wherever the code goes. Keep them out.",
      },
    ),

    takeaways(
      "Security protects confidentiality, integrity and availability. A personal data breach can be a failure of any of the three.",
      "Risk combines likelihood and impact. Use one grid so risks can be compared and prioritised.",
      "Controls are preventive, detective or corrective, and work best in layers.",
      "ISO/IEC 27001, NIST CSF 2.0 and CIS Controls are tools for organising security. CERT-In's Directions add Indian reporting and logging duties.",
      "DPDP Rule 6 sets minimum safeguards: protect data, control access, keep logs, back up, retain logs for a year and bind processors.",
      "Most leaks come from ordinary habits. Use approved environments, fewer copies, MFA, no secrets in code and report quickly.",
    ),

    h2("references", "References and further reading"),
    refs(S.nistCsf, S.certInDirections, S.rules, S.actSchedule),
  ],
};
