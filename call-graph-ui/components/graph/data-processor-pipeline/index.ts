import { Pipeline } from "./pipeline";
import GroupNodes from "./pipes/group-nodes";
import CalculateGroupDimensions from "./pipes/calculate-group-dimensions";
import LayoutGroup from "./pipes/layout-groups";
import CalculateElementPositions from "./pipes/calculate-element-positions";

export const dataProcessorPipeline = new Pipeline()
    .withPipe(new GroupNodes())
    .withPipe(new CalculateGroupDimensions())
    .withPipe(new LayoutGroup())
    .withPipe(new CalculateElementPositions());

export type IProcessedData = ReturnType<typeof dataProcessorPipeline.process>;