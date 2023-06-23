import frameAwareYield from "/js/frame-aware-yield.js";

export default async function (tasks) {
  while (tasks.length > 0) {
    if (navigator?.scheduling?.isInputPending()) {
      await frameAwareYield(true);
    } else {
      const task = tasks.shift();
      task();
    }
  }
}