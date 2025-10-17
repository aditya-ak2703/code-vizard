export interface IGraph {
    anchor: string;
    nodes: Array<INode>;
    edges: Array<IEdge>;
}

export interface INode {
    id: string;
    name: string;
    group: string;
}

export interface IEdge {
    source: string;
    target: string;
}
