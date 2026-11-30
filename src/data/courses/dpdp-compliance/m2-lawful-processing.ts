import type { ClassifyVisual, CourseModule, DecisionVisual } from "../types";
import { h2, h3, p, ul, ol, note, tip, warn, example, table, visual, quiz, takeaways, refs, exercise } from "../blocks";
import { S } from "./sources";

const WHICH_BASIS: DecisionVisual = {
  kind: "decision",
  start: "benefit",
  nodes: {
    benefit: {
      question: "Is the department giving a subsidy, benefit, service, certificate, licence or permit?",
      options: [
        { label: "Yes", next: "limb" },
        { label: "No", next: "function" },
      ],
    },
    limb: {
      question: "Did the person previously consent to State processing for this kind of benefit, or does the data come from a State-maintained register that the Central Government has notified?",
      options: [
        { label: "Yes, one of these", next: "b" },
        { label: "Not sure", next: "check" },
      ],
    },
    b: {
      outcome: "Section 7(b): no fresh consent needed",
      text: "Follow Rule 5 and the Second Schedule: necessary data only, accuracy, retention, security, an intimation to the person with a contact and how to exercise rights. Record the basis in the register.",
      tone: "success",
    },
    check: {
      outcome: "Confirm before relying on it",
      text: "Find out whether the person's consent for State benefits was recorded, or whether the register is notified. If neither can be shown, treat it as a consent case or ask the CDM's legal adviser.",
      tone: "danger",
    },
    function: {
      question: "Is it a function the State performs under a law, or a legal duty to disclose information to the State?",
      options: [
        { label: "Yes", next: "cd" },
        { label: "No", next: "urgent" },
      ],
    },
    cd: {
      outcome: "Section 7(c) or 7(d)",
      text: "Name the law that gives the function or the duty. Process only what that law needs. Record the law, not just 'legal basis'.",
      tone: "primary",
    },
    urgent: {
      question: "Is it a medical emergency, an epidemic response, or a disaster or breakdown of public order?",
      options: [
        { label: "Yes", next: "emerg" },
        { label: "No", next: "consent" },
      ],
    },
    emerg: {
      outcome: "Section 7(f), 7(g) or 7(h)",
      text: "The use is limited to the emergency. Record the event and the data used, and stop when the emergency ends.",
      tone: "primary",
    },
    consent: {
      outcome: "Consent, unless another listed use fits",
      text: "Section 6 applies: free, specific, informed, unconditional and unambiguous, with a clear affirmative action and an easy way to withdraw. Check section 7(a) (voluntary provision) and 7(i) (employment) before settling.",
      tone: "primary",
    },
  },
};

const CONSENT_OR_USE: ClassifyVisual = {
  kind: "classify",
  buckets: [
    { id: "consent", label: "Consent" },
    { id: "use", label: "Legitimate use" },
    { id: "none", label: "Neither works" },
  ],
  items: [
    { text: "Paying a monthly pension to an enrolled widow", bucket: "use", why: "A State benefit: section 7(b), subject to the Second Schedule standards." },
    { text: "Signing up citizens for the department's optional SMS newsletter", bucket: "consent", why: "No benefit, no law and no emergency. The person chooses to receive it, so consent under section 6 is the basis." },
    { text: "Sending flood alerts to phone numbers in a district during a flood", bucket: "use", why: "A disaster: section 7(h). Limited to the emergency, and stop when it ends." },
    { text: "Giving a private marketing firm the list of scholarship beneficiaries", bucket: "none", why: "The data was collected to give a benefit. A marketing use is a different purpose with no basis, and consent bundled with a benefit would not be free." },
    { text: "Keeping staff records to run payroll", bucket: "use", why: "Employment: section 7(i) covers processing for employment purposes." },
    { text: "Collecting a mobile number on a complaint form so the officer can call back", bucket: "use", why: "The person gave it voluntarily for that purpose and has not objected: section 7(a). Use it for that purpose only." },
    { text: "Filming citizens at a counter and using the images to train a face-recognition model, for no stated purpose", bucket: "none", why: "No specified purpose and no listed use. Consent for an unspecified purpose is not valid, and nothing in section 7 covers it." },
  ],
};

