/**
 * The shapes on a hackathon certificate, all as vectors so it stays sharp in
 * print: the wordmark, the sponsor's mark, the dotted trophy and the pixel
 * letters. Drawn by layout.ts.
 */

/** The Klymb wordmark, ink from (60, 60) to (5175, 748). ".AI" has its own colour. */
export const KLYMB_WORD = "M60 748L60 60L281 60L281 354L526 60L800 60L553 343L805 748L544 748L398 491L281 604L281 748ZM858 748L858 60L1079 60L1079 572L1432 572L1432 748ZM1696 748L1696 481L1423 60L1677 60L1809 289L1813 289L1945 60L2186 60L1917 481L1917 748ZM2233 748L2233 60L2541 60L2604 302Q2608 315 2615.5 345Q2623 375 2631.5 410Q2640 445 2647 475L2655 475Q2660 453 2667.5 422.5Q2675 392 2683 360Q2691 328 2697 302L2760 60L3057 60L3057 748L2846 748L2846 500Q2846 460 2846.5 417.5Q2847 375 2847.5 337Q2848 299 2848 274L2840 274Q2837 294 2831.5 321Q2826 348 2820 374.5Q2814 401 2808 421L2719 748L2554 748L2464 421Q2459 401 2452.5 374.5Q2446 348 2441 321Q2436 294 2432 275L2424 275Q2425 300 2426 338Q2427 376 2427.5 418Q2428 460 2428 500L2428 748ZM3170 748L3170 60L3628 60Q3680 60 3723 81.5Q3766 103 3792 141Q3818 179 3818 229Q3818 279 3802 311Q3786 343 3760 361.5Q3734 380 3703 389L3703 393Q3739 401 3768.5 420.5Q3798 440 3816 475Q3834 510 3834 565Q3834 620 3807 661Q3780 702 3735 725Q3690 748 3634 748ZM3391 588L3559 588Q3582 588 3596 572Q3610 556 3610 524Q3610 509 3603.5 496.5Q3597 484 3585.5 477Q3574 470 3559 470L3391 470ZM3391 328L3543 328Q3559 328 3570 320.5Q3581 313 3587.5 299Q3594 285 3594 264Q3594 242 3579 226.5Q3564 211 3543 211L3391 211Z";
export const KLYMB_AI = "M3900 748L3900 549L4112 549L4112 748ZM4147 748L4398 60L4655 60L4906 748L4672 748L4643 651L4402 651L4373 748ZM4448 497L4598 497L4565 387Q4561 375 4556 358Q4551 341 4546 322Q4541 303 4536 284.5Q4531 266 4527 252L4519 252Q4515 270 4508.5 293Q4502 316 4495 340.5Q4488 365 4481 387ZM4954 748L4954 60L5175 60L5175 748Z";
/** Its K alone, ink from (60, 60) to (805, 748): on the ticket stub and the cup. */
export const KLYMB_K = "M60 748L60 60L281 60L281 354L526 60L800 60L553 343L805 748L544 748L398 491L281 604L281 748Z";

