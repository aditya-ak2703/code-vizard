export interface IPipe<IN, OUT> {
    process(data: IN): OUT;
}