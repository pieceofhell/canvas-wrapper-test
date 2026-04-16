import { expect, test } from "@playwright/test";
import { ACCEPTANCE_TEST_CANVAS_API_KEY } from "../../src/lib/acceptance-test-canvas";

const canvasCookie = {
  name: "canvasApiKey",
  value: ACCEPTANCE_TEST_CANVAS_API_KEY,
  url: "http://127.0.0.1:3000",
};

test.beforeEach(async ({ context }) => {
  await context.addCookies([canvasCookie]);
});

test("keeps the send action disabled until the message is complete", async ({ page }) => {
  await page.goto("/inbox/new");

  const sendButton = page.getByTestId("compose-send-button-desktop");

  await expect(page.getByTestId("compose-page-heading")).toHaveText("New message");
  await expect(sendButton).toBeDisabled();

  await page.getByTestId("compose-recipient-option-11").click();
  await page.getByTestId("compose-subject-input").fill("Acceptance criteria");
  await page.getByTestId("compose-message-input").fill("This flow is ready for validation.");

  await expect(page.getByTestId("compose-selection-summary")).toContainText("1 recipient selected");
  await expect(sendButton).toBeEnabled();
});

test("sends a shared conversation and opens the created thread", async ({ page }) => {
  await page.goto("/inbox/new");

  await page.getByTestId("compose-recipient-option-11").click();
  await page.getByTestId("compose-subject-input").fill("TCC validation");
  await page.getByTestId("compose-message-input").fill("Please review the acceptance scenarios.");
  await page.getByTestId("compose-send-button-desktop").click();

  await expect(page).toHaveURL(/\/inbox\/\d+\?sent=1$/);
  await expect(page.getByTestId("conversation-sent-banner")).toBeVisible();
  await expect(page.getByText("Please review the acceptance scenarios.")).toBeVisible();
});

test("queues separate private messages and returns to the inbox", async ({ page }) => {
  await page.goto("/inbox/new");

  await page.getByTestId("compose-course-option-202").click();
  await page.getByTestId("compose-recipient-option-21").click();
  await page.getByTestId("compose-delivery-private").click();
  await page.getByTestId("compose-subject-input").fill("UX feedback");
  await page.getByTestId("compose-message-input").fill("Please validate the prototype flow.");
  await page.getByTestId("compose-send-button-desktop").click();

  await expect(page).toHaveURL(/\/inbox\?sent=1&mode=queued$/);
  await expect(page.getByTestId("inbox-sent-banner")).toBeVisible();
});
