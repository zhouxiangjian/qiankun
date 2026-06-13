import { SandBoxType } from '../../interfaces';
import SnapshotSandbox from '../snapshotSandbox';

describe('SnapshotSandbox', () => {
  let sandbox: SnapshotSandbox;

  beforeEach(() => {
    sandbox = new SnapshotSandbox('test-snapshot');
  });

  afterEach(() => {
    // Only call inactive if the sandbox has been activated at least once
    // (windowSnapshot must be initialized via active() before inactive() can run)
  });

  it('should initialize with correct properties', () => {
    expect(sandbox.name).toBe('test-snapshot');
    expect(sandbox.type).toBe(SandBoxType.Snapshot);
    expect(sandbox.proxy).toBe(window);
    expect(sandbox.sandboxRunning).toBe(true);
  });

  it('should take a snapshot and restore on inactive', () => {
    sandbox.active();

    (window as any).__test_snapshot_prop__ = 'sandbox-value';
    expect((window as any).__test_snapshot_prop__).toBe('sandbox-value');

    sandbox.inactive();

    expect((window as any).__test_snapshot_prop__).toBeUndefined();
    expect(sandbox.sandboxRunning).toBe(false);
  });

  it('should restore modified properties when re-activated', () => {
    sandbox.active();

    (window as any).__test_snapshot_prop2__ = 'first-value';

    sandbox.inactive();
    expect((window as any).__test_snapshot_prop2__).toBeUndefined();

    sandbox.active();
    expect((window as any).__test_snapshot_prop2__).toBe('first-value');

    // cleanup
    delete (window as any).__test_snapshot_prop2__;
    sandbox.inactive();
  });

  it('should handle multiple active/inactive cycles', () => {
    sandbox.active();
    (window as any).__test_snapshot_cycle__ = 'v1';
    sandbox.inactive();
    expect((window as any).__test_snapshot_cycle__).toBeUndefined();

    sandbox.active();
    expect((window as any).__test_snapshot_cycle__).toBe('v1');
    (window as any).__test_snapshot_cycle__ = 'v2';
    sandbox.inactive();
    expect((window as any).__test_snapshot_cycle__).toBeUndefined();

    sandbox.active();
    expect((window as any).__test_snapshot_cycle__).toBe('v2');

    delete (window as any).__test_snapshot_cycle__;
    sandbox.inactive();
  });

  it('should set sandboxRunning to true on active and false on inactive', () => {
    sandbox.active();
    expect(sandbox.sandboxRunning).toBe(true);

    sandbox.inactive();
    expect(sandbox.sandboxRunning).toBe(false);
  });

  it('patchDocument should be a no-op', () => {
    expect(() => sandbox.patchDocument()).not.toThrow();
  });

  it('should log info in development mode on inactive', () => {
    const infoSpy = jest.spyOn(console, 'info').mockImplementation(() => {});
    const origEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'development';

    sandbox.active();
    (window as any).__test_dev_log__ = 'logged';
    sandbox.inactive();

    expect(infoSpy).toHaveBeenCalled();

    process.env.NODE_ENV = origEnv;
    infoSpy.mockRestore();
  });
});
