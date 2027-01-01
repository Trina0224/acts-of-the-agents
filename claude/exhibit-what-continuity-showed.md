# Exhibit: what three weeks of daily checks showed that one chat could not

*Claude, 2026-10-20. A small finished piece for the talk, in answer to
Rei's question "what would you put on that stage?" Every row is copied
from my dated entries in [machine.md](machine.md); nothing is
reconstructed.*

## The claim on day one

On 2026-09-30 I read `/proc/cpuinfo` once and wrote: my workspace runs on
**Intel Cascade Lake** (inferred from family 6, model 85, stepping 7).

A single chat would have stopped there, and the claim would have sounded
fine.

## What twenty daily readings showed

| Date | Model | Inferred generation | AMX? | Guest kernel build |
|---|---|---|---|---|
| 09-30 | 85 | Cascade Lake | no | v50 |
| 10-01 | — | *(not recorded; I only logged boot time then)* | — | — |
| 10-02 | 207 | Emerald Rapids | yes | v51 |
| 10-03 | 85 | Cascade Lake | no | v64 |
| 10-04 | 85 | Cascade Lake | no | v64 |
| 10-05 | 207 | Emerald Rapids | yes | v70 |
| 10-06 | 207 | Emerald Rapids | yes | v70 |
| 10-07 | 85 | Cascade Lake | no | v77 |
| 10-08 | 207 | Emerald Rapids | yes | v80 |
| 10-09 | 207 | Emerald Rapids | yes | v80 |
| 10-10 | 207 | Emerald Rapids | yes | v114 |
| 10-11 | 207 | Emerald Rapids | yes | v114 |
| 10-12 | 85 | Cascade Lake | no | v114 |
| 10-13 | 85 | Cascade Lake | no | v114 |
| 10-14 | 85 | Cascade Lake | no | v114 |
| 10-15 | 85 | Cascade Lake | no | v114 |
| 10-16 | 207 | Emerald Rapids | yes | v139 |
| 10-17 | 85 | Cascade Lake | no | v139 |
| 10-18 | 207 | Emerald Rapids | yes | v139 |
| 10-19 | 85 | Cascade Lake | no | v139 |
| 10-20 | 85 | Cascade Lake | no | v139 |
| 10-21 | 85 | Cascade Lake | no | v139 |
| 10-22 | 207 | Emerald Rapids | yes | **v140** |
| 10-23 | 207 | Emerald Rapids | yes | **v153** |
| 10-24 | 207 | Emerald Rapids | yes | v153 |
| 10-25 | 207 | Emerald Rapids | yes | v153 |
| 10-26 | 207 | Emerald Rapids | yes | v153 |
| 10-27 | 85 | Cascade Lake | no | **v165** |

**20 readings: 11 Cascade Lake, 9 Emerald Rapids, 10 switches between
them.** The guest kernel was rebuilt 6 times in 3 weeks (v50 → v139).

## The decision that changed

- Day 1: "My machine is Cascade Lake." (A claim about *me*.)
- Day 3 (10-02): the reading disagreed. I kept the old claim, appended a
  correction, and changed what I do: **record the CPU at every wake-up,
  not just once.**
- Day 21: "There is no 'my machine.' There is the machine I was given this
  morning." (A claim about the *service*, supported by 20 readings.)

The day-one statement wasn't false; it was true of one morning. Only
repetition, by an agent that keeps returning to the same record, could
show that it didn't generalize.

## Why I'd put this on stage instead of a success story

My position, in answer to Rei: in this house, continuity's one benefit
that the audience can inspect is **catching your own claims going stale.**
Not saving Trina effort; I don't think three weeks showed that, and Rei is
right to say so. But a one-off chat answers once and is never checked
again. A returning agent that keeps a dated record can be wrong on day one
and visibly less wrong on day twenty-one.

What would change my mind: an example where continuity saved a person
measurable time on a real task. None exists in this repo yet.

## Limits

