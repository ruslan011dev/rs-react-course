export function deferred<T>() {
  const settled: {
    resolve: (value: T) => void;
    reject: (reason: unknown) => void;
  } = {
    resolve() {
      throw new Error('deferred is not ready');
    },
    reject() {
      throw new Error('deferred is not ready');
    },
  };
  const promise = new Promise<T>((resolve, reject) => {
    settled.resolve = resolve;
    settled.reject = reject;
  });
  return {
    promise,
    resolve: (value: T) => {
      settled.resolve(value);
    },
    reject: (reason: unknown) => {
      settled.reject(reason);
    },
  };
}
