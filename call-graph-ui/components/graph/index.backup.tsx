// "use client"
// import { useState } from "react";
// import useLoadGraph from "./useLoadGraph";

// export default function Component() {
//     const {data} = useLoadGraph();
//     const [hoveredNode, setHoveredNode] = useState<string | null>(null);
//     const [hoveredEdge, setHoveredEdge] = useState<number | null>(null);

//     if(!data) {
//         return <div>
//             Loading
//             </div>;
//     }

//     // Group nodes by their group
//     const groupNodes = data ? data.nodes.reduce((acc: any, node: any) => {
//         const group = node.group || 'default';
//         if (!acc[group]) {
//             acc[group] = [];
//         }
//         acc[group].push(node);
//         return acc;
//     }, {}) : {};

//     // Get unique groups for layout
//     const groups = Object.keys(groupNodes);
    
//     // Calculate dynamic dimensions based on content
//     const nodeHeight = 20;
//     const nodeSpacing = 10;
//     const groupPadding = 20;
//     const groupSpacing = 200;
//     const minGroupWidth = 150;
//     const minGroupHeight = 200;
    
//     // Calculate dynamic group dimensions
//     const groupDimensions: { [key: string]: { width: number, height: number } } = {};
    
//     groups.forEach((group) => {
//         const nodes = groupNodes[group];
//         const maxNodeNameLength = Math.max(...nodes.map((node: any) => node.name.length));
        
//         // Calculate width based on longest node name (approximate 8px per character)
//         const nodeWidth = Math.max(maxNodeNameLength * 8 + 20, minGroupWidth - 2 * groupPadding);
//         const groupWidth = nodeWidth + 2 * groupPadding;
        
//         // Calculate height based on number of nodes
//         const totalNodeHeight = nodes.length * nodeHeight + (nodes.length - 1) * nodeSpacing;
//         const groupHeight = Math.max(totalNodeHeight + 80, minGroupHeight); // 80px for title and padding
        
//         groupDimensions[group] = { width: groupWidth, height: groupHeight };
//     });

//     // =========== End of Pipeline migration ===========
    
//     // Calculate positions for nodes within each group
//     const nodePositions: { [key: string]: { x: number, y: number } } = {};

//     // Level-order traversal layout algorithm
//     const groupPositions: { [key: string]: { x: number, y: number } } = {};
//     const placedGroups = new Set<string>();
    
//     // Find the anchor node and its group
//     const anchorNode = data.nodes.find((node: any) => node.id === data.anchor);
//     const anchorGroup = anchorNode ? anchorNode.group : groups[0];
    
//     // Place anchor group in the center
//     const centerX = 400; // Start with a reasonable center position
//     const anchorGroupHeight = groupDimensions[anchorGroup]?.height || minGroupHeight;
//     const anchorGroupY = 50 + (600 - anchorGroupHeight) / 2; // Center the anchor group vertically
//     groupPositions[anchorGroup] = { x: centerX, y: anchorGroupY };
//     placedGroups.add(anchorGroup);
    
//     // Build adjacency lists for efficient traversal
//     const childrenMap: { [key: string]: string[] } = {};
//     const parentsMap: { [key: string]: string[] } = {};
    
//     // Initialize maps
//     groups.forEach(group => {
//         childrenMap[group] = [];
//         parentsMap[group] = [];
//     });
    
//     // Build relationships from edges
//     data.edges.forEach((edge: any) => {
//         const sourceNode = data.nodes.find((node: any) => node.id === edge.source);
//         const targetNode = data.nodes.find((node: any) => node.id === edge.target);
        
//         if (sourceNode && targetNode) {
//             const sourceGroup = sourceNode.group;
//             const targetGroup = targetNode.group;
            
//             if (sourceGroup !== targetGroup) {
//                 // Add child relationship
//                 if (!childrenMap[sourceGroup].includes(targetGroup)) {
//                     childrenMap[sourceGroup].push(targetGroup);
//                 }
//                 // Add parent relationship
//                 if (!parentsMap[targetGroup].includes(sourceGroup)) {
//                     parentsMap[targetGroup].push(sourceGroup);
//                 }
//             }
//         }
//     });
    
//     // Level-order traversal for children (to the right)
//     const placeChildrenLevelOrder = () => {
//         const queue: { group: string, level: number }[] = [{ group: anchorGroup, level: 0 }];
//         const visited = new Set<string>();
//         const levelGroups: { [level: number]: string[] } = {};
        
