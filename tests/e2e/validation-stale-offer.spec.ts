import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { openDatabase } from "../../src/core/storage/db";
import type { Card } from "../../src/shared/cards";
import { LIVE_VALIDATION_RESULT_WORDS } from "../../src/shared/liveValidationSummary";
import type { TaskView } from "../../src/shared/tasks";
import { scratchDir } from "../helpers/scratchDirs";
import { type GitHubStub, seedGitHubSignIn, seedRepo, startGitHubStub } from "./githubStub";
import { type LaunchedApp, launchApp } from "./launch";
import { resizeWindow } from "./layout";
import { SPAWN_PROMPT_MARKER } from "./mockProvider";
import { seedHostedOrigins, seedProject } from "./projectSeed";
import { promptInput } from "./prompt";
import {
  reaskedValidationOffer,
  STALE_EFFECT_ACCEPT,
  STALE_EFFECT_MARKER,
  STALE_EFFECT_TITLE,
  STALE_REASK_ACCEPT,
  STALE_REASK_MARKER,
  STALE_REASK_TITLE,
  STALE_REASK_TITLE_2,
  staleEffectClick,
} from "./scenarios/staleValidationOffer";
import { expectNoCard, shownCard } from "./stack";

/**
 * "One decision is one card offer" (docs/delivery-rigor.md) on the desktop,
 * two isolated routes on a live card:
 *
 * 1. A pending effect asked at one version answers nothing once the host's
 *    recorded head refreshes with the offer on show unrevised: the host
 *    refuses the click and no approval is recorded.
 * 2. A re-ask under the same card id replaces the offer: a gesture naming
 *    the replaced offer answers nothing, and only the re-ask's own offer
 *    approves - the surviving question is the one the captain answers.
 *
 * Real: the repository and the task's working copy, the validation record
 * and its one writer, the card's chrome click and the host's click door.
 * Stand-ins: the models (`./scenarios/staleValidationOffer.ts`) and GitHub
 * (`./githubStub.ts`), which the record never reaches.
 */

const REPO_NAME = "meterlab";

/** The marker's task, commissioned through the first mate. */
async function journey(launched: LaunchedApp, marker: string) {
  const { page } = launched;
  await resizeWindow(launched.app, page, { width: 1280, height: 900 });
  const input = promptInput(page);
  await input.click();
  await input.fill(`${SPAWN_PROMPT_MARKER} ${REPO_NAME} ${marker}`);
  await input.press("Enter");
  const taskOf = () =>
    page
      .evaluate(() => window.infinitary.tasks.board())
      .then((board) => board.tasks.find((item: TaskView) => item.title.includes(marker)));
  await expect.poll(async () => (await taskOf())?.id, { timeout: 60_000 }).toBeTruthy();
  return { page, taskId: String((await taskOf())?.id) };
}

function seedJourneyApp(userDataDir: string) {
  const repo = seedRepo(userDataDir);
  const db = openDatabase(userDataDir);
  seedProject(db, {
    id: "repo-meterlab",
    path: repo.repoDir,
    name: REPO_NAME,
    setupKind: "clone",
    origin: "https://github.com/o/meterlab.git",
    runsOn: null,
    delivery: "direct-pr",
  });
  seedHostedOrigins(db, userDataDir);
  db.close();
  seedGitHubSignIn(userDataDir);
}

const rowsOf = (page: LaunchedApp["page"], taskId: string) =>
  page.evaluate(async (id) => {
    const detail = await window.infinitary.tasks.detail(id);
    return detail.liveValidation?.rows.map((row) => [row.id, row.result]);
  }, taskId);

/** One press through the host's own door, reported as what it answered. */
function press(
  page: LaunchedApp["page"],
  card: Pick<Card, "id"> & { offerId?: string; lifecycleId?: string },
  actionId: string,
  gesture: string,
) {
  const fields = {
    cardId: card.id,
    offerId: card.offerId ?? "",
    lifecycleId: card.lifecycleId ?? "",
    actionId,
    gesture,
  };
  return page.evaluate(async (a) => {
    try {
      const answer = await window.infinitary.cards.act(a.cardId, a.actionId, "frame", undefined, {
        id: a.gesture,
        offerId: a.offerId,
        lifecycleId: a.lifecycleId,
      });
      return (answer as { refusal?: string }).refusal ?? "answered without refusal";
    } catch (error) {
      return String(error);
    }
  }, fields);
}

const cardRow = (page: LaunchedApp["page"], id: string) =>
  page
    .evaluate(() => window.infinitary.cards.list())
    .then((cards: Card[]) => cards.find((card: Card) => card.id === id));

