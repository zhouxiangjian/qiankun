import patch from '../windowListener';

describe('windowListener patcher', () => {
  it('should patch addEventListener and removeEventListener on the global proxy', () => {
    const global = { ...window } as any;
    const origAdd = global.addEventListener;
    const origRemove = global.removeEventListener;

    patch(global);

    expect(global.addEventListener).not.toBe(origAdd);
    expect(global.removeEventListener).not.toBe(origRemove);
  });

  it('should track listeners added via patched addEventListener', () => {
    const global = { ...window } as any;
    const handler = jest.fn();

    const free = patch(global);

    global.addEventListener('click', handler);

    // verify the actual window listener was added (handler gets called)
    const event = new Event('click');
    window.dispatchEvent(event);
    expect(handler).toHaveBeenCalled();

    // cleanup
    const rebuild = free();
    rebuild();
  });

  it('should remove tracked listeners via patched removeEventListener', () => {
    const global = { ...window } as any;
    const handler = jest.fn();

    const free = patch(global);

    global.addEventListener('click', handler);
    global.removeEventListener('click', handler);

    handler.mockClear();
    window.dispatchEvent(new Event('click'));
    expect(handler).not.toHaveBeenCalled();

    const rebuild = free();
    rebuild();
  });

  it('free should remove all remaining listeners and restore originals', () => {
    const global = { ...window } as any;
    const handler1 = jest.fn();
    const handler2 = jest.fn();

    const free = patch(global);

    global.addEventListener('resize', handler1);
    global.addEventListener('resize', handler2);

    free();

    handler1.mockClear();
    handler2.mockClear();
    window.dispatchEvent(new Event('resize'));
    expect(handler1).not.toHaveBeenCalled();
    expect(handler2).not.toHaveBeenCalled();
  });

  it('free should restore original addEventListener and removeEventListener', () => {
    const rawAdd = window.addEventListener;
    const rawRemove = window.removeEventListener;
    const global = { ...window } as any;

    const free = patch(global);
    free();

    expect(global.addEventListener).toBe(rawAdd);
    expect(global.removeEventListener).toBe(rawRemove);
  });

  it('should handle removing a listener that was never added', () => {
    const global = { ...window } as any;
    const handler = jest.fn();

    const free = patch(global);

    // should not throw
    expect(() => global.removeEventListener('click', handler)).not.toThrow();

    free();
  });
});
