import { GROUP_PADDING, GROUP_HEADER, NODE_SPACING, NODE_HEIGHT } from "../constants";
import { IPipe } from "./IPipe";
import { IGroupPosition, ILayoutGroupOutput } from "./layout-groups";

/**
 * Adds a nodesMappedByGroup field to input data and groups nodes by their group
 */
export default class CalculateElementPositions implements IPipe<ILayoutGroupOutput, IElementPositionExtentedOutput> {

    process(data: ILayoutGroupOutput): IElementPositionExtentedOutput {

        const elementPositions: IElementPositionExtentedOutput['elementPositions'] = {};
        
        function calcElementRect(groupNode: IGroupPosition) {
            const elementNodes = data.nodesMappedByGroup[groupNode.group];
            elementNodes.forEach((elNode, index) => {
                elementPositions[elNode.id] = {
                    x: groupNode.x + GROUP_PADDING,
                    y: groupNode.y + GROUP_HEADER + (1+ index)*NODE_SPACING + index*NODE_HEIGHT ,
                    width: data.groupDimensions[groupNode.group].width - 2*GROUP_PADDING
                }
            });
        }
        data.groupTraversal.forEach(calcElementRect);

        return {
            ...data,
            elementPositions
        }
    }

}

export interface IElementPositionExtentedOutput extends ILayoutGroupOutput {

   elementPositions: {[key: string]: {
        x: number,
        y: number,
        width: number
    }};
}