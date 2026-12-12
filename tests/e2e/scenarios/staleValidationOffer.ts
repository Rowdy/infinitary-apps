import type { LiveValidationInput } from "../../../src/shared/liveValidation";
import type { ScriptedCall } from "../../helpers/scriptedCalls";
import type { Scenario, ScenarioAnswer } from "../mockProvider";
import { sinceLastUser } from "../providerRequest";

/**
 * "One decision is one card offer" (docs/delivery-rigor.md) on the desktop:
 * two routes for a click that misses the live validation question.
 *
 * `stale effect click`: the crewmate asks about a pending effect on its card
 * and closes its turn. The first mate commissions its review (the assigned
 * reviewer, not the author, clears the effect at the asked version), and its
 * passed verdict hands the builder back its turn: a second version lands and
 * the builder's next validation record refreshes the host's recorded head
 * while the offer on show stays as it was asked. Accepting the
 * still-displayed effect then answers nothing: the approval is tied to the
 * version it was asked at.
 *
 * `reasked validation offer`: the crewmate re-asks its question under the
 * same card id, so the revision stands behind the offer on show. A footer
 * click naming the replaced offer answers nothing while the re-ask waits
 * saved behind it and again after it reaches the stage, and only the
 * re-ask's own offer approves.
 */

export const STALE_EFFECT_MARKER = "stale effect click";
export const STALE_EFFECT_TITLE = "Post the release comment for this version?";
export const STALE_EFFECT_ACCEPT = { id: "accept-send", label: "Post the comment" };
export const STALE_EFFECT_HOLD = { id: "hold-send", label: "Leave it unposted" };
export const STALE_REVIEW_PHRASE = "its review can start";

export const STALE_REASK_MARKER = "reasked validation offer";
export const STALE_REASK_TITLE = "Proceed without the live turn?";
export const STALE_REASK_TITLE_2 = "Proceed without the live turn, asked again?";
export const STALE_REASK_ACCEPT = { id: "accept-live", label: "Proceed without the live turn" };
export const STALE_REASK_HOLD = { id: "prove-live", label: "Prove the turn first" };

const SCENARIO_HEAD = {
  source: "The captain's brief for the change.",
  importance: "required" as const,
  environment: "The real desktop app on this Mac.",
};

const EFFECT_SCENARIO = {
  ...SCENARIO_HEAD,
  id: "release-comment",
  action: "Post the change's comment on its pull request.",
  expected: "One comment appears, saying what shipped.",
  adverse: "A comment posted for an older version misleads its readers.",
  signal: "The comment's permalink on the pull request.",
  boundary: "The project's forge with the person's sign-in.",
};

const REASK_SCENARIO = {
  ...SCENARIO_HEAD,
  id: "live-turn",
  action: "Run one turn on the real model and read its reply.",
  expected: "The reply arrives on the card.",
  adverse: "A refused turn stays a turn_failed event.",
  signal: "The kept turn's reply text.",
  boundary: "The person's own model subscription.",
  resources: "The person's own model subscription",
  cost: "One model turn; it changes nothing on the account",
};

function report(text: string, validation?: LiveValidationInput): ScriptedCall {
  return { name: "report", args: validation ? { text, validation } : { text } };
}

/** The builder's turn before the review starts: the version, the plan, the effect, the card. */
function effectSteps(head: string): ScriptedCall[] {
  return [
    report("The comment waits on your answer.", {
      kind: "plan",
      previousRevision: 0,
      reason: "You asked the change to announce itself once it is current.",
      scenarios: [EFFECT_SCENARIO],
    }),
    report("Posting it needs your yes.", {
      kind: "request",
      request: {
        kind: "effect",
        id: "post-release-comment",
        head,
        scenario: EFFECT_SCENARIO.id,
        action: "Post one comment on the change's pull request.",
        destination: "The change's pull request on the forge.",
        audience: "Everyone watching the pull request.",
        visibility: "others",
        persistent: true,
        purpose: "Tell the people watching what shipped.",
        lastingEffects: "One public comment that cannot be unwritten.",
        cleanup: "None: the comment stays where it was posted.",
        access: "The project's forge with the person's sign-in.",
        preChange: false,
        prerequisitePublication: false,
      },
    }),
    {
      name: "emit_card",
      args: {
        title: STALE_EFFECT_TITLE,
        body: "<p>The live proof is this version's; posting announces it. Accept, or leave the comment unposted.</p>",
        validation_request: { request: "post-release-comment", action: STALE_EFFECT_ACCEPT.id },
        actions: [{ ...STALE_EFFECT_ACCEPT, default: true }, STALE_EFFECT_HOLD],
      },
    },
    // Readable words for the first mate to commission the review from: the
    // host assigns the review's version when the reviewer's turn begins,
    // while this branch still stands at the version the card asks about.
    report(`The ask is up at this version; ${STALE_REVIEW_PHRASE}.`),
  ];
}

