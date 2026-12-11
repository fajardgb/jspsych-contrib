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
    /** Two-element array of HTML strings for the left and right response options. The plugin currently supports exactly two choices. */
    choices: {
      type: ParameterType.HTML_STRING,
      array: true,
      default: undefined,
    },
    /** How a response is registered: "click" (clicking a response button) or "hover" (the cursor entering a response button). */
    response_mode: {
      type: ParameterType.SELECT,
      options: ["click", "hover"],
      default: "click",
    },
    /** If true and `correct_choice` is set, a trial is marked wrong (`correct: false`) when the cursor enters the wrong response button at any point, even if the participant then chooses the right one. */
    mark_wrong_on_hover: {
      type: ParameterType.BOOL,
      default: false,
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
    /** HTML string shown just below the start button (e.g. task instructions). Set `prompt_position` to place it elsewhere. */
    prompt: {
      type: ParameterType.HTML_STRING,
      default: "",
    },
    /** If true, hide the prompt when the start button is clicked. */
    hide_prompt_on_start: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** Width and height of the trial container in pixels. Coordinates follow MouseTracker's standard space: origin at the bottom center of the canvas, x from -1 (left edge) to 1 (right edge), y increasing upward to 2*height/width at the top edge. */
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
    /** Center of the left response button in MouseTracker coordinates [x, y]. When null, the button sits flush in the upper-left corner of the canvas. */
    left_choice_position: {
      type: ParameterType.COMPLEX,
      default: null,
    },
    /** Center of the right response button in MouseTracker coordinates [x, y]. When null, the button sits flush in the upper-right corner of the canvas. */
    right_choice_position: {
      type: ParameterType.COMPLEX,
      default: null,
    },
    /** Center of the start button in MouseTracker coordinates [x, y]. When null, the button sits flush at the bottom center of the canvas. */
    start_button_position: {
      type: ParameterType.COMPLEX,
      default: null,
    },
    /** Center of the stimulus in MouseTracker coordinates [x, y]. When null, the stimulus sits just above the start button, growing upward. */
    stimulus_position: {
      type: ParameterType.COMPLEX,
      default: null,
    },
    /** Center of the prompt in MouseTracker coordinates [x, y]. When null, the prompt sits just below the start button. */
    prompt_position: {
      type: ParameterType.COMPLEX,
      default: null,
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
    /** Width and height of the start button in pixels [width, height]. Small by default, so where participants click (the trajectory's starting point) varies little between trials. When null, the button sizes to its content. */
    start_button_size: {
      type: ParameterType.COMPLEX,
      default: [64, 32],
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
    /** Interval in milliseconds at which to poll the cursor position. When null (the default), every mousemove event the browser delivers is recorded: often a higher rate, with non-uniform timestamps and no samples while the cursor is still. Set 14 (about 71 Hz) to match MouseTracker's 60–75 Hz polling. */
    sampling_interval: {
      type: ParameterType.INT,
      default: null,
    },
    /** If true, a start click made with touch or a pen shows `require_mouse_message` instead of starting the trial. */
    require_mouse: {
      type: ParameterType.BOOL,
      default: false,
    },
    /** HTML string shown above the start button when `require_mouse` is true and the participant is not using a mouse. */
    require_mouse_message: {
      type: ParameterType.HTML_STRING,
      default: "<p>Please use a mouse to complete this task.</p>",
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
    /** Maximum time in milliseconds from stimulus onset to the first mouse movement. When null, no deadline is enforced. When exceeded, the trial continues, `exceeded_initiation_deadline` is saved as true, and `initiation_deadline_message` is shown after the trial (if `show_warning` is true). */
    initiation_deadline: {
      type: ParameterType.INT,
      default: null,
    },
    /** HTML string shown as a warning when the initiation deadline is exceeded. */
    initiation_deadline_message: {
      type: ParameterType.HTML_STRING,
      default:
        "<p style='color:red;font-size:18px;'>Please start moving the mouse earlier, even if you are not yet sure of your answer.</p>",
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
    /** If true, compute the number of directional reversals in x (x-flips) on the time-normalized trajectory. */
    compute_x_flips: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** If true, compute the number of directional reversals in y (y-flips) on the time-normalized trajectory. */
    compute_y_flips: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** If true, compute initiation time: milliseconds from stimulus onset to first detected mouse movement. */
    compute_initiation_time: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** If true, show `initiation_deadline_message` and/or `response_deadline_message` after the trial when the corresponding deadline was exceeded. */
    show_warning: {
      type: ParameterType.BOOL,
      default: true,
    },
    /** Duration in milliseconds to display deadline warning messages. */
    warning_duration: {
      type: ParameterType.INT,
      default: 2000,
    },
    /** If true and `correct_choice` is set, display `error_feedback_message` after a wrong answer (after any warning). */
    show_error_feedback: {
      type: ParameterType.BOOL,
      default: false,
    },
    /** HTML string shown after a wrong answer when `show_error_feedback` is true. */
    error_feedback_message: {
      type: ParameterType.HTML_STRING,
      default: "<p style='color:red;font-size:20px;'>Incorrect</p>",
    },
    /** Duration in milliseconds to display the error feedback message. */
    error_feedback_duration: {
      type: ParameterType.INT,
      default: 2000,
    },
    /** If true, display `feedback_message` after every trial (after any warning or error feedback). */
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
    /** True if the chosen response matches correct_choice (and, with mark_wrong_on_hover, the cursor never entered the wrong response button). Null if correct_choice was not specified. */
    correct: {
      type: ParameterType.BOOL,
    },
    /** True if the cursor entered the wrong response button at any point after stimulus onset. Null if correct_choice was not specified. */
    hovered_wrong_choice: {
      type: ParameterType.BOOL,
    },
    /** Milliseconds from stimulus onset to response click (reaction time). */
    rt: {
      type: ParameterType.INT,
    },
    /** Raw x trajectory in MouseTracker coordinates, sampled from stimulus onset to response. The last sample is the cursor position at the moment of the response. */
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
    /** Maximum deviation: the largest perpendicular distance between the time-normalized trajectory and the straight line from its first to its last point, signed so that positive = toward the non-chosen option. Null if compute_md is false. */
    md: {
      type: ParameterType.FLOAT,
    },
    /** Area under the curve: the geometric area between the time-normalized trajectory and the straight line from its first to its last point. Area toward the non-chosen option counts as positive, area on the other side as negative. Null if compute_auc is false. */
    auc: {
      type: ParameterType.FLOAT,
    },
    /** Number of directional reversals in x on the time-normalized trajectory. Null if compute_x_flips is false. */
    x_flips: {
      type: ParameterType.INT,
    },
    /** Number of directional reversals in y on the time-normalized trajectory. Null if compute_y_flips is false. */
    y_flips: {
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
    /** True if the first mouse movement came after the initiation deadline (or the participant responded without moving after it). Always false when no deadline is set. */
    exceeded_initiation_deadline: {
      type: ParameterType.BOOL,
    },
    /** Input device used to click the start button, as the browser reports it: "mouse", "pen" or "touch". Null if the browser does not report it. */
    pointer_type: {
      type: ParameterType.STRING,
    },
  },
  // prettier-ignore
  citations: '__CITATIONS__',
};

type Info = typeof info;

// ---------------------------------------------------------------------------
// Coordinates
// ---------------------------------------------------------------------------

/** A point in MouseTracker's standard space. */
type Point = { x: number; y: number };

/** A point in CSS pixels, relative to the canvas's top-left corner. */
type CssPoint = { left: number; top: number };

/**
 * Converts between MouseTracker's standard space and canvas pixels.
 * The origin is the canvas's bottom center; x runs from -1 (left edge) to 1 (right edge);
 * y increases upward, reaching 2 * height / width at the top edge (1.5 for a 4:3 canvas).
 */
function makeSpace(width: number, height: number) {
  const unit = width / 2;
  return {
    toCss: (p: Point): CssPoint => ({ left: (p.x + 1) * unit, top: height - p.y * unit }),
    toMt: (c: CssPoint): Point => ({ x: c.left / unit - 1, y: (height - c.top) / unit }),
  };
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
 * The straight line from a trajectory's first point to its last (MouseTracker's "idealized
 * trajectory"), and which side of it the non-chosen option is on.
 */
function idealLine(xs: number[], ys: number[], competitor: Point) {
  const x0 = xs[0];
  const y0 = ys[0];
  const dx = xs[xs.length - 1] - x0;
  const dy = ys[ys.length - 1] - y0;
  const length = Math.hypot(dx, dy);
  // The sign of a cross product says which side of the line a point is on.
  const side = Math.sign(dx * (competitor.y - y0) - dy * (competitor.x - x0)) || 1;
  /** Signed perpendicular distance from the line: positive = toward the competitor. */
  const deviation = (x: number, y: number) => (side * (dx * (y - y0) - dy * (x - x0))) / length;
  return { length, side, deviation };
}

/** Maximum deviation (MD): the deviation from the straight line that is largest in size, with its sign. */
function computeMD(xs: number[], ys: number[], competitor: Point): number {
  if (xs.length < 2) return 0;
  const line = idealLine(xs, ys, competitor);
  if (line.length === 0) return 0;

  let md = 0;
  for (let i = 0; i < xs.length; i++) {
    const d = line.deviation(xs[i], ys[i]);
    if (Math.abs(d) > Math.abs(md)) md = d;
  }
  return md;
}

/**
 * Area under the curve (AUC): the geometric area between the trajectory and the straight line,
 * from the shoelace formula on the polygon the trajectory closes with that line. Area on the
 * competitor's side counts as positive, area on the other side as negative.
 */
function computeAUC(xs: number[], ys: number[], competitor: Point): number {
  if (xs.length < 3) return 0;
  const line = idealLine(xs, ys, competitor);
  if (line.length === 0) return 0;

  let twiceArea = 0;
  for (let i = 0; i < xs.length; i++) {
    const j = (i + 1) % xs.length; // the last point joins back to the first along the line
    twiceArea += xs[i] * ys[j] - xs[j] * ys[i];
  }
  // The polygon runs clockwise (negative area) when the path lies on the side where the
  // cross product is positive, so flip the sign, then orient it toward the competitor.
  return (-twiceArea / 2) * line.side;
}

/** Count directional reversals along one axis (sign changes in consecutive differences, ignoring zeros). */
function computeFlips(values: number[]): number {
  if (values.length < 3) return 0;
  let flips = 0;
  let lastDir = 0;
  for (let i = 1; i < values.length; i++) {
    const dir = Math.sign(values[i] - values[i - 1]);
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
 * A two-choice mouse-tracking task following Freeman & Ambady (2010) that records cursor
 * trajectories and computes MD, AUC, flips and initiation time. Participants move the mouse
 * from a start button to one of two response options.
 *
 * @author Gabriel Fajardo
 * @see {@link https://github.com/jspsych/jspsych-contrib/blob/main/packages/plugin-freeman-mousetracking/docs/plugin-freeman-mousetracking.md}
 */
class FreemanMousetrackingPlugin implements JsPsychPlugin<Info> {
  static info = info;

  constructor(private jsPsych: JsPsych) {}

  trial(display_element: HTMLElement, trial: TrialType<Info>) {
    if (!Array.isArray(trial.choices) || trial.choices.length !== 2) {
      throw new Error(
        `plugin-freeman-mousetracking supports exactly two choices, but "choices" has ${
          Array.isArray(trial.choices) ? trial.choices.length : 0
        }.`
      );
    }

    const [containerW, containerH] = trial.canvas_size as [number, number];
    const space = makeSpace(containerW, containerH);

    // Resolve left/right assignment (respecting randomization)
    let leftChoice = (trial.choices as string[])[0];
    let rightChoice = (trial.choices as string[])[1];
    if (trial.randomize_choice_order && Math.random() < 0.5) {
      [leftChoice, rightChoice] = [rightChoice, leftChoice];
    }

    const rbSize = trial.response_button_size as [number, number] | null;
    const sbSize = trial.start_button_size as [number, number] | null;

    // Button centers in canvas pixels. A null position means "flush": in a top corner for the
    // response buttons, at the bottom center for the start button. Flush buttons that size to
    // their content are placed with CSS anchors and measured after rendering.
    const centerFrom = (pos: number[] | null): CssPoint | null =>
      pos ? space.toCss({ x: pos[0], y: pos[1] }) : null;
    let lCenter =
      centerFrom(trial.left_choice_position as number[] | null) ??
      (rbSize ? { left: rbSize[0] / 2, top: rbSize[1] / 2 } : null);
    let rCenter =
      centerFrom(trial.right_choice_position as number[] | null) ??
      (rbSize ? { left: containerW - rbSize[0] / 2, top: rbSize[1] / 2 } : null);
    let sCenter =
      centerFrom(trial.start_button_position as number[] | null) ??
      (sbSize ? { left: containerW / 2, top: containerH - sbSize[1] / 2 } : null);

    // margin:0 cancels jspsych-btn's 0.75em margin, which would shift absolutely placed buttons.
    const stimulusPos = trial.stimulus_position as number[] | null;
    const promptPos = trial.prompt_position as number[] | null;

    const placement = (center: CssPoint | null, flushCss: string) =>
      "margin:0;" +
      (center
        ? `left:${center.left}px;top:${center.top}px;transform:translate(-50%,-50%);`
        : flushCss);
    // padding:0 lets a label fit inside a small fixed-size button.
    const sizeCss = (size: [number, number] | null) =>
      size ? `width:${size[0]}px;height:${size[1]}px;padding:0;` : "";

    // jsPsych default button class
    const btnClass = "jspsych-btn";
    const extraStyle = trial.button_style ?? "";

    const html = `
      <div id="jspsych-freeman-mousetracking-container" style="
        position: relative;
        width: ${containerW}px;
        height: ${containerH}px;
        background-color: ${trial.canvas_background_color};
        margin: 0 auto;
      ">
        <button id="jspsych-freeman-mousetracking-left-btn" class="${btnClass}"
          style="position:absolute;${placement(lCenter, "left:0;top:0;")}${sizeCss(
      rbSize
    )}${extraStyle}"
          disabled>
          ${leftChoice}
        </button>
        <button id="jspsych-freeman-mousetracking-right-btn" class="${btnClass}"
          style="position:absolute;${placement(rCenter, "right:0;top:0;")}${sizeCss(
      rbSize
    )}${extraStyle}"
          disabled>
          ${rightChoice}
        </button>
        <button id="jspsych-freeman-mousetracking-start-btn" class="${btnClass}"
          style="position:absolute;${placement(
            sCenter,
            "left:50%;bottom:0;transform:translateX(-50%);"
          )}${sizeCss(sbSize)}${extraStyle}">
          ${trial.start_button_label}
        </button>
        <div id="jspsych-freeman-mousetracking-stimulus"
          style="position:absolute;transform:${
            stimulusPos ? "translate(-50%, -50%)" : "translate(-50%, -100%)"
          };display:none;${trial.stimulus_style}">
          ${trial.stimulus}
        </div>
        <div id="jspsych-freeman-mousetracking-message"
          style="position:absolute;transform:translate(-50%, -100%);text-align:center;"></div>
        ${
          trial.prompt
            ? `<div id="jspsych-freeman-mousetracking-prompt" style="position:absolute;transform:${
                promptPos ? "translate(-50%, -50%)" : "translate(-50%, 0)"
              };text-align:center;">${trial.prompt}</div>`
            : ""
        }
      </div>
    `;

    display_element.innerHTML = html;

    const container = display_element.querySelector<HTMLElement>(
      "#jspsych-freeman-mousetracking-container"
    )!;
    const startBtn = display_element.querySelector<HTMLButtonElement>(
      "#jspsych-freeman-mousetracking-start-btn"
    )!;
    const leftBtn = display_element.querySelector<HTMLButtonElement>(
      "#jspsych-freeman-mousetracking-left-btn"
    )!;
    const rightBtn = display_element.querySelector<HTMLButtonElement>(
      "#jspsych-freeman-mousetracking-right-btn"
    )!;
    const stimDiv = display_element.querySelector<HTMLElement>(
      "#jspsych-freeman-mousetracking-stimulus"
    )!;
    const messageDiv = display_element.querySelector<HTMLElement>(
      "#jspsych-freeman-mousetracking-message"
    )!;

    // Measure any button whose center depends on its rendered size.
    const containerRect = container.getBoundingClientRect();
    const centerOf = (el: HTMLElement): CssPoint => {
      const r = el.getBoundingClientRect();
      return {
        left: r.left - containerRect.left + r.width / 2,
        top: r.top - containerRect.top + r.height / 2,
      };
    };
    if (!lCenter) lCenter = centerOf(leftBtn);
    if (!rCenter) rCenter = centerOf(rightBtn);
    if (!sCenter) sCenter = centerOf(startBtn);
    const sbHalfH = sbSize ? sbSize[1] / 2 : startBtn.getBoundingClientRect().height / 2;

    const startTopEdge = sCenter.top - sbHalfH;
    if (stimulusPos) {
      // Centered on the requested position.
      const c = space.toCss({ x: stimulusPos[0], y: stimulusPos[1] });
      stimDiv.style.left = `${c.left}px`;
      stimDiv.style.top = `${c.top}px`;
    } else {
      // Bottom-center anchored just above the start button, so it grows upward.
      stimDiv.style.left = `${sCenter.left}px`;
      stimDiv.style.top = `${startTopEdge - 8}px`;
    }
    const promptDiv = display_element.querySelector<HTMLElement>(
      "#jspsych-freeman-mousetracking-prompt"
    );
    if (promptDiv && promptPos) {
      // Centered on the requested position.
      const c = space.toCss({ x: promptPos[0], y: promptPos[1] });
      promptDiv.style.left = `${c.left}px`;
      promptDiv.style.top = `${c.top}px`;
    } else if (promptDiv) {
      // Top-center anchored just below the start button.
      promptDiv.style.left = `${sCenter.left}px`;
      promptDiv.style.top = `${sCenter.top + sbHalfH + 8}px`;
    }
    // Messages (e.g. require_mouse) appear just above the start button.
    messageDiv.style.left = `${sCenter.left}px`;
    messageDiv.style.top = `${startTopEdge - 8}px`;

    // Response button centers in MouseTracker space, used to sign MD and AUC.
    const leftMt = space.toMt(lCenter);
    const rightMt = space.toMt(rCenter);

    // Trajectory state
    const xs: number[] = [];
    const ys: number[] = [];
    const ts: number[] = [];
    const polling = trial.sampling_interval !== null;
    let stimOnsetTime: number | null = null;
    let trackingActive = false;
    let deadlineExceeded = false;
    let pointerType: string | null = null;
    const entered = { left: false, right: false }; // response buttons the cursor has entered
    let lastKnown: CssPoint | null = null; // latest cursor position, in canvas pixels
    let pollTimer: ReturnType<typeof setInterval> | null = null;
    let deadlineTimer: number | null = null;

    const cursorPos = (e: MouseEvent): CssPoint => {
      const rect = container.getBoundingClientRect();
      return { left: e.clientX - rect.left, top: e.clientY - rect.top };
    };

    const sinceOnset = () => performance.now() - stimOnsetTime!;

    const record = (pos: CssPoint, t: number) => {
      const p = space.toMt(pos);
      xs.push(p.x);
      ys.push(p.y);
      ts.push(t);
    };

    // Listens on the whole document, so samples keep coming when the cursor leaves the canvas.
    const onMouseMove = (e: MouseEvent) => {
      lastKnown = cursorPos(e);
      if (trackingActive && !polling) record(lastKnown, sinceOnset());
    };

    const beginTracking = () => {
      stimOnsetTime = performance.now();
      trackingActive = true;
      record(lastKnown!, 0);
      if (polling) {
        pollTimer = setInterval(
          () => record(lastKnown!, sinceOnset()),
          trial.sampling_interval as number
        );
      }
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
      document.removeEventListener("mousemove", onMouseMove);
      if (trial.hide_cursor) {
        container.style.cursor = "";
      }
    };

    const finalize = (response: "left" | "right") => {
      // Only the first response counts (e.g. a click after a hover response).
      if (!trackingActive) return;

      // End the trajectory at the response.
      const t = sinceOnset();
      if (lastKnown && t > ts[ts.length - 1]) record(lastKnown, t);
      const rt = Math.round(t);
      endTracking();

      const competitor = response === "left" ? rightMt : leftMt;

      // Resample if needed
      const needsResample =
        trial.resample_trajectories ||
        trial.compute_md ||
        trial.compute_auc ||
        trial.compute_x_flips ||
        trial.compute_y_flips;

      let xsR: number[] | null = null;
      let ysR: number[] | null = null;
      if (needsResample && xs.length > 0) {
        const resampled = resampleTrajectory(xs, ys, ts, trial.resample_steps as number);
        xsR = resampled.xs;
        ysR = resampled.ys;
      }

      // Derived measures, on the time-normalized trajectory as in MouseTracker
      const md = trial.compute_md && xsR ? computeMD(xsR, ysR!, competitor) : null;
      const auc = trial.compute_auc && xsR ? computeAUC(xsR, ysR!, competitor) : null;
      const xFlips = trial.compute_x_flips && xsR ? computeFlips(xsR) : null;
      const yFlips = trial.compute_y_flips && ysR ? computeFlips(ysR) : null;

      // First movement away from the starting position, in ms from stimulus onset.
      let firstMoveTime: number | null = null;
      for (let i = 1; i < xs.length; i++) {
        if (xs[i] !== xs[0] || ys[i] !== ys[0]) {
          firstMoveTime = ts[i];
          break;
        }
      }
      const initiationTime = trial.compute_initiation_time ? firstMoveTime : null;
      // A participant who responds without ever moving also started too late.
      const initiationExceeded =
        trial.initiation_deadline !== null &&
        (firstMoveTime ?? t) > (trial.initiation_deadline as number);

      const hasCorrect = trial.correct_choice !== null;
      // Whether the cursor entered a response button showing a wrong answer.
      const hoveredWrong = hasCorrect
        ? (entered.left && leftChoice !== trial.correct_choice) ||
          (entered.right && rightChoice !== trial.correct_choice)
        : null;
      const correct = hasCorrect
        ? (response === "left" ? leftChoice : rightChoice) === trial.correct_choice &&
          !(trial.mark_wrong_on_hover && hoveredWrong)
        : null;

      const trial_data = {
        response,
        chosen_choice: response === "left" ? leftChoice : rightChoice,
        left_choice: leftChoice,
        right_choice: rightChoice,
        correct,
        hovered_wrong_choice: hoveredWrong,
        rt,
        xs,
        ys,
        ts,
        xs_resampled: trial.resample_trajectories ? xsR : null,
        ys_resampled: trial.resample_trajectories ? ysR : null,
        md,
        auc,
        x_flips: xFlips,
        y_flips: yFlips,
        initiation_time: initiationTime,
        exceeded_response_deadline: deadlineExceeded,
        exceeded_initiation_deadline: initiationExceeded,
        pointer_type: pointerType,
      };

      const wait = (ms: number) =>
        new Promise<void>((resolve) => this.jsPsych.pluginAPI.setTimeout(resolve, ms));

      // Shows one post-trial screen (centered in the canvas area) for `ms` milliseconds.
      const showScreen = (html: string, ms: number) => {
        display_element.innerHTML = `<div style="display:flex;flex-direction:column;align-items:center;justify-content:center;width:${containerW}px;height:${containerH}px;margin:0 auto;">${html}</div>`;
        return wait(ms);
      };

      const showPostTrial = async () => {
        const warnings = [
          initiationExceeded ? trial.initiation_deadline_message : null,
          deadlineExceeded ? trial.response_deadline_message : null,
        ].filter((w) => w !== null);
        if (trial.show_warning && warnings.length > 0) {
          await showScreen(warnings.join(""), trial.warning_duration as number);
        }
        if (trial.show_error_feedback && correct === false) {
          await showScreen(trial.error_feedback_message, trial.error_feedback_duration as number);
        }
        if (trial.show_feedback && trial.feedback_message) {
          await showScreen(trial.feedback_message, trial.feedback_duration as number);
        }
        this.jsPsych.finishTrial(trial_data);
      };

      showPostTrial();
    };

    const startDeadlineTimer = () => {
      if (trial.response_deadline !== null) {
        // The trial keeps going past the deadline; the flag is saved and a warning shown after.
        deadlineTimer = this.jsPsych.pluginAPI.setTimeout(() => {
          deadlineExceeded = true;
        }, trial.response_deadline as number);
      }
    };

    const showStimulus = () => {
      stimDiv.style.display = "";
      leftBtn.disabled = false;
      rightBtn.disabled = false;
      beginTracking();
      startDeadlineTimer();
    };

    startBtn.addEventListener("pointerdown", (e: PointerEvent) => {
      pointerType = e.pointerType || null;
    });

    // Start button click
    startBtn.addEventListener("click", (e: MouseEvent) => {
      if (trial.require_mouse && pointerType !== null && pointerType !== "mouse") {
        messageDiv.innerHTML = trial.require_mouse_message;
        return;
      }
      messageDiv.innerHTML = "";
      startBtn.style.display = "none";

      if (trial.hide_prompt_on_start) {
        const promptEl = display_element.querySelector<HTMLElement>(
          "#jspsych-freeman-mousetracking-prompt"
        );
        if (promptEl) promptEl.style.display = "none";
      }

      if (trial.hide_cursor) {
        container.style.cursor = "none";
      }

      // Follow the cursor from the click on, so the first sample is wherever it is at onset.
      lastKnown = cursorPos(e);
      document.addEventListener("mousemove", onMouseMove);

      if ((trial.stimulus_onset as number) > 0) {
        this.jsPsych.pluginAPI.setTimeout(showStimulus, trial.stimulus_onset as number);
      } else {
        showStimulus();
      }
    });

    leftBtn.addEventListener("click", () => finalize("left"));
    rightBtn.addEventListener("click", () => finalize("right"));

    // Note which response buttons the cursor enters after stimulus onset. In "hover" mode,
    // entering a button is also the response, registered where the cursor entered it.
    const onEnter = (side: "left" | "right") => (e: MouseEvent) => {
      if (!trackingActive) return;
      entered[side] = true;
      if (trial.response_mode === "hover") {
        lastKnown = cursorPos(e);
        finalize(side);
      }
    };
    leftBtn.addEventListener("mouseenter", onEnter("left"));
    rightBtn.addEventListener("mouseenter", onEnter("right"));
  }
}

export default FreemanMousetrackingPlugin;
