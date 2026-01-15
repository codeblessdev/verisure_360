declare module 'marzipano' {
  export class Viewer {
    constructor(element: HTMLElement);
    createScene(options: SceneOptions): Scene;
    destroy(): void;
  }

  export class Scene {
    switchTo(options?: { transitionDuration?: number }): void;
    hotspotContainer(): HotspotContainer;
  }

  export interface SceneOptions {
    source: ImageUrlSource;
    geometry: EquirectGeometry;
    view: RectilinearView;
    pinFirstLevel?: boolean;
  }

  export class ImageUrlSource {
    static fromString(url: string): ImageUrlSource;
  }

  export class EquirectGeometry {
    constructor(levels: Array<{ width: number }>);
  }

  export class RectilinearView {
    constructor(params: { yaw: number; pitch: number; fov?: number }, limiter?: any);
    static limit: {
      traditional(resolution: number, fov: number): any;
    };
  }

  export class HotspotContainer {
    createHotspot(element: HTMLElement, position: { yaw: number; pitch: number }): void;
    destroyAll(): void;
  }
}
