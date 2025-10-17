"use client"
import { LayoutGroupContext } from "./Context";
import { VIEW_BOX_MARGIN } from "./data-processor-pipeline/constants";
import Group from "./group/Group";
import Path from "./path/Path";
import useLoadGraph from "./useLoadGraph";
import styles from './graph.module.scss';
import { useCallback, useEffect, useState } from "react";

export default function Component() {
    const { data, processedData, updateGroupPosition } = useLoadGraph();
    const [viewPort, updateViewPort] = useState('');
    console.log('processedData = ', processedData);

    const [isMouseDown, updateIsMouseDown] = useState(false);

    const onMouseDown = useCallback(function() {
        updateIsMouseDown(true);
    }, []);

    const onMouseUp = useCallback(function () {
        console.log("mouse up from index");
        updateIsMouseDown(false);
    }, [])

    useEffect(function () {
        document.addEventListener('mousedown', onMouseDown);
        document.addEventListener('mouseup', onMouseUp);
        return () => {
            document.removeEventListener('mousedown', onMouseDown);
            document.removeEventListener('mouseup', onMouseUp);
        }
    }, []);

    useEffect(function () {
        if(data && processedData && !isMouseDown) {
                // Calculate viewBox to ensure proper scaling and centering
                const viewBoxX = Math.min(...processedData.groupTraversal.map(node => node.x ?? 0)) - VIEW_BOX_MARGIN;
                const viewBoxY = Math.min(...processedData.groupTraversal.map(node => node.y ?? 0)) - VIEW_BOX_MARGIN;
                const maxX = Math.max(...processedData.groupTraversal.map(node => (node.x ?? 0) + processedData.groupDimensions[node.group].width)) + VIEW_BOX_MARGIN;
                const maxY = Math.max(...processedData.groupTraversal.map(node => (node.y ?? 0) + processedData.groupDimensions[node.group].height)) + VIEW_BOX_MARGIN;
                const viewBoxWidth = maxX - viewBoxX;
                const viewBoxHeight = maxY - viewBoxY;
                updateViewPort(`${viewBoxX} ${viewBoxY} ${viewBoxWidth} ${viewBoxHeight}`);
        }
    }, [processedData, isMouseDown]);

    if (!data || !processedData) {
        return <div>
            Loading...
        </div>;
    }

    

    return (
        <LayoutGroupContext.Provider value={{ layoutData: processedData, updateGroupPosition }}>
            <div style={{ height: '100vh', width: '100vw', overflow: 'auto' }}>
                {data && (
                    <svg
                        width="100%"
                        height="100%"
                        viewBox={viewPort}
                    >
                        {processedData.groupTraversal.map((node) => {
                            return <Group key={node.group} node={node} />;
                        })}
                        <g>
                            {data.edges.map((edge, index) => <Path source={edge.source} target={edge.target} key={index} />)}
                        </g>
                        {/* Arrow marker definitions */}
                        <defs>
                            <marker
                                id="arrowhead"
                                markerWidth="8"
                                markerHeight="6"
                                refX="6"
                                refY="3"
                                orient="auto"
                                markerUnits="strokeWidth"
                            >
                                <polygon
                                    points="0 0, 8 3, 0 6"
                                    className={styles.arrowMarker}
                                />
                            </marker>
                        </defs>
                    </svg>
                )}
            </div>
        </LayoutGroupContext.Provider>
    );
}
