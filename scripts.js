/* global scheduler */

/* Constants */
import { SCHEDULER_POSTTASK_AVAILABLE } from "/js/constants/scheduler-posttask-available.js";
import { SCHEDULER_YIELD_AVAILABLE } from "/js/constants/scheduler-yield-available.js";

/* Utility functions */
import { blockingTask } from "/js/utils/blocking-task.js";
import { yieldToMain } from "/js/utils/yield-to-main.js";
import { queueForLater } from "/js/utils/queue-for-later.js";
import { toggleVisibility } from "/js/utils/toggle-visibility.js";
import { injectThirdPartyBlockingTasksScript } from "/js/utils/inject-third-party-blocking-tasks-script.js";

/* Functions to simulate work */
import { visibleWorkItemA } from "/js/tasks/visible-work-item-a.js";
import { backgroundWorkItemB } from "/js/tasks/background-work-item-b.js";
import { visibleWorkItemC } from "/js/tasks/visible-work-item-c.js";
import { backgroundWorkItemD } from "/js/tasks/background-work-item-d.js";
import { visibleWorkItemE } from "/js/tasks/visible-work-item-e.js";

/* Functions that do work using a variety of task management patterns */
// TODO

function doSomeVisibleWork () {
  document.getElementById("box").classList.toggle("visible");
}

function doSomeBackgroundWork () {
  blockingTask();
}

async function doVisibleWork () {
  const tasks = [
    visibleWorkItemA,
    visibleWorkItemC,
    visibleWorkItemE
  ];

  // Loop over the tasks:
  while (tasks.length > 0) {
    // Shift the first task off the tasks array:
    const task = tasks.shift();

    // Run the task:
    task();

    // Yield to the main thread:
    await scheduler.yield({ signal: 'inherit' });
  }
}

async function doBackgroundWork () {
  const tasks = [
    backgroundWorkItemB,
    backgroundWorkItemD
  ];

  // Loop over the tasks:
  while (tasks.length > 0) {
    // Shift the first task off the tasks array:
    const task = tasks.shift();

    // Run the task:
    task();

    // Yield to the main thread:
    await scheduler.yield({ signal: 'inherit' });
  }
}

function noChunking () {
  visibleWorkItemA(),
  backgroundWorkItemB(),
  visibleWorkItemC(),
  backgroundWorkItemD(),
  visibleWorkItemE()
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

async function chunkingWithPostTask ({ target }) {
  if (SCHEDULER_POSTTASK_AVAILABLE) {
    const visibleWorkTaskController = new TaskController({ priority: 'user-blocking' });
    const backgroundWorkTaskController = new TaskController({ priority: 'background' });

    scheduler.postTask(doBackgroundWork, { signal: backgroundWorkTaskController.signal });
    scheduler.postTask(doVisibleWork, { signal: visibleWorkTaskController.signal });
  } else {
    target.setAttribute("disabled", true);
    alert("scheduler.postTask isn't avaialable in this browser.");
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
      task();

      // Yield to the main thread:
      await scheduler.yield();
    }
  } else {
    target.setAttribute("disabled", true);
    alert("scheduler.yield isn't avaialable in this browser.");
  }
}

// Wire up buttons
document.getElementById("no-chunking").addEventListener("click", noChunking);
document.getElementById("chunking-with-promise-settimeout").addEventListener("click", chunkingWithPromiseSetTimeout);
document.getElementById("chunking-with-posttask").addEventListener("click", chunkingWithPostTask);
document.getElementById("chunking-with-isinput-pending").addEventListener("click", chunkingWithIsInputPending);
document.getElementById("chunking-frame-aware").addEventListener("click", frameAwareChunking);
document.getElementById("show-box").addEventListener("click", toggleVisibility);
document.getElementById("scheduler-yield").addEventListener("click", useSchedulerDotYield);
document.getElementById("load-third-party-blocking-tasks").addEventListener("click", injectThirdPartyBlockingTasksScript, { once: true });
document.getElementById("reload-page").addEventListener("click", () => {
  location.reload();
});