import { IGraph, INode } from "@/model/IGraph";
import { IPipe } from "./IPipe";

/**
 * Adds a nodesMappedByGroup field to input data and groups nodes by their group
 */
export default class GroupNodes implements IPipe<IGraph, IGroupNodeOutput> {

    process(data: IGraph): IGroupNodeOutput {
        // Group nodes by their group
        const groupNodes = data ? data.nodes.reduce((acc: { [key: string]: INode[] }, node: INode) => {
            const group = node.group || 'default';
            if (!acc[group]) {
                acc[group] = [];
            }
            acc[group].push(node);
            return acc;
        }, {}) : {};

        return {
            data,
            nodesMappedByGroup: groupNodes,
            nodesMappedByNodeId: data.nodes.reduce((acc, node) => ({...acc, [node.id]: node}), {})
        };
    }

}

export interface IGroupNodeOutput {

    /**Original input data */
    data: IGraph;

    /**
     * Grouped nodes by their group. key is {@link IGraphNode.group}
     */
    nodesMappedByGroup: {
        [key: string]: INode[];
    };

    nodesMappedByNodeId: {
        [key: string]: INode
    }
}