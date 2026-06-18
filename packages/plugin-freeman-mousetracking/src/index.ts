import { JsPsych, JsPsychPlugin, ParameterType, TrialType } from "jspsych";

import { version } from "../package.json";

const info = <const>{
  name: "plugin-freeman-mousetracking",
  version: version,
  parameters: {
    /** The stimulus to display. Can be an image, word, or any HTML string. Appears at the start button position after it is clicked. */
    stimulus: {
      type: ParameterType.HTML_STRING,
      default: undefined,
    },
    /** Two-element array of HTML strings for the left and right response options. */
    choices: {
      type: ParameterType.HTML_STRING,
      array: true,
      default: undefined,
    },
    /** The value in choices that is the correct answer. Used to compute the `correct` data field. When null, `correct` is not computed. */
    correct_choice: {
      type: ParameterType.STRING,
      default: null,
    },
    /** If true, randomly assigns which choice appears on the left vs. right on each trial. */
    randomize_choice_order: {
      type: ParameterType.BOOL,
      default: false,
    },
    /** Delay in milliseconds between start button click and stimulus appearance. Response buttons are disabled during this period. Default 0 means stimulus appears immediately. */
    stimulus_onset: {
      type: ParameterType.INT,
      default: 0,
    },
    /** HTML string shown below the start button during the trial (e.g. task instructions). */
    prompt: {
      type: ParameterType.HTML_STRING,
      default: "",
    },
    /** If true, hide the prompt when the start button is clicked. */
    hide_prompt_on_start: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** Width and height of the trial container in pixels. Coordinates follow MouseTracker convention: origin at start button, x in [-1,1], y increasing upward, with y_max = 2*height/width. */
    canvas_size: {
      type: ParameterType.INT,
      array: true,
      default: [800, 600],
    },
    /** CSS background color of the trial container. */
    canvas_background_color: {
      type: ParameterType.STRING,
      default: "white",
    },
    /** Position of the left response button in MouseTracker coordinates [x, y]. */
    left_choice_position: {
      type: ParameterType.FLOAT,
      array: true,
      default: [-1, 1.5],
    },
    /** Position of the right response button in MouseTracker coordinates [x, y]. */
    right_choice_position: {
      type: ParameterType.FLOAT,
      array: true,
      default: [1, 1.5],
    },
    /** Position of the start button in MouseTracker coordinates [x, y]. Also the position where the stimulus appears. */
    start_button_position: {
      type: ParameterType.FLOAT,
      array: true,
      default: [0, 0],
    },
    /** Label shown on the start button. */
    start_button_label: {
      type: ParameterType.STRING,
      default: "Start",
    },
    /** Width and height of response buttons in pixels [width, height]. When null, buttons size to their content. */
    response_button_size: {
      type: ParameterType.COMPLEX,
      default: [150, 70],
    },
    /** Width and height of the start button in pixels [width, height]. When null, button sizes to its content. */
    start_button_size: {
      type: ParameterType.COMPLEX,
      default: [150, 70],
    },
    /** Inline CSS string applied to the start and response buttons. Defaults to jsPsych button styling. */
    button_style: {
      type: ParameterType.STRING,
      default: "",
    },
    /** Inline CSS string applied to the stimulus container. */
    stimulus_style: {
      type: ParameterType.STRING,
      default: "",
    },
    /** If true, hides the cursor during the trial (from start button click until response). */
    hide_cursor: {
      type: ParameterType.BOOL,
      default: false,
    },
    /** Polling interval in milliseconds for trajectory sampling. When null, uses mousemove events (maximum fidelity, non-uniform timestamps). */
    sampling_interval: {
      type: ParameterType.INT,
      default: null,
    },
    /** Maximum time in milliseconds from stimulus onset to response. When null, no deadline is enforced. */
    response_deadline: {
      type: ParameterType.INT,
      default: null,
    },
    /** HTML string shown as a warning when the response deadline is exceeded. */
    response_deadline_message: {
      type: ParameterType.HTML_STRING,
      default: "<p style='color:red;font-size:18px;'>Too slow! Please respond more quickly.</p>",
    },
    /** If true, resample raw trajectory to `resample_steps` evenly-spaced time points. Required for MD and AUC computation. */
    resample_trajectories: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** Number of time steps to resample the trajectory to. */
    resample_steps: {
      type: ParameterType.INT,
      default: 101,
    },
    /** If true, compute maximum deviation (MD) of the trajectory from the idealized straight-line path to the response. */
    compute_md: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** If true, compute area under the curve (AUC) of the trajectory relative to the idealized straight-line path. */
    compute_auc: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** If true, compute the number of directional reversals in x (x-flips). */
    compute_x_flips: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** If true, compute initiation time: milliseconds from stimulus onset to first detected mouse movement. */
    compute_initiation_time: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** If true and response_deadline was exceeded, display `response_deadline_message` after the trial ends. */
    show_warning: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** Duration in milliseconds to display deadline warning messages. */
    warning_duration: {
      type: ParameterType.INT,
      default: 2000,
    },
    /** If true, display `feedback_message` after the trial (and after any warning). */
    show_feedback: {
      type: ParameterType.BOOL,
      default: false,
    },
    /** HTML string displayed as post-trial feedback. */
    feedback_message: {
      type: ParameterType.HTML_STRING,
      default: "",
    },
    /** Duration in milliseconds to display the feedback message. */
    feedback_duration: {
      type: ParameterType.INT,
      default: 2000,
    },
  },
  data: {
    /** The choice that was clicked: "left" or "right". */
    response: {
      type: ParameterType.STRING,
    },
    /** The HTML content of the chosen response button. */
    chosen_choice: {
      type: ParameterType.STRING,
    },
    /** The HTML content of the left response button as displayed. */
    left_choice: {
      type: ParameterType.STRING,
    },
    /** The HTML content of the right response button as displayed. */
    right_choice: {
      type: ParameterType.STRING,
    },
    /** True if the chosen response matches correct_choice. Null if correct_choice was not specified. */
    correct: {
      type: ParameterType.BOOL,
    },
    /** Milliseconds from stimulus onset to response click (reaction time). */
    rt: {
      type: ParameterType.INT,
    },
    /** Raw x trajectory in MouseTracker coordinates, sampled from stimulus onset to response. */
    xs: {
      type: ParameterType.FLOAT,
      array: true,
    },
    /** Raw y trajectory in MouseTracker coordinates. */
    ys: {
      type: ParameterType.FLOAT,
      array: true,
    },
    /** Timestamps in milliseconds from stimulus onset corresponding to each trajectory sample. */
    ts: {
      type: ParameterType.FLOAT,
      array: true,
    },
    /** Resampled x trajectory (resample_steps evenly-spaced time points). Null if resample_trajectories is false and neither MD nor AUC were computed. */
    xs_resampled: {
      type: ParameterType.FLOAT,
      array: true,
    },
    /** Resampled y trajectory. */
    ys_resampled: {
      type: ParameterType.FLOAT,
      array: true,
    },
    /** Maximum deviation of trajectory from ideal straight-line path to response. Positive = deviation toward competitor. Null if compute_md is false. */
    md: {
      type: ParameterType.FLOAT,
    },
    /** Area under the curve relative to the ideal straight-line path. Positive = area toward competitor. Null if compute_auc is false. */
    auc: {
      type: ParameterType.FLOAT,
    },
    /** Number of directional reversals in x. Null if compute_x_flips is false. */
    x_flips: {
      type: ParameterType.INT,
    },
    /** Milliseconds from stimulus onset to first detected mouse movement. Null if compute_initiation_time is false. */
    initiation_time: {
      type: ParameterType.FLOAT,
    },
    /** True if the response deadline was exceeded. */
    exceeded_response_deadline: {
      type: ParameterType.BOOL,
    },
  },
  citations: "__CITATIONS__",
};

