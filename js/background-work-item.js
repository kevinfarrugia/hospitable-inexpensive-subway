import { blockingTask } from "/js/utils/blocking-task.js";

export function backgroundWorkItem () {
  blockingTask();
}