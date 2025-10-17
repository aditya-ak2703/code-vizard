import { INode } from "@/model/IGraph";
import { NODE_HEIGHT } from "@/components/graph/data-processor-pipeline/constants";
import { useContext } from "react";
import { LayoutGroupContext } from "../Context";
import styles from './element.module.scss';

export interface IElementProps {
    node: INode
}

export default function Element({ node }: IElementProps) {
    const {layoutData} = useContext(LayoutGroupContext);
    

    const dims = layoutData.elementPositions[node.id];
    console.log("el nodei with id ", node.id, "updating...", dims);

    return (
        <g>
            <rect
                className={styles.elementContainer}
                x={dims.x}
                y={dims.y}
                width={dims.width}
                height={NODE_HEIGHT}
            />
            <text
                x={dims.x + dims.width/2}
                y={dims.y + NODE_HEIGHT / 2 + 4}
                className={styles.elementText}
            >
                {node.name}
            </text>
        </g>
    )
}