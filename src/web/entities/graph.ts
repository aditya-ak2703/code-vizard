import * as vscode from 'vscode';


/**
 * Graph class representing a directed graph in content of call graph
 */
export class Graph {
    /**adjacency list of graph */
    adjacencyList: Map<string, Set<string>> = new Map();
    nodeSet: NodeSet = new NodeSet();
    anchor: string = '';

    public addNode(callHierarchyItem: vscode.CallHierarchyItem) {
        const node = new Node(callHierarchyItem);
        if(this.nodeSet.has(node)) return;
        
        this.nodeSet.add(node);
        this.adjacencyList.set(node.getId(), new Set());
    }

    private addEdge(source: Node, target: Node) {
        if (!this.nodeSet.has(source)) {
            throw new Error(`Source node ${source.getId()} not found in graph`);
        }
        if (!this.nodeSet.has(target)) {
            throw new Error(`Target node ${target.getId()} not found in graph`);
        }
        this.adjacencyList.get(source.getId())?.add(target.getId());
    }

    addIncomingCalls(sourceCallHierarchyItem: vscode.CallHierarchyItem[], targetCallHierarchyItems: vscode.CallHierarchyItem) {
        const targetNode = new Node(targetCallHierarchyItems);
        sourceCallHierarchyItem.forEach((sourceCallHierarchyItem) => {
            const sourceNode = new Node(sourceCallHierarchyItem);
            this.addNode(sourceCallHierarchyItem);
            this.addEdge(sourceNode, targetNode);
        });
    }

    addOutgoingCalls(sourceCallHierarchyItem: vscode.CallHierarchyItem, targetCallHierarchyItems: vscode.CallHierarchyItem[]) {
        const sourceNode = new Node(sourceCallHierarchyItem);
        targetCallHierarchyItems.forEach((targetCallHierarchyItem) => {
            const targetNode = new Node(targetCallHierarchyItem);
            this.addNode(targetCallHierarchyItem);
            this.addEdge(sourceNode, targetNode);
        });
    }
}

export class NodeSet {

    private set: Array<Node> = [];
    private setId = new Set<string>();

    get size(): number {
        return this.set.length;
    }

    add(value: Node): this {
        if(!this.setId.has(value.getId())) {
            this.set.push(value);
            this.setId.add(value.getId());
        }
        return this;
    }

    clear(): void {
        this.set = [];
        this.setId = new Set<string>();
    }

    delete(value: Node): boolean {
        if(this.setId.has(value.getId())) {
            this.set = this.set.filter((node) => node.getId() !== value.getId());
            this.setId.delete(value.getId());
            return true;
        }
        return false;
    }

    forEach(callbackfn: (value: Node, key: Node, set: Set<Node>) => void, thisArg?: any): void {
        const set = new Set(this.set);
        this.set.forEach((node) => callbackfn(node, node, set));
    }

    has(value: Node): boolean {
        return this.setId.has(value.getId());
    }

}

export class Node {    
    constructor(public callHierarchyItem: vscode.CallHierarchyItem) {}

    getId(): string {
        return this.callHierarchyItem.uri.path+'#'+this.callHierarchyItem.name;
    }
}