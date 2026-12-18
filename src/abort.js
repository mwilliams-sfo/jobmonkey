
// Call an asynchronous function, passing it an AbortSignal that will be
// aborted promptly after the function's promise settles. The function can use
// this signal to terminate any background tasks it creates.
//
// If a parent AbortSignal is optionally passed, it is tested before calling
// the function, and the signal passed to the function is chained to it.
export const abortScope = async (signal, taskFn) => {
  signal?.throwIfAborted();
  const controller = new AbortController();
  try {
    const localSignal =
      signal ? AbortSignal.any([signal, controller.signal]) :
      controller.signal;
    return await taskFn(localSignal);
  } finally {
    controller.abort(Error('Task complete'));
  }
};
