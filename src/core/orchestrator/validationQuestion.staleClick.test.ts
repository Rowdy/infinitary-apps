/**
 * "One decision is one card offer" (docs/delivery-rigor.md) at the click
 * door: a card the task's validation still asks on - on the offer it shows
 * or the one waiting saved behind it - answers nothing from a click that
 * misses the live question, whoever sent the click. A body's script is no
 * exception: passing it through as an ordinary choice would resolve the card
 * by id and close the ask the captain never answered. Each case drives the
 * captain's click on a real crewmate card through `CardActions`.
 */
import { describe, expect, it, vi } from "vitest";
import {
  endTurn,
  fakeCrewmate,
  fakeCrewTimersEachTest,
  intentOf,
  setup,
  tick,
} from "../../../tests/helpers/crewHarness";
import { noSurfaceProof } from "../../../tests/helpers/liveValidation";
import { scratchDir } from "../../../tests/helpers/scratchDirs";
import { seedDelivery } from "../../../tests/helpers/taskDelivery";
import type { TaskDelivery } from "../storage/taskRecords";
import { seedProject } from "../workspace/seedProject";

fakeCrewTimersEachTest();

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

/** A builder's decision card on the stage, and the task asked about one check on that exact offer. */
async function askedCard(ask: "requested" | "expired") {
  const crewmate = fakeCrewmate();
  const h = setup(crewmate);
  seedProject(h.db, {
    id: "proof",
    name: "proof",
    path: scratchDir("infinitary-stale-click-"),
    origin: "https://github.com/octo/proof.git",
    delivery: "direct-pr",
  });
  const { taskId } = await h.supervisor.intake.commission({
    title: "Prove the turn",
    intent: intentOf("prove the turn on the real model"),
    repoId: "proof",
  });
  await vi.waitFor(() => expect(crewmate.promptCalls).toHaveLength(1));
  const title = "Proceed without the live turn?";
  h.specs[0]?.onCard?.({
    title,
    body: "<p>The live turn cannot run here. Accept, or keep the change held.</p>",
    actions: [
      { id: "accept", label: "Accept", default: true },
      { id: "hold", label: "Keep the change held" },
    ],
  });
  await endTurn(crewmate, taskId, "The live turn's answer waits on you.");
  const card = h.supervisor.cards.snapshot().find((entry) => entry.title === title);
  if (!card) throw new Error("the card did not go up");
  // The task's record keeps the ask bound to this exact offer: requested
  // while it waits, or expired the way a retirement leaves its binding on
  // the offer it retired, where it still holds the card's place.
  seedDelivery(h.tasks, taskId, {
    liveValidation: {
      ...noSurfaceProof(HEAD),
      scenarios: [scenario],
      permissions: [
        {
          request: { kind: "check", id: "export-check", head: HEAD, scenario: scenario.id },
          scenario,
          state: ask,
          at: 1,
          decision: { card: card.id, offer: card.offerId, action: "accept" },
        },
      ],
    } as unknown as TaskDelivery["liveValidation"],
  });
  await tick();
  return { h, taskId, card };
}

describe("a click that misses the live validation question", () => {
  it("is refused from a body's script as from the footer, while the ask expired on the shown offer", async () => {
    const { h, card } = await askedCard("expired");
    const shown = h.supervisor.cards.shown(card.id);
    const gesture = { id: "gesture-1", offerId: shown?.offerId, lifecycleId: shown?.lifecycleId };
    // A frame gesture naming this offer used to fall through to ordinary
    // resolution - closing the card and the ask's place with it.
    expect(() =>
      h.supervisor.cardActions.act(card.id, "accept", "frame", "accept", gesture),
    ).toThrow();
    expect(h.supervisor.cards.get(card.id)?.status).toBe("ready");
    // The footer is refused the same way for the same miss.
    expect(() =>
      h.supervisor.cardActions.act(card.id, "accept", "chrome", undefined, {
        ...gesture,
        id: "gesture-2",
      }),
    ).toThrow();
    expect(h.supervisor.cards.get(card.id)?.status).toBe("ready");
    expect(h.supervisor.cards.shown(card.id)?.offerId).toBe(shown?.offerId);
  });

  it("answers only the live offer: another offer's click is refused, the shown one approves", async () => {
    const { h, taskId, card } = await askedCard("requested");
    const shown = h.supervisor.cards.shown(card.id);
    // A click naming another offer than the asked one answers nothing and
    // leaves the card standing.
    expect(() =>
      h.supervisor.cardActions.act(card.id, "accept", "chrome", undefined, {
        id: "gesture-1",
        offerId: "offer-gone",
        lifecycleId: shown?.lifecycleId,
      }),
    ).toThrow();
    expect(h.supervisor.cards.get(card.id)?.status).toBe("ready");
    // The shown offer's own click is an ordinary answer: it records the
    // approval and ends the card.
    h.supervisor.cardActions.act(card.id, "accept", "chrome", undefined, {
      id: "gesture-2",
      offerId: shown?.offerId,
      lifecycleId: shown?.lifecycleId,
    });
    await tick();
    expect(
      h.tasks
        .get(taskId)
        ?.delivery?.liveValidation?.permissions.find((item) => item.request.id === "export-check")
        ?.state,
    ).toBe("approved");
  });
});
