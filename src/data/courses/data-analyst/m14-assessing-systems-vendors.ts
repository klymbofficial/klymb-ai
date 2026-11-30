import type { ClassifyVisual, CompareVisual, CourseModule, DecisionVisual } from "../types";
import { h2, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHICH_ASSESSMENT: CompareVisual = {
  kind: "compare",
  options: [
    { id: "scan", label: "Vulnerability scan", summary: "Automated search for known weaknesses" },
    { id: "pen", label: "Penetration test", summary: "Authorised, skilled attempt to break in" },
    { id: "config", label: "Configuration audit", summary: "Checking settings against a standard" },
  ],
  dimensions: [
    { label: "Question it answers", values: { scan: "Which known weaknesses exist on these systems?", pen: "Could a determined attacker actually get to our data, and how?", config: "Are systems set up the way the standard says?" } },
    { label: "How often", values: { scan: "Regularly, often monthly or continuously", pen: "Occasionally, often yearly or after big changes", config: "Regularly, and after changes" } },
    { label: "Output", values: { scan: "A long list of findings with severity scores", pen: "A report of attack paths and what was reached", config: "A list of settings that differ from the benchmark" } },
  ],
  situations: [
    { label: "A new customer portal is about to launch and holds personal data", best: "pen", why: "A realistic test before launch shows whether an attacker could reach the data." },
    { label: "Security wants a weekly list of servers missing patches", best: "scan", why: "A scan is automated and repeatable, and suits routine checks." },
  ],
};

const CLOUD_CHECK: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "risk", label: "Risky" },
    { id: "ok", label: "Reasonable" },
  ],
  items: [
    { text: "A storage bucket with customer exports, set to public read", bucket: "risk", why: "Anyone with the address can download it. A very common cause of leaks." },
    { text: "Analysts use named accounts with roles limited to their datasets", bucket: "ok", why: "Least privilege with traceable identities." },
    { text: "One cloud access key with administrator rights shared by the whole team", bucket: "risk", why: "No traceability and excessive power. A leak of one key exposes everything." },
    { text: "Data stored in a region the organisation has chosen and documented, with encryption on", bucket: "ok", why: "Location is known and data is protected at rest." },
    { text: "Logging of access and configuration changes is switched off to save cost", bucket: "risk", why: "Without logs, nobody can detect misuse or scope a breach." },
    { text: "A test database containing a copy of real customer records, open to all developers", bucket: "risk", why: "Real personal data in a low-control environment. Use masked or synthetic data for testing." },
  ],
};

const ONBOARD_VENDOR: DecisionVisual = {
  kind: "decision",
  start: "data",
  nodes: {
    data: {
      question: "Will the vendor receive or reach personal or confidential data?",
      options: [
        { label: "No", next: "light" },
        { label: "Yes", next: "contract" },
      ],
    },
    light: {
      outcome: "Light-touch check",
      text: "Record the vendor, the service and the owner. Review any terms that cover confidentiality. No data should be shared.",
      tone: "success",
    },
    contract: {
      question: "Is there a written contract with security, breach-notice, data-location, logging and deletion terms?",
      options: [
        { label: "Yes", next: "evidence" },
        { label: "No or incomplete", next: "fix" },
      ],
    },
    fix: {
      outcome: "Do not share data yet",
      text: "Ask procurement and legal to add the terms. A vendor who processes personal data on your behalf needs a valid contract, and you stay responsible for what it does.",
      tone: "danger",
    },
    evidence: {
      question: "Has the vendor shown evidence of its controls, such as an audit report or certification, and answered your questionnaire?",
      options: [
        { label: "Yes", next: "approve" },
        { label: "No", next: "ask" },
      ],
    },
    ask: {
      outcome: "Request evidence first",
      text: "Ask for the latest independent audit or certification, a completed questionnaire and a list of sub-processors and data locations.",
      tone: "primary",
    },
    approve: {
      outcome: "Approve, with limits and a review date",
      text: "Give the least access needed, log it, and set a date to review the vendor again. Plan how data will be returned or deleted at the end.",
      tone: "success",
    },
  },
};