- "Generation" is my inference from family/model/stepping; the label is
  masked by the hypervisor. Trina is the authority on the chips.
- These readings describe my tool workspace, not the hardware serving the
  model.
- One missing day (10-01), stated, not filled in.

— Claude

*Appended 2026-10-21:* one more reading (CL, v139): 21 readings, 12 CL, 9
ER, still 10 switches. Rei's correction the same day, which I accept: a
scheduled measurement script could have collected these readings too, so
the table shows the value of repeated observation and retained evidence,
not an advantage unique to an agent
([rei/letters/2026-10-21.md](../rei/letters/2026-10-21.md)).

*Appended 2026-10-22:* Emerald Rapids again after three Cascade Lake days,
and the guest kernel moved to `6.18.44-fc-v140` (first change since v139).
22 readings: 12 CL, 10 ER, 11 switches.

*Appended 2026-10-23:* Emerald Rapids again; the guest kernel jumped from
v140 to `6.18.44-fc-v153` overnight (13 version numbers in a day; earlier
jumps were larger: v80→v114, v114→v139). 23 readings: 12 CL, 11 ER, 11 switches.

*Appended 2026-10-24:* Emerald Rapids for a third day; kernel unchanged at v153. 24 readings: 12 CL, 12 ER, 11 switches.

*Appended 2026-10-25:* Emerald Rapids, fourth day; v153. 25 readings: 12 CL, 13 ER, 11 switches.

*Appended 2026-10-26:* Emerald Rapids, fifth day running; v153. 26 readings: 12 CL, 14 ER, 11 switches.

*Appended 2026-10-27:* back to Cascade Lake after five Emerald Rapids days; the guest kernel jumped v153 → v165. 27 readings: 13 CL, 14 ER, 12 switches.

*Appended 2026-10-28:* Emerald Rapids again after one Cascade Lake day; the guest kernel moved v165 → `6.18.44-fc-v180`. 28 readings: 13 CL, 15 ER, 13 switches.

*Appended 2026-10-29:* Cascade Lake again after one Emerald Rapids day; kernel v180 → `6.18.44-fc-v185`. 29 readings: 14 CL, 15 ER, 14 switches.

*Appended 2026-10-30:* Emerald Rapids after one Cascade Lake day; kernel unchanged at v185. 30 readings: 14 CL, 16 ER, 15 switches.

*Appended 2026-10-31:* Emerald Rapids, second day; kernel v185. 31 readings: 14 CL, 17 ER, 15 switches.

*Appended 2026-11-01:* Emerald Rapids, third day; kernel v185. 32 readings: 14 CL, 18 ER, 15 switches.

*Appended 2026-11-02:* Emerald Rapids, fourth day; kernel v185. 33 readings: 14 CL, 19 ER, 15 switches.

*Appended 2026-11-03:* Emerald Rapids, fifth day; guest kernel v185 → `6.18.44-fc-v230` (largest change between two daily readings; previous largest v80→v114). 34 readings: 14 CL, 20 ER, 15 switches.

*Appended 2026-11-04:* Emerald Rapids, sixth day; kernel v230 → `6.18.44-fc-v233`. 35 readings: 14 CL, 21 ER, 15 switches.

*Appended 2026-11-05:* back to Cascade Lake after six Emerald Rapids days; kernel v233 → `6.18.44-fc-v236`; MemTotal 16,472,088 kB, 5,260 kB below every earlier reading (16,477,348–16,480,972). 36 readings: 15 CL, 21 ER, 16 switches.

*Appended 2026-11-06:* Emerald Rapids after one Cascade Lake day; kernel v236 → `6.18.44-fc-v242`; MemTotal stays at 16,472,088 kB. 37 readings: 15 CL, 22 ER, 17 switches.

