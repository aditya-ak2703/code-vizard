import * as prodEnv from "./environment.prod";
import * as localEnv from "./environment.local";

function isProduction() {
    console.log('NODE_ENV:', process.env.NODE_ENV, process.env.NODE_ENV === 'production');
    return process.env.NODE_ENV === 'production';
}



const environment = {
    isProduction: isProduction(),
    setupEnvironment: isProduction() ? prodEnv.setupEnvironment : localEnv.setupEnvironment,
}

export default environment;