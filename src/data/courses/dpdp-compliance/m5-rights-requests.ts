import type { ClassifyVisual, CourseModule, DecisionVisual, SequenceVisual } from "../types";
import { h2, h3, p, ul, ol, warn, example, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHICH_RIGHT: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "access", label: "Access" },
    { id: "correct", label: "Correction / erasure" },
    { id: "grievance", label: "Grievance" },
    { id: "nominate", label: "Nomination" },
  ],
  items: [
    { text: "\"Please tell me what information you hold about me and who you have shared it with.\"", bucket: "access", why: "A request for a summary of her data, the processing and who it was shared with: the right of access (section 11)." },
    { text: "\"My date of birth is wrong in your records and my pension has been cut.\"", bucket: "correct", why: "Inaccurate data affecting a decision: correction (section 12). It may also be a grievance if the pension was wrongly cut." },
    { text: "\"I applied three months ago and nobody has answered my letters.\"", bucket: "grievance", why: "A complaint about the department's acts or omissions: grievance redress (section 13)." },
    { text: "\"My mother is unwell and cannot manage her pension. Can I deal with the department for her?\"", bucket: "nominate", why: "Nomination lets a person name someone to exercise her rights on her death or incapacity (section 14). Whether it applies to this arrangement depends on the facts: ask the CDM." },
    { text: "\"Please complete my address: the village name is missing.\"", bucket: "correct", why: "Completing incomplete data is part of the right of correction, completion and updating." },
    { text: "\"The clerk at the block office shared my details with a stranger.\"", bucket: "grievance", why: "A complaint about the department's conduct. It is also likely a personal data breach, so it must go to the breach process (Module 7) as well." },
  ],
};

const REQUEST_FLOW: SequenceVisual = {
  kind: "sequence",
  actors: [
    { id: "dp", label: "Data Principal" },
    { id: "desk", label: "Front desk" },
    { id: "co", label: "Compliance contact" },
    { id: "own", label: "Data Owner" },
    { id: "it", label: "IT" },
  ],
  scenarios: [
    {
      name: "A correction request",
      messages: [
        { from: "dp", to: "desk", label: "Says her date of birth is wrong", note: "At the counter, by email or on the helpline." },
        { from: "desk", to: "co", label: "Logs it and passes it on the same day", note: "Gives her a reference number and says when she will hear back." },
        { from: "co", to: "co", label: "Checks identity and what is asked", style: "self", note: "Asks only for what is needed to be sure it is her, such as her application number." },
        { from: "co", to: "own", label: "Sends the facts and the evidence", note: "Includes her proof of the correct date." },
        { from: "own", to: "co", label: "Approves the correction", style: "return" },
        { from: "co", to: "it", label: "Asks IT to make the change", note: "IT changes the record and notes who approved and when." },
        { from: "it", to: "co", label: "Confirms done", style: "return" },
        { from: "co", to: "dp", label: "Tells her, with the contact details", style: "return", note: "Records the dates, the decision and the reply in the requests register." },
      ],
    },
    {
      name: "A request refused in part",
      messages: [
        { from: "dp", to: "desk", label: "Asks for erasure of her scholarship record" },
        { from: "desk", to: "co", label: "Logs it and passes it on", note: "Reference number given." },
        { from: "co", to: "own", label: "Asks whether the record must be kept", note: "Checks the scheme rules and the law on retention. Notes that section 17(4) relaxes some erasure duties for State processing." },
        { from: "own", to: "co", label: "Says the record must be kept for audit", style: "return" },
        { from: "co", to: "dp", label: "Replies with the reason and her other options", style: "return", note: "Explains what is kept and why, what she can correct, and how to complain." },
      ],
    },
  ],
};

