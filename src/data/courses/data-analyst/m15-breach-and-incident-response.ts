import type { ClassifyVisual, CourseModule, FlowVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const IS_BREACH: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "yes", label: "Personal data breach" },
    { id: "maybe", label: "Check first" },
    { id: "no", label: "Not a breach of personal data" },
  ],
  items: [
    { text: "An analyst emails a customer extract to the wrong external address", bucket: "yes", why: "Accidental disclosure of personal data to an unauthorised person compromises confidentiality." },
    { text: "A laptop with unencrypted customer files is stolen from a car", bucket: "yes", why: "Loss of control of personal data with likely exposure. Treat it as a breach until shown otherwise." },
    { text: "Ransomware locks the analytics database", bucket: "yes", why: "Loss of access compromises availability, and attackers may also have copied data." },
    { text: "The website is down for an hour for planned maintenance, with no data exposed", bucket: "no", why: "A planned outage with no compromise of personal data is not a personal data breach." },
    { text: "A vendor says a test database with real records was open to the internet for a week", bucket: "maybe", why: "Possible exposure. Find out whether anyone accessed it using the logs, and treat it as a breach until they show otherwise." },
    { text: "An employee opens a customer's record out of curiosity, with no work reason", bucket: "yes", why: "Unauthorised processing of personal data, which also shows an access-control and discipline problem." },
    { text: "A published report contains only regional totals, none under 5", bucket: "no", why: "Aggregated figures with no individual identified are not personal data." },
  ],
};

const FIRST_72: FlowVisual = {
  kind: "flow",
  stateTitle: "Clock and status",
  steps: [
    { label: "Hour 0: someone becomes aware", detail: "An analyst, a vendor or a customer tells someone. Write down the time. It starts the clock for the Board's 72-hour report.", state: { Clock: "0 h", Board: "Not yet told", People: "Not yet told" }, tone: "danger" },
    { label: "Hour 0–1: raise the alarm", detail: "Call the incident contact. Do not wait to be sure. The security lead, the privacy lead, the owner and leadership are told.", state: { Clock: "≤ 1 h", Board: "Not yet told", People: "Not yet told" }, tone: "primary" },
    { label: "Hour 1–4: contain", detail: "Stop the leak: recall the email, block the account, isolate the system, secure the device, ask a recipient in writing to delete. Preserve logs and evidence, and do not wipe anything.", state: { Clock: "≤ 4 h", Board: "Not yet told", People: "Not yet told" }, tone: "primary" },
    { label: "Without delay: first intimation to the Board", detail: "Rule 7(2)(a): a description of the breach, with nature, extent, timing, location and likely impact. Send what you know.", state: { Clock: "As soon as possible", Board: "First intimation sent", People: "Being prepared" }, tone: "primary" },
    { label: "Without delay: tell affected people", detail: "Rule 7(1): in clear, plain language, say what happened, what it may mean for them, what is being done, what they can do and whom to contact.", state: { Clock: "As soon as possible", Board: "First intimation sent", People: "Informed" }, tone: "primary" },
    { label: "Within 72 hours: detailed report to the Board", detail: "Rule 7(2)(b): updated details, facts and reasons, mitigation, findings on who caused it, remedial steps and a report on what people were told. A longer period only if the Board allows it on a written request.", state: { Clock: "≤ 72 h", Board: "Detailed report sent", People: "Informed" }, tone: "success" },
    { label: "Afterwards: learn", detail: "Find the root cause, fix it, update procedures and the register, and brief staff.", state: { Clock: "Weeks", Board: "Report filed", People: "Informed" }, tone: "success" },
  ],
};

