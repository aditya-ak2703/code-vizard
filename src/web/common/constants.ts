import "reflect-metadata";

export enum COMMAND_NAMES {
    HELLO_WORLD = 'vizard.helloWorld',
    GENERATE_FUNCTION_CALL_GRAPH = 'vizard.generateFunctionCallGraph',
}

export const WEBVIEW: {[key in string]: {id: string, name: string}} = {
    CALL_GRAPH: {
        id: 'callGraph',
        name: 'Function Call Graph',
    }
};

export const DI_TOKENS = {
    EXTENSION_CONTEXT: Symbol("vscode.ExtensionContext"),
};