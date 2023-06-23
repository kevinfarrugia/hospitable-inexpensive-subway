import { frameAwareYield } from "/js/utils/frame-aware-yield.js";

export async function queueForLater (tasks) {
  while (tasks.length > 0) {
    if (navigator?.scheduling?.isInputPending()) {
      await frameAwareYield(true);
    } else {
      const task = tasks.shift();
      task();
    }
  }
}