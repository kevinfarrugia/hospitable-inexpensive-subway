function blockingTask (ms = 500) {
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

/* Functions to simulate work */
function validateForm () {
  performance.mark(`validate_form_mark`);
  blockingTask(350);
  performance.measure(`validate_form`, `validate_form_mark`);
}

function showSpinner () {
  performance.mark(`show_spinner_mark`);
  blockingTask(100);
  performance.measure(`show_spinner`, `show_spinner_mark`);
}

function saveToDatabase () {
  performance.mark(`save_to_database_mark`);
  blockingTask(250);
  performance.measure(`save_to_database`, `save_to_database_mark`);

  fetch("/index.html").then(response => {
    console.dir(response);
  });
}

function updateUI () {
  performance.mark(`update_ui_mark`);
  blockingTask(125);
  performance.measure(`update_ui`, `update_ui_mark`);
}

function sendAnalytics () {
  performance.mark(`send_analytics_mark`);
  blockingTask(100);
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
  await window.scheduler.postTask(() => {
    validateForm();
  }, {
    priority: "user-blocking"
  });

  await window.scheduler.postTask(() => {
    showSpinner();
  }, {
    priority: "user-blocking"
  });

  await window.scheduler.postTask(() => {
    saveToDatabase();
  }, {
    priority: "background"
  });


  await window.scheduler.postTask(() => {
    updateUI();
  }, {
    priority: "user-blocking"
  });

  await window.scheduler.postTask(() => {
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
  
  let deadline = performance.now() + 50;
  
  while (tasks.length > 0) {
    if (navigator?.scheduling?.isInputPending() || performance.now() >= deadline) {
      await yieldToMain();
      deadline += 50;
      
      continue;
    }
    
    const [task, taskNum] = tasks.shift();
    task(taskNum);
  }
}

// Wire up buttons
document.getElementById("no-chunking").addEventListener("click", noChunking);
document.getElementById("chunking-with-promise-settimeout").addEventListener("click", chunkingWithPromiseSetTimeout);
document.getElementById("chunking-with-posttask").addEventListener("click", chunkingWithPostTask);
document.getElementById("chunking-with-isinput-pending").addEventListener("click", chunkingWithIsInputPending);
document.getElementById("show-box").addEventListener("click", () => {
  document.getElementById("box").classList.toggle("visible");
});