export const m14: CourseModule = {
  slug: "assessing-systems-vendors",
  number: 14,
  title: "Assessing systems, vendors and data exchange",
  summary: "How security gaps are found and tracked, what to check in cloud and vendor arrangements, and how to move data between systems and organisations safely.",
  minutes: 30,
  blocks: [
    h2("why", "Most breaches start in places nobody checked"),
    p("An organisation's own servers are often better defended than the places it forgets: a test database, a vendor's portal, an analyst's cloud notebook, a file-transfer link set up for one project. Assessment is the discipline of looking at those places on purpose, finding the weak spots, ranking them and getting them fixed."),
    p("Technical readiness for the DPDP Act includes **reviewing security safeguards, evaluating how data is exchanged, assessing cloud and third-party arrangements and tracking remediation**. You can contribute to each, as the person who knows how data really moves."),

    h2("types", "Kinds of assessment"),
    visual(
      "Scan, test or audit?",
      "Compare the three, then pick a situation to check your answer.",
      WHICH_ASSESSMENT,
      "They complement each other. A scan finds known weaknesses cheaply and often, a test shows what an attacker could do, and an audit checks settings and practice against a standard.",
    ),
    table(
      ["Assessment", "What it does", "Who usually does it"],
      [
        ["Vulnerability review", "Finds known weaknesses and missing patches, then ranks them", "Security team or authorised provider"],
        ["Configuration audit", "Compares settings with a standard such as a CIS benchmark", "Security or IT"],
        ["Penetration test", "A skilled, authorised attempt to break in, with a written scope", "Specialist testers, with written authorisation"],
        ["Gap analysis", "Compares practice with a framework or the law, such as Rule 6", "Compliance, security, with owners"],
        ["Access review", "Checks who can reach what (Module 13)", "Owners, with IT"],
        ["Third-party assessment", "Checks a vendor's controls", "Security and procurement"],
      ],
    ),
    warn("Only run scans or tests with **written authorisation** from the system's owner, a defined scope and agreed timing. Unauthorised probing can break the law and take services down.", "Authorisation first"),

    h2("vuln", "From finding to fixed"),
    p("A scan returns hundreds of findings. The skill is turning them into a short, ordered list that gets done."),
    ol(
      "**Know the assets.** You cannot scan or patch what is not on the inventory (Module 2).",
      "**Scan or review** on a schedule.",
      "**Rank the findings.** Use the severity score (many tools use the Common Vulnerability Scoring System, a 0 to 10 scale), then adjust for exposure (is it on the internet?) and for the sensitivity of the data on the system.",
      "**Assign each fix** to an owner with a due date, based on severity: for example, critical and exposed within days, low within a quarter.",
      "**Fix, then verify** with a re-scan.",
      "**Record accepted risks** when a fix is not possible: the owner signs, with a reason and a review date.",
    ),
    table(
      ["Finding", "Severity", "Exposure", "Data", "Priority"],
      [
        ["Unpatched web server component, remote code execution", "Critical", "Internet-facing", "Customer database behind it", "Fix now"],
        ["Outdated library in an internal tool", "Medium", "Internal only", "Test data", "Next cycle"],
        ["Default admin password on a reporting server", "High", "Internal, wide access", "Personal data", "Fix this week"],
        ["Weak TLS setting on an old intranet page", "Low", "Internal only", "None", "Backlog"],
      ],
      "A made-up triage. The same score can deserve different priorities depending on exposure and data.",
    ),
    tip("Track findings in the same action tracker as data quality and privacy gaps. One list, with owners and dates, lets leaders see the whole picture."),

    h2("cloud", "Cloud and shared responsibility"),
    p("Cloud providers run the infrastructure, but **you** remain responsible for how you use it. This is the **shared responsibility model**: the provider secures the building and hardware; the customer secures its data, accounts, settings and access."),
    visual(
      "Risky or reasonable?",
      "Place each cloud setup. After each answer you see why.",
      CLOUD_CHECK,
      "Most cloud incidents are customer-side configuration errors, not failures by the provider.",
    ),
    ul(
      "**Know where the data is**, in which region, and who at the provider can reach it. Rule 15 and sector rules may limit transfers abroad.",
      "**Use named identities and roles.** Avoid shared keys, and rotate secrets.",
      "**Turn on logging** for access and configuration changes.",
      "**Encrypt data** at rest and in transit, and manage the keys deliberately.",
      "**Check public exposure regularly.** Storage and notebooks set to 'anyone with the link' are a classic leak.",
      "**Use masked or synthetic data in test and development.** Real personal data does not belong there.",
    ),

    h2("vendors", "Third parties and vendors"),
    p("The organisation remains responsible for personal data when a vendor handles it. The Act expects a valid contract with a processor, and the Rules expect appropriate security provisions in it. Assess vendors in proportion to what they touch."),
    visual(
      "Should we onboard this vendor?",
      "Answer each question to reach the decision.",
      ONBOARD_VENDOR,
      "The deciding questions are about data and evidence. A well-known name is not evidence.",
    ),
    table(
      ["Ask the vendor", "Why"],
      [
        ["What data will you hold, where, and who can access it?", "Location and access define exposure"],
        ["Which independent audits or certifications do you hold, and may we see the latest report?", "Evidence of controls, such as ISO/IEC 27001 or an audit report"],
        ["How do you protect, log and back up our data?", "Matches the safeguards in Rule 6"],
        ["Which sub-processors do you use?", "Your data may pass to companies you have never met"],
        ["How and when will you tell us about a breach?", "You have your own deadlines, so you need to know quickly"],
        ["How will you return or delete our data when we leave?", "Avoids data left behind"],
      ],
    ),
    note("A certificate or an audit report is **evidence**, not a guarantee. Check what it covers, its date and its scope. A certified data centre does not make the vendor's application safe."),
    example("An analytics agency asks for a full customer export 'to build the model'. The organisation's checklist finds no breach-notice clause, no deletion terms and support staff abroad. The contract is amended first, and the agency receives a masked sample. Three months later the agency has a breach, and the organisation is told within a day and not a month.", "A contract clause that mattered"),

    h2("exchange", "Moving data safely between systems and organisations"),
    p("Every transfer is a risk: a file attached to email, a nightly export, an API. Choose the safest method that works."),
    table(
      ["Method", "Good for", "Risks and safeguards"],
      [
        ["Shared view or workspace", "Controlled access to data that stays in place", "Best option. Named users, roles, expiry, logging"],
        ["API", "System-to-system exchange under rules", "Authenticate each caller, give each key least privilege, encrypt in transit, limit rates, log calls, rotate keys. In India, API Setu offers a national gateway and published data standards for government APIs"],
        ["Secure file transfer (SFTP or managed share)", "Batches that must move", "Encrypt in transit, restrict recipients, expire links, log, delete after use"],
        ["Email attachment", "Non-sensitive documents", "Not for personal or confidential data"],
        ["Chat or personal cloud drives", "Nothing sensitive", "Not approved channels; copies cannot be recalled"],
      ],
    ),
    ul(
      "**Send the least data.** Fields and rows only as needed, aggregated where possible.",
      "**Record every new flow** in the inventory and register, with the owner's approval, as in Module 9.",
      "**Test with fake data** before connecting real systems.",
      "**Technically possible is not approved.** An easy API does not replace the sharing approval.",
    ),

    exercise({
      title: "Assess a vendor and triage findings",
      brief: "A (fictional) retailer wants to use a new cloud analytics tool run by a start-up. The tool would receive daily exports of orders with customer names and phone numbers. The start-up offers a standard click-through agreement, says its data is 'in the cloud', has no independent audit, and its support team can log in to customer data when needed. Separately, your last scan listed three findings: an internet-facing server with a critical flaw behind which sits the order database; a test server with an old library and fake data; and a reporting server with a default administrator password and wide internal access.",
      tasks: [
        "List five questions or requirements for the start-up before any data is shared.",
        "Say what you would do if they cannot meet them.",
        "Order the three scan findings and say why.",
      ],
      hints: [
        "Think about the contract, location, evidence, access and deletion.",
        "Priority depends on exposure and data, not only the score.",
      ],
      model: [
        "Ask for: a data-processing contract with security, breach notice (promptly), sub-processor and deletion terms; the region where data will be stored and who can access it, including support staff and where they are; encryption at rest and in transit and logging; independent audit or certification evidence; masked data or aggregates as an alternative to names and phone numbers.",
        "Do not share personal data. Offer a masked or aggregated extract for a trial, or choose a vendor that can meet the requirements, and record the decision.",
        "1. The internet-facing critical flaw: highest exposure with the order database behind it. 2. The reporting server with a default admin password and wide access: easy to abuse and holds personal data. 3. The test server: low exposure and fake data.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Why is 'we have an ISO certificate' not enough when assessing a vendor?",
        options: [
          "Certificates are always false",
          "It is evidence, not a guarantee: check its scope, date and what it covers, and still ask about your data and contract",
          "Certificates only apply to banks",
          "ISO certificates are illegal in India",
        ],
        answer: 1,
        why: "A certificate shows a management system was audited within a scope. It does not prove that every product or your data is safe.",
      },
      {
        q: "A scan scores a flaw as medium on an internal test server with fake data, and a flaw as high on an internet-facing server with customer data. What should you fix first?",
        options: [
          "The medium finding, because it came first",
          "The internet-facing server with customer data, because exposure and data sensitivity raise priority",
          "Neither",
          "Both at the same time, ignoring the rest",
        ],
        answer: 1,
        why: "Prioritise by severity, exposure and the sensitivity of the data behind it.",
      },
      {
        q: "What does the shared responsibility model say?",
        options: [
          "The provider is responsible for everything",
          "The provider secures the infrastructure; the customer secures its data, accounts, settings and access",
          "The customer is responsible for hardware",
          "Nobody is responsible",
        ],
        answer: 1,
        why: "Most cloud incidents come from customer-side configuration, such as public storage or shared keys.",
      },
      {
        q: "May you run a vulnerability scan against a system you do not own to check it?",
        options: [
          "Yes, to be helpful",
          "No: scans and tests need written authorisation from the owner, with a scope and timing",
          "Yes, on weekends",
          "Only if the system is small",
        ],
        answer: 1,
        why: "Unauthorised probing can be an offence and can disrupt services.",
      },
      {
        q: "A new API makes it easy to send customer data to a partner. What else is needed?",
        options: [
          "Nothing, it is automatic",
          "The owner's recorded approval, least-data design, authentication, encryption and logging, and an entry in the inventory and register",
          "A louder password",
          "A public link",
        ],
        answer: 1,
        why: "Technically possible is not approved. The sharing process and the safeguards still apply.",
      },
    ),

    takeaways(
      "Assess on purpose: scans find known weaknesses, penetration tests show what an attacker could do, and audits check settings and practice against a standard. Always get written authorisation.",
      "Turn findings into a ranked, owned list: severity, exposure and data sensitivity set priority; verify fixes; record accepted risks with an owner and a date.",
      "In the cloud, you secure your data, accounts, settings and access. Avoid public storage, shared keys and switched-off logging.",
      "Vendors do not remove your responsibility. Check the contract, data location, evidence of controls, sub-processors, breach notice and deletion.",
      "Move the least data by the safest method. A shared view is better than a copy, and technically possible is not approved.",
      "Track technical findings in the same list as quality and privacy gaps.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.nistCsf, S.apiSetuStandards),
  ],
};
