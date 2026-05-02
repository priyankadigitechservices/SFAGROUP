import fs from 'fs';
import path from 'path';
import { parse } from '@babel/parser';
import _traverse from '@babel/traverse';

const traverse = _traverse.default || _traverse;

function findAsChildErrors(dir) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const fullPath = path.join(dir, file);
    if (fs.statSync(fullPath).isDirectory()) {
      findAsChildErrors(fullPath);
    } else if (fullPath.endsWith('.jsx') || fullPath.endsWith('.tsx')) {
      const code = fs.readFileSync(fullPath, 'utf8');
      try {
        const ast = parse(code, {
          sourceType: 'module',
          plugins: ['jsx', 'typescript']
        });
        
        traverse(ast, {
          JSXOpeningElement(path) {
            const hasAsChild = path.node.attributes.some(attr => attr.type === 'JSXAttribute' && attr.name.name === 'asChild');
            if (hasAsChild) {
              const element = path.parent;
              // Count non-empty text nodes and element nodes
              const validChildren = element.children.filter(child => {
                if (child.type === 'JSXText') {
                  return child.value.trim().length > 0;
                }
                return child.type === 'JSXElement' || child.type === 'JSXExpressionContainer';
              });
              
              if (validChildren.length > 1) {
                console.log(`\nERROR in ${fullPath}:${path.node.loc.start.line}`);
                console.log(`Found ${validChildren.length} children. Should be 1.`);
              }
            }
          }
        });
      } catch (err) {
        // console.error(`Error parsing ${fullPath}`, err.message);
      }
    }
  }
}

findAsChildErrors('./src');
