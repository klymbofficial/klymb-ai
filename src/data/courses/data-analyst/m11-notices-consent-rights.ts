import type { ClassifyVisual, CourseModule, SequenceVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const NOTICE_CHECK: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "fix", label: "Fix it" },
    { id: "fine", label: "Fine" },
  ],
  items: [
    { text: "A pre-ticked box reading \"I agree to receive offers\"", bucket: "fix", why: "Consent needs a clear affirmative action by the person. A pre-ticked box is not one." },
    { text: "Purpose: \"for business purposes\"", bucket: "fix", why: "Too vague to be specific and informed. Say what the data is used for, such as \"to send you vouchers and tell you about offers\"." },
    { text: "A separate, unticked box for the SMS newsletter, apart from the loyalty form", bucket: "fine", why: "A separate, optional choice for a separate purpose. This is how consent should be asked." },
    { text: "A notice only in English on a form used where most customers read another language", bucket: "fix", why: "The Act gives the person the option to read the notice in English or an Eighth Schedule language." },
    { text: "The contact for questions is a team mailbox that is checked daily, shown on the form and website", bucket: "fine", why: "A published contact that someone answers meets the point of the contact duty." },
    { text: "\"To withdraw consent, send a registered letter to head office.\"", bucket: "fix", why: "Withdrawal must be as easy as giving consent. A tick should be matched by a click or short message." },
    { text: "The notice lists each kind of personal data and says what each is used for", bucket: "fine", why: "Rule 3 asks for an itemised description of the data and the specified purpose." },
  ],
};

const REQUEST_FLOW: SequenceVisual = {
  kind: "sequence",
  actors: [
    { id: "dp", label: "Customer" },
    { id: "desk", label: "Front desk" },
    { id: "pc", label: "Privacy contact" },
    { id: "own", label: "Data owner" },
    { id: "an", label: "Analyst" },
  ],
  scenarios: [
    {
      name: "A correction request",
      messages: [
        { from: "dp", to: "desk", label: "Says her date of birth is wrong", note: "By email, at the counter or on the helpline." },
        { from: "desk", to: "pc", label: "Logs it and passes it on the same day", note: "Gives her a reference number and says when she will hear back." },
        { from: "pc", to: "pc", label: "Checks identity and what is asked", style: "self", note: "Asks only for what is needed to be sure it is her." },
        { from: "pc", to: "an", label: "Asks where her data sits", note: "The analyst uses the register and inventory to list every dataset and copy." },
        { from: "an", to: "pc", label: "Lists the places", style: "return" },
        { from: "pc", to: "own", label: "Sends the facts and evidence" },
        { from: "own", to: "pc", label: "Approves the correction", style: "return" },
        { from: "pc", to: "dp", label: "Replies, with contact details", style: "return", note: "Records dates, decision and reply in the requests register. IT makes the change in the live systems." },
      ],
    },
  ],
};

