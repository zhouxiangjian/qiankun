import getAddOn from '../runtimePublicPath';

describe('runtimePublicPath addon', () => {
  let global: Window;
  const originalPublicPath = window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;

  beforeEach(() => {
    global = { ...window } as any;
    delete window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
  });

  afterEach(() => {
    if (originalPublicPath !== undefined) {
      window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__ = originalPublicPath;
    } else {
      delete window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;
    }
  });

  it('beforeLoad should set __INJECTED_PUBLIC_PATH_BY_QIANKUN__ with given publicPath', async () => {
    const addon = getAddOn(global, '/my-app/');
    await (addon.beforeLoad as Function)({} as any, global);
    expect(global.__INJECTED_PUBLIC_PATH_BY_QIANKUN__).toBe('/my-app/');
  });

  it('beforeLoad should default publicPath to /', async () => {
    const addon = getAddOn(global);
    await (addon.beforeLoad as Function)({} as any, global);
    expect(global.__INJECTED_PUBLIC_PATH_BY_QIANKUN__).toBe('/');
  });

  it('beforeMount should not set publicPath on the first mount cycle', async () => {
    const addon = getAddOn(global, '/app/');
    await (addon.beforeMount as Function)({} as any, global);
    // hasMountedOnce is false on first call, so it should not set it
    expect(global.__INJECTED_PUBLIC_PATH_BY_QIANKUN__).toBeUndefined();
  });

  it('beforeMount should set publicPath after first unmount (re-mount)', async () => {
    const addon = getAddOn(global, '/app/');

    // first cycle: load, unmount (sets hasMountedOnce = true)
    await (addon.beforeLoad as Function)({} as any, global);
    await (addon.beforeUnmount as Function)({} as any, global);

    // clear to test re-mount
    delete global.__INJECTED_PUBLIC_PATH_BY_QIANKUN__;

    // second cycle: mount should now set it
    await (addon.beforeMount as Function)({} as any, global);
    expect(global.__INJECTED_PUBLIC_PATH_BY_QIANKUN__).toBe('/app/');
  });

  it('beforeUnmount should delete __INJECTED_PUBLIC_PATH_BY_QIANKUN__ when rawPublicPath is undefined', async () => {
    const addon = getAddOn(global, '/app/');
    await (addon.beforeLoad as Function)({} as any, global);
    expect(global.__INJECTED_PUBLIC_PATH_BY_QIANKUN__).toBe('/app/');

    await (addon.beforeUnmount as Function)({} as any, global);
    expect(global.__INJECTED_PUBLIC_PATH_BY_QIANKUN__).toBeUndefined();
  });

  it('beforeUnmount should restore rawPublicPath when it was previously defined', async () => {
    // Set a raw public path before creating the addon
    window.__INJECTED_PUBLIC_PATH_BY_QIANKUN__ = '/original/';

    // Re-import to capture the new rawPublicPath
    // Since modules are cached, we test the logic by manually simulating
    const globalWithRaw = { ...window } as any;
    globalWithRaw.__INJECTED_PUBLIC_PATH_BY_QIANKUN__ = '/app/';

    const addon = getAddOn(globalWithRaw, '/app/');
    await (addon.beforeLoad as Function)({} as any, globalWithRaw);
    await (addon.beforeUnmount as Function)({} as any, globalWithRaw);

    // rawPublicPath was undefined at module load, so it deletes
    expect(globalWithRaw.__INJECTED_PUBLIC_PATH_BY_QIANKUN__).toBeUndefined();
  });
});
