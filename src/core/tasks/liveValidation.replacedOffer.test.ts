import type {
  KeptValidationInput,
  LiveValidation,
  ValidationScenario,
} from "@shared/liveValidation";
import { describe, expect, it } from "vitest";
import { decideValidation, recordValidation } from "./liveValidation";

/**
 * "One decision is one card offer" (docs/delivery-rigor.md), at the binder's
 * own record: a card revised after a new commit binds its new request at the
 * new offer, the ask the card replaced answers nothing, and one offer never
 * mixes two versions' asks.
 */

const head = "a".repeat(40);
const later = "b".repeat(40);
const scenario: ValidationScenario = {
  id: "keyboard-close",
  source: "Keep card controls reachable from the keyboard.",
  importance: "required",
  action: "Press the focused Close button with Enter.",
  expected: "The card closes and focus returns to the message box.",
  adverse: "A frame must not activate the merge control.",
  environment: "Hermetic Electron app with a throwaway HOME.",
  signal: "The card is absent and the message box owns focus.",
  boundary: "Electron window and sandboxed card frame",
};
const ctx = { head, deviceId: null, at: 1 };
const plan = () =>
  recordValidation(
    undefined,
    {
      kind: "plan",
      previousRevision: 0,
      reason: "The captain asked for keyboard access.",
      scenarios: [scenario],
    },
    ctx,
  );
const review = (state: LiveValidation, version = head) =>
  recordValidation(
    state,
    {
      kind: "review",
      head: version,
      revision: state.runs.at(-1)?.revision ?? 0,
      code: "clear",
      coverage: "complete",
      coverageReason: "The scenarios cover the captain's requested result.",
      effects: state.permissions
        .filter((p) => p.request.kind === "effect")
        .map((p) => p.request.id),
      omitted: [],
      verdict: state.runs.at(-1)?.verdict ?? "inconclusive",
      reason: "Read the complete change and the kept proof.",
    },
    {
      ...ctx,
      head: version,
      reviewer: "reviewer",
      assignment: {
        head: version,
        revision: state.runs.at(-1)?.revision ?? 0,
        scenarioRevision: state.scenarioRevision,
        effects: state.permissions.map((p) => p.request.id),
      },
    },
  );