/** Xpectrum's mark, in an 872 × 504 box. */
export const XPECTRUM_MARK = "M243.5 40.2h18v18.8h-18ZM301.5 40h19.5v19.8h-19.5ZM344.2 39.8H428.8L444.8 60.8H344.2ZM149.8 68.2h18.5v17.2h-18.5ZM203.8 79.8h18.2v18.2h-18.2ZM280.8 79h19.2v19h-19.2ZM323.8 78H460.5L476.8 98.8H323.8ZM56.8 114.5h18.5v17.5h-18.5ZM184.2 118.5h18.8v18h-18.8ZM227.2 117.5h34.8v19.5h-34.8ZM285.2 117.5H493.4L508 137H285.2ZM111 143.2h17v17.2h-17ZM208.2 155.5h110.2v20.8h-110.2ZM340.5 155.2H524.5L540.5 176.5H340.5ZM164.8 158h18.5v18.5h-18.5ZM82.2 180h17.5v16.8h-17.5ZM200.8 195.5h19.2v18.2h-19.2ZM242.8 194.5h94.2v20.2h-94.2ZM358.5 194.8H557L573 215H358.5ZM12 199.2h18v17h-18ZM130 205h17v17.5h-17ZM237.2 233.5h36v20h-36ZM296 233.8H592.9L610.8 253.8H296ZM149.8 249.2h17.8v16.8h-17.8ZM73 258.2h17.2v16.8h-17.2ZM199 272.8h34.2v19h-34.2ZM255.2 272H595L577.6 292.2H255.2ZM137.8 289.8h18v17h-18ZM87.2 301.2h17.5v17.2h-17.5ZM192.2 312.5h18v18.2h-18ZM235 311.2h65.8v19.2h-65.8ZM323.5 310.8H558.2L544.9 330.5H323.5ZM232.5 348.8h22.2v20.2h-22.2ZM277.2 348.8H527.2L512.3 369.2H277.2ZM149.5 370h18v17.2h-18ZM332.2 387H495.5L480 407.5H332.2ZM219.8 391.2h17.8v18.2h-17.8ZM290.2 388.5h17.2v18.8h-17.2ZM274.2 425.2h22.5v19.5h-22.5ZM319.2 425H463.8L448.2 444.8H319.2ZM441.2 11.7L521 11.7C541 11.7 550.5 23 560 36L676 176.5C681 182.5 685 186.5 691 191L764.5 242.8C769.6 246.4 772.8 249.6 772.8 253.2C772.8 256.9 769.6 260.1 764.5 263.7L691 315.5C685 320 681 324 676 330L560 470.5C550.5 483.5 541 494.8 521 494.8L441.2 494.8L607 293.9C620 281.5 637 270.9 657 262.9C669 258.3 686 254.9 700 253.2C686 251.6 669 248.2 657 243.6C637 235.6 620 225 607 212.6L441.2 11.7Z";

/** An 8-bit star in a 100 × 100 box. */
export const STAR = "M40 0H60V25H75V40H100V60H75V75H60V100H40V75H25V60H0V40H25V25H40Z";
/** One pixel chevron, 4 × 6 units. */
export const CHEVRON = "M0 0H2V1H3V2H4V4H3V5H2V6H0V5H1V4H2V2H1V1H0Z";
/** An arrow up and to the right, in a 10 × 10 box. */
export const ARROW = "M2.6 0H10V7.4L7.6 5L2.1 10L0 7.9L5 2.4Z";

/** Dot letters, 5 × 7. */
export const PIXELS: Record<string, string[]> = {
  C: [".XXX.", "X...X", "X....", "X....", "X....", "X...X", ".XXX."],
  E: ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "XXXXX"],
  R: ["XXXX.", "X...X", "X...X", "XXXX.", "X.X..", "X..X.", "X...X"],
  T: ["XXXXX", "..X..", "..X..", "..X..", "..X..", "..X..", "..X.."],
  I: [".XXX.", "..X..", "..X..", "..X..", "..X..", "..X..", ".XXX."],
  F: ["XXXXX", "X....", "X....", "XXXX.", "X....", "X....", "X...."],
  A: ["..X..", ".X.X.", "X...X", "X...X", "XXXXX", "X...X", "X...X"],
  "0": [".XXX.", "X...X", "X..XX", "X.X.X", "XX..X", "X...X", ".XXX."],
  "1": ["..X..", ".XX..", "..X..", "..X..", "..X..", "..X..", ".XXX."],
  "2": [".XXX.", "X...X", "....X", "..XX.", ".X...", "X....", "XXXXX"],
  "3": [".XXX.", "X...X", "....X", "..XX.", "....X", "X...X", ".XXX."],
  "4": ["...X.", "..XX.", ".X.X.", "X..X.", "XXXXX", "...X.", "...X."],
  "5": ["XXXXX", "X....", "XXXX.", "....X", "....X", "X...X", ".XXX."],
  "6": ["..XX.", ".X...", "X....", "X.XX.", "XX..X", "X...X", ".XXX."],
  "7": ["XXXXX", "....X", "...X.", "..X..", "..X..", "..X..", "..X.."],
  "8": [".XXX.", "X...X", "X...X", ".XXX.", "X...X", "X...X", ".XXX."],
  "9": [".XXX.", "X...X", "X..XX", ".XX.X", "....X", "...X.", ".XX.."],
};

