
export const withAbortScope = async (signal, func) => {
  const controller = new AbortController();
  const innerSignal =
    signal ? AbortSignal.any([signal, controller.signal]) : controller.signal;
  try {
    return await func(innerSignal);
  } finally {
    controller.abort(Error('Task complete'));
  }
};
