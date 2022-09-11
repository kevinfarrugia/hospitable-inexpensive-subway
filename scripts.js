function blockingTask (ms = 500) {
  let arr = [];
  const blockingStart = performance.now();

  console.log(`Synthetic task running for ${ms} ms`);

  while (performance.now() < (blockingStart + ms)) {
    arr.push(Math.random() * performance.now / blockingStart / ms);
  }
}

function yield () {
  return new Promise((resolve) => {
    setTimeout(() => {
      resolve();
    }, 0);
  });
}

/* Functions to simulate work */
function initForm () {
  performance.mark(`init_app_mark`);
  blockingTask(350);
  performance.measure(`init_app`, `init_app_mark`);
}

function showSpinner () {
  performance.mark(`show_spinner_mark`);
  blockingTask(100);
  performance.measure(`show_spinner`, `show_spinner_mark`);
}

async function saveToDatabase () {
  performance.mark(`save_to_database_mark`);
  blockingTask(250);
  performance.measure(`save_to_database`, `save_to_database_mark`);

  const response = await fetch("/index.html");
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
}

function noChunking () {
  initApp();
  showSpinner();
  saveToDatabase();
  updateUI();
  sendAnalytics();
}

async function chunkingWithPromiseSetTimeout () {
  initApp();
  await yield();
  showSpinner();
  await yield();
  saveToDatabase();
  await yield();
  updateUI();
  await yield();
  sendAnalytics();
}

async function chunkingWithPostTask () {
  await window.scheduler.postTask(() => {
    initApp();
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
    priority: "background"
  });

  await window.scheduler.postTask(() => {
    sendAnalytics();
  }, {
    priority: "background"
  });
}

async function chunkingWithIsInputPending () {
  const tasks = [
    [initApp, 1],
    [showSpinner, 2],
    [saveToDatabase, 3],
    [updateUI, 4],
    [sendAnalytics, 5]
  ];
  
  while (tasks.length > 0) {
    if (navigator?.scheduling?.isInputPending()) {
      await yield();
    } else {
      const [task, taskNum] = tasks.shift();
      task(taskNum);
    }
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
