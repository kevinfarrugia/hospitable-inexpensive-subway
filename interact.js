import { blockingTask } from "/js/utils/blocking-task.js";
import { yieldToMain } from "/js/utils/yield-to-main.js";

const taskOutput = document.getElementById("task-queue");

async function runTaskQueueSetTimeout () {
  const taskQueue = [
    () => { blockingTask(); taskOutput.innerHTML += "Task 1<br>"},
    () => { blockingTask(); taskOutput.innerHTML += "Task 2<br>"},
    () => { blockingTask(); taskOutput.innerHTML += "Task 3<br>"},
    () => { blockingTask(); taskOutput.innerHTML += "Task 4<br>"},
    () => { blockingTask(); taskOutput.innerHTML += "Task 5<br>"}
  ];
  
  while (taskQueue.length > 0) {
    const task = taskQueue.shift();
    task();
    
    await yieldToMain();
  }
}

async function runTaskQueueSchedulerDotYield () {
  const taskQueue = [
    () => { blockingTask(); taskOutput.innerHTML += "Task 1<br>"},
    () => { blockingTask(); taskOutput.innerHTML += "Task 2<br>"},
    () => { blockingTask(); taskOutput.innerHTML += "Task 3<br>"},
    () => { blockingTask(); taskOutput.innerHTML += "Task 4<br>"},
    () => { blockingTask(); taskOutput.innerHTML += "Task 5<br>"}
  ];
  
  while (taskQueue.length > 0) {
    const task = taskQueue.shift();
    task();
    
    await yieldToMain();
  }
}

function taskAfterLoopOne () {
  taskOutput.innerHTML += "Task posted after loop (1)<br>";
}

function taskAfterLoopTwo () {
  taskOutput.innerHTML += "Task posted after loop (2)<br>";
}

document.getElementById("settimeout").addEventListener("click", () => {
  taskOutput.innerHTML = "";
  
  runTaskQueueSetTimeout();
  taskAfterLoopOne();
  taskAfterLoopTwo()
});

document.getElementById("schedulerdotyield").addEventListener("click", () => {
  taskOutput.innerHTML = "";
  
  runTaskQueueSchedulerDotYield();
  taskAfterLoopOne();
  taskAfterLoopTwo()
});