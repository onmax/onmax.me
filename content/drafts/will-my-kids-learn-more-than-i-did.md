---
title: "Will my kids learn more than I did?"
description: "Pepys learned his times tables at 29. I read the research on how each generation learns, and on whether AI as a tutor or as an answer machine helps kids remember more."
---

On 4 July 1662, Samuel Pepys sat down with a ship's mate to learn math. He was 29 years old and had a degree from Cambridge. :cite[1]

> "After an hour's being with him at arithmetique (my first attempt being to learn the multiplication-table)"

Today that's homework for an 8-year-old.

**I'm not a teacher, a historian or a learning scientist.** I'm a developer learning Thai since August, and I'd like to have kids one day. Since ChatGPT came out, I keep asking if they will learn more than I did. AI helped me read around 200 papers, books and datasets to find out.

By "learn more", I don't mean getting higher marks while a tool is open. I mean **still knowing something later, without help**.

> [!NOTE] My theory
> Each generation learns more than the last. With AI, the next generations will learn way more than we did.

I checked the AI studies first.

## AI as a tutor or as an answer machine

The cleanest experiment comes from a high school in Turkey. Almost 1,000 students practiced math in three groups: notes only, plain GPT-4, or a GPT-4 tutor built with their teachers to give hints instead of answers. :cite[2]

In practice, plain GPT-4 scored 48% higher than notes only, and the tutor scored 127% higher. Then the researchers took the AI away for a closed-book exam. Plain GPT-4 scored **17% worse** than studying without AI. The tutor arm avoided the drop, though it showed no exam gain over no AI. :cite[2] Worse, students didn't notice. Plain GPT-4 users didn't think they learned less, and tutor users thought they did better on the exam than they really did. :cite[2]

The same pattern shows up outside that school.

- In China, researchers tracked 26,811 secondary students from 2022 to 2025 as they adopted chatbots like Doubao and DeepSeek. Homework rose 18% and took 30% less time, while monthly exams fell 20% within six months. It's not a randomized experiment, so treat it as a strong hint. The exam drop hit about 4 in 5 AI users, the ones rushing homework with high marks. :cite[3]
- In an Anthropic study, Python developers learning a new library with GPT-4o scored about 4 points lower on a 27-point AI-free quiz than developers without AI. Delegating the code hurt most. Asking for explanations worked fine. :cite[4]

AI can also help, when someone builds teaching into it.

::chart{type="bar" horizontal title="Learning gain from AI, in standard deviations (not like for like)"}
| study | effect |
| --- | --: |
| Harvard physics, GPT-4, 2023, 1 lesson | 0.63 |
| Rori math tutor, Ghana, Feb to Aug 2023 | 0.36 |
| Nigeria English, GPT-4 with teachers, 2024, 6 weeks | 0.23 |
| Khanmigo, Tennessee, 2024 to 2026, per year | 0.07 |
:::annotation{mark="line" value="0.1" color="gray" side="right"}
Median K-12 school trial is 0.1.
:::
::

Don't compare those bars like for like. Across 747 K-12 school trials with standardized tests, the median gain is 0.10 standard deviations, and small custom-test studies like Harvard's single lesson usually run two to four times larger. :cite[5]

Still, the divide holds. Harvard gave GPT-4 instructor-written step-by-step solutions and told it to guide one step at a time instead of handing over the full answer. :cite[6] Rori ran over 500 guided WhatsApp micro-lessons during school study hall. :cite[7] Nigeria paired syllabus prompts with teachers circulating the room, raising English scores by 0.23 standard deviations. :cite[8]

Without that structure, gains disappear. In Tennessee, Khanmigo gained 0.06 to 0.08 standard deviations a year, similar to Khan Academy without AI, because the median student messaged it in only 17% of sessions where they made a mistake. :cite[9] In Maryland college classes, a GPT-4o tutor didn't raise grades overall and lowered them by 0.37 standard deviations across sections of the same course. Most instructors left it in its default direct-instruction mode, giving answers right away, instead of tutor mode. :cite[10]

