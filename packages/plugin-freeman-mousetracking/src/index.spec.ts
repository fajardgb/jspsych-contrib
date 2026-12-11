import { clickTarget, startTimeline } from "@jspsych/test-utils";
import { initJsPsych } from "jspsych";

import jsPsychFreemanMousetracking from ".";

jest.useFakeTimers();

// Default container is 800×600.
// MouseTracker unit = containerW / 2 = 400px.
// Start button at MT (0,0)  → CSS (400, 600)  bottom-center
// Left  button at MT (-1, 1.5) → CSS (0,   0)  upper-left
// Right button at MT (1,  1.5) → CSS (800,  0)  upper-right
// jsdom getBoundingClientRect() returns {left:0,top:0}, so clientX/Y === cssX/Y.

const START = { x: 400, y: 600 };
const LEFT = { x: 0, y: 0 };
const RIGHT = { x: 800, y: 0 };

const clickAt = (el: Element, x: number, y: number) =>
  el.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x, clientY: y }));

const moveTo = (el: Element, x: number, y: number) =>
  el.dispatchEvent(new MouseEvent("mousemove", { bubbles: true, clientX: x, clientY: y }));

// The cursor entering an element (mouseenter doesn't bubble, so dispatch on the element itself).
const enter = (el: Element, x: number, y: number) =>
  el.dispatchEvent(new MouseEvent("mouseenter", { clientX: x, clientY: y }));

// jsdom has no PointerEvent, so fake one with a pointerType property.
const pointerDown = (el: Element, pointerType: string) => {
  const evt = new MouseEvent("pointerdown", { bubbles: true });
  Object.defineProperty(evt, "pointerType", { value: pointerType });
  el.dispatchEvent(evt);
};

const els = (displayElement: HTMLElement) => ({
  container: displayElement.querySelector<HTMLElement>("#jspsych-freeman-mousetracking-container")!,
  startBtn: displayElement.querySelector<HTMLButtonElement>(
    "#jspsych-freeman-mousetracking-start-btn"
  )!,
  leftBtn: displayElement.querySelector<HTMLButtonElement>(
    "#jspsych-freeman-mousetracking-left-btn"
  )!,
  rightBtn: displayElement.querySelector<HTMLButtonElement>(
    "#jspsych-freeman-mousetracking-right-btn"
  )!,
});

const base = () => ({
  type: jsPsychFreemanMousetracking,
  stimulus: "Cat",
  choices: ["Cat", "Dog"],
  show_warning: false,
  show_feedback: false,
});

