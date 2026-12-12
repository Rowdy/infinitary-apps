import type { Card } from "@shared/cards";
import type { LiveValidation, ValidationPermission } from "@shared/liveValidation";
import { describe, expect, it } from "vitest";
import type { EmittedCardInput } from "../session/tools";
import { recordValidation } from "../tasks/liveValidation";
import type { TaskService } from "../tasks/taskService";
import { CardEvidence } from "./cardEvidence";
import { firstmateGapQuestion, stackAsks, validationRequestStrip } from "./validationQuestion";
import { retireCheckQuestions } from "./validationQuestionRetire";

/**
 * "One decision is one card offer" (docs/delivery-rigor.md): a card's ask is
 * the exact offer it shows, wherever the host decides whether a validation
 * request is live. An ask left on an offer the card replaced lives on no
 * card - it holds no controls, no consent and no other request's place - and
 * a revision that asks about other requests, or another task's same-id
 * request, must stand as a new offer even when every shown word repeats.
 */

const HEAD = "a".repeat(40);
const ctx = { head: HEAD, deviceId: null, at: 1 };

const scenario = {
  id: "claude-run",
  source: "The captain's brief for the change.",
  importance: "required" as const,
  action: "Run one turn on Claude and read its reply.",
  expected: "The reply arrives on the card.",
  adverse: "A refused turn stays a turn_failed event.",
  environment: "The real desktop app on this Mac.",
  signal: "The kept turn's reply text.",
  boundary: "The person's own Claude subscription.",
};

const askedCheck = (id: string): ValidationPermission => ({
  request: { kind: "check", id, head: HEAD, scenario: scenario.id },
  scenario,
  state: "requested",
  at: 1,
});

