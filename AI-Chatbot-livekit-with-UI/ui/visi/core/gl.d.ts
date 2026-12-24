export type Program = {
    /** Sets a float, vec2, vec3 or vec4 uniform by name. */
    set: (name: string, x: number, y?: number, z?: number, w?: number) => void;
    /** Sets an array of vec2, vec3 or vec4 uniforms from a flat list. */
    setList: (name: string, size: 2 | 3 | 4, values: number[]) => void;
    /** Uploads RGBA bytes as a smoothly read texture on `unit` and points a sampler at it. A later call writes over the same texture. */
    table: (name: string, unit: number, width: number, height: number, bytes: Uint8Array) => void;
};
/** Compiles the figure's shader and binds a full-screen triangle. */
export declare function createProgram(gl: WebGLRenderingContext): Program;
