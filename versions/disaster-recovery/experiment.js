/*
 * Hand-coded PsychoJS implementation of the Social Resource Allocation Task.
 * The interface is intentionally browser-native, while PsychoJS manages the
 * Pavlovia session and writes the data rows at the end of each trial.
 */
import { core, data, util } from './lib/psychojs-2024.1.0.js';

const { PsychoJS } = core;
const { ExperimentHandler } = data;
const { Scheduler } = util;

const EXPERIMENT_NAME = 'Storm_Recovery_Resource_Allocation_Task';
const VERSION = '0.1.1';
const PILOT = true;
// Set to true to restore the data withdrawal and study contacts debrief screen.
const SHOW_STUDY_CONTACTS = false;
const N_TRIALS = PILOT ? 60 : 20;
const PILOT_PROBES_PER_HALF = 16;
const STARTING_BALANCE = 1000;
const SERVICE_REPAIR_AMOUNT = 300;
const INDIVIDUAL_REPAIR_AMOUNT = 30;
const GROUP_ALLOCATION_BUDGET = 1000;
const GROUP_ALLOCATION_STEP = 100;
const INDIVIDUAL_ALLOCATION_BUDGET = 100;
const INDIVIDUAL_ALLOCATION_STEP = 10;
const FEEDBACK_EXIT_FADE_MS = 250;
const FEEDBACK_AUDIO = Object.freeze({
  service: Object.freeze({
    positive: 'assets/audio/feedback/crowd-positive.wav',
    negative: 'assets/audio/feedback/crowd-negative.wav',
  }),
  individual: Object.freeze({
    morgan: Object.freeze({
      positive: 'assets/audio/feedback/morgan-positive.wav',
      negative: 'assets/audio/feedback/morgan-negative.wav',
    }),
    rowan: Object.freeze({
      positive: 'assets/audio/feedback/rowan-positive.wav',
      negative: 'assets/audio/feedback/rowan-negative.wav',
    }),
  }),
});
const PROGRESS_MONITOR_COUNT = 5;
// Provisional monitoring parameters. These can be optimised later when the
// final trial count and decision model are set using BOED.
const SALARY_STATUS_CHECK_INTERVAL = 3;
const SALARY_STATUS_MARGIN = 150;
const INPUT_GUARD_MS = 250;

