"use client"
import { LayoutGroupContext } from "./Context";
import { VIEW_BOX_MARGIN } from "./data-processor-pipeline/constants";
import Group from "./group/Group";
import Path from "./path/Path";
import useLoadGraph from "./useLoadGraph";
import styles from './graph.module.scss';

export default function Component() {
    const { data, processedData } = useLoadGraph();

    if (!data || !processedData) {
        return <div>
            Loading...
        </div>;
    }

    console.log('processedData = ', processedData);

    // Calculate viewBox to ensure proper scaling and centering
    const viewBoxX = Math.min(...processedData.groupTraversal.map(node => node.x ?? 0)) - VIEW_BOX_MARGIN;
    const viewBoxY = Math.min(...processedData.groupTraversal.map(node => node.y ?? 0)) - VIEW_BOX_MARGIN;
    const maxX = Math.max(...processedData.groupTraversal.map(node => (node.x ?? 0) + processedData.groupDimensions[node.group].width)) + VIEW_BOX_MARGIN;
    const maxY = Math.max(...processedData.groupTraversal.map(node => (node.y ?? 0) + processedData.groupDimensions[node.group].height)) + VIEW_BOX_MARGIN;
    const viewBoxWidth = maxX - viewBoxX;
    const viewBoxHeight = maxY - viewBoxY;

    return (
        <LayoutGroupContext.Provider value={{ layoutData: processedData }}>
            <div style={{ height: '100vh', width: '100vw', overflow: 'auto' }}>
                {data && (
                    <svg
                        width="100%"
                        height="100%"
                        viewBox={`${viewBoxX} ${viewBoxY} ${viewBoxWidth} ${viewBoxHeight}`}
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
