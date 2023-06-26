/* global scheduler */

import { blockingTask } from "/js/utils/blocking-task.js";

export function workItemD () {
  blockingTask();
  // document.getElementById("box").classList.toggle("visible");
  
  return false;
}