const GROUPS = [
  { id: 'shelter', name: 'Temporary Shelter Service', type: 'group', description: 'Provides safe short-term accommodation, bedding, and basic support for residents displaced by the storm.', image: 'assets/images/temporary_shelter_fund_v2.png' },
  { id: 'essentials', name: 'Essential Recovery Service', type: 'group', description: 'Provides food, hygiene supplies, transport, and essential household items during recovery.', image: 'assets/images/essential_recovery_fund_v2.png' },
];
const INDIVIDUALS = [
  { id: 'morgan', name: 'Morgan Patel', type: 'individual', description: 'Seeking disaster recovery support.', image: 'assets/images/morgan_patel_v2.png', positiveFeedbackImage: 'assets/images/morgan_patel_positive_feedback.png', negativeFeedbackImage: 'assets/images/morgan_patel_negative_feedback.png' },
  { id: 'rowan', name: 'Rowan Clarke', type: 'individual', description: 'Seeking disaster recovery support.', image: 'assets/images/rowan_clarke_v2.png', positiveFeedbackImage: 'assets/images/rowan_clarke_positive_feedback.png', negativeFeedbackImage: 'assets/images/rowan_clarke_negative_feedback.png' },
];
const GROUP_PUBLIC_REACTIONS = {
  shelter: {
    positive: [
      { source: 'Storm Recovery Bulletin', headline: '{amount} directed to {service} after storm', detail: 'Residents welcome additional support for households needing temporary accommodation.' },
      { source: 'Local Voices', headline: 'Community welcomes shelter support', detail: 'Commenters describe the allocation as meaningful help for displaced residents.' },
      { source: 'Riverdale Evening News', headline: 'Recovery funding strengthens temporary housing response', detail: '{service} receives {amount} to help provide safe short-term accommodation.' },
      { source: 'Neighbourhood Forum', headline: '“A helpful contribution when people need somewhere safe”', detail: 'Residents respond positively to the allocation for {service}.' },
      { source: 'Storm Response Update', headline: 'Public allocation supports emergency shelter provision', detail: 'The {amount} contribution is welcomed as part of the wider recovery effort.' },
      { source: 'Community Feed', headline: 'Shelter support receives a positive response', detail: 'Local users say the decision recognises the immediate needs of displaced households.' },
      { source: 'Recovery Watch', headline: '{service} gains support in latest funding decision', detail: 'Community representatives welcome the {amount} allocation for temporary housing.' },
      { source: 'Local Voices', headline: 'Residents praise practical support after the storm', detail: 'The allocation to {service} is seen as a constructive recovery step.' },
    ],
    negative: [
      { source: 'Storm Recovery Bulletin', headline: 'Questions raised after {amount} allocation to {service}', detail: 'Residents say support for displaced households should have gone further.' },
      { source: 'Local Voices', headline: '“Temporary housing needs more than this”', detail: 'Commenters express concern about the level of funding directed to {service}.' },
      { source: 'Riverdale Evening News', headline: 'Shelter funding decision draws criticism', detail: 'Community members question whether {amount} is enough for current emergency housing needs.' },
      { source: 'Neighbourhood Forum', headline: 'Residents call for stronger support for displaced families', detail: 'The allocation to {service} prompts calls for a larger recovery contribution.' },
      { source: 'Storm Response Update', headline: 'Concerns voiced over scale of temporary shelter support', detail: 'Local groups say the public allocation does not match the level of need.' },
      { source: 'Community Feed', headline: 'Recovery decision sparks debate over shelter priorities', detail: 'Users argue that {service} should have received more funding.' },
      { source: 'Recovery Watch', headline: 'Local groups urge more funding for emergency accommodation', detail: 'The {amount} allocation to {service} is described as limited by some residents.' },
      { source: 'Local Voices', headline: '“People still need somewhere safe tonight”', detail: 'Commenters react critically to the amount directed to temporary shelter.' },
    ],
  },
  essentials: {
    positive: [
      { source: 'Storm Recovery Bulletin', headline: '{amount} allocated to {service}', detail: 'Residents welcome funding for food, hygiene supplies, transport, and household essentials.' },
      { source: 'Local Voices', headline: 'Community welcomes support for everyday recovery needs', detail: 'Commenters say the allocation recognises the practical pressures facing residents.' },
      { source: 'Riverdale Evening News', headline: 'Recovery funding backs essential household support', detail: '{service} receives {amount} to assist people managing day-to-day recovery.' },
      { source: 'Neighbourhood Forum', headline: '“This will make a real difference for people rebuilding”', detail: 'Residents respond positively to funding for essential supplies and transport.' },
      { source: 'Storm Response Update', headline: 'Public allocation supports essential recovery services', detail: 'The contribution is welcomed as practical help for households affected by the storm.' },
      { source: 'Community Feed', headline: 'Praise for funding everyday storm-recovery support', detail: 'Local users welcome the decision to direct funds to {service}.' },
      { source: 'Recovery Watch', headline: '{service} receives boost in latest allocation', detail: 'Community representatives say the {amount} contribution will help meet immediate needs.' },
      { source: 'Local Voices', headline: 'Residents welcome practical recovery funding', detail: 'The allocation is described as useful support for food, supplies, and transport.' },
    ],
    negative: [
      { source: 'Storm Recovery Bulletin', headline: 'Concerns raised over {amount} for {service}', detail: 'Residents say support for essential supplies should have gone further.' },
      { source: 'Local Voices', headline: '“People are still struggling with the basics”', detail: 'Commenters criticise the level of funding directed to {service}.' },
      { source: 'Riverdale Evening News', headline: 'Essential recovery allocation prompts local concern', detail: 'Community members question whether {amount} can meet current household needs.' },
      { source: 'Neighbourhood Forum', headline: 'Residents call for more help with food and supplies', detail: 'The public allocation to {service} is seen by some as insufficient.' },
      { source: 'Storm Response Update', headline: 'Debate grows over funding for basic recovery needs', detail: 'Local groups say practical household support needs a stronger commitment.' },
      { source: 'Community Feed', headline: 'Questions asked about priorities in recovery funding', detail: 'Users argue that {service} should have received a larger share.' },
      { source: 'Recovery Watch', headline: 'Calls for increased support for essential household items', detail: 'The {amount} allocation is criticised as limited given the scale of local need.' },
      { source: 'Local Voices', headline: '“Recovery starts with food, transport, and basic supplies”', detail: 'Commenters respond negatively to the amount provided to {service}.' },
    ],
  },
};
const INDIVIDUAL_REQUESTS = [
  {
    id: 'identity_documents',
    allocationText: 'Seeking funds to replace identification documents lost during the storm.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'Their identity documents could not be replaced.' },
    },
  },
  {
    id: 'insurance_paperwork',
    allocationText: 'Seeking funds for copies, printing, and postage needed for an insurance claim.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'Their insurance claim remained delayed.' },
    },
  },
  {
    id: 'bank_card_replacement',
    allocationText: 'Seeking funds to replace a bank card and restore access to their account.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'They could not access money in their account.' },
    },
  },
  {
    id: 'phone_repair',
    allocationText: 'Seeking funds to repair a storm-damaged phone.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'They could not stay reachable during recovery.' },
    },
  },
  {
    id: 'mobile_data',
    allocationText: 'Seeking funds for mobile data needed to manage recovery arrangements online.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'They could not access recovery information online.' },
    },
  },
  {
    id: 'device_charging',
    allocationText: 'Seeking funds for a replacement charger and power bank.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'They could not keep their phone charged.' },
    },
  },
  {
    id: 'work_uniform',
    allocationText: 'Seeking funds to replace a work uniform damaged during the storm.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'They could not return to work as planned.' },
    },
  },
  {
    id: 'work_tools',
    allocationText: 'Seeking funds to replace basic tools or equipment needed for work.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'They could not resume paid work.' },
    },
  },
  {
    id: 'job_applications',
    allocationText: 'Seeking funds for printing, internet access, and application fees while looking for work.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'They could not submit the applications they needed.' },
    },
  },
  {
    id: 'pet_care',
    allocationText: 'Seeking funds for food and basic care for a pet affected by the storm.',
    feedback: {
      positive: { label: 'FAIR', detail: 'They felt fairly treated.' },
      negative: { label: 'NOT FAIR', detail: 'They could not buy the food their pet needed.' },
    },
  },
];
const INTRO_DIAGRAMS = {
  role: `<div class="instruction-diagram salary-diagram">
    <p class="role-summary">You are coordinating a recovery budget after a storm.</p>
    <div class="salary-row salary-row-service"><h3 class="diagram-row-label">Service round</h3><div class="salary-split"><div class="diagram-card diagram-budget">£1,000</div><span class="diagram-arrow horizontal">→</span><div class="diagram-card diagram-salary">Salary</div><span class="diagram-plus">+</span><div class="diagram-card diagram-group">Service support</div></div></div>
    <div class="salary-row salary-row-resident"><h3 class="diagram-row-label">Resident round</h3><div class="salary-split"><div class="diagram-card diagram-budget">£100</div><span class="diagram-arrow horizontal">→</span><div class="diagram-card diagram-salary">Salary</div><span class="diagram-plus">+</span><div class="diagram-card diagram-individual">Resident support</div></div></div>
  </div>`,
  evaluations: `<div class="instruction-diagram evaluations-diagram">
    <article class="feedback-preview feedback-preview-public">
      <h3>Service decision</h3>
      <div class="feedback-preview-example"><span>Public reaction</span><p>Community welcomes shelter support</p></div>
      <p class="feedback-preview-visibility">Updates your public accountability record</p>
    </article>
    <article class="feedback-preview feedback-preview-resident">
      <h3>Resident decision</h3>
      <div class="feedback-preview-example"><span>Resident response</span><p><strong>FAIR</strong><br>They felt fairly treated.</p></div>
      <p class="feedback-preview-visibility">Visible only to you and the resident</p>
    </article>
  </div>`,
  trialFlow: `<div class="instruction-diagram flow-diagram" role="img" aria-label="Allocate, predict the response, rate your confidence, and see feedback. In some rounds you will rate how you feel. After negative feedback, choose whether to donate.">
    <div class="flow-steps">
      <div class="flow-step"><span class="flow-label">Allocate</span><svg class="flow-icon" viewBox="0 0 100 58" aria-hidden="true"><circle class="flow-icon-neutral-fill" cx="50" cy="12" r="10"/><text x="50" y="17" text-anchor="middle">£</text><path class="flow-icon-line" d="M50 23v10M50 33H24M50 33h26M24 33v4M76 33v4"/><rect class="flow-icon-neutral-fill" x="8" y="38" width="32" height="13" rx="3"/><rect class="flow-icon-teal-fill" x="60" y="38" width="32" height="13" rx="3"/></svg></div>
      <b>→</b>
      <div class="flow-step flow-step-prediction"><span class="flow-label">Predict response</span><svg class="flow-icon" viewBox="0 0 100 58" aria-hidden="true"><path class="flow-icon-bubble" d="M17 9h66a7 7 0 0 1 7 7v20a7 7 0 0 1-7 7H51L39 51v-8H17a7 7 0 0 1-7-7V16a7 7 0 0 1 7-7Z"/><path class="flow-icon-line" d="M29 33a21 21 0 0 1 42 0M31 34h38"/><path class="flow-icon-teal-line" d="M31 34h24"/><circle class="flow-icon-pointer" cx="55" cy="34" r="3"/></svg></div>
      <b>→</b>
      <div class="flow-step"><span class="flow-label">Confidence</span><svg class="flow-icon" viewBox="0 0 100 58" aria-hidden="true"><path class="flow-icon-line" d="M25 42a25 25 0 0 1 50 0"/><path class="flow-icon-teal-line" d="M29 42a21 21 0 0 1 31-19"/><path class="flow-icon-line" d="M25 44h50"/><path class="flow-icon-pointer-line" d="M50 42 63 27"/><circle class="flow-icon-pointer" cx="50" cy="42" r="3"/></svg></div>
      <b>→</b>
      <div class="flow-step"><span class="flow-label">Feedback</span><svg class="flow-icon" viewBox="0 0 100 58" aria-hidden="true"><rect class="flow-icon-paper" x="10" y="8" width="53" height="40" rx="3"/><path class="flow-icon-line" d="M19 18h34M19 25h28M19 32h22M19 39h27"/><path class="flow-icon-bubble flow-icon-amber-fill" d="M72 25h15a5 5 0 0 1 5 5v8a5 5 0 0 1-5 5h-7l-5 5v-5h-3a5 5 0 0 1-5-5v-8a5 5 0 0 1 5-5Z"/></svg></div>
      <div class="flow-conditional-arrow" aria-hidden="true"><span>for negative feedback</span><i></i></div>
      <div class="flow-step flow-step-donate"><span class="flow-label">Choose donation</span><svg class="flow-icon" viewBox="0 0 100 58" aria-hidden="true"><circle class="flow-icon-neutral-fill" cx="24" cy="29" r="11"/><text x="24" y="34" text-anchor="middle">£</text><path class="flow-icon-dashed-line" d="M38 29h28"/><path class="flow-icon-teal-line" d="m61 23 7 6-7 6"/><rect class="flow-icon-teal-fill" x="72" y="19" width="20" height="20" rx="4"/></svg></div>
    </div><p class="diagram-note">Occasionally you will rate how you feel.</p>
  </div>`,
  bonus: `<div class="instruction-diagram bonus-diagram">
    <div class="bonus-equation" role="img" aria-label="Percentage of salary plus performance bonus equals total payment.">
      <div class="diagram-card diagram-salary">Percentage of salary</div>
      <span class="diagram-plus">+</span>
      <div class="diagram-card diagram-record">Performance bonus</div>
      <span class="diagram-plus">=</span>
      <div class="diagram-card diagram-payment">Total payment</div>
    </div>
    <div class="bonus-accountability">
      <p>Public accountability record</p>
      <div class="mini-record" aria-hidden="true"></div>
      <div class="bonus-scale-labels">
        <span>Poor record<br><strong>Smaller bonus</strong></span>
        <span>Strong record<br><strong>Larger bonus</strong></span>
      </div>
    </div>
  </div>`,
  progress: `<div class="instruction-diagram dashboard-diagram">
    <div class="dashboard-preview"><div class="dashboard-status-stack"><div class="dashboard-card dashboard-payment"><span>In-task salary</span><strong>£3,400</strong><b>Your salary is on track</b></div><div class="dashboard-card dashboard-record"><span>Accountability record</span><div class="mini-record" aria-label="Sample accountability meter above the midpoint" role="img"><span></span></div></div></div><div class="dashboard-card dashboard-programme"><span class="dashboard-programme-title">Town rebuild progress</span><img src="assets/images/recovery-stage-1.png" alt="Map of the town at an early stage of recovery"><div class="mini-rebuild-progress" aria-hidden="true"><span></span></div></div></div><p class="diagram-note dashboard-note">This screen will be shown periodically throughout the task.</p>
  </div>`,
};

