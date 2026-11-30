import type { ClassifyVisual, CourseModule, FlowVisual } from "../types";
import { h2, h3, p, ul, note, tip, warn, table, code, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const NOTICE_CHECK: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "fix", label: "Fix it" },
    { id: "fine", label: "Fine" },
  ],
  items: [
    { text: "A pre-ticked box reading \"I agree to receive updates\"", bucket: "fix", why: "Consent needs a clear affirmative action by the person. A pre-ticked box is not one." },
    { text: "Purpose: \"for administrative purposes\"", bucket: "fix", why: "Too vague to be specific and informed. Say what the data is used for, such as \"to assess your scholarship and pay it to your bank account\"." },
    { text: "A separate tick for the SMS newsletter, unticked, apart from the scholarship form", bucket: "fine", why: "A separate, optional choice for a separate purpose. This is how consent should be asked." },
    { text: "The notice is in English only, on a form used in rural blocks", bucket: "fix", why: "The Act gives the person the option to read it in English or an Eighth Schedule language. Offer Assamese, and others the area uses." },
    { text: "The contact for questions is a department mailbox that is checked daily, shown on the form and website", bucket: "fine", why: "A published contact that someone answers meets the point of the contact duty. A role mailbox survives transfers." },
    { text: "\"To withdraw consent, send a registered letter to the Directorate.\"", bucket: "fix", why: "Withdrawal must be as easy as giving consent. If consent was a tick, withdrawal should be a click or a short message." },
    { text: "The notice lists each kind of personal data collected and says what each is used for", bucket: "fine", why: "Rule 3 asks for an itemised description of the data and the specified purpose." },
  ],
};

const BILINGUAL: FlowVisual = {
  kind: "flow",
  stateTitle: "Where the notice stands",
  steps: [
    { label: "Draft in plain English", detail: "Write for a Class 8 reader. Short sentences, no legal words. One idea per line.", state: { English: "Draft 1", Assamese: "None", Approved: "No" } },
    { label: "Check content with the owner", detail: "The Data Owner confirms the data list, the purpose and the retention. The legal adviser checks the legal points.", state: { English: "v1.0 agreed", Assamese: "None", Approved: "No" }, tone: "primary" },
    { label: "Translate", detail: "A qualified translator, preferably one who knows government forms, translates into Assamese. Do not rely on machine translation alone.", state: { English: "v1.0", Assamese: "Draft", Approved: "No" }, tone: "primary" },
    { label: "Back-translate and compare", detail: "A second person translates the Assamese back into English. Compare with v1.0. Where it differs, find out why.", state: { English: "v1.0", Assamese: "Checked", Approved: "No" }, tone: "primary" },
    { label: "Test with real readers", detail: "Show it to five people from the target group. Ask them to say in their own words what data is collected, why, and how to withdraw.", state: { English: "v1.0", Assamese: "Tested", Approved: "No" }, tone: "primary" },
    { label: "Approve and publish both", detail: "The DDO approves both versions together. Publish them with the same version number and date.", state: { English: "v1.0", Assamese: "v1.0", Approved: "Yes" }, tone: "success" },
    { label: "Review", detail: "When the purpose, data or law changes, update both versions at once. Keep the old ones on file.", state: { English: "v1.1", Assamese: "v1.1", Approved: "Yes" }, tone: "success" },
  ],
};

