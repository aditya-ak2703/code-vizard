import graphMessage from './testdata/graph-message5.json';

export function setupEnvironment(): void {
    console.log('Setting up local environment...');
    (async function () {
        await new Promise((resolve) => setTimeout(resolve, 2000));
        window.postMessage(graphMessage);
    })()
}