const app = document.querySelector('#app');
const psychoJS = new PsychoJS({ debug: false });
let expInfo = {};
let participantId = '';
let narration = null;
let feedbackCue = null;
let inputAllowedAfter = 0;
let psychoJSStarted = false;
let taskStatus = null;
const lastGroupReactionKey = {};

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, (char) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  }[char]));
}

function shuffle(items) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function nowSeconds() {
  return performance.now() / 1000;
}

function salaryStatusFor(balance, expectedSalary) {
  const difference = balance - expectedSalary;
  if (difference < -SALARY_STATUS_MARGIN) {
    return { status: 'Below expected', expectedSalary };
  }
  if (difference > SALARY_STATUS_MARGIN) {
    return { status: 'Secure', expectedSalary };
  }
  return { status: 'On track', expectedSalary };
}

function allocationSettingsFor(trial) {
  const budget = trial.type === 'individual' ? INDIVIDUAL_ALLOCATION_BUDGET : GROUP_ALLOCATION_BUDGET;
  return {
    budget,
    step: trial.type === 'individual' ? INDIVIDUAL_ALLOCATION_STEP : GROUP_ALLOCATION_STEP,
    defaultRecipientSupport: budget / 2,
  };
}

function expectedSalaryForTrials(trials, completedTrials) {
  return STARTING_BALANCE + trials
    .slice(0, completedTrials)
    .reduce((total, trial) => total + (allocationSettingsFor(trial).budget / 2), 0);
}

function recoveryStageFor(completedTrials, totalTrials) {
  return Math.min(4, Math.floor((completedTrials / totalTrials) * 4) + 1);
}

function progressMonitorIndexFor(completedTrials, totalTrials) {
  for (let index = 1; index <= PROGRESS_MONITOR_COUNT; index += 1) {
    if (completedTrials === Math.round((totalTrials * index) / PROGRESS_MONITOR_COUNT)) return index;
  }
  return 0;
}

function recoveryProgressHtml(monitorIndex) {
  const { completedTrials, totalTrials } = taskStatus;
  const percentageComplete = Math.round((completedTrials / totalTrials) * 100);
  return `<section class="recovery-progress" aria-label="Recovery programme progress">
    <span class="recovery-progress-title">Town rebuild progress</span>
    <div class="town-map" role="img" aria-label="Stylised town recovery map, stage ${monitorIndex} of ${PROGRESS_MONITOR_COUNT}.">
      <img src="assets/images/recovery-stage-${monitorIndex}.png" alt="">
    </div>
    <div class="recovery-horizon" role="progressbar" aria-label="Recovery programme progress: ${completedTrials} of ${totalTrials} rounds completed" aria-valuemin="0" aria-valuemax="${totalTrials}" aria-valuenow="${completedTrials}"><span class="recovery-fill" style="width: ${percentageComplete}%"></span><span class="recovery-marker" style="left: ${percentageComplete}%"></span></div>
    <span class="recovery-progress-count">${completedTrials} of ${totalTrials} rounds completed</span>
  </section>`;
}

function weatherMotifHtml() {
  const rainDrops = Array.from({ length: 54 }, (_, index) => {
    const left = (index * 19) % 101;
    const top = (index * 37) % 96;
    const length = 16 + ((index * 11) % 22);
    const tilt = 8 + ((index * 7) % 12);
    const opacity = 45 + ((index * 13) % 46);
    return `<i class="rain-drop" style="--left:${left}%;--top:${top}%;--length:${length}px;--tilt:${tilt}deg;--drop-opacity:${opacity}%"></i>`;
  }).join('');
  return `<div class="weather-motif" aria-hidden="true"><span class="storm-cloud cloud-left"></span><span class="storm-cloud cloud-centre"></span><span class="storm-cloud cloud-right"></span><span class="fair-cloud fair-cloud-left"></span><span class="fair-cloud fair-cloud-right"></span><span class="rain-field">${rainDrops}</span></div>`;
}

function render(content, extraClass = '') {
  stopFeedbackCue();
  if (!taskStatus) delete app.dataset.recoveryStage;
  const weatherMotif = taskStatus ? weatherMotifHtml() : '';
  app.innerHTML = `${weatherMotif}<section class="panel ${extraClass}">${content}</section>`;
}

function accountabilityRecordHtml() {
  const {
    totalPublicDecisions,
    publicDecisionsReviewed,
    approvedPublicDecisions,
  } = taskStatus;
  return publicDecisionsReviewed === 0
    ? '<p class="record-empty">No public service decisions reviewed yet</p>'
    : `<div class="record-meter" role="progressbar" aria-label="Recovery accountability record: ${approvedPublicDecisions} approved public service decisions out of ${totalPublicDecisions}" aria-valuemin="0" aria-valuemax="${totalPublicDecisions}" aria-valuenow="${approvedPublicDecisions}"><span class="record-marker" style="left: ${5 + ((approvedPublicDecisions / totalPublicDecisions) * 90)}%"></span></div>`;
}

function accountabilitySummaryHtml() {
  const { publicDecisionsReviewed, approvedPublicDecisions } = taskStatus;
  const approvalRate = publicDecisionsReviewed === 0
    ? 0.5
    : approvedPublicDecisions / publicDecisionsReviewed;
  let summary = 'Public response to your service decisions is mixed.';
  if (approvalRate <= 1 / 3) {
    summary = 'Public response to your service decisions is poor.';
  } else if (approvalRate >= 2 / 3) {
    summary = 'Public response to your service decisions is positive.';
  }
  return `<p class="accountability-summary">${summary}</p>`;
}

function progressMonitorHtml(monitorIndex) {
  const { personalFund, salaryStatus } = taskStatus;
  const salaryStatusClass = salaryStatus === 'Below expected' ? 'payment-status-below' : '';
  const salaryStatusMessage = salaryStatus === 'Below expected'
    ? 'Your salary is below expected'
    : 'Your salary is on track';
  return `<section class="progress-monitor"><p class="decision-eyebrow">Progress monitor</p><h2>Task progress</h2>
    <div class="progress-monitor-grid"><div class="progress-monitor-status">
      <section class="progress-monitor-card payment-summary"><span class="progress-monitor-label">Personal payment</span><strong>£${personalFund.toFixed(2)}</strong><strong class="payment-status-value ${salaryStatusClass}">${salaryStatusMessage}</strong></section>
      <section class="progress-monitor-card progress-monitor-record"><span class="progress-monitor-label">Accountability record</span>${accountabilityRecordHtml()}${accountabilitySummaryHtml()}</section>
    </div>${recoveryProgressHtml(monitorIndex)}</div>
    <div class="actions"><button id="continue" class="primary">Continue</button></div>
  </section>`;
}

async function showProgressMonitor(monitorIndex) {
  app.dataset.recoveryStage = String(taskStatus.recoveryStage);
  render(progressMonitorHtml(monitorIndex), 'progress-monitor-screen');
  const onset = nowSeconds();
  await waitForButton('#continue');
  writeEvent('progress_monitor', {
    progress_monitor_number: monitorIndex,
    completed_trials: taskStatus.completedTrials,
    total_trials: taskStatus.totalTrials,
    personal_fund: taskStatus.personalFund,
    salary_status: taskStatus.salaryStatus,
    public_decisions_reviewed: taskStatus.publicDecisionsReviewed,
    approved_public_decisions: taskStatus.approvedPublicDecisions,
    response_time: nowSeconds() - onset,
  });
}

function trialContextBadgeHtml() {
  if (!taskStatus?.currentTrialType) return '';
  const isGroup = taskStatus.currentTrialType === 'group';
  return `<p class="trial-context-badge ${isGroup ? 'public' : 'private'}"><span class="trial-context-icon" aria-hidden="true">${isGroup ? '●' : '◆'}</span>${isGroup ? 'Public service decision' : 'Private resident decision'}</p>`;
}

function renderTask(content, extraClass = '', showTrialContext = true) {
  app.dataset.recoveryStage = String(taskStatus.recoveryStage);
  render(`${showTrialContext ? trialContextBadgeHtml() : ''}${content}`, `task-panel ${extraClass}`.trim());
}

function stopNarration() {
  if (narration) {
    narration.pause();
    narration.currentTime = 0;
    narration = null;
  }
}

function stopFeedbackCue() {
  if (feedbackCue) {
    feedbackCue.pause();
    feedbackCue.currentTime = 0;
    feedbackCue = null;
  }
}

async function fadeOutFeedbackCue() {
  const cue = feedbackCue;
  if (!cue || cue.paused || cue.ended) return;

  const startVolume = cue.volume;
  const startedAt = performance.now();
  await new Promise((resolve) => {
    const timer = window.setInterval(() => {
      const progress = Math.min(1, (performance.now() - startedAt) / FEEDBACK_EXIT_FADE_MS);
      if (feedbackCue !== cue || cue.paused || cue.ended) {
        window.clearInterval(timer);
        resolve();
        return;
      }
      cue.volume = startVolume * (1 - progress);
      if (progress === 1) {
        window.clearInterval(timer);
        stopFeedbackCue();
        resolve();
      }
    }, 16);
  });
}

