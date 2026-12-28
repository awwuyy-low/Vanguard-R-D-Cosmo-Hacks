# School Tycoon · Lunch Rush

**One-line pitch**

Run a school for five days, follow 120 students through lunch and find out why twelve more chairs might feed nobody.

## The problem

Amina wants to build a robot and finish lunch before class. Sending her to the cafeteria early could help, but she would miss part of the lesson. Her school has limited money, staff and space. How can students explore a change before asking their school to try it?

## What the game does

The player becomes principal. A choice of 24 calendars keeps events fair across both schools. They can invest in a lab, hire a substitute or change the lunch schedule. A second school faces the same five days, including a cafeteria repair and twenty Friday visitors. The player has to beat its score and make sure every class finishes at least 80% of its lunches.

The practice mode isolates one decision at a time. In the model, 55 students finish the original lunch. Adding twelve seats still feeds 55. Hiring a cashier and opening another till raises that to 72, and the queue moves to the tables. Amina’s route makes the difference visible down to the second.

## From the game to a school council

[My real school](https://awwuyy-low.github.io/Vanguard-R-D-Cosmo-Hacks/?mode=school) lets students enter their own cafeteria capacities, compare arrival schedules and print a report. It uses aggregate counts. In one example, four waves let 392 of 450 students finish instead of 194. The cafeteria must stay open fifteen minutes longer, so the council can discuss the cost of changing the timetable.

## How it works

Plain JavaScript advances the school clock and assigns students to queues, tills and seats. Canvas 2D renders the rooms and people. Replaying the same decisions at different speeds produces the same outcome. A daily report explains where time was lost. The player can change lunch timing in a trial without replacing the original result.

## Testing and next steps

Automated checks cover capacity, budgets, staffing, replay and class-level fairness. Browser checks exercise a complete week, both languages and offline saves. A classroom activity tests whether students can transfer the idea to other situations, such as a crowded library. That pilot still needs to be run. The current results describe the simulation only.
