/* global scheduler */
import { blockingTask } from "/js/utils/blocking-task.js";
import { yieldToMain } from "/js/utils/yield-to-main.js";

const taskOutput = document.getElementById("task-queue");

async function runTaskQueueSetTimeout () {
  for (const item of [1, 2, 3, 4, 5]) {
    blockingTask();
    taskOutput.innerHTML += `Processing item ${item}<br>`;
    
    await yieldToMain();
  }
}

async function runTaskQueueSchedulerDotYield () {
  if ("scheduler" in window && "yield" in scheduler) {
    for (const item of [1, 2, 3, 4, 5]) {
      blockingTask();
      taskOutput.innerHTML += `Processing item ${item}<br>`;

      await scheduler.yield();
    }
  } else {
    alert("scheduler.yield isn't available in this browser :(");
  }
}

function taskAfterLoopOne () {
  blockingTask();
  taskOutput.innerHTML += "Task posted after loop 1<br>";
}

function taskAfterLoopTwo () {
  blockingTask();
  taskOutput.innerHTML += "Task posted after loop 2<br>";
}

document.getElementById("setinterval").addEventListener("click", ({ target }) => {
  taskOutput.innerHTML = "";

  setInterval(() => {
    
  });
}, {
  once: true
});

document.getElementById("settimeout").addEventListener("click", () => {
  taskOutput.innerHTML = "";
  
  runTaskQueueSetTimeout();
  taskAfterLoopOne();
  taskAfterLoopTwo();
});

document.getElementById("schedulerdotyield").addEventListener("click", () => {
  taskOutput.innerHTML = "";
  
  runTaskQueueSchedulerDotYield();
  taskAfterLoopOne();
  taskAfterLoopTwo();
});