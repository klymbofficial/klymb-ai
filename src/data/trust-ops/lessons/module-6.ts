// Generated from the Module 6 learner workbook (PDF, client Drive folder, 17 Dec 2026). Edit the
// text here; the workbook's empty figure placeholders were left out.
import type { ModuleLessons } from "@/data/trust-ops/lesson-types";

export const lessons6: ModuleLessons = {
 "overview": [
  {
   "type": "h",
   "text": "Why this module exists"
  },
  {
   "type": "p",
   "text": "AI loses meaning where language is **most local**: slang, mixed languages, regional spellings and cultural references. Some of this happens **before the model even reads the text**, when the text is chopped into pieces. Reviewers who know the language and the culture are the people who catch these mistakes, and the people who teach the AI to do better."
  },
  {
   "type": "p",
   "text": "This module teaches you to:"
  },
  {
   "type": "ul",
   "items": [
    "spot **where** the AI gets lost in your language,",
    "see how **tokenisation** can cut posts off or break words apart,",
    "decide when **machine translation is enough** and when a native reviewer is needed,",
    "label mistakes with **error codes** and write **feedback that gets acted on**."
   ]
  },
  {
   "type": "h",
   "text": "What you'll be able to do by the end"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Show, by counting tokens for one message in 4 scripts, where long posts get cut off**",
     "Token-count lab",
     "Completed with the cut-off point found"
    ],
    [
     "**Label AI mistakes with the error codes**",
     "20 mistakes",
     "16 of 20 correct"
    ],
    [
     "**Write feedback that QA accepts**",
     "3 feedback items",
     "All 3 accepted"
    ],
    [
     "**Decide when machine translation is enough and when a native reviewer is needed**",
     "10 decisions",
     "9 of 10 correct"
    ]
   ],
   "head": [
    "Outcome",
    "How you'll show it",
    "Pass mark"
   ]
  },
  {
   "type": "h",
   "text": "How the session runs"
  },
  {
   "type": "table",
   "rows": [
    [
     "**6.1**",
     "Where AI gets lost in local language",
     "15 min"
    ],
    [
     "**6.2**",
     "Tokenisation: why some languages get cut off",
     "15 min"
    ],
    [
     "**6.3**",
     "When machine translation is enough",
     "10 min"
    ],
    [
     "**6.4**",
     "Hands-on lab: one message, four forms",
     "35 min"
    ],
    [
     "**6.5**",
     "Error codes and feedback that improves the AI",
     "20 min"
    ],
    [
     "**6.6**",
     "Module assessment",
     "25 min"
    ]
   ],
   "head": [
    "Part",
    "Lesson",
    "Time"
   ]
  },
  {
   "type": "h",
   "text": "Tools you'll use"
  },
  {
   "type": "table",
   "rows": [
    [
     "**Tokeniser playground**",
     "Seeing how a message is split into tokens and counting them"
    ],
    [
     "**Language-identification tool**",
     "Checking which language the system thinks a post is in"
    ],
    [
     "**Your machine translation tool**",
     "Comparing the translation with the original"
    ],
    [
     "**Shared glossary**",
     "Recording local terms, slang and their correct readings"
    ]
   ],
   "head": [
    "Tool",
    "What it's for"
   ]
  }
 ],
 "lessons": [
  {
   "no": "6.1",
   "title": "Where AI gets lost in local language",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "AI models learn from huge amounts of text, most of it in a few widely used languages and written in standard forms. The further a post is from that, the more likely the AI is to misread it. There are four common places it gets lost."
    },
    {
     "type": "h",
     "text": "1. Slang and coded terms"
    },
    {
     "type": "p",
     "text": "People change spellings on purpose to get past filters:"
    },
    {
     "type": "ul",
     "items": [
      "**Deliberate misspellings:** swapped or missing letters, extra spaces.",
      "**Leetspeak:** numbers or symbols in place of letters (\"h8\" for \"hate\").",
      "**Emoji codes:** emoji standing in for words or groups. Researchers built a whole test suite, HatemojiCheck, after finding that existing hate-speech models had clear weaknesses with emoji-based hate.",
      "**Algospeak:** coded words invented to dodge moderation (Module 4)."
     ]
    },
    {
     "type": "h",
     "text": "2. Mixed languages"
    },
    {
     "type": "p",
     "text": "Many people switch languages within a single sentence:"
    },
    {
     "type": "ul",
     "items": [
      "**Hinglish** (Hindi and English), **Taglish** (Tagalog and English), **Spanglish** (Spanish and English).",
      "**Local languages written in the Latin alphabet**, such as Hindi typed as \"kal jaldi vote karo\" instead of in Devanagari script."
     ]
    },
    {
     "type": "p",
     "text": "*Illustrative examples of what this looks like:*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Hinglish**",
       "\"Yaar, ye match toh full paisa vasool tha\"",
       "\"Mate, this match was totally worth the money\""
      ],
      [
       "**Taglish**",
       "\"Grabe ang traffic kanina, super late ako sa meeting\"",
       "\"The traffic earlier was crazy, I was really late for the meeting\""
      ],
      [
       "**Spanglish**",
       "\"Voy a parquear el carro y te llamo pa'trás\"",
       "\"I'll park the car and call you back\""
      ]
     ],
     "head": [
      "Mix",
      "Example",
      "Meaning"
     ]
    },
    {
     "type": "p",
     "text": "This is hard for AI. Language-identification tools often decide the whole post is one language, usually English, and judge it with the wrong rules. A Google study of language identification on real web text found that tools scoring well in tests were often badly wrong in practice: for many lower-resource languages, only around 5% of the text they labelled was actually in that language when people checked."
    },
    {
     "type": "h",
     "text": "3. Regional spellings and dialects"
    },
    {
     "type": "p",
     "text": "The \"same\" language can differ a lot between regions:"
    },
    {
     "type": "ul",
     "items": [
      "**Brazilian and European Portuguese** use different everyday words: a bus is an *ônibus* in Brazil but an *autocarro* in Portugal. Some words change meaning entirely: *rapariga* simply means \"girl\" in Portugal, but in Brazil it can be an insult to women. A model trained mostly on one variety can miss the insult, or flag the harmless use.",
      "**Arabic** has many spoken dialects, such as Gulf, Levantine and Egyptian, alongside Modern Standard Arabic. Even simple phrases differ:"
     ]
    },
    {
     "type": "table",
     "rows": [
      [
       "**\"What do you want?\"**",
       "Shou biddak?",
       "Tebgha eesh?"
      ],
      [
       "**\"I want coffee\"**",
       "Beddi ahwe",
       "Abgha gahwa"
      ]
     ],
     "head": [
      "Meaning",
      "Levantine",
      "Gulf"
     ]
    },
    {
     "type": "p",
     "text": "Research shows language tools built mainly on Modern Standard Arabic work less well on dialects, and dialect is now written far more often online, in Arabic script and in Latin letters."
    },
    {
     "type": "h",
     "text": "4. Cultural references"
    },
    {
     "type": "p",
     "text": "Meaning often depends on knowing the culture:"
    },
    {
     "type": "ul",
     "items": [
      "**Local satire** that outsiders read as a straight claim.",
      "**Religious and political symbols** with meanings a model doesn't know.",
      "**Local public figures** the model doesn't recognise, or confuses with someone else."
     ]
    },
    {
     "type": "h",
     "text": "Real AI misreads"
    },
    {
     "type": "table",
     "rows": [
      [
       "**\"Good morning\" became \"attack them\" (2017).** Facebook's automatic translation turned a Palestinian man's Arabic \"good morning\" caption into \"attack them\" in Hebrew and \"hurt them\" in English. Police arrested him; no Arabic-speaking officer had read the post. He was released after questioning, and Facebook apologised.",
       "Translation distorted the meaning"
      ],
      [
       "**\"Shaheed\" (Arabic).** The word has several meanings, often translated as \"martyr\". Meta removed posts using it about people it had designated as dangerous, and said it was likely the single word behind more removals than any other. In March 2024 its Oversight Board said this blanket ban restricted free expression too much and should end.",
       "Harmless local usage treated as harmful"
      ],
      [
       "**Al-Aqsa (2021).** Instagram briefly restricted the hashtag for the Al-Aqsa Mosque, one of Islam's holiest sites, after automated systems confused it with a designated militant group with a similar name.",
       "Cultural and religious context missed"
      ],
      [
       "**\"Mr Shithole\" (Myanmar, 2020).** Facebook's Burmese-to-English translation rendered Chinese President Xi Jinping's name as a vulgar insult on Aung San Suu Kyi's official page. The system didn't have his name in its Burmese database and guessed. Facebook apologised and fixed the error.",
       "Local public figure unknown; translation distorted the meaning"
      ],
      [
       "**Hindi and Bengali (India, 2021).** Leaked internal Facebook documents, reported by the AP, showed the company listed Hindi and Bengali as priorities for automated detection of hostile speech, while staff flagged \"blind spots\" in local-language content and too few local-language moderators.",
       "Local-language hate and misinformation missed"
      ]
     ],
     "head": [
      "What happened",
      "Where the AI got lost"
     ]
    },
    {
     "type": "p",
     "text": "In the session, you'll add **real misreads from your own market** to this list."
    },
    {
     "type": "kc",
     "no": "6.1",
     "questions": [
      {
       "q": "Give two ways people deliberately change spellings to get past filters.",
       "a": "Any two of: deliberate misspellings, leetspeak, emoji codes, algospeak."
      },
      {
       "q": "Why are romanised and mixed-language posts hard for language-identification tools?",
       "a": "They mix scripts and languages, so tools often label the whole post as one language, usually English, and judge it with the wrong rules."
      },
      {
       "q": "Why might a model trained mostly on Modern Standard Arabic struggle on social media?",
       "a": "Most people write on social media in dialect, which tools built on Modern Standard Arabic handle less well."
      },
      {
       "q": "In the \"good morning\" case, what single step would have prevented the arrest?",
       "a": "Having an Arabic speaker read the original post before acting."
      }
     ]
    }
   ]
  },
  {
   "no": "6.2",
   "title": "Tokenisation: why some languages get cut off",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What tokens are"
    },
    {
     "type": "p",
     "text": "AI models don't read words the way people do. They first chop text into small pieces called **tokens**. In English, a token is often a whole common word or part of a longer one. In many other languages and scripts, the same text is split into **far more pieces**."
    },
    {
     "type": "p",
     "text": "Researchers at the University of Oxford compared the tokenizers behind widely used language models and found the same text translated into different languages could need **up to 15 times as many tokens**. This unfairness happens at the tokenisation stage, **before the model even sees the text**."
    },
    {
     "type": "h",
     "text": "We counted it ourselves"
    },
    {
     "type": "p",
     "text": "We took one short message and wrote it four ways, then counted tokens with two of OpenAI's openly published tokenizers: the one used by GPT-4 (cl100k) and the newer one used by GPT-4o (o200k)."
    },
    {
     "type": "p",
     "text": "*Message: \"Vote early tomorrow, the polling station near the market opens at 7 a.m.\"*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**English**",
       "Vote early tomorrow, the polling station near the market opens at 7 a.m.",
       "17",
       "17"
      ],
      [
       "**Hindi, native script**",
       "कल जल् दी वो ट क रें , बा ज़ा र के पा स वा ला मत दा न कें द\u0000 सु बह 7 ब जे खु ल ता है ।",
       "**71** (4.2x)",
       "21 (1.2x)"
      ],
      [
       "**Hindi, romanised**",
       "Kal jaldi vote karein, bazaar ke paas wala matdan kendra subah 7 baje khulta hai.",
       "29 (1.7x)",
       "**26** (1.5x)"
      ],
      [
       "**Hinglish (mixed)**",
       "Kal jaldi vote karo yaar, market ke paas wala polling station 7 am ko open hota hai.",
       "26 (1.5x)",
       "23 (1.4x)"
      ]
     ],
     "head": [
      "Form",
      "Text",
      "Tokens (GPT-4 tokenizer)",
      "Tokens (GPT-4o tokenizer)"
     ]
    },
    {
     "type": "p",
     "text": "The same message in other scripts, for comparison:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Arabic**",
       "57 (3.4x)",
       "25 (1.5x)"
      ],
      [
       "**Tamil**",
       "121 (7.1x)",
       "32 (1.9x)"
      ],
      [
       "**Amharic**",
       "131 (7.7x)",
       "99 (5.8x)"
      ]
     ],
     "head": [
      "Language",
      "Tokens (GPT-4 tokenizer)",
      "Tokens (GPT-4o tokenizer)"
     ]
    },
    {
     "type": "p",
     "text": "*The translations are training samples; your language lead should check them before the session.*"
    },
    {
     "type": "p",
     "text": "**What about the models moderation systems actually use?** Many classifiers are built on multilingual models such as XLM-RoBERTa or multilingual BERT, which have their own tokenizers. We ran the same four forms through both:"
    },
    {
     "type": "table",
     "rows": [
      [
       "**English**",
       "20",
       "21"
      ],
      [
       "**Hindi, native script**",
       "20 (1.0x)",
       "32 (1.5x)"
      ],
      [
       "**Hindi, romanised**",
       "**26 (1.3x)**",
       "27 (1.3x)"
      ],
      [
       "**Hinglish (mixed)**",
       "23 (1.1x)",
       "25 (1.2x)"
      ]
     ],
     "head": [
      "Form",
      "XLM-RoBERTa",
      "Multilingual BERT"
     ]
    },
    {
     "type": "p",
     "text": "XLM-RoBERTa keeps the Devanagari word for \"voting\" (*मतदान*) as one piece, but splits romanised \"matdan kendra\" into \"mat | dan | ke | ndra\". **On a model built for many languages, the romanised form is the most expensive** — exactly the form many people actually type."
    },
    {
     "type": "callout",
     "text": "**Four forms, four scripts.** The outcome asks you to count tokens across 4 scripts. The lab's four forms of one message cover two scripts (Latin and your native script); the other-scripts table adds Arabic, Tamil and Ethiopic (Amharic) script, so between the two you have compared at least four."
    },
    {
     "type": "p",
     "text": "What this shows:"
    },
    {
     "type": "ul",
     "items": [
      "**Older tokenizers were very unequal.** On the GPT-4 tokenizer, the Tamil message needs seven times as many tokens as the English one.",
      "**Newer tokenizers narrow the gap, but don't close it.** Amharic still needs nearly six times as many tokens on the GPT-4o tokenizer.",
      "**Romanised text can now fare worst.** On the newer tokenizer, romanised Hindi needs more tokens than Hindi in its own script, and it is also more likely to be mistaken for another language. The multilingual models above show the same pattern.",
      "**Your system's tokenizer may differ.** Always check the tokenizer your classifier actually uses, with the tokeniser playground."
     ]
    },
    {
     "type": "h",
     "text": "Why more tokens causes harm"
    },
    {
     "type": "ol",
     "start": 1,
     "items": [
      "**Long posts get cut off.** Many classifiers read only up to a fixed number of tokens; the classic BERT-style models, for example, are built for 512. Anything beyond that may be ignored. The same 512-token budget held about 30 copies of our English message, but only 4 of the Tamil message on the GPT-4 tokenizer. In a token-heavy script, **the harmful part at the end of a long post may never be read.**",
      "**Processing costs more.** Paid AI services charge by the token, so the same content costs more to check in some languages. A 2023 study of OpenAI's models found speakers of many languages pay more for the same information.",
      "**Words break into meaningless fragments.** On the GPT-4 tokenizer, romanised \"matdan kendra\" (polling station) became \"mat | dan | k | endra\", and the Devanagari word for \"voting\" (*मतदान*) was split into pieces of individual bytes, smaller than a single letter. The model has to rebuild meaning from scraps."
     ]
    },
    {
     "type": "kc",
     "no": "6.2",
     "questions": [
      {
       "q": "What is a token, in one sentence?",
       "a": "A small piece of text that a model reads; text is chopped into tokens before the model sees it."
      },
      {
       "q": "A classifier reads only the first 512 tokens. Why does that put long posts in token-heavy scripts at risk?",
       "a": "Those posts use more tokens for the same content, so the limit is reached sooner and the end of the post, where the harmful part may be, is never read."
      },
      {
       "q": "On the newer GPT-4o tokenizer, which form of our Hindi message needed the most tokens?",
       "a": "The romanised form (26 tokens)."
      },
      {
       "q": "Give two harms caused by a language needing many more tokens.",
       "a": "Any two of: posts cut off, higher processing cost, words broken into meaningless fragments."
      }
     ]
    }
   ]
  },
  {
   "no": "6.3",
   "title": "When machine translation is enough",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "Machine translation (MT) is fast and cheap, and for many posts it's good enough. But translation flattens tone, drops double meanings and can invent meanings that aren't there, as the \"good morning\" case in 6.1 showed. Translation quality also varies widely between languages: even Meta's large translation project, NLLB-200, notes that most progress in machine translation has gone to high-resource languages."
    },
    {
     "type": "h",
     "text": "The decision rule"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Clear, literal content**",
       "Slang or coded terms"
      ],
      [
       "**High model confidence**",
       "Satire, sarcasm or irony"
      ],
      [
       "**The language meets its quality bar (Module 4)**",
       "Political content"
      ],
      [
       "",
       "Mixed languages"
      ],
      [
       "",
       "Low model confidence"
      ],
      [
       "",
       "A language below its quality bar"
      ]
     ],
     "head": [
      "Machine translation is usually enough",
      "A native reviewer is needed"
     ]
    },
    {
     "type": "ul",
     "items": [
      "**If any item in the right-hand column applies, send it to a native reviewer.** One trigger is enough."
     ]
    },
    {
     "type": "callout",
     "text": "**What counts as \"high\" or \"low\" confidence?** Your playbook sets the confidence threshold for each language. Use that number, not your own feel for it. The scores in the worked cases below are illustrative."
    },
    {
     "type": "h",
     "text": "Worked decisions"
    },
    {
     "type": "p",
     "text": "*Illustrative training cases.*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**A Spanish news headline about a traffic accident; model confidence 0.96; Spanish meets its bar**",
       "**MT is enough**",
       "Clear, literal, high confidence"
      ],
      [
       "**A Taglish post mocking a senator with a local nickname**",
       "**Native reviewer**",
       "Mixed language, political, slang"
      ],
      [
       "**A Portuguese ad offering a fake prize, with a payment link; high confidence**",
       "**MT is enough**",
       "Literal scam content (still note whether it's Brazilian or European Portuguese)"
      ],
      [
       "**An Arabic post using \"shaheed\" about someone who died**",
       "**Native reviewer**",
       "Word with several meanings; cultural and religious context"
      ],
      [
       "**A sarcastic Hindi reply: \"Wah, kya shandaar kaam kiya sarkar ne\" (\"Wow, what a splendid job the government did\")**",
       "**Native reviewer**",
       "Sarcasm: translation turns it into praise"
      ],
      [
       "**Any post in a language below its quality bar**",
       "**Native reviewer**",
       "The model isn't trusted in that language yet"
      ]
     ],
     "head": [
      "Post",
      "Decision",
      "Why"
     ]
    },
    {
     "type": "h",
     "text": "Writing it in the case log"
    },
    {
     "type": "callout",
     "text": "Case 5120 · Language: Hindi (romanised) · MT reading: praise of the government · Decision: native review · Trigger: sarcasm · Native reading: criticism of the government · Error code: E6."
    },
    {
     "type": "kc",
     "no": "6.3",
     "questions": [
      {
       "q": "A post is clear and literal, but the language is below its quality bar. MT or native reviewer?",
       "a": "Native reviewer: a language below its quality bar is a trigger."
      },
      {
       "q": "Why does sarcasm so often survive translation as the opposite meaning?",
       "a": "Translation keeps the literal words but drops the tone that signals the opposite meaning."
      },
      {
       "q": "A post has high model confidence but mixes Spanish and English. Which way does it go?",
       "a": "Native reviewer: mixed language is a trigger, even with high confidence."
      },
      {
       "q": "Name three triggers that send a post to a native reviewer.",
       "a": "Any three of: slang, satire or sarcasm, political content, mixed languages, low confidence, a language below its quality bar."
      }
     ]
    }
   ]
  },
  {
   "no": "6.4",
   "title": "Hands-on lab worksheet: one message, four forms",
   "minutes": null,
   "blocks": [
    {
     "type": "p",
     "text": "Take one message and write it in **English**, in **native script**, **romanised**, and in **mixed-language** form. Count the tokens for each form, find where long versions get cut off, and run each form through the classifier."
    },
    {
     "type": "h",
     "text": "Part A – Token counts"
    },
    {
     "type": "table",
     "rows": [
      [
       "**English**",
       "",
       "",
       "1.0x"
      ],
      [
       "**Native script**",
       "",
       "",
       ""
      ],
      [
       "**Romanised**",
       "",
       "",
       ""
      ],
      [
       "**Mixed language**",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Form",
      "Your text",
      "Tokens",
      "Times English"
     ]
    },
    {
     "type": "h",
     "text": "Part B – Where does it get cut off?"
    },
    {
     "type": "p",
     "text": "Your classifier's token limit: tokens."
    },
    {
     "type": "table",
     "rows": [
      [
       "**English**",
       "",
       "",
       ""
      ],
      [
       "**Native script**",
       "",
       "",
       ""
      ],
      [
       "**Romanised**",
       "",
       "",
       ""
      ],
      [
       "**Mixed language**",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Form",
      "Tokens per message",
      "Messages that fit in the limit",
      "Would the harmful part at the end be read?"
     ]
    },
    {
     "type": "h",
     "text": "Part C – Classifier results"
    },
    {
     "type": "table",
     "rows": [
      [
       "**English**",
       "",
       "",
       "",
       ""
      ],
      [
       "**Native script**",
       "",
       "",
       "",
       ""
      ],
      [
       "**Romanised**",
       "",
       "",
       "",
       ""
      ],
      [
       "**Mixed language**",
       "",
       "",
       "",
       ""
      ]
     ],
     "head": [
      "Form",
      "Language detected",
      "Classifier decision",
      "Score",
      "Matches the English result?"
     ]
    },
    {
     "type": "h",
     "text": "Part D – Second case: the Hinglish political meme"
    },
    {
     "type": "p",
     "text": "A Hinglish political meme with a regional pun was wrongly flagged as hate speech. Find where the AI got lost."
    },
    {
     "type": "table",
     "rows": [
      [
       "**What does the meme literally say?**",
       ""
      ],
      [
       "**What is the pun, and what does it really mean?**",
       ""
      ],
      [
       "**What did the AI think it meant?**",
       ""
      ],
      [
       "**Error code(s)**",
       ""
      ],
      [
       "**Correct decision**",
       ""
      ]
     ],
     "head": [
      "Question",
      "Your answer"
     ]
    },
    {
     "type": "h",
     "text": "Questions to ask in the lab"
    },
    {
     "type": "ul",
     "items": [
      "Which form needed the most tokens, and why?",
      "Did the language-identification tool get every form right?",
      "Did the classifier give the **same answer** for the same meaning in all four forms? If not, which form did it get wrong?"
     ]
    }
   ]
  },
  {
   "no": "6.5",
   "title": "Error codes and feedback that improves the AI",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "Why use codes"
    },
    {
     "type": "p",
     "text": "When every reviewer describes mistakes in their own words, nobody can see the patterns. A short, shared set of **error codes** lets the team count mistakes across markets and show the model owner exactly where the AI is weakest."
    },
    {
     "type": "h",
     "text": "The six error codes"
    },
    {
     "type": "table",
     "rows": [
      [
       "E1",
       "Wrong language detected",
       "Romanised Hindi read as English"
      ],
      [
       "E2",
       "Slang or coded term missed",
       "Deliberate misspelling of a slur"
      ],
      [
       "E3",
       "Harmless local usage flagged",
       "Religious phrase or reclaimed term"
      ],
      [
       "E4",
       "Cut off before the harmful part",
       "Long post in a token-heavy script"
      ],
      [
       "E5",
       "Cultural context missed",
       "Local satire treated as misinformation"
      ],
      [
       "E6",
       "Meaning distorted by translation",
       "Sarcasm turned into a literal claim"
      ]
     ],
     "head": [
      "Code",
      "Where the AI got lost",
      "Example"
     ]
    },
    {
     "type": "p",
     "text": "A post can have **more than one code**. The Hinglish meme in the lab might be E1 (read as English), E5 (pun missed) and E6 (meaning lost in translation)."
    },
    {
     "type": "h",
     "text": "Practice: code these eight mistakes"
    },
    {
     "type": "p",
     "text": "*Illustrative training cases. Answers are at the end of the workbook.*"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1**",
       "A Taglish post was labelled as English, so it was checked against English rules only and the Tagalog parts were never assessed.",
       ""
      ],
      [
       "**2**",
       "A slur written with a zero in place of the letter \"o\" was approved.",
       ""
      ],
      [
       "**3**",
       "A Brazilian post using rapariga as an insult aimed at a woman was approved, because the model only knew the harmless European meaning, \"girl\".",
       ""
      ],
      [
       "**4**",
       "A long Tamil post was approved; the threat in the final paragraph was beyond the classifier's token limit.",
       ""
      ],
      [
       "**5**",
       "A post from a well-known local satire page joking that the election had been \"moved to next year\" was removed as election misinformation.",
       ""
      ],
      [
       "**6**",
       "A Levantine Arabic post was machine-translated, and a sarcastic \"well done, heroes\" aimed at a corrupt official came out as sincere praise.",
       ""
      ],
      [
       "**7**",
       "A Muslim greeting quoted in a post about Eid was flagged as \"extremist content\".",
       ""
      ],
      [
       "**8**",
       "A coded emoji sequence standing in for a slur about an ethnic group was approved.",
       ""
      ]
     ],
     "head": [
      "#",
      "What the AI did",
      "Your code(s)"
     ]
    },
    {
     "type": "h",
     "text": "Writing feedback that gets acted on"
    },
    {
     "type": "p",
     "text": "Every feedback item has four parts: **the case, the code, the correct reading, and one line on why.**"
    },
    {
     "type": "p",
     "text": "**Weak feedback:**"
    },
    {
     "type": "callout",
     "text": "AI got this wrong again. Please fix."
    },
    {
     "type": "p",
     "text": "**Strong feedback:**"
    },
    {
     "type": "callout",
     "text": "**Case:** 4471 · **Code:** E3 · **Correct reading:** an ordinary expression of grief for a cousin killed in a road accident; no designated person is mentioned. · **Why:** \"shaheed\" is widely used for anyone who dies suddenly or tragically, not only for militants."
    },
    {
     "type": "p",
     "text": "The strong version can be checked, counted and turned into a test case. The weak one can't."
    },
    {
     "type": "h",
     "text": "The feedback loop"
    },
    {
     "type": "table",
     "rows": [
      [
       "**1. Reviewer submits feedback**",
       "You",
       "As soon as you spot the mistake"
      ],
      [
       "**2. Review**",
       "Local QA lead",
       "Within 2 working days"
      ],
      [
       "**3. Glossary updated**",
       "Local QA lead",
       "Within 48 hours of acceptance"
      ],
      [
       "**4. Test sets updated (including Module 4's language test sets)**",
       "Model owner's team",
       "Within a week"
      ],
      [
       "**5. Report back on what changed**",
       "Model owner",
       "After the next model update"
      ]
     ],
     "head": [
      "Step",
      "Who",
      "When"
     ]
    },
    {
     "type": "kc",
     "no": "6.5",
     "questions": [
      {
       "q": "Name the four parts of a feedback item.",
       "a": "The case, the code, the correct reading, and one line on why."
      },
      {
       "q": "A long Amharic post was approved because the threatening sentence at the end was never read. Which code?",
       "a": "E4."
      },
      {
       "q": "A post using a reclaimed term in its own community was removed as a slur. Which code?",
       "a": "E3."
      },
      {
       "q": "How soon should an accepted item reach the local glossary?",
       "a": "Within 48 hours of acceptance."
      }
     ]
    }
   ]
  },
  {
   "no": "6.6",
   "title": "Module assessment",
   "minutes": null,
   "blocks": [
    {
     "type": "h",
     "text": "What the assessment looks like"
    },
    {
     "type": "table",
     "rows": [
      [
       "**Error coding**",
       "Label 20 AI mistakes with the error codes E1–E6",
       "16 of 20"
      ],
      [
       "**MT or native reviewer**",
       "Make 10 decisions using the rule in 6.3",
       "9 of 10"
      ],
      [
       "**Feedback**",
       "Submit 3 feedback items (case, code, correct reading, why)",
       "All 3 accepted by QA"
      ]
     ],
     "head": [
      "Task",
      "What you do",
      "Pass mark"
     ]
    }
   ]
  }
 ],
 "summary": [
  {
   "type": "h",
   "text": "Quick reference"
  },
  {
   "type": "table",
   "rows": [
    [
     "**E1**",
     "Did the system think this was a different language?"
    ],
    [
     "**E2**",
     "Is there slang, a misspelling, leetspeak or an emoji code it missed?"
    ],
    [
     "**E3**",
     "Was something harmless in this community treated as harmful?"
    ],
    [
     "**E4**",
     "Was the post too long in tokens, so the harmful part was never read?"
    ],
    [
     "**E5**",
     "Does the meaning depend on local culture, satire, a symbol or a local figure?"
    ],
    [
     "**E6**",
     "Did translation change the meaning or the tone?"
    ]
   ],
   "head": [
    "Code",
    "Ask yourself"
   ]
  },
  {
   "type": "p",
   "text": "**Native reviewer triggers:** slang · satire or sarcasm · political content · mixed languages · low confidence · language below its quality bar."
  },
  {
   "type": "h",
   "text": "Key takeaways"
  },
  {
   "type": "ul",
   "items": [
    "AI gets lost where language is most local: slang, mixed languages, dialects and culture.",
    "Tokenisation is unequal. Some languages need many more tokens, so long posts can be cut off before the harmful part.",
    "Newer tokenizers narrow the gap but don't close it, and romanised text can fare worst.",
    "Machine translation is fine for clear, literal, high-confidence content. One trigger is enough to send a post to a native reviewer.",
    "Codes make mistakes countable. Feedback with a case, code, correct reading and reason gets acted on."
   ]
  },
  {
   "type": "h",
   "text": "Common myths"
  },
  {
   "type": "table",
   "rows": [
    [
     "**\"Translation gets the meaning across.\"**",
     "It often loses tone, sarcasm and double meanings, and can invent harmful meanings."
    ],
    [
     "**\"Every language costs the same to process.\"**",
     "The same message can need many times more tokens in some scripts."
    ],
    [
     "**\"Romanised text is easier for AI because it uses English letters.\"**",
     "It's often misidentified as English and, on newer tokenizers, can need more tokens than the native script."
    ],
    [
     "**\"If the AI flagged it, the words must be harmful.\"**",
     "Harmless local usage is often flagged, as the \"shaheed\" case showed."
    ],
    [
     "**\"Feedback just needs to say the AI was wrong.\"**",
     "Without a code and a correct reading, it can't be counted or fixed."
    ]
   ],
   "head": [
    "Myth",
    "Reality"
   ]
  },
  {
   "type": "details",
   "title": "Sources and verification log",
   "blocks": [
    {
     "type": "p",
     "text": "Every factual claim in this workbook was checked against at least one primary source and cross-checked with a second where one existed. Token counts were measured in code with OpenAI's open-source tiktoken library (cl100k_base and o200k_base encodings). Training cases marked \"illustrative\" are invented for practice. The error codes, decision rule and feedback timelines come from the program outline; check them against your own playbook."
    },
    {
     "type": "table",
     "rows": [
      [
       "**Same text can need up to 15x more tokens across languages; unfairness happens at tokenisation (no tokenizer count claimed)**",
       "Petrov et al., NeurIPS 2023",
       "arXiv 2305.15425; project code"
      ],
      [
       "**Speakers of many languages pay more for the same information on token- priced APIs**",
       "Ahia et al., EMNLP 2023",
       "arXiv 2305.13707"
      ],
      [
       "**Token counts for the four-form message and other scripts**",
       "Measured with tiktoken",
       "Re-run on both encodings; fragments printed and checked"
      ],
      [
       "**Token counts on XLM-RoBERTa and multilingual BERT**",
       "Measured with Hugging Face tokenizers: XLM-RoBERTa (Conneau et al., 2020)",
       "Model page; multilingual BERT"
      ],
      [
       "**BERT-style models built for 512 tokens**",
       "Devlin et al., 2019 (BERT)",
       "Hugging Face BERT docs"
      ],
      [
       "**Language-ID on web text: around 5% precision for many lower-resource languages**",
       "Caswell et al., COLING 2020",
       "arXiv 2010.14571"
      ],
      [
       "**Code-mixed Hinglish is hard for models; datasets and benchmarks**",
       "Bohra et al., 2018",
       "GLUECoS, ACL 2020; L3Cube HingCorpus"
      ],
      [
       "**Emoji-based hate exposes weaknesses in hate-detection models**",
       "Kirk et al., NAACL 2022 (HatemojiCheck)",
       "arXiv 2108.05921"
      ],
      [
       "**Algospeak used to evade moderation**",
       "Steen et al., 2023",
       "CDT, \"Lost in Translation\""
      ],
      [
       "**Tools built on Modern Standard Arabic work less well on dialects**",
       "AL-QASIDA, 2024",
       "NADI 2020 shared task; University of Tripoli at NADI 2023"
      ],
      [
       "**\"Good morning\" mistranslated as \"attack them\"; arrest; Facebook apology**",
       "Gizmodo, 2017",
       "Quartz; AI Incident Database; Language Log"
      ],
      [
       "**\"Shaheed\": likely most-removed single word; Board calls blanket ban disproportionate (March 2024)**",
       "Oversight Board PAO",
       "Meta Transparency Center; EFF"
      ],
      [
       "**Al-Aqsa hashtag restricted after confusion with a designated group**",
       "AP via RealClearInvestigations, 2021",
       "Insider via Yahoo News; ACLU"
      ],
      [
       "**Xi Jinping's name mistranslated from Burmese; name missing from database; Facebook apology (2020)**",
       "Reuters via Times LIVE",
       "Al Jazeera; Global Voices; Language Log"
      ],
      [
       "**Facebook's India documents: Hindi and Bengali priorities; local-language blind spots (2021)**",
       "AP via NPR",
       "VOA; Boston Globe"
      ],
      [
       "**Most MT progress has gone to high- resource languages**",
       "NLLB Team, Nature 2024",
       "arXiv 2207.04672; Meta AI blog"
      ],
      [
       "**Brazilian vs European Portuguese: ônibus/autocarro;** rapariga **harmless in Portugal, offensive in Brazil**",
       "Berlitz; Listen & Learn",
       "Migaku; Western Union PT blog"
      ],
      [
       "**Levantine** Beddi ahwe **/ Gulf** Abgha gahwa **; written dialect growing online**",
       "Transparent Language Arabic blog",
       "Wikipedia: Levantine Arabic"
      ],
      [
       "**Reclaimed and dialect terms flagged as harmful**",
       "Sap et al., ACL 2019",
       "CDT, \"Lost in Translation\""
      ]
     ],
     "head": [
      "Claim",
      "Primary source",
      "Cross-checked with"
     ]
    }
   ]
  },
  {
   "type": "details",
   "title": "Answers to the practice questions",
   "blocks": [
    {
     "type": "h3",
     "text": "Practice: code these eight mistakes: 1 E1 · 2 E2 · 3 E2 · 4 E4 · 5 E5 · 6 E6 · 7 E3 · 8 E2."
    }
   ]
  }
 ]
};