const CAN_WE_GRANT: DecisionVisual = {
  kind: "decision",
  start: "who",
  nodes: {
    who: {
      question: "Has the person's identity been confirmed using only the data you need?",
      options: [
        { label: "Yes", next: "what" },
        { label: "No", next: "verify" },
      ],
    },
    verify: {
      outcome: "Ask for the minimum needed",
      text: "Ask for the application number or a detail only she would know. Do not ask for new documents you do not need. Never act on a request when you doubt who sent it.",
      tone: "primary",
    },
    what: {
      question: "What does she ask for?",
      options: [
        { label: "To see her data", next: "access" },
        { label: "To correct or complete it", next: "correct" },
        { label: "To erase it", next: "erase" },
      ],
    },
    access: {
      outcome: "Give a summary of her data and its processing",
      text: "Include a summary of her personal data, the processing done, and the names of the other bodies it was shared with, with a description of the data. Use the register to find it. Check section 11 for the limited exception for sharing with bodies investigating offences.",
      tone: "success",
    },
    correct: {
      outcome: "Correct it, with the owner's approval and evidence",
      text: "Correct inaccurate or misleading data and complete or update it. Record who approved, what changed and when. Section 12(2) does not apply to State processing that makes no decision affecting her, so check whether a decision is involved.",
      tone: "success",
    },
    erase: {
      question: "Is the processing by the State, or is the record needed for the purpose or by a law?",
      options: [
        { label: "Yes", next: "refuse" },
        { label: "No", next: "do" },
      ],
    },
    refuse: {
      outcome: "Explain why it is kept, in writing",
      text: "Section 17(4) says section 12(3) does not apply to State processing, and the Act in any case allows retention needed for the purpose or by law. Give the reason, say what she can correct, and tell her how to complain.",
      tone: "danger",
    },
    do: {
      outcome: "Erase it, and tell her",
      text: "Erase the data, make processors erase it, and record the date. Keep only what the law requires, for the period it requires.",
      tone: "success",
    },
  },
};