describe("a card revised after its version moves", () => {
  const claudeCheck: ValidationScenario = {
    id: "claude-real-turn",
    source: "Prove a real Claude crewmate follows the new instruction.",
    importance: "required",
    action: "Run one crewmate turn on a real Claude model through the app.",
    expected: "The crewmate records one typed request instead of a prose ask.",
    adverse: "A scripted model would prove only the host's behavior.",
    environment: "Hermetic app home with the captain's own Claude sign-in.",
    signal: "The task record holds the typed request.",
    boundary: "A real Claude model",
    resources: "Your Claude sign-in, through the app, for real model turns",
    cost: "One crewmate turn of your Claude plan's allowance, about five minutes",
  };
  const planned = (scenarios: ValidationScenario[], state?: LiveValidation, at = head) =>
    recordValidation(
      state,
      {
        kind: "plan",
        previousRevision: state?.scenarioRevision ?? 0,
        reason: "The captain asked for proof on real models.",
        scenarios,
      },
      { ...ctx, head: at },
    );
  // The yeses the task keeps, as TaskDeliveries.decideLiveValidation keeps
  // each yes to a check (INF-4446), none taken back.
  const kept = (state: LiveValidation) =>
    state.permissions.flatMap((item) =>
      item.yes
        ? [{ card: item.yes, words: item.answer?.label ?? "", at: item.answer?.at ?? 0 }]
        : [],
    );
  const observed = (
    state: LiveValidation,
    at: string,
    id: string,
    untested: string[] = [],
    allowances: (ReturnType<typeof kept>[number] & { revision?: number })[] = kept(state),
  ) =>
    recordValidation(
      state,
      {
        kind: "run",
        id,
        head: at,
        scenarioRevision: state.scenarioRevision,
        completion: "complete",
        verdict: untested.length ? "inconclusive" : "go",
        reason: "Ran each check that could run.",
        observations: state.scenarios.map((check) =>
          untested.includes(check.id)
            ? {
                scenario: check.id,
                result: "untested" as const,
                live: false,
                actual: "It could not run here.",
                evidence: [],
                standIns: [],
                unproven: [check.expected],
                attempted: ["A hermetic stand-in, which cannot reach the boundary."],
                missingCapability: check.boundary,
                reason: `${check.boundary} is not reachable from this computer.`,
              }
            : {
                scenario: check.id,
                result: "pass" as const,
                live: true,
                actual: check.expected,
                evidence: ["transcript"],
                standIns: [],
                unproven: [],
                attempted: [],
              },
        ),
        evidence: [
          {
            id: "transcript",
            description: "The run's transcript",
            file: "transcript.txt",
            digest: "e".repeat(64),
            bytes: 2048,
          },
        ],
      },
      { ...ctx, head: at, allowances },
    );
  const ask = (state: LiveValidation, request: KeptValidationInput, at = head) =>
    recordValidation(state, request, { ...ctx, head: at, allowances: kept(state) });
  // The same card at one of its own offers: a revision shows a new offer, as
  // the host's own binding does (`validationQuestion`'s record).
  function bind(
    state: LiveValidation,
    card: string,
    offer: string,
    requests: string[],
    at = head,
  ): LiveValidation {
    let bound = state;
    for (const request of requests)
      bound = recordValidation(
        bound,
        { kind: "decision", request, card, action: "accept" },
        { ...ctx, head: at, decision: { offer } },
      );
    return bound;
  }
  const gapRequest = (state: LiveValidation, scenarioId: string, id: string, at = head) => {
    const observation = state.runs
      .at(-1)!
      .observations.find((item) => item.scenario === scenarioId)!;
    return {
      kind: "request" as const,
      request: {
        kind: "gap" as const,
        id,
        head: at,
        scenario: scenarioId,
        missingCapability: observation.missingCapability!,
        reason: observation.reason!,
        alternatives: [
          { attempted: "A hermetic stand-in", result: "It cannot reach the boundary." },
        ],
        remedies: ["Run it where the boundary is reachable."],
      },
    };
  };

  it("a card revised after a new commit binds its new request, and the replaced offer answers nothing", () => {
    // The reviewed-effect setup at both heads: no pre-change exception, so
    // each version's ask goes through the changed-branch guard and needs its
    // own review clearance, as every effect does.
    const comment = (id: string, at: string) => ({
      kind: "request" as const,
      request: {
        kind: "effect" as const,
        id,
        head: at,
        scenario: claudeCheck.id,
        action: "Comment once on a test pull request",
        destination: "The project's repository",
        audience: "Project collaborators",
        visibility: "others" as const,
        persistent: true,
        purpose: "Check the real workflow trigger",
        lastingEffects: "One comment",
        cleanup: "Delete the comment",
        access: "The app's GitHub sign-in",
        preChange: false,
        prerequisitePublication: false,
      },
    });
    const bound = bind(
      review(ask(planned([claudeCheck]), comment("comment-first", head))),
      "comment-proof",
      "comment-proof-v1",
      ["comment-first"],
    );
    // The crewmate commits while the card still shows its offer.
    expect(() =>
      decideValidation(bound, {
        card: "comment-proof",
        offer: "comment-proof-v1",
        action: "accept",
        label: "Comment once",
        head: later,
        at: 6,
      }),
    ).toThrow("version changed");
    // Asked about the new version and cleared at it, the same card, revised,
    // binds its new request.
    const revised = bind(
      review(ask(bound, comment("comment-next", later), later), later),
      "comment-proof",
      "comment-proof-v2",
      ["comment-next"],
      later,
    );
    const clicked = decideValidation(revised, {
      card: "comment-proof",
      offer: "comment-proof-v2",
      action: "accept",
      label: "Comment once",
      head: later,
      at: 7,
    });
    expect(clicked.permissions.map((item) => [item.request.id, item.state])).toEqual([
      ["comment-first", "requested"],
      ["comment-next", "approved"],
    ]);
  });

  it("a revised card asks the next version's gaps, while one offer never mixes two versions", () => {
    const devices = [
      { ...scenario, id: "device-a", action: "Prove device-a on the real device." },
      { ...scenario, id: "device-b", action: "Prove device-b on the real device." },
    ];
    let state = observed(planned(devices), head, "r1", ["device-a", "device-b"]);
    for (const check of devices) state = ask(state, gapRequest(state, check.id, `gap-${check.id}`));
    state = bind(state, "gaps", "gaps-v1", ["gap-device-a", "gap-device-b"]);
    // A new version lands; its gaps go on the same card, revised.
    state = observed(planned(devices, state, later), later, "r2", ["device-a", "device-b"]);
    const newer = ["gap-device-a-next", "gap-device-b-next"];
    for (const [index, check] of devices.entries())
      state = ask(state, gapRequest(state, check.id, newer[index]!, later), later);
    // One offer still asks about one version.
    expect(() => bind(state, "gaps", "gaps-v1", [newer[0]!], later)).toThrow("only one");
    const revised = bind(state, "gaps", "gaps-v2", newer, later);
    const clicked = decideValidation(revised, {
      card: "gaps",
      offer: "gaps-v2",
      action: "accept",
      label: "Accept",
      head: later,
      at: 8,
      ticked: newer,
    });
    expect(clicked.permissions.map((item) => [item.request.id, item.state])).toEqual([
      ["gap-device-a", "requested"],
      ["gap-device-b", "requested"],
      ["gap-device-a-next", "approved"],
      ["gap-device-b-next", "approved"],
    ]);
  });
});
