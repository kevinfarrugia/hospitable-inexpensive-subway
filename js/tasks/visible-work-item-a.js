/* global scheduler */

import { blockingTask } from "/js/utils/blocking-task.js";

export function visibleWorkItemA () {
  blockingTask();
  document.getElementById("box").classList.toggle("visible");
  scheduler.yield({ priority: 'user-blocking' });
  
  return true;
}