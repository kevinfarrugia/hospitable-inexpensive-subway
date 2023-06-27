/* global scheduler TaskController */

/* Constants */
import { SCHEDULER_POSTTASK_AVAILABLE } from "/js/constants/scheduler-posttask-available.js";
import { SCHEDULER_YIELD_AVAILABLE } from "/js/constants/scheduler-yield-available.js";

/* Utility functions */
import { blockingTask } from "/js/utils/blocking-task.js";
import { yieldToMain } from "/js/utils/yield-to-main.js";
import { queueForLater } from "/js/utils/queue-for-later.js";
import { toggleVisibility } from "/js/utils/toggle-visibility.js";
import { injectThirdPartyBlockingTasksScript } from "/js/utils/inject-third-party-blocking-tasks-script.js";
import { injectThirdPartyEventHandlerScript } from "/js/utils/inject-third-party-event-handler-script.js";
import { injectCrossOriginIframe } from "/js/utils/inject-crossorigin-iframe.js";

/* Functions to simulate work */
import { visibleWorkItemA } from "/js/tasks/visible-work-item-a.js";
import { backgroundWorkItemB } from "/js/tasks/background-work-item-b.js";
import { visibleWorkItemC } from "/js/tasks/visible-work-item-c.js";
import { backgroundWorkItemD } from "/js/tasks/background-work-item-d.js";
import { visibleWorkItemE } from "/js/tasks/visible-work-item-e.js";
import { workItemA } from "/js/tasks/work-item-a.js";
import { workItemB } from "/js/tasks/work-item-b.js";
import { workItemC } from "/js/tasks/work-item-c.js";
import { workItemD } from "/js/tasks/work-item-d.js";
import { workItemE } from "/js/tasks/work-item-e.js";

function doSomeVisibleWork () {
  document.getElementById("box").classList.toggle("visible");
}

function doSomeBackgroundWork () {
  blockingTask();
}

function noChunking () {
  doSomeVisibleWork();
  doSomeBackgroundWork();

  // visibleWorkItemA(),
  // backgroundWorkItemB(),
  // visibleWorkItemC(),
  // backgroundWorkItemD(),
  // visibleWorkItemE()
}

async function chunkingWithPromiseSetTimeout () {
  // Create an array of functions to run:
  const tasks = [
    visibleWorkItemA,
    backgroundWorkItemB,
    visibleWorkItemC,
    backgroundWorkItemD,
    visibleWorkItemE
  ]

  // Loop over the tasks:
  while (tasks.length > 0) {
    // Shift the first task off the tasks array:
    const task = tasks.shift();

    // Run the task:
    task();

    // Yield to the main thread:
    await yieldToMain();
  }
}

async function chunkingWithIsInputPending () {
  const tasks = [
    visibleWorkItemA,
    backgroundWorkItemB,
    visibleWorkItemC,
    backgroundWorkItemD,
    visibleWorkItemE
  ];

  while (tasks.length > 0) {
    if (navigator?.scheduling?.isInputPending()) {
      await yieldToMain();
    } else {
      const task = tasks.shift();
      task();
    }
  }
}

async function frameAwareChunking () {
  // Michal THINKS this is a transition (react-speak)
  // Minimum amount of work before next paint:
  visibleWorkItemA();
  backgroundWorkItemB(); // <-- "transition" FYI

  // After next paint, do the rest (somehow):
  const tasks = [
    visibleWorkItemC,
    backgroundWorkItemD,
    visibleWorkItemE
  ];

  // ric queues after next paint
  requestIdleCallback(() => {
    queueForLater(tasks);
  });
}

async function useSchedulerDotYield ({ target }) {
  if (SCHEDULER_YIELD_AVAILABLE) {
    // Create an array of functions to run:
    const tasks = [
      visibleWorkItemA,
      backgroundWorkItemB,
      visibleWorkItemC,
      backgroundWorkItemD,
      visibleWorkItemE
    ]

    // Loop over the tasks:
    while (tasks.length > 0) {
      // Shift the first task off the tasks array:
      const task = tasks.shift();

      // Run the task:
      const isRendering = task();

      // Yield to the main thread:
      await scheduler.yield();
    }
  } else {
    target.setAttribute("disabled", true);
    alert("scheduler.yield isn't available in this browser.");
  }
}

async function doWork () {
  // These are tasks that may or may not result
  // in a visual update to the user interface,
  // depending on the boolean value they return
  // (true = rendering update, false = no update).
  const tasks = [
    workItemA, // No rendering update
    workItemB, // Rendering update
    workItemC, // Rendering update
    workItemD, // No rendering update
    workItemE  // No rendering update
  ];

  // Loop over the tasks
  while (tasks.length > 0) {
    // Shift the first task off the tasks array:
    const task = tasks.shift();

    // Run the task and store whether it resulted in a rendering update:
    const renderingUpdate = task();

    // Figure out how best to yield to the main thread:
    if (renderingUpdate) {
      // There was a rendering update, so we'll inherit the priority
      // ('user-blocking') from the TaskController passed to `scheduler.yield`:
      await scheduler.yield({ signal: 'inherit' });
    } else {
      // There was no rendering update, so yield at a lower priority
      // by inheriting the signal priority and overriding its priority:
      await scheduler.yield({ signal: 'inherit', priority: 'background' })
    }
  }
}

function coopYieldingPostTask () {
  // Create a new TaskController we can pass to `scheduler.yield`.
  // This instance will execute the task at the highest priority:
  const controller = new TaskController({ priority: 'user-blocking' });

  // Run the callback, but use the signal from the TaskController:
  scheduler.postTask(doWork, { signal: controller.signal });
}

// Wire up buttons
document.getElementById("no-chunking").addEventListener("click", noChunking);
document.getElementById("chunking-with-promise-settimeout").addEventListener("click", chunkingWithPromiseSetTimeout);
document.getElementById("chunking-with-isinput-pending").addEventListener("click", chunkingWithIsInputPending);
document.getElementById("chunking-frame-aware").addEventListener("click", frameAwareChunking);
document.getElementById("show-box").addEventListener("click", toggleVisibility);
document.getElementById("scheduler-yield").addEventListener("click", useSchedulerDotYield);
document.getElementById("coop-yielding-posttask").addEventListener("click", coopYieldingPostTask);
document.getElementById("load-third-party-blocking-tasks").addEventListener("click", injectThirdPartyBlockingTasksScript, { once: true });
document.getElementById("load-third-party-event-handlers").addEventListener("click", injectThirdPartyEventHandlerScript, { once: true });
document.getElementById("inject-crossorigin-iframe").addEventListener("click", injectCrossOriginIframe, { once: true });
document.getElementById("reload-page").addEventListener("click", () => {
  location.reload();
});