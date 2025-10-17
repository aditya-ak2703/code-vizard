import { IGraph } from "@/model/IGraph";
import { useEffect, useRef, useState } from "react";
import { dataProcessorPipeline, IProcessedData } from "./data-processor-pipeline";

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

    return {data, processedData};
}