export const m2: CourseModule = {
  slug: "lawful-processing",
  number: 2,
  title: "Lawful processing: consent and legitimate uses",
  summary: "How to decide, for every purpose, what gives the department the right to use personal data, and how to record it.",
  minutes: 30,
  blocks: [
    h2("why", "The first question about any data"),
    p("Before a department asks how long to keep data or who may see it, there is an earlier question: **what gives us the right to use it at all?** The Act's answer is that personal data may be processed for a **lawful purpose**, either with the person's **consent** or under one of a closed list of **legitimate uses**."),
    p("A department that cannot say, scheme by scheme, which of these applies cannot draft a notice, cannot answer a rights request and cannot defend itself after a complaint. This module teaches you to settle the basis and write it down."),
    note("Words matter. Consent is not the only lawful route. Treating every collection as 'consent' can lead a department to promise a withdrawal right it cannot honour. Name the basis that is true."),

    h2("consent", "Consent under section 6"),
    p("Where consent is the basis, section 6 sets the standard. A valid consent is:"),
    ul(
      "**free, specific, informed, unconditional and unambiguous**, with a clear affirmative action (a tick or a signature, not silence);",
      "**limited to the personal data necessary** for the specified purpose;",
      "**requested in clear and plain language**, with the option to read it in English or any language in the Eighth Schedule to the Constitution, and with contact details of a person who can answer questions.",
    ),
    p("Consent has consequences that departments often miss:"),
    ul(
      "**Any part that breaks the law is void.** A form that says 'I waive my right to complain' is invalid to that extent.",
      "**Withdrawal must be as easy as giving consent.** If a person gave consent with one click, she cannot be made to write a letter to withdraw it.",
      "**After withdrawal, processing must stop** within a reasonable time, and the department must make its processors stop too, unless a law requires or allows it to continue. Earlier processing stays lawful.",
      "**The department carries the burden of proof.** If consent is disputed, it must show that a notice was given and consent obtained. That means keeping records.",
    ),
    tip("Keep the evidence together: the notice shown, its version and date, what the person did and when. Without it, you cannot prove consent."),

    h2("uses", "Legitimate uses under section 7"),
    p("Section 7 lists situations where personal data may be processed **without consent**. The list is closed. A use that is not on it needs consent or does not happen."),
    table(
      ["Use (section 7)", "In plain words", "Example in a department"],
      [
        ["(a) Voluntary provision", "The person gave data for a stated purpose and did not say she objects to that use", "A mobile number on a complaint form, used to call back about that complaint"],
        ["(b) State benefits and services", "The State gives a subsidy, benefit, service, certificate, licence or permit, in the cases set out in the Act", "Pension, scholarship, ration card, trade licence"],
        ["(c) State functions under law", "A function of the State under a law, or in the interest of sovereignty, integrity or security", "A statutory survey; a census-type exercise"],
        ["(d) Legal duty to disclose to the State", "A person is required by law to give information to the State", "Tax or registration returns"],
        ["(e) Court orders", "Complying with an Indian court order or, in some cases, a foreign judgment", "Producing records under a decree"],
        ["(f) Medical emergency", "A threat to life or immediate health", "Sharing a patient's details with a hospital in an emergency"],
        ["(g) Epidemic or public-health threat", "Medical treatment or health measures during an epidemic", "Contact tracing during an outbreak"],
        ["(h) Disaster or breakdown of public order", "Safety or assistance during a disaster", "Flood alerts and relief lists"],
        ["(i) Employment", "Processing for employment, or to protect the employer from loss or liability", "Payroll and service records"],
      ],
      "Read from the verbatim text of section 7. Check the current text before relying on a limb.",
    ),
    h3("Section 7(b): the one you will use most"),
    p("A department giving benefits and services mostly relies on 7(b). The Act says it applies where either of two things is true:"),
    ol(
      "the person has **previously consented** to the State processing her data for such a benefit or service; or",
      "the data is held in digital form, or was digitised, from a **database, register or other record that the State maintains and the Central Government has notified**.",
    ),
    p("And the processing must follow the standards in Rule 5 and the Second Schedule, which you met in Module 1."),
    warn("Do not assume that a department's register has been notified for this purpose. Ask for the notification, or for proof that the person gave earlier consent. If you can show neither, handle it as a consent case and raise it with the CDM's legal adviser.", "Check which limb applies"),
    visual(
      "Which basis fits?",
      "Answer each question for a processing activity to see which basis applies and what to do next.",
      WHICH_BASIS,
      "The path ends with a basis you can write in the register. If it ends in 'confirm', that is an action item, not a verdict.",
    ),

    h2("purpose", "Purpose and necessity: staying inside the lines"),
    p("Whatever the basis, the Act and the Second Schedule tie the use to a **specified purpose** and to the **personal data necessary** for it. In practice three rules help:"),
    ul(
      "**One purpose, one sentence.** *To assess eligibility for and pay the rural scholarship.* If you cannot write it in a line, the purpose is too vague.",
      "**Only the fields the purpose needs.** If a scholarship does not depend on caste, religion or health, those fields need a reason or must go.",
      "**A new purpose needs a new basis.** Using scholarship data to target a different scheme is not covered by the scholarship's basis. Check the basis for the new use.",
    ),
    example("A department wants to use pension records to send reminders about a flu vaccination camp. The pension purpose was paying a pension. A health reminder is a different purpose. It may fit another basis, such as a State service, but you must check and record it. It does not follow from the pension basis.", "A new use is a new question"),

    h2("class", "Consent, legitimate use, or neither?"),
    visual(
      "Name the basis",
      "Place each activity under the basis that fits. After each answer you see why.",
      CONSENT_OR_USE,
      "The last two items in the board show a common trap. Collecting data for a benefit does not give the department a free hand to use it for anything else.",
    ),

    h2("register", "The basis register"),
    p("Once you have the basis for each purpose, write it down. This is the heart of your documentation, and the basis for the notice (Module 4), the rights process (Module 5) and your reports (Module 8). A simple register is enough."),
    table(
      ["Scheme and dataset", "Purpose", "Data used", "Basis", "Evidence", "Reviewed"],
      [
        ["Rural Scholarship applications", "Assess eligibility and pay the scholarship", "Name, address, bank account, marks", "7(b)", "Scheme rules; notified register or earlier consent: to confirm", "15 Jan"],
        ["Department SMS newsletter", "Send updates to subscribers", "Mobile number", "Consent (s.6)", "Sign-up form v2, with record of each opt-in", "15 Jan"],
        ["Flood relief list", "Deliver relief during the flood", "Name, village, phone", "7(h)", "District disaster order; stop on closure", "15 Jan"],
        ["Staff payroll", "Pay salaries", "Name, bank, service record", "7(i)", "Service rules", "15 Jan"],
      ],
      "A made-up register. 'To confirm' is an honest entry and an action.",
    ),

    h2("rights", "How the basis shapes the rights"),
    p("The basis you choose affects what a person can ask for. Two points to remember:"),
    ul(
      "**Consent can be withdrawn.** If the basis is consent, withdrawal means the processing stops.",
      "**The right to access and correction is framed around data given on consent.** Sections 11 and 12 and Rule 14(2) speak of a request to a fiduciary to whom the person has given consent, including voluntary provision under 7(a). How these rights apply to State processing under 7(b) where no consent was given is a point for the CDM's legal adviser. In practice, handle a beneficiary's request for her own record with care and courtesy. The grievance route in section 13 and the intimation required by the Second Schedule remain.",
    ),
    p("You will build the request-handling process in Module 5. For now, the point is that **getting the basis right and writing it down** makes everything after it easier."),

    exercise({
      title: "Settle the basis for five activities",
      brief: "A (fictional) Department of Women and Child Development lists these activities. For each, name the likely basis, one risk, and one action.",
      tasks: [
        "Paying a monthly nutrition allowance to registered mothers.",
        "Using the same mothers' mobile numbers to send the department's festival greetings.",
        "Keeping an Anganwadi worker's service record.",
        "Sharing the list of mothers with a charity that wants to donate packets of food.",
        "A helpline operator saving a caller's number to call her back about her complaint.",
      ],
      hints: [
        "For each, ask first whether it is a State benefit, a legal duty, voluntary provision, employment, or none of these.",
        "A greeting and a donation are not the purpose the data was collected for.",
      ],
      model: [
        "1. Likely 7(b). Risk: unclear whether the register is notified or earlier consent was recorded. Action: confirm which limb applies and record it; follow the Second Schedule.",
        "2. Not covered by 7(b). The purpose of collection was the allowance. Greetings would need consent (or be dropped). Risk: using data for a new purpose. Action: stop, or ask for opt-in consent for a clear purpose.",
        "3. 7(i), employment. Risk: keeping more than payroll and service need. Action: limit fields and set a retention period.",
        "4. No basis as asked. Disclosing mothers' details to a charity is a different purpose. Risk: a breach of purpose and trust. Action: decline the list; offer the charity a way to reach mothers through the department, such as a department-sent message, if a basis exists.",
        "5. Likely 7(a), voluntary provision for a stated purpose. Risk: reuse for other purposes. Action: use only for the callback and delete when the complaint is closed.",
      ],
    }),

    h2("check", "Check yourself"),
    quiz(
      {
        q: "Which statement about consent under the Act is correct?",
        options: [
          "Silence counts as consent if the notice was posted",
          "Consent must be free, specific, informed, unconditional and unambiguous, with a clear affirmative action",
          "Consent is always required, even for State benefits",
          "Consent cannot be withdrawn",
        ],
        answer: 1,
        why: "Section 6 sets this standard. Withdrawal must be possible and as easy as giving consent.",
      },
      {
        q: "A department pays a pension. Which basis is most likely, and what must it check?",
        options: [
          "Consent, with no checks",
          "Section 7(b), checking that the person earlier consented for State benefits or that the register is notified, and following the Second Schedule",
          "Section 7(i)",
          "No basis is needed",
        ],
        answer: 1,
        why: "7(b) is the State benefit basis, but it depends on one of two limbs and on the Second Schedule standards.",
      },
      {
        q: "A department wants to use scholarship data to promote another scheme. What should the officer do?",
        options: [
          "Go ahead, since the data is already held",
          "Treat it as a new purpose, check what basis fits and record it before using the data",
          "Ask the vendor",
          "Delete the data",
        ],
        answer: 1,
        why: "A new purpose needs its own basis. The scholarship's basis does not stretch to other uses automatically.",
      },
      {
        q: "What must a department be able to show if a person says she never consented?",
        options: [
          "Nothing, the burden is on the person",
          "That a notice was given and consent obtained, which means keeping the record of both",
          "A letter from the Secretary",
          "A police report",
        ],
        answer: 1,
        why: "Section 6(10) puts the burden of proving notice and consent on the fiduciary.",
      },
      {
        q: "Why is it risky to label a State-benefit collection as 'consent' when the real basis is 7(b)?",
        options: [
          "It is not risky",
          "People may withdraw consent and expect processing to stop, which the department cannot honour for a benefit it must still pay",
          "It makes the form longer",
          "It breaks the Rules on fonts",
        ],
        answer: 1,
        why: "Promising a right that cannot be honoured causes confusion and complaints. Name the true basis.",
      },
    ),

    takeaways(
      "Every purpose needs a basis: consent, or one of the nine legitimate uses in section 7. The list is closed.",
      "Valid consent is free, specific, informed, unconditional and unambiguous. Withdrawal must be easy, and the department must be able to prove notice and consent.",
      "Section 7(b), for State benefits and services, depends on earlier consent or a notified State register, and on the Second Schedule standards. Check which limb applies.",
      "Keep the purpose to one sentence, collect only what it needs, and treat a new purpose as a new question.",
      "Write the basis in a register with evidence and a review date. 'To confirm' is an honest entry and an action.",
      "How the access and correction rights apply to 7(b) processing without consent is a point for the CDM's legal adviser. Handle beneficiaries' requests with care in the meantime.",
    ),

    h2("references", "References and further reading"),
    refs(S.actSection7, S.actSection8, S.rules, S.rulesSummary),
  ],
};
