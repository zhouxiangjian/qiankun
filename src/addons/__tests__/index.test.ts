import getAddOns from '../index';

describe('addons/index', () => {
  it('should return merged lifecycle hooks from all addons', () => {
    const addons = getAddOns(window, '/');

    expect(addons.beforeLoad).toBeDefined();
    expect(addons.beforeMount).toBeDefined();
    expect(addons.beforeUnmount).toBeDefined();
  });

  it('beforeLoad should be an array of functions', () => {
    const addons = getAddOns(window, '/app/');

    expect(Array.isArray(addons.beforeLoad)).toBe(true);
    (addons.beforeLoad as Function[]).forEach((fn) => {
      expect(typeof fn).toBe('function');
    });
  });

  it('beforeMount should be an array of functions', () => {
    const addons = getAddOns(window, '/app/');

    expect(Array.isArray(addons.beforeMount)).toBe(true);
    (addons.beforeMount as Function[]).forEach((fn) => {
      expect(typeof fn).toBe('function');
    });
  });

  it('beforeUnmount should be an array of functions', () => {
    const addons = getAddOns(window, '/app/');

    expect(Array.isArray(addons.beforeUnmount)).toBe(true);
    (addons.beforeUnmount as Function[]).forEach((fn) => {
      expect(typeof fn).toBe('function');
    });
  });

  it('should merge engineFlag and runtimePublicPath addons', () => {
    const addons = getAddOns(window, '/');

    // Both engineFlag and runtimePublicPath provide beforeLoad, beforeMount, beforeUnmount
    expect((addons.beforeLoad as Function[]).length).toBe(2);
    expect((addons.beforeMount as Function[]).length).toBe(2);
    expect((addons.beforeUnmount as Function[]).length).toBe(2);
  });
});
