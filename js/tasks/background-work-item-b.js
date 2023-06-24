import { blockingTask } from "/js/utils/blocking-task.js";

export function backgroundWorkItemB () {
  blockingTask();
  
  return false;
}