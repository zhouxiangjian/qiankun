import { setDefaultMountApp, runDefaultMountEffects, runAfterFirstMounted } from '../effects';

jest.mock('single-spa', () => ({
  getMountedApps: jest.fn(() => []),
  navigateToUrl: jest.fn(),
}));

// eslint-disable-next-line @typescript-eslint/no-require-imports
const singleSpa = require('single-spa');

describe('effects', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('setDefaultMountApp', () => {
    it('should navigate to the default app when no apps are mounted', () => {
      singleSpa.getMountedApps.mockReturnValue([]);

      setDefaultMountApp('/home');

      const event = new Event('single-spa:no-app-change');
      window.dispatchEvent(event);

      expect(singleSpa.navigateToUrl).toHaveBeenCalledWith('/home');
    });

    it('should not navigate when there are mounted apps', () => {
      singleSpa.getMountedApps.mockReturnValue(['app1']);

      setDefaultMountApp('/home');

      const event = new Event('single-spa:no-app-change');
      window.dispatchEvent(event);

      expect(singleSpa.navigateToUrl).not.toHaveBeenCalled();
    });

    it('should only listen once (removes listener after first trigger)', () => {
      singleSpa.getMountedApps.mockReturnValue([]);

      setDefaultMountApp('/home');

      window.dispatchEvent(new Event('single-spa:no-app-change'));
      expect(singleSpa.navigateToUrl).toHaveBeenCalledTimes(1);

      singleSpa.navigateToUrl.mockClear();
      window.dispatchEvent(new Event('single-spa:no-app-change'));
      expect(singleSpa.navigateToUrl).not.toHaveBeenCalled();
    });
  });

  describe('runDefaultMountEffects', () => {
    it('should warn about deprecation and call setDefaultMountApp', () => {
      const warnSpy = jest.spyOn(console, 'warn').mockImplementation(() => {});
      singleSpa.getMountedApps.mockReturnValue([]);

      runDefaultMountEffects('/home');

      expect(warnSpy).toHaveBeenCalledWith(
        '[qiankun] runDefaultMountEffects will be removed in next version, please use setDefaultMountApp instead',
      );

      warnSpy.mockRestore();
    });
  });

  describe('runAfterFirstMounted', () => {
    it('should invoke effect after single-spa:first-mount event', () => {
      const effect = jest.fn();

      runAfterFirstMounted(effect);

      window.dispatchEvent(new Event('single-spa:first-mount'));

      expect(effect).toHaveBeenCalledTimes(1);
    });

    it('should only trigger effect once (removes listener after first trigger)', () => {
      const effect = jest.fn();

      runAfterFirstMounted(effect);

      window.dispatchEvent(new Event('single-spa:first-mount'));
      window.dispatchEvent(new Event('single-spa:first-mount'));

      expect(effect).toHaveBeenCalledTimes(1);
    });
  });
});