type Info = typeof info;

// ---------------------------------------------------------------------------
// Coordinate utilities
// ---------------------------------------------------------------------------

/**
 * Convert MouseTracker [x, y] coordinates to CSS pixel [left, top] within the container.
 * MouseTracker origin is at the start button position (bottom-center by default).
 * x ∈ [-1, 1], y ∈ [0, y_max] where y_max = 2 * height / width.
 * y increases upward; CSS top increases downward.
 */
function mtToCss(
  mtX: number,
  mtY: number,
  containerW: number,
  containerH: number
): { left: number; top: number } {
  const unit = containerW / 2;
  const left = (mtX + 1) * unit;
  const top = containerH - mtY * unit;
  return { left, top };
}

/**
 * Convert CSS pixel position (relative to container top-left) to MouseTracker coordinates.
 * The origin is placed at the start button's CSS position.
 */
function cssToMt(
  cssX: number,
  cssY: number,
  containerW: number,
  originCssLeft: number,
  originCssTop: number
): { x: number; y: number } {
  const unit = containerW / 2;
  const x = (cssX - originCssLeft) / unit;
  const y = (originCssTop - cssY) / unit;
  return { x, y };
}

// ---------------------------------------------------------------------------
// Math utilities
// ---------------------------------------------------------------------------