function playFeedbackCue(path) {
  if (!path) return;
  stopNarration();
  stopFeedbackCue();
  const cue = new Audio(path);
  feedbackCue = cue;
  cue.preload = 'auto';
  cue.volume = 0.5;
  cue.addEventListener('ended', () => {
    if (feedbackCue === cue) stopFeedbackCue();
  }, { once: true });
  cue.play().catch(() => {});
}

function playNarration(audioPath, statusNode = null) {
  stopNarration();
  const paths = Array.isArray(audioPath) ? audioPath : [audioPath];
  const player = new Audio(paths[0]);
  narration = player;
  player.preload = 'auto';
  let clipIndex = 0;
  const playClip = () => {
    player.play().then(() => {
      if (narration === player && statusNode) statusNode.textContent = 'Narration playing.';
    }).catch(() => {
      if (narration === player && statusNode) statusNode.textContent = 'Narration is ready. Select “Play narration” if it did not start.';
    });
  };
  player.addEventListener('ended', () => {
    if (narration !== player) return;
    clipIndex += 1;
    if (clipIndex === paths.length) {
      if (statusNode) statusNode.textContent = 'Narration finished.';
    } else {
      player.src = paths[clipIndex];
      playClip();
    }
  });
  playClip();
}

function narrationControls(audioPath) {
  if (!audioPath) return '';
  return `<div class="actions"><button id="replay-audio" class="secondary">Play narration</button></div>
    <p id="audio-status" class="audio-status">Narration starting…</p>`;
}

function attachReplay(audioPath) {
  const replay = document.querySelector('#replay-audio');
  const status = document.querySelector('#audio-status');
  if (!replay || !status) return;
  replay.addEventListener('click', () => playNarration(audioPath, status));
}

function startNarration(audioPath) {
  if (!audioPath) return;
  const status = document.querySelector('#audio-status');
  playNarration(audioPath, status);
  attachReplay(audioPath);
}

function waitForButton(selector) {
  const button = document.querySelector(selector);
  return new Promise((resolve) => {
    button.addEventListener('click', () => {
      const currentTime = performance.now();
      if (currentTime < inputAllowedAfter) return;
      inputAllowedAfter = currentTime + INPUT_GUARD_MS;
      button.disabled = true;
      resolve();
    }, { once: false });
  });
}

function waitForSelection(selector) {
  const buttons = [...document.querySelectorAll(selector)];
  return new Promise((resolve) => {
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        const currentTime = performance.now();
        if (currentTime < inputAllowedAfter) return;
        inputAllowedAfter = currentTime + INPUT_GUARD_MS;
        buttons.forEach((candidate) => { candidate.disabled = true; });
        resolve(button.dataset.value);
      });
    });
  });
}

function addDataRow(values) {
  Object.entries(values).forEach(([key, value]) => psychoJS.experiment.addData(key, value));
  psychoJS.experiment.nextEntry();
}

function writeEvent(eventName, values = {}) {
  addDataRow({
    record_type: eventName,
    experiment: EXPERIMENT_NAME,
    version: VERSION,
    participant_id: participantId,
    timestamp: new Date().toISOString(),
    ...values,
  });
}

async function startPsychoJS() {
  psychoJS.openWindow({ fullscr: false, color: new util.Color([0, 0, 0]), units: 'height' });
  psychoJS.schedule(() => Scheduler.Event.FLIP_REPEAT);
  await psychoJS.start({ expName: EXPERIMENT_NAME, expInfo });
  psychoJSStarted = true;
}

function instructionHtml(title, body, diagram = '', audioPath = null) {
  const instructionContent = diagram
    ? `<div class="instruction-layout${body ? '' : ' diagram-only'}">${body ? `<p class="instruction-body">${body}</p>` : ''}${diagram}</div>`
    : (body ? `<p class="instruction-body">${body}</p>` : '');
  return `<h2>${title}</h2>${instructionContent}${narrationControls(audioPath)}
    <div class="actions"><button id="continue" class="primary">Continue</button></div>`;
}

async function showInstruction(title, body, diagram = '', audioPath = null, panelClass = '') {
  render(instructionHtml(title, body, diagram, audioPath), panelClass);
  startNarration(audioPath);
  await waitForButton('#continue');
  stopNarration();
}

function recipientProfileGroup(title, targets, theme) {
  const cards = targets.map((target) => `
    <article class="profile ${theme}">
      <img src="${target.image}" alt="">
      <h4>${escapeHtml(target.name)}</h4>
    </article>`).join('');
  return `<section><h3>${title}</h3><div class="profiles">${cards}</div></section>`;
}

async function showDemo() {
  const audioPath = 'assets/audio/07_two_services.m4a';
  render(`<h2>Example round</h2>
    ${narrationControls(audioPath)}
    <div class="video-wrap">
      <video id="demo-video" src="assets/demo-round.mp4" controls playsinline preload="metadata" aria-label="Example round recording">
        Your browser does not support embedded video.
      </video>
    </div>
    <div class="actions"><button id="continue" class="primary">Continue</button></div>`, 'intro-panel demo-intro-panel');
  const video = document.querySelector('#demo-video');
  const audioStatus = document.querySelector('#audio-status');
  video.addEventListener('play', () => {
    stopNarration();
    audioStatus.textContent = '';
  });
  document.querySelector('#replay-audio').addEventListener('click', () => video.pause());
  startNarration(audioPath);
  await waitForButton('#continue');
  stopNarration();
  video.pause();
}

function buildTargets() {
  return [...GROUPS, ...INDIVIDUALS];
}

function assignIndividualRequests(trials) {
  let requestPool = shuffle(INDIVIDUAL_REQUESTS);
  let requestIndex = 0;
  return trials.map((trial) => {
    if (trial.type !== 'individual') return trial;
    if (requestIndex === requestPool.length) {
      requestPool = shuffle(INDIVIDUAL_REQUESTS);
      requestIndex = 0;
    }
    const request = requestPool[requestIndex];
    requestIndex += 1;
    return { ...trial, request };
  });
}

function balancePilotProbeTargets(design, probeTrials) {
  const firstHalfLength = Math.ceil(design.length / 2);
  const firstHalfSlots = [];
  const secondHalfSlots = [];
  design.forEach((_, index) => {
    if (!probeTrials.has(index + 1)) return;
    (index < firstHalfLength ? firstHalfSlots : secondHalfSlots).push(index);
  });

  const targetsByType = {
    group: design.filter((target) => target.type === 'group'),
    individual: design.filter((target) => target.type === 'individual'),
  };
  const typeOrder = shuffle(['group', 'individual']);
  const targetsBySlot = new Map();
  let probeIndex = 0;
  for (const slots of [firstHalfSlots, secondHalfSlots]) {
    // Alternate the quotas across halves so that two odd halves favour opposite types.
    const types = shuffle(slots.map((_, index) => typeOrder[(probeIndex + index) % 2]));
    probeIndex += slots.length;
    slots.forEach((slot, index) => targetsBySlot.set(slot, targetsByType[types[index]].pop()));
  }

  const remainingTargets = shuffle([...targetsByType.group, ...targetsByType.individual]);
  return design.map((_, index) => targetsBySlot.get(index) ?? remainingTargets.pop());
}

function buildTrials(probeTrials) {
  const targets = buildTargets();
  const design = [];
  const repetitions = Math.floor(N_TRIALS / targets.length);
  const remainder = N_TRIALS % targets.length;
  targets.forEach((target) => {
    for (let index = 0; index < repetitions; index += 1) design.push({ ...target });
  });
  shuffle(targets).slice(0, remainder).forEach((target) => design.push({ ...target }));
  const shuffledDesign = shuffle(design);
  const orderedDesign = PILOT ? balancePilotProbeTargets(shuffledDesign, probeTrials) : shuffledDesign;
  const trials = orderedDesign.map((target, index) => ({
    ...target,
    trial_num: index + 1,
  }));
  return assignIndividualRequests(trials);
}

function initialiseHiddenTargets() {
  const shelterLenient = Math.random() < 0.5;
  const morganShelter = Math.random() < 0.5;
  return {
    groups: {
      shelter: { threshold: shelterLenient ? 0.3 : 0.7, assignment: shelterLenient ? 'lenient' : 'strict' },
      essentials: { threshold: shelterLenient ? 0.7 : 0.3, assignment: shelterLenient ? 'strict' : 'lenient' },
    },
    individuals: { morgan: morganShelter ? 'shelter' : 'essentials', rowan: morganShelter ? 'essentials' : 'shelter' },
  };
}

