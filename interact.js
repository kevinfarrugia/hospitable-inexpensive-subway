/* global scheduler */
import { blockingTask } from "/js/utils/blocking-task.js";
import { yieldToMain } from "/js/utils/yield-to-main.js";

const taskOutput = document.getElementById("task-queue");
const maxTaskOutputLines = 10;
let taskOutputLines = 0;
let intervalId;

function logTask (msg) {
  if (taskOutputLines <= maxTaskOutputLines) {
    taskOutput.innerHTML += `${msg}<br>`;
    taskOutputLines++;
  }
}

function clearTaskLog () {
  taskOutput.innerHTML = "";
  taskOutputLines = 0;
}

async function runTaskQueueSetTimeout () {
  for (const item of [1, 2, 3, 4, 5]) {
    blockingTask();
    logTask(`Processing item ${item}`);
    
    await yieldToMain();
  }
}

async function runTaskQueueSchedulerDotYield () {
  if ("scheduler" in window && "yield" in scheduler) {
    for (const item of [1, 2, 3, 4, 5]) {
      blockingTask();
      logTask(`Processing item ${item}`);

      await scheduler.yield();
    }
  } else {
    alert("scheduler.yield isn't available in this browser :(");
  }
}

document.getElementById("setinterval").addEventListener("click", ({ target }) => {
  clearTaskLog();

  intervalId = setInterval(() => {
    if (taskOutputLines <= maxTaskOutputLines) {
      blockingTask();
    
      logTask("Ran blocking task via setInterval");
    }
  });
  
  target.setAttribute("disabled", true);
}, {
  once: true
});

document.getElementById("settimeout").addEventListener("click", () => {
  clearTaskLog();
  runTaskQueueSetTimeout();
});

document.getElementById("schedulerdotyield").addEventListener("click", () => {
  clearTaskLog();
  runTaskQueueSchedulerDotYield();
});

document.getElementById("reload").addEventListener("click", () => {
  location.reload();
});