/** After the passed review's handoff: the next version lands and the builder's record follows it. */
const postReviewSteps: ScriptedCall[] = [
  {
    name: "bash",
    args: {
      command:
        "git -c user.name=Journey -c user.email=journey@example.invalid commit -q --allow-empty -m 'test: land the second version' && git rev-parse HEAD",
    },
  },
  // The same plan, re-recorded at the new version: the asked scenario does
  // not move, so the effect card on show keeps its words - only the host's
  // recorded version moves under it.
  report("The second version is in; the shown ask now names a version that moved.", {
    kind: "plan",
    previousRevision: 1,
    reason: "You asked the change to announce itself once it is current.",
    scenarios: [EFFECT_SCENARIO],
  }),
];

/** The reviewer turn: the typed verdict for exactly the version its brief assigned. */
function reviewerTurn(body: string, done: boolean): ScenarioAnswer {
  const assigned = body.match(/kind review, head ([a-f0-9]{40}) and revision (\d+)/);
  if (!assigned?.[1]) throw new Error("the reviewer's brief names no assigned version");
  if (done) return { text: "Reviewed at the assigned version." };
  return {
    calls: [
      report("Code clear at the reviewed version; the posting effect is cleared.", {
        kind: "review",
        head: assigned[1],
        revision: Number(assigned[2] ?? 0),
        code: "clear",
        coverage: "complete",
        coverageReason: "The one required outcome is the posting itself, asked of the captain.",
        effects: ["post-release-comment"],
        omitted: [],
        verdict: "no-surface",
        reason:
          "The change is clean; the posting is the live step its people see, and it waits on the captain.",
      }),
    ],
  };
}

function reaskSteps(head: string): ScriptedCall[] {
  const card = (title: string, body: string): ScriptedCall => ({
    name: "emit_card",
    args: {
      id: "live-turn-question",
      title,
      body,
      validation_request: { request: "live-turn-check", action: STALE_REASK_ACCEPT.id },
      actions: [{ ...STALE_REASK_ACCEPT, default: true }, STALE_REASK_HOLD],
    },
  });
  return [
    report("The live turn needs your answer.", {
      kind: "plan",
      previousRevision: 0,
      reason: "You asked the change to prove one turn on the real model.",
      scenarios: [REASK_SCENARIO],
    }),
    report("The turn cannot run here.", {
      kind: "request",
      request: { kind: "check", id: "live-turn-check", head, scenario: REASK_SCENARIO.id },
    }),
    card(
      STALE_REASK_TITLE,
      "<p>The live turn cannot run here. Proceed without it, or prove the turn first.</p>",
    ),
    // A paced beat so the journey can catch the first offer while it is the
    // live question, before the revision is written behind it.
    { name: "bash", args: { command: "sleep 5" } },
    // Asked again under the same id: the revision stands behind the offer
    // on show until a click brings it down.
    card(
      STALE_REASK_TITLE_2,
      "<p>Asked again about the current facts. Proceed without the live turn, or prove it first.</p>",
    ),
  ];
}

/**
 * One scenario answering all three roles for its marker: the builder (the
 * route's marker in its brief), the assigned reviewer (the host's own
 * assigned-version words in its brief), and the first mate (the builder's
 * report wake, which commissions the review).
 */
function scenarioFor(
  marker: string,
  firstSteps: (head: string) => ScriptedCall[],
  laterSteps: ScriptedCall[] | undefined,
  closing: string,
): Scenario {
  return () =>
    ({ isFirstmate, wantsStream, body, latestUserTail, hasToolResults }) => {
      if (isFirstmate) {
        if (
          !hasToolResults &&
          latestUserTail.includes(marker) &&
          latestUserTail.includes(STALE_REVIEW_PHRASE)
        ) {
          const builder = latestUserTail.match(/reported on task ([\w-]+)/)?.[1];
          if (builder)
            return {
              calls: [
                {
                  name: "spawn_crewmate",
                  args: {
                    title: "Review the posting ask",
                    goal: "The posting ask's effect is reviewed at the version the card asks about.",
                    user_words: "review the change's pending posting effect",
                    repo_id: "meterlab",
                    shape: { review_of: builder },
                  },
                },
              ],
            };
        }
        return undefined;
      }
      if (!wantsStream) return undefined;
      const turn = sinceLastUser(body);
      const reviewer = body.match(/kind review, head ([a-f0-9]{40}) and revision (\d+)/);
      if (reviewer) return reviewerTurn(body, turn.results.length > 0);
      if (!turn.user.includes(marker) && !turn.user.includes("Host handoff from")) return undefined;
      if (!turn.results.length)
        return { calls: [{ name: "bash", args: { command: "git rev-parse HEAD" } }] };
      if (laterSteps && turn.user.includes("Host handoff from")) {
        const next = laterSteps[turn.results.length - 1];
        return next ? { calls: [next] } : { text: "The shown ask names a version that moved." };
      }
      if (!turn.user.includes(marker)) return undefined;
      const head = turn.results[0]?.match(/[0-9a-f]{40}/)?.[0];
      if (!head) throw new Error("The scripted crewmate needs its working copy's commit.");
      const next = firstSteps(head)[turn.results.length - 1];
      return next ? { calls: [next] } : { text: closing };
    };
}

export const staleEffectClick = scenarioFor(
  STALE_EFFECT_MARKER,
  effectSteps,
  postReviewSteps,
  "The posting question waits on your answer.",
);

export const reaskedValidationOffer = scenarioFor(
  STALE_REASK_MARKER,
  reaskSteps,
  undefined,
  "The re-ask waits on your answer.",
);
