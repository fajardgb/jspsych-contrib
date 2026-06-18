import { clickTarget, startTimeline } from "@jspsych/test-utils";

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
      expect(getHTML()).toContain('id="jspsych-fmt-container"');
      expect(getHTML()).toContain('id="jspsych-fmt-start-btn"');
      expect(getHTML()).toContain('id="jspsych-fmt-left-btn"');
      expect(getHTML()).toContain('id="jspsych-fmt-right-btn"');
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
      expect(getHTML()).not.toContain('id="jspsych-fmt-prompt"');
    });

    it("response buttons are disabled before start is clicked", async () => {
      const { displayElement } = await startTimeline([base()]);
      const left = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;
      const right = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-right-btn")!;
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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const stimDiv = displayElement.querySelector<HTMLElement>("#jspsych-fmt-stimulus")!;

      expect(stimDiv.style.display).toBe("none");
      clickAt(startBtn, START.x, START.y);
      expect(startBtn.style.display).toBe("none");
      expect(stimDiv.style.display).not.toBe("none");
    });

    it("response buttons become enabled immediately when stimulus_onset is 0", async () => {
      const { displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const left = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

      clickAt(startBtn, START.x, START.y);
      expect(left.disabled).toBe(false);
    });

    it("stimulus and buttons remain hidden until stimulus_onset delay elapses", async () => {
      const { displayElement } = await startTimeline([{ ...base(), stimulus_onset: 500 }]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const stimDiv = displayElement.querySelector<HTMLElement>("#jspsych-fmt-stimulus")!;
      const left = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      clickAt(startBtn, START.x, START.y);
      const pos = side === "left" ? LEFT : RIGHT;
      const btn = displayElement.querySelector<HTMLButtonElement>(
        side === "left" ? "#jspsych-fmt-left-btn" : "#jspsych-fmt-right-btn"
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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const container = displayElement.querySelector<HTMLElement>("#jspsych-fmt-container")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const container = displayElement.querySelector<HTMLElement>("#jspsych-fmt-container")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const container = displayElement.querySelector<HTMLElement>("#jspsych-fmt-container")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const container = displayElement.querySelector<HTMLElement>("#jspsych-fmt-container")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const container = displayElement.querySelector<HTMLElement>("#jspsych-fmt-container")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

      clickAt(startBtn, START.x, START.y); // x MT = 0
      moveTo(container, 600, 400); // x MT = +0.5  → right
      moveTo(container, 200, 300); // x MT = −0.5  → left  [flip 1]
      moveTo(container, 700, 100); // x MT = +0.75 → right [flip 2]
      moveTo(container, 0, 0); // x MT = −1    → left  [flip 3]
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].x_flips).toBe(3);
    });

    it("initiation_time is null when compute_initiation_time is false", async () => {
      expect(
        (await withCurvedTrajectory({ compute_initiation_time: false })).initiation_time
      ).toBeNull();
    });

    it("initiation_time is null when mouse never moves from start", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

      // Click start then immediately click response — no mousemove events
      clickAt(startBtn, START.x, START.y);
      clickAt(leftBtn, LEFT.x, LEFT.y);

      await expectFinished();
      expect(getData().values()[0].initiation_time).toBeNull();
    });

    it("initiation_time is a positive number when mouse moves after stimulus onset", async () => {
      const { expectFinished, getData, displayElement } = await startTimeline([base()]);
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const container = displayElement.querySelector<HTMLElement>("#jspsych-fmt-container")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
      const startBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
      const leftBtn = displayElement.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;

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
});
