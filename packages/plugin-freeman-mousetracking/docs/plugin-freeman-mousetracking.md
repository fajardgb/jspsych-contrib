# plugin-freeman-mousetracking

Two-choice mouse-tracking task following Freeman & Ambady (2010, *Behavior Research Methods*). Participants click a start button at the bottom center of the screen, then move the mouse toward one of two response options in the upper corners. The full x/y trajectory is recorded in MouseTracker coordinates, and standard derived measures (MD, AUC, x-flips, y-flips, initiation time) are computed automatically.

**Two choices only.** The plugin currently supports exactly two response options (two-way mouse tracking). It throws an error if `choices` doesn't have exactly two entries.

**Coordinate system.** All positions and recorded trajectory data use MouseTracker's standard space. The origin (0, 0) is the bottom center of the canvas; x runs from −1 at the left edge to +1 at the right edge; y increases upward, reaching 2 × height / width at the top edge (1.5 for the default 800×600 canvas). The cursor keeps being recorded when it leaves the canvas, so values can fall outside these ranges.

**Layout.** By default the two response buttons sit flush in the top corners of the canvas and a small start button sits flush at the bottom center, all fully inside the canvas. When the start button is clicked, the stimulus appears just above it, growing upward (set `stimulus_position` to place it elsewhere). The prompt sits just below the start button (set `prompt_position` to place it elsewhere). With the start button flush at the bottom, that puts the prompt just below the canvas.

## Parameters

