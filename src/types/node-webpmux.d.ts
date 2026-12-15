declare module 'node-webpmux' {
  interface FrameOptions {
    buffer: Buffer;
    delay?: number;
    dispose?: boolean;
    blend?: boolean;
  }
  interface SaveOptions {
    width: number;
    height: number;
    loops?: number;
    bgColor?: [number, number, number, number];
    frames: unknown[];
  }
  interface WebPImageStatic {
    generateFrame(opts: FrameOptions): Promise<unknown>;
    save(path: string, opts: SaveOptions): Promise<void>;
  }
  const WebP: {
    Image: WebPImageStatic;
  };
  export default WebP;
}
