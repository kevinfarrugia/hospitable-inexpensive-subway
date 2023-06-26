/* global scheduler */

import { blockingTask } from "/js/utils/blocking-task.js";

export function workItemC () {
  blockingTask();
  document.getElementById("box").classList.toggle("visible");
  
  return true;
}