import { useContext } from "react";
import { LayoutGroupContext } from "../Context";
import { NODE_HEIGHT } from "../data-processor-pipeline/constants";
import styles from './Path.module.scss';

export interface IPathProps {
    source: string;
    target: string;
}

export default function Path({ source, target }: IPathProps) {

    const { layoutData } = useContext(LayoutGroupContext);

    const sourcePos = layoutData.elementPositions[source];
    const targetPos = layoutData.elementPositions[target];

    let sx = sourcePos.x + sourcePos.width;
    const sy = sourcePos.y + NODE_HEIGHT / 2;

    let tx = targetPos.x;
    const ty = targetPos.y + NODE_HEIGHT / 2;

    let midX = (sx+tx)/2;
    let controlY1 = Math.min(sy, ty) + Math.abs(sy-ty)/5;
    let controlY2 = Math.max(sy, ty) - Math.abs(sy-ty)/5;

    if ((targetPos.x + targetPos.width) >= sourcePos.x && targetPos.x <= (sourcePos.x + sourcePos.width)) {
        sx = sourcePos.x;
        tx = targetPos.x;
        midX = Math.min(sourcePos.x, targetPos.x) - 150;
    } else if (sx > tx) {
        sx = sourcePos.x;
        tx = targetPos.x + targetPos.width;
    }

    if(ty < sy) {
        [controlY1, controlY2] = [controlY2, controlY1];
    }


    const path = `M ${sx} ${sy} C ${midX} ${controlY1} ${midX} ${controlY2} ${tx} ${ty}`;

    return (<g>
        <path d={path} className={styles.invisiblePath}/>
        <path d={path} className={styles.path} />
    </g>)
}
