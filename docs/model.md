# How a lunch becomes a score

## A reproducible experiment

In the practice lunch, the kitchen prepares a tray every five simulated seconds, each till processes one checkout every ten seconds, and a meal takes five minutes. Anyone who sits down after minute ten cannot finish before the fifteen-minute bell. A single till can process at most sixty students by minute ten, even with no walking time.

| Practice run | Students who finished | Peak checkout queue | Peak seat queue |
| --- | ---: | ---: | ---: |
| Original | 55 | 60 | 0 |
| Twelve extra seats | 55 | 60 | 0 |
| Staffed second till | 72 | 0 | 48 |
| 6A five minutes early | 75 | 50 | 0 |

Those are simulation results. The last option also costs each member of 6A five minutes of robotics. The seats are useful once the bottleneck moves. Changing only one variable makes that distinction visible.

## What the code does

- [sim.js](../sim.js) assigns each student a class, departure time, walking speed and deadline. Each simulated second advances arrivals, queues, seat reservations and returns. A reserved seat remains unavailable to others until release. Service is limited by supply and the active lanes.
- [day.js](../day.js) pays protected costs before opening the morning budget. It assigns the same staff to lessons and lunch, records the time of each order and measures lesson losses in student-minutes. An order cannot change earlier service.
- [week.js](../week.js) carries funds, equipment and staff fatigue forward. Permanent staff recover 28 energy overnight. The administration keeps a common lunch, reacts to previous checkout and seating queues and can order a wider passage. It uses the same simulation as the player.
- [school.js](../school.js) renders a snapshot. [game.js](../game.js) and [dayUI.js](../dayUI.js) translate interactions into decisions and replay them when restoring a save.

Friday visitors compete for trays and seats but are excluded from the 120-student denominator. Late finishers who ate before the bell count toward meals and lose learning time if they return late. Wellbeing reflects simulated waiting and meal outcomes, with a Thursday club adjustment. The score weights are game design choices.

## A testable claim

Starting Monday with extra tables and a second till, then hiring a cashier and releasing 6A early each day, produces a winning week in the [campaign check](../tests/campaign.cjs). The same students can do better or worse under a different timetable. Tests independently check staff conflicts, blocked seating, speed, replay, Friday guests and class-level fairness.

The educational question remains open. See the [pilot protocol](classroom.md) for a way to measure it.

## Calendar and balance in version 0.4

The default calendar uses seed 2026. Monday introduces the school. Tuesday adds a grant of 180, Wednesday rain adds 15 seconds to the trip each way unless the corridor was widened, Thursday a mentor gives a wellbeing bonus of 8 with a hired teacher, and Friday a delivery delay lowers kitchen capacity to ten meals per minute. New events permute those four modifiers. Legacy saves retain their original calendar.

Each three-minute extension costs 360 student-minutes. In addition, each earlier extension in that week costs another five wellbeing points and four energy points per teaching staff member on the day you extend again. A split-class showcase boosts wellbeing by eight in the new calendars.

## Planning model

[lab.js](../lab.js) models 1–3,000 students using aggregate settings. It shares no campaign finances or student histories. Equal-sized waves each receive their own full lunch break, and the first waves take any remainder. They arrive together within each wave. Students queue in order for food, a staffed till and a seat. The bell releases remaining students. A meal completed exactly at the bell counts.

The planner assumes enough stock and no walking. In the campaign, walking time and staggered departures affect results. The planner estimates a limiting stage by testing the effect of relaxing one capacity at a time. Queue labels give peak counts while the chart samples whole minutes. A low sample can therefore miss a brief peak.

The minimum seat estimate searches up to 1,500 seats with other inputs fixed. The goal is tested using the unrounded completion share. Costs represent the extra purchases shown and can be edited. A wave change has zero equipment cost in the comparison, but consumes timetable flexibility. The least-cost label only compares the displayed alternatives. It cannot establish a real school’s operating budget.

| Example with 450 students | Finished | Total time in minutes |
| --- | ---: | ---: |
| One arrival wave | 194 | 20 |
| One additional staffed till | 200 | 20 |
| Twenty-five extra seats | 206 | 20 |
| Four waves, five minutes apart | 392 | 35 |
| Five waves, five minutes apart | 450 | 40 |

These are synthetic examples. Measure arrival patterns and actual service times before using a comparison for a real decision.
