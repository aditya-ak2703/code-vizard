export interface SigmaNode {
    id: string;
    name: string;
    group: string;
    x: number;
    y: number;
}

export interface SigmaEdge {
    source: string;
    target: string;
}