import blockingTask from "/js/blocking-task.js";

export default function () {
  blockingTask();
  document.getElementById("box").classList.toggle("visible");
}