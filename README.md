# School Tycoon · Lunch Rush

**Vanguard R&D · Cosmo Hacks 2026 · Version 0.4**

### [Play the game](https://awwuyy-low.github.io/Vanguard-R-D-Cosmo-Hacks/) · [Plan a real school lunch](https://awwuyy-low.github.io/Vanguard-R-D-Cosmo-Hacks/?mode=school) · [Watch the 2:34 demo](https://awwuyy-low.github.io/Vanguard-R-D-Cosmo-Hacks/docs/demo.html)

The bell rings in fifteen minutes. There are 120 students, 36 chairs and one cashier. Should you buy tables, pay for another cashier or let a class leave early?

[Download the game (ZIP)](https://github.com/awwuyy-low/Vanguard-R-D-Cosmo-Hacks/raw/refs/heads/main/dist/School-Tycoon.zip) · [Project overview](docs/project.md)

Play in a browser or extract the ZIP and open **School-Tycoon.html** in a modern browser. Select **EN** in the top right for English or **RU** for Russian. No account, installation or internet connection is needed to play. Progress stays in browser storage where available. The demo includes English captions, chapter links and in-game sounds.

![A school lunch queue with live checkout, serving and seat counts](docs/lunch.png)

## A problem students can investigate

A long line is easy to spot. Its cause is harder to see. Students can use School Tycoon to test a proposal for their school council, follow one pupil through lunch and explain who benefits or loses time. The numbers are illustrative. The game does not predict results for a particular real school.

**For a two-minute experiment**, choose **How to play → Practice lunch**. Predict what adding twelve seats will do. Run the same lunch again with another cashier. Open Amina’s route and compare when she gets to a table. Why might buying more furniture change nothing?

**For a full week**, start on Monday. Buy equipment, plan lessons, hire staff and make up to two decisions during lunch. The administration runs a second school with the same students, funds and events. Review both schools in **Charts**. Try **What if…** to change lunch timing without overwriting the original report.

## My real school

[Open the planner](https://awwuyy-low.github.io/Vanguard-R-D-Cosmo-Hacks/?mode=school). Enter aggregate estimates for your school. Choose a row to compare a staffed till, more seating or staggered arrivals. Set a target, inspect the queues minute by minute and export a CSV or print the comparison. The planner pauses your game. It stores only numerical settings on the device and does not require student names.

![Comparing cafeteria options for 450 students](docs/planner.png)

In the example, four waves raise the number finishing from 194 to 392 out of 450. Each pupil still gets 20 minutes, but the cafeteria needs to stay open for 35 minutes. How much timetable flexibility does the school have?

**For teachers**, the [classroom kit (ZIP)](https://github.com/awwuyy-low/Vanguard-R-D-Cosmo-Hacks/raw/refs/heads/main/dist/Classroom-kit.zip) includes two printable forms, a [facilitator guide](docs/classroom.md) and an offline score calculator. The [simulation notes](docs/model.md) explain the model and its limitations.

## Campaign calendar

Play the same week again or select **New events** at restart to try another of 24 calendars. A grant, rain, a visiting mentor and late supplies change how much you can accomplish. The two schools always get the same events. A first extension costs class time. Repeated extensions also wear out teachers and lower student wellbeing.

| Day | Decision |
| --- | --- |
| Monday | How can 20 students share ten robotics kits? |
| Tuesday | Hire a substitute now or let a teacher cover two classes? |
| Wednesday | Repairs close twelve seats. Should the spare room become a dining hall? |
| Thursday | Can a tired teacher take on an after-school club? |
| Friday | Twenty visitors arrive. Will every class still have time to eat? |

## Winning the week

Learning counts for 35%, meals for 30%, wellbeing for 20% and staff energy for 15%. Beat the administration, keep a nonnegative budget and make sure **every class finishes at least 80% of its lunches** over the week. A strong average can hide the same class being left behind each day.

### Controls

- **Space** starts or pauses the clock. **1 / 2 / 3** open morning controls or select normal, double or quadruple speed.
- Zoom with the wheel or **+ / −**. Drag to pan. Click classroom and queue labels to inspect them.
- Click the coins for a budget breakdown. Permanent equipment carries forward. Daily hires expire at dismissal.
- Open **All students** in a report to investigate a missed lunch. Times are simulated school times.

## Development

Open `index.html` from a checkout to play from source. No package manager or build step is required. Run these commands with Node.js 24 to rebuild the portable HTML file and check the model.

```sh
node build.mjs
node --test tests/*.test.cjs
```

Optional browser checks require `playwright-core` and `CHROMIUM_PATH` pointing to a Chromium executable. Each runs against a fresh, offline browser context.

```sh
node tests/browser.cjs dist/School-Tycoon.html
node tests/monday.cjs dist/School-Tycoon.html
node tests/campaign.cjs dist/School-Tycoon.html
node tests/planner.cjs dist/School-Tycoon.html
```

The simulation uses plain JavaScript. Canvas 2D draws the school and DOM controls present the schedule and reports. The bundled fonts are [Nunito](assets/Nunito-LICENSE.txt) and [Lilita One](assets/Lilita-LICENSE.txt), distributed under the SIL Open Font License.
