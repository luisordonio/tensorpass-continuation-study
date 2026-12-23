# Continue with confidence — AI Connect design study

[Open the interactive presentation](https://luisordonio.github.io/tensorpass-continuation-study/)

An independent Product Design / UX Research exploration of the transition from a free answer to a connected AI account. Created with AI-assisted research, design and code (OpenAI Codex) for review. This is a concept and a separate SDK example, not an upstream change or a verified improvement in conversion.

![Interactive desktop prototype showing the pending question and connection pathways](preview.png)

## 1. Product walkthrough and evidence

**Environment:** Chrome on Windows; public [tensorpass.app](https://tensorpass.app) homepage and Ask TensorPass panel. Source inspected at [main 9d8e164](https://github.com/tensorpass/aiconnect/tree/9d8e164), package version 0.1.26. The deployed site version was not independently confirmed.

| Step | Observation | Evidence |
| --- | --- | --- |
| Open Ask TensorPass | The empty panel explains that initial questions are free and no sign-in is needed; no numerical allowance is shown in that initial copy. | Direct walkthrough + `FreeIntro` in `FreeAnswers.tsx` |
| Ask a suggested question about AI costs | The question appears, the interface displays its thinking and tool activity, and a response arrives about plan/credit/key usage. | Direct walkthrough |
| Read the result | The panel displayed two remaining free answers under the answer. | Direct walkthrough + `FreeLeft` |
| Free limit and connection | Source exposes the invitation and the available account choices. The SDK moves a refused unanswered question to a pending state and sends it on connection. | Source inspection, not a live run of exhaustion or authentication |
| Interrupted setup | Others reported a post-install tab refresh loop and uncertainty during first-run setup. | Public community reports [#269](https://github.com/tensorpass/aiconnect/issues/269), not independently reproduced |

Related input: [#1091](https://github.com/tensorpass/aiconnect/issues/1091) already calls out the initial limit and the account-choice copy. This proposal builds on that public feedback by examining control over the pending question and recovery after interruption, avoiding a duplicate issue or an unaccepted upstream PR.

## 2. Heuristic inspection

The table uses [Nielsen Norman Group's usability heuristics](https://www.nngroup.com/articles/ten-usability-heuristics/) as an inspection framework. One AI-assisted walkthrough/source review; no participant sessions or analytics.

| Area | Assessment | Heuristic |
| --- | --- | --- |
| Initial allowance | The introduction communicates free use, but the count becomes visible only after the gateway returns it. If confirmed from the gateway, show the allowance earlier and near the composer. | Visibility of system status |
| First response | Thinking and tool activity communicate progress. Preserve this strength. | Visibility of system status |
| Account paths | Existing primary TensorPass entry plus wallet and OpenRouter alternatives. Clarify what each action entails, especially for a visitor unfamiliar with the wallet. Hypothesis based on source and #1091. | Match between system and real world; recognition rather than recall |
| Pending question | Source keeps and automatically sends the question on connection. `Composer` holds submission while a question waits, and `Conversation` draws that question. Explore showing the promise and an explicit edit/cancel control close to the question. | User control and freedom |
| Interrupted connection | Source includes retry and cancel in different states. Test whether visitors understand the relationship to their waiting question. | Help users recognize, diagnose and recover from errors |
| Consistency, error prevention, efficiency, minimalist design, help | Preserve existing tokens, existing account paths and one-question flow; avoid new settings or account detection. Full browser/accessibility and cross-device behavior remains unverified. | Remaining heuristics |

## 3. Problem and opportunity

**User:** a first-time visitor who has already tried AI Connect and wants to ask another question, including users with an existing AI account and users considering web sign-in.

**Problem hypothesis:** When a question waits on a connection, uncertainty about whether it will be sent, and whether the visitor can change or cancel it, may reduce confidence and increase retries or abandonment. The size of this problem is unknown.

**Design question:** Can the interface communicate the pending action, account choice and recovery without exposing private wallet account state or adding friction to the successful connection path?

**Priorities:** (1) Pending-question status and explicit control; (2) context-specific descriptions of account choices; (3) a recovery route that retains the draft. Early quota visibility is secondary and requires reliable allowance data. No new public API or account enumeration is required by the concept.

### Problem definition, hypotheses and scope

The product walkthrough establishes that the free trial and first answer are available without immediate sign-in. Source inspection establishes that the SDK keeps a question while the connection is being established. Issues #1091 and #269 add community observations about account-choice and recovery clarity. The opportunity is the transition to continued use, rather than a redesign of the overall chat experience. How frequently this interruption causes hesitation or abandonment remains unknown.

| Hypothesis | Value and uncertainty | How to evaluate |
| --- | --- | --- |
| A visible waiting status and edit/cancel action will improve confidence and control. | High potential value, high uncertainty about existing user behavior and asynchronous implementation. | Test the ability to explain, revise and cancel a waiting question without an unintended send. |
| Concise descriptions of the existing account routes will improve the first-choice decision. | High potential value; terminology, eligibility and account familiarity may influence the choice. | Observe route selection and ask participants to explain the account or usage implications in their own words. |
| A route-specific recovery state will reduce avoidable retries and retyping. | High potential value; failure causes and wallet behavior vary. | Simulate an interruption and observe recovery without moderator intervention. |
| Earlier allowance disclosure will make the transition predictable. | Potential value, dependent on reliable quota availability. | Ask participants what they expect to happen after their next question. |

The design uses the existing provider and connection model, account eligibility and conversation ownership. Changes to wallet setup, billing, account enumeration, authentication protocols, and transfer of conversations across accounts are outside the proposed implementation.

## 4. Interactive prototype

Open `index.html` using a local web server. Select scenarios in the left column, try different account choices, interrupt the connection, retry, edit or cancel the question, and switch between light and dark themes. All interactions and responses in the prototype are simulated. The state controls are a review aid outside the proposed chat interface.

The same presentation contains the evidence and problem statement, proposed journey, dynamic state annotations, five documented design decisions with alternative directions and trade-offs, a state-by-state implementation specification, and a validation plan. Decision and handoff controls open the matching prototype state directly.

`live.html` contains a separate, genuine Web Components integration pinned to SDK 0.1.26. It needs an authorized public TensorPass site key and Internet access; real account connection is handled by the official SDK. It demonstrates integration capability independently of the proposed UX. No API keys, provider credentials or customer data are included.

```sh
node preview-server.cjs
```

Then open `http://localhost:4173`. For the SDK example, follow the [site key setup](https://github.com/tensorpass/aiconnect#the-site-key).

**Prototype verification:** Chromium desktop (1440px) and mobile (390px) smoke checks passed for account selection, interrupted connection, editing and resubmitting, cancellation, simulated completion, quota display, theme switching, no horizontal overflow and the SDK setup page. No JavaScript errors were observed. Real authentication and AI inference in the separate SDK example have not been exercised because it needs an authorized site key.

## 5. Design decisions and validation plan

| Decision | Rationale | Trade-off |
| --- | --- | --- |
| Keep the conversation and the waiting question visible | Gives the interruption a concrete reference | Uses vertical space; allow scroll |
| Explain each account path in one short line | Supports recognition and informed choice | Keep accurate when product terms evolve |
| Edit/cancel only the pending question | Gives the visitor control over what will be sent | Engineering must ensure the old pending reference is cleared, including during an in-flight connection |
| Show the selected path on waiting and interrupted states | Gives actionable recovery | Actual authentication is delegated to existing wallet/web flows |
| Retain SDK design tokens | Supports visual continuity and theming | Local proposal components require responsive and accessibility review |

### Alternatives considered

- **Allowance:** Keeping the count out of the initial interaction reduces visual complexity, but visitors may not predict the interruption. The proposal displays an allowance only where the SDK has confirmed it.
- **Account selection:** A separate setup wizard could explain different accounts in depth, at the cost of extra steps. The proposal describes the available routes directly in the continuation card, preserving the SDK's account eligibility and existing product ordering where required.
- **Pending-question control:** Starting a new chat could avoid an unwanted pending send, at the cost of existing conversation context. The targeted edit/cancel interaction gives control over the pending question itself; its atomic behavior needs implementation review.
- **Recovery:** Returning to the initial picker simplifies the state but loses the context of the failed route. Keeping the current route and question enables direct retry or a deliberate choice of another route.
- **Confirmation:** An additional success screen may communicate completion but delays access to the desired answer. The response and confirmed provider label in the conversation are sufficient status feedback when connection succeeds.

**Suggested validation:** 6–8 moderated sessions, a mix of first-time visitors with existing AI accounts and visitors unfamiliar with AI Wallet. Randomize order of baseline and concept. Ask participants to submit a question at the free limit, select an appropriate account, recover from an interrupted connection and revise or cancel a pending question. Observe task success, mis-selections, unintended sends, cancellation recovery, confidence (1–5) and whether they can explain the next action. These are proposed measures; there are no measured outcomes.

**Product follow-up:** If validated, compare first-response-after-quota-exhaustion rate, connection completion, recovery rate, and time to answer. Count only consented, appropriate product analytics and avoid recording question contents. Establish baseline and event definitions before a change goes live.

### Engineering handoff

| State | Intended behavior | Source / dependency |
| --- | --- | --- |
| Free trial | Only show numeric count when confirmed | `FreeIntro`, `FreeLeft`, `freeOf` in `FreeAnswers.tsx` |
| Quota exhausted + pending | Preserve the question; offer current connection routes; edit/cancel only the pending request | `FreeInvitation`, `usePendingQuestion` |
| Connection pending | Show current route and waiting status; ensure no duplicate send on return | existing `client.connect()`, `client.signIn()` and state subscription |
| Editing/canceling | Clear old pending request synchronously before enabling composer, preserve prior answered turns | `usePendingQuestion` currently exposes internal `forget`; proposed UI interaction needs maintainer review |
| Interrupted | Preserve question, return to available options or retry current route | existing refusal and sign-in messages |
| Connected | Use the SDK's single-send behavior and existing conversation-ownership rules | `answeringState`, `savedConversation.ts` |

Keyboard labels, visible focus and responsive layout are included in this concept. Real SDK integration, asynchronous race behavior, mobile handoff, screen-reader announcements and WCAG conformance would require further testing. In particular, the production recovery path should not assume cross-provider conversation persistence; only the pending-question behavior was reviewed. No production code or upstream pull request is included.

### Acceptance checks for engineering review

| Scenario | Expected behavior |
| --- | --- |
| Allowance unavailable | Use generic introductory copy. Update a numeric count only after receiving a valid value. |
| Question pending at quota exhaustion | Retain one waiting question, display status and available routes, and prevent implicit replacement. |
| Connection succeeds | Send the eligible pending request once and display the confirmed answering provider. |
| Edit before transmission | Clear the old pending and carried request synchronously, restore the text as an editable draft, and require explicit submit. A late connection callback cannot send the old request. |
| Cancel before transmission | Clear the pending request and restore the composer. A cancelled question cannot be sent by a late callback. Preserve previous eligible completed turns. |
| Connection interrupted | Preserve question and selected provider route. Offer context-appropriate retry, another available method, edit or cancel. |
| Small screen, long text or localization | The card scrolls without horizontal clipping, controls remain reachable and the content remains understandable. |
| Keyboard and assistive technology | Focus returns to the relevant control, editing focuses the composer, the pending/connection status is announced, and actions have meaningful labels. |

**Component guidance:** use the SDK's `--aic-surface`, `--aic-border`, `--aic-halo`, `--aic-accent`, `--aic-accent-ink`, and `--aic-focus` tokens. Use existing account button patterns and localized messages where possible. The prototype's local focus and status behavior demonstrates intent. Verify it in the actual interface modules and across real account transitions.

**Questions to resolve with maintainers:** whether existing cancellation and draft operations can be reused atomically; how pending state behaves across reload and wallet installation; which connection callbacks can be aborted; and how the existing ownership policy treats completed conversations. The concept is ready for feasibility and design review, with production implementation and user validation pending.

## 6. Contribution format

Share this repository as a standalone supporting contribution, then optionally link it in the discussion of existing issue #1091. The roadmap currently includes other contributors' assigned tasks; this concept is independent and makes no claim on those tasks. AI assistance: OpenAI Codex assisted source review, prototype implementation and documentation. The prototype and all claims should be reviewed by the candidate before presentation.

Source code and design-token attribution: AI Connect, TensorPass, [Apache 2.0](https://github.com/tensorpass/aiconnect/blob/main/LICENSE). `tokens.css`, `LICENSE` and `NOTICE` are copied from the upstream design package. The candidate study is independent of TensorPass.