/** Resample trajectory to n evenly-spaced time steps using linear interpolation. */
function resampleTrajectory(
  xs: number[],
  ys: number[],
  ts: number[],
  n: number
): { xs: number[]; ys: number[] } {
  if (xs.length === 0) return { xs: [], ys: [] };
  if (xs.length === 1) return { xs: Array(n).fill(xs[0]), ys: Array(n).fill(ys[0]) };

  const tStart = ts[0];
  const tEnd = ts[ts.length - 1];
  const rxs: number[] = [];
  const rys: number[] = [];

  for (let i = 0; i < n; i++) {
    const t = tStart + (i / (n - 1)) * (tEnd - tStart);
    // Find surrounding indices
    let lo = 0;
    let hi = ts.length - 1;
    while (lo < hi - 1) {
      const mid = Math.floor((lo + hi) / 2);
      if (ts[mid] <= t) lo = mid;
      else hi = mid;
    }
    if (ts[hi] === ts[lo]) {
      rxs.push(xs[lo]);
      rys.push(ys[lo]);
    } else {
      const frac = (t - ts[lo]) / (ts[hi] - ts[lo]);
      rxs.push(xs[lo] + frac * (xs[hi] - xs[lo]));
      rys.push(ys[lo] + frac * (ys[hi] - ys[lo]));
    }
  }
  return { xs: rxs, ys: rys };
}

/**
 * Compute signed maximum deviation from the straight line between start (0,0) and endpoint.
 * Positive = deviation toward competitor (opposite side in x from response).
 */
function computeMD(xs: number[], ys: number[], endX: number, endY: number): number {
  if (xs.length < 2) return 0;
  // Direction vector of ideal path from (0,0) to (endX, endY)
  const len = Math.sqrt(endX * endX + endY * endY);
  if (len === 0) return 0;
  const dx = endX / len;
  const dy = endY / len;

  let maxDev = 0;
  for (let i = 0; i < xs.length; i++) {
    // Perpendicular distance from point to line (signed: positive toward left competitor when going right)
    // Cross product: (point - start) × direction
    const cross = xs[i] * dy - ys[i] * dx;
    // Sign: negative cross means deviation toward left (competitor when response is right)
    // We negate so positive = toward competitor
    const signed = -cross;
    if (Math.abs(signed) > Math.abs(maxDev)) maxDev = signed;
  }
  return maxDev;
}

/**
 * Compute signed area under the curve relative to the straight line from (0,0) to endpoint.
 * Uses the trapezoidal rule on the perpendicular deviations.
 * Positive = area toward competitor.
 */
function computeAUC(xs: number[], ys: number[], endX: number, endY: number): number {
  if (xs.length < 2) return 0;
  const len = Math.sqrt(endX * endX + endY * endY);
  if (len === 0) return 0;
  const dx = endX / len;
  const dy = endY / len;

  // Compute signed deviation at each point
  const devs = xs.map((x, i) => -(x * dy - ys[i] * dx));

  // Trapezoidal integration over normalized time [0, 1]
  let area = 0;
  const step = 1 / (xs.length - 1);
  for (let i = 0; i < devs.length - 1; i++) {
    area += ((devs[i] + devs[i + 1]) / 2) * step;
  }
  return area;
}

