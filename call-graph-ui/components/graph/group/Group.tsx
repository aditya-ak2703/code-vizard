import { useContext } from "react";
import { LayoutGroupContext } from "../Context";
import { GROUP_HEADER } from "../data-processor-pipeline/constants";
import Element from '../element/Element';
import styles from './group.module.scss';

interface GroupProps {
    node: {x: number, y: number, group: string};
}

export default function Group({node}: GroupProps) {
    const groupId = node.group;
    const {layoutData} = useContext(LayoutGroupContext);

    const width =  layoutData.groupDimensions[groupId].width;
    const height = layoutData.groupDimensions[groupId].height;
    const x = node.x;
    const y = node.y;
    const elementNodes = layoutData.nodesMappedByGroup[groupId];

    return (
        <g>
            <g>
                <rect x={x} y={y}
                    className={styles.groupRect}
                    width={width}
                    height={height}
                />
                {/* Group title */}
                <text
                    x={x + width / 2}
                    y={y + GROUP_HEADER / 2 + 7}
                    className={styles.groupTitle}
                >
                    {node.group}
                </text>
            </g>

            {elementNodes.map((elNode) => (<Element node={elNode} key={elNode.id}/>))}
        </g>
    );
}