In addition to the [parameters available in all plugins](https://www.jspsych.org/latest/overview/plugins#parameters-available-in-all-plugins), this plugin accepts the following parameters. Parameters with a default value of `undefined` must be specified. Other parameters can be left unspecified if the default value is acceptable.

### Stimulus & choices

| Parameter | Type | Default Value | Description |
| --- | --- | --- | --- |
| stimulus | HTML string | *undefined* | The stimulus to display. Can be an image tag, text, or any HTML. Appears after the start button is clicked, by default just above the start button (see `stimulus_position`). Images inside HTML strings aren't preloaded automatically: list them in a [preload](https://www.jspsych.org/latest/plugins/preload/) trial. |
| choices | array of HTML strings | *undefined* | Exactly two HTML strings, `[left, right]`, giving the content of each response button. |
| correct_choice | string | `null` | The value from `choices` that is the correct response. When set, the `correct` data field is computed automatically. |
| randomize_choice_order | bool | `false` | If true, randomly swaps which choice appears left vs. right on each trial. The actual assignment is always saved in `left_choice` / `right_choice`. |
| response_mode | `"click"` or `"hover"` | `"click"` | How a response is registered. `"click"`: the participant clicks a response button. `"hover"`: the response registers as soon as the cursor enters a response button. |
| mark_wrong_on_hover | bool | `false` | If true and `correct_choice` is set, a trial counts as wrong (`correct: false`) whenever the cursor enters the wrong response button, even if the participant then picks the right one. Useful with click responses when touching the wrong option should count as an error. Whether the cursor entered the wrong button is always recorded in `hovered_wrong_choice`. |
| stimulus_onset | int (ms) | `0` | Delay between start button click and stimulus appearance. Response buttons are disabled during this window. |
| prompt | HTML string | `""` | Optional HTML shown just below the start button (e.g., task instructions; see `prompt_position`). Hidden when empty. |
| hide_prompt_on_start | bool | `true` | If true, hides the prompt when the start button is clicked. |

### Layout

| Parameter | Type | Default Value | Description |
| --- | --- | --- | --- |
| canvas_size | array [width, height] | `[800, 600]` | Pixel dimensions of the trial container. Defines the coordinate space — a 4:3 ratio gives the standard MouseTracker y-range of 0–1.5. |
| canvas_background_color | string | `"white"` | CSS background color of the trial container. |
| left_choice_position | array [x, y] | `null` | Center of the left response button in MouseTracker coordinates. When `null`, the button sits flush in the upper-left corner of the canvas. |
| right_choice_position | array [x, y] | `null` | Center of the right response button in MouseTracker coordinates. When `null`, the button sits flush in the upper-right corner of the canvas. |
| start_button_position | array [x, y] | `null` | Center of the start button in MouseTracker coordinates. When `null`, the button sits flush at the bottom center of the canvas. |
| stimulus_position | array [x, y] | `null` | Center of the stimulus in MouseTracker coordinates, anywhere on the canvas. When `null`, the stimulus sits just above the start button, growing upward. |
| prompt_position | array [x, y] | `null` | Center of the prompt in MouseTracker coordinates. When `null`, the prompt sits just below the start button. |
| start_button_label | string | `"Start"` | Label shown on the start button. |
| response_button_size | array [width, height] | `[150, 70]` | Pixel dimensions of the response buttons. When `null`, the buttons size to their content. |
| start_button_size | array [width, height] | `[64, 32]` | Pixel dimensions of the start button. Kept small so that where participants click, which is where their trajectory starts, varies little between trials (see [Differences from MouseTracker](#differences-from-mousetracker)). Enlarge it if you use a longer label. When `null`, the button sizes to its content. |
| button_style | string (CSS) | `""` | Inline CSS applied to all buttons (start and response). |
| stimulus_style | string (CSS) | `""` | Inline CSS applied to the stimulus container div. To control stimulus size, use e.g. `"width:150px;height:150px;object-fit:cover;"`. |

### Recording

| Parameter | Type | Default Value | Description |
| --- | --- | --- | --- |
| hide_cursor | bool | `false` | If true, hides the cursor from start button click until the response is made. |
| sampling_interval | int (ms) | `null` | How often the cursor position is recorded. When `null`, every `mousemove` event the browser delivers is recorded: often a higher rate, with non-uniform timestamps and no samples while the cursor is still. Set an interval to poll at a fixed rate instead, e.g. `14` (about 71 Hz) to match MouseTracker's 60–75 Hz. |
| require_mouse | bool | `false` | If true, a start click made with touch or a pen shows `require_mouse_message` instead of starting the trial. Browsers that don't report the input device are let through. Browsers report trackpads as a mouse, so this can't screen them out. The device is always saved in `pointer_type`. |
| require_mouse_message | HTML string | `"<p>Please use a mouse to complete this task.</p>"` | Message shown above the start button when `require_mouse` blocks a start click. |

### Deadlines

| Parameter | Type | Default Value | Description |
| --- | --- | --- | --- |
| initiation_deadline | int (ms) | `null` | Maximum time from stimulus onset to the first mouse movement. When null, no deadline is enforced. When exceeded, the trial continues until the participant responds, and `exceeded_initiation_deadline` is saved as `true`. Use it to encourage participants to start moving early, while they are still deciding. |
| initiation_deadline_message | HTML string | `"<p style='color:red;...'>Please start moving the mouse earlier, even if you are not yet sure of your answer.</p>"` | Message displayed after the trial if the initiation deadline was exceeded (requires `show_warning: true`). |
| response_deadline | int (ms) | `null` | Maximum time from stimulus onset to response. When null, no deadline is enforced. When exceeded, the trial continues until the participant responds, and `exceeded_response_deadline` is saved as `true`. |
| response_deadline_message | HTML string | `"<p style='color:red;...'>Too slow! Please respond more quickly.</p>"` | Message displayed after the trial if the response deadline was exceeded (requires `show_warning: true`). |

### Derived measures

| Parameter | Type | Default Value | Description |
| --- | --- | --- | --- |
| resample_trajectories | bool | `true` | If true, save the trajectory resampled to `resample_steps` evenly spaced time points as `xs_resampled` / `ys_resampled`. The resampling is always done internally when MD, AUC or flips are computed. |
| resample_steps | int | `101` | Number of time steps in the resampled trajectory. The MouseTracker standard is 101. |
| compute_md | bool | `true` | Compute maximum deviation (MD). See [How the measures are computed](#how-the-measures-are-computed). |
| compute_auc | bool | `true` | Compute area under the curve (AUC). See [How the measures are computed](#how-the-measures-are-computed). |
| compute_x_flips | bool | `true` | Compute the number of directional reversals along the x-axis, on the time-normalized trajectory. |
| compute_y_flips | bool | `true` | Compute the number of directional reversals along the y-axis, on the time-normalized trajectory. |
| compute_initiation_time | bool | `true` | Compute initiation time: milliseconds from stimulus onset to first detected mouse movement away from the start position. |

### Post-trial display

Post-trial screens appear in this order: deadline warnings, then error feedback, then general feedback.

| Parameter | Type | Default Value | Description |
| --- | --- | --- | --- |
| show_warning | bool | `true` | If true, show `initiation_deadline_message` and/or `response_deadline_message` after the trial when the corresponding deadline was exceeded. When both were exceeded, both messages appear on one screen. |
| warning_duration | int (ms) | `2000` | How long to display the deadline warning screen. |
| show_error_feedback | bool | `false` | If true and `correct_choice` is set, display `error_feedback_message` after a wrong answer. Nothing is shown after a correct answer. |
| error_feedback_message | HTML string | `"<p style='color:red;font-size:20px;'>Incorrect</p>"` | HTML shown after a wrong answer when `show_error_feedback` is true. |
| error_feedback_duration | int (ms) | `2000` | How long to display the error feedback. |
| show_feedback | bool | `false` | If true, display `feedback_message` after every trial. |
| feedback_message | HTML string | `""` | HTML shown as post-trial feedback. |
| feedback_duration | int (ms) | `2000` | How long to display the feedback message. |

## Data Generated

In addition to the [default data collected by all plugins](https://www.jspsych.org/latest/overview/plugins#data-collected-by-all-plugins), this plugin collects the following data for each trial.

| Name | Type | Value |
| --- | --- | --- |
| response | string | Which button was chosen: `"left"` or `"right"`. |
| chosen_choice | string | The HTML content of the chosen response button as displayed. |
| left_choice | string | The HTML content of the left response button as displayed (after any randomization). |
| right_choice | string | The HTML content of the right response button as displayed (after any randomization). |
| correct | bool | Whether `chosen_choice` matches `correct_choice`. With `mark_wrong_on_hover`, also `false` if the cursor entered the wrong response button. `null` if `correct_choice` was not set. |
| hovered_wrong_choice | bool | Whether the cursor entered the wrong response button at any point after stimulus onset. `null` if `correct_choice` was not set. |
| rt | int (ms) | Time from stimulus onset to the response (the click, or the cursor entering a button in `"hover"` mode), rounded to the nearest millisecond. |
| xs | array | Raw x trajectory in MouseTracker coordinates, from stimulus onset to the response. The first sample is the cursor position at stimulus onset; the last is its position at the response. |
| ys | array | Raw y trajectory in MouseTracker coordinates. |
| ts | array | Timestamps in milliseconds from stimulus onset for each trajectory sample. The last value is the unrounded `rt`. |
| xs_resampled | array | x trajectory resampled to `resample_steps` evenly-spaced time points. `null` if `resample_trajectories` is false. |
| ys_resampled | array | y trajectory resampled to `resample_steps` evenly-spaced time points. `null` if `resample_trajectories` is false. |
| md | float | Maximum deviation from the straight line between the trajectory's first and last points. Positive = toward the non-chosen option. `null` if `compute_md` is false. |
| auc | float | Geometric area between the trajectory and that straight line. Positive = net attraction toward the non-chosen option. `null` if `compute_auc` is false. |
| x_flips | int | Number of directional reversals along the x-axis. `null` if `compute_x_flips` is false. |
| y_flips | int | Number of directional reversals along the y-axis. `null` if `compute_y_flips` is false. |
| initiation_time | float (ms) | Time from stimulus onset to first detected movement. `null` if `compute_initiation_time` is false or mouse never moved. |
| exceeded_initiation_deadline | bool | `true` if the first movement came after `initiation_deadline` (or the participant responded after it without moving). Always `false` when no deadline is set. |
| exceeded_response_deadline | bool | `true` if the participant responded after the `response_deadline`. Always `false` when no deadline is set. |
| pointer_type | string | Input device used to click the start button, as the browser reports it: `"mouse"`, `"pen"` or `"touch"`. `null` if the browser doesn't report it. Use it to exclude trials not done with a mouse. Trackpads are reported as `"mouse"`. |

## How the measures are computed

These follow the definitions in Freeman & Ambady (2010) and, where the paper leaves a detail open, the mousetrap R package.

- **Time normalization.** MD, AUC, x-flips and y-flips are computed on the trajectory resampled to `resample_steps` (default 101) evenly spaced time points by linear interpolation, as in MouseTracker.
- **Idealized trajectory.** The straight line from the trajectory's first point (cursor position at stimulus onset) to its last point (cursor position at the response).
- **Sign.** Deviations on the same side of that line as the non-chosen response button are positive, and deviations on the other side are negative. Mirror-image trajectories toward the left and right options therefore give identical values.
- **MD (maximum deviation).** The perpendicular distance from the idealized line that is largest in size, keeping its sign. If a trajectory's largest deviation is away from the non-chosen option, MD is negative. The paper doesn't specify this case, so the plugin follows mousetrap's `MAD`.
- **AUC (area under the curve).** The geometric area between the trajectory and the idealized line. Area on the competitor's side adds and area on the other side subtracts.
- **x-flips and y-flips.** The number of reversals in the direction of movement along each axis.
- **Initiation time.** Time from stimulus onset to the first sample whose position differs from the first sample. mousetrap's `initiation_time` is defined differently (see below).

## Analyzing with mousetrap

The data imports directly into the [mousetrap](https://cran.r-project.org/package=mousetrap) R package. Save the data as CSV (e.g. `jsPsych.data.get().localSave("csv", "data.csv")`), then:

```r
library(mousetrap)

d <- read.csv("data.csv")
d <- d[d$trial_type == "plugin-freeman-mousetracking", ]

# Labels are matched against the start of column names, so "xs$" picks xs and not xs_resampled.
m <- mt_import_mousetrap(d, xpos_label = "xs$", ypos_label = "ys$", timestamps_label = "ts$")
m <- mt_time_normalize(m) # 101 steps, as in the plugin
m <- mt_measures(m, use = "tn_trajectories")
```

`MAD`, `AUC`, `xpos_flips` and `ypos_flips` in `m$measures` equal the plugin's `md`, `auc`, `x_flips` and `y_flips`, and `m$tn_trajectories` equals `xs_resampled` and `ys_resampled` (checked with mousetrap 3.2.3). With the default layout the signs agree too, for both left and right choices.

For initiation time, use the plugin's `initiation_time`. mousetrap reports the time of the last sample *before* the cursor leaves its starting point. With the default `sampling_interval: null` there are no samples while the cursor is still, so mousetrap's value is usually 0. With a fixed `sampling_interval`, it is one interval earlier than the plugin's.

## Differences from MouseTracker

The plugin runs in a web browser instead of as desktop software, which leads to some differences from MouseTracker (Freeman & Ambady, 2010):

- **Starting position.** MouseTracker can move the cursor to the exact bottom center when Start is clicked, so every trajectory starts at (0, 0). Browsers can't move the cursor, so trajectories start wherever the participant clicked on the start button. The start button is small by default (64×32 px) to keep this variation small: about ±0.08 in x, and y ≈ 0.04 at the button's center. MD and AUC aren't affected, because both use each trajectory's own starting point. To compare raw or averaged trajectories directly with MouseTracker's, shift each trajectory to start at (0, 0) during analysis (e.g. mousetrap's `mt_align_start`).
- **Full screen vs. a canvas.** MouseTracker runs full screen, so the screen edges stop the cursor and the corner response buttons sit against them. Here the task runs in a canvas on a web page, and the cursor can move past its edges. We suggest running the experiment in fullscreen (see [Running in fullscreen](#running-in-fullscreen)) and choosing a `canvas_size` that fills most of the screen.
- **Aspect ratio.** MouseTracker always maps the screen to a 2 × 1.5 space. The plugin keeps x and y on the same scale, so the top of the canvas is at y = 1.5 only when `canvas_size` has a 4:3 ratio, as the default 800×600 does.
- **Sampling.** MouseTracker polls the cursor 60–75 times per second, including while it isn't moving. By default the plugin records every `mousemove` event instead, which is often faster but only happens while the cursor moves. Set `sampling_interval: 14` to poll at about 71 Hz like MouseTracker. MD and AUC barely change either way, because they are computed after time normalization.
- **Pointing devices.** The paper cautions that touchpads produce less precise, jerkier trajectories than a mouse. Browsers report trackpads as a mouse, so `pointer_type` and `require_mouse` can't detect them. Ask participants to use an external mouse.
- **Not implemented.** More than two response options, and MouseTracker's x-coordinate screening (rerunning trials with extreme jolts toward the wrong answer).

## Install

Using the CDN-hosted JavaScript file:

```js
<script src="https://unpkg.com/@jspsych-contrib/plugin-freeman-mousetracking"></script>
```

Using the JavaScript file downloaded from a GitHub release dist archive:

```js
<script src="jspsych/plugin-freeman-mousetracking.js"></script>
```

Using NPM:

```
npm install @jspsych-contrib/plugin-freeman-mousetracking
```

```js
import jsPsychFreemanMousetracking from "@jspsych-contrib/plugin-freeman-mousetracking";
```

## Examples

### Basic single trial

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "Is this face male or female?",
  choices: ["Male", "Female"],
};
```

### With correct answer and randomized choice positions

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg' style='width:150px;'>",
  choices: ["Male", "Female"],
  correct_choice: "Male",
  randomize_choice_order: true,
};
```

### Delayed stimulus onset (SOA)

Display the response options for 500 ms before showing the stimulus, then track from that point:

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
  stimulus_onset: 500,
};
```

### Response deadline with warning

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
  response_deadline: 3000,
  response_deadline_message: "<p style='color:red;font-size:20px;'>Please respond faster!</p>",
  show_warning: true,
  warning_duration: 1500,
};
```

### Initiation deadline

Warn participants who wait too long before moving, so they move while still deciding:

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
  initiation_deadline: 400,
  show_warning: true,
};
```

### Feedback on errors only

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
  correct_choice: "Male",
  show_error_feedback: true,
  error_feedback_message: "<p style='color:red;font-size:24px;'>✗ Incorrect</p>",
  error_feedback_duration: 1000,
};
```

### Responding by hovering

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
  response_mode: "hover", // the response registers when the cursor enters a button
};
```

### Counting a touch of the wrong button as an error

The participant still clicks to respond, but entering the wrong button on the way counts as an error:

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
  correct_choice: "Male",
  mark_wrong_on_hover: true, // correct is false if the cursor entered "Female", even if "Male" was clicked
  show_error_feedback: true,
};
```

### Placing the stimulus elsewhere

Center the stimulus in the middle of the canvas instead of above the start button:

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg' style='width:200px;'>",
  choices: ["Male", "Female"],
  stimulus_position: [0, 0.75], // x = 0 (center), y = halfway up a 4:3 canvas
};
```

The prompt can be moved the same way, e.g. to the top center between the response buttons:

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
  prompt: "<p>Male or female?</p>",
  prompt_position: [0, 1.45], // top center of a 4:3 canvas
};
```

### Running in fullscreen

MouseTracker runs full screen. To get closer to that, put the task in fullscreen with jsPsych's [fullscreen plugin](https://www.jspsych.org/latest/plugins/fullscreen/) and size the canvas to the screen, keeping a 4:3 ratio:

```javascript
const height = Math.min(screen.height * 0.9, (screen.width * 0.9 * 3) / 4);

jsPsych.run([
  { type: jsPsychFullscreen, fullscreen_mode: true },
  {
    type: jsPsychFreemanMousetracking,
    stimulus: "<img src='face.jpg'>",
    choices: ["Male", "Female"],
    canvas_size: [Math.round((height * 4) / 3), Math.round(height)],
  },
  { type: jsPsychFullscreen, fullscreen_mode: false },
]);
```

### Accessing trajectory data on finish

```javascript
const jsPsych = initJsPsych({
  on_finish: function () {
    const data = jsPsych.data.get().values()[0];
    console.log("RT:", data.rt);
    console.log("MD:", data.md);
    console.log("AUC:", data.auc);
    console.log("X-flips:", data.x_flips);
    console.log("Initiation time:", data.initiation_time);
    console.log("Raw trajectory:", data.xs, data.ys, data.ts);
  },
});

const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
};

jsPsych.run([trial]);
```

### Multiple trials with timeline variables

```javascript
const stimuli = [
  { image: "face1.jpg", correct: "Male" },
  { image: "face2.jpg", correct: "Female" },
  { image: "face3.jpg", correct: "Male" },
];

const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: () => `<img src='${jsPsych.evaluateTimelineVariable("image")}' style='width:150px;'>`,
  choices: ["Male", "Female"],
  correct_choice: jsPsych.timelineVariable("correct"),
  randomize_choice_order: true,
};

// Images inside HTML strings aren't preloaded automatically.
const preload = {
  type: jsPsychPreload,
  images: stimuli.map((s) => s.image),
};

jsPsych.run([
  preload,
  {
    timeline: [trial],
    timeline_variables: stimuli,
    randomize_order: true,
  },
]);
```

### Pictures as response options

`choices` accepts any HTML, so response options can be images. Make `response_button_size` large enough to hold them:

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<p style='font-size:32px;'>CAT</p>",
  choices: [
    "<img src='cat.png' style='width:130px;height:130px;object-fit:cover;'>",
    "<img src='dog.png' style='width:130px;height:130px;object-fit:cover;'>",
  ],
  response_button_size: [160, 160],
  randomize_choice_order: true,
};
```

### Requiring a mouse

Blocks touch and pen input. Browsers report trackpads as a mouse, so also ask participants to use an external mouse in your instructions.

```javascript
const trial = {
  type: jsPsychFreemanMousetracking,
  stimulus: "<img src='face.jpg'>",
  choices: ["Male", "Female"],
  require_mouse: true,
  require_mouse_message: "<p>This task needs a computer mouse. Please switch to one and click Start.</p>",
};
```
