import { blockingTask } from "/js/blocking-task.js";

export function visibleWorkItem () {
  blockingTask();
  document.getElementById("box").classList.toggle("visible");
}