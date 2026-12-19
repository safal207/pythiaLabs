# All eight checks are present. Is the log in the right order?

Move the permission check above the proposal check in the **displayed** record of an accepted action. The decision, stop reason, set of checks and individual outcomes still agree. A reader who knows the expected sequence can spot the discrepancy.

[Download the offline demo](./index.html) using GitHub’s **Download raw file** button, then open it in a browser. English and Russian are included. The page makes no network requests and executes no agent actions. [See the 100 rows](./results.csv) or [read the checker](./review.cjs).

## What the comparison measures

Four documented examples contain 24 check entries. The script constructs a separate variation at each eligible position, holding the decision and stop reason fixed. The table counts flags, not judgments by human reviewers.

| Change to the displayed example | Rows | Status + reason | + Set, terminal check and results | + Order | + Quorum field |
|---|---:|---:|---:|---:|---:|
| Unchanged control | 4 | 0 | 0 | 0 | 0 |
| Omit a check | 24 | 0 | 24 | 24 | 24 |
| Replace one check name with a neighbor's | 24 | 0 | 24 | 24 | 24 |
| Reverse one check result | 24 | 0 | 24 | 24 | 24 |
| Swap neighboring checks | 20 | 0 | 4 | 20 | 20 |
| Flip only the separately supplied quorum field | 4 | 0 | 0 | 0 | 4 |
| **Changed rows** | **96** | **0** | **76** | **92** | **96** |

The set rule checks the expected count, unique names, membership, terminal name and the pass/fail pattern for the stated reason. It catches the four swaps that change the terminal check. The sequence rule also catches the 16 internal swaps. There is no information about the four context changes in the displayed sequence itself. The last rule gets one extra field and checks agreement with the quorum result.

The checker is deliberately specific to the four examples. These are variations of four examples, not independent samples. The unchanged status and reason make the first rule a negative control by construction. The final rule is tailored to the only context field changed. These counts do not estimate real-world accuracy, establish execution or authorization, evaluate the native evidence verifier, or demonstrate an engine defect. A legitimate parallel workflow may have more than one acceptable order.

## Reproduce locally

From the repository root with Node.js 18 or newer, no dependencies:

```sh
node examples/trace_review_100/review.cjs
node examples/trace_review_100/review.cjs --csv > reproduced.csv
```

To compare the embedded examples with an existing checkout of the source revision, run the following command and supply the path to **that checkout**:

```sh
node examples/trace_review_100/review.cjs --verify /path/to/pythiaLabs-at-1337246
```

The check compares the scenario names, statuses, reasons, ordered steps and quorum input. It also checks the configured order in the Elixir source. It reads the public files without starting the Elixir engine.

Source revision [1337246](https://github.com/safal207/pythiaLabs/tree/133724671a6cbc93149013a0dd2109e21ed87b26) · [input](https://github.com/safal207/pythiaLabs/blob/133724671a6cbc93149013a0dd2109e21ed87b26/examples/paid_review_demo_input.json) · [documented output](https://github.com/safal207/pythiaLabs/blob/133724671a6cbc93149013a0dd2109e21ed87b26/examples/paid_review_demo_expected_output.md) · [check order](https://github.com/safal207/pythiaLabs/blob/133724671a6cbc93149013a0dd2109e21ed87b26/lib/pythia/showcase/web3_treasury_action.ex).

## A question for reviewers

With independent work or a retry, would matching a decision to its execution be more informative than enforcing a single order? The two extra illustrations in the page are separate from the 100 rows. [Inspect AI already records an optional execution link](https://inspect.aisi.org.uk/reference/inspect_ai.event.html#approvalevent). No integration or results on Inspect AI are claimed here.
