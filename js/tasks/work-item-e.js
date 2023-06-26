/* global scheduler */

import { blockingTask } from "/js/utils/blocking-task.js";

export function workItemE () {
  blockingTask();
  // document.getElementById("box").classList.toggle("visible");
  
  return false;
}