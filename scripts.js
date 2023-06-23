/* global scheduler */

/* Utility functions */
import blockingTask from "/js/blocking-task.js";
import yieldToMain from "/js/yield-to-main.js";
import queueForLater from "/js/queue-for-later.js";

/* Functions to simulate work */
import visibleWorkItemA from "/js/visible-work-item.js";
import backgroundWorkItemB from "/js/background-work-item.js";
import visibleWorkItemC from "/js/visible-work-item.js";
import backgroundWorkItemD from "/js/background-work-item.js";
import visibleWorkItemE from "/js/visible-work-item.js";

function doSomeVisibleWork () {
  document.getElementById("box").classList.toggle("visible");
}

function doSomeBackgroundWork () {
  blockingTask();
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

async function chunkingWithPostTask () {
  window.scheduler.postTask(() => {
    visibleWorkItemA();
  }, {
    priority: "user-blocking"
  });

  window.scheduler.postTask(() => {
    backgroundWorkItemB();
  }, {
    priority: "background"
  });

  window.scheduler.postTask(() => {
    visibleWorkItemC();
  }, {
    priority: "user-blocking"
  });

  window.scheduler.postTask(() => {
    backgroundWorkItemD();
  }, {
    priority: "background"
  });

  window.scheduler.postTask(() => {
    visibleWorkItemE();
  }, {
    priority: "user-blocking"
  });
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
  if ("scheduler" in window && "yield" in scheduler) {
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

function toggleVisibility () {
  document.getElementById("box").classList.toggle("visible");
}

function injectThirdPartyBlockingTasksScript ({ target }) {
  const scriptEl = document.createElement("script");
  scriptEl.src = "https://bad-iframe.glitch.me/long-tasker.js";
  scriptEl.crossOrigin = "anonymous";
  
  document.body.append(scriptEl);
  target.setAttribute("disabled", true);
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