import { blockingTask } from "/js/utils/blocking-task.js";

export function visibleWorkItem () {
  blockingTask();
  document.getElementById("box").classList.toggle("visible");
}