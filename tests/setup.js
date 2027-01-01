// The tests open the built game and leave their screenshots in test-output/
const fs=require('fs'),path=require('path'),root=path.join(__dirname,'..');
const FILE=path.join(root,'dist','index.html'),out=path.join(root,'test-output');
if(!fs.existsSync(FILE)){console.error('Run "npm run build" first.');process.exit(1)}
fs.mkdirSync(out,{recursive:true});process.chdir(out);
module.exports={FILE,PAGE:require('url').pathToFileURL(FILE).href};
