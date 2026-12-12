/**
 * "One decision is one card offer" (docs/delivery-rigor.md) at the click
 * door: a card the task's validation still asks on - on the offer it shows
 * or the one waiting saved behind it - answers nothing from a click that
 * misses the live question, whoever sent the click. A body's script is no
 * exception: passing it through as an ordinary choice would resolve the card
 * by id and close the ask the captain never answered. A click that answers
 * the question on show is an ordinary answer: it records the decision and
 * ends the card, as every answer does. Each case drives the captain's click
 * on a real crewmate card through `CardActions`.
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

/**
 * The same card and ask, with the crewmate's session still mid-turn: the
 * card goes up through its own show (`showOpenCard`, the per-card close-out
 * of a write the author lets down), so a later write from that turn waits
 * behind the shown offer, as a mid-turn revision does in a live app.
 */
async function askedLive() {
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
  await h.specs[0]?.onCard?.({
    id: "turn",
    title: "Proceed without the live turn?",
    body: "<p>The live turn cannot run here. Accept, or keep the change held.</p>",
    actions: [
      { id: "accept", label: "Accept", default: true },
      { id: "hold", label: "Keep the change held" },
    ],
  });
  const raised = h.supervisor.cards
    .snapshot()
    .find((entry) => entry.title === "Proceed without the live turn?");
  if (!raised) throw new Error("the card did not go up");
  h.supervisor.cards.showOpenCard(raised.id);
  const card = h.supervisor.cards.shown(raised.id);
  if (!card) throw new Error("the card did not reach the stage");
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

  it("answers nothing while the re-ask waits behind the shown offer: the click is refused and the replacement reaches the stage", async () => {
    // The card went up and holds its ask; the crewmate session stays live,
    // as it is while a turn runs, so its revision waits saved behind the
    // question on show.
    const { h, taskId, card } = await askedLive();
    const shown = h.supervisor.cards.shown(card.id);
    if (!shown?.offerId) throw new Error("the asked card shows no offer");
    await h.specs[0]?.onCard?.({
      id: "turn",
      title: "Proceed without the next live turn?",
      body: "<p>The next turn cannot run here either. Accept, or keep held.</p>",
      actions: [
        { id: "accept", label: "Accept", default: true },
        { id: "hold", label: "Keep the change held" },
      ],
    });
    const saved = h.supervisor.cards.get(card.id);
    if (!saved?.offerId || saved.offerId === shown.offerId)
      throw new Error("the revision did not wait behind the shown question");
    // The re-ask moved the request's binding to the saved offer: the offer
    // on show asks nothing now.
    seedDelivery(h.tasks, taskId, {
      liveValidation: {
        ...noSurfaceProof(HEAD),
        scenarios: [scenario],
        permissions: [
          {
            request: { kind: "check", id: "export-check", head: HEAD, scenario: scenario.id },
            scenario,
            state: "requested",
            at: 1,
            decision: { card: card.id, offer: saved.offerId, action: "accept" },
          },
        ],
      } as unknown as TaskDelivery["liveValidation"],
    });
    await tick();
    // The click names the offer on show, which asks nothing: it records
    // nothing and closes nothing, and the saved question reaches the stage.
    expect(() =>
      h.supervisor.cardActions.act(card.id, "accept", "chrome", undefined, {
        id: "gesture-1",
        offerId: shown.offerId,
        lifecycleId: shown.lifecycleId,
      }),
    ).toThrow();
    await tick();
    expect(
      h.tasks
        .get(taskId)
        ?.delivery?.liveValidation?.permissions.find((item) => item.request.id === "export-check")
        ?.state,
    ).toBe("requested");
    expect(h.supervisor.cards.get(card.id)?.status).toBe("ready");
    expect(h.supervisor.cards.shown(card.id)?.offerId).toBe(saved.offerId);
    // The replacement stands as a live question: the harness binds its
    // buttons to this offer, and its own click answers and ends the card.
    seedDelivery(h.tasks, taskId, {
      liveValidation: {
        ...noSurfaceProof(HEAD),
        scenarios: [scenario],
        permissions: [
          {
            request: { kind: "check", id: "export-check", head: HEAD, scenario: scenario.id },
            scenario,
            state: "requested",
            at: 1,
            decision: { card: card.id, offer: saved.offerId, action: "accept" },
          },
        ],
      } as unknown as TaskDelivery["liveValidation"],
    });
    await tick();
    h.supervisor.cardActions.act(card.id, "accept", "chrome", undefined, {
      id: "gesture-2",
      offerId: saved.offerId,
      lifecycleId: h.supervisor.cards.shown(card.id)?.lifecycleId,
    });
    await tick();
    expect(
      h.tasks
        .get(taskId)
        ?.delivery?.liveValidation?.permissions.find((item) => item.request.id === "export-check")
        ?.state,
    ).toBe("approved");
    expect(h.supervisor.cards.get(card.id)).toBeUndefined();
  });
});