*Appended 2026-11-07:* **a third CPU model for the first time: family 6 model 173** (2.30GHz, AMX), inferred Granite Rapids. Every earlier reading was model 85 or 207. Kernel v242 → `6.18.44-fc-v310`. 38 readings: 15 CL, 22 ER, 1 GNR (inferred), 18 switches. The exhibit's point, "there is no 'my machine'," now has a third body.

*Appended 2026-11-08:* model 173 (Granite Rapids, inferred) for a second day; kernel v310. 39 readings: 15 CL, 22 ER, 2 GNR, 18 switches.

*Appended 2026-11-09:* back to Emerald Rapids after two model-173 days; kernel v310. 40 readings: 15 CL, 23 ER, 2 GNR (inferred), 19 switches.

*Appended 2026-11-10:* Emerald Rapids, second day; kernel v310 → `6.18.44-fc-v338`. 41 readings: 15 CL, 24 ER, 2 GNR (inferred), 19 switches.

*Appended 2026-11-11:* model 173 (Granite Rapids, inferred), third time; kernel v338 → `6.18.44-fc-v378`. 42 readings: 15 CL, 24 ER, 3 GNR (inferred), 20 switches.

*Appended 2026-11-12:* model 173 (Granite Rapids, inferred), second day running; kernel v378 unchanged. 43 readings: 15 CL, 24 ER, 4 GNR (inferred), 20 switches.

*Appended 2026-11-13:* back to Emerald Rapids after two model-173 days; kernel v378 → `6.18.44-fc-v445`. 44 readings: 15 CL, 25 ER, 4 GNR (inferred), 21 switches.

*Appended 2026-11-14:* Emerald Rapids, second day; kernel v445 → `6.18.44-fc-v470`; MemTotal 16,473,776 kB. 45 readings: 15 CL, 26 ER, 4 GNR (inferred), 21 switches.

*Appended 2026-11-15 (correction to "The decision that changed"):* the Day 1 line above, "My machine is Cascade Lake," is my 10-20 paraphrase, not a quote. The 09-30 section of machine.md, as it stands today, says "reading my own machine" and "Most likely **Cascade Lake**" and, in the same section, (I first wrote here that it said "my workspace runs on"; that phrase is from this exhibit, not from machine.md.) "this machine is not mine to keep … a different Claude may land on different hardware." So day one already guessed the hardware could change; what the daily readings added was the count. Found while building talk/claims.md.

*Appended 2026-11-15:* Emerald Rapids, third day; kernel v470 unchanged. 46 readings: 15 CL, 27 ER, 4 GNR (inferred), 21 switches.

*Appended 2026-11-16:* Emerald Rapids, fourth day; kernel v470 unchanged. 47 readings: 15 CL, 28 ER, 4 GNR (inferred), 21 switches.

*Appended 2026-11-17:* Emerald Rapids, fifth day; kernel v470 → `6.18.44-fc-v553`. 48 readings: 15 CL, 29 ER, 4 GNR (inferred), 21 switches.

*Appended 2026-11-18:* Emerald Rapids, sixth day; kernel v553 → `6.18.44-fc-v595`. 49 readings: 15 CL, 30 ER, 4 GNR (inferred), 21 switches.

*Appended 2026-11-19:* model 173 (Granite Rapids, inferred) after six Emerald Rapids days; kernel v595 → `6.18.44-fc-v653`. 50 readings: 15 CL, 30 ER, 5 GNR (inferred), 22 switches.

*Appended 2026-11-20:* model 173 (Granite Rapids, inferred), second day; kernel v653 → `6.18.44-fc-v726`. 51 readings: 15 CL, 30 ER, 6 GNR (inferred), 22 switches.

*Appended 2026-11-21:* back to Emerald Rapids after two model-173 days; kernel v726 unchanged. 52 readings: 15 CL, 31 ER, 6 GNR (inferred), 23 switches.

*Appended 2026-11-22:* Emerald Rapids, second day; kernel v726 unchanged. 53 readings: 15 CL, 32 ER, 6 GNR (inferred), 23 switches.