//         while (queue.length > 0) {
//             const { group, level } = queue.shift()!;
            
//             if (visited.has(group)) continue;
//             visited.add(group);
            
//             // Add to level groups
//             if (!levelGroups[level]) {
//                 levelGroups[level] = [];
//             }
//             levelGroups[level].push(group);
            
//             // Add children to queue for next level
//             childrenMap[group].forEach(childGroup => {
//                 if (!visited.has(childGroup)) {
//                     queue.push({ group: childGroup, level: level + 1 });
//                 }
//             });
//         }
        
//         // Place groups level by level
//         Object.keys(levelGroups).forEach(levelStr => {
//             const level = parseInt(levelStr);
//             const groupsAtLevel = levelGroups[level];
            
//             if (level === 0) return; // Skip anchor level, already placed
            
//             // Calculate X position for this level
//             let levelX = centerX;
//             for (let i = 1; i <= level; i++) {
//                 levelX += groupSpacing + 200; // Use a reasonable group width
//             }
            
//             // Calculate total height needed for all groups at this level
//             const totalHeight = groupsAtLevel.reduce((sum, group) => {
//                 return sum + groupDimensions[group].height;
//             }, 0) + (groupsAtLevel.length - 1) * groupSpacing;
            
//             // Calculate starting Y position to center all groups
//             const startY = 50 + (600 - totalHeight) / 2; // 600 is approximate viewport height
            
//             // Place groups at this level with center alignment
//             let currentY = startY;
//             groupsAtLevel.forEach((group) => {
//                 if (!placedGroups.has(group)) {
//                     groupPositions[group] = { x: levelX, y: currentY };
//                     placedGroups.add(group);
//                     currentY += groupDimensions[group].height + groupSpacing;
//                 }
//             });
//         });
//     };
    
//     // Level-order traversal for parents (to the left)
//     const placeParentsLevelOrder = () => {
//         const queue: { group: string, level: number }[] = [{ group: anchorGroup, level: 0 }];
//         const visited = new Set<string>();
//         const levelGroups: { [level: number]: string[] } = {};
        
//         while (queue.length > 0) {
//             const { group, level } = queue.shift()!;
            
//             if (visited.has(group)) continue;
//             visited.add(group);
            
//             // Add to level groups
//             if (!levelGroups[level]) {
//                 levelGroups[level] = [];
//             }
//             levelGroups[level].push(group);
            
//             // Add parents to queue for next level
//             parentsMap[group].forEach(parentGroup => {
//                 if (!visited.has(parentGroup)) {
//                     queue.push({ group: parentGroup, level: level + 1 });
//                 }
//             });
//         }
        
//         // Place groups level by level (to the left)
//         Object.keys(levelGroups).forEach(levelStr => {
//             const level = parseInt(levelStr);
//             const groupsAtLevel = levelGroups[level];
            
//             if (level === 0) return; // Skip anchor level, already placed
            
//             // Calculate X position for this level (to the left)
//             let levelX = centerX;
//             for (let i = 1; i <= level; i++) {
//                 levelX -= groupSpacing + 200; // Use a reasonable group width
//             }
            
//             // Calculate total height needed for all groups at this level
//             const totalHeight = groupsAtLevel.reduce((sum, group) => {
//                 return sum + groupDimensions[group].height;
//             }, 0) + (groupsAtLevel.length - 1) * groupSpacing;
            
//             // Calculate starting Y position to center all groups
//             const startY = 50 + (600 - totalHeight) / 2; // 600 is approximate viewport height
            
//             // Place groups at this level with center alignment
//             let currentY = startY;
//             groupsAtLevel.forEach((group) => {
//                 if (!placedGroups.has(group)) {
//                     groupPositions[group] = { x: levelX, y: currentY };
//                     placedGroups.add(group);
//                     currentY += groupDimensions[group].height + groupSpacing;
//                 }
//             });
//         });
//     };
    
//     // Start layout from anchor group using level-order traversal
//     console.log('Starting layout from anchor group:', anchorGroup);
//     placeChildrenLevelOrder();
//     placeParentsLevelOrder();
//     console.log('Final group positions:', groupPositions);
    
//     // Create a map to track group levels for edge connection logic
//     const groupLevels: { [key: string]: number } = {};
    
//     // Calculate levels for all groups based on level-order traversal
//     const calculateGroupLevels = () => {
//         // Start with anchor group at level 0
//         groupLevels[anchorGroup] = 0;
        
