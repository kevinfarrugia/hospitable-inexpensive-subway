/* global scheduler */

import { blockingTask } from "/js/utils/blocking-task.js";

export function workItemB () {
  blockingTask();
  document.getElementById("box").classList.toggle("visible");
  
  return true;
}