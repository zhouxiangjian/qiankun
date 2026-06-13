import getAddOn from '../engineFlag';

describe('engineFlag addon', () => {
  let global: Window;

  beforeEach(() => {
    global = { ...window } as any;
  });

  it('beforeLoad should set __POWERED_BY_QIANKUN__ to true', async () => {
    const addon = getAddOn(global);
    expect(global.__POWERED_BY_QIANKUN__).toBeUndefined();

    await (addon.beforeLoad as Function)({} as any, global);
    expect(global.__POWERED_BY_QIANKUN__).toBe(true);
  });

  it('beforeMount should set __POWERED_BY_QIANKUN__ to true', async () => {
    const addon = getAddOn(global);

    await (addon.beforeMount as Function)({} as any, global);
    expect(global.__POWERED_BY_QIANKUN__).toBe(true);
  });

  it('beforeUnmount should delete __POWERED_BY_QIANKUN__', async () => {
    const addon = getAddOn(global);

    await (addon.beforeLoad as Function)({} as any, global);
    expect(global.__POWERED_BY_QIANKUN__).toBe(true);

    await (addon.beforeUnmount as Function)({} as any, global);
    expect(global.__POWERED_BY_QIANKUN__).toBeUndefined();
  });

  it('full lifecycle: beforeLoad -> beforeMount -> beforeUnmount', async () => {
    const addon = getAddOn(global);

    await (addon.beforeLoad as Function)({} as any, global);
    expect(global.__POWERED_BY_QIANKUN__).toBe(true);

    await (addon.beforeMount as Function)({} as any, global);
    expect(global.__POWERED_BY_QIANKUN__).toBe(true);

    await (addon.beforeUnmount as Function)({} as any, global);
    expect(global.__POWERED_BY_QIANKUN__).toBeUndefined();
  });
});
