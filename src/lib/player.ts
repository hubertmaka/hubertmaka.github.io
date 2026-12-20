/** Plays several versions of one recording in sync, so switching between them keeps the position. */
export class SyncPlayer {
  /** Only one recording may sound at a time. */
  private static current?: SyncPlayer;
  playing = false;
  onEnd?: () => void;
  onInterrupt?: () => void;
  /** False once the visitor stops a recording that is still loading. */
  private wanted = false;
  private context?: AudioContext;
  private buffers: Promise<AudioBuffer[]> | undefined;
  private gains: GainNode[] = [];
  private sources: AudioBufferSourceNode[] = [];
  private active = 0;
  private offset = 0;
  private startedAt = 0;
  private length = 0;

  constructor(private readonly urls: string[]) {}

  get duration() { return this.length; }
  get position() {
    if (!this.playing || !this.context) return this.offset;
    return Math.min(this.length, this.offset + this.context.currentTime - this.startedAt);
  }

  /** Call from a click handler: browsers allow sound only after one. */
  async play() {
    if (this.playing) return;
    this.wanted = true;
    if (SyncPlayer.current !== this) {
      const other = SyncPlayer.current;
      SyncPlayer.current = this;
      other?.pause();
      other?.onInterrupt?.();
    }
    const context = (this.context ??= new AudioContext());
    const resumed = context.resume();
    this.buffers ??= Promise.all(this.urls.map(async (url) => {
      const response = await fetch(url);
      if (!response.ok) throw new Error(`Recording download failed: ${response.status}`);
      return context.decodeAudioData(await response.arrayBuffer());
    }));
    const downloaded = this.buffers.catch((error: unknown) => { this.buffers = undefined; throw error; });
    const [buffers] = await Promise.all([downloaded, resumed]);
    if (!this.wanted || this.playing || context.state === 'closed') return;
    this.length = Math.min(...buffers.map((buffer) => buffer.duration));
    if (this.offset >= this.length - 0.05) this.offset = 0;
    const start = context.currentTime + 0.02;
    this.gains = buffers.map((_, index) => {
      const gain = new GainNode(context, { gain: index === this.active ? 1 : 0 });
      gain.connect(context.destination);
      return gain;
    });
    this.sources = buffers.map((buffer, index) => {
      const source = new AudioBufferSourceNode(context, { buffer });
      source.connect(this.gains[index]!);
      source.start(start, this.offset);
      return source;
    });
    this.startedAt = start;
    this.playing = true;
    const [first] = this.sources;
    first!.onended = () => {
      if (this.sources[0] !== first || !this.playing) return;
      this.stopSources();
      this.offset = 0;
      this.onEnd?.();
    };
  }

  pause() {
    this.wanted = false;
    if (!this.playing) return;
    this.offset = this.position;
    this.stopSources();
  }

  choose(index: number) {
    if (index === this.active) return;
    this.active = index;
    this.gains.forEach((gain, i) => gain.gain.setTargetAtTime(i === index ? 1 : 0, this.context!.currentTime, 0.015));
  }

  close() {
    this.wanted = false;
    this.stopSources();
    if (SyncPlayer.current === this) SyncPlayer.current = undefined;
    if (this.context && this.context.state !== 'closed') void this.context.close();
    this.context = undefined;
    this.buffers = undefined;
  }

  private stopSources() {
    this.playing = false;
    for (const source of this.sources) { source.onended = null; source.stop(); }
    for (const gain of this.gains) gain.disconnect();
    this.sources = [];
    this.gains = [];
  }
}
