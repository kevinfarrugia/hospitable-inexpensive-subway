import { blockingTask } from "/js/utils/blocking-task.js";

export function backgroundWorkItemD () {
  blockingTask();
  
  return false;
}