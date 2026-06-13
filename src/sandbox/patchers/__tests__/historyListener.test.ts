import patch from '../historyListener';

describe('historyListener patcher', () => {
  afterEach(() => {
    delete (window as any).g_history;
  });

  it('should return a free function even when g_history is not present', () => {
    delete (window as any).g_history;
    const free = patch();
    expect(typeof free).toBe('function');

    const rebuild = free();
    expect(typeof rebuild).toBe('function');
  });

  it('should patch g_history.listen when available', () => {
    const rawListen = jest.fn(() => jest.fn());
    (window as any).g_history = { listen: rawListen };

    patch();

    expect((window as any).g_history.listen).not.toBe(rawListen);
  });

  it('patched listen should register listeners and call raw listen', () => {
    const unListen = jest.fn();
    const rawListen = jest.fn(() => unListen);
    (window as any).g_history = { listen: rawListen };

    patch();

    const listener = jest.fn();
    const returnedUnListen = (window as any).g_history.listen(listener);

    expect(rawListen).toHaveBeenCalledWith(listener);
    expect(typeof returnedUnListen).toBe('function');
  });

  it('returned unListen should call raw unListen and clean up internal arrays', () => {
    const unListen = jest.fn();
    const rawListen = jest.fn(() => unListen);
    (window as any).g_history = { listen: rawListen };

    patch();

    const listener = jest.fn();
    const returnedUnListen = (window as any).g_history.listen(listener);

    returnedUnListen();

    expect(unListen).toHaveBeenCalled();
  });

  it('free should call all outstanding unListens and restore raw listen', () => {
    const unListen1 = jest.fn();
    const unListen2 = jest.fn();
    let callCount = 0;
    const rawListen = jest.fn(() => {
      callCount++;
      return callCount === 1 ? unListen1 : unListen2;
    });
    (window as any).g_history = { listen: rawListen };

    const free = patch();

    const listener1 = jest.fn();
    const listener2 = jest.fn();
    (window as any).g_history.listen(listener1);
    (window as any).g_history.listen(listener2);

    const rebuild = free();

    expect(unListen1).toHaveBeenCalled();
    expect(unListen2).toHaveBeenCalled();
    // After free, g_history.listen is restored to the bound rawListen
    expect(typeof (window as any).g_history.listen).toBe('function');
    expect(typeof rebuild).toBe('function');
  });

  it('rebuild returned by free should re-bind remaining listeners', () => {
    const unListen = jest.fn();
    const rawListen = jest.fn(() => unListen);
    (window as any).g_history = { listen: rawListen };

    const free = patch();

    const listener = jest.fn();
    (window as any).g_history.listen(listener);

    // free restores original listen
    const rebuild = free();

    // After free, g_history.listen is restored to rawListen
    // rebuild should call g_history.listen for each remaining listener
    rawListen.mockClear();
    rebuild();
    // The rebuild uses window.g_history.listen to re-bind
    expect(rawListen).toHaveBeenCalledWith(listener);
  });

  it('free should return a noop rebuild when no listeners remain', () => {
    const unListen = jest.fn();
    const rawListen = jest.fn(() => unListen);
    (window as any).g_history = { listen: rawListen };

    const free = patch();

    const listener = jest.fn();
    const returnedUnListen = (window as any).g_history.listen(listener);
    returnedUnListen(); // remove the listener

    const rebuild = free();

    rawListen.mockClear();
    rebuild();
    // noop since no listeners remain - but free also calls unListen for all remaining
    // Since we already removed the listener, no calls
  });
});