//         // Use BFS to calculate levels for all groups
//         const queue: { group: string, level: number }[] = [{ group: anchorGroup, level: 0 }];
//         const visited = new Set<string>();
        
//         while (queue.length > 0) {
//             const { group, level } = queue.shift()!;
            
//             if (visited.has(group)) continue;
//             visited.add(group);
//             groupLevels[group] = level;
            
//             // Add children to queue
//             childrenMap[group].forEach(childGroup => {
//                 if (!visited.has(childGroup)) {
//                     queue.push({ group: childGroup, level: level + 1 });
//                 }
//             });
            
//             // Add parents to queue
//             parentsMap[group].forEach(parentGroup => {
//                 if (!visited.has(parentGroup)) {
//                     queue.push({ group: parentGroup, level: level + 1 });
//                 }
//             });
//         }
//     };
    
//     calculateGroupLevels();
//     console.log('Group levels:', groupLevels);
    
//     // Place any remaining unplaced groups (isolated groups)
//     groups.forEach((group) => {
//         if (!placedGroups.has(group)) {
//             // Find the rightmost position and place it there
//             const rightmostX = Math.max(...Object.values(groupPositions).map(pos => pos.x + groupDimensions[Object.keys(groupPositions).find(g => groupPositions[g].x === pos.x) || '']?.width || 0));
//             const placementX = rightmostX + groupSpacing;
            
//             // Check if there's already a group at this X position
//             const existingGroupAtX = Object.keys(groupPositions).find(g => groupPositions[g].x === placementX);
//             if (existingGroupAtX) {
//                 // Place vertically below the existing group
//                 const existingY = groupPositions[existingGroupAtX].y;
//                 const existingHeight = groupDimensions[existingGroupAtX].height;
//                 groupPositions[group] = { x: placementX, y: existingY + existingHeight + groupSpacing };
//             } else {
//                 // Center the isolated group vertically
//                 const groupHeight = groupDimensions[group]?.height || minGroupHeight;
//                 const isolatedGroupY = 50 + (600 - groupHeight) / 2;
//                 groupPositions[group] = { x: placementX, y: isolatedGroupY };
//             }
//         }
//     });
    
//     // Calculate node positions within each group
//     Object.keys(groupPositions).forEach((group) => {
//         const groupX = groupPositions[group].x;
//         const groupY = groupPositions[group].y;
        
//         groupNodes[group].forEach((node: any, nodeIndex: number) => {
//             const nodeX = groupX + groupPadding;
//             const nodeY = groupY + 50 + nodeIndex * (nodeHeight + nodeSpacing);
//             nodePositions[node.id] = { x: nodeX, y: nodeY };
//         });
//     });

//     // Function to get all descendants of a node (subtree)
//     const getSubtreeNodes = (nodeId: string): Set<string> => {
//         const subtree = new Set<string>([nodeId]);
//         const queue = [nodeId];
        
//         while (queue.length > 0) {
//             const current = queue.shift()!;
//             data.edges.forEach((edge: any) => {
//                 if (edge.source === current && !subtree.has(edge.target)) {
//                     subtree.add(edge.target);
//                     queue.push(edge.target);
//                 }
//             });
//         }
        
//         return subtree;
//     };

//     // Function to get all edges in a subtree
//     const getSubtreeEdges = (nodeId: string): Set<number> => {
//         const subtreeNodes = getSubtreeNodes(nodeId);
//         const subtreeEdges = new Set<number>();
        
//         data.edges.forEach((edge: any, index: number) => {
//             if (subtreeNodes.has(edge.source) && subtreeNodes.has(edge.target)) {
//                 subtreeEdges.add(index);
//             }
//         });
        
//         return subtreeEdges;
//     };

//     // Get hovered subtree
//     const hoveredSubtreeNodes = hoveredNode ? getSubtreeNodes(hoveredNode) : new Set<string>();
//     const hoveredSubtreeEdges = hoveredNode ? getSubtreeEdges(hoveredNode) : new Set<number>();
    
//     // For edge hover, get subtree of the target node and include the hovered edge itself
//     const edgeHoveredSubtreeNodes = hoveredEdge !== null ? getSubtreeNodes(data.edges[hoveredEdge].target) : new Set<string>();
//     const edgeHoveredSubtreeEdges = hoveredEdge !== null ? (() => {
//         const subtreeEdges = getSubtreeEdges(data.edges[hoveredEdge].target);
//         subtreeEdges.add(hoveredEdge); // Include the hovered edge itself
//         return subtreeEdges;
//     })() : new Set<number>();