export const m5: CourseModule = {
  slug: "rights-requests",
  number: 5,
  title: "Data Principal rights and requests",
  summary: "How people exercise their rights of access, correction, erasure, grievance and nomination, and how to build a request process that responds on time and keeps the record.",
  minutes: 32,
  blocks: [
    h2("why", "Rights only matter if someone answers"),
    p("The Act gives a person whose data a department holds a short list of rights. A right on paper is worth nothing if a woman asks at a block office and the clerk does not know whom to tell. Your ToR asks you to *assist departments in managing Data Principal requests, including access, correction, erasure, grievance redressal and withdrawal of consent*, and to keep records."),
    p("This module covers what each right means for a State department and how to build the process behind it."),

    h2("rights", "The four rights"),
    table(
      ["Right", "What the Act says", "What it means in practice"],
      [
        ["Access (section 11)", "On request to a fiduciary she gave consent to, a person can get a summary of her personal data and the processing done on it, and the names of other fiduciaries and processors it was shared with, with a description of the data", "Be able to say what you hold on her, what you did with it and who received it. The register makes this possible"],
        ["Correction, completion, updating, erasure (section 12)", "She can have inaccurate or misleading data corrected, incomplete data completed and data updated; and, in some cases, erased", "Correct wrong data with the owner's approval. Erasure is limited where retention is needed for the purpose or by law"],
        ["Grievance redress (section 13)", "She can use the department's readily available grievance mechanism, and it must respond within the prescribed period. She must exhaust it before going to the Board", "A working complaints route, and a published time, no more than 90 days under Rule 14(3)"],
        ["Nomination (section 14)", "She can nominate someone to exercise her rights if she dies or becomes unable to", "Be able to receive and record a nomination and deal with the nominee"],
      ],
      "From the Act as read for this course. Rules 9 and 14 add how the rights are published and exercised.",
    ),
    p("Section 15 adds **duties** for the person: not to impersonate anyone, not to hide material facts when giving data for State documents, not to file false or frivolous complaints, and to give only verifiably true information when asking for correction or erasure."),
    h3("What State processing changes"),
    ul(
      "**Erasure is limited.** Section 17(4) says that for State processing, the duty to erase when the purpose is served (section 8(7)) and the right to ask for erasure (section 12(3)) do not apply.",
      "**Correction still matters.** Section 12(2) does not apply where the processing does not involve a decision that affects the person. A benefit decision does, so correction rights remain very real for scholarships and pensions.",
      "**Access, grievance and nomination continue.** The Act relaxes the State's duties in specific places only.",
    ),
    warn("The Act frames access and correction around a fiduciary to whom the person has given consent, including voluntary provision. How far they reach processing under 7(b) without consent is a legal point for the CDM. Until it is settled, a department should answer beneficiaries' requests for their own records and corrections willingly and keep the grievance route open.", "Take this point to the legal adviser"),

    h2("which", "Which right is it?"),
    p("Requests rarely arrive labelled. A woman says *my pension was cut and nobody listens.* Your first skill is naming what is being asked."),
    visual(
      "Name the right",
      "Place each request under the right it uses. After each answer you see why.",
      WHICH_RIGHT,
      "A single message can use several rights, and some requests are really breach reports. Read each one for the facts, not the label.",
    ),

    h2("process", "Building the request process"),
    p("A small, clear process works better than a large one. Seven steps cover it."),
    ol(
      "**Publish the route.** Rule 14(1) asks the fiduciary to publish how to make a request and what details are needed to identify the person. Put it on the website, the notice and a counter poster.",
      "**Receive through every channel.** Counter, letter, email, helpline and portal. Give each request a reference number the same day.",
      "**Check who is asking**, using the least data needed. Do not ask for new documents you will not use.",
      "**Find the data** with the processing register and, if needed, the Data Steward's inventory.",
      "**Decide with the owner.** Grant, grant in part, or refuse with reasons. Do not decide alone.",
      "**Reply in writing**, in the person's language, with the **contact details** (Rule 9 asks for them in every reply to a rights request) and how to complain.",
      "**Record and close.** Dates, decision, reasons, who approved, who did the work.",
    ),
    visual(
      "Two requests, step by step",
      "Choose a scenario, then step through who does what.",
      REQUEST_FLOW,
      "Notice that the front desk never decides, the owner decides and IT changes the record. The compliance contact keeps the thread and the record.",
    ),
    visual(
      "Can we grant it?",
      "Answer each question to see what to do next.",
      CAN_WE_GRANT,
      "Most requests end in a clear action. Where you must refuse, a reason and a next step reduce complaints.",
    ),
    h3("Timing"),
    p("The Rules say that the published **grievance** response period must be a reasonable period **not exceeding ninety days**. The Rules as read for this course do not fix a deadline for access or correction requests. Do not treat 90 days as the target. Set a shorter internal standard, for example an acknowledgement within three working days and a substantive reply within 30, and confirm it with the CDM. People forget a department that takes three months."),
    h3("Identity and abuse"),
    ul(
      "**Impersonation is real.** Someone may ask for a neighbour's records. Confirm identity before sharing anything.",
      "**Do not collect more to verify.** Verification should not become a new data collection.",
      "**Frivolous or repeated requests** are possible, and the Act places a duty on the person not to file false or frivolous complaints. Record the pattern, and take it to the CDM rather than refusing on your own.",
    ),

    h2("register", "The requests register"),
    table(
      ["Field", "Example"],
      [
        ["Reference and date received", "DPR-2027-014, 3 Jun 2027"],
        ["Channel", "Counter, Block office"],
        ["Right invoked", "Correction"],
        ["Requester and identity check", "Application RS-0099231; confirmed by application number"],
        ["Data and owner", "Pension record, Assistant Director"],
        ["Decision, reasons, approver", "Granted; birth certificate seen; approved by Mrs Hazarika"],
        ["Response sent and date", "10 Jun 2027, in Assamese, with contact details"],
        ["Time taken", "7 days"],
        ["Follow-up", "Check pension recalculated"],
      ],
    ),
    p("Each month, count requests by right, average time taken, refusals with reasons and any over your internal limit. These go into the report in Module 8."),
    code("text", "A reply that says no, kindly", `Reference: DPR-2027-021

Dear Ms Devi,

Thank you for your request of 3 June to delete your pension record.

We are not able to delete it at this time. The record is needed to pay your pension
and to meet the scheme's audit rules. We keep it only for those purposes.

You can ask us to correct anything that is wrong, and we will check it with you.
If you are not happy with this reply, you can complain to our Pension Data Contact
at pension-data@[department].gov.in or [phone]. If we cannot resolve it, you may
complain to the Data Protection Board of India.

Yours sincerely,
Pension Data Contact`, "The tone matters. Say what you can do, not only what you cannot."),

    h2("others", "Where other laws meet DPDP"),
    p("Requests for a person's own records sometimes arrive as a **Right to Information** request. The DPDP Act amended section 8(1)(j) of the RTI Act, which deals with personal information. How that affects a department's replies is a point to take to the CDM's legal adviser before any department changes how it answers RTI applications. Do not guess."),
    example("A pensioner writes: *Under RTI, tell me who got my pension file.* The same letter is partly an access request about her own data, partly an RTI application. The compliance contact logs both, tells the PIO, and replies on each track within its own time limit, instead of letting one swallow the other.", "One letter, two tracks"),

    exercise({
      title: "Handle three requests",
      brief: "In one week, three messages reach the (fictional) Department of Social Welfare. (1) A man writes: \"My name is spelled wrongly on my pension card, so the bank rejects the payment.\" (2) A woman asks: \"Please delete all my information, I do not want to be on your list.\" She receives a widow pension. (3) A stranger writes by email: \"Please send me the address and bank details of Mrs R. Devi, I am her cousin.\"",
      tasks: [
        "Say which right, if any, each request involves.",
        "For each, say what you would do and in what order.",
        "Write the opening of the reply for request 2.",
      ],
      hints: [
        "Think about who is asking and whether identity is confirmed.",
        "Remember section 17(4) for State processing, and that a pension is a benefit decision.",
      ],
      model: [
        "(1) Correction. (2) Erasure request (and possibly withdrawal, if she thinks she consented). (3) Not a right of the sender: he is not the Data Principal. It may be a social-engineering attempt.",
        "(1) Log, confirm identity, ask for proof of the correct spelling, get owner approval, ask IT to correct it and tell the bank. (2) Log, find the record, check retention rules and section 17(4). Explain why the record is kept to pay the pension, offer correction and the grievance route, and ask whether she wants to stop the pension: if she does, the owner decides that. (3) Do not share anything. Reply that the department cannot give personal details to anyone but the person, and log it as a possible breach attempt to the Compliance and Security leads.",
        "Reply 2: *Dear Mrs Gogoi, thank you for writing. We cannot delete your pension record while you receive the pension, because we need it to pay you and to meet audit rules. We keep it only for those purposes. If you no longer want the pension, please tell us and we will explain what happens. You may also ask us to correct anything wrong. Contact: [role, email, phone].*",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A pensioner asks for her record to be erased. What should the compliance contact do first?",
        options: [
          "Erase it at once",
          "Log it, check retention rules and section 17(4) with the owner, then reply in writing with reasons and her other options",
          "Ignore it",
          "Tell her to file an RTI",
        ],
        answer: 1,
        why: "For State processing, the erasure duties are relaxed and the record may be needed for the benefit and audit. Explain it kindly in writing.",
      },
      {
        q: "What does the Rule say about how long a department's grievance process may take?",
        options: [
          "Exactly 30 days",
          "The department must publish a reasonable period not exceeding 90 days",
          "No limit",
          "Seven days",
        ],
        answer: 1,
        why: "Rule 14(3) asks for a published response time, not exceeding ninety days. A shorter internal standard serves people better.",
      },
      {
        q: "A stranger emails asking for Mrs Devi's bank details. What is right?",
        options: [
          "Send them, since he says he is a cousin",
          "Refuse to share, explain that details go only to the person, and log it as a possible attempt to the compliance and security leads",
          "Send half the details",
          "Call him and ask for money",
        ],
        answer: 1,
        why: "Rights belong to the Data Principal. Impersonation is a real risk, and the department must not disclose to someone unverified.",
      },
      {
        q: "What must a reply to a rights request include, under Rule 9?",
        options: [
          "The Secretary's phone number",
          "The business contact information of the person who can answer questions about the processing",
          "A copy of the Act",
          "A fee notice",
        ],
        answer: 1,
        why: "Rule 9 asks the fiduciary to mention its contact in every response to a rights request, as well as publishing it prominently.",
      },
      {
        q: "A woman says her date of birth is wrong and her pension was cut because of it. Which rights are involved?",
        options: [
          "None",
          "Correction (section 12), and possibly a grievance (section 13), because inaccurate data led to a decision",
          "Only nomination",
          "Only access",
        ],
        answer: 1,
        why: "The data is inaccurate and a benefit decision depends on it. Correct it, and treat the complaint as a grievance if she is unhappy.",
      },
    ),

    takeaways(
      "The Act gives four rights: access, correction and erasure, grievance redress, and nomination. State processing relaxes some erasure duties but correction still matters.",
      "Publish how to make a request, receive it through every channel, confirm identity with minimum data, find the data, decide with the owner, reply with contact details, and record.",
      "A published grievance period must not exceed 90 days. Set a shorter internal standard for all rights and confirm it with the CDM.",
      "Never share a person's data with someone else. Treat impersonation as a possible breach attempt.",
      "Refuse kindly: give the reason, what the person can do, and how to complain.",
      "Take the reach of access and correction under 7(b), and the RTI interplay, to the CDM's legal adviser.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection8, S.actSection17, S.rulesSummary),
  ],
};
