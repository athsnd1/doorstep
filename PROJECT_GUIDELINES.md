# Doorstep: Team B Workflow Guide

Doorstep is a web-based student accommodation finder for the University of Uyo. This guide explains how our team plans and tracks work on GitHub. Please read all of it before you start on any task.

---

## Part 1: How GitHub Projects works

### The three things to understand

**Repository.** This is where the code lives: files, branches, commits and pull requests.

**Issue.** An issue is one task or user story, for example "User registration and login". Every issue has a number, such as `#3`. Issues live in the repository.

**Project board.** The board is a planning tool that sits on top of the repository. It does not hold code. It holds our issues as cards and shows their status, sprint, priority and size in one place. Our board is called **Doorstep - Scrum Board (Team B)**.

The board and the repository are linked. When an issue is added to the board, it appears as a card. When the issue changes (closed, reassigned, renamed), the card changes with it.

### Our board

Open the board here: https://github.com/users/athsnd1/projects/2

It has three views, which are three ways of looking at the same cards:
- **Table view** is a spreadsheet with one row per issue. It's best for seeing every field at once.
- **Board view** shows columns of cards, which is best for seeing progress.
- **Roadmap view** lays the work out on a timeline, which is best for seeing when each sprint and task is planned.

You can switch between views using the tabs at the top of the board.

### Status columns

Every card sits in one status column:

| Status | Meaning |
|---|---|
| Product Backlog | Tasks identified to be done but not scheduled |
| Sprint Backlog | Tasks committed to the current sprint |
| In Progress | Tasks currently being carried out |
| In Review | Tasks or pull requests awaiting review and testing |
| Done | Completed tasks or merged pull requests that meet the Definition of Done |

A card moves left to right as the work moves forward.

### Fields on each card

| Field | What it tells you |
|---|---|
| Sprint | The two-week sprint the task belongs to (Sprint 1 to Sprint 6) |
| Priority | Low, Medium or High |
| Estimate | A number showing how big the task is (higher means more work) |
| Module | The part of the app the task touches: Frontend, Backend, Frontend and Backend, Database, Testing or Documentation |

Only the backlog manager changes the Sprint, Priority and Estimate fields.

### Sprints

A sprint is a fixed two-week period in which the team finishes a chosen set of tasks. Each sprint ends with a review and demo of working software. Our plan has six sprints, 12 weeks in total.

### Automation

The board has built-in workflows. They can move a card automatically, for example to Done when its issue is closed. This is why you should never close an issue by hand (see Part 2, section 4).

---

## Part 2: Team guideline

### 1. Who does what

- I manage the product backlog. I create every issue, assign it, and set its sprint, priority and estimate.
- Everyone else works on the issues assigned to them. Please don't create issues or change the Sprint, Priority or Estimate fields.
- If you find a bug, a missing task or a better idea, message me directly and I will add it to the backlog.

### 2. Working on your issue

1. Open the board and find the issue assigned to you in the current sprint.
2. Move its card to **In Progress** before you start.
3. Create a branch from `main` named `feature/<issue number>-short-name`, for example `feature/8-listings-page`.
4. Commit small and often, with clear messages such as "Add listing grid component".
5. Push your branch and open a pull request into `main`.
6. Write `Closes #<issue number>` in the pull request description. Without it, the issue won't close automatically.
7. Move the card to **In Review**.

### 3. Review and merging

- Never push directly to `main`. All changes go through a pull request.
- Another team member reviews every pull request. Nobody merges their own.
- The reviewer checks that the code runs, does what the issue asks, and doesn't break anything else. Reviews should happen within 24 hours.
- Once the pull request is approved and merged, the issue closes by itself and its card moves to **Done**.

### 4. Closing issues

- Don't close an issue by hand or drag a card to Done unless the work is merged. The board must show only what is really finished.
- If you're stuck or can't finish, tell me early. Don't leave the issue silently In Progress.

### 5. Definition of Done

A task is done only when all of these are true:
- The code is merged into `main` through a reviewed pull request.
- It does what the issue describes and runs without errors.
- It doesn't break any existing feature.
- The pull request description includes `Closes #<issue number>`.

### 6. Making your work count

- Contributions are counted from commits, pull requests and reviews. Make sure the email in your Git settings (`git config user.email`) is the one linked to your GitHub account, or your commits won't show up for you.
- Reviewing a teammate's pull request counts as a contribution too.

### 7. Sprints

- Each sprint lasts two weeks and ends with a review and demo of working software.
- Before the demo, everything planned for that sprint should be merged. Unfinished items are discussed at the review and moved to the next sprint.

### 8. Notifications

You're notified when an issue is assigned to you, when you're @mentioned, and when someone comments on a thread you're in. Check your GitHub notifications regularly, and use `@name` when you need a particular person.