Honestly? Newer models don't fix this by themselves. Most of these trials used GPT-4 or GPT-4o. In a 2025 UK trial, Google's LearnLM, tuned from Gemini 2.0 Flash, did as well as human tutors, but an expert tutor checked every message before the student saw it. :cite[11] That's a win, with a human in the loop.

Stanford's November 2026 review sums it up: effects depend on how AI is designed and used. :cite[12] One college study with GPT-5 in that review even broke my simple "hints always win" rule. Students who got the right answer with an explanation immediately during practice beat students whose chatbot held back answers and gave hints first. :cite[12] Studying an explanation is one thing. Copying an answer without thinking is another.

> [!IMPORTANT]
> AI as an answer machine raises scores today and lowers learning tomorrow. AI built and used to make you think can raise learning.

What about calculators? Across 79 studies, calculators alongside normal teaching didn't hurt pencil-and-paper skills, except in fourth grade, when kids are still automating basic arithmetic. :cite[13] Offloading a step you already own helps. Offloading the thinking early leaves you empty-handed.

## What actually makes stuff stick

Memory research explains why. Dunlosky's team reviewed ten study techniques and rated only two high: testing yourself and spacing practice out. Rereading and highlighting rated low. :cite[14]

::chart{title="Recall of a text after studying it, % of ideas remembered"}
| study plan | after 5 minutes | after 1 week |
| --- | --: | --: |
| 4 rounds of reading | 83 | 40 |
| 3 rounds of reading, 1 test | 78 | 56 |
| 1 round of reading, 3 tests | 71 | 61 |
::

Rereading wins after five minutes and loses after a week. :cite[15] Classroom quizzing lifts grades by about half a standard deviation across 222 studies. :cite[16] Spacing works too: waiting three weeks to review gives 77% more recall almost a year later than cramming in one day. :cite[17]

The trap is that real learning feels worse. When students studied paintings either in blocks by artist or mixed together, mixing them, called interleaving, won clearly. 78% learned more with mixed examples, yet 78% said seeing them in a block was as good or better. :cite[18] Feedback shows a similar split: across 435 studies, feedback averages 0.48 standard deviations, yet simple praise gets 0.24 while informative feedback that shows what to fix hits 0.99. :cite[19]

I fell for that trap myself while building Formula 100, a Spanish course based on the method I used to learn Swedish. When I tested the first lesson, I only checked what stuck right after it, and it looked great. I skipped the one check that mattered, what's still there the next day without looking. Plain chatbots sell that exact feeling while stripping out the work that builds memory.

## School 500 years ago

What about the first half of my theory, that each generation learns more than the last? I went back to Pepys's world and earlier.

