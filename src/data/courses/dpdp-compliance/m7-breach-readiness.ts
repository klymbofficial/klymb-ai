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
    { text: "A clerk emails the pension spreadsheet to the wrong external address", bucket: "yes", why: "Accidental disclosure of personal data to an unauthorised person: it compromises confidentiality." },
    { text: "A laptop with unencrypted beneficiary files is stolen from a car", bucket: "yes", why: "Loss of control of personal data, with exposure likely. Treat it as a breach until shown otherwise." },
    { text: "Ransomware locks the scholarship portal's database", bucket: "yes", why: "Loss of access compromises availability, and the attackers may also have copied data." },
    { text: "The department's website goes down for an hour during maintenance, with no data exposed", bucket: "no", why: "A planned outage with no loss of access to personal data beyond what was announced and no compromise of it is not a personal data breach." },
    { text: "A vendor says an old test database with real records was left open on the internet for a week", bucket: "maybe", why: "Possible exposure to unauthorised access. Find out whether anyone accessed it, and treat it as a breach until the logs show otherwise." },
    { text: "An officer opens a beneficiary's record out of curiosity, with no work reason", bucket: "yes", why: "Unauthorised processing of personal data. It also shows an access-control and discipline problem." },
    { text: "A published district report contains only totals, none under 5", bucket: "no", why: "Aggregated figures with no individual identified are not personal data." },
  ],
};

const FIRST_72: FlowVisual = {
  kind: "flow",
  stateTitle: "Clock and status",
  steps: [
    { label: "Hour 0: someone becomes aware", detail: "A clerk, a vendor or a citizen tells someone. Write down the time. This starts the clock for the Board's 72-hour report.", state: { Clock: "0 h", Board: "Not yet told", People: "Not yet told" }, tone: "danger" },
    { label: "Hour 0–1: raise the alarm", detail: "Call the incident contact. Do not wait to be sure. Tell the DDO, the departmental CISO and the CDM compliance and security leads.", state: { Clock: "≤ 1 h", Board: "Not yet told", People: "Not yet told" }, tone: "primary" },
    { label: "Hour 1–4: contain", detail: "Stop the leak: recall the email, block the account, pull the system, secure the device, ask the recipient in writing to delete. Preserve logs, and do not wipe anything.", state: { Clock: "≤ 4 h", Board: "Not yet told", People: "Not yet told" }, tone: "primary" },
    { label: "Without delay: first intimation to the Board", detail: "Rule 7(2)(a): a description of the breach, its nature, extent, timing, location and likely impact. Send what you know. Do not wait for the full picture.", state: { Clock: "As soon as possible", Board: "Initial intimation sent", People: "Being prepared" }, tone: "primary" },
    { label: "Without delay: tell affected people", detail: "Rule 7(1): in clear, plain language, say what happened, what it may mean for them, what is being done, what they can do to protect themselves and whom to contact.", state: { Clock: "As soon as possible", Board: "Initial intimation sent", People: "Informed" }, tone: "primary" },
    { label: "Within 72 hours: detailed report to the Board", detail: "Rule 7(2)(b): updated details, the broad facts and reasons, mitigation, findings on who caused it, remedial steps and a report of what was told to the people. A longer period is possible only if the Board allows it on a written request.", state: { Clock: "≤ 72 h", Board: "Detailed report sent", People: "Informed" }, tone: "success" },
    { label: "Afterwards: learn", detail: "Find the root cause, fix it, update the SOP and the register, and brief staff. A breach that teaches nothing will happen again.", state: { Clock: "Weeks", Board: "Report filed", People: "Informed" }, tone: "success" },
  ],
};