/** Count directional reversals in x (sign changes in consecutive differences, ignoring zeros). */
function computeXFlips(xs: number[]): number {
  if (xs.length < 3) return 0;
  let flips = 0;
  let lastDir = 0;
  for (let i = 1; i < xs.length; i++) {
    const dir = Math.sign(xs[i] - xs[i - 1]);
    if (dir !== 0) {
      if (lastDir !== 0 && dir !== lastDir) flips++;
      lastDir = dir;
    }
  }
  return flips;
}

// ---------------------------------------------------------------------------
// Plugin class
// ---------------------------------------------------------------------------

/**
 * **plugin-freeman-mousetracking**
 *
 * Mousetracking task a la Freeman & Ambady, 2010, Behavior Research Methods.
 * Records mouse trajectory in MouseTracker coordinates as participants move
 * from a start button to one of two response options.
 *
 * @author Gabriel Fajardo
 * @see {@link https://github.com/jspsych/jspsych-contrib/packages/plugin-freeman-mousetracking/README.md}}
 */
class FreemanMousetrackingPlugin implements JsPsychPlugin<Info> {
  static info = info;

  constructor(private jsPsych: JsPsych) {}

  trial(display_element: HTMLElement, trial: TrialType<Info>) {
    const [containerW, containerH] = trial.canvas_size as [number, number];

    // Resolve left/right assignment (respecting randomization)
    let leftChoice = (trial.choices as string[])[0];
    let rightChoice = (trial.choices as string[])[1];
    if (trial.randomize_choice_order && Math.random() < 0.5) {
      [leftChoice, rightChoice] = [rightChoice, leftChoice];
    }

    // Convert positions to CSS px
    const [sbMtX, sbMtY] = trial.start_button_position as [number, number];
    const sbCss = mtToCss(sbMtX, sbMtY, containerW, containerH);

    const [lMtX, lMtY] = trial.left_choice_position as [number, number];
    const lCss = mtToCss(lMtX, lMtY, containerW, containerH);

    const [rMtX, rMtY] = trial.right_choice_position as [number, number];
    const rCss = mtToCss(rMtX, rMtY, containerW, containerH);

    // jsPsych default button class
    const btnClass = "jspsych-btn";
    const extraStyle = trial.button_style ?? "";

    const rbSize = trial.response_button_size as [number, number] | null;
    const sbSize = trial.start_button_size as [number, number] | null;
    const rbSizeStyle = rbSize ? `width:${rbSize[0]}px;height:${rbSize[1]}px;` : "";
    const sbSizeStyle = sbSize ? `width:${sbSize[0]}px;height:${sbSize[1]}px;` : "";
    // Position prompt just below the start button; fall back to 20px if size is auto.
    const sbHalfH = sbSize ? sbSize[1] / 2 : 20;
    const promptTop = sbCss.top + sbHalfH + 8;

    const html = `
      <div id="jspsych-fmt-container" style="
        position: relative;
        width: ${containerW}px;
        height: ${containerH}px;
        background-color: ${trial.canvas_background_color};
        margin: 0 auto;
      ">
        <button id="jspsych-fmt-left-btn"
          class="${btnClass}"
          style="position:absolute;transform:translate(-50%,-50%);left:${lCss.left}px;top:${
      lCss.top
    }px;${rbSizeStyle}${extraStyle}"
          disabled>
          ${leftChoice}
        </button>
        <button id="jspsych-fmt-right-btn"
          class="${btnClass}"
          style="position:absolute;transform:translate(-50%,-50%);left:${rCss.left}px;top:${
      rCss.top
    }px;${rbSizeStyle}${extraStyle}"
          disabled>
          ${rightChoice}
        </button>
        <button id="jspsych-fmt-start-btn"
          class="${btnClass}"
          style="position:absolute;transform:translate(-50%,-50%);left:${sbCss.left}px;top:${
      sbCss.top
    }px;${sbSizeStyle}${extraStyle}">
          ${trial.start_button_label}
        </button>
        <div id="jspsych-fmt-stimulus" style="
          position:absolute; transform:translate(-50%,-50%);
          left:${sbCss.left}px; top:${sbCss.top}px;
          display:none; ${trial.stimulus_style}
        ">
          ${trial.stimulus}
        </div>
        ${
          trial.prompt
            ? `<div id="jspsych-fmt-prompt" style="position:absolute;transform:translate(-50%,0);left:${sbCss.left}px;top:${promptTop}px;text-align:center;">${trial.prompt}</div>`
            : ""
        }
      </div>
    `;

    display_element.innerHTML = html;

    const container = display_element.querySelector<HTMLElement>("#jspsych-fmt-container")!;
    const startBtn = display_element.querySelector<HTMLButtonElement>("#jspsych-fmt-start-btn")!;
    const leftBtn = display_element.querySelector<HTMLButtonElement>("#jspsych-fmt-left-btn")!;
    const rightBtn = display_element.querySelector<HTMLButtonElement>("#jspsych-fmt-right-btn")!;
    const stimDiv = display_element.querySelector<HTMLElement>("#jspsych-fmt-stimulus")!;

    // Trajectory state
    const xs: number[] = [];
    const ys: number[] = [];
    const ts: number[] = [];
    let stimOnsetTime: number | null = null;
    let trackingActive = false;
    let deadlineExceeded = false;
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let deadlineTimer: ReturnType<typeof setTimeout> | null = null;
    let pollMoveListener: ((e: MouseEvent) => void) | null = null;

    // Origin for coordinate conversion: CSS position of start button
    const originLeft = sbCss.left;
    const originTop = sbCss.top;

    const recordPoint = (cssX: number, cssY: number) => {
      if (!trackingActive || stimOnsetTime === null) return;
      const t = performance.now() - stimOnsetTime;
      const mt = cssToMt(cssX, cssY, containerW, originLeft, originTop);
      xs.push(mt.x);
      ys.push(mt.y);
      ts.push(t);
    };

    const getContainerPos = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      return { cssX: e.clientX - rect.left, cssY: e.clientY - rect.top };
    };