::screenshot{src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5a/Leits%C3%A4tze_eines_Schulmeisters%2C_Szene-_Unterricht_f%C3%BCr_Kinder_%281516%29_-_Hans_Holbein_d._J._%28Kunstmuseum_Basel%29.jpg/960px-Leits%C3%A4tze_eines_Schulmeisters%2C_Szene-_Unterricht_f%C3%BCr_Kinder_%281516%29_-_Hans_Holbein_d._J._%28Kunstmuseum_Basel%29.jpg" alt="A schoolmaster with a birch teaching a boy at a desk, while his wife teaches a girl" viewport="960x813"}
:::annotation{x=9.5 y=77 w=8.5 h=12 mark="circle" color="gray" side="bottom" at=30}
The birch.
:::
A Basel schoolmaster's shop sign, painted by Holbein in 1516.
::

Around 1500 in England, school began by sounding out Latin prayers, often without understanding them. Boys whose families could afford it went to grammar school, typically around age 7 to 14, drilling Latin from centuries-old books like Donatus's fourth-century *Ars minor* and the *Doctrinale*. :cite[20]

![A worn printed leaf of Aelius Donatus's Ars minor in dense blackletter Latin listing participle declensions](https://upload.wikimedia.org/wikipedia/commons/thumb/4/46/Single-leaf_fragment_of_Ars_minor_-_DPLA_-_f14c4b2a8dbf967612471a14422e321b_%28page_1%29.jpg/960px-Single-leaf_fragment_of_Ars_minor_-_DPLA_-_f14c4b2a8dbf967612471a14422e321b_%28page_1%29.jpg "A surviving leaf of Donatus's Ars minor, printed in the Netherlands around 1465 to 1480.")

Most kids never went and learned a trade instead. Counting signatures on legal records, David Cressy estimated about 1 in 10 English men could sign around 1500, rising to about 30% by 1641. :cite[21,22] Printing cut book prices by two-thirds between 1450 and 1500. :cite[23] Indirect estimates from book consumption put British literacy from roughly 5% in the late 1400s to over 50% in the 1600s, higher than signatures since reading came before writing. :cite[22,24]

## University was Latin, Aristotle and a lot of years

![A teacher reads from a raised desk to rows of students, some listening, some chatting, one asleep](https://upload.wikimedia.org/wikipedia/commons/thumb/f/fc/Laurentius_de_Voltolina_001.jpg/960px-Laurentius_de_Voltolina_001.jpg "A Bologna lecture by Laurentius de Voltolina, late 1300s. Look at the back rows.")

Boys started at 14 or 15, all in Latin. At German universities up to 1550, about half never took a degree, and only 1 in 5 reached master or higher. :cite[25] A 1215 Paris statute barred teaching arts before age 20, or theology before 35. :cite[26]

::chart{type="gantt" title="A medieval Oxford career on the theology route, by age"}
| stage | start | end |
| --- | --: | --: |
| Grammar school, Latin | 7 | 14 |
| Bachelor of Arts | 14 | 18 |
| Master of Arts | 18 | 21 |
| Bachelor of Divinity | 21 | 28 |
| Doctor of Divinity | 28 | 30 |
::

At Oxford, theology took at least 16 years after grammar school, plus two required years of teaching. :cite[27] The exact book list changed over time. Paris banned Aristotle's physics and metaphysics in 1215, and Oxford added humanist authors in the 1500s. :cite[26,27] Still, a core of Aristotle, Boethius, Euclid and Sacrobosco anchored the arts for centuries: logic in the Bachelor years, then Boethius, book I of Euclid and Sacrobosco's *Sphere* in the Master years, followed by theology, law or medicine. :cite[27,28]

![Philosophy on a throne surrounded by seven women representing the liberal arts](https://upload.wikimedia.org/wikipedia/commons/thumb/4/49/Hortus_Deliciarum%2C_Die_Philosophie_mit_den_sieben_freien_K%C3%BCnsten.JPG/960px-Hortus_Deliciarum%2C_Die_Philosophie_mit_den_sieben_freien_K%C3%BCnsten.JPG "The seven liberal arts around Philosophy, Hortus deliciarum, around 1180, in an 1818 copy.")

## What moved earlier, and what didn't stick

![Arithmetic stands between two men, one calculating with written digits and one moving counters on a board](https://upload.wikimedia.org/wikipedia/commons/thumb/a/a7/Typus_arithmeticae_LCCN92518152.jpg/960px-Typus_arithmeticae_LCCN92518152.jpg "Gregor Reisch's Margarita Philosophica, 1503. Boethius writes digits on the left. Pythagoras uses a counting board on the right.")

Written arithmetic with digits 0 to 9, called the *algorism*, was required for Vienna's Bachelor of Arts in 1389. :cite[29] Today a 7-year-old learns it. Writing in 1697, John Wallis remembered Cambridge in the 1630s treating math as "the business of Traders, Merchants, Seamen, Carpenters". :cite[30] That's why Pepys hired a sailor.

::chart{type="dumbbell" title="Age when you learn it, then and now (approximate)"}
| topic | then | now |
| --- | --: | --: |
| Written arithmetic with 0 to 9 | 15 | 7 |
| Times tables | 11 | 8 |
| Long division | 11 | 11 |
| Euclid book I | 18 | 15 |
| Calculus, US, 1950s to today | 19 | 17 |
::

Look closer, though. Long division barely moved. Around 1338, 1,000 to 1,200 boys in Florence, sons of merchants and craftsmen, learned it around age 11 or 12 in *abbaco* schools. :cite[29] What changed was who learned it. Euclid moved a few years, from an Oxford Master of Arts at 18 to high school around 15. Most of the old syllabus wasn't compressed. It was replaced.

The bigger jump is ideas that didn't exist in 1500.

| Idea | First appeared | Age kids learn it now |
| --- | --- | --- |
| The Sun at the center | 1543, Copernicus | 9 to 10 :cite[31] |
| Decimals | 1585, Stevin | 9 to 10 :cite[32] |
| Cells | 1665, Hooke | 11 to 14 :cite[31] |
| Evolution | 1859, Darwin | 10 to 11 :cite[31] |
| Writing a program | 1940s | 5 to 7 :cite[33] |

The last century pushed harder topics earlier too. US AP Calculus stayed under 1,000 exams a year until 1960 and leveled off around 450,000 by 2019. :cite[34] US 8th graders taking algebra or harder math rose from 16% in 1990 to 47% in 2011. :cite[35,36] Public kindergarten teachers agreeing most kids should learn to read in kindergarten jumped from 31% to 80% between 1998 and 2010. :cite[37]

Meanwhile, people now spend far more years in school, everywhere. Most of that is more kids entering school and going further, not taking longer to learn the same thing. :cite[38,39]

::chart{type="line" title="Average years of schooling, ages 15 to 64"}
| year | World | Spain | US | Thailand |
| --- | --: | --: | --: | --: |
| 1870 | 0.46 | 1.63 | 4.26 | 0.01 |
| 1900 | 1.01 | 3.27 | 6.38 | 0.04 |
| 1950 | 3.03 | 3.83 | 8.74 | 2.16 |
| 1970 | 4.32 | 5.33 | 11.10 | 2.74 |
| 1990 | 6.17 | 7.51 | 12.55 | 5.21 |
| 2010 | 8.15 | 10.75 | 13.24 | 8.47 |
| 2020 | 8.84 | 11.51 | 13.32 | 9.32 |
:::annotation{at="1990" series="Spain" mark="circle" side="top"}
LOGSE raises compulsory school in Spain from 14 to 16.
:::
::

It's like work after the industrial revolution. In 1930, Keynes imagined his grandkids sharing work in three-hour shifts, a fifteen-hour week. :cite[40] Hours per worker fell 40% to 45% since 1870, and since 1890 output per hour grew about 10 to 15 times in the UK, Spain and the US. :cite[41,42,43] We took most of that gain as more output. School did the same: more students, more material.

The catch is that pushing topics earlier doesn't always stick. US 9-year-olds gained 25 points in NAEP math from 1978 to 2012 while 17-year-olds gained 6, and by 2025, 13-year-olds were back to 1990 levels. :cite[44,45]

::chart{title="US math scores by age, NAEP long-term trend"}
| year | age 9 | age 13 | age 17 |
| --- | --: | --: | --: |
| 1978 | 219 | 264 | 300 |
| 1982 | 219 | 269 | 298 |
| 1986 | 222 | 269 | 302 |
| 1990 | 230 | 270 | 305 |
| 1994 | 231 | 274 | 306 |
| 1999 | 232 | 276 | 308 |
| 2004 | 239 | 279 | 305 |
| 2008 | 243 | 281 | 306 |
| 2012 | 244 | 285 | 306 |
| 2020 | 241 | 280 | |
| 2022 | 234 | | |
| 2023 | | 271 | |
| 2025 | 238 | 270 | |
```vega-lite
{"transform": [{"fold": ["age 9", "age 13", "age 17"], "as": ["series", "score"]}, {"filter": "isValid(datum.score)"}], "mark": {"type": "line", "point": true}, "encoding": {"x": {"field": "year", "type": "ordinal", "title": null}, "y": {"field": "score", "type": "quantitative", "scale": {"zero": false}, "title": "score"}, "color": {"field": "series", "type": "nominal", "title": null, "sort": ["age 9", "age 13", "age 17"]}}}
```
::

Pushing most kids into 8th-grade algebra in Charlotte-Mecklenburg lowered scores without speeding up later classes. :cite[46] Large California districts saw math scores drop too, and the state dropped its mandate in 2010. :cite[47] By 2010, two-thirds of first-semester college calculus students were repeating high school calculus. :cite[34]

## My own lab: Thai and a learner model

All of this hits home with my Thai. In the last few weeks I learned more Thai than in all the months before, mostly because AI let me build my own spaced-repetition app, tone drills, word lists with audio, and study videos.

Then class humbled me. My app helped me read Thai way better, yet the second I had to speak, I still switched to English. I built a tool for reading, not for speaking under pressure.

| What I do | Research term | Verdict |
| --- | --- | --- |
| Spaced-repetition app | Self-testing and spacing | Best-backed techniques :cite[14] |
| Multi-voice tone drills | High variability phonetic training | Works for hearing tones, holds months later :cite[48] |
| Making study videos | Learning by teaching | Helps, if I explain from memory :cite[49] |
| AI word lists | Premade flashcards | Weaker than cards I write while thinking :cite[50] |
| AI audio | Text to speech | Thai TTS misses tones. Check native audio |
| Asking AI grammar | Tutor or answer machine | Depends on me. Guess first, then ask :cite[2] |

AI made good study tools cheap to build. The US Foreign Service Institute still puts Thai at about 1,000 classroom hours plus self-study. :cite[51] AI won't cut that by ten. It makes each hour count more.

So I built a small learner model for myself, a plain Markdown folder my AI agents read before teaching me. It tracks shaky concepts, repeat mistakes and review dates. Rule one: **coverage is not learning**. Reading an AI lesson or watching a video changes nothing. Only answering without help moves a concept forward, and it counts as durable only if I still get it right three weeks later.

## So, will my kids learn more than I did?

Maybe, if we use the tools right.

> [!TIP] My theory, after the research
> Yes, my kids can learn more than I did, because better tools widen access and pack more knowledge into school. AI can push that further as a tutor that forces recall, spacing and useful feedback. As an answer machine, it will do the opposite: higher homework scores, weaker memory, and less learned once the screen turns off.

What I'll try with my kids one day:

- Let them build apps and videos with AI, with guidance. Making stuff is how I learn best too.
- Make them do the remembering. Guess first, explain it back from memory, then check with AI.
- Start spaced review on day one. It's free and it works.
- Watch for the outsourcing trap. In the Chinese study, about 4 in 5 AI users fell into it.

Whenever I think the tool alone will carry them, I remember Samuel Pepys. A week after his first lesson, he wrote that he was up at four in the morning drilling his multiplication table until he nearly mastered it. :cite[1] That man went on to become president of the Royal Society, and his name sits on the title page of Newton's *Principia* in 1687.

Better tools will give my kids a head start over Pepys, and over me. They still won't do the remembering for them.

::sources
1. [The Diary of Samuel Pepys, July 1662](https://www.gutenberg.org/files/4138/4138-h/4138-h.htm)
2. [Bastani et al., Generative AI without guardrails can harm learning, PNAS 122(26), 2025](https://doi.org/10.1073/pnas.2422633122)
3. [Strömberg, Lei and Wu, The generative AI learning penalty in secondary school, CEPR Discussion Paper 21577, 2026](https://ideas.repec.org/p/cpr/ceprdp/21577.html)
4. [Shen and Tamkin, How AI impacts skill formation, arXiv preprint, 2026](https://arxiv.org/abs/2601.20245)
5. [Matthew Kraft, Interpreting Effect Sizes of Education Interventions, Educational Researcher 49(4), 2020](https://doi.org/10.3102/0013189X20912798)
6. [Kestin et al., AI tutoring outperforms in-class active learning, Scientific Reports 15, 2025](https://doi.org/10.1038/s41598-025-97652-6)
7. [Henkel et al., Effective and Scalable Math Support, the Rori tutor in Ghana, arXiv preprint, 2024](https://arxiv.org/abs/2402.09809)
8. [De Simone et al., From Chalkboards to Chatbots, generative AI and learning in Nigeria, World Bank Policy Research Working Paper 11125, 2025](https://doi.org/10.1596/1813-9450-11125)
9. [Oreopoulos and Low, One Click Away, AI tutoring with Khanmigo, NBER Working Paper 35620, 2026](https://www.nber.org/papers/w35620)
10. [Liu et al., The effects of course-integrated AI tutoring, EdWorkingPaper 26-1598, 2026](https://doi.org/10.26300/y3f8-vh05)
11. [LearnLM and Eedi, an exploratory trial of AI tutoring in UK classrooms, arXiv preprint, 2025](https://arxiv.org/abs/2512.23633)
12. [Stanford SCALE, AI in K to 12, evidence base review, November 2026](https://scale.stanford.edu/ai/evidence-base-review/evidence-base-ai-k12-november-review)
13. [Hembree and Dessart, Effects of Hand-Held Calculators in Precollege Mathematics Education, Journal for Research in Mathematics Education 17(2), 1986](https://doi.org/10.5951/jresematheduc.17.2.0083)
14. [Dunlosky et al., Improving Students' Learning With Effective Learning Techniques, Psychological Science in the Public Interest 14(1), 2013](https://doi.org/10.1177/1529100612453266)
15. [Roediger and Karpicke, Test-Enhanced Learning, Psychological Science 17(3), 2006](https://doi.org/10.1111/j.1467-9280.2006.01693.x)
16. [Yang et al., Testing (quizzing) boosts classroom learning, a meta-analysis, Psychological Bulletin 147(4), 2021](https://doi.org/10.1037/bul0000309)
17. [Cepeda et al., Spacing Effects in Learning, a temporal ridgeline of optimal retention, Psychological Science 19(11), 2008](https://doi.org/10.1111/j.1467-9280.2008.02209.x)
18. [Kornell and Bjork, Learning concepts and categories, is spacing the enemy of induction?, Psychological Science 19(6), 2008](https://doi.org/10.1111/j.1467-9280.2008.02127.x)
19. [Wisniewski, Zierer and Hattie, The Power of Feedback Revisited, Frontiers in Psychology 10, 2020](https://doi.org/10.3389/fpsyg.2019.03087)
20. [Nicholas Orme, Medieval Schools, Yale University Press, 2006](https://yalebooks.co.uk/book/9780300111026/medieval-schools/)
21. [David Cressy, Literacy and the Social Order, Cambridge University Press, 1980](https://doi.org/10.1017/CBO9780511560484)
22. [David Cressy, Levels of Illiteracy in England, 1530 to 1730, The Historical Journal 20(1), 1977](https://doi.org/10.1017/S0018246X00010918)
23. [Jeremiah Dittmar, Information Technology and Economic Change, the impact of the printing press, Quarterly Journal of Economics 126(3), 2011](https://doi.org/10.1093/qje/qjr035)
24. [Buringh and van Zanden, Charting the Rise of the West, Journal of Economic History 69(2), 2009](https://doi.org/10.1017/S0022050709000837)
25. [Gubler and Schwinges, Academic degrees at German universities, Repertorium Academicum Germanicum](https://rag-online.org/CMS/upload/33_KasparGublerRainerChristophSchwinges.pdf)
26. [Statutes of Robert de Courçon for the University of Paris, 1215](https://sourcebooks.fordham.edu/source/courcon1.asp)
27. [The University of Oxford, Victoria County History of Oxfordshire, vol. 3](https://www.british-history.ac.uk/vch/oxon/vol3/pp1-38)
28. [The Bologna arts curriculum of 1405, Museo della Specola, University of Bologna](https://museospecola.difa.unibo.it/english/sto1_06.html)
29. [Jens Høyrup, Mathematics Education in the European Middle Ages, Handbook on the History of Mathematics Education, Springer, 2014](https://doi.org/10.1007/978-1-4614-9155-2_6)
30. [John Wallis's autobiography, MacTutor, University of St Andrews](https://mathshistory.st-andrews.ac.uk/Extras/Wallis_autobiography/)
31. [National curriculum in England, science programmes of study, Department for Education](https://www.gov.uk/government/publications/national-curriculum-in-england-science-programmes-of-study)
32. [Common Core State Standards for Mathematics](https://www.thecorestandards.org/Math/)
33. [National curriculum in England, computing programmes of study, Department for Education, 2013](https://www.gov.uk/government/publications/national-curriculum-in-england-computing-programmes-of-study)
34. [David Bressoud, The strange role of calculus in the United States, ZDM Mathematics Education 53(3), 2021](https://doi.org/10.1007/s11858-020-01188-0)
35. [Tom Loveless, The Misplaced Math Student, Brookings, 2008](https://www.brookings.edu/articles/the-misplaced-math-student-lost-in-eighth-grade-algebra)
36. [The 2013 Brown Center Report on American Education, Brookings](https://www.brookings.edu/articles/2013-brown-center-report-on-american-education-how-well-are-american-students-learning/)
37. [Bassok, Latham and Rorem, Is Kindergarten the New First Grade?, AERA Open 2(1), 2016](https://doi.org/10.1177/2332858415616358)
38. [Lee and Lee, Human capital in the long run, Journal of Development Economics 122, 2016](https://doi.org/10.1016/j.jdeveco.2016.05.006)
39. [Average years of schooling, Our World in Data, from Barro-Lee and Lee-Lee](https://ourworldindata.org/grapher/mean-years-of-schooling-long-run)
40. [John Maynard Keynes, Economic Possibilities for our Grandchildren, 1930](http://www.econ.yale.edu/smith/econ116a/keynes1.pdf)
41. [Huberman and Minns, The times they are not changin', days and hours of work 1870 to 2000, Explorations in Economic History 44(4), 2007](https://doi.org/10.1016/j.eeh.2007.03.002)
42. [Annual working hours per worker, Our World in Data, from the Penn World Table](https://ourworldindata.org/grapher/annual-working-hours-per-worker)
43. [Bergeaud, Cette and Lecat, Productivity Trends in Advanced Countries between 1890 and 2012, Review of Income and Wealth, 2016](https://doi.org/10.1111/roiw.12185)
44. [NAEP long-term trend math scores, NCES Digest of Education Statistics, table 222.85](https://nces.ed.gov/programs/digest/d23/tables/dt23_222.85.asp)
45. [NAEP long-term trend 2025 results, National Assessment Governing Board, June 2026](https://www.nagb.gov/news-and-events/news-releases/2026/naep-long-term-trend-assessments-show-different-trends-for-9-and-13-year-olds.html)
46. [Clotfelter, Ladd and Vigdor, The Aftermath of Accelerating Algebra, Journal of Human Resources 50(1), 2015](https://doi.org/10.3368/jhr.50.1.159)
47. [Domina et al., Aiming High and Falling Short, Educational Evaluation and Policy Analysis 37(3), 2015](https://doi.org/10.3102/0162373714543685)
48. [Uchihara, Karas and Thomson, High variability phonetic training, a meta-analysis, Studies in Second Language Acquisition 47(3), 2025](https://doi.org/10.1017/S0272263125100879)
49. [Fiorella and Mayer, The relative benefits of learning by teaching and teaching expectancy, Contemporary Educational Psychology 38(4), 2013](https://doi.org/10.1016/j.cedpsych.2013.06.001)
50. [Pan et al., User-generated digital flashcards yield better learning than premade flashcards, Journal of Applied Research in Memory and Cognition 12(4), 2023](https://doi.org/10.1037/mac0000083)
51. [Foreign language training, US Foreign Service Institute](https://www.state.gov/national-foreign-affairs-training-center/foreign-language-training)
::
