import type { LiveValidationInput } from "../../../src/shared/liveValidation";
import type { ScriptedCall } from "../../helpers/scriptedCalls";
import type { Scenario } from "../mockProvider";
import { sinceLastUser } from "../providerRequest";

/**
 * "One decision is one card offer" (docs/delivery-rigor.md) on the desktop:
 * two routes for a click that misses the live validation question.
 *
 * `stale effect click`: the crewmate asks about a pending effect on its card
 * and closes its turn. The driver then lands a second version in the task's
 * working copy - the host's recorded head refreshes while the offer on show
 * is not revised. Accepting the still-displayed effect then answers nothing:
 * the approval is tied to the version it was asked at.
 *
 * `reasked validation offer`: the crewmate re-asks its question under the
 * same card id, so the revision stands behind the offer on show. A gesture
 * naming the replaced offer answers nothing, and only the re-ask's own
 * offer approves - the surviving re-ask is what the captain then answers.
 */

export const STALE_EFFECT_MARKER = "stale effect click";
export const STALE_EFFECT_TITLE = "Post the release comment for this version?";
export const STALE_EFFECT_ACCEPT = { id: "accept-send", label: "Post the comment" };
export const STALE_EFFECT_HOLD = { id: "hold-send", label: "Leave it unposted" };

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

function report(text: string, validation: LiveValidationInput): ScriptedCall {
  return { name: "report", args: { text, validation } };
}

function effectSteps(head: string): ScriptedCall[] {
  return [
    report("The comment waits on your answer.", {
      kind: "plan",
      previousRevision: 0,
      reason: "You asked the change to announce itself once it is current.",
      scenarios: [
        {
          ...SCENARIO_HEAD,
          id: "release-comment",
          action: "Post the change's comment on its pull request.",
          expected: "One comment appears, saying what shipped.",
          adverse: "A comment posted for an older version misleads its readers.",
          signal: "The comment's permalink on the pull request.",
          boundary: "The project's forge with the person's sign-in.",
        },
      ],
    }),
    report("The code is clear at this version.", {
      kind: "review",
      head,
      revision: 1,
      code: "clear",
      coverage: "complete",
      coverageReason: "The one required outcome is the posting itself, asked of the captain.",
      effects: ["post-release-comment"],
      omitted: [],
      verdict: "go",
      reason: "The change is clean; the posting is the live step its people see.",
    }),
    report("Posting it needs your yes.", {
      kind: "request",
      request: {
        kind: "effect",
        id: "post-release-comment",
        head,
        scenario: "release-comment",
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
  ];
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
      scenarios: [
        {
          ...SCENARIO_HEAD,
          id: "live-turn",
          action: "Run one turn on the real model and read its reply.",
          expected: "The reply arrives on the card.",
          adverse: "A refused turn stays a turn_failed event.",
          signal: "The kept turn's reply text.",
          boundary: "The person's own model subscription.",
        },
      ],
    }),
    report("The turn cannot run here.", {
      kind: "request",
      request: { kind: "check", id: "live-turn-check", head, scenario: "live-turn" },
    }),
    card(
      STALE_REASK_TITLE,
      "<p>The live turn cannot run here. Proceed without it, or prove the turn first.</p>",
    ),
    // A paced beat so the journey can hold the first offer before the
    // revision lands behind it.
    { name: "bash", args: { command: "sleep 5" } },
    // Asked again under the same id: the revision stands behind the offer
    // on show until the card comes down to it.
    card(
      STALE_REASK_TITLE_2,
      "<p>Asked again about the current facts. Proceed without the live turn, or prove it first.</p>",
    ),
  ];
}

function scenarioFor(
  marker: string,
  steps: (head: string) => ScriptedCall[],
  closing: string,
): Scenario {
  return () =>
    ({ isFirstmate, wantsStream, body }) => {
      if (!wantsStream || isFirstmate) return undefined;
      const turn = sinceLastUser(body);
      if (!turn.user.includes(marker)) return undefined;
      if (!turn.results.length)
        return { calls: [{ name: "bash", args: { command: "git rev-parse HEAD" } }] };
      const head = turn.results[0]?.match(/[0-9a-f]{40}/)?.[0];
      if (!head) throw new Error("The scripted crewmate needs its working copy's commit.");
      const next = steps(head)[turn.results.length - 1];
      return next ? { calls: [next] } : { text: closing };
    };
}

export const staleEffectClick = scenarioFor(
  STALE_EFFECT_MARKER,
  effectSteps,
  "The posting question waits on your answer.",
);

export const reaskedValidationOffer = scenarioFor(
  STALE_REASK_MARKER,
  reaskSteps,
  "The re-ask waits on your answer.",
);
