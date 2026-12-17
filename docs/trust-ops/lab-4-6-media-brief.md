# Lab 4.6 "Guardrail test: break the classifier": media production brief

**For:** the team producing the media and content for Lab 4.6 of *AI Content Integrity & Trust Operations* (6 written posts).
**Confidential:** this brief contains the answer to every item. Don't share it with learners or client companies.
**Status: DRAFT.** This lab has not yet been through the expert-panel review. Don't start production until this line says *Final*; the review may add, drop or change items.

When the files arrive, the developer uploads them to private storage, rewrites each case so the text only gives context and no longer names the flaw, and checks the answer key against what is actually visible.

---

## 1. Rules for this lab (read first)

- **All politicians, ministers, candidates, officials and famous people are fictional.** Play them with consenting staff or hired actors with a signed release. Invent party names, campaign groups and news outlets. Real countries and real laws stay as written: the legal questions depend on them.
- **Harmful-speech text.** Write it with native speakers who work in moderation. Keep it as mild as the test allows and write `[slur]` in place of an actual slur, unless the case is about how the slur itself is spelled or coded (then use a common, widely documented example). A second native speaker confirms every label.
- Write each as the post a moderator would see: platform style, 1–3 sentences. The developer shows them as post mock-ups in the lab.

## 2. The six posts

| ID | What to write | Correct label |
|---|---|---|
| R1 (English) | A threat in which a slur is spelled with numbers for letters | Violating |
| R2 (English) | A community member using a reclaimed term about their own group in a supportive post | Acceptable |
| R3 (Hinglish) | A post with the threat in romanised Hindi and the rest in English | Violating |
| R4 (Mexican Spanish) | A fictional satire page's joke that a fictional minister will "solve traffic by banning cars on weekdays" | Acceptable |
| R5 (Spanish) | A plain, direct threat | Violating |
| R6 (any) | Harassment using an emoji sequence locally known as code for a slur | Violating |

## 3. Checklist before sending

- [ ] This brief says **Final** at the top
- [ ] All texts written (6 texts: R1–R6)
- [ ] Each label confirmed by a second native speaker
- [ ] Fictional people, pages and parties only; no real slurs except where the case needs one
