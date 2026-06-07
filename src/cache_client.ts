
export default interface CacheClient {
  get(key: string): Promise<number | null>;
  set(key: string, value: number): Promise<void>;
  increment(key: string): Promise<number>;
}
