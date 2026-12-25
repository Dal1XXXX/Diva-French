# Task for a course planner (sub-agent)

"Le petit café" is a French course for Russian speakers (repo /home/claude/diva-french), levels A2–C2. A level is a walk through one Paris district; a chapter is a real street or place there with 10 lessons. You write the plan of the level(s) you are given into `src/plan_<level>.txt`; only that file is yours. No git. Work compactly.

Format (see `src/plan_a1.txt`, a finished example of the now unused level A1, and the characters in `src/BRIEF.md`):
```
@A2 | Le Marais | Маре
# Place des Vosges | Тема главы по-русски (2–4 слова)
type | Titre français | Русское название | Цель: что ученик сможет, 3–8 слов | старый id, если есть
```
`type`: grammar words listen read write video talk. Exact numbers per level (grammar/words/listen/read/write/video/talk) and chapters:
- A2: 55/45/35/20/20/15/10, 20 chapters · B1: 55/45/40/25/25/20/10, 22 · B2: 45/35/35/25/30/20/10, 20 · C1: 25/20/25/20/25/10/5, 13 · C2: 15/10/15/15/20/10/5, 9.
Every chapter has 10 lessons and one topic; grammar and words come first, then listening, reading, video, writing or talk that use them. Order of types varies between chapters.
Districts: A2 Le Marais (Маре), B1 Quartier latin (Латинский квартал), B2 Saint-Germain (Сен-Жермен), C1 Île Saint-Louis (Остров Сен-Луи), C2 L'Opéra (Опера). Places must really be in that district.

Rules
- Full CEFR syllabus of the level: all grammar that belongs there, in a sensible order, each point once, later combined; vocabulary fields; text types (DELF/DALF). A2 starts with a quick refresh of A1 essentials inside new situations, because students start here.
- Topics to weave in: coffee, cinema, drawing, music and podcasts, history of France, travel, work, everyday life; adult, witty, concrete. Each lesson is its own situation: no two lessons with the same idea, no numbered series, no "revision 1/2".
- Titles concrete and lively, French titles unique across all levels. No songs, quotations, real film characters, politics, religion, living persons.
- Lessons in `src/old_<level>.json` already exist: every one of them must appear in the plan with its id in the last column (title and type may be improved, the grammar point or word field stays).
- YouTube lessons: type video, French title starts with «En vidéo : », topic for which good public videos surely exist (city, craft, museum, food, transport, nature, history). Exactly A2 5, B1 6, B2 7, C1 4, C2 3 of them; the other video lessons are our own animated scenes with 2–3 characters.
- Check: `node tools/plan.mjs` must show the exact numbers for your level and no errors for it (other levels may still be incomplete). Repeated titles: change yours.
Final report ≤ 4 lines.