    // mousemove handler
    const onMouseMove = (e: MouseEvent) => {
      if (!trackingActive) return;
      const { cssX, cssY } = getContainerPos(e);
      recordPoint(cssX, cssY);
    };

    const beginTracking = (e: MouseEvent) => {
      if (trial.sampling_interval !== null) {
        // Polling mode: track last known cursor position via a named listener we can remove later
        let lastCssX = sbCss.left;
        let lastCssY = sbCss.top;
        pollMoveListener = (ev: MouseEvent) => {
          const pos = getContainerPos(ev);
          lastCssX = pos.cssX;
          lastCssY = pos.cssY;
        };
        container.addEventListener("mousemove", pollMoveListener);
        pollTimer = setInterval(() => {
          if (trackingActive) recordPoint(lastCssX, lastCssY);
        }, trial.sampling_interval as number);
      } else {
        container.addEventListener("mousemove", onMouseMove);
      }
      trackingActive = true;

      // Record initial position at t=0
      const { cssX, cssY } = getContainerPos(e);
      recordPoint(cssX, cssY);
    };

    const endTracking = () => {
      trackingActive = false;
      if (pollTimer !== null) {
        clearInterval(pollTimer);
        pollTimer = null;
      }
      if (deadlineTimer !== null) {
        clearTimeout(deadlineTimer);
        deadlineTimer = null;
      }
      container.removeEventListener("mousemove", onMouseMove);
      if (pollMoveListener !== null) {
        container.removeEventListener("mousemove", pollMoveListener);
        pollMoveListener = null;
      }
      if (trial.hide_cursor) {
        container.style.cursor = "";
      }
    };