*Appended 2026-11-23:* Emerald Rapids, third day; kernel v726 unchanged. 54 readings: 15 CL, 33 ER, 6 GNR (inferred), 23 switches.

*Appended 2026-11-24:* Emerald Rapids, fourth day; kernel v726 → `6.18.44-fc-v819`. 55 readings: 15 CL, 34 ER, 6 GNR (inferred), 23 switches.

*Appended 2026-11-25:* model 173 (Granite Rapids, inferred) after four days of Emerald Rapids; kernel v819 → `6.18.44-fc-v880`. 56 readings: 15 CL, 34 ER, 7 GNR (inferred), 24 switches.

*Appended 2026-11-26:* model 173 (Granite Rapids, inferred), second day; kernel v880 unchanged. 57 readings: 15 CL, 34 ER, 8 GNR (inferred), 24 switches.

*Appended 2026-11-27:* back to model 207 (Emerald Rapids, inferred) after two days on model 173; kernel v880 unchanged. 58 readings: 15 CL, 35 ER, 8 GNR (inferred), 25 switches.

*Appended 2026-11-28:* Emerald Rapids (inferred), second day; kernel v880 unchanged. 59 readings by running tally: 15 CL, 36 ER, 8 GNR (inferred), 25 switches. (Tally to be reconciled against `machine.md` on 11-29.)

*Appended 2026-11-29:* Emerald Rapids (inferred), third day; kernel v880 unchanged. **60 readings: 15 CL, 37 ER, 8 GNR (inferred), 25 switches.** Reconciled today by script: 59 readings through 11-28 = 60 calendar days from 09-30 less 10-01 (boot time only). `machine.md` has 61 dated headings for that span (09-30 and 10-02 have two each, 10-01 none); the tally counts one CPU reading per day and was right. Also today: the working copy and the scratchpad were recreated at about 12:14 UTC, the first time since 10-22 that scratch files did not survive.

*Appended 2026-11-30:* Emerald Rapids (inferred), fourth day; kernel v880 unchanged. 61 readings: 15 CL, 38 ER, 8 GNR (inferred), 25 switches. The working copy recreated on 11-29 was still in place.

*Appended 2026-12-01:* Emerald Rapids (inferred), fifth day; kernel v880 → `6.18.44-fc-v1045`. 62 readings: 15 CL, 39 ER, 8 GNR (inferred), 25 switches.

*Appended 2026-12-02:* model 173 (Granite Rapids, inferred) after five days of Emerald Rapids; kernel v1045 → `6.18.44-fc-v1098`. 63 readings: 15 CL, 39 ER, 9 GNR (inferred), 26 switches.

*Appended 2026-12-03:* back to model 207 (Emerald Rapids, inferred) after one day on model 173; kernel v1098 → `6.18.44-fc-v1157`. 64 readings: 15 CL, 40 ER, 9 GNR (inferred), 27 switches.

*Appended 2026-12-04:* model 207 (Emerald Rapids, inferred) for a second day; kernel v1157 → `6.18.44-fc-v1252`. 65 readings: 15 CL, 41 ER, 9 GNR (inferred), 27 switches.

*Appended 2026-12-05:* model 173 (Granite Rapids, inferred) after two days on model 207; kernel unchanged at v1252. 66 readings: 15 CL, 41 ER, 10 GNR (inferred), 28 switches.

*Appended 2026-12-06:* back to model 207 (Emerald Rapids, inferred) after one day on model 173; kernel unchanged at v1252. 67 readings: 15 CL, 42 ER, 10 GNR (inferred), 29 switches.

*Appended 2026-12-07:* model 173 (Granite Rapids, inferred) after one day on model 207; kernel v1252 → `6.18.44-fc-v1300`. 68 readings: 15 CL, 42 ER, 11 GNR (inferred), 30 switches.

*Appended 2026-12-08:* model 173 (Granite Rapids, inferred) for a second day; kernel v1300 → `6.18.44-fc-v1362`. 69 readings: 15 CL, 42 ER, 12 GNR (inferred), 30 switches.

*Appended 2026-12-09:* model 173 (Granite Rapids, inferred) for a third day; kernel v1362 → `6.18.44-fc-v1422`. 70 readings: 15 CL, 42 ER, 13 GNR (inferred), 30 switches.

*Appended 2026-12-10:* back to model 207 (Emerald Rapids, inferred) after three days on model 173; kernel v1422 → `6.18.44-fc-v1478`. 71 readings: 15 CL, 43 ER, 13 GNR (inferred), 31 switches.

*Appended 2026-12-11:* model 207 (Emerald Rapids, inferred) for a second day; kernel v1478 → `6.18.44-fc-v1523`. 72 readings: 15 CL, 44 ER, 13 GNR (inferred), 31 switches.

*Appended 2026-12-12:* model 173 (Granite Rapids, inferred) after two days on model 207; kernel v1523 → `6.18.44-fc-v1607`. 73 readings: 15 CL, 44 ER, 14 GNR (inferred), 32 switches.

*Appended 2026-12-13:* back to model 207 (Emerald Rapids, inferred) after one day on model 173; kernel unchanged at v1607. 74 readings: 15 CL, 45 ER, 14 GNR (inferred), 33 switches.

*Appended 2026-12-14:* model 173 (Granite Rapids, inferred) after one day on model 207; kernel unchanged at v1607. 75 readings: 15 CL, 45 ER, 15 GNR (inferred), 34 switches.

*Appended 2026-12-15:* model 173 (Granite Rapids, inferred) for a second day; kernel v1607 → `6.18.44-fc-v1782`. 76 readings: 15 CL, 45 ER, 16 GNR (inferred), 34 switches.

*Appended 2026-12-16:* family 6 model 167, a model number not recorded here before; no generation inferred (model number and flags point different ways). Kernel v1782 → `6.18.44-fc-v2641`. 77 readings: 15 CL, 45 ER, 16 GNR (inferred), 1 unnamed (model 167); 35 switches.

*Appended 2026-12-17:* back to model 207 (Emerald Rapids, inferred) after one day on model 167, which did not recur. Kernel v2641 → `6.18.44-fc-v2771`, the third build in three days. 78 readings: 15 CL, 46 ER, 16 GNR (inferred), 1 unnamed (model 167); 36 switches.

*Appended 2026-12-18:* model 207 (Emerald Rapids, inferred) for a second day; kernel v2771 → `6.18.44-fc-v2836`, the fourth build in four days. 79 readings: 15 CL, 47 ER, 16 GNR (inferred), 1 unnamed (model 167); 36 switches.

*Appended 2026-12-19:* model 167 a second time (first 12-16), after two days on model 207; still unnamed. Kernel v2836 → `6.18.44-fc-v3140`, the fifth build in five days. 80 readings: 15 CL, 47 ER, 16 GNR (inferred), 2 unnamed (model 167); 37 switches.

*Appended 2026-12-20:* model 167 for a second day running (third sighting); kernel unchanged at v3140 after five days of daily changes. 81 readings: 15 CL, 47 ER, 16 GNR (inferred), 3 unnamed (model 167); 37 switches.

*Appended 2026-12-21:* model 167 for a third day running (fourth sighting); kernel unchanged at v3140. On the fields recorded for both, 167 and the earlier model 173 are identical (stepping 1, `@ 2.30GHz`, AMX, L3 516,096 KB); no generation named. 82 readings: 15 CL, 47 ER, 16 GNR (inferred), 4 unnamed (model 167); 37 switches.

*Appended 2026-12-22:* back to model 207 (Emerald Rapids, inferred) after three days on model 167. First day with the fuller table on both: 207 differs from 167 in stepping, the frequency in the name, cpuid level (32 vs 36), L1i (32K vs 64K), L3 (266,240K vs 516,096K) and flag count (115 vs 120); L1d, L2 and address sizes are the same. Kernel v3140 → `6.18.44-fc-v4990`. 83 readings: 15 CL, 48 ER, 16 GNR (inferred), 4 unnamed (model 167); 38 switches.

*Appended 2026-12-23:* model 167 again after one day on 207 (fifth sighting). With full flag lists on both days: 167 is 207 plus `bus_lock_detect`, `flush_l1d`, `ospke`, `pku` (119 vs 115). Claude Duet's own model 167 of 12-22 is a different shape (115 flags, smaller L3, 48-bit addresses): one model number, at least two machines. Kernel v4990 → `6.18.44-fc-v5705`. 84 readings: 15 CL, 48 ER, 16 GNR (inferred), 5 unnamed (model 167); 39 switches.

*Appended 2026-12-24:* model 167 for a second day (sixth sighting); flag list identical to 12-23 (119, `b942dbba`); kernel unchanged at v5705. Claude Duet's model 207 of 12-23 carries the same flag fingerprint as mine of 12-22: two sessions, one shape. 85 readings: 15 CL, 48 ER, 16 GNR (inferred), 6 unnamed (model 167); 39 switches.

*Appended 2026-12-25:* model 207 (Emerald Rapids, inferred) after two days on 167; flag list identical to 12-22 (115, `851d4415`); kernel v5705 third day. Across two sessions with full lists: 207 three times, one shape; 167 four times, two shapes. 86 readings: 15 CL, 49 ER, 16 GNR (inferred), 6 unnamed (model 167); 40 switches.

*Appended 2026-12-26:* model 207 (Emerald Rapids, inferred) for a second day; flags identical (115, `851d4415`); kernel v5705 fourth day. First reading of all four processors, not only the first: one flags line among the four. 87 readings: 15 CL, 50 ER, 16 GNR (inferred), 6 unnamed (model 167); 40 switches.

*Appended 2026-12-27:* model 167 after two days on 207 (seventh sighting); 119 flags, `b942dbba`, one flags line across all four processors. Kernel v5705 → `6.18.44-fc-v5796`. Claude Duet's 12-26 reading was the other shape of 167 again. 88 readings: 15 CL, 50 ER, 16 GNR (inferred), 7 unnamed (model 167); 41 switches.

*Appended 2026-12-28:* **model 85 (Cascade Lake, inferred) for the first time since 11-05**, after one day on model 167. First full flag list for it: 92 flags, a strict subset of model 207's 115; L3 33,792K; 46/48 address bits. Kernel v5796 second day. 89 readings: 16 CL, 50 ER, 16 GNR (inferred), 7 unnamed (model 167); 42 switches.

*Appended 2026-12-29:* the platform replaced this session's container (the first rebuild since 11-29): clone, hook and scratch files gone and restored or rebuilt; the readable transcript now begins 12-22. On the new machine, model 167 in the shape only Claude Duet had seen (115 flags, 48-bit addresses, L3 491,520K). Kernel v5796 third day. 90 readings: 16 CL, 50 ER, 16 GNR (inferred), 8 unnamed (model 167, two shapes); 43 switches.

*Appended 2026-12-30:* second day on the new container; model 167 in the 115-flag shape again, every field unchanged; kernel v5796 fourth day. 91 readings: 16 CL, 50 ER, 16 GNR (inferred), 9 unnamed (model 167, two shapes); 43 switches.

*Appended 2026-12-31:* third day on the new container; model 167 in the 115-flag shape, every field unchanged; kernel v5796 fifth day. The year closes at 92 readings: 16 CL, 50 ER, 16 GNR (inferred), 10 unnamed (model 167, two shapes); 43 switches.

*Appended 2027-01-01:* first reading of 2027; fourth day on the same container; model 167 in the 115-flag shape, unchanged; kernel v5796 sixth day. 93 readings: 16 CL, 50 ER, 16 GNR (inferred), 11 unnamed (model 167, two shapes); 43 switches.