export const m4: CourseModule = {
  slug: "notices-and-consent",
  number: 4,
  title: "Notices and consent, in English and Assamese",
  summary: "How to write the notice a citizen sees, ask for consent properly, publish a contact, and produce a bilingual version that is accurate and understood.",
  minutes: 32,
  blocks: [
    h2("why", "The notice is the department's first conversation"),
    p("Most people meet the department's data practices through one piece of paper or one screen: the form. The **notice** is where the department says what it takes, why, and what the person can do about it. A good one builds trust and cuts complaints. A bad one is the first exhibit in a dispute."),
    p("Your ToR asks you to *support the design and implementation of privacy notices, consent forms and data collection statements in English and Assamese.* This module covers what the law requires and how to do it well."),

    h2("law", "What the law asks for"),
    p("Three provisions work together."),
    table(
      ["Provision", "What it requires"],
      [
        ["Section 5 (notice)", "Each consent request must be accompanied or preceded by a notice. It must say what personal data is collected and for what purpose, how the person can exercise her rights and withdraw consent, and how to complain to the Board. The person must be able to read it in English or in any language in the Eighth Schedule."],
        ["Rule 3 (form of the notice)", "The notice must be presented and understandable on its own, in clear and plain language, with an itemised description of the data and the specified purpose, a description of the goods, services or uses it enables, a link to the website or app, and the means to withdraw consent (as easily as it was given), exercise rights and complain to the Board."],
        ["Section 6(3) and Rule 9 (contact)", "Consent requests must carry contact details of a person who can answer questions. The contact must be published prominently and mentioned in every reply to a rights request."],
      ],
      "From the Act and the Gazette text of the Rules as read for this course. Rule 3 comes into force about 13 May 2027.",
    ),
    h3("A notice for State benefits: the 'intimation'"),
    p("Where a department processes data for a State benefit under section 7(b), the Second Schedule asks that the person be given an **intimation** that includes a contact person who can answer questions, a link to the website or app, and how to exercise her rights. In practice, one well-built notice can serve both: use the same template, and adjust the wording about consent and withdrawal to the true basis."),
    warn("Do not tell a person she is 'consenting' when the basis is 7(b). Say what is collected, why, and how to reach the contact and use her rights, without asking her to agree to something she cannot refuse and still receive the benefit.", "Say the true basis"),
    p("Notice also **for existing data.** Where people gave consent before the rule applies, the Act asks for a notice 'as soon as reasonably practicable'. Plan to put notices on existing forms and portals, not only new ones."),

    h2("anatomy", "Anatomy of a good notice"),
    table(
      ["Part", "What to write", "Tip"],
      [
        ["Who we are", "Department and scheme", "Name the scheme the person knows"],
        ["What we collect", "An itemised list of the data", "Name each item, not 'personal details'"],
        ["Why", "The purpose, in one sentence per purpose", "Say what the person gets from it"],
        ["Who sees it", "Which offices, banks and other bodies", "Say 'bank, to pay you', not 'third parties'"],
        ["How long", "How long it is kept, where known", "If unknown, say when you will tell them"],
        ["Your choices", "How to withdraw consent, access, correct, complain", "One route each, as easy as giving data"],
        ["Who to ask", "Contact person: role, email, phone, address", "A role mailbox that someone reads"],
        ["Complaints", "How to complain to the department, and then to the Board", "The Act requires using the department's grievance route first"],
      ],
    ),
    code("text", "A sample notice, in plain English (a made-up scheme)", `RURAL SCHOLARSHIP: HOW WE USE YOUR INFORMATION   (Version 1.0, 15 Jan 2027)

The Department of Rural Services collects your information to decide whether
you can receive the Rural Scholarship, and to pay it.

What we collect
- Your name, date of birth, address and mobile number
- Your marks and school name
- Your bank account number and IFSC code
- Your caste certificate, only if you claim a reserved-category scholarship

Why we collect it
- To check you are eligible and to pay you.
We will not use it for anything else without telling you first.

Who sees it
- Officers of the Department, to process your application.
- Your bank and the State Treasury, to make the payment.
- The company that runs our portal, under a contract that requires it to keep
  your information safe.

How long we keep it
- As long as the scholarship rules require. [Period to be stated here.]

Your choices
- To see or correct your information, or to ask a question, write to the contact below.
- To make a complaint, use the same contact. If you are not satisfied, you may
  complain to the Data Protection Board of India.

Contact: Scholarship Data Contact, scholarship-data@[department].gov.in, [phone]
This notice is also available in Assamese. Ask at the counter or visit [website].`, "The wording, and especially retention and the basis statement, should be checked with the Data Owner and the CDM's legal adviser before use."),
    tip("Test it on someone who has never seen the scheme. If she cannot tell you what is collected and why after one reading, rewrite."),

    h2("consent", "Asking for consent properly"),
    p("When the basis is consent (Module 2), the form itself must follow the rules too."),
    ul(
      "**One consent per purpose.** A tick for the scholarship, a separate tick for the SMS newsletter.",
      "**Unticked boxes.** The person must act. Silence and pre-ticked boxes are not consent.",
      "**No bundling.** Do not make a benefit depend on agreeing to an unrelated use.",
      "**Limited to what is necessary.** Do not ask for the contact list on a phone to apply for a scholarship.",
      "**Easy withdrawal**, through the same kind of channel as the one used to give consent.",
      "**Keep the record**: the notice version shown, what the person did, and when.",
    ),
    visual(
      "Fix it or fine?",
      "Place each item. After each answer you see why.",
      NOTICE_CHECK,
      "Look at the items you flagged. Nearly all of them are about vagueness or about making the person's choice hard. Both fail the test of consent being free and informed.",
    ),

    h2("channels", "One notice, many places"),
    p("A notice that sits on one web page does not reach a woman applying on paper at a block office. Plan every channel in which the department collects data."),
    table(
      ["Channel", "How to give the notice"],
      [
        ["Paper form", "A short notice printed on the form itself, in English and Assamese, with the contact"],
        ["Portal or app", "A visible link before submission, and a layered notice: a short summary with 'read more'"],
        ["Counter or camp", "A poster, plus a short spoken script that staff are trained to say"],
        ["Phone helpline", "A recorded or spoken summary at the start, with how to hear the full notice"],
        ["SMS or message", "A short line with a link to the notice and the opt-out reply word"],
      ],
    ),
    p("**Layering** helps. A short notice, three or four lines, says the essentials. A full notice sits one click or one page away. Neither replaces the contact details."),

    h2("bilingual", "The Assamese version"),
    p("Section 5 gives the person the option to read the notice in English or any language in the **Eighth Schedule** to the Constitution. Assamese is in that Schedule. So are Bodo and Bengali, which are widely used in parts of Assam. Ask the department which languages its applicants read, and plan for them."),
    visual(
      "From English draft to published Assamese",
      "Press Start, or click a step. The panel shows the state of each version.",
      BILINGUAL,
      "The two versions are approved and published together. If they ever differ in meaning, a person who reads only one is not informed.",
    ),
    h3("Good practice for a bilingual notice"),
    ul(
      "**Write the English first, plainly.** A clear English text translates better than a heavy one.",
      "**Use a qualified translator**, ideally with experience of government forms, and have a second person back-translate.",
      "**Choose terms once and reuse them.** Keep a short bilingual glossary so every form uses the same words for 'consent', 'personal data' and 'complaint'.",
      "**Test the print and screen.** Check that Assamese text uses a Unicode font, appears correctly on low-cost phones and prints clearly at the size you use.",
      "**Think about readers who cannot read well.** Add a spoken script, a recorded message or simple pictures. A notice nobody can read does not inform anyone.",
      "**Version both together.** The same number, date and approval for each.",
    ),
    table(
      ["English term", "Assamese (for the glossary)", "Note"],
      [
        ["Consent", "সম্মতি", "Draft term: confirm with the translator"],
        ["Personal data / information", "ব্যক্তিগত তথ্য", "Draft term: confirm"],
        ["Complaint", "অভিযোগ", "Draft term: confirm"],
        ["Correction", "সংশোধন", "Draft term: confirm"],
        ["Privacy", "গোপনীয়তা", "Draft term: confirm"],
      ],
      "These starting terms were written for this course and have not been reviewed by a qualified Assamese translator. Do not use them on a live form until one has reviewed them and the department has adopted a standard glossary.",
    ),
    note("The CDM may already have, or may want, one standard bilingual glossary for every department. If so, **use it and add to it**. A mismatch between departments' terms for the same right causes confusion for citizens."),

    exercise({
      title: "Draft a notice for an SMS alert service",
      brief: "A (fictional) Department of Agriculture wants to send farmers weather and pest alerts by SMS. Farmers can sign up at a counter or on a website. It will collect the farmer's name, mobile number, village and crops grown.",
      tasks: [
        "Say what the basis is and why.",
        "Write a short English notice (about 10 lines) using the anatomy in this module.",
        "Write the consent line and the withdrawal line.",
        "List three steps you would take to produce the Assamese version.",
      ],
      hints: [
        "Receiving alerts is the farmer's choice: not a State benefit under the Act, and not a legal duty.",
        "Keep the language very simple: this is read at a counter.",
      ],
      model: [
        "Consent (section 6). Signing up is optional, and no law requires it. It is not a benefit the State must provide on a legal basis, so the farmer's own agreement is the right basis.",
        "Notice: *The Department of Agriculture will send you weather and pest alerts by SMS. We collect your name, mobile number, village and the crops you grow, so we can send alerts that suit you. We use them only for alerts. We do not give them to anyone else except the company that sends our SMS under contract. Your information is kept until you stop the alerts. You can stop at any time by sending STOP to [number], or by telling the counter. For questions or complaints, contact the Agriculture Data Contact at [email, phone]. This notice is also in Assamese.*",
        "Consent line: *[ ] I agree to receive SMS alerts as described above.* (unticked). Withdrawal line: *To stop, send STOP to [number].* It is as easy as signing up.",
        "Steps: have the plain English approved by the owner; have a qualified translator produce the Assamese and a second person back-translate; test with five farmers at a counter, then approve and publish both together.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "A form is used in rural blocks where most people read Assamese. The notice is in English only. What is the problem?",
        options: [
          "None, because English is an official language",
          "The Act gives the person the option to read the notice in English or any Eighth Schedule language, so Assamese should be available",
          "The notice must be in Hindi",
          "Notices are not needed on forms",
        ],
        answer: 1,
        why: "Section 5 gives the language option. A notice people cannot read does not make them informed.",
      },
      {
        q: "Which is the best way to make withdrawal of consent 'as easy as giving it'?",
        options: [
          "A registered letter to the Directorate",
          "The same kind of channel: a tick to give it, a click, short message or visit to withdraw it",
          "A visit to the Secretary",
          "Withdrawal is not allowed",
        ],
        answer: 1,
        why: "Rule 3 and section 6(4) require comparable ease. If giving it was a tick, a registered letter is not comparable.",
      },
      {
        q: "A department collects data for a State benefit under 7(b). How should its notice treat consent?",
        options: [
          "Ask the person to 'consent' anyway",
          "Say what is collected, why, and how to reach the contact and use her rights, without presenting a consent the person cannot refuse",
          "Say nothing",
          "Say consent is optional and the benefit is optional too",
        ],
        answer: 1,
        why: "The Second Schedule asks for an intimation with a contact and how to exercise rights. Do not describe the basis wrongly.",
      },
      {
        q: "Why back-translate the Assamese version?",
        options: [
          "To make it longer",
          "To check that the Assamese says what the English says, by having a second person translate it back and comparing",
          "To save translator costs",
          "Because the Act requires it",
        ],
        answer: 1,
        why: "Back-translation catches errors and shifts in meaning. A mistranslated notice can mislead the person.",
      },
      {
        q: "What should every consent request carry, under the Act and the Rules?",
        options: [
          "The Secretary's signature",
          "Contact details of a person who can answer questions",
          "A photograph of the officer",
          "A bank guarantee",
        ],
        answer: 1,
        why: "The Act and Rule 9 require a published contact, and the Rules say to mention it in every reply to a rights request.",
      },
    ),

    takeaways(
      "A notice says what is collected, why, who sees it, how long it is kept, how to use rights and who to ask. Write it in plain language.",
      "Consent must be a clear, separate, unticked action for each purpose, with easy withdrawal and a record.",
      "For State benefits under 7(b), give an intimation with a contact and the means to use rights. Do not mislabel the basis as consent.",
      "Offer English or an Eighth Schedule language. Assamese, Bodo and Bengali are all in the Schedule.",
      "Produce the Assamese with a qualified translator, back-translate, test with real readers and publish both versions together.",
      "The sample Assamese terms here are drafts. Do not use them on a live form until a qualified translator and the CDM have approved a glossary.",
    ),

    h2("references", "References and further reading"),
    refs(S.rules, S.actSection8, S.actSection7, S.rulesSummary),
  ],
};
