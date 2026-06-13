import { addGlobalUncaughtErrorHandler, removeGlobalUncaughtErrorHandler } from '../errorHandler';

describe('errorHandler', () => {
  it('addGlobalUncaughtErrorHandler should register error and unhandledrejection listeners', () => {
    const handler = jest.fn();
    const addSpy = jest.spyOn(window, 'addEventListener');

    addGlobalUncaughtErrorHandler(handler);

    expect(addSpy).toHaveBeenCalledWith('error', handler);
    expect(addSpy).toHaveBeenCalledWith('unhandledrejection', handler);

    addSpy.mockRestore();
    removeGlobalUncaughtErrorHandler(handler);
  });

  it('removeGlobalUncaughtErrorHandler should remove error and unhandledrejection listeners', () => {
    const handler = jest.fn();
    const removeSpy = jest.spyOn(window, 'removeEventListener');

    removeGlobalUncaughtErrorHandler(handler);

    expect(removeSpy).toHaveBeenCalledWith('error', handler);
    expect(removeSpy).toHaveBeenCalledWith('unhandledrejection', handler);

    removeSpy.mockRestore();
  });

  it('handler should be invoked on error events after registration', () => {
    const handler = jest.fn();
    addGlobalUncaughtErrorHandler(handler);

    const errorEvent = new Event('error');
    window.dispatchEvent(errorEvent);

    expect(handler).toHaveBeenCalledTimes(1);

    removeGlobalUncaughtErrorHandler(handler);
  });

  it('handler should not be invoked after removal', () => {
    const handler = jest.fn();
    addGlobalUncaughtErrorHandler(handler);
    removeGlobalUncaughtErrorHandler(handler);

    const errorEvent = new Event('error');
    window.dispatchEvent(errorEvent);

    expect(handler).not.toHaveBeenCalled();
  });
});
