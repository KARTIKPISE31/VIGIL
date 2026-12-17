# Security Awareness Game: Project Summary

## Problem

Many cyber attacks succeed because someone is tricked, not because software is broken. An attacker sends a convincing email about a missed delivery, a text claiming a bank account is locked, or calls pretending to be IT support. One click or one shared code can expose money, accounts or personal data.

Non-technical users are especially exposed. Training, where it exists, is often a long presentation or a policy document. People read it once, get no practice and forget the warning signs when a real message arrives under time pressure.

## Idea

A short, interactive web game where players face realistic scams in a safe setting, make a decision and immediately learn why it was right or wrong. The aim is to build the habit of pausing and checking.

## Target users

- **Students:** fake scholarship, internship and account reset messages.
- **Seniors:** bank, pension and family emergency scams.
- **Small business staff:** fake invoices and requests that appear to come from a manager.

For the first version, pick one group so the scenarios feel familiar.

## Proposed solution

### How a round works

1. The player sees a scenario, such as an email, text, login page or chat.
2. They choose to trust, ignore, verify or report it.
3. The game highlights the warning signs and explains the safer action.
4. The score updates and the next scenario appears.

### Core features

- A mix of scams and genuine messages, so players can't simply reject everything.
- Three difficulty levels, from obvious to subtle.
- A results screen showing which scam types the player missed.
- A short quiz before and after to measure improvement.

### Example scenario

A text says a parcel is held until a small fee is paid through a link. The warning signs are unexpected contact, urgency, a request for payment and an unfamiliar web address. The safer action is to check the order on the courier's official site.

## Technical approach

- **Frontend:** React or plain HTML, CSS and JavaScript.
- **Content:** scenarios in a JSON file, so new ones can be added without changing code.
- **Storage:** in the browser at first; a small backend with SQLite only if group results are needed.

## Safety and privacy

Use made-up names and domains, collect no real passwords or personal data, and keep any group results anonymous.

## Build plan

1. Choose the target user and write about ten scenarios.
2. Build one complete round with feedback.
3. Add scoring, the results screen and the quizzes.
4. Test with a few real users and fix confusing parts.
5. Prepare the demo and setup instructions.

## What is currently missing

- [ ] Final choice of target user
- [ ] Scenario content and explanations
- [ ] Game screens and navigation
- [ ] Scoring and results screen
- [ ] Before and after quizzes
- [ ] Accessibility checks (readable text, keyboard use)
- [ ] User testing
- [ ] Setup instructions and demo

## Success criteria

- Players score higher on the quiz after playing than before.
- A first-time user can finish a session without help.
- Players can name warning signs they noticed.

## Future scope

Local language support, more scam types such as voice and QR code fraud, and a dashboard for teachers or employers.
