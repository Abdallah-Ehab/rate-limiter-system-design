export default interface CacheClient {
  get(key: string): Promise<string | null>;
  set(key: string, value: string | number): Promise<void>;
  increment(key: string): Promise<number>;
}
