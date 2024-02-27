export function blockingTask (ms = 1000, index = 0) {
  let arr = [];
  const blockingStart = performance.now();

  console.log(`${index}: Synthetic task running for ${ms} ms`);

  while (performance.now() < (blockingStart + ms)) {
    arr.push(Math.random() * performance.now / blockingStart / ms);
  }
}