import { useCallback, useContext, useEffect, useRef, useState } from "react";
import { LayoutGroupContext } from "../Context";
import { GROUP_HEADER } from "../data-processor-pipeline/constants";
import Element from '../element/Element';
import styles from './group.module.scss';

interface GroupProps {
    node: {x: number, y: number, group: string};
}

export default function Group({node}: GroupProps) {
    const groupId = node.group;
    const {layoutData, updateGroupPosition} = useContext(LayoutGroupContext);
    const [isMouseDown, updateIsMouseDown] = useState(false);
    const [refData, updateRefData] = useState<{x: number, y: number, mouseDownX: number, mouseDownY: number, point?: any, el?: any}>({
        x: 0,
        y: 0,
        mouseDownX: 0, 
        mouseDownY: 0
    });
    const [mouseMovePosition, updateMouseMovePosition] = useState<{mouseMoveX: number, mouseMoveY: number}>({mouseMoveX: 0, mouseMoveY: 0});
    const svgRef = useRef<any>(undefined);


    const width =  layoutData.groupDimensions[groupId].width;
    const height = layoutData.groupDimensions[groupId].height;
    const x = node.x;
    const y = node.y;
    const elementNodes = layoutData.nodesMappedByGroup[groupId];



    const onMouseMove = useCallback(function (ev: any) {
        updateMouseMovePosition({
            mouseMoveX: ev.pageX,
            mouseMoveY: ev.pageY
        })
    }, [])

    const onMouseUp = useCallback(function () {
        console.log("mouse up from group");
        updateIsMouseDown(false);
        document.removeEventListener('mousemove', onMouseMove)
    }, [])

    useEffect(function () {
        document.addEventListener('mouseup', onMouseUp);
        return () => {
            document.removeEventListener('mouseup', onMouseUp);
            document.removeEventListener('mousemove', onMouseMove);
        }
    }, []);


    useEffect(function () {
        if(isMouseDown && refData.point && refData.el) {
            const svgPoint = refData.point;
            svgPoint.x = mouseMovePosition.mouseMoveX;
            svgPoint.y = mouseMovePosition.mouseMoveY;
            const svgCoords = svgPoint.matrixTransform(refData.el.getScreenCTM()?.inverse());
            const dx = svgCoords.x - refData.mouseDownX;
            const dy = svgCoords.y - refData.mouseDownY;
            updateGroupPosition?.(refData.x + dx, refData.y+dy, groupId);
        }
    }, [mouseMovePosition]);

    return (
        <g>
            <g>
                <rect x={x} y={y} 
                    onMouseDown={(ev) => {
                        updateIsMouseDown(true);
                        const svgElement = ev.currentTarget.ownerSVGElement;
                        if(!svgElement) return;
                        const svgPoint = svgElement.createSVGPoint();
                        svgPoint.x = ev.pageX;
                        svgPoint.y = ev.pageY;
                        svgRef.current = svgPoint;
                        const svgCoords = svgPoint.matrixTransform(svgElement.getScreenCTM()?.inverse());
                        updateRefData({
                            ...refData,
                            mouseDownX: svgCoords.x,
                            mouseDownY: svgCoords.y,
                            x, y,
                            point: svgPoint,
                            el: svgElement
                        });
                        document.addEventListener('mousemove', onMouseMove);
                    }}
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