test.describe("a card ask whose version moved answers nothing", () => {
  let launched: LaunchedApp;
  let github: GitHubStub;
  let userDataDir: string;

  test.beforeAll(async () => {
    userDataDir = scratchDir("infinitary-stale-effect-");
    seedJourneyApp(userDataDir);
    github = await startGitHubStub();
    launched = await launchApp({
      withMockProvider: true,
      scenarios: [staleEffectClick],
      userDataDir,
      env: github.env,
      keys: "vim",
    });
  });

  test.afterAll(async () => {
    await launched?.close();
    await github?.close();
  });

  test("a click on the still-displayed effect records no approval once the head moved", async () => {
    const { page, taskId } = await journey(launched, STALE_EFFECT_MARKER);
    await expect(shownCard(page, STALE_EFFECT_TITLE)).toBeVisible({ timeout: 60_000 });
    await expect
      .poll(() => rowsOf(page, taskId))
      .toEqual([["release-comment", LIVE_VALIDATION_RESULT_WORDS.notRun]]);
    // A second version lands while the offer on show stays as it was asked:
    // a later click is judged against the host's newest recorded head.
    execFileSync(
      "git",
      [
        "-C",
        join(userDataDir, "worktrees", taskId),
        "-c",
        "user.name=Journey",
        "-c",
        "user.email=journey@example.invalid",
        "commit",
        "--allow-empty",
        "-q",
        "-m",
        "test: land the second version",
      ],
      { stdio: "pipe" },
    );
    // The captain accepts the effect as it stands: the version it was asked
    // at is gone, so the host refuses and records nothing.
    const shown = (await cardRow(page, await cardId(page, STALE_EFFECT_TITLE)))!;
    const refusal = await press(page, shown, STALE_EFFECT_ACCEPT.id, "head-moved-gesture");
    expect(refusal).not.toBe("answered without refusal");
    await expect(shownCard(page, STALE_EFFECT_TITLE)).toBeVisible();
    await page.waitForTimeout(1_500);
    await expect(shownCard(page, STALE_EFFECT_TITLE)).toBeVisible();
    await expect
      .poll(() => rowsOf(page, taskId))
      .toEqual([["release-comment", LIVE_VALIDATION_RESULT_WORDS.notRun]]);
  });
});

test.describe("a replaced card offer answers nothing", () => {
  let launched: LaunchedApp;
  let github: GitHubStub;

  test.beforeAll(async () => {
    const userDataDir = scratchDir("infinitary-reask-offer-");
    seedJourneyApp(userDataDir);
    github = await startGitHubStub();
    launched = await launchApp({
      withMockProvider: true,
      scenarios: [reaskedValidationOffer],
      userDataDir,
      env: github.env,
      keys: "vim",
    });
  });

  test.afterAll(async () => {
    await launched?.close();
    await github?.close();
  });

  test("the old offer's gesture is refused, and only the re-ask's own offer approves", async () => {
    const { page, taskId } = await journey(launched, STALE_REASK_MARKER);
    // The first offer reaches the stage; its id is what a later click must
    // no longer be able to answer with.
    await expect
      .poll(
        async () =>
          (
            await page
              .evaluate(() => window.infinitary.cards.list())
              .then((cards: Card[]) => cards.find((card: Card) => card.title === STALE_REASK_TITLE))
          )?.offerId,
        { timeout: 60_000 },
      )
      .toBeTruthy();
    const asked = (await page
      .evaluate(() => window.infinitary.cards.list())
      .then((cards: Card[]) => cards.find((card: Card) => card.title === STALE_REASK_TITLE)))!;
    const staleOffer = asked.offerId;
    // The re-ask is written under the same id: the revision replaces the
    // offer while the same card still waits.
    await expect
      .poll(async () => (await cardRow(page, asked.id))?.title, { timeout: 60_000 })
      .toBe(STALE_REASK_TITLE_2);
    const row = (await cardRow(page, asked.id))!;
    // A gesture naming the replaced offer answers nothing: the host refuses
    // it, records no approval, and the card stays up for the re-ask.
    const refusal = await press(
      page,
      { ...row, offerId: staleOffer },
      STALE_REASK_ACCEPT.id,
      "replaced-offer-gesture",
    );
    expect(refusal).not.toBe("answered without refusal");
    await expect
      .poll(() => rowsOf(page, taskId))
      .toEqual([["live-turn", LIVE_VALIDATION_RESULT_WORDS.notRun]]);
    // The re-ask's own offer approves: the captain's click ends the card
    // and the record keeps that one answer.
    await page.getByRole("button", { name: STALE_REASK_ACCEPT.label, exact: true }).click();
    await expectNoCard(page, STALE_REASK_TITLE_2);
    await expect
      .poll(() => rowsOf(page, taskId))
      .toEqual([["live-turn", LIVE_VALIDATION_RESULT_WORDS.exception]]);
  });
});

async function cardId(page: LaunchedApp["page"], title: string) {
  const card = await page
    .evaluate(() => window.infinitary.cards.list())
    .then((cards: Card[]) => cards.find((entry: Card) => entry.title === title));
  return String(card?.id);
}
