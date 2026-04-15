const fs = require('fs');

const fileContent = fs.readFileSync('src/pages/Rent.tsx', 'utf8');

const openBrackets = (fileContent.match(/\{/g) || []).length;
const closeBrackets = (fileContent.match(/\}/g) || []).length;

console.log(`Open brackets: ${openBrackets}`);
console.log(`Close brackets: ${closeBrackets}`);
console.log(`Difference: ${openBrackets - closeBrackets}`);