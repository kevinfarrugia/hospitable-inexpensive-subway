export function frameAwareYield (needsFrameAfterInput) {
  return new Promise((resolve) => {
    if (needsFrameAfterInput) {
      requestAnimationFrame(() => {
        needsFrameAfterInput = false;

        setTimeout(resolve, 0);
      });
    } else { 
      setTimeout(resolve, 0);
    }
  });
}