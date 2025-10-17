import { IGraph } from "@/model/IGraph";
import { useEffect, useRef, useState } from "react";
import { dataProcessorPipeline, IProcessedData } from "./data-processor-pipeline";
import { GROUP_HEADER, GROUP_PADDING, NODE_HEIGHT, NODE_SPACING } from "./data-processor-pipeline/constants";

/**
 * Loads the graph whihc is sent via window.postMessage
 */
export default function useLoadGraph() {
    const [data, updateData] = useState<IGraph | null>(null);
    const [processedData, setProcessedData] = useState<IProcessedData | null>(null);
    const vsCodeRef = useRef<any>(undefined);

    function update(data: any) {
        updateData(data.data);
        const pd = dataProcessorPipeline.process(data.data);
        setProcessedData(pd);
        console.log('processed data', pd);
    }

    function onWindowMesage(event: MessageEvent<any>) {
        console.log('message received', event.data);
        if (event.data.type === 'graph') {
           console.log('graph received', event.data.data);
           update(event.data);
           const vscode = vsCodeRef.current;
            if(vscode) {
                vscode.setState(event.data);
            }
        }
    }

    useEffect(() => {
        vsCodeRef.current = (window as any).acquireVsCodeApi?.();
        const vscode = vsCodeRef.current;

        if(vscode && vscode?.getState()) {
            update(vscode.getState());
        }

        console.log('Adding event listener');
        window.addEventListener('message', onWindowMesage);

        return () => {
            window.removeEventListener('message', onWindowMesage);
        }
    }, []);


    function updateGroupPosition(x: number, y: number, groupId: string) {
        if(!processedData) return;
        const newProcessedData = {...processedData};
        const groupNode = newProcessedData.groupTraversal.find(node => node.group === groupId);
        if(!groupNode) return;
        groupNode.x = x;
        groupNode.y = y;
        newProcessedData.groupTraversal = [
            ...newProcessedData.groupTraversal.filter(node => node.group !== groupId),
            {...groupNode},
        ]
        newProcessedData.elementPositions = {
            ...newProcessedData.elementPositions
        };

        const elementNodes = processedData.nodesMappedByGroup[groupId];
        processedData.nodesMappedByGroup[groupId] = [...processedData.nodesMappedByGroup[groupId]];
        elementNodes.forEach((elNode, index) => {
            newProcessedData.elementPositions[elNode.id] = {
                ...processedData.elementPositions[elNode.id],
                x: groupNode.x + GROUP_PADDING,
                y: groupNode.y + GROUP_HEADER + (1+ index)*NODE_SPACING + index*NODE_HEIGHT,
            }
            // console.log("new position = ", processedData.elementPositions[elNode.id]);
        });
        setProcessedData(newProcessedData);
    }

    return {data, processedData, updateGroupPosition};
}