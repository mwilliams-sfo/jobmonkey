
export const withAbortScope = async (signal, func) => {
  const controller = new AbortController();
  try {
    const innerSignal =
      signal ? AbortSignal.any([signal, controller.signal]) :
      controller.signal;
    return await func(innerSignal);
  } finally {
    controller.abort(Error('Task complete'));
  }
};
