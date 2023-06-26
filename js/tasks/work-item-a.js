/* global scheduler */

import { blockingTask } from "/js/utils/blocking-task.js";

export function workItemA () {
  blockingTask();
  //document.getElementById("box").classList.toggle("visible");
  
  return false;
}