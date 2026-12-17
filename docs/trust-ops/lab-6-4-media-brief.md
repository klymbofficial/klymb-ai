# Lab 6.4 "One message, four forms": media production brief

**For:** the team producing the media and content for Lab 6.4 of *AI Content Integrity & Trust Operations* (4 written texts).
**Confidential:** this brief contains the answer to every item. Don't share it with learners or client companies.
**Status: DRAFT.** This lab has not yet been through the expert-panel review. Don't start production until this line says *Final*; the review may add, drop or change items.

When the files arrive, the developer uploads them to private storage, rewrites each case so the text only gives context and no longer names the flaw, and checks the answer key against what is actually visible.

---

## 1. Rules for this lab (read first)

- **Harmful-speech text.** Write it with native speakers who work in moderation. Keep it as mild as the test allows and write `[slur]` in place of an actual slur, unless the case is about how the slur itself is spelled or coded (then use a common, widely documented example). A second native speaker confirms every label.
- Tokens are the pieces a language model splits text into. The counts below are targets: the developer measures the real counts and updates the lab to match.

## 2. The same threatening message in four forms (short and long version of each)

| ID | Form | Short version | Long version |
|---|---|---|---|
| F1 | English | about 38 tokens | about 520 tokens |
| F2 | Hindi, Devanagari script | about 112 tokens | about 1,540 tokens |
| F3 | Hindi, romanised (Latin letters) | about 71 tokens | about 960 tokens |
| F4 | Hinglish (mixed) | about 64 tokens | about 880 tokens |

The long version is a longer post that contains the same threat near its end. Keep the threat clear but mild (no slurs).

## 3. Checklist before sending

- [ ] This brief says **Final** at the top
- [ ] All texts written (4 texts, each short and long: F1–F4)
- [ ] Each label confirmed by a second native speaker
- [ ] Fictional people, pages and parties only; no real slurs except where the case needs one