/** The largest dot's radius, in steps of the grid. */
export const TROPHY_DOT = 0.5385;
/** Where the K sits on the cup, in steps of the grid: its centre, its size and its turn. */
export const TROPHY_K = { x: 49.57, y: 34.79, scale: 0.02398, turn: 8.93 };
/** The trophy as a halftone: one digit per dot, 0 for none to f for the largest. */
export const TROPHY = [
  "0000000000000000000000000479aabbbbcbbbaa99876",
  "00000000000000000000005abcbba87548bbbcbcbbbbcccbba86",
  "0000000000000000000009bbbabcddc97bdddeeeeeeeeedccbabbba96",
  "00000000000000000000bbb99cdddddb9ceeeeefefffffeeddccba99aba96",
  "00000068acccb9500008cbb9adeeddb66bdddddeeeeeeeeeeddcccbba8789aa8",
  "0000597689aabddc7009dccccddddda57bdddddeeeeeeeeddddddddcb88a9768ab94",
  "000686abdddddccccb5acccccddddca58bdddeeeeeeeeeeddccccccccbba8505569ba7",
  "00678bccdddcdeedcbbaccbbcddddc959cdddddeeeeeeedddcccbcbbb99a965405888ab7",
  "00a8bcdeeeeddcdeedbaddc98bcddc949cdddeeeeeeeeedddcccccbbb89a965899abb98bb7",
  "09bacefeddbbbcdddeecccdca68bcb95acdddeeeeeeeeedddcccccbba89a850049bccccbcba",
  "0c9beeeb500059bccdeecbcccca56ababcdddeeeeeeeeedddcccccbba79a840007bcdddddccb",
  "7b9cefd50000006bccdecbccdcba6558acdddeeeeeeeeeeddccccccba8aa840008bdddddcdcca",
  "a8adeea000000000bbccbbcccccb7044569acddddeeeeeddccccbbbb98a9700049bddeddabccb6",
  "c7beed50000000000bbbbbccccbba9850699889bcddeeedddcccbcbb98aa70006acddeedcccc98",
  "b7cedc000000000000ababcccbba805888898899889abcdcdcbcbbbb88a960006acdddddccb967",
  "b7cecb0000000000000baccccbba8000048878abbbbbbbabbbccccccbbbb97789ccddccbba9ab4",
  "b8cdca00000000000007acccccba84000479a98abcccccddddddccbbbbbbbbabaa88779abccb9",
  "a8cdba000000000000089cccccba70000479999ccccccddeeeeeefeeeeedddccba77adddddd9",
  "a8cdbb000000000000089ccccba96000048a98accdddddeeeeeeffffffeeeeddcb8aceeedcc",
  "b8cdcc00000000000009acccbba96000048a98accdddddeeffeffffffffffeeecabeefeeecc00689aa985",
  "b7cddd0000000000000aacccccb96000059aa9accdddeeeffffffffffffffffebacefffedcc9999abbcddc9",
  "a6bddd400000000000099bbbbaa85000058a98acccdddeeeeeeeeeeefeeeeeeda9ceeeeec9668accccccbcca5",
  "97bded70000000000009acbcbba84000069a99bccddddeeefeefffffffffffedaadeffeec9bcdddddddeddcaa6",
  "88aceda0000000000009abbbbaa84000069a89bccddddeeeffefefffffeeeeec9adeefedcbccdeeeeddcddedb84",
  "4aaceec0000000000009abbbbaa84000069a9abccddddeeefeeeeffffffeeeec9bdeeeedcceeeeeddcbcccdeeba",
  "0b8beed5000000000009abbbba974000079a8abcccdddeeeeeefffffffffeeeb9cefefedeeeeeb960069abcdeeb7",
  "099bdeda000000000009abbbba97000007aa8acccddddeeeeeeffffffffffedb9defffedeed9400000005bbbeedc",
  "06badeec400000000009abbbbba8400448aa9bcddddddeeeeffefffffffeefdbadefffedd9000000000006caceed",
  "00c9ceeca00000000009abbbba97000048aa9bcddddddeeeefeeefffffeeeedaaeffffdcb0000000000000a9bded7",
  "009abdfeb40000000009abbbba97000058aa9bcddddddeeeeeeefffffeeeeecabeffffdc9000000000000079acdc9",
  "000caceec90000000009abbbba97000059aa9ccddddddeeefeefffffffeefecacfffffdc7000000000000059acdb9",
  "0008bbdee97000000009abbbaa96000069aa9cdddddddeeeeefffffffffffdbadfffeedc00000000000000599cdb9",
  "0000cacdec95000000099babaa96000069ba9cdedddddeeeeeffffffffffedbbdffffecb0000000000000079acdb8",
  "00006cbceeb8400000099aabaa96000079baacdddddddeeeefffffffffffedacefffeec90000000000000099adeb6",
  "00000acbdeea900000099babba9700007abaaddeddddeeeeefffffffffffecadeffffed500000000000000c8beed",
  "000000bbcdeda90000088aabaa9600008abaaddeeeeeeeeffffffffffeeeecadefefedc000000000000005c8ceed",
  "0000005ccceeeaa500088aabbaa740048bcabdeeeeeeeeffffffffffffffebbeffffedb00000000000000abadfeb",
  "00000006cbceedaa80088aabbba740059bcaceeeeeeeeeffffffffffffffdbceffffed800000000000000c8befd7",
  "000000007cccdeebba497aabbba850059bcbceeeeeeeefffffffffffffffdbdfffffed000000000000009b9deed",
  "0000000007cbcdeecbba6aabbba840059bcbceeeeeeefffffffffffffffecbefffffdb00000000000005c9befd9",
  "00000000006bccdeedbc7abbbba95006accbdeeeeeeefffffffffffefffeccefffffd70000000000000aaadffd",
  "000000000005bbcdeedc7abbcbb96047acdbdeeeeefffffffffffffeeeeecdeffffed00000000000008a9befe9",
  "0000000000000abccded9abcccb96007acdcdffeeffffffffffffffeeeedceeffffeb000000000000799adfec",
  "000000000000007bcccda9bcccba7047addcdfffeffffffffefffffeeeddceefefed500000000000788aceed6",
  "0000000000000004abdcb9bccdcb8558bddcefffeffffffffffffffeeedddeffffed00000000000778acefea",
  "000000000000000007abc8bddddc9669bdddefefefffffffffefffffeedceeefffe90000000000858bceeeb",
  "00000000000000000007a9cddddca779bdedeffffffffffffffffffffeddefefffd4000000008959bceedb",
  "0000000000000000000009bddeddb879bdedeeefeeeeffeeeeeeeffffecdeeefeea00000008a67bbceedb",
  "0000000000000000000009beeeeec98aceeeeffffffffffffffffffffedefffffe4000059a77bccdeedb",
  "0000000000000000000006aeefeeca99ceeeeffffffffffffffffffffddeffffeb05788658bccdeeec8",
  "0000000000000000000000adefffdb99befeefffffffffffffffffffeddffffedcb96679bccdeefec6",
  "00000000000000000000008defffdb99bdfeefffffffffffffffffffdcefffed8889accccdeefed9",
  "00000000000000000000004cefffeca9bdfeeffffffffffffffffffeddefffeeddddccddeeeeda4",
  "00000000000000000000000adfffedb8aceeeffffffffffffffffffdcefffeddcddeeeeeeed9",
  "000000000000000000000005dffffdb99ceeeffffffffffffffffffcdffffeefefeeeedda6",
  "000000000000000000000000aefffec99bdddeefefeffffffeefffdbdeffedddddcba7",
  "0000000000000000000000000ceffed97adddefffffffffffffffebceffed5",
  "00000000000000000000000007cefeda78bdceefffffffffffffecaeffed7",
  "000000000000000000000000008deeeb759ccdeeefffffffffeedaceeed8",
  "000000000000000000000000000adddc957bccdeeeeffffffeedbbdeec8",
  "00000000000000000000000000009cdcb649bbdddeefffffeedb9dddb7",
  "000000000000000000000000000008bcc9569bcdddeefffeedb9cddb5",
  "0000000000000000000000000000008cdc957bbddeeffffeedaddda",
  "00000000000000000000000000000006bcc95abddeeffffedbddb6",
  "0000000000000000000000000000000009cca8bdefefffedcdc8",
  "0000000000000000000000000000000004acccaceffffedcb7",
  "000000000000000000000000000000000b98bacdeffeea7",
  "000000000000000000000000000000006ccccdeeeedec6",
  "000000000000000000000000000000000cc9cdeeedcada",
  "0000000000000000000000000000000009dbcdeeeecada",
  "00000000000000000000000000000000008cdeefeedcd",
  "00000000000000000000000000000000005dcddeeec7",
  "00000000000000000000000000000000008c7cdedd7",
  "0000000000000000000000000000000000ab7cdebc",
  "0000000000000000000000000000000000b98cddbc",
  "0000000000000000000000000000000004c89cddbc",
  "0000000000000000000000000000000009a9bdeebc",
  "000000000000000000000000000000007a8cefffde4",
  "00000000000000000000000000000006656cefffde6",
  "0000000000000000000000008bbcccc9507bdefecdb",
  "00000000000000000000008cdda9bca8a89cdefecdc6",
  "000000000000000000008bbcdd99a8acdddddeeecbccb8",
  "00000000000000000009bcb8cddccdddeddedddcb79cddc9",
  "0000000000000000000ccccdccdeeeeeeeeeeedcba6bdedcc9",
  "0000000000000000004bcbcdcbacddeeeeeeeeeeddbacdddcca",
  "0000000000000000008decbdcb857bdeeeeeeeeeeeecbca9bcd8",
  "000000000000000000adfeeccca989aacdeeeeeedddddb98bddc9",
  "000000000000000000ceffec97bddccccddddeefefeeecacddcdc8",
  "000000000000000007cfffeb707bcbddddddeeefeeeedbbdddcdc9",
  "0000000000000004bddfffdb608bbacddddedeeededddccccccdc9",
  "000000000000000bcdefffda449bbacdddddeeeeeedddca6bcddb8",
  "000000000000007bccdeeec8059babcddddddeeeeedddc95bdddb8",
  "0000000000000089bcdbddb706ab9bcdddddeeeeeedddc86cdddb7",
  "000000000000009caaccb88507ab9bccccdddeeedddddc86ccdda6",
  "000000000000007ddc8abb7547bbacddddddeeeeeedddc77cdddb9",
  "000000000000000bddca789956999bcccdddeeeeeedddc77cdddbb8",
  "0000000000000000bddb94488aba9bbbbcdeeeeeeedddc68cddc9cc",
  "000000000000000007bb80047abbccccddeedeedddcccb67bcccbcb7",
  "00000000000000000006a9547999bcddddeeeeeeeeeeed9addddddc",
  "00000000000000000000008aaa99bccdddeeefeeeeedeedbbcdeedc",
  "000000000000000000000000079abcccdeeeffffefeeeedaadeeeca",
  "0000000000000000000000000000079bcdddeeeeeeeeeec8bdddd9",
  "000000000000000000000000000000000078abcddeeeedcabca8",
];