//     // Calculate SVG dimensions with proper margins
//     const leftmostX = Math.min(...Object.values(groupPositions).map(pos => pos.x));
//     const rightmostX = Math.max(...Object.values(groupPositions).map(pos => pos.x + groupDimensions[Object.keys(groupPositions).find(g => groupPositions[g].x === pos.x) || '']?.width || 0));
//     const topmostY = Math.min(...Object.values(groupPositions).map(pos => pos.y));
//     const bottommostY = Math.max(...Object.values(groupPositions).map(pos => pos.y + groupDimensions[Object.keys(groupPositions).find(g => groupPositions[g].x === pos.x && groupPositions[g].y === pos.y) || '']?.height || 0));
    
//     // Add generous margins to prevent clipping
//     const margin = 150;
    
//     // Calculate viewBox to ensure proper scaling and centering
//     const viewBoxX = leftmostX - margin;
//     const viewBoxY = topmostY - margin;
//     const viewBoxWidth = rightmostX - leftmostX + 2 * margin;
//     const viewBoxHeight = bottommostY - topmostY + 2 * margin;

//     return (
//         <div style={{ height: '100vh', width: '100vw', overflow: 'auto' }}>
//             {data && (
//                 <svg 
//                     width="100%" 
//                     height="100%" 
//                     viewBox={`${viewBoxX} ${viewBoxY} ${viewBoxWidth} ${viewBoxHeight}`}
//                     style={{ border: '1px solid #ccc' }}
//                 >
//                     {/* Render groups as boxes */}
//                     {groups.map((group) => {
//                         const groupX = groupPositions[group].x;
//                         const groupY = groupPositions[group].y;
//                         const groupWidth = groupDimensions[group].width;
//                         const groupHeight = groupDimensions[group].height;
                        
//                         return (
//                             <g key={group}>
//                                 {/* Group box */}
//                                 <rect
//                                     x={groupX}
//                                     y={groupY}
//                                     width={groupWidth}
//                                     height={groupHeight}
//                                     fill="#f0f0f0"
//                                     stroke="#333"
//                                     strokeWidth="2"
//                                     rx="5"
//                                 />
                                
//                                 {/* Group title */}
//                                 <text
//                                     x={groupX + groupWidth / 2}
//                                     y={groupY + 25}
//                                     textAnchor="middle"
//                                     fontSize="14"
//                                     fontWeight="bold"
//                                     fill="#333"
//                                 >
//                                     {group}
//                                 </text>
                                
//                                 {/* Nodes within the group */}
//                                 {groupNodes[group].map((node: any, nodeIndex: number) => {
//                                     const nodeX = groupX + groupPadding;
//                                     const nodeY = groupY + 50 + nodeIndex * (nodeHeight + nodeSpacing);
//                                     const nodeWidth = groupWidth - 2 * groupPadding;
                                    
//                                     return (
//                                         <g key={node.id}>
//                                             {/* Node box */}
//                                             <rect
//                                                 x={nodeX}
//                                                 y={nodeY}
//                                                 width={nodeWidth}
//                                                 height={nodeHeight}
//                                                 fill={
//                                                     node.id === data.anchor ? "#e6f3ff" :
//                                                     (hoveredSubtreeNodes.has(node.id) || edgeHoveredSubtreeNodes.has(node.id)) ? "#fff3cd" :
//                                                     "#fff"
//                                                 }
//                                                 stroke={
//                                                     node.id === data.anchor ? "#0066cc" :
//                                                     (hoveredSubtreeNodes.has(node.id) || edgeHoveredSubtreeNodes.has(node.id)) ? "#ffc107" :
//                                                     "#666"
//                                                 }
//                                                 strokeWidth={
//                                                     node.id === data.anchor ? "3" :
//                                                     (hoveredSubtreeNodes.has(node.id) || edgeHoveredSubtreeNodes.has(node.id)) ? "2" :
//                                                     "1"
//                                                 }
//                                                 rx="3"
//                                                 onMouseEnter={() => setHoveredNode(node.id)}
//                                                 onMouseLeave={() => setHoveredNode(null)}
//                                                 style={{ cursor: 'pointer' }}
//                                             />
                                            
