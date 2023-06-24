import { blockingTask } from "/js/utils/blocking-task.js";

export function visibleWorkItemE () {
  blockingTask();
  document.getElementById("box").classList.toggle("visible");
  
  return true;
}