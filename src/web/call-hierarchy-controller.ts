import { injectable } from "inversify";
import container from "./common/di-container";
import * as vscode from 'vscode';
import { Graph } from "./entities/graph";

import ignore, { Ignore } from 'ignore';
import * as path from 'path';
import { readIgnores } from "./ignores";


@injectable()
export default class CallHierarchyController {

    private graph = new Graph();
    private ignorePrefix: Ignore = ignore();
    private root: string = "";

    generateCompleteCallHierarchy = async (docUri: vscode.Uri, anchor: vscode.Position) => {
    
        let items: vscode.CallHierarchyItem[];
        try {
            const editorRoot = vscode.workspace.getWorkspaceFolder(docUri);
            if (!editorRoot) {
                vscode.window.showErrorMessage('No workspace folder found for the document.');
                return null;
            }
            this.root = editorRoot.uri.fsPath;
            this.ignorePrefix = await readIgnores(editorRoot);
            items = await vscode.commands.executeCommand<vscode.CallHierarchyItem[]>('vscode.prepareCallHierarchy', docUri, anchor);
        } catch (e) {
            vscode.window.showErrorMessage(`${e}`);
            return null;
        }

        if (items.length <= 0) {
            return null;
        }
        for(const item of items) {
            this.graph.anchor = item.uri.fsPath + '#' + item.name;
            this.graph.addNode(item); 
            await this.addIncomingCalls(item);
            await this.addOutgoingCalls(item);
        }
        return this.graph;
    };

    private addIncomingCalls = async (item: vscode.CallHierarchyItem) => {
        const incomingCalls = (await vscode.commands.executeCommand<vscode.CallHierarchyIncomingCall[]>('vscode.provideIncomingCalls', item))
            .filter((call) => call.from.uri.path.startsWith(this.root) 
                && !this.ignorePrefix.ignores(path.posix.relative(this.root, call.from.uri.path)));
        if (incomingCalls.length <= 0) return;
        this.graph.addIncomingCalls(incomingCalls.map((call) => call.from), item);
        incomingCalls.forEach((call) => {
            this.addIncomingCalls(call.from);
        });
    };

    private addOutgoingCalls = async (item: vscode.CallHierarchyItem) => {
        const outgoingCalls = (await vscode.commands.executeCommand<vscode.CallHierarchyOutgoingCall[]>('vscode.provideOutgoingCalls', item))
            .filter((call) => call.to.uri.path.startsWith(this.root)
            && !this.ignorePrefix.ignores(path.posix.relative(this.root, call.to.uri.path)));
        if (outgoingCalls.length <= 0) return;
        this.graph.addOutgoingCalls(item, outgoingCalls.map((call) => call.to));
        outgoingCalls.forEach((call) => {
            this.addOutgoingCalls(call.to);
        });
    };


}

container.bind(CallHierarchyController).toSelf().inTransientScope();
