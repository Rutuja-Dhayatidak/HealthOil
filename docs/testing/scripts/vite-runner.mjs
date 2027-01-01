import {pathToFileURL} from 'node:url';
import path from 'node:path';
const [root,app,port]=process.argv.slice(2);
const {createServer}=await import(pathToFileURL(path.join(root,app,'node_modules/vite/dist/node/index.js')));
const server=await createServer({root:path.join(root,app),configFile:path.join(root,app,'vite.config.js'),envFile:false,server:{host:'127.0.0.1',port:Number(port),strictPort:true,open:false}});
await server.listen();console.log('AUDIT_VITE_READY '+app+' '+port);