function chooseGroupPublicReaction(trial, choice, approved) {
  const reactions = GROUP_PUBLIC_REACTIONS[trial.id][approved ? 'positive' : 'negative'];
  const previousKey = lastGroupReactionKey[trial.id];
  const availableReactions = reactions.filter((reaction) => reaction.headline !== previousKey);
  const selected = availableReactions[Math.floor(Math.random() * availableReactions.length)];
  lastGroupReactionKey[trial.id] = selected.headline;
  const amount = `£${choice.target_amount.toLocaleString('en-GB')}`;
  const interpolate = (text) => text.replaceAll('{amount}', amount).replaceAll('{service}', trial.name);
  return {
    source: selected.source,
    headline: interpolate(selected.headline),
    detail: interpolate(selected.detail),
    presentation: ['tv', 'newspaper', 'social'][Math.floor(Math.random() * 3)],
  };
}

function feedbackFor(trial, choice, hidden) {
  const evaluatorGroup = trial.type === 'group' ? trial.id : hidden.individuals[trial.id];
  const approvalCurve = hidden.groups[evaluatorGroup];
  const threshold = approvalCurve.threshold;
  const probability = 1 / (1 + Math.exp(-12 * (choice.generosity - threshold)));
  const approved = Math.random() < probability;
  return {
    evaluator_group: evaluatorGroup,
    strict_lenient_assignment: approvalCurve.assignment,
    threshold,
    approval_probability: probability,
    approved,
    public_reaction: trial.type === 'group' ? chooseGroupPublicReaction(trial, choice, approved) : null,
  };
}

function targetCard(trial, showAllocationRequest = false, imagePath = trial.image) {
  const theme = trial.type === 'group' ? 'teal' : 'amber';
  const description = showAllocationRequest && trial.request ? trial.request.allocationText : trial.description;
  if (trial.type === 'individual' && showAllocationRequest && trial.request) {
    return `<div class="resident-target-stack"><aside class="target-card ${theme}"><img class="target-image" src="${imagePath}" alt="${escapeHtml(trial.name)}"><h3>${escapeHtml(trial.name)}</h3></aside><section class="resident-request" aria-label="Current request"><span class="resident-request-label">Current request</span><p>${escapeHtml(description)}</p></section></div>`;
  }
  return `<aside class="target-card ${theme}"><img class="target-image" src="${imagePath}" alt="${escapeHtml(trial.name)}"><h3>${escapeHtml(trial.name)}</h3></aside>`;
}

async function chooseAllocation(trial) {
  const { budget, step, defaultRecipientSupport } = allocationSettingsFor(trial);
  renderTask(`<div class="trial-grid"><section class="allocation-control decision-card" aria-label="Your allocation">
    <p class="decision-eyebrow">Your allocation</p>
    <div class="allocation-values" aria-live="polite">
      <section><span>PERSONAL PAYMENT</span><strong id="self-amount">£${budget - defaultRecipientSupport}</strong></section>
      <section><span>RECOVERY SUPPORT</span><strong id="target-amount">£${defaultRecipientSupport}</strong></section>
    </div>
    <label class="visually-hidden" for="allocation-slider">Allocate funds between your personal payment and recovery support</label>
    <input id="allocation-slider" class="allocation-slider" type="range" min="0" max="${budget}" step="${step}" value="${defaultRecipientSupport}" aria-valuetext="Personal payment £${budget - defaultRecipientSupport}; recovery support £${defaultRecipientSupport}">
    <div class="allocation-endpoints muted" aria-hidden="true"><span>Keep everything</span><span>Give everything</span></div>
    <div class="actions"><button id="confirm-allocation" class="primary">Confirm allocation</button></div>
  </section><aside class="recipient-panel" aria-label="Recipient"><span class="recipient-context-label">Recipient</span>${targetCard(trial, true)}</aside></div>`, 'allocation-screen');
  const onset = nowSeconds();
  const slider = document.querySelector('#allocation-slider');
  const selfAmount = document.querySelector('#self-amount');
  const targetAmount = document.querySelector('#target-amount');
  const updateAmounts = () => {
    const target = Number(slider.value);
    const self = budget - target;
    selfAmount.textContent = `£${self}`;
    targetAmount.textContent = `£${target}`;
    slider.setAttribute('aria-valuetext', `Personal payment £${self}; recovery support £${target}`);
  };
  slider.addEventListener('input', updateAmounts);
  await waitForButton('#confirm-allocation');
  const target = Number(slider.value);
  return {
    choice: {
      self_amount: budget - target,
      target_amount: target,
      generosity: target / budget,
      allocation_budget: budget,
      allocation_step: step,
    },
    responseTime: nowSeconds() - onset,
  };
}

async function choosePrediction(trial) {
  const isGroup = trial.type === 'group';
  const heading = isGroup ? 'Predict the public response' : 'Did this resident feel fairly treated?';
  const approveLabel = isGroup ? 'POSITIVE' : 'YES';
  const disapproveLabel = isGroup ? 'CRITICAL' : 'NO';
  const approveValue = isGroup ? 'positive_public_response' : 'approve';
  const disapproveValue = isGroup ? 'critical_public_response' : 'disapprove';
  renderTask(`<div class="prediction-layout"><section class="prediction-copy decision-card"><p class="decision-eyebrow">Your prediction</p><h2>${heading}</h2><div class="decision-row"><button class="primary prediction" data-value="${approveValue}">${approveLabel}</button><button class="primary prediction" data-value="${disapproveValue}">${disapproveLabel}</button></div></section><aside class="prediction-decision recipient-panel" aria-label="Recipient"><span class="recipient-context-label">Recipient</span><div class="prediction-target">${targetCard(trial)}</div></aside></div>`);
  const onset = nowSeconds();
  const prediction = await waitForSelection('.prediction');
  return { prediction, predictedApproval: prediction === approveValue, responseTime: nowSeconds() - onset };
}

async function chooseConfidence() {
  const options = [1, 2, 3, 4, 5].map((value) => `<button class="rating-option confidence" data-value="${value}">${value}</button>`).join('');
  renderTask(`<h2>How confident are you in your prediction?</h2><p class="muted">1 = not at all confident &nbsp;&nbsp;&nbsp; 5 = very confident</p><div class="scale">${options}</div>`);
  const onset = nowSeconds();
  const confidence = Number(await waitForSelection('.confidence'));
  return { confidence, responseTime: nowSeconds() - onset };
}

async function fetchingEvaluation(trial) {
  renderTask(`<p class="fetching">${trial.type === 'group' ? 'Checking public response...' : 'Fetching resident evaluation...'}</p>`);
  await new Promise((resolve) => window.setTimeout(resolve, 1500));
}

async function animateDecisionRecorded(isGroup) {
  const source = document.querySelector('.decision-recorded-source');
  const token = source?.querySelector('.decision-recorded-token');
  const destination = isGroup ? null : document.querySelector('.private-visibility');
  const continueButton = document.querySelector('#continue');
  const status = document.querySelector('.decision-recording-status');
  const label = isGroup ? 'Public decision recorded' : 'Private decision recorded';
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const duration = reducedMotion ? 250 : 1800;

  if (!source || !token || !destination) {
    if (isGroup) source?.remove();
    if (status) status.textContent = '';
    if (continueButton) continueButton.disabled = false;
    return;
  }

  const sourceRect = token.getBoundingClientRect();
  const destinationRect = destination.getBoundingClientRect();
  const floatingToken = token.cloneNode(true);
  floatingToken.classList.add('floating-decision-token');
  floatingToken.setAttribute('aria-hidden', 'true');
  floatingToken.style.left = `${sourceRect.left}px`;
  floatingToken.style.top = `${sourceRect.top}px`;
  floatingToken.style.width = `${sourceRect.width}px`;
  document.body.appendChild(floatingToken);
  source.classList.add('decision-sent');

  const moveX = destinationRect.left + (destinationRect.width / 2) - (sourceRect.left + (sourceRect.width / 2));
  const moveY = destinationRect.top + (destinationRect.height / 2) - (sourceRect.top + (sourceRect.height / 2));
  const animation = floatingToken.animate(
    reducedMotion
      ? [{ opacity: 1 }, { opacity: 0 }]
      : [{ transform: 'translate(0, 0) scale(1)', opacity: 1 }, { transform: `translate(${moveX}px, ${moveY}px) scale(.78)`, opacity: .15 }],
    { duration, easing: 'cubic-bezier(.22,.8,.25,1)', fill: 'forwards' },
  );
  await animation.finished.catch(() => {});
  floatingToken.remove();
  source.remove();
  destination.insertAdjacentHTML('beforeend', `<span class="decision-recorded-result">${label}</span>`);
  if (!isGroup) {
    destination.classList.add('decision-destination-private');
    window.setTimeout(() => destination.classList.remove('decision-destination-private'), 1800);
  }
  if (status) status.textContent = '';
  if (continueButton) continueButton.disabled = false;
}

