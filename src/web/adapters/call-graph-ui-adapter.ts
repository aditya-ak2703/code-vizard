import { inject, injectable } from "inversify";
import { DI_TOKENS, WEBVIEW } from "../common/constants";
import * as vscode from 'vscode';
import container from "../common/di-container";
import { Graph } from "../entities/graph";
import { SigmaEdge, SigmaNode } from "../entities/sigma";
import { removePrefix } from "../common/utils";

@injectable()
export default class CallGraphUIAdapter {

    constructor(
        @inject(DI_TOKENS.EXTENSION_CONTEXT) private context: vscode.ExtensionContext,
    ) {}

    async render(): Promise<vscode.WebviewPanel> {
        const panel = vscode.window.createWebviewPanel(
            WEBVIEW.CALL_GRAPH.id, 
            WEBVIEW.CALL_GRAPH.name, 
            vscode.ViewColumn.One,
            {
                enableScripts: true, 
                localResourceRoots: [
                    vscode.Uri.joinPath(this.context.extensionUri, 'call-graph-ui', 'out'),
                ],
                retainContextWhenHidden: true
            }
        );

        const baseDiskPath = vscode.Uri.joinPath(this.context.extensionUri, 'call-graph-ui', 'out');
        const baseResourcePath = panel.webview.asWebviewUri(baseDiskPath);

        panel.webview.html = await this.getHTML(baseResourcePath);
        return panel;
    }

    async getHTML(basePath: vscode.Uri): Promise<string> {
        let htmlString = await this.readIndexHTMLFile();

        htmlString = htmlString.replaceAll(
            '/_next',
            `${basePath.toString()}/_next`
        );
        htmlString = htmlString.replace(
            '<head>',
            `<head>
                <script>
                    var __webpack_public_path__ = "${basePath}/_next/";
                </script>
            `
        );
        // console.log('Updated File content:', htmlString);
        return htmlString;
    }

    async readIndexHTMLFile(): Promise<string> {
        const fileUri = vscode.Uri.joinPath(this.context.extensionUri, 'call-graph-ui', 'out', 'index.html');
        try {
            const fileData = await vscode.workspace.fs.readFile(fileUri);
            const fileContent = Buffer.from(fileData).toString('utf8');
            return fileContent;
        } catch (error) {
             console.error('Error reading file:', error);
             throw error;
        }
    }

    sendGraph(graph: Graph, panel: vscode.WebviewPanel) {
        const graphData = this.serialzieGraph(graph);
        panel.webview.postMessage({
            type: 'graph',
            data: graphData,
        }); 
        console.log('Graph data sent to webview:', graphData);  
    }

    serialzieGraph(graph: Graph) {
        const nodes: Array<SigmaNode> = [];
        const roots = vscode.workspace.workspaceFolders?.map((folder) => folder.uri.path) || [];
        roots.sort((a, b) => b.length - a.length);
        graph.nodeSet.forEach((node) => {
            nodes.push({
                id: node.getId(),
                name: `${node.callHierarchyItem.name}`,
                group: roots.reduce((acc, root) => removePrefix(acc, root), node.callHierarchyItem.uri.path),
                x: 0,
                y: 0, 
            });
        });
        let samePrefix = nodes.length > 0;
        while(samePrefix) {
            const char = nodes[0].group.charAt(0);
            samePrefix = char.length > 0 && nodes.every((node) => node.group.startsWith(char));
            if (samePrefix) {
                nodes.forEach((node) => {
                    node.group = removePrefix(node.group, char);
                });
            }
        }
        const edges: Array<SigmaEdge> = [];
        graph.adjacencyList.forEach((targets, source) => {
            targets.forEach((target) => {
                edges.push({
                    source,
                    target,
                });
            });
        });
        return {nodes, edges, anchor: graph.anchor};
    }
}

container.bind(CallGraphUIAdapter).toSelf();