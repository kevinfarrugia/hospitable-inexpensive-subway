/* global scheduler TaskController */

/* Constants */
import { SCHEDULER_POSTTASK_AVAILABLE } from "/js/constants/scheduler-posttask-available.js";
import { SCHEDULER_YIELD_AVAILABLE } from "/js/constants/scheduler-yield-available.js";

/* Utility functions */
import { blockingTask } from "/js/utils/blocking-task.js";
import { yieldToMain } from "/js/utils/yield-to-main.js";
import { toggleVisibility } from "/js/utils/toggle-visibility.js";
import { injectThirdPartyBlockingTasksScript } from "/js/utils/inject-third-party-blocking-tasks-script.js";
import { injectThirdPartyEventHandlerScript } from "/js/utils/inject-third-party-event-handler-script.js";
import { injectCrossOriginIframe } from "/js/utils/inject-crossorigin-iframe.js";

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
    blockingTask,
    blockingTask,
    blockingTask,
    blockingTask,
    blockingTask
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
    blockingTask,
    blockingTask,
    blockingTask,
    blockingTask,
    blockingTask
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

async function useSchedulerDotYield ({ target }) {
  if (SCHEDULER_YIELD_AVAILABLE) {
    // Create an array of functions to run:
    const tasks = [
      blockingTask,
      blockingTask,
      blockingTask,
      blockingTask,
      blockingTask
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

// Wire up buttons
document.getElementById("no-chunking").addEventListener("click", noChunking);
document.getElementById("chunking-with-promise-settimeout").addEventListener("click", chunkingWithPromiseSetTimeout);
document.getElementById("chunking-with-isinput-pending").addEventListener("click", chunkingWithIsInputPending);
document.getElementById("show-box").addEventListener("click", toggleVisibility);
document.getElementById("scheduler-yield").addEventListener("click", useSchedulerDotYield);
document.getElementById("load-third-party-blocking-tasks").addEventListener("click", injectThirdPartyBlockingTasksScript, { once: true });
document.getElementById("load-third-party-event-handlers").addEventListener("click", injectThirdPartyEventHandlerScript, { once: true });
document.getElementById("inject-crossorigin-iframe").addEventListener("click", injectCrossOriginIframe, { once: true });
document.getElementById("reload-page").addEventListener("click", () => {
  location.reload();
});