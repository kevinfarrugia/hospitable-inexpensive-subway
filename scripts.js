/* global scheduler */
function blockingTask (ms = 150) {
  let arr = [];
  const blockingStart = performance.now();

  console.log(`Synthetic task running for ${ms} ms`);

  while (performance.now() < (blockingStart + ms)) {
    arr.push(Math.random() * performance.now / blockingStart / ms);
  }
}

function yieldToMain () {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 0);
  });
}

function frameAwareYield (needsFrameAfterInput) {
  return new Promise((resolve) => {
    if (needsFrameAfterInput) {
      requestAnimationFrame(() => {
        needsFrameAfterInput = false;

        setTimeout(resolve, 0);
      });
    } else { 
      setTimeout(resolve, 0);
    }
  });
}

/* Functions to simulate work */
function validateForm () {
  performance.mark(`validate_form_mark`);
  blockingTask();
  performance.measure(`validate_form`, `validate_form_mark`);
}

function showSpinner () {
  performance.mark(`show_spinner_mark`);
  blockingTask();
  performance.measure(`show_spinner`, `show_spinner_mark`);
}

function saveToDatabase () {
  performance.mark(`save_to_database_mark`);
  blockingTask();
  performance.measure(`save_to_database`, `save_to_database_mark`);

  fetch("/index.html").then(response => {
    console.dir(response);
  });
}

function updateUI () {
  performance.mark(`update_ui_mark`);
  blockingTask();
  performance.measure(`update_ui`, `update_ui_mark`);
}

function sendAnalytics () {
  performance.mark(`send_analytics_mark`);
  blockingTask();
  performance.measure(`send_analytics`, `send_analytics_mark`);

  fetch("/index.html").then(response => {
    console.dir(response);
  });
}

function noChunking () {
  validateForm();
  showSpinner();
  saveToDatabase();
  updateUI();
  sendAnalytics();
}

async function chunkingWithPromiseSetTimeout () {
  // Create an array of functions to run:
  const tasks = [
    validateForm,
    showSpinner,
    saveToDatabase,
    updateUI,
    sendAnalytics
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
    validateForm();
  }, {
    priority: "user-blocking"
  });

  window.scheduler.postTask(() => {
    showSpinner();
  }, {
    priority: "user-blocking"
  });

  window.scheduler.postTask(() => {
    saveToDatabase();
  }, {
    priority: "background"
  });


  window.scheduler.postTask(() => {
    updateUI();
  }, {
    priority: "user-blocking"
  });

  window.scheduler.postTask(() => {
    sendAnalytics();
  }, {
    priority: "background"
  });
}

async function chunkingWithIsInputPending () {
  const tasks = [
    [validateForm, 1],
    [showSpinner, 2],
    [saveToDatabase, 3],
    [updateUI, 4],
    [sendAnalytics, 5]
  ];

  while (tasks.length > 0) {
    if (navigator?.scheduling?.isInputPending()) {
      await yieldToMain();
    } else {
      const [task, taskNum] = tasks.shift();
      task(taskNum);
    }
  }
}

async function queueForLater (tasks) {
  while (tasks.length > 0) {
    if (navigator?.scheduling?.isInputPending()) {
      await frameAwareYield(true);
    } else {
      const [task, taskNum] = tasks.shift();
      task(taskNum);
    }
  }
}

async function frameAwareChunking () {
  // Michal THINKS this is a transition (react-speak)
  // Minimum amount of work before next paint:
  validateForm();
  showSpinner(); // <-- "transition" FYI

  // After next paint, do the rest (somehow):
  const tasks = [
    [saveToDatabase, 3],
    [updateUI, 4],
    [sendAnalytics, 5]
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
      validateForm,
      showSpinner,
      saveToDatabase,
      updateUI,
      sendAnalytics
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