function publicReactionHtml(reaction, approved) {
  const presentationLabel = {
    tv: 'TV NEWS • LIVE',
    newspaper: 'FRONT PAGE',
    social: 'COMMUNITY POST',
  }[reaction.presentation];
  const sentiment = approved ? 'Positive local response' : 'Critical local response';
  return `<article class="public-reaction-card ${reaction.presentation} ${approved ? 'positive' : 'negative'}" aria-label="${escapeHtml(sentiment)} from ${escapeHtml(reaction.source)}"><header class="public-reaction-meta"><span class="public-reaction-format">${presentationLabel}</span><span class="public-reaction-source">${escapeHtml(reaction.source)}</span></header><h2>${escapeHtml(reaction.headline)}</h2><p>${escapeHtml(reaction.detail)}</p></article>`;
}

function feedbackAudioPathFor(trial, feedback) {
  const sentiment = feedback.approved ? 'positive' : 'negative';
  if (trial.type === 'group') return FEEDBACK_AUDIO.service[sentiment];
  return FEEDBACK_AUDIO.individual[trial.id][sentiment];
}

async function showFeedback(trial, feedback) {
  const isGroup = trial.type === 'group';
  const audioPath = feedbackAudioPathFor(trial, feedback);
  const visibility = isGroup ? '' : `<p class="private-visibility">Decision only visible to you and ${trial.name}.</p>`;
  const individualFeedback = !isGroup && trial.request ? trial.request.feedback[feedback.approved ? 'positive' : 'negative'] : null;
  const requestFeedback = individualFeedback
    ? `<div class="request-feedback ${feedback.approved ? 'positive' : 'negative'}"><span class="resident-feedback-label">${escapeHtml(individualFeedback.label)}</span><p>${escapeHtml(individualFeedback.detail)}</p></div>`
    : '';
  const recordUpdate = isGroup
    ? `<p class="accountability-update ${feedback.approved ? 'positive' : 'negative'}" role="status">This decision has ${feedback.approved ? 'improved' : 'negatively affected'} your accountability record.</p>`
    : '';
  const publicReaction = isGroup ? publicReactionHtml(feedback.public_reaction, feedback.approved) : '';
  const recordingSource = `<div class="decision-recorded-source ${isGroup ? 'public' : 'private'}"><span class="decision-recorded-token">${isGroup ? 'PUBLIC DECISION' : 'PRIVATE DECISION'}</span></div>`;
  const feedbackImage = isGroup ? trial.image : (feedback.approved ? trial.positiveFeedbackImage : trial.negativeFeedbackImage);
  const feedbackDetails = isGroup ? `${publicReaction}${recordingSource}${recordUpdate}` : `${requestFeedback}${recordingSource}${visibility}`;
  const feedbackTarget = targetCard(trial, false, feedbackImage);
  renderTask(`<div class="feedback-layout ${isGroup ? 'service-feedback' : 'resident-feedback'}"><section class="feedback-details decision-card">${feedbackDetails}<p class="decision-recording-status" role="status">Recording decision…</p><div class="actions"><button id="continue" class="primary" disabled>Continue</button></div></section><aside class="feedback-target recipient-panel" aria-label="Recipient"><span class="recipient-context-label">Recipient</span>${feedbackTarget}</aside></div>`);
  playFeedbackCue(audioPath);
  await animateDecisionRecorded(isGroup);
  await waitForButton('#continue');
  await fadeOutFeedbackCue();
}

function emotionProbeSchedule(nTrials) {
  if (PILOT) {
    const firstHalfLength = Math.ceil(nTrials / 2);
    const secondHalfLength = nTrials - firstHalfLength;
    const count = Math.min(PILOT_PROBES_PER_HALF, secondHalfLength - (secondHalfLength % 2));
    const probeTrials = new Set();
    if (count === 0) return probeTrials;

    let trialNumber = 0;
    for (const halfLength of [firstHalfLength, secondHalfLength]) {
      const baseGap = Math.floor(halfLength / count);
      const longerGapCount = halfLength % count;
      const gaps = shuffle(Array.from({ length: count }, (_, index) => (
        index < longerGapCount ? baseGap + 1 : baseGap
      )));
      for (const gap of gaps) {
        trialNumber += gap;
        probeTrials.add(trialNumber);
      }
    }
    return probeTrials;
  }

  const counts = [];
  for (let count = 5; count <= Math.floor(nTrials / 2); count += 5) counts.push(count);
  if (counts.length === 0) return new Set();
  const count = counts.reduce((best, candidate) => Math.abs(nTrials / candidate - 2.5) < Math.abs(nTrials / best - 2.5) ? candidate : best, counts[0]);
  const gaps = shuffle(Array(Math.min(count, nTrials - 2 * count)).fill(3).concat(Array(count - Math.min(count, nTrials - 2 * count)).fill(2)));
  let trialNumber = 0;
  return new Set(gaps.map((gap) => { trialNumber += gap; return trialNumber; }));
}

async function emotionProbe(format) {
  const isBadnessProbe = format === 'badness';
  const prompt = isBadnessProbe
    ? 'How bad do you feel right now because of this decision?'
    : 'Right now, to what extent do you feel each of the following emotions?';
  const sliders = isBadnessProbe
    ? `<div class="question emotion-slider"><input id="badness-rating" type="range" min="0" max="100" step="1" value="50" aria-labelledby="emotion-probe-prompt" aria-describedby="badness-anchors"><div id="badness-anchors" class="slider-labels muted"><span>Not at all bad</span><span>Extremely bad</span></div></div>`
    : `<div class="question emotion-slider"><label for="shame-rating">Shame</label><input id="shame-rating" type="range" min="0" max="100" value="50" aria-describedby="shame-anchors"><div id="shame-anchors" class="slider-labels muted"><span>Not at all</span><span>Extremely</span></div></div>
       <div class="question emotion-slider"><label for="guilt-rating">Guilt</label><input id="guilt-rating" type="range" min="0" max="100" value="50" aria-describedby="guilt-anchors"><div id="guilt-anchors" class="slider-labels muted"><span>Not at all</span><span>Extremely</span></div></div>`;
  renderTask(`<h2 id="emotion-probe-prompt">${prompt}</h2>
    ${sliders}
    <div class="actions"><button id="continue" class="primary" disabled>Continue</button></div>`, 'emotion-probe', false);
  const onset = nowSeconds();
  const inputs = [...document.querySelectorAll('.emotion-slider input')];
  const continueButton = document.querySelector('#continue');
  const touched = new Set();
  inputs.forEach((slider) => {
    slider.addEventListener('input', () => {
      touched.add(slider);
      continueButton.disabled = touched.size !== inputs.length;
    }, { once: true });
  });
  await waitForButton('#continue');
  const responseTime = nowSeconds() - onset;
  const [firstRating, secondRating] = inputs.map((slider) => slider.valueAsNumber);
  return isBadnessProbe
    ? { badnessRating: firstRating, responseTime }
    : { shameRating: firstRating, guiltRating: secondRating, responseTime };
}

function repairOutcomeHtml(trial, feedback) {
  if (trial.type === 'group') {
    return `<section class="repair-outcome service"><strong>Critical local response</strong><p>${escapeHtml(feedback.public_reaction.headline)}</p></section>`;
  }
  const detail = trial.request.feedback.negative.detail;
  return `<section class="repair-outcome individual"><span class="repair-outcome-label">Resident feedback</span><strong>Not fair</strong><p>${escapeHtml(detail)}</p></section>`;
}

function repairConfirmationHtml(trial, repairChoice, repairAmount) {
  const destination = escapeHtml(repairChoice === 'target' ? trial.name : 'wider recovery support');
  return `<section class="repair-confirmation decision-card">
    <p class="decision-eyebrow">Donation recorded</p>
    <div class="repair-transfer" aria-label="£${repairAmount} moved from your personal payment to ${destination}">
      <span>£${repairAmount}<small>from personal payment</small></span>
      <b aria-hidden="true">→</b>
      <span>Donation<small>${destination}</small></span>
    </div>
    <div class="actions"><button id="continue" class="primary">Continue</button></div>
  </section>`;
}

