import { blockingTask } from "/js/blocking-task.js";

export function backgroundWorkItem () {
  blockingTask();
}