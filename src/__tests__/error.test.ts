import { QiankunError } from '../error';

describe('QiankunError', () => {
  it('should create an error with the [qiankun] prefix', () => {
    const error = new QiankunError('something went wrong');
    expect(error.message).toBe('[qiankun]: something went wrong');
  });

  it('should be an instance of Error', () => {
    const error = new QiankunError('test');
    expect(error).toBeInstanceOf(Error);
    expect(error).toBeInstanceOf(QiankunError);
  });

  it('should have a proper stack trace', () => {
    const error = new QiankunError('stack test');
    expect(error.stack).toBeDefined();
  });

  it('should handle empty message', () => {
    const error = new QiankunError('');
    expect(error.message).toBe('[qiankun]: ');
  });
});