describe("plugin-freeman-mousetracking", () => {
  afterEach(() => {
    jest.clearAllTimers();
  });

  // ── Group 1: Rendering ─────────────────────────────────────────────────────

  describe("Rendering", () => {
    it("renders container and all three buttons", async () => {
      const { getHTML } = await startTimeline([base()]);
      expect(getHTML()).toContain('id="jspsych-freeman-mousetracking-container"');
      expect(getHTML()).toContain('id="jspsych-freeman-mousetracking-start-btn"');
      expect(getHTML()).toContain('id="jspsych-freeman-mousetracking-left-btn"');
      expect(getHTML()).toContain('id="jspsych-freeman-mousetracking-right-btn"');
    });

    it("renders choice text in left and right buttons", async () => {
      const { getHTML } = await startTimeline([base()]);
      expect(getHTML()).toContain("Cat");
      expect(getHTML()).toContain("Dog");
    });

    it("renders prompt when provided", async () => {
      const { getHTML } = await startTimeline([{ ...base(), prompt: "<b>Which animal?</b>" }]);
      expect(getHTML()).toContain("Which animal?");
    });

    it("does not render prompt element when prompt is empty", async () => {
      const { getHTML } = await startTimeline([{ ...base(), prompt: "" }]);
      expect(getHTML()).not.toContain('id="jspsych-freeman-mousetracking-prompt"');
    });

    it("response buttons are disabled before start is clicked", async () => {
      const { displayElement } = await startTimeline([base()]);
      const left = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;
      const right = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-right-btn"
      )!;
      expect(left.disabled).toBe(true);
      expect(right.disabled).toBe(true);
    });

    it("uses custom start button label", async () => {
      const { getHTML } = await startTimeline([{ ...base(), start_button_label: "Go!" }]);
      expect(getHTML()).toContain("Go!");
    });
  });

  // ── Group 2: Start button & stimulus onset ─────────────────────────────────

  describe("Start button and stimulus onset", () => {
    it("hides start button and shows stimulus immediately on click when stimulus_onset is 0", async () => {
      const { displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const stimDiv = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-stimulus"
      )!;

      expect(stimDiv.style.display).toBe("none");
      clickAt(startBtn, START.x, START.y);
      expect(startBtn.style.display).toBe("none");
      expect(stimDiv.style.display).not.toBe("none");
    });

    it("response buttons become enabled immediately when stimulus_onset is 0", async () => {
      const { displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const left = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      expect(left.disabled).toBe(false);
    });

    it("stimulus and buttons remain hidden until stimulus_onset delay elapses", async () => {
      const { displayElement } = await startTimeline([{ ...base(), stimulus_onset: 500 }]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const stimDiv = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-stimulus"
      )!;
      const left = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);

      // Before delay: stimulus hidden, buttons still disabled
      expect(stimDiv.style.display).toBe("none");
      expect(left.disabled).toBe(true);

      jest.advanceTimersByTime(500);

      expect(stimDiv.style.display).not.toBe("none");
      expect(left.disabled).toBe(false);
    });
  });

  // ── Group 3: Response + core data ─────────────────────────────────────────

  describe("Response and core data", () => {
    const respond = (displayElement: HTMLElement, side: "left" | "right") => {
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      clickAt(startBtn, START.x, START.y);
      const pos = side === "left" ? LEFT : RIGHT;
      const btn = displayElement.querySelector<HTMLButtonElement>(
        side === "left"
          ? "#jspsych-freeman-mousetracking-left-btn"
          : "#jspsych-freeman-mousetracking-right-btn"
      )!;
      clickAt(btn, pos.x, pos.y);
    };

    it("records response as 'left' when left button clicked", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      respond(displayElement, "left");
      await expectFinished();
      expect(getData().values()[0].response).toBe("left");
    });

    it("records response as 'right' when right button clicked", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      respond(displayElement, "right");
      await expectFinished();
      expect(getData().values()[0].response).toBe("right");
    });

    it("correct is true when the correct choice is clicked", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), correct_choice: "Cat" },
      ]);
      respond(displayElement, "left"); // Cat is choices[0] → left
      await expectFinished();
      expect(getData().values()[0].correct).toBe(true);
    });

    it("correct is false when the wrong choice is clicked", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), correct_choice: "Cat" },
      ]);
      respond(displayElement, "right"); // Dog → wrong
      await expectFinished();
      expect(getData().values()[0].correct).toBe(false);
    });

    it("correct is null when correct_choice is not set", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      respond(displayElement, "left");
      await expectFinished();
      expect(getData().values()[0].correct).toBeNull();
    });

    it("saves left_choice and right_choice matching their displayed positions", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      respond(displayElement, "left");
      await expectFinished();
      const data = getData().values()[0];
      expect(data.left_choice).toBe("Cat");
      expect(data.right_choice).toBe("Dog");
    });

    it("randomize_choice_order swaps left and right when random < 0.5", async () => {
      const spy = jest.spyOn(Math, "random").mockReturnValue(0.1);
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), randomize_choice_order: true },
      ]);
      respond(displayElement, "left");
      await expectFinished();
      const data = getData().values()[0];
      // swap: Dog on left, Cat on right
      expect(data.left_choice).toBe("Dog");
      expect(data.right_choice).toBe("Cat");
      spy.mockRestore();
    });

    it("rt is a positive number reflecting time from stimulus onset to click", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(200);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].rt).toBeGreaterThan(0);
    });
  });

  // ── Group 4: Trajectory data ───────────────────────────────────────────────

  describe("Trajectory data", () => {
    it("xs, ys, ts are non-empty arrays after a response with movement", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const container = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-container"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      moveTo(container, 300, 400);
      moveTo(container, 100, 100);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      const data = getData().values()[0];
      expect(Array.isArray(data.xs)).toBe(true);
      expect(Array.isArray(data.ys)).toBe(true);
      expect(Array.isArray(data.ts)).toBe(true);
      expect(data.xs.length).toBeGreaterThan(0);
    });

    it("ts values are non-negative and monotonically increasing", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const container = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-container"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(50);
      moveTo(container, 300, 400);
      jest.advanceTimersByTime(50);
      moveTo(container, 100, 100);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      const { ts } = getData().values()[0];
      expect(ts[0]).toBeGreaterThanOrEqual(0);
      for (let i = 1; i < ts.length; i++) {
        expect(ts[i]).toBeGreaterThanOrEqual(ts[i - 1]);
      }
    });

    it("xs_resampled and ys_resampled have exactly resample_steps entries", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), resample_trajectories: true, resample_steps: 101 },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const container = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-container"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      moveTo(container, 300, 400);
      moveTo(container, 100, 100);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      const data = getData().values()[0];
      expect(data.xs_resampled.length).toBe(101);
      expect(data.ys_resampled.length).toBe(101);
    });

    it("xs_resampled and ys_resampled are null when resample_trajectories is false and no MD/AUC", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), resample_trajectories: false, compute_md: false, compute_auc: false },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      const data = getData().values()[0];
      expect(data.xs_resampled).toBeNull();
      expect(data.ys_resampled).toBeNull();
    });
  });

  // ── Group 5: Derived measures ──────────────────────────────────────────────

  describe("Derived measures", () => {
    const withCurvedTrajectory = async (overrides = {}) => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), ...overrides },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const container = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-container"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      moveTo(container, 600, 450); // initial detour rightward
      moveTo(container, 300, 300);
      moveTo(container, 100, 100);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      return getData().values()[0];
    };

    it("md is null when compute_md is false", async () => {
      expect((await withCurvedTrajectory({ compute_md: false })).md).toBeNull();
    });

    it("md is a number when compute_md is true", async () => {
      expect(typeof (await withCurvedTrajectory({ compute_md: true })).md).toBe("number");
    });

    it("auc is null when compute_auc is false", async () => {
      expect((await withCurvedTrajectory({ compute_auc: false })).auc).toBeNull();
    });

    it("auc is a number when compute_auc is true", async () => {
      expect(typeof (await withCurvedTrajectory({ compute_auc: true })).auc).toBe("number");
    });

    it("x_flips is null when compute_x_flips is false", async () => {
      expect((await withCurvedTrajectory({ compute_x_flips: false })).x_flips).toBeNull();
    });

    it("x_flips counts direction reversals correctly", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const container = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-container"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      // 100 ms apart, so the time-normalized path passes through each turning point.
      clickAt(startBtn, START.x, START.y); // x MT = 0
      jest.advanceTimersByTime(100);
      moveTo(container, 600, 400); // x MT = +0.5  → right
      jest.advanceTimersByTime(100);
      moveTo(container, 200, 300); // x MT = −0.5  → left  [flip 1]
      jest.advanceTimersByTime(100);
      moveTo(container, 700, 100); // x MT = +0.75 → right [flip 2]
      jest.advanceTimersByTime(100);
      moveTo(container, 0, 0); // x MT = −1    → left  [flip 3]
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].x_flips).toBe(3);
    });

    it("x_flips are counted on the time-normalized path, so millisecond jitter doesn't count", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, container, rightBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(500);
      moveTo(container, 600, 300); // steady rightward progress
      jest.advanceTimersByTime(1);
      moveTo(container, 596, 298); // 1-ms jitter back left…
      jest.advanceTimersByTime(1);
      moveTo(container, 600, 296); // …and right again (2 flips in the raw data)
      jest.advanceTimersByTime(498);
      moveTo(container, 800, 0);
      clickAt(rightBtn, RIGHT.x, RIGHT.y);

      await expectFinished();
      expect(getData().values()[0].x_flips).toBe(0);
    });

    it("y_flips counts reversals along the y-axis", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, container, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y); // y MT = 0
      jest.advanceTimersByTime(100);
      moveTo(container, 400, 300); // up    (y 0.75)
      jest.advanceTimersByTime(100);
      moveTo(container, 400, 500); // down  (y 0.25) [flip 1]
      jest.advanceTimersByTime(100);
      moveTo(container, 0, 0); //    up    (y 1.5)  [flip 2]
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].y_flips).toBe(2);
    });

    it("y_flips is null when compute_y_flips is false", async () => {
      expect((await withCurvedTrajectory({ compute_y_flips: false })).y_flips).toBeNull();
    });

    it("initiation_time is null when compute_initiation_time is false", async () => {
      expect(
        (await withCurvedTrajectory({ compute_initiation_time: false })).initiation_time
      ).toBeNull();
    });

    it("initiation_time is null when mouse never moves from start", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      // Click start then immediately click response — no mousemove events
      clickAt(startBtn, START.x, START.y);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].initiation_time).toBeNull();
    });

    it("initiation_time is a positive number when mouse moves after stimulus onset", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const container = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-container"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(150);
      moveTo(container, 300, 400);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].initiation_time).toBeGreaterThan(0);
    });
  });

  // ── Group 6: Deadline ──────────────────────────────────────────────────────

  describe("Response deadline", () => {
    it("exceeded_response_deadline is false when response before deadline", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), response_deadline: 2000 },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(500);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].exceeded_response_deadline).toBe(false);
    });

    it("exceeded_response_deadline is true when response after deadline", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), response_deadline: 500 },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(600); // past deadline
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].exceeded_response_deadline).toBe(true);
    });

    it("trial still finishes normally after deadline is exceeded", async () => {
      const { expectFinished, displayElement } = await startTimeline([
        { ...base(), response_deadline: 300 },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(400);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
    });
  });

  // ── Group 7: Post-trial display ────────────────────────────────────────────

  describe("Post-trial display", () => {
    it("warning is shown immediately after response when deadline exceeded and show_warning is true", async () => {
      const { displayElement } = await startTimeline([
        {
          ...base(),
          response_deadline: 300,
          show_warning: true,
          response_deadline_message: "<p>TOO SLOW</p>",
          warning_duration: 1000,
        },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(400);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      expect(displayElement.innerHTML).toContain("TOO SLOW");

      jest.advanceTimersByTime(1000);
      // no expectFinished needed — just confirm warning was visible
    });

    it("warning is not shown when show_warning is false even if deadline exceeded", async () => {
      const { expectFinished, displayElement } = await startTimeline([
        {
          ...base(),
          response_deadline: 300,
          show_warning: false,
          response_deadline_message: "<p>TOO SLOW</p>",
        },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(400);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(displayElement.innerHTML).not.toContain("TOO SLOW");
    });

    it("feedback is shown after response when show_feedback is true", async () => {
      const { displayElement } = await startTimeline([
        {
          ...base(),
          show_feedback: true,
          feedback_message: "<p>GREAT JOB</p>",
          feedback_duration: 1000,
        },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      expect(displayElement.innerHTML).toContain("GREAT JOB");

      jest.advanceTimersByTime(1000);
    });

    it("warning appears before feedback when both are triggered", async () => {
      const order: string[] = [];
      const { displayElement } = await startTimeline([
        {
          ...base(),
          response_deadline: 300,
          show_warning: true,
          response_deadline_message: "<p>WARNING</p>",
          warning_duration: 500,
          show_feedback: true,
          feedback_message: "<p>FEEDBACK</p>",
          feedback_duration: 500,
        },
      ]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-start-btn"
      )!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>(
        "#jspsych-freeman-mousetracking-left-btn"
      )!;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(400);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      if (displayElement.innerHTML.includes("WARNING")) order.push("warning");

      jest.advanceTimersByTime(500);
      await Promise.resolve(); // flush microtasks so async fn advances to feedback

      if (displayElement.innerHTML.includes("FEEDBACK")) order.push("feedback");

      jest.advanceTimersByTime(500);

      expect(order).toEqual(["warning", "feedback"]);
    });
  });

  // ── Group 8: MD / AUC definitions (MouseTracker / mousetrap) ──────────────

  describe("MD and AUC follow MouseTracker definitions", () => {
    // Moves from the start position up to the top edge, then across to a top corner.
    // Samples land at t = 0, 50, 100, so resample step 50 (of 101) hits the corner exactly.
    const runPath = async (side: "left" | "right", via: { x: number; y: number }) => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, container, leftBtn, rightBtn } = els(displayElement);
      const end = side === "left" ? LEFT : RIGHT;

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(50);
      moveTo(container, via.x, via.y);
      jest.advanceTimersByTime(50);
      moveTo(container, end.x, end.y);
      clickAt(side === "left" ? leftBtn : rightBtn, end.x, end.y);

      await expectFinished();
      return getData().values()[0];
    };

    // Perpendicular distance from (0, 1.5) to the line from (0,0) to (±1, 1.5).
    const CORNER_DEV = 1.5 / Math.sqrt(1 + 1.5 * 1.5);

    it("right choice, path bowing toward the competitor: MD and AUC are positive", async () => {
      const data = await runPath("right", { x: 400, y: 0 }); // via MT (0, 1.5)
      expect(data.md).toBeCloseTo(CORNER_DEV, 5);
      expect(data.auc).toBeCloseTo(0.75, 5); // geometric triangle area: 0.5 * 1 * 1.5
    });

    it("left choice, mirror-image path: MD and AUC equal the right-choice values", async () => {
      const data = await runPath("left", { x: 400, y: 0 });
      expect(data.md).toBeCloseTo(CORNER_DEV, 5);
      expect(data.auc).toBeCloseTo(0.75, 5);
    });

    it("path bowing away from the competitor gives negative MD and AUC", async () => {
      const data = await runPath("right", { x: 800, y: 600 }); // via MT (1, 0)
      expect(data.md).toBeCloseTo(-CORNER_DEV, 5);
      expect(data.auc).toBeCloseTo(-0.75, 5);
    });
  });

  // ── Group 9: Tracking robustness ──────────────────────────────────────────

  describe("Tracking robustness", () => {
    it("keeps recording when the cursor leaves the canvas", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(20);
      moveTo(document.body, -50, 300); // 50px left of the canvas
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].xs).toContain(-1.125);
    });

    it("with a stimulus_onset delay, the first sample is where the cursor is at onset", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), stimulus_onset: 500 },
      ]);
      const { startBtn, container, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      moveTo(container, 380, 590); // drifts during the delay
      jest.advanceTimersByTime(500);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      const data = getData().values()[0];
      expect(data.xs[0]).toBeCloseTo(-0.05, 10);
      expect(data.ys[0]).toBeCloseTo(0.025, 10);
      expect(data.ts[0]).toBe(0);
    });

    it("the trajectory ends at the response: last sample is at t = rt", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, container, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(50);
      moveTo(container, 300, 400);
      jest.advanceTimersByTime(70);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      const data = getData().values()[0];
      expect(data.rt).toBe(120);
      expect(data.ts[data.ts.length - 1]).toBe(120);
      expect(data.xs[data.xs.length - 1]).toBeCloseTo(-0.25, 10);
      expect(data.ys[data.ys.length - 1]).toBeCloseTo(0.5, 10);
    });

    it("rt is rounded to a whole millisecond", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(120.6);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(Number.isInteger(getData().values()[0].rt)).toBe(true);
    });

    it("by default every mousemove event is recorded", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, container, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(5);
      moveTo(container, 390, 590);
      jest.advanceTimersByTime(3);
      moveTo(container, 380, 580);
      jest.advanceTimersByTime(2);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].ts).toEqual([0, 5, 8, 10]);
    });

    it("sampling_interval 14 polls the cursor at about MouseTracker's ~70 Hz", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), sampling_interval: 14 },
      ]);
      const { startBtn, container, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      moveTo(container, 300, 400);
      jest.advanceTimersByTime(70);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].ts).toEqual([0, 14, 28, 42, 56, 70]);
    });

    it("polling mode records the cursor at the fixed sampling_interval", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), sampling_interval: 20 },
      ]);
      const { startBtn, container, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      moveTo(container, 300, 400);
      jest.advanceTimersByTime(100);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].ts).toEqual([0, 20, 40, 60, 80, 100]);
    });

    it("records data in canvas space even when the start button is moved", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), start_button_position: [0, 0.5] }, // CSS (400, 400)
      ]);
      const { startBtn, leftBtn } = els(displayElement);

      clickAt(startBtn, 400, 400);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      const data = getData().values()[0];
      expect(data.xs[0]).toBeCloseTo(0, 10);
      expect(data.ys[0]).toBeCloseTo(0.5, 10);
    });
  });

  // ── Group 10: Input device check ──────────────────────────────────────────

  describe("Input device check", () => {
    it("records the pointer type used to click start", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, leftBtn } = els(displayElement);

      pointerDown(startBtn, "mouse");
      clickAt(startBtn, START.x, START.y);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].pointer_type).toBe("mouse");
    });

    it("pointer_type is null when the browser does not report one", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].pointer_type).toBeNull();
    });

    it("require_mouse: a touch on start shows the message and does not start the trial", async () => {
      const { displayElement } = await startTimeline([
        { ...base(), require_mouse: true, require_mouse_message: "<p>USE A MOUSE</p>" },
      ]);
      const { startBtn, leftBtn } = els(displayElement);

      pointerDown(startBtn, "touch");
      clickAt(startBtn, START.x, START.y);

      expect(displayElement.innerHTML).toContain("USE A MOUSE");
      expect(startBtn.style.display).not.toBe("none");
      expect(leftBtn.disabled).toBe(true);
    });

    it("require_mouse: a mouse click starts the trial normally", async () => {
      const { displayElement } = await startTimeline([{ ...base(), require_mouse: true }]);
      const { startBtn, leftBtn } = els(displayElement);

      pointerDown(startBtn, "mouse");
      clickAt(startBtn, START.x, START.y);

      expect(leftBtn.disabled).toBe(false);
    });
  });

  // ── Group 11: Default layout ──────────────────────────────────────────────

  describe("Default layout", () => {
    // Buttons are centered on their left/top style values via translate(-50%, -50%).
    const box = (el: HTMLElement) => {
      const cx = parseFloat(el.style.left);
      const cy = parseFloat(el.style.top);
      const w = parseFloat(el.style.width);
      const h = parseFloat(el.style.height);
      return { left: cx - w / 2, right: cx + w / 2, top: cy - h / 2, bottom: cy + h / 2 };
    };

    it("all three buttons sit fully inside the 800×600 canvas", async () => {
      const { displayElement } = await startTimeline([base()]);
      const { startBtn, leftBtn, rightBtn } = els(displayElement);

      for (const btn of [startBtn, leftBtn, rightBtn]) {
        const b = box(btn);
        expect(b.left).toBeGreaterThanOrEqual(0);
        expect(b.right).toBeLessThanOrEqual(800);
        expect(b.top).toBeGreaterThanOrEqual(0);
        expect(b.bottom).toBeLessThanOrEqual(600);
      }
    });

    it("response buttons sit flush in the top corners and start flush at the bottom", async () => {
      const { displayElement } = await startTimeline([base()]);
      const { startBtn, leftBtn, rightBtn } = els(displayElement);

      expect(box(leftBtn)).toMatchObject({ left: 0, top: 0 });
      expect(box(rightBtn)).toMatchObject({ right: 800, top: 0 });
      expect(box(startBtn).bottom).toBe(600);
      expect(parseFloat(startBtn.style.left)).toBe(400);
    });

    it("buttons cancel jspsych-btn's 0.75em margin so they sit exactly where placed", async () => {
      const { displayElement } = await startTimeline([base()]);
      const { startBtn, leftBtn, rightBtn } = els(displayElement);

      for (const btn of [startBtn, leftBtn, rightBtn]) {
        expect(btn.style.margin).toBe("0px");
      }
    });

    it("an explicit position still sets the button's center", async () => {
      const { displayElement } = await startTimeline([
        { ...base(), left_choice_position: [-0.5, 1] },
      ]);
      const { leftBtn } = els(displayElement);

      expect(parseFloat(leftBtn.style.left)).toBe(200);
      expect(parseFloat(leftBtn.style.top)).toBe(200);
    });

    it("by default the stimulus sits just above the start button, growing upward", async () => {
      const { displayElement } = await startTimeline([base()]);
      const { startBtn } = els(displayElement);
      const stim = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-stimulus"
      )!;
      const startTop = box(startBtn).top;

      expect(parseFloat(stim.style.left)).toBe(400);
      expect(stim.style.transform).toBe("translate(-50%, -100%)");
      // The stimulus's bottom edge (its anchor) is at or a few pixels above the button's top edge.
      expect(parseFloat(stim.style.top)).toBeLessThanOrEqual(startTop);
      expect(parseFloat(stim.style.top)).toBeGreaterThanOrEqual(startTop - 12);
    });

    it("stimulus_position places the stimulus's center anywhere", async () => {
      const { displayElement } = await startTimeline([
        { ...base(), stimulus_position: [0, 0.75] }, // CSS (400, 300): canvas center
      ]);
      const stim = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-stimulus"
      )!;

      expect(parseFloat(stim.style.left)).toBe(400);
      expect(parseFloat(stim.style.top)).toBe(300);
      expect(stim.style.transform).toBe("translate(-50%, -50%)");
    });

    it("the default start button is small, to keep start positions close together", async () => {
      const { displayElement } = await startTimeline([base()]);
      const b = box(els(displayElement).startBtn);

      expect(b.right - b.left).toBeLessThanOrEqual(64);
      expect(b.bottom - b.top).toBeLessThanOrEqual(32);
    });

    it("by default the prompt sits just below the start button", async () => {
      const { displayElement } = await startTimeline([{ ...base(), prompt: "Which animal?" }]);
      const prompt = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-prompt"
      )!;
      const startBottom = box(els(displayElement).startBtn).bottom; // 600: flush with the canvas

      expect(parseFloat(prompt.style.left)).toBe(400);
      expect(prompt.style.transform).toBe("translate(-50%, 0)");
      // The prompt's top edge (its anchor) is a few pixels below the button's bottom edge.
      expect(parseFloat(prompt.style.top)).toBeGreaterThanOrEqual(startBottom);
      expect(parseFloat(prompt.style.top)).toBeLessThanOrEqual(startBottom + 12);
    });

    it("the default prompt follows a moved start button", async () => {
      const { displayElement } = await startTimeline([
        { ...base(), prompt: "Which animal?", start_button_position: [0.5, 0.5] }, // CSS (600, 400)
      ]);
      const prompt = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-prompt"
      )!;

      expect(parseFloat(prompt.style.left)).toBe(600);
      expect(parseFloat(prompt.style.top)).toBeGreaterThanOrEqual(416); // button bottom edge
      expect(parseFloat(prompt.style.top)).toBeLessThanOrEqual(428);
    });

    it("prompt_position places the prompt's center anywhere", async () => {
      const { displayElement } = await startTimeline([
        { ...base(), prompt: "Which animal?", prompt_position: [0, 1.4] }, // CSS (400, 40)
      ]);
      const prompt = displayElement.querySelector<HTMLElement>(
        "#jspsych-freeman-mousetracking-prompt"
      )!;

      expect(parseFloat(prompt.style.left)).toBe(400);
      expect(parseFloat(prompt.style.top)).toBe(40);
      expect(prompt.style.transform).toBe("translate(-50%, -50%)");
    });
  });

  // ── Group 12: Initiation deadline ─────────────────────────────────────────

  describe("Initiation deadline", () => {
    // Starts moving `moveAfter` ms after stimulus onset, then responds 300 ms later.
    const runTrial = async (moveAfter: number, overrides = {}) => {
      const timeline = await startTimeline([{ ...base(), initiation_deadline: 200, ...overrides }]);
      const { startBtn, container, leftBtn } = els(timeline.displayElement);

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(moveAfter);
      moveTo(container, 300, 400);
      jest.advanceTimersByTime(300);
      clickAt(leftBtn, LEFT.x, LEFT.y);
      return timeline;
    };

    it("flags a trial whose movement starts after initiation_deadline", async () => {
      const { expectFinished, getData } = await runTrial(300);
      await expectFinished();
      expect(getData().values()[0].exceeded_initiation_deadline).toBe(true);
    });

    it("does not flag a trial whose movement starts in time", async () => {
      const { expectFinished, getData } = await runTrial(100);
      await expectFinished();
      expect(getData().values()[0].exceeded_initiation_deadline).toBe(false);
    });

    it("is false when no initiation_deadline is set", async () => {
      const { expectFinished, getData } = await runTrial(300, { initiation_deadline: null });
      await expectFinished();
      expect(getData().values()[0].exceeded_initiation_deadline).toBe(false);
    });

    it("shows initiation_deadline_message after a late start", async () => {
      const { displayElement } = await runTrial(300, {
        show_warning: true,
        initiation_deadline_message: "<p>START SOONER</p>",
        warning_duration: 1000,
      });

      expect(displayElement.innerHTML).toContain("START SOONER");
      jest.advanceTimersByTime(1000);
    });

    it("shows both warnings together when both deadlines are missed", async () => {
      const { displayElement } = await runTrial(300, {
        show_warning: true,
        initiation_deadline_message: "<p>START SOONER</p>",
        response_deadline: 400, // the response comes at 600 ms
        response_deadline_message: "<p>TOO SLOW</p>",
        warning_duration: 1000,
      });

      expect(displayElement.innerHTML).toContain("START SOONER");
      expect(displayElement.innerHTML).toContain("TOO SLOW");
      jest.advanceTimersByTime(1000);
    });
  });

  // ── Group 13: Error feedback ──────────────────────────────────────────────

  describe("Error feedback", () => {
    const errorFeedback = {
      correct_choice: "Cat",
      show_error_feedback: true,
      error_feedback_message: "<p>WRONG</p>",
      error_feedback_duration: 1000,
    };

    it("shows error_feedback_message after a wrong answer", async () => {
      const { displayElement } = await startTimeline([{ ...base(), ...errorFeedback }]);
      const { startBtn, rightBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      clickAt(rightBtn, RIGHT.x, RIGHT.y); // Dog: wrong

      expect(displayElement.innerHTML).toContain("WRONG");
      jest.advanceTimersByTime(1000);
    });

    it("shows nothing after a correct answer", async () => {
      const { expectFinished, displayElement } = await startTimeline([
        { ...base(), ...errorFeedback },
      ]);
      const { startBtn, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      clickAt(leftBtn, LEFT.x, LEFT.y); // Cat: correct

      await expectFinished();
      expect(displayElement.innerHTML).not.toContain("WRONG");
    });
  });

  // ── Group 14: Hover responses ─────────────────────────────────────────────

  describe("Hover responses", () => {
    it("response_mode 'hover': entering a response button registers the response", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), response_mode: "hover" },
      ]);
      const { startBtn, container, rightBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(100);
      moveTo(container, 700, 100);
      jest.advanceTimersByTime(50);
      enter(rightBtn, 760, 40);

      await expectFinished();
      const data = getData().values()[0];
      expect(data.response).toBe("right");
      expect(data.rt).toBe(150);
      expect(data.xs[data.xs.length - 1]).toBeCloseTo(0.9, 10); // where the cursor entered
    });

    it("default 'click' mode: entering a button does not end the trial", async () => {
      const { expectRunning, displayElement } = await startTimeline([base()]);
      const { startBtn, rightBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      enter(rightBtn, 760, 40);

      await expectRunning();
    });

    it("records only one response when a click follows a hover", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), response_mode: "hover" },
      ]);
      const { startBtn, rightBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      enter(rightBtn, 760, 40);
      clickAt(rightBtn, 760, 40);

      await expectFinished();
      expect(getData().count()).toBe(1);
    });
  });

  // ── Group 15: Marking a trial wrong on hover ──────────────────────────────

  describe("Marking a trial wrong on hover", () => {
    // Cat (left) is correct; the cursor passes over Dog (right), then clicks Cat.
    const passOverWrongThenClickRight = async (overrides = {}) => {
      const timeline = await startTimeline([{ ...base(), correct_choice: "Cat", ...overrides }]);
      const { startBtn, leftBtn, rightBtn } = els(timeline.displayElement);

      clickAt(startBtn, START.x, START.y);
      jest.advanceTimersByTime(100);
      enter(rightBtn, 760, 40);
      jest.advanceTimersByTime(100);
      clickAt(leftBtn, LEFT.x, LEFT.y);
      await timeline.expectFinished();
      return timeline.getData().values()[0];
    };

    it("mark_wrong_on_hover: passing over the wrong answer marks the trial wrong", async () => {
      const data = await passOverWrongThenClickRight({ mark_wrong_on_hover: true });
      expect(data.response).toBe("left");
      expect(data.hovered_wrong_choice).toBe(true);
      expect(data.correct).toBe(false);
    });

    it("by default the trial still counts as correct, but the hover is recorded", async () => {
      const data = await passOverWrongThenClickRight();
      expect(data.hovered_wrong_choice).toBe(true);
      expect(data.correct).toBe(true);
    });

    it("mark_wrong_on_hover also triggers error feedback", async () => {
      const { displayElement } = await startTimeline([
        {
          ...base(),
          correct_choice: "Cat",
          mark_wrong_on_hover: true,
          show_error_feedback: true,
          error_feedback_message: "<p>WRONG</p>",
          error_feedback_duration: 1000,
        },
      ]);
      const { startBtn, leftBtn, rightBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      enter(rightBtn, 760, 40);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      expect(displayElement.innerHTML).toContain("WRONG");
      jest.advanceTimersByTime(1000);
    });

    it("hovered_wrong_choice is false when the cursor never entered the wrong answer", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), correct_choice: "Cat", mark_wrong_on_hover: true },
      ]);
      const { startBtn, leftBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      enter(leftBtn, 40, 40); // the correct answer
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      const data = getData().values()[0];
      expect(data.hovered_wrong_choice).toBe(false);
      expect(data.correct).toBe(true);
    });

    it("hovering before stimulus onset doesn't count", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([
        { ...base(), correct_choice: "Cat", mark_wrong_on_hover: true, stimulus_onset: 500 },
      ]);
      const { startBtn, leftBtn, rightBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      enter(rightBtn, 760, 40); // during the delay
      jest.advanceTimersByTime(500);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].hovered_wrong_choice).toBe(false);
    });

    it("hovered_wrong_choice is null when correct_choice is not set", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const { startBtn, leftBtn, rightBtn } = els(displayElement);

      clickAt(startBtn, START.x, START.y);
      enter(rightBtn, 760, 40);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].hovered_wrong_choice).toBeNull();
    });
  });

  // ── Group 16: Two-choice only ─────────────────────────────────────────────

  describe("Two-choice only", () => {
    it("rejects a choices array that doesn't have exactly two options", async () => {
      const jsPsych = initJsPsych();
      await expect(jsPsych.run([{ ...base(), choices: ["A", "B", "C"] }])).rejects.toThrow(
        /exactly two/
      );
    });
  });
});
