import { blockingTask } from "/js/utils/blocking-task.js";

export function visibleWorkItemC () {
  blockingTask();
  document.getElementById("box").classList.toggle("visible");
  
  return false;
}