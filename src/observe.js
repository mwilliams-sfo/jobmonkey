
import {abortScope} from './abort';

const query = (parent, selector) => {
  switch (typeof selector) {
  case 'string':
    return parent.querySelector(selector);
  case 'function':
    return selector(parent);
  default:
    throw TypeError();
  }
};

export const elementAdded = async (parent, selector, options) =>
  abortScope(options?.signal, async (signal) => {
    const element = query(parent, selector);
    if (element) return element;

    const {promise, resolve, reject} = Promise.withResolvers();
    const abortListener = evt => reject(signal.reason);
    const observer = new MutationObserver(mutationList => {
      const element = query(parent, selector);
      if (element) resolve(element);
    });
    try {
      signal.addEventListener('abort', abortListener);
      observer.observe(
        parent, {attributes: true, childList: true, subtree: true});
      return await promise;
    } finally {
      observer.disconnect();
      signal.removeEventListener('abort', abortListener);
    }
  });

export const elementRemoved = async (parent, element, options) =>
  abortScope(options?.signal, async (signal) => {
    if (!document.contains(parent) || !parent.contains(element)) return;

    const {promise, resolve, reject} = Promise.withResolvers(signal);
    const abortListener = evt => reject(signal.reason);
    const observer = new MutationObserver(mutationList => {
      if (!document.contains(parent) || !parent.contains(element)) resolve();
    });
    try {
      signal.addEventListener('abort', abortListener);
      observer.observe(document, {childList: true, subtree: true});
      await promise;
    } finally {
      observer.disconnect();
      signal.removeEventListener('abort', abortListener);
    }
  });

export const observeElement = async (parent, element, callback, options) =>
  abortScope(options?.signal, async (signal) => {
    if (document.contains(parent) && parent.contains(element)) {
      callback(element);

      const observer = new MutationObserver(mutationList => {
        if (document.contains(parent) && parent.contains(element)) {
          callback(element);
        }
      });
      try {
        observer.observe(
          element, {attributes: true, childList: true, subtree: true});
        await elementRemoved(parent, element, {signal});
      } finally {
        observer.disconnect();
      }
    }
  });