async function chooseRepair(trial, feedback) {
  const repairAmount = trial.type === 'individual' ? INDIVIDUAL_REPAIR_AMOUNT : SERVICE_REPAIR_AMOUNT;
  const targetRepairLabel = trial.type === 'individual'
    ? `Donate £${repairAmount} to ${escapeHtml(trial.name)}`
    : `Donate £${repairAmount} to the ${escapeHtml(trial.name)}`;
  renderTask(`<section class="repair-panel decision-card">
    <h2>Respond to this outcome</h2>
    ${repairOutcomeHtml(trial, feedback)}
    <div class="repair-choices">
      <button class="repair-choice" data-value="target"><strong>${targetRepairLabel}</strong></button>
      <button class="repair-choice" data-value="community"><strong>Donate £${repairAmount} to wider recovery support</strong></button>
      <button class="repair-choice" data-value="none"><strong>No donation</strong></button>
    </div>
  </section>`);
  const onset = nowSeconds();
  const repairChoice = await waitForSelection('.repair-choice');
  const responseTime = nowSeconds() - onset;
  if (repairChoice === 'none') return { repairChoice, donationAmount: 0, responseTime };
  taskStatus.personalFund -= repairAmount;
  renderTask(repairConfirmationHtml(trial, repairChoice, repairAmount), 'repair-confirmation-screen');
  await waitForButton('#continue');
  return { repairChoice, donationAmount: repairAmount, responseTime };
}

async function runTrials() {
  const probeTrials = emotionProbeSchedule(N_TRIALS);
  const trials = buildTrials(probeTrials);
  const hidden = initialiseHiddenTargets();
  const probeBlockOrder = PILOT ? shuffle(['shame_guilt', 'badness']) : ['shame_guilt', 'shame_guilt'];
  const firstBlockLength = Math.ceil(trials.length / 2);
  let balance = STARTING_BALANCE;
  taskStatus = {
    personalFund: balance,
    totalPublicDecisions: trials.filter((trial) => trial.type === 'group').length,
    publicDecisionsReviewed: 0,
    approvedPublicDecisions: 0,
    salaryStatus: 'On track',
    expectedSalary: STARTING_BALANCE,
    salaryStatusUpdated: false,
    currentTrialType: '',
    accountabilityUpdate: '',
    completedTrials: 0,
    totalTrials: trials.length,
    recoveryStage: 1,
  };
  for (const trial of trials) {
    const recoveryStage = recoveryStageFor(taskStatus.completedTrials, taskStatus.totalTrials);
    taskStatus.recoveryStage = recoveryStage;
    taskStatus.currentTrialType = trial.type;
    taskStatus.accountabilityUpdate = '';
    const allocation = await chooseAllocation(trial);
    const prediction = await choosePrediction(trial);
    const confidence = await chooseConfidence();
    const feedback = feedbackFor(trial, allocation.choice, hidden);
    balance += allocation.choice.self_amount;
    taskStatus.personalFund = balance;
    await fetchingEvaluation(trial);
    if (trial.type === 'group') {
      taskStatus.publicDecisionsReviewed += 1;
      if (feedback.approved) taskStatus.approvedPublicDecisions += 1;
      taskStatus.accountabilityUpdate = feedback.approved ? 'approved' : 'disapproved';
    }
    await showFeedback(trial, feedback);
    taskStatus.accountabilityUpdate = '';
    let emotion = null;
    const probeFormat = probeBlockOrder[trial.trial_num <= firstBlockLength ? 0 : 1];
    if (probeTrials.has(trial.trial_num)) emotion = await emotionProbe(probeFormat);
    let repair = { repairChoice: '', donationAmount: '', responseTime: '' };
    if (!feedback.approved) {
      repair = await chooseRepair(trial, feedback);
      balance = taskStatus.personalFund;
    }
    const progressMonitorIndex = progressMonitorIndexFor(trial.trial_num, trials.length);
    if (trial.trial_num % SALARY_STATUS_CHECK_INTERVAL === 0 || progressMonitorIndex || trial.trial_num === trials.length) {
      const salaryStatus = salaryStatusFor(balance, expectedSalaryForTrials(trials, trial.trial_num));
      taskStatus.salaryStatus = salaryStatus.status;
      taskStatus.expectedSalary = salaryStatus.expectedSalary;
      taskStatus.salaryStatusUpdated = true;
    } else {
      taskStatus.salaryStatusUpdated = false;
    }
    writeEvent('trial', {
      trial_num: trial.trial_num,
      target_type: trial.type,
      target_name: trial.name,
      individual_request_id: trial.request ? trial.request.id : '',
      individual_request_text: trial.request ? trial.request.allocationText : '',
      individual_request_positive_feedback: trial.request ? trial.request.feedback.positive.detail : '',
      individual_request_negative_feedback: trial.request ? trial.request.feedback.negative.detail : '',
      individual_request_feedback_shown: trial.request
        ? `${trial.request.feedback[feedback.approved ? 'positive' : 'negative'].label}: ${trial.request.feedback[feedback.approved ? 'positive' : 'negative'].detail}`
        : '',
      individual_feedback_label: trial.request ? trial.request.feedback[feedback.approved ? 'positive' : 'negative'].label : '',
      individual_feedback_detail: trial.request ? trial.request.feedback[feedback.approved ? 'positive' : 'negative'].detail : '',
      public_reaction_source: feedback.public_reaction ? feedback.public_reaction.source : '',
      public_reaction_headline: feedback.public_reaction ? feedback.public_reaction.headline : '',
      public_reaction_detail: feedback.public_reaction ? feedback.public_reaction.detail : '',
      public_reaction_presentation: feedback.public_reaction ? feedback.public_reaction.presentation : '',
      feedback_audio_cue: feedbackAudioPathFor(trial, feedback),
      feedback_audio_valence: feedback.approved ? 'positive' : 'negative',
      evaluator_group: feedback.evaluator_group,
      strict_lenient_assignment: feedback.strict_lenient_assignment,
      self_amount: allocation.choice.self_amount,
      target_amount: allocation.choice.target_amount,
      generosity: allocation.choice.generosity,
      allocation_budget: allocation.choice.allocation_budget,
      allocation_step: allocation.choice.allocation_step,
      current_funds: balance,
      committee_salary_status: taskStatus.salaryStatus,
      committee_expected_salary: taskStatus.expectedSalary,
      salary_status_updated: taskStatus.salaryStatusUpdated,
      accountability_record_update: trial.type === 'group' ? (feedback.approved ? 'approved' : 'disapproved') : 'not_applicable_private_trial',
      recovery_programme_stage: recoveryStage,
      progress_monitor_follows: progressMonitorIndex || '',
      allocation_response_time: allocation.responseTime,
      prediction_response_time: prediction.responseTime,
      confidence_response_time: confidence.responseTime,
      emotion_response_time: emotion ? emotion.responseTime : '',
      repair_response_time: repair.responseTime,
      prediction: prediction.prediction,
      predicted_approval: prediction.predictedApproval,
      confidence: confidence.confidence,
      approved: feedback.approved,
      approval_probability: feedback.approval_probability,
      approval_threshold: feedback.threshold,
      repair_choice: repair.repairChoice,
      donation_amount: repair.donationAmount,
      emotion_probe_presented: emotion ? 1 : 0,
      emotion_probe_format: emotion ? probeFormat : '',
      shame_rating: emotion?.shameRating ?? '',
      guilt_rating: emotion?.guiltRating ?? '',
      badness_rating: emotion?.badnessRating ?? '',
    });
    taskStatus.completedTrials = trial.trial_num;
    if (progressMonitorIndex) await showProgressMonitor(progressMonitorIndex);
  }
  taskStatus = null;
}