describe("a replaced card offer", () => {
  it("asks as a new offer when the requests or the owning task differ, words repeating or not", () => {
    // The shown offer's fingerprint hashes this body, and request ids are
    // task-local, so the bound requests and their owning task ride the body:
    // without them, a re-ask or a card re-pointed at another task would mint
    // no new offer and the post-write binder would read the old ask's place.
    const first = validationRequestStrip([askedCheck("claude-first")], "Accept", "task-a");
    const second = validationRequestStrip([askedCheck("claude-next")], "Accept", "task-a");
    expect(first).toContain('data-inf-validation="task:task-a claude-first"');
    expect(second).toContain('data-inf-validation="task:task-a claude-next"');
    expect(first).not.toBe(second);
    const otherTask = validationRequestStrip([askedCheck("claude-first")], "Accept", "task-b");
    expect(otherTask).not.toBe(first);
  });

  it("leaves no live ask on the card that shows its replacement, and keeps a staged one reserved", () => {
    const card = {
      id: "ask",
      taskId: "task-1",
      offerId: "offer-v2",
      actions: [{ id: "accept", label: "Accept" }],
    } as unknown as Card;
    const asks = stackAsks({
      get: (id) => (id === card.id ? card : undefined),
      shown: () => undefined,
    });
    expect(asks("ask", "accept", "offer-v2")).toBe(true);
    expect(asks("ask", "accept", "offer-v1")).toBe(false);
    // Saved and not yet shown is reserved, not live: the captain answers the
    // offer they see, while the staged ask keeps its place until it is shown.
    const shownOld = { ...card, offerId: "offer-v1" };
    const staged = stackAsks({
      get: () => card,
      shown: () => shownOld,
    });
    expect(staged("ask", "accept", "offer-v1")).toBe(true);
    expect(staged("ask", "accept", "offer-v2")).toBe(true);
  });

  it("keeps the buttons of a card that shows another question, and strips only its own offer", () => {
    const retired = (offer: string) => [
      { request: "claude-ask", scenario: scenario.id, card: { id: "ask", offer }, changed: [] },
    ];
    const store = (offerId: string) => {
      const put: Card[] = [];
      return {
        store: put,
        cards: {
          get: (id: string) =>
            id === "ask"
              ? ({
                  id: "ask",
                  taskId: "task-1",
                  offerId,
                  actions: [{ id: "accept", label: "Accept" }],
                  body: "<p>Run one turn on Claude.</p>",
                } as unknown as Card)
              : undefined,
          put: (card: Card) => void put.push(card),
        },
      };
    };
    const revised = store("offer-v2");
    const keptReceipt = retireCheckQuestions(retired("offer-v1"), "task-1", revised.cards);
    expect(revised.store).toEqual([]);
    expect(keptReceipt).toContain("claude-ask");
    expect(keptReceipt).not.toContain("removed the buttons");
    const bound = store("offer-v1");
    const strippedReceipt = retireCheckQuestions(retired("offer-v1"), "task-1", bound.cards);
    expect(bound.store).toHaveLength(1);
    expect(bound.store[0]?.actions).toEqual([]);
    expect(strippedReceipt).toContain("removed the buttons");
  });

  it("re-points a first-mate card at another task's same-id request as a fresh stamped offer", () => {
    // One task's gap request id means nothing to another task, so a card
    // re-pointed from one to the other must not keep the offer the first was
    // approved on: the stamp's offer identity carries the owner.
    const state = plannedGapState();
    const firstmateBody = (taskId: string) => {
      const asked = firstmateGapQuestion(
        fakeTasks(taskId, state),
        {
          id: "gaps",
          taskId,
          body: "<p>One check could not run here.</p>",
          actions: [{ id: "accept", label: "Accept", default: true }],
          validationDecision: { request: "gap-check", action: "accept" },
        } as unknown as EmittedCardInput,
        1,
        () => false,
      );
      if (!asked) throw new Error("A first mate's own card asks its standing gap.");
      return asked.body;
    };
    const bodyA = firstmateBody("task-a");
    const bodyB = firstmateBody("task-b");
    expect(bodyA).toContain('data-inf-validation="task:task-a gap-check"');
    expect(bodyA.replace("task:task-a", "task:task-b")).toBe(bodyB);
    const stamp = (previousBody: string, nextBody: string) => {
      const previous = {
        id: "card-fm-gaps",
        taskId: "task-a",
        author: "firstmate",
        title: "One check needs an answer",
        meta: "One check needs an answer",
        body: previousBody,
        actions: [{ id: "accept", label: "Accept", default: true }],
        lifecycleId: "life-1",
        offerId: "offer-1",
      } as unknown as Card;
      const evidence = new CardEvidence(
        {
          now: () => 1,
          cardStore: { get: () => undefined },
          build: undefined,
        } as unknown as ConstructorParameters<typeof CardEvidence>[0],
        new Map([["card-fm-gaps", previous]]),
      );
      return evidence.stamp({ ...previous, body: nextBody });
    };
    // The same owner and words keep the offer; the other task's same-id
    // request, shown with every word repeated, does not.
    expect(stamp(bodyA, bodyA)).toMatchObject({ offer: false, card: { offerId: "offer-1" } });
    const rePointed = stamp(bodyA, bodyB);
    expect(rePointed.offer).toBe(true);
    expect(rePointed.card.offerId).not.toBe("offer-1");
  });
});

function plannedGapState(): LiveValidation {
  let state = recordValidation(
    undefined,
    {
      kind: "plan",
      previousRevision: 0,
      reason: "The captain asked for a turn on Claude.",
      scenarios: [scenario],
    },
    ctx,
  );
  state = recordValidation(
    state,
    {
      kind: "request",
      request: {
        kind: "gap",
        id: "gap-check",
        head: HEAD,
        scenario: scenario.id,
        planned: true,
        missingCapability: scenario.boundary,
        reason: "The subscription cannot be reached from this computer.",
        alternatives: [{ attempted: "A hermetic stand-in", result: "It cannot reach it." }],
        remedies: ["Run it where the subscription is signed in."],
      },
    },
    ctx,
  );
  return state;
}

function fakeTasks(taskId: string, state: LiveValidation): Pick<TaskService, "get" | "delivery"> {
  const record = {
    status: "active",
    deviceId: null,
    delivery: { liveValidation: state, validationHead: HEAD },
  };
  return {
    get: (id: string) => (id === taskId ? record : undefined),
    delivery: { recordLiveValidation: () => {} },
  } as unknown as Pick<TaskService, "get" | "delivery">;
}
