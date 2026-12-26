declare module "curtainsjs" {
  export interface CurtainsUniform {
    name: string;
    type: string;
    value: number | number[];
  }

  export interface CurtainsParams {
    container?: HTMLElement | string | null;
    watchScroll?: boolean;
    pixelRatio?: number;
    production?: boolean;
    antialias?: boolean;
    alpha?: boolean;
  }

  export interface PlaneParams {
    vertexShader?: string;
    fragmentShader?: string;
    widthSegments?: number;
    heightSegments?: number;
    uniforms?: Record<string, CurtainsUniform>;
  }

  export class Plane {
    uniforms: Record<string, { value: number | number[] }>;
    constructor(curtains: Curtains, htmlElement: HTMLElement, params?: PlaneParams);
    onRender(callback: () => void): this;
    remove(): void;
  }

  export class Curtains {
    constructor(params?: CurtainsParams);
    onError(callback: () => void): this;
    onContextLost(callback: () => void): this;
    dispose(): void;
  }
}
