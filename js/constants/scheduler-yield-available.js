/* global scheduler */

export const SCHEDULER_YIELD_AVAILABLE = "scheduler" in window && "yield" in scheduler;