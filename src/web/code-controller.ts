import * as vscode from 'vscode';
import container from './common/di-container';
import { inject, injectable } from 'inversify';
import { DI_TOKENS } from './common/constants';
import CallGraphUIAdapter from './adapters/call-graph-ui-adapter';
import CallHierarchyController from './call-hierarchy-controller';

@injectable()
export default class CodeController {

    constructor(
        @inject(DI_TOKENS.EXTENSION_CONTEXT) private context: vscode.ExtensionContext,
        @inject(CallGraphUIAdapter) private callGraphUIAdapter: CallGraphUIAdapter,
    ) {}

    generateFuntionCallGraph = async (editor: vscode.TextEditor, edit: vscode.TextEditorEdit) => {
        vscode.window.showInformationMessage('Generating function call graph...');  
        const webpanel = await this.callGraphUIAdapter.render();
        const callHierarchyController = container.get(CallHierarchyController);
        const callGraph = await callHierarchyController.generateCompleteCallHierarchy(editor.document.uri, editor.selection.start);
        if(callGraph) {
            await new Promise((resolve) => setTimeout(resolve, 2000));
            this.callGraphUIAdapter.sendGraph(callGraph, webpanel);
        }
    };
}

container.bind(CodeController).toSelf();