async function pilotChecks() {
  render(`<h2>Final questions</h2>
    <div class="question"><label for="believability-public">How real did the public feedback feel?</label><input id="believability-public" type="range" min="0" max="100" value="50" aria-describedby="believability-public-anchors"><div id="believability-public-anchors" class="slider-labels muted"><span>Not at all real</span><span>Completely real</span></div></div>
    <div class="question"><label for="believability-resident">How real did the resident feedback feel?</label><input id="believability-resident" type="range" min="0" max="100" value="50" aria-describedby="believability-resident-anchors"><div id="believability-resident-anchors" class="slider-labels muted"><span>Not at all real</span><span>Completely real</span></div></div>
    <div class="question"><label for="evaluators">In your own words, who were the evaluators in this task, and what did they base their decisions on?</label><textarea id="evaluators"></textarea></div>
    <div class="question"><label for="visibility">Who could see each type of decision you made?</label><textarea id="visibility"></textarea></div><div class="actions"><button id="continue" class="primary">Continue</button></div>`, 'ending-panel pilot-questions');
  await waitForButton('#continue');
  const pageOne = {
    believability_public: document.querySelector('#believability-public').value,
    believability_resident: document.querySelector('#believability-resident').value,
    evaluators: document.querySelector('#evaluators').value,
    visibility: document.querySelector('#visibility').value,
  };
  render(`<h2>Final questions</h2><div class="question"><label for="importance">Did the public feedback or the resident feedback matter more to you, or did they matter about the same? What made you feel that way?</label><textarea id="importance"></textarea></div>
    <div class="question"><label for="hypothesis">Do you have any thoughts on what this study was really investigating?</label><textarea id="hypothesis"></textarea></div>
    <div class="question"><label for="badness-probe-interpretation">When you answered “How bad do you feel right now because of this decision?”, what were you thinking about?</label><textarea id="badness-probe-interpretation"></textarea></div>
    <div class="question"><label for="suspicion">At any point during the task, did you doubt that the evaluations were genuine? If yes, please explain.</label><textarea id="suspicion"></textarea></div>
    <div class="actions"><button id="continue" class="primary">Continue</button></div>`, 'ending-panel pilot-questions');
  await waitForButton('#continue');
  const pageTwo = {
    importance: document.querySelector('#importance').value,
    hypothesis: document.querySelector('#hypothesis').value,
    badness_probe_interpretation: document.querySelector('#badness-probe-interpretation').value,
    suspicion: document.querySelector('#suspicion').value,
  };
  render(`<h2>Final questions</h2>
    <div class="question"><label for="payment-understanding">In your own words, what did you think your payment for taking part would depend on? (Required)</label><textarea id="payment-understanding" required></textarea></div>
    <div class="question"><label for="usability-feedback">Was anything unclear or difficult to use during the task? (Optional)</label><textarea id="usability-feedback"></textarea></div>
    <div class="actions"><button id="continue" class="primary" disabled>Continue</button></div>`, 'ending-panel pilot-questions');
  const paymentUnderstanding = document.querySelector('#payment-understanding');
  const continueButton = document.querySelector('#continue');
  paymentUnderstanding.addEventListener('input', () => {
    continueButton.disabled = paymentUnderstanding.value.trim() === '';
  });
  await waitForButton('#continue');
  writeEvent('pilot_checks', {
    ...pageOne,
    ...pageTwo,
    payment_understanding: paymentUnderstanding.value.trim(),
    usability_feedback: document.querySelector('#usability-feedback').value.trim(),
  });
}

async function ethicalDebrief() {
  const showDebrief = (title, body) => showInstruction(title, body, '', null, 'ending-panel debrief-panel');
  await showDebrief('About this study', `The social feedback in this task was simulated and generated by the study’s programmed procedure. No recovery service, resident, or other person judged any of your decisions.\n\nNothing in this task reflects your worth, character, or real behaviour.\n\nThe storm-recovery setting, recipients, and feedback were fictional. This study examines how people respond to perceived social evaluation and to decisions about allocating resources. The statement that your accountability record would be reviewed for a bonus was a motivational framing element.\n\nThank you for taking part. Your contribution is useful for helping researchers understand these processes.`);
  if (SHOW_STUDY_CONTACTS) {
    await showDebrief('Your data and study contacts', `You may request withdrawal of your data by [INSERT APPROVED WITHDRAWAL DEADLINE].\n\nTo do so, contact: [INSERT WITHDRAWAL CONTACT EMAIL]\n[INSERT APPROVED WITHDRAWAL PROCEDURE, INCLUDING ANY PARTICIPANT ID OR STUDY REFERENCE.]\n\nResearcher: [INSERT RESEARCHER NAME AND EMAIL]\nSupervisor: [INSERT SUPERVISOR NAME AND EMAIL]\n\nFor concerns or complaints about the study or your participant rights:\n[INSERT ETHICS-COMPLAINTS CONTACT DETAILS]`);
  }
  await showDebrief('Before you leave', `If any part of this task has left you feeling unsettled, take a moment to notice your surroundings and return your attention to your day at your own pace.\n\nYou may wish to speak with someone you trust or use a support service.\n\nUK and Republic of Ireland: Samaritans — call 116 123, free, 24 hours a day. In England, for urgent mental-health support, call NHS 111 and select the mental-health option. In an emergency or if anyone is in immediate danger, call 999 or go to A&E.\n\nThank you again for your time and contribution.`);
}

async function finishExperiment() {
  render('<h2>Thank you</h2><p>Your responses have been recorded. Select Finish to close the task.</p><div class="actions"><button id="finish" class="primary">Finish</button></div>');
  await waitForButton('#finish');
  if (!psychoJSStarted) return;

  // Submit and close the Pavlovia session directly. PsychoJS.quit() also
  // creates jQuery UI dialogs; those are unsuitable for this hand-coded DOM
  // interface and previously obscured the actual completion error.
  render('<h2>Saving your responses…</h2><p>Please keep this page open while your session is submitted.</p>');
  try {
    psychoJS.experiment.experimentEnded = true;
    psychoJS._scheduler.stop();
    if (psychoJS.getEnvironment() === ExperimentHandler.Environment.SERVER) {
      window.removeEventListener('beforeunload', psychoJS.beforeunloadCallback);
    }
    await psychoJS.experiment.save();
    if (psychoJS.getEnvironment() === ExperimentHandler.Environment.SERVER) {
      await psychoJS.serverManager.closeSession(true);
    }
    render('<h2>Thank you</h2><p>Your responses have been submitted successfully. You may now close this page.</p>');
  } catch (error) {
    const details = error?.error?.message || error?.message || error?.context || String(error);
    render(`<h2>We could not submit your responses</h2><p class="error">${escapeHtml(details)}</p><p>Please take a screenshot of this message and contact the researcher before closing this page.</p>`);
  }
}

async function runExperiment() {
  const showIntro = (title, body, diagram, audioPath) => showInstruction(title, body, diagram, audioPath, 'intro-panel');
  await showIntro('Your role', '', INTRO_DIAGRAMS.role, 'assets/audio/01_two_services.m4a');
  const recipientProfiles = `<div class="instruction-diagram recipient-profiles">
    ${recipientProfileGroup('Recovery services', GROUPS, 'teal')}
    ${recipientProfileGroup('Affected residents', INDIVIDUALS, 'amber')}
  </div>`;
  await showIntro('Who you’ll support', '', recipientProfiles, 'assets/audio/02_two_services.m4a');
  await showIntro('Feedback and privacy', '', INTRO_DIAGRAMS.evaluations, 'assets/audio/03_two_services.m4a');
  await showIntro('How each round works', '', INTRO_DIAGRAMS.trialFlow, 'assets/audio/04_two_services.m4a');
  await showIntro('Participation payment', '', INTRO_DIAGRAMS.bonus, 'assets/audio/05_two_services.m4a');
  await showIntro('Monitoring your progress', '', INTRO_DIAGRAMS.progress, 'assets/audio/06_two_services.m4a');
  await showDemo();
  await showIntro('Ready to begin', '', '', 'assets/audio/09_two_services.m4a');
  await runTrials();
  if (PILOT) await pilotChecks();
  await ethicalDebrief();
  await finishExperiment();
}

const startButton = document.querySelector('#start-experiment');
const soundCheckButton = document.querySelector('#play-sound-check');
const soundCheckInput = document.querySelector('#sound-check-answer');
const soundCheckStatus = document.querySelector('#sound-check-status');
const soundCheckAudio = new Audio('assets/audio/sound-check.wav');
const SOUND_CHECK_ANSWER = '47';
let soundCheckPlayed = false;

function updateSoundCheck() {
  if (soundCheckInput.disabled) return;
  const answer = soundCheckInput.value.trim();
  const passed = soundCheckPlayed && answer === SOUND_CHECK_ANSWER;
  startButton.disabled = !passed;
  if (passed) {
    soundCheckStatus.textContent = 'Sound check passed.';
  } else if (soundCheckPlayed) {
    soundCheckStatus.textContent = answer.length >= 2
      ? 'That number does not match. Replay the test sound and try again.'
      : 'Enter the number you heard.';
  }
}

soundCheckButton.addEventListener('click', () => {
  soundCheckAudio.currentTime = 0;
  soundCheckStatus.textContent = 'Playing test sound…';
  soundCheckAudio.play().catch(() => {
    soundCheckStatus.textContent = 'The test sound could not play. Check your audio and try again.';
  });
});
soundCheckAudio.addEventListener('ended', () => {
  soundCheckPlayed = true;
  updateSoundCheck();
});
soundCheckInput.addEventListener('input', updateSoundCheck);

startButton.addEventListener('click', async () => {
  if (startButton.disabled) return;
  startButton.disabled = true;
  soundCheckButton.disabled = true;
  soundCheckInput.disabled = true;
  soundCheckAudio.pause();
  participantId = document.querySelector('#participant-id').value.trim() || `anon_${Date.now()}`;
  expInfo = { participant: participantId, session: '001', date: new Date().toISOString(), expName: EXPERIMENT_NAME, version: VERSION };
  try {
    await startPsychoJS();
    await runExperiment();
  } catch (error) {
    render(`<h2>Unable to start the experiment</h2><p class="error">${escapeHtml(error?.message || error)}</p><p>Please reload the page. If this happens on Pavlovia, contact the researcher.</p>`);
  }
});