export const m15: CourseModule = {
  slug: "breach-and-incident-response",
  number: 15,
  title: "Breach and incident response",
  summary: "What counts as a breach, what Rule 7 requires and by when, how a response runs from first hour to lessons learned, and your part as the person who often notices first.",
  minutes: 32,
  blocks: [
    h2("why", "The breach will come at a bad time"),
    p("Organisations hold personal data about thousands of people, handled by hundreds of staff and several vendors. Sooner or later something goes wrong: an email to the wrong person, a lost laptop, a misconfigured server. What matters is whether someone knows, within minutes, whom to call and what to do next."),
    p("Analysts are often the first to notice: an odd row count, a file where it should not be, a login you did not make. Technical readiness for the DPDP Act includes **incident detection, escalation and breach management**. This module joins the security view and the privacy view of the same event."),
    warn("The breach duties in Rules 7 and 8 come into force about mid-May 2027. Failure to notify a breach carries a penalty ceiling of up to ₹200 crore under the Act's Schedule, and failure to take reasonable security safeguards up to ₹250 crore. Use the time before then to build the procedure and run drills.", "The dates and the stakes"),

    h2("what", "What counts as a breach"),
    p("The Act defines a **personal data breach** as any unauthorised processing, or accidental disclosure, acquisition, sharing, use, alteration, destruction or loss of access to personal data, that compromises its confidentiality, integrity or availability. It is wider than hacking: it includes mistakes, losses and misuse by insiders."),
    visual(
      "Is it a personal data breach?",
      "Place each event. After each answer you see why.",
      IS_BREACH,
      "When you are not sure, treat it as a breach, contain it and investigate. It is easier to close an incident than to explain why you waited.",
    ),
    note("**There is no minimum size.** Rule 7 says that on becoming aware of **any** personal data breach, the fiduciary must intimate the Board and each affected person. Do not build a procedure that decides whether to report based on how serious it seems. Record and report every breach."),

    h2("law", "What the law requires"),
    h3("DPDP Rules, Rule 7"),
    p("When the organisation becomes aware of a personal data breach it must tell:"),
    ul(
      "**each affected person, without delay**, in a concise, clear, plain way: what happened (nature, extent, timing), the likely consequences for her, what is being done, what she can do to protect herself, and a contact who can answer her questions;",
      "**the Data Protection Board, without delay**, with a description of the breach, its nature, extent, timing, location and likely impact; and",
      "**the Board again within 72 hours** (or longer if the Board allows it on a written request), with updated and detailed information, the broad facts and reasons, mitigation measures, any findings about who caused it, remedial measures and a report on the intimations given to people.",
    ),
    h3("CERT-In reporting"),
    p("Separately, the CERT-In Directions of 28 April 2022 ask covered entities to report specified cyber security incidents to CERT-In within six hours of noticing them, and to keep ICT logs for a rolling 180 days within India. The list of incidents and the entities covered come from the Directions. **Ask your security team which apply to each system**, so that one incident is reported to each body on its own timeline."),
    warn("The clock starts when anyone in the organisation, or a processor, knows enough to suspect a breach, not when a senior officer reads the report. Teach staff to raise the alarm at once and write down the time of first awareness.", "When does the clock start?"),

    h2("cycle", "The response, from first hour to lessons"),
    table(
      ["Phase", "What happens", "Who leads"],
      [
        ["Prepare", "Plan, contact card, templates, logs, drills", "Security and privacy leads"],
        ["Detect and report", "Someone notices and calls the incident contact", "Everyone; analysts often first"],
        ["Triage", "Is it a breach? What data, how many people, is it continuing?", "Security lead with privacy lead"],
        ["Contain", "Stop the spread: disable accounts, isolate systems, recall messages", "Security team and IT"],
        ["Investigate", "Find cause and scope using logs and evidence", "Security team, with the owner"],
        ["Notify", "Board, affected people, CERT-In where it applies", "Privacy lead, with leadership sign-off"],
        ["Recover", "Restore systems and data from clean backups, fix the cause", "IT and security"],
        ["Learn", "Root cause, fixes, procedure updates, staff briefing", "All, with leadership"],
      ],
    ),
    visual(
      "The first 72 hours",
      "Press Start, or click a step. The panel shows the clock and what has been told to whom.",
      FIRST_72,
      "Two reports go out early: a first intimation without delay, and a detailed report within 72 hours. Do not wait to know everything before sending the first.",
    ),

    h2("you", "Your part as the person who notices"),
    p("You are not expected to run the response. You are expected to **notice, stop, report and preserve**."),
    ol(
      "**Notice and write down the time.** What did you see, and when?",
      "**Stop what you were doing** with that data. Do not keep investigating on your own.",
      "**Report at once** to the incident contact, by phone if it is urgent. Say what, when, which data and how many people if you know.",
      "**Preserve**: do not delete files, emails, logs or messages. Do not wipe or power off a device unless the security team tells you to.",
      "**Contain what you can safely**, such as recalling an email or revoking a link you created, and tell the team that you did.",
      "**Keep quiet outside the response team.** Do not post about it, and do not discuss it on public channels. Messages must be approved.",
      "**Help find the data**: use the inventory and register to say what you held and where.",
    ),
    tip("Reporting early is never the wrong thing. A false alarm costs minutes. A late report costs penalties, trust and sometimes the chance to contain the damage."),

    h2("who", "Roles and the contact card"),
    table(
      ["Role", "In a breach"],
      [
        ["Anyone who notices", "Reports at once, preserves evidence"],
        ["Incident contact", "A named person or mailbox, with an out-of-hours route, who starts the log and calls the team"],
        ["Security lead / CISO", "Leads technical containment, evidence and any CERT-In reporting"],
        ["Privacy or compliance lead", "Assesses personal data involved, drafts the notices, keeps the breach register, coordinates with legal"],
        ["Leadership", "Decides on notifications and signs reports"],
        ["Data owner", "Identifies who and what data is affected"],
        ["Legal and communications", "Check statements before they go out"],
        ["Vendors", "Tell the organisation promptly and help investigate"],
      ],
    ),
    tip("Print a one-page contact card with names and mobile numbers for each role, and keep copies off the systems that might be down."),

    h2("register", "The breach register"),
    p("Keep one register of **every** breach and near miss. It is your evidence, your learning tool and the basis of reports."),
    table(
      ["Field", "Example"],
      [
        ["Reference, date and time of first awareness", "BR-2027-004, 12 Jun 2027, 16:10"],
        ["Who reported it and how", "Analyst, by phone"],
        ["What happened", "Customer extract (2,300 rows: names, phone numbers) emailed to a wrong external address"],
        ["Data and people affected", "Names and phone numbers; 2,300 customers"],
        ["Containment actions and times", "Recall attempted 16:20; recipient asked in writing to delete 16:45"],
        ["Board and CERT-In notifications", "First intimation 17:30; detailed report 14 Jun; CERT-In: assessed as not applicable by the security lead"],
        ["People told, how and when", "SMS and email, 13 Jun"],
        ["Cause", "File sent from a personal address; no outbound rule for attachments with personal data"],
        ["Fixes, owners, dates", "Block such attachments; training; 30 Jun"],
        ["Closed on", "5 Jul"],
      ],
    ),
    code("text", "A message to affected people, in plain English (a made-up breach)", `Subject: Important: your information

Dear customer,

On 12 June 2027 a file containing your name and mobile number was sent by mistake
to a person outside our company. We found out the same day and have asked them in
writing to delete it. We do not know of any misuse so far.

What this may mean for you: someone could call or message you pretending to be from us.

What we are doing: we have blocked this kind of email and are checking our other files.

What you can do: do not share an OTP or PIN with anyone. If a caller says they are from us
and asks for bank details, hang up and call the number on our website.

Questions: [phone] or [email]. This message is also available in [other language].

Tara Retail Customer Data Contact`, "Have each language version ready. The privacy lead and leadership approve the text before it goes."),

    h2("drill", "Practise before it is real"),
    ol(
      "**Choose a scenario** from your own organisation: a wrong-email, a lost laptop, a vendor leak, an open storage link.",
      "**Gather the team**: security, privacy, IT, owner, leadership, communications, an analyst.",
      "**Run the clock.** Read the scenario, then add developments: *it is 5 pm and the recipient has not replied; a journalist calls.*",
      "**Ask at each step:** who calls whom, what do we write, who approves it, where is the log?",
      "**Write down what went wrong** and fix it within a month. Repeat at least once a year with a new scenario.",
    ),
    example("In a first drill, a team finds that the incident contact's phone number on the poster belongs to someone who left two years ago. Fixing it takes five minutes. Without the drill it would have cost hours in a real breach.", "What drills find"),

    exercise({
      title: "A Monday afternoon breach",
      brief: "At 16:10 on a Monday, you realise that at lunchtime you emailed a customer extract with 2,300 customers' names, phone numbers and purchase totals to an external address instead of a colleague with a similar name. The recipient's address is a free webmail account. It is after the Rules' duties came into force.",
      tasks: [
        "Is this a personal data breach? Which kind of harm is involved?",
        "List what you do in the first hour, in order.",
        "Say what the organisation must send, to whom and by when.",
        "Say what you would not do.",
      ],
      hints: [
        "You are the person who noticed. Your steps are notice, stop, report and preserve.",
        "The Board gets two reports, and the people get one message.",
      ],
      model: [
        "Yes: an accidental disclosure to an unauthorised person, so confidentiality is compromised. Phone numbers and purchase totals raise the risk of scams.",
        "(1) Write down 16:10 as the time of awareness. (2) Stop: do not send more messages about it. (3) Call the incident contact and tell them what, when, which data and how many people. (4) Try to recall the email if the system allows, and tell the team that you did. (5) Preserve the sent email and attachment, and do not delete anything. (6) Help the team list who is affected from the extract.",
        "To the Board: a first intimation without delay, with what is known, and a detailed report within 72 hours of becoming aware (by 16:10 on Thursday) unless the Board allows longer. To affected customers: a plain message without delay. CERT-In: the security lead decides whether the Directions apply.",
        "Do not delete the email to hide it, wait to see if anything happens, investigate alone, ask the recipient to resend or discuss it on a public channel. Do not hide the mistake: early reporting protects customers and you.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Which statement about the size of a breach is correct under Rule 7?",
        options: [
          "Only breaches affecting 1,000 or more people must be reported",
          "The text covers 'any' personal data breach, so the procedure should record and report every one",
          "Only hacking counts",
          "Only breaches of children's data count",
        ],
        answer: 1,
        why: "Rule 7 begins 'on becoming aware of any personal data breach'. It sets no minimum size.",
      },
      {
        q: "What must the Board receive within 72 hours of the organisation becoming aware?",
        options: [
          "Nothing, only affected people are told",
          "A detailed report with updated information, facts and reasons, mitigation, findings on cause, remedial measures and a report of what people were told",
          "A photograph of the server",
          "A fee",
        ],
        answer: 1,
        why: "Rule 7(2)(b) lists the content. A first description also goes without delay.",
      },
      {
        q: "You realise you have emailed customer data to the wrong person. What is the best first step?",
        options: [
          "Delete the sent email and hope nobody notices",
          "Write down the time, stop, and report to the incident contact at once",
          "Ask the recipient to reply with the file",
          "Wait to see whether the recipient opens it",
        ],
        answer: 1,
        why: "Notice, stop, report and preserve. Early reporting lets the team contain the damage and meet the deadlines.",
      },
      {
        q: "Why is a tabletop exercise valuable?",
        options: [
          "It replaces the procedure",
          "It tests the procedure in an hour and finds gaps, such as wrong phone numbers, before a real incident",
          "It is required to be public",
          "It trains attackers",
        ],
        answer: 1,
        why: "Drills show who does not know their role and what is missing. Fix the gaps and repeat.",
      },
      {
        q: "Which two reporting timelines might apply to one cyber incident involving personal data?",
        options: [
          "Only the DPDP timeline",
          "The DPDP Rule 7 timelines to the Board and affected people, and CERT-In's six-hour reporting for covered entities and listed incidents, so ask the security team which apply",
          "Neither",
          "Only the CERT-In timeline",
        ],
        answer: 1,
        why: "Different regimes apply in parallel. The security lead decides which cover each incident.",
      },
    ),

    takeaways(
      "A personal data breach is wider than hacking: any unauthorised processing or accidental disclosure, loss or alteration that compromises confidentiality, integrity or availability.",
      "Rule 7 has no minimum size. Tell affected people without delay, and the Board without delay and again in detail within 72 hours of becoming aware.",
      "CERT-In's Directions add a six-hour reporting duty for covered entities and listed incidents. Ask the security team which apply.",
      "As the person who notices: write down the time, stop, report at once, preserve evidence and keep it quiet.",
      "Prepare a contact card, message templates in the languages people read, a breach register and a drill each year.",
      "Reporting early is never wrong. The goal is a smaller breach and a faster fix.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection8, S.actSchedule, S.certInDirections, S.nistCsf),
  ],
};