export const m7: CourseModule = {
  slug: "breach-readiness",
  number: 7,
  title: "Personal data breach readiness",
  summary: "What counts as a breach, what Rule 7 requires and by when, and how to build the procedure, register and drills that make a department ready.",
  minutes: 32,
  blocks: [
    h2("why", "The breach will come at a bad time"),
    p("Departments hold names, bank accounts and health details of thousands of people, handled by hundreds of staff and several vendors. Sooner or later something goes wrong: an email to the wrong person, a lost laptop, a misconfigured server. What matters is whether someone knows, within minutes, whom to call and what to do next."),
    p("Your ToR asks you to coordinate *privacy incident and personal data breach preparedness across departments*, to support investigation, escalation and reporting, to maintain **breach registers** and to help build incident response and recovery processes. The Security Officer leads the technical response. You lead the legal, reporting and people side, and the two of you meet in the first hour."),
    warn("The breach duties in Rules 7 and 8 come into force about 13 May 2027. Failure to notify a breach carries a penalty of up to ₹200 crore under the Act's Schedule, and failure to keep reasonable security safeguards up to ₹250 crore. Use the time before May to build the procedure and run drills.", "The dates and the stakes"),

    h2("what", "What counts as a breach"),
    p("The Act defines a **personal data breach** as any **unauthorised processing, or accidental disclosure, acquisition, sharing, use, alteration, destruction or loss of access to personal data, that compromises its confidentiality, integrity or availability.**"),
    p("Notice how wide that is. It is not only hacking. It includes mistakes, losses and misuse by insiders, and it covers three kinds of harm:"),
    ul(
      "**Confidentiality**: someone who should not see the data does.",
      "**Integrity**: data is altered without authority, such as pension amounts changed.",
      "**Availability**: the department cannot reach its own data, as in ransomware.",
    ),
    visual(
      "Is it a personal data breach?",
      "Place each event. After each answer you see why.",
      IS_BREACH,
      "When you are not sure, treat it as a breach, contain it and investigate. It is easier to close an incident than to explain why you waited.",
    ),
    note("**There is no minimum size.** Rule 7 says that on becoming aware of **any** personal data breach, the fiduciary must intimate the Board and each affected person. The text does not carve out small or low-impact breaches. Do not build a procedure that decides whether to report based on how serious it seems. Build one that records and reports every breach."),

    h2("law", "What Rule 7 requires"),
    p("Two sets of duties start when the department **becomes aware**."),
    h3("To each affected person, without delay"),
    p("Through her user account or any mode of communication she has registered with the department, in a concise, clear and plain manner:"),
    ol(
      "a description of the breach: its nature, extent and when it happened;",
      "the consequences likely to arise for her;",
      "what the department has done and is doing to reduce the risk;",
      "the safety steps she can take to protect herself; and",
      "business contact information of a person who can answer her questions.",
    ),
    h3("To the Data Protection Board"),
    ol(
      "**Without delay:** a description of the breach, including its nature, extent, timing, location and likely impact.",
      "**Within 72 hours of becoming aware** (or longer if the Board allows it on a written request): updated and detailed information; the broad facts, events, circumstances and reasons; measures implemented or proposed to reduce risk; any findings on the person who caused it; remedial measures to prevent recurrence; and a report on the intimations given to the affected people.",
    ),
    warn("The Rules say 'on becoming aware'. In practice, the clock starts when anyone in the department, or a processor, knows enough to suspect a breach, not when the DDO reads the report. Teach staff to raise the alarm at once, and record the time of first awareness.", "When does the clock start?"),
    p("**A separate duty exists.** National cyber-incident reporting rules of CERT-In ask for certain cyber incidents to be reported within a short, fixed period. These sit alongside DPDP. Ask the departmental CISO and the Security Officer which apply to each system, so that one incident is reported to each body on its own timeline."),

    h2("cycle", "The first 72 hours"),
    visual(
      "From discovery to report",
      "Press Start, or click a step. The panel shows the clock and what has been told to whom.",
      FIRST_72,
      "Two reports go out early: a first intimation without delay, and a detailed report within 72 hours. Do not wait to know everything before sending the first.",
    ),

    h2("who", "Who does what"),
    table(
      ["Role", "In a breach"],
      [
        ["Anyone who notices", "Report it at once to the incident contact. Do not investigate alone or delete anything"],
        ["Incident contact", "A named person or mailbox, staffed in office hours with a plan for out of hours, who starts the log and calls the team"],
        ["Departmental CISO and Security Officer", "Lead technical containment and evidence preservation, and handle any CERT-In reporting"],
        ["Compliance Officer (you)", "Assess whether personal data is involved, draft the notices, keep the breach register and the timeline, coordinate with the legal adviser"],
        ["DDO", "Decides, with advice, on what is sent to the Board and to people. Signs the reports"],
        ["Data Owner", "Identifies who and what data is affected"],
        ["Legal adviser and communications", "Check statements before they go out"],
        ["Vendor", "Must tell the department promptly and help investigate"],
      ],
    ),
    tip("Print a one-page contact card with names and mobile numbers for each role, and keep copies off the system that might be down. A phone number you cannot find during an outage is no use."),

    h2("register", "The breach register"),
    p("Keep one register of **every** breach and near miss. It is your evidence, your learning tool and the basis for reports."),
    table(
      ["Field", "Example"],
      [
        ["Reference, date and time of first awareness", "BR-2027-004, 12 Jun 2027, 16:10"],
        ["Who reported it and how", "District clerk, by phone"],
        ["What happened", "Pension Excel file (2,300 widows: names, accounts) emailed to a wrong external address"],
        ["Data and people affected", "Names, bank accounts; 2,300 pensioners"],
        ["Containment actions and times", "Recall tried 16:20; recipient asked in writing to delete 16:45"],
        ["Board: first intimation and 72-hour report", "Sent 17:30 on the same day; detailed report 14 Jun"],
        ["People told: how and when", "SMS and letter in Assamese, 13 Jun"],
        ["Cause", "File sent from a personal address; no email rule"],
        ["Fixes and owners", "Block external email of attachments with account data; training; due 30 Jun"],
        ["Closed on", "5 Jul"],
      ],
    ),

    h2("write", "Writing the messages"),
    p("Prepare **templates** before you need them. Under pressure, a half-finished template is better than a blank page."),
    code("text", "A message to affected people, in plain English (a made-up breach)", `Subject: Important: your pension information

Dear pension holder,

On 12 June 2027 a file containing your name and bank account number was sent by
mistake to a person outside our department. We found out the same day and are working
to get it deleted. We do not know of any misuse so far.

What this may mean for you: someone could try to use your bank details to
contact you pretending to be from the bank or the department.

What we are doing: we asked the person to delete the file, we have blocked this
kind of email, and we are checking with the bank.

What you can do: do not share your OTP or PIN with anyone. If a caller asks for bank
details, hang up and call the number on your passbook. Tell your bank if you
see anything unusual.

Questions: call [number] or write to [email]. This message is also available in Assamese.

Pension Data Contact`, "Have both language versions ready, and have the legal adviser and the DDO approve the text before it is sent."),
    ul(
      "**Say what happened, plainly.** No jargon, no false comfort.",
      "**Tell people what to do.** A message with no action leaves people frightened.",
      "**Give a real contact.** A number someone answers.",
      "**Do not blame** the officer in the message.",
    ),

    h2("drill", "Practise before it is real"),
    p("A procedure nobody has practised fails in the first hour. A **tabletop exercise** costs an hour and shows the gaps."),
    ol(
      "**Choose a scenario** from your own department: a wrong-email, a lost laptop, a vendor leak.",
      "**Gather the team**: DDO, CISO, IT, Data Owner, communications, compliance.",
      "**Run the clock.** Read the scenario, then add developments at set times: *it is 5 pm and the recipient has not replied; a journalist calls.*",
      "**Ask at each step:** who calls whom, what do we write, who approves it, where is the log?",
      "**Write down what went wrong** and fix it within a month. Repeat at least once a year, with a different scenario each time.",
    ),
    example("In a first drill, a department finds that the incident contact's phone number on the poster is the number of an officer who retired two years ago. It takes five minutes to fix, and without the drill it would have cost hours in a real breach.", "What drills find"),
    h3("Logs: you cannot investigate what you did not keep"),
    p("Rule 6 asks fiduciaries to keep logs and personal data for **one year**, to detect unauthorised access, investigate and prevent recurrence. Ask IT and the Security Officer whether logs are kept, how long and where. A breach investigation without logs rarely finds the cause."),

    exercise({
      title: "A Monday afternoon breach",
      brief: "At 16:10 on a Monday, a district clerk tells you that at lunchtime she emailed the monthly pension Excel file, with 2,300 widows' names, ages and bank account numbers, to an external address by mistake instead of the Treasury. She noticed when the Treasury asked where it was. The recipient's address is a free webmail account. The date is after the Rules' duties came into force.",
      tasks: [
        "Is this a personal data breach? Which kinds of harm are involved?",
        "List the first five actions in the first hour, in order.",
        "Say what you must send, to whom and by when.",
        "Write two lines of the message to the widows.",
      ],
      hints: [
        "Count from when the clerk noticed, but note that the email went out earlier.",
        "The Board gets two reports. The people get one message, without delay.",
      ],
      model: [
        "Yes: accidental disclosure of personal data to an unauthorised person, so confidentiality is compromised. The bank account details raise the risk of fraud.",
        "(1) Write down the time of awareness (16:10) and open a breach log. (2) Call the departmental CISO, the DDO and the CDM compliance and security leads. (3) Ask the clerk to try to recall the message and not to delete anything. (4) Write to the recipient, asking them to delete the file and confirm in writing, and ask IT to check whether the file was opened. (5) Warn the bank to watch for unusual activity on those accounts.",
        "To the Board: a first intimation without delay, with what you know (nature, extent, timing, location, likely impact), and a detailed report within 72 hours of becoming aware (by 16:10 on Thursday), covering the facts, causes, mitigation, remedial steps and what was told to the pensioners. To the widows: a plain message without delay, through the contact details the department holds.",
        "*A file with your name and bank account number was sent by mistake to a person outside our department. We are working to have it deleted, and you should never share an OTP or PIN with anyone who calls you.*",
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
        why: "Rule 7 begins 'on becoming aware of any personal data breach'. It sets no minimum size, so procedures should not rely on a threshold.",
      },
      {
        q: "What must the Board receive within 72 hours of the department becoming aware?",
        options: [
          "Nothing, only people are told",
          "A detailed report: updated information, facts and reasons, mitigation, findings on who caused it, remedial measures and a report on the intimations to people",
          "A photograph of the server",
          "A fee",
        ],
        answer: 1,
        why: "Rule 7(2)(b) lists the content. A first description goes without delay, and the detailed report within 72 hours unless the Board allows longer.",
      },
      {
        q: "An officer is not sure whether something is a breach. What should the procedure say?",
        options: [
          "Wait until it is confirmed",
          "Raise the alarm at once, contain it, and investigate: it is easier to close an incident than to explain a delay",
          "Delete the evidence",
          "Ask the vendor to decide",
        ],
        answer: 1,
        why: "The clock starts on becoming aware. Uncertainty is a reason to start, not to wait.",
      },
      {
        q: "Why is a tabletop exercise valuable?",
        options: [
          "It replaces the procedure",
          "It tests the procedure in an hour and finds gaps, such as wrong phone numbers, before a real incident",
          "It is required to be public",
          "It trains hackers",
        ],
        answer: 1,
        why: "Drills show who does not know their role and what is missing. Fix the gaps and repeat.",
      },
      {
        q: "What should a message to affected people always include?",
        options: [
          "A statement that nothing can go wrong",
          "What happened, what it may mean for them, what is being done, what they can do and a real contact",
          "The officer's name and blame",
          "Only an apology",
        ],
        answer: 1,
        why: "Rule 7(1) lists these elements. A clear message with actions and a contact helps people protect themselves.",
      },
    ),

    takeaways(
      "A personal data breach is wider than hacking: any unauthorised processing or accidental disclosure, loss or alteration that compromises confidentiality, integrity or availability.",
      "Rule 7 has no minimum size. Record and report every breach.",
      "Tell affected people without delay, and tell the Board without delay and again in detail within 72 hours of becoming aware.",
      "Record the time of first awareness, raise the alarm at once, contain, preserve logs, then notify.",
      "Prepare contact cards, message templates in English and Assamese, a breach register and a drill each year.",
      "The Security Officer leads technical response and CERT-In reporting. You lead the legal, reporting and people side. Plan together.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection8, S.actSchedule, S.rulesSummary),
  ],
};
