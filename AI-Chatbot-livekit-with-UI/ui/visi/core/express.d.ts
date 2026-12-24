import type { VisiStore } from "./state.ts";
export type ExpressTool = {
    name: string;
    /** Tells the model what the tool does and when to call it. */
    description: string;
    /** The input as JSON Schema. */
    schema: {
        type: "object";
        properties: {
            pleasure: {
                type: "number";
                description: string;
            };
            arousal: {
                type: "number";
                description: string;
            };
            dominance: {
                type: "number";
                description: string;
            };
            hold: {
                type: "number";
                description: string;
            };
            gesture: {
                type: "string";
                enum: string[];
                description: string;
            };
        };
        required: ["pleasure", "arousal", "dominance"];
        additionalProperties: false;
    };
    /** Takes what the model sent and shows it. It never throws. The line it returns goes back to the model as the tool's result. */
    run: (input: unknown) => string;
};
/** The `express` tool for one visi. */
export declare function expressTool(visi: VisiStore): ExpressTool;
