import { HierarchyNode, stratify } from "d3";
import { IPipe } from "./IPipe";
import { ICalculateDimensionsOutput } from "./calculate-group-dimensions";
import { flextree, FlextreeNode } from 'd3-flextree';

/**
 * creates a layout for the groups to be displayed in svg
 */
export default class LayoutGroup implements IPipe<ICalculateDimensionsOutput, ILayoutGroupOutput> {

    process(data: ICalculateDimensionsOutput): ILayoutGroupOutput {

        const anchorGroup = this.findGroup(data.data.anchor, data);
        if (!anchorGroup) throw new Error("Anchor group not found");
        const { childrenMap, parentsMap } = this.buildGroupHierarchyMaps(data);
        const visitedGroups = new Set<string>();
        const relationshipsRight: Array<GroupRelationship> = [];
        const relationshipsLeft: Array<GroupRelationship> = [];
        this.buildChildrenGroupTree(anchorGroup, childrenMap, visitedGroups, relationshipsRight);
        visitedGroups.delete(anchorGroup);
        this.buildChildrenGroupTree(anchorGroup, parentsMap, visitedGroups, relationshipsLeft);

        const groupHierarchyLeft = stratify<GroupRelationship>()
            .id(d => d.group)
            .parentId(d => d.parent)
            (relationshipsLeft);
        const groupHierarchyRight = stratify<GroupRelationship>()
            .id(d => d.group)
            .parentId(d => d.parent)
            (relationshipsRight);

        const flexTree = flextree<GroupRelationship>({ })
            .nodeSize(n => [
                // For left-to-right orientation, breadth (x) should use node height,
                // and depth (y) should use node width to prevent overlaps.
                data.groupDimensions[n.data.group].height + 100,
                data.groupDimensions[n.data.group].width + 280]
            );

        const groupTreeRight = flexTree(groupHierarchyRight);
        const groupTreeLeft = flexTree(groupHierarchyLeft);

        // Hoirzaontal Layout
        const traversal = groupTreeRight.descendants().map(node => {    // x and y are center of node, and not the top left corner 
            let x = node.y;
            let y = node.x;
            x -= data.groupDimensions[node.data.group].width/2;
            y -= data.groupDimensions[node.data.group].height/2;

            return {x, y, group: node.data.group}
        });
        const offset = {x: groupTreeRight.y - groupTreeLeft.y, y: groupTreeLeft.x - groupTreeRight.x};
        groupTreeLeft.descendants().filter(data => data.data.group != anchorGroup).forEach(node => {
            let x = -(node.y + offset.x)
            let y = node.x;
            x -= data.groupDimensions[node.data.group].width/2;
            y -= data.groupDimensions[node.data.group].height/2;
            traversal.push({x, y, group: node.data.group});
        });


        return {
            ...data,
            groupHierarchyLeft,
            groupTreeLeft,
            groupHierarchyRight,
            groupTreeRight,
            groupTraversal: traversal
        }
    }

    private findGroup(nodeId: string, data: ICalculateDimensionsOutput): string | undefined {
        return data.data.nodes.find(node => node.id === nodeId)?.group || 'default';
    }

    private buildGroupHierarchyMaps(data: ICalculateDimensionsOutput) {
        // Build adjacency lists for efficient traversal
        const childrenMap: { [key: string]: string[] } = {};
        const parentsMap: { [key: string]: string[] } = {};

        // Initialize maps
        Object.keys(data.nodesMappedByGroup).forEach(group => {
            childrenMap[group] = [];
            parentsMap[group] = [];
        });

        // Build relationships from edges
        data.data.edges.forEach((edge: any) => {
            const sourceNode = data.data.nodes.find((node: any) => node.id === edge.source);
            const targetNode = data.data.nodes.find((node: any) => node.id === edge.target);

            if (sourceNode && targetNode) {
                const sourceGroup = sourceNode.group;
                const targetGroup = targetNode.group;

                if (sourceGroup !== targetGroup) {
                    // Add child relationship
                    if (!childrenMap[sourceGroup].includes(targetGroup)) {
                        childrenMap[sourceGroup].push(targetGroup);
                    }
                    // Add parent relationship
                    if (!parentsMap[targetGroup].includes(sourceGroup)) {
                        parentsMap[targetGroup].push(sourceGroup);
                    }
                }
            }
        });

        return { childrenMap, parentsMap };
    }

    private buildChildrenGroupTree(anchorGroup: string, childrenMap: { [key: string]: string[] }, visitedGroups: Set<string>, relationships: Array<GroupRelationship>) {
        const queue: { group: string, parent: string | null }[] = [{ group: anchorGroup, parent: null }];
        while (queue.length > 0) {
            const { group, parent } = queue.shift()!;

            if (!group || visitedGroups.has(group)) continue;
            visitedGroups.add(group);
            relationships.push({ group, parent });

            // Add parents to queue for next level
            childrenMap[group].forEach(childGroup => {
                if (!visitedGroups.has(childGroup)) {
                    queue.push({ group: childGroup, parent: group });
                }
            });
        }
    }
}

export interface GroupRelationship {
    group: string;
    parent: string | null;
}

export interface IGroupPosition {
    x: number;
    y: number;
    group: string;
}

export interface ILayoutGroupOutput extends ICalculateDimensionsOutput {
    groupHierarchyLeft: HierarchyNode<GroupRelationship>;
    groupTreeLeft: FlextreeNode<GroupRelationship>;
    groupHierarchyRight: HierarchyNode<GroupRelationship>;
    groupTreeRight: FlextreeNode<GroupRelationship>;
    groupTraversal: IGroupPosition[]
}