//                                             {/* Node text */}
//                                             <text
//                                                 x={nodeX + nodeWidth / 2}
//                                                 y={nodeY + nodeHeight / 2 + 4}
//                                                 textAnchor="middle"
//                                                 fontSize="12"
//                                                 fontWeight={
//                                                     node.id === data.anchor ? "bold" :
//                                                     (hoveredSubtreeNodes.has(node.id) || edgeHoveredSubtreeNodes.has(node.id)) ? "bold" :
//                                                     "normal"
//                                                 }
//                                                 fill={
//                                                     node.id === data.anchor ? "#0066cc" :
//                                                     (hoveredSubtreeNodes.has(node.id) || edgeHoveredSubtreeNodes.has(node.id)) ? "#b8860b" :
//                                                     "#333"
//                                                 }
//                                                 onMouseEnter={() => setHoveredNode(node.id)}
//                                                 onMouseLeave={() => setHoveredNode(null)}
//                                                 style={{ cursor: 'pointer', pointerEvents: 'all' }}
//                                             >
//                                                 {node.name}
//                                             </text>
//                                         </g>
//                                     );
//                                 })}
//                             </g>
//                         );
//                     })}
                    
//                     {/* Render edges */}
//                     {data.edges.map((edge: any, index: number) => {
//                         const sourcePos = nodePositions[edge.source];
//                         const targetPos = nodePositions[edge.target];
                        
//                         if (sourcePos && targetPos) {
//                             // Find source and target nodes to get their groups and calculate node widths
//                             const sourceNode = data.nodes.find((node: any) => node.id === edge.source);
//                             const targetNode = data.nodes.find((node: any) => node.id === edge.target);
                            
//                             if (sourceNode && targetNode) {
//                                 const sourceGroup = sourceNode.group;
//                                 const targetGroup = targetNode.group;
//                                 const sourceGroupWidth = groupDimensions[sourceGroup]?.width || 0;
//                                 const targetGroupWidth = groupDimensions[targetGroup]?.width || 0;
                                
//                                 // Calculate node width (group width minus padding)
//                                 const sourceNodeWidth = sourceGroupWidth - 2 * groupPadding;
//                                 const targetNodeWidth = targetGroupWidth - 2 * groupPadding;
                                
//                                 // Determine edge direction and calculate start/end points
//                                 const isSameGroup = sourceGroup === targetGroup;
//                                 const isRightToLeft = sourcePos.x > targetPos.x;
                                
//                                 // Check if both groups are at the same level
//                                 const sourceLevel = groupLevels[sourceGroup] || 0;
//                                 const targetLevel = groupLevels[targetGroup] || 0;
//                                 const isSameLevel = sourceLevel === targetLevel;
                                
//                                 // Count all edges that start and end at the same level to alternate connection style globally
//                                 const sameLevelEdgesBeforeCurrent = data.edges.filter((e: any, i: number) => {
//                                     if (i >= index) return false; // Only count edges before current one
//                                     const eSourceNode = data.nodes.find((node: any) => node.id === e.source);
//                                     const eTargetNode = data.nodes.find((node: any) => node.id === e.target);
//                                     if (!eSourceNode || !eTargetNode) return false;
//                                     const eSourceLevel = groupLevels[eSourceNode.group] || 0;
//                                     const eTargetLevel = groupLevels[eTargetNode.group] || 0;
//                                     return eSourceLevel === eTargetLevel; // Any same-level edge, not just current level
//                                 });
                                
//                                 const isAlternateConnection = sameLevelEdgesBeforeCurrent.length % 2 === 1;
                                
//                                 let sourceX: number;
//                                 let targetX: number;
                                
//                                 if (isSameGroup) {
//                                     // For edges within the same group, always use left side
//                                     sourceX = sourcePos.x;
//                                     targetX = targetPos.x;
//                                 } else if (isSameLevel && isAlternateConnection) {
//                                     // For edges at same level with alternate connection: right to right
//                                     sourceX = sourcePos.x + sourceNodeWidth;
//                                     targetX = targetPos.x + targetNodeWidth;
//                                 } else if (isRightToLeft) {
//                                     // Edge goes from right to left: start from left side of source
//                                     sourceX = sourcePos.x;
//                                     targetX = targetPos.x + targetNodeWidth;
//                                 } else {
//                                     // Edge goes from left to right: start from right side of source
//                                     sourceX = sourcePos.x + sourceNodeWidth;
//                                     targetX = targetPos.x;
//                                 }
                                
//                                 const sourceY = sourcePos.y + nodeHeight / 2;
//                                 const targetY = targetPos.y + nodeHeight / 2;
                                
//                                 // Create a cubic curved path
//                                 let pathD: string;
                                