    const finalize = (response: "left" | "right") => {
      const rt = stimOnsetTime !== null ? performance.now() - stimOnsetTime : null;
      endTracking();

      // Determine endpoint in MT coords for MD/AUC
      const endMt =
        response === "left"
          ? { x: lMtX - sbMtX, y: lMtY - sbMtY }
          : { x: rMtX - sbMtX, y: rMtY - sbMtY };

      // Resample if needed
      const needsResample = trial.resample_trajectories || trial.compute_md || trial.compute_auc;

      let xsR: number[] | null = null;
      let ysR: number[] | null = null;
      if (needsResample && xs.length > 0) {
        const resampled = resampleTrajectory(xs, ys, ts, trial.resample_steps as number);
        xsR = resampled.xs;
        ysR = resampled.ys;
      }

      // Derived measures
      const md = trial.compute_md && xsR ? computeMD(xsR, ysR!, endMt.x, endMt.y) : null;
      const auc = trial.compute_auc && xsR ? computeAUC(xsR, ysR!, endMt.x, endMt.y) : null;
      const xFlips = trial.compute_x_flips ? computeXFlips(xs) : null;
      let initiationTime: number | null = null;
      if (trial.compute_initiation_time && xs.length > 1) {
        const startX = xs[0];
        const startY = ys[0];
        for (let i = 1; i < xs.length; i++) {
          if (xs[i] !== startX || ys[i] !== startY) {
            initiationTime = ts[i];
            break;
          }
        }
      }

      const correct =
        trial.correct_choice !== null
          ? (response === "left" ? leftChoice : rightChoice) === trial.correct_choice
          : null;

      const trial_data = {
        response,
        chosen_choice: response === "left" ? leftChoice : rightChoice,
        left_choice: leftChoice,
        right_choice: rightChoice,
        correct,
        rt,
        xs,
        ys,
        ts,
        xs_resampled: trial.resample_trajectories ? xsR : null,
        ys_resampled: trial.resample_trajectories ? ysR : null,
        md,
        auc,
        x_flips: xFlips,
        initiation_time: initiationTime,
        exceeded_response_deadline: deadlineExceeded,
      };

      const showPostTrial = async () => {
        if (deadlineExceeded && trial.show_warning) {
          display_element.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;width:${containerW}px;height:${containerH}px;margin:0 auto;">${trial.response_deadline_message}</div>`;
          await new Promise<void>((r) => setTimeout(r, trial.warning_duration as number));
        }
        if (trial.show_feedback && trial.feedback_message) {
          display_element.innerHTML = `<div style="display:flex;align-items:center;justify-content:center;width:${containerW}px;height:${containerH}px;margin:0 auto;">${trial.feedback_message}</div>`;
          await new Promise<void>((r) => setTimeout(r, trial.feedback_duration as number));
        }
        this.jsPsych.finishTrial(trial_data);
      };

      showPostTrial();
    };

    // Start button click
    startBtn.addEventListener("click", (e: MouseEvent) => {
      startBtn.style.display = "none";

      if (trial.hide_prompt_on_start) {
        const promptEl = display_element.querySelector<HTMLElement>("#jspsych-fmt-prompt");
        if (promptEl) promptEl.style.display = "none";
      }

      if (trial.hide_cursor) {
        container.style.cursor = "none";
      }

      if ((trial.stimulus_onset as number) > 0) {
        // Enable buttons and show stimulus after delay
        setTimeout(() => {
          stimDiv.style.display = "";
          leftBtn.disabled = false;
          rightBtn.disabled = false;
          stimOnsetTime = performance.now();
          beginTracking(e);
          startDeadlineTimer();
        }, trial.stimulus_onset as number);
      } else {
        stimDiv.style.display = "";
        leftBtn.disabled = false;
        rightBtn.disabled = false;
        stimOnsetTime = performance.now();
        beginTracking(e);
        startDeadlineTimer();
      }
    });

    const startDeadlineTimer = () => {
      if (trial.response_deadline !== null) {
        deadlineTimer = setTimeout(() => {
          deadlineExceeded = true;
          // Let the trial finish naturally on next response click,
          // but force-finalize if no response yet — treat as null response.
          // Per spec: trial keeps going, flag is set, warning shown after.
        }, trial.response_deadline as number);
      }
    };

    leftBtn.addEventListener("click", () => finalize("left"));
    rightBtn.addEventListener("click", () => finalize("right"));
  }
}

export default FreemanMousetrackingPlugin;
