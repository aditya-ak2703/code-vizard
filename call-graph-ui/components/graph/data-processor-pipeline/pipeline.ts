import { IPipe } from "./pipes/IPipe";

// Type helper to get the input type of the first pipe
export type FirstPipeInput<T extends IPipe<any, any>[]> = T extends [IPipe<infer IN, any>, ...any[]] ? IN : never;

// Type helper to get the output type of the last pipe
export type LastPipeOutput<T extends IPipe<any, any>[]> = T extends [...any[], IPipe<any, infer OUT>] ? OUT : never;

/**
 * Pipeline for data processing (typical data processing pipeline pattern)
 */
export class Pipeline<T extends IPipe<any, any>[] = []> {
    private pipes: T = [] as any;

    withPipe<IN, OUT>(pipe: IPipe<IN, OUT>): Pipeline<[...T, IPipe<IN, OUT>]> {
        const newPipeline = new Pipeline<[...T, IPipe<IN, OUT>]>();
        newPipeline.pipes = [...this.pipes, pipe] as unknown as [...T, IPipe<IN, OUT>];
        return newPipeline;
    }

    process(data: FirstPipeInput<T>): LastPipeOutput<T> {
        return this.pipes.reduce((acc, pipe) => pipe.process(acc), data) as LastPipeOutput<T>;
    }
}