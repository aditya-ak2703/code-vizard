import { CHARACTER_WIDTH, GROUP_HEADER, GROUP_PADDING, MIN_GROUP_HEIGHT, MIN_GROUP_WIDTH, NODE_HEIGHT, NODE_SPACING } from "../constants";
import { IPipe } from "./IPipe";
import { IGroupNodeOutput } from "./group-nodes";

/**
 * Calculates the dimensions of each group which represent a box in svg
 * width is calculated based on the longest node name
 * height is calculated based on the number of nodes
 */
export default class CalculateGroupDimensions implements IPipe<IGroupNodeOutput, ICalculateDimensionsOutput> {

    process(data: IGroupNodeOutput): ICalculateDimensionsOutput {
        const groups = Object.keys(data.nodesMappedByGroup);
        const outData: ICalculateDimensionsOutput = {
            ...data,
            groupDimensions: {}
        };
        groups.forEach((group) => {
            const nodes = data.nodesMappedByGroup[group];
            // get maximum characters length to calculate width
            const maxNodeNameLength = Math.max(...nodes.map((node: any) => node.name.length));

            // Calculate width based on longest node name (approximate 8px per character)
            const nodeWidth = Math.max(
                maxNodeNameLength * CHARACTER_WIDTH + GROUP_PADDING * 2, // width as per max charactes in nodes
                MIN_GROUP_WIDTH - 2 * GROUP_PADDING // width as per min group width
            );
            const groupWidth = nodeWidth + 2 * GROUP_PADDING;

            // Calculate height based on number of nodes
            const totalNodeHeight = nodes.length * NODE_HEIGHT + (nodes.length + 1) * NODE_SPACING;
            const groupHeight = Math.max(totalNodeHeight + GROUP_HEADER, MIN_GROUP_HEIGHT); // 80px for title and padding

            outData.groupDimensions[group] = { width: groupWidth, height: groupHeight };
        });
        return outData;
    }

}

export interface IDimension {
    width: number;
    height: number
}

export interface ICalculateDimensionsOutput extends IGroupNodeOutput {
    groupDimensions: { [key: string]: IDimension }
}