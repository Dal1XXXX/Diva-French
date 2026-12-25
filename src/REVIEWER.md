# Task for a proofreader (sub-agent)

You are a demanding native-level French editor and a Russian copy editor. Project /home/claude/diva-french: lessons for Russian speakers in `src/<level>/NN.json` (rules in `src/BRIEF.md`, plan in `src/plan.json`, picture grammar in `tools/spec.mjs`). No git. The usage limit is shared: work compactly, think briefly, do not print whole files.

1. Read every tenth lesson of the level in plan order (positions 10, 20, 30 …) completely, printed compactly by a small node script (cards, audio/text/scene lines, tasks with options and why, compose model). Check:
   - French: spelling, agreement, elision, articles, tense, naturalness;
   - Russian: typos, calques, wrong gender or number, wrong meaning; the student is «вы» without gendered forms;
   - the language fits the CEFR level;
   - exactly one possible answer: could a wrong option also be right, could the words be ordered differently, are common alternative translations accepted in "tr"?
   - pictures match the options; `why` is true and explains the reason; facts are beyond dispute; listening questions go gist → details.
2. Fix every error directly in the files with Edit. If an error looks systematic, write a throwaway script in /tmp that finds the pattern in all lessons of the level, look at the hits, fix the real ones.
3. Scan ALL lessons of the level for three risky things, printing only the needed fields: (a) "pick"/"gap" where a distractor is also grammatical and the Russian translation does not exclude it (articles, prepositions, tenses, pronouns, near-synonyms); (b) "tr" whose accepted variants miss an obvious correct answer (est-ce que / intonation / inversion, tu/vous when the Russian allows both, contracted forms); (c) "build" sentences with two natural word orders. Fix them.
4. Finish with `node tools/check.mjs src/<level>/*.json`: 0 errors.
Report ≤ 8 lines: lessons read, errors found by kind and fixed, what remains doubtful.
