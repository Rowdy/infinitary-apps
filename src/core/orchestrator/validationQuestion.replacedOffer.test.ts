import type { Card } from "@shared/cards";
import type { ValidationPermission } from "@shared/liveValidation";
import { describe, expect, it } from "vitest";
import { stackAsks, validationRequestStrip } from "./validationQuestion";
import { retireCheckQuestions } from "./validationQuestionRetire";

/**
 * INA-2, the review's findings on replaced card offers: a card's ask is the
 * exact offer it shows, wherever the host decides whether a request is live.
 * A check asked again on its card's new offer must not collide with the ask
 * the card no longer shows (identical-copy-reuses-validation-offer), an ask
 * left on a replaced offer lives on no card (obsolete-offer-controls-current-card),
 * and the buttons come off only the offer the expired request was bound to.
 */

const HEAD = "a".repeat(40);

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
  it("asks as a new offer even when the shown words repeat, because the bound requests ride the body", () => {
    // The shown offer's fingerprint hashes this body, so two checks of the
    // same scenario at the same version - every shown word the same - still
    // mint distinct offers, and the post-write binder never reads the old one.
    const first = validationRequestStrip([askedCheck("claude-first")], "Accept");
    const second = validationRequestStrip([askedCheck("claude-next")], "Accept");
    expect(first).toContain('data-inf-validation="claude-first"');
    expect(second).toContain('data-inf-validation="claude-next"');
    expect(first).not.toBe(second);
  });

  it("leaves no live ask on the card that shows its replacement", () => {
    const card = {
      id: "ask",
      taskId: "task-1",
      offerId: "offer-v2",
      actions: [{ id: "accept", label: "Accept" }],
    } as unknown as Card;
    const asks = stackAsks({ get: (id) => (id === card.id ? card : undefined) });
    expect(asks("ask", "accept", "offer-v2")).toBe(true);
    expect(asks("ask", "accept", "offer-v1")).toBe(false);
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
    // The card has been revised: its buttons ask the new question now, and
    // the expired ask owns no control on it.
    const revised = store("offer-v2");
    const keptReceipt = retireCheckQuestions(retired("offer-v1"), "task-1", revised.cards);
    expect(revised.store).toEqual([]);
    expect(keptReceipt).toContain("claude-ask");
    expect(keptReceipt).not.toContain("removed the buttons");
    // Still showing the bound offer, the card loses the buttons the captain
    // could no longer be answered with.
    const bound = store("offer-v1");
    const strippedReceipt = retireCheckQuestions(retired("offer-v1"), "task-1", bound.cards);
    expect(bound.store).toHaveLength(1);
    expect(bound.store[0]!.actions).toEqual([]);
    expect(strippedReceipt).toContain("removed the buttons");
  });
});
