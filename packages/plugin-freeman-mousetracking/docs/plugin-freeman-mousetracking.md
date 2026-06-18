# plugin-freeman-mousetracking

Mouse-trajectory tracking task following Freeman & Ambady (2010, *Behavior Research Methods*). Participants click a start button at the bottom-center of the screen, then move the mouse toward one of two response options in the upper corners. The full x/y trajectory is recorded in MouseTracker coordinates, and standard derived measures (MD, AUC, x-flips, initiation time) are computed automatically.

**Coordinate system.** All positions and recorded trajectory data use MouseTracker convention: the origin (0, 0) is at the start button; x ranges from −1 (left edge) to +1 (right edge); y increases upward from 0, with the top of an 800×600 container at y ≈ 1.5.

## Parameters

In addition to the [parameters available in all plugins](https://www.jspsych.org/latest/overview/plugins#parameters-available-in-all-plugins), this plugin accepts the following parameters. Parameters with a default value of `undefined` must be specified. Other parameters can be left unspecified if the default value is acceptable.

### Stimulus & choices

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| stimulus | HTML string | *undefined* | The stimulus to display. Can be an image tag, text, or any HTML. Appears at the start button location after it is clicked. |
| choices | array of HTML strings | *undefined* | Two-element array `[left, right]` giving the content of each response button. |
| correct_choice | string | `null` | The value from `choices` that is the correct response. When set, the `correct` data field is computed automatically. |
| randomize_choice_order | bool | `false` | If true, randomly swaps which choice appears left vs. right on each trial. The actual assignment is always saved in `left_choice` / `right_choice`. |
| stimulus_onset | int (ms) | `0` | Delay between start button click and stimulus appearance. Response buttons are disabled during this window. |
| prompt | HTML string | `""` | Optional HTML shown below the start button (e.g., task instructions). Hidden when empty. |
| hide_prompt_on_start | bool | `true` | If true, hides the prompt when the start button is clicked. |

### Layout

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| canvas_size | array [width, height] | `[800, 600]` | Pixel dimensions of the trial container. Defines the coordinate space — a 4:3 ratio gives the standard MouseTracker y-range of 0–1.5. |
| canvas_background_color | string | `"white"` | CSS background color of the trial container. |
| left_choice_position | array [x, y] | `[-1, 1.5]` | Position of the left response button in MouseTracker coordinates. Default is the upper-left corner. |
| right_choice_position | array [x, y] | `[1, 1.5]` | Position of the right response button in MouseTracker coordinates. Default is the upper-right corner. |
| start_button_position | array [x, y] | `[0, 0]` | Position of the start button in MouseTracker coordinates. Also the position where the stimulus appears. |
| start_button_label | string | `"Start"` | Label shown on the start button. |
| response_button_size | array [width, height] | `[150, 70]` | Pixel dimensions of the response buttons. |
| start_button_size | array [width, height] | `[150, 70]` | Pixel dimensions of the start button. |
| button_style | string (CSS) | `""` | Inline CSS applied to all buttons (start and response). |
| stimulus_style | string (CSS) | `""` | Inline CSS applied to the stimulus container div. To control stimulus size, use e.g. `"width:150px;height:150px;object-fit:cover;"`. |

### Recording

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| hide_cursor | bool | `false` | If true, hides the cursor from start button click until the response is made. |
| sampling_interval | int (ms) | `null` | When null, trajectory is sampled on every `mousemove` event (maximum fidelity, non-uniform timestamps). When set to an integer, the cursor position is polled at that fixed interval instead. |

### Deadline

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| response_deadline | int (ms) | `null` | Maximum time from stimulus onset to response. When null, no deadline is enforced. When exceeded, the trial continues until the participant responds, and `exceeded_response_deadline` is saved as `true`. |
| response_deadline_message | HTML string | `"<p style='color:red;...'>Too slow! Please respond more quickly.</p>"` | Message displayed after the trial if the response deadline was exceeded (requires `show_warning: true`). |

### Derived measures

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| resample_trajectories | bool | `true` | If true, resample the raw trajectory to `resample_steps` evenly-spaced time points and save as `xs_resampled` / `ys_resampled`. Always performed internally when `compute_md` or `compute_auc` is true. |
| resample_steps | int | `101` | Number of time steps in the resampled trajectory. The MouseTracker standard is 101. |
| compute_md | bool | `true` | Compute maximum deviation (MD): the largest perpendicular distance between the trajectory and the idealized straight-line path to the response. Positive values indicate deviation toward the competitor option. |
| compute_auc | bool | `true` | Compute area under the curve (AUC): the area between the trajectory and the idealized straight-line path, using the trapezoidal rule over normalized time. Positive values indicate net attraction toward the competitor. |
| compute_x_flips | bool | `true` | Compute the number of directional reversals in x (sign changes in consecutive x differences). |
| compute_initiation_time | bool | `true` | Compute initiation time: milliseconds from stimulus onset to first detected mouse movement away from the start position. |

### Post-trial display

| Parameter | Type | Default | Description |
| --- | --- | --- | --- |
| show_warning | bool | `true` | If true and the response deadline was exceeded, display `response_deadline_message` after the trial ends. |
| warning_duration | int (ms) | `2000` | How long to display the deadline warning message. |
| show_feedback | bool | `false` | If true, display `feedback_message` after the trial (and after any warning). |
| feedback_message | HTML string | `""` | HTML shown as post-trial feedback. |
| feedback_duration | int (ms) | `2000` | How long to display the feedback message. |

## Data Generated

In addition to the [default data collected by all plugins](https://www.jspsych.org/latest/overview/plugins#data-collected-by-all-plugins), this plugin collects the following data for each trial.

| Name | Type | Value |
| --- | --- | --- |
| response | string | Which button was clicked: `"left"` or `"right"`. |
| chosen_choice | string | The HTML content of the chosen response button as displayed. |
| left_choice | string | The HTML content of the left response button as displayed (after any randomization). |
| right_choice | string | The HTML content of the right response button as displayed (after any randomization). |
| correct | bool | Whether `chosen_choice` matches `correct_choice`. `null` if `correct_choice` was not set. |
| rt | int (ms) | Time from stimulus onset to response click. |
| xs | array | Raw x trajectory in MouseTracker coordinates, origin at start button position. |
| ys | array | Raw y trajectory in MouseTracker coordinates. |
| ts | array | Timestamps in milliseconds from stimulus onset for each trajectory sample. |
| xs_resampled | array | x trajectory resampled to `resample_steps` evenly-spaced time points. `null` if not computed. |
| ys_resampled | array | y trajectory resampled to `resample_steps` evenly-spaced time points. `null` if not computed. |
| md | float | Maximum deviation from the idealized straight-line path. Positive = toward competitor. `null` if `compute_md` is false. |
| auc | float | Area under the curve relative to the idealized path. Positive = net attraction toward competitor. `null` if `compute_auc` is false. |
| x_flips | int | Number of directional reversals in x. `null` if `compute_x_flips` is false. |
| initiation_time | float (ms) | Time from stimulus onset to first detected movement. `null` if `compute_initiation_time` is false or mouse never moved. |
| exceeded_response_deadline | bool | `true` if the participant responded after the `response_deadline`. Always `false` when no deadline is set. |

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
  stimulus: jsPsych.timelineVariable("image", true, (v) => `<img src='${v}' style='width:150px;'>`),
  choices: ["Male", "Female"],
  correct_choice: jsPsych.timelineVariable("correct"),
  randomize_choice_order: true,
};

jsPsych.run([{
  timeline: [trial],
  timeline_variables: stimuli,
  randomize_order: true,
}]);
```