export const m11: CourseModule = {
  slug: "notices-consent-rights",
  number: 11,
  title: "Notices, consent and people's rights",
  summary: "How to write a notice people understand, ask for consent properly, produce a tested translation, and support the process behind access, correction, erasure, grievance and nomination.",
  minutes: 30,
  blocks: [
    h2("why", "The notice is the first conversation"),
    p("Most people meet an organisation's data practices through one form or screen. The **notice** is where the organisation says what it takes, why, and what the person can do about it. A good one builds trust and cuts complaints. A bad one is the first exhibit in a dispute."),
    p("Analysts rarely write the final notice, but you use the data it covers, you find the data when a person asks about it, and you are often the person who notices that a new analysis does not match what the notice promised. This module explains what the law asks for and the part you play."),

    h2("law", "What the law asks for"),
    table(
      ["Provision", "What it requires"],
      [
        ["Section 5 (notice)", "Each consent request must be accompanied or preceded by a notice that says what personal data is collected and why, how the person can exercise her rights and withdraw consent, and how to complain to the Board. She must be able to read it in English or any language in the Eighth Schedule"],
        ["Rule 3 (form of the notice)", "The notice must stand on its own, in clear and plain language, with an itemised description of the data and the specified purpose, a description of what it enables, a link to the website or app and the means to withdraw consent as easily as it was given, to exercise rights and to complain to the Board"],
        ["Section 6(3) and Rule 9 (contact)", "Consent requests must carry contact details of a person who can answer questions. The contact must be published prominently and mentioned in every reply to a rights request"],
      ],
      "From the Act and the Gazette text of the Rules as read for this course. Rule 3 comes into force about mid-May 2027.",
    ),
    note("Where an organisation processes data on a legitimate use such as State benefits, it still gives people information: the Rules' Second Schedule asks for an intimation with a contact and how to use rights. Do not describe the basis wrongly. If consent is not the basis, do not ask people to 'consent'."),

    h2("anatomy", "Anatomy of a good notice"),
    table(
      ["Part", "What to write"],
      [
        ["Who we are", "The organisation and the service"],
        ["What we collect", "An itemised list: name each item, not 'personal details'"],
        ["Why", "The purpose, in one sentence per purpose, saying what the person gets"],
        ["Who sees it", "Which teams, vendors or partners, in plain terms"],
        ["How long", "How long it is kept, where known"],
        ["Your choices", "How to withdraw consent, access, correct or complain: one route each, as easy as giving data"],
        ["Who to ask", "A contact: role, email, phone, address"],
      ],
    ),
    code("text", "A short notice, in plain English (a made-up loyalty scheme)", `TARA RETAIL LOYALTY: HOW WE USE YOUR INFORMATION   (Version 2.0, 15 Jan 2027)

We collect your information to run your loyalty membership and to send you
the vouchers and offers you chose to receive.

What we collect
- Name, mobile number, email and date of birth
- What you buy, so we can give you vouchers

Why
- To manage your membership and send vouchers.
- To send offers by SMS or email, only if you tick the box below.

Who sees it
- Our loyalty team.
- Our SMS company, under a contract that requires it to keep your information safe.

How long we keep it
- While you are a member and for [period] afterwards.

Your choices
- To see or correct your information, to stop offers or to make a complaint,
  contact the address below. To stop SMS offers, reply STOP.
- If you are not satisfied, you may complain to the Data Protection Board of India.

[ ] I would like to receive offers by SMS and email.   (not ticked by default)

Contact: Loyalty Data Contact, loyalty-data@tararetail.example, [phone]
This notice is also available in [other language].`, "The retention period, the basis statement and the language options must be checked with the privacy lead before use."),
    ul(
      "**Layer it.** A short notice with three or four lines, and a full version one click away.",
      "**Cover every channel:** paper form, app, website, counter poster, helpline script, SMS line with a link.",
      "**Test on a stranger.** If she cannot say what is collected and why after one reading, rewrite.",
    ),

    h2("consent", "Asking for consent properly"),
    ul(
      "**One consent per purpose**, each a separate, optional, unticked choice.",
      "**No bundling.** Do not make a service depend on agreeing to an unrelated use.",
      "**Only the data necessary** for the purpose.",
      "**Easy withdrawal** through a channel as easy as the one used to give it.",
      "**Keep the record**: the notice version shown, what the person did and when.",
    ),
    visual(
      "Fix it or fine?",
      "Place each item. After each answer you see why.",
      NOTICE_CHECK,
      "Nearly every failure is vagueness or making the person's choice hard. Both undermine consent being free and informed.",
    ),
    h3("Language"),
    p("The Eighth Schedule lists 22 languages, including Assamese, Bengali, Bodo, Hindi, Tamil and others. Offer the languages your people read. A good process: write plain English first, have a qualified translator produce the other language, have a second person translate it back to check the meaning, test it with five real readers, and publish all versions together with the same version number. If the versions differ in meaning, a person who reads only one is not informed."),
    warn("Do not rely on machine translation alone for a notice or consent form. A mistranslated word, such as 'consent' for 'permission to share', can change what a person thinks she is agreeing to.", "Check the translation"),

    h2("rights", "The rights people have"),
    table(
      ["Right", "What the Act says", "What it means for you"],
      [
        ["Access (section 11)", "A person can ask a fiduciary she gave consent to for a summary of her data and the processing, and who it was shared with", "You can list where her data sits, from the register and inventory"],
        ["Correction, completion, updating, erasure (section 12)", "She can have inaccurate or misleading data corrected, incomplete data completed and data updated, and in some cases erased", "Corrections change the live source, not your copy. Your copies must be updated or refreshed"],
        ["Grievance (section 13)", "She can use the organisation's grievance mechanism, which must respond within the period it publishes; she must use it before going to the Board", "A route and a response time must exist; the Rules say the published period may not exceed 90 days"],
        ["Nomination (section 14)", "She can nominate someone to exercise her rights if she dies or is incapacitated", "Be able to record a nomination"],
      ],
    ),
    p("For State processing, section 17(4) relaxes some erasure duties, but correction still matters because benefit decisions depend on accurate data."),
    h3("The process behind it"),
    ol(
      "**Publish the route** and the details needed to identify a person.",
      "**Receive through every channel** and log with a reference number the same day.",
      "**Check identity** with the least data needed.",
      "**Find the data.** This is where the inventory and register from Module 2 pay off.",
      "**Decide with the owner**: grant, grant in part, or refuse with reasons.",
      "**Reply in writing, in the person's language, with the contact details**, and how to complain.",
      "**Record and close.**",
    ),
    visual(
      "A correction request, step by step",
      "Press through the scenario to see who does what.",
      REQUEST_FLOW,
      "The front desk never decides, the owner decides and IT changes the live record. The analyst's part is quickly finding every place the data sits.",
    ),
    tip("The Rules fix no deadline for access and correction requests, only the 90-day ceiling for the published grievance period. Set a shorter internal target, for example a reply in 30 days, and agree it with the privacy lead."),
    h3("Your part in a request"),
    ul(
      "**Do not answer a rights request yourself.** Pass it to the privacy contact the same day.",
      "**Find the data fast.** An up-to-date inventory and register mean you can answer in hours, not weeks.",
      "**Keep your copies traceable.** If a person's record is corrected or erased, copies in your extracts and models must follow. Delete working copies you no longer need.",
      "**Never share one person's data with another.** Impersonation is a real risk, so verify first.",
    ),

    h2("children", "Children's data"),
    p("A child is a person under 18. Before processing a child's personal data, the Act asks for **verifiable consent of the parent or lawful guardian**, unless an exemption applies. It also bars processing likely to harm a child's well-being and **tracking, behavioural monitoring and targeted advertising aimed at children**. The Rules list some exemptions, such as educational institutions and clinical establishments for specified purposes and State benefits in a child's interests, each within limits. If a dataset may include people under 18, flag it in the register and ask the privacy lead before building anything that profiles or tracks them."),

    exercise({
      title: "A survey and a request",
      brief: "Tara Retail (fictional) wants to run a customer feedback survey by SMS and use the answers, with phone numbers, to build a satisfaction model per customer. A week later a customer writes: \"I want to know what you hold about me and I want you to stop contacting me.\"",
      tasks: [
        "Say what basis the survey needs, and one problem with the plan as described.",
        "Write the consent line and the withdrawal line for the survey.",
        "List the first five steps for the customer's message, and your part in them.",
      ],
      hints: [
        "A survey is optional for the customer. What does that suggest?",
        "'Stop contacting me' may mean withdrawing consent for offers.",
      ],
      model: [
        "Consent. The customer chooses to answer. Problem: using answers with phone numbers to model each customer goes beyond a survey's likely purpose, so the notice must say so, or the answers should be anonymised and aggregated.",
        "Consent: *[ ] I agree that Tara Retail may use my answers, together with my phone number, to improve its service and send me relevant offers.* (unticked). Withdrawal: *To stop, reply STOP or email [contact]. This will not affect your membership.*",
        "1. Log it the same day with a reference number. 2. The privacy contact checks identity. 3. Stop offers and survey messages now if she withdraws consent. 4. The analyst lists every dataset, extract and model that holds her data from the register. 5. The privacy contact replies in writing with a summary of what is held, who it was shared with, and the contact for complaints. My part: step 4, and updating or deleting my own copies.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A form used where most customers read Assamese has a notice in English only. What is the problem?",
        options: [
          "None, English is an official language",
          "The Act gives the person the option to read the notice in English or an Eighth Schedule language, so Assamese should be available",
          "The notice must be in Hindi",
          "Notices are not required",
        ],
        answer: 1,
        why: "Section 5 gives the language option, and a notice people cannot read does not make them informed.",
      },
      {
        q: "A customer asks for her data and an analyst has her data in three extracts. What is the analyst's correct role?",
        options: [
          "Reply to her directly with the files",
          "Pass the request to the privacy contact, list where her data sits and update or delete the analyst's own copies as decided",
          "Ignore it",
          "Delete her from live systems",
        ],
        answer: 1,
        why: "The privacy contact leads and the owner decides. The analyst finds the data and keeps copies traceable.",
      },
      {
        q: "What is the maximum period a published grievance response time may be, under Rule 14?",
        options: ["7 days", "30 days", "A reasonable period not exceeding ninety days", "A year"],
        answer: 2,
        why: "Rule 14(3) asks for a published period, not exceeding ninety days. Shorter is better for people.",
      },
      {
        q: "Which of these is valid consent?",
        options: [
          "A pre-ticked box for offers",
          "An unticked box the customer ticks for SMS offers, with a clear notice and easy way to stop",
          "Continuing to use the shop",
          "Silence",
        ],
        answer: 1,
        why: "Consent needs a clear affirmative action, a specific purpose and easy withdrawal.",
      },
      {
        q: "Why should an analyst flag datasets that may include people under 18?",
        options: [
          "Children's data has special rules, including verifiable consent of a parent and limits on tracking and behavioural monitoring",
          "Children never use shops",
          "The law forbids all analysis of children",
          "It makes the file larger",
        ],
        answer: 0,
        why: "Section 9 and Rules 10 to 12 set special duties, with exemptions in limited cases. The privacy lead needs to know.",
      },
    ),

    takeaways(
      "A notice says what is collected, why, who sees it, how long, how to use rights and whom to ask, in plain language and in the languages people read.",
      "Consent is a clear, separate, unticked action for each purpose, with easy withdrawal and a record. Do not call a non-consent basis 'consent'.",
      "Translate with a qualified translator, back-translate, test with real readers and publish all versions together.",
      "People can ask for access, correction, grievance redress and to nominate someone. Publish the route, find the data fast and reply in writing with contact details.",
      "Analysts pass requests to the privacy contact, list where data sits, and update or delete their own copies. They never share one person's data with another.",
      "Children are under 18. Flag datasets that may include them.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection8, S.actSection7, S.rulesSummary),
  ],
};