//                                 if (isSameGroup) {
//                                     // For same group edges, create a curve that goes to the left of the group
//                                     const curveOffset = 100; // Distance to curve left - increased for more pronounced curves
//                                     const controlX1 = Math.min(sourceX, targetX) - curveOffset;
//                                     const controlY1 = sourceY;
//                                     const controlX2 = Math.min(sourceX, targetX) - curveOffset;
//                                     const controlY2 = targetY;
//                                     // Add a small line segment at the end for better arrow alignment
//                                     const arrowOffset = 5;
//                                     // Always extend toward the target node
//                                     const arrowX = targetX + arrowOffset;
//                                     pathD = `M ${sourceX} ${sourceY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${targetX} ${targetY} L ${arrowX} ${targetY}`;
//                                 } else if (isSameLevel && isAlternateConnection) {
//                                     // For same level edges with alternate connection: curve to the right
//                                     const curveOffset = 80; // Distance to curve right - increased for more pronounced curves
//                                     const controlX1 = Math.max(sourceX, targetX) + curveOffset;
//                                     const controlY1 = sourceY;
//                                     const controlX2 = Math.max(sourceX, targetX) + curveOffset;
//                                     const controlY2 = targetY;
//                                     // Add a small line segment at the end for better arrow alignment
//                                     const arrowOffset = 5;
//                                     // Always extend toward the target node
//                                     const arrowX = targetX + arrowOffset;
//                                     pathD = `M ${sourceX} ${sourceY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${targetX} ${targetY} L ${arrowX} ${targetY}`;
//                                 } else {
//                                     // For different groups, use cubic curve with two control points
//                                     const midX = (sourceX + targetX) / 2;
//                                     const controlX1 = midX;
//                                     const controlY1 = sourceY;
//                                     const controlX2 = midX;
//                                     const controlY2 = targetY;
//                                     // Add a small line segment at the end for better arrow alignment
//                                     const arrowOffset = 5;
//                                     // Always extend toward the target node
//                                     const arrowX = targetX + arrowOffset;
//                                     pathD = `M ${sourceX} ${sourceY} C ${controlX1} ${controlY1}, ${controlX2} ${controlY2}, ${targetX} ${targetY} L ${arrowX} ${targetY}`;
//                                 }
                                
//                                 const isInHoveredSubtree = hoveredSubtreeEdges.has(index) || edgeHoveredSubtreeEdges.has(index);
                                
//                                 return (
//                                     <g key={index}>
//                                         {/* Invisible wide hit area for easier hovering */}
//                                         <path
//                                             d={pathD}
//                                             strokeWidth="20"
//                                             stroke="transparent"
//                                             fill="none"
//                                             onMouseEnter={() => setHoveredEdge(index)}
//                                             onMouseLeave={() => setHoveredEdge(null)}
//                                             style={{ cursor: 'pointer' }}
//                                         />
//                                         {/* Visible path */}
//                                         <path
//                                             d={pathD}
//                                             strokeWidth={isInHoveredSubtree ? "4" : "3"}
//                                             stroke={isInHoveredSubtree ? "#ffc107" : "#666"}
//                                             fill="none"
//                                             style={{ 
//                                                 stroke: isInHoveredSubtree ? "#ffc107" : "#666",
//                                                 strokeWidth: isInHoveredSubtree ? "4" : "3",
//                                                 markerEnd: isInHoveredSubtree ? "url(#arrowhead-hover)" : "url(#arrowhead)"
//                                             }}
//                                         />
//                                     </g>
//                                 );
//                             }
//                         }
//                         return null;
//                     })}
                    
//                     {/* Arrow marker definitions */}
//                     <defs>
//                         <marker
//                             id="arrowhead"
//                             markerWidth="12"
//                             markerHeight="8"
//                             refX="10"
//                             refY="4"
//                             orient="auto"
//                             markerUnits="userSpaceOnUse"
//                         >
//                             <polygon
//                                 points="0 0, 12 4, 0 8"
//                                 fill="#666"
//                             />
//                         </marker>
//                         <marker
//                             id="arrowhead-hover"
//                             markerWidth="12"
//                             markerHeight="8"
//                             refX="10"
//                             refY="4"
//                             orient="auto"
//                             markerUnits="userSpaceOnUse"
//                         >
//                             <polygon
//                                 points="0 0, 12 4, 0 8"
//                                 fill="#ffc107"
//                             />
//                         </marker>
//                     </defs>
//                 </svg>
//             )}
//         </div>
//     );
// }
