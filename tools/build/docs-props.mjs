import ts from 'typescript';
import { resolve } from 'node:path';

const PROGRAM_OPTIONS = {
  strict: true,
  noEmit: true,
  target: ts.ScriptTarget.ES2020,
  module: ts.ModuleKind.ESNext,
  moduleResolution: ts.ModuleResolutionKind.Bundler,
  jsx: ts.JsxEmit.React,
  skipLibCheck: true,
};

function commentText(node) {
  const doc = node.jsDoc?.[0];
  if (!doc) return '';
  if (typeof doc.comment === 'string') return doc.comment.trim();
  return ts.displayPartsToString(doc.comment).trim();
}

function defaultText(node) {
  const tag = ts.getJSDocTags(node).find((item) => item.tagName.getText() === 'default');
  if (!tag) return '';
  if (typeof tag.comment === 'string') return tag.comment.trim();
  return ts.displayPartsToString(tag.comment).trim();
}

function cleanTypeText(text) {
  return text.replace(/\s+/g, ' ').replace(/import\("react"\)\./g, 'React.').trim();
}

function typeNodeText(node, fallback = '') {
  return node ? cleanTypeText(node.getText()) : fallback;
}

function isReferenceTo(node, name) {
  if (!node || !ts.isTypeReferenceNode(node)) return false;
  return node.typeName.getText().split('.').pop() === name;
}

function propsTypeFromTypeNode(node) {
  if (!node) return null;
  if (ts.isParenthesizedTypeNode(node)) return propsTypeFromTypeNode(node.type);
  if (ts.isFunctionTypeNode(node)) return node.parameters[0]?.type ?? null;
  if (ts.isIntersectionTypeNode(node)) {
    for (const part of node.types) {
      if (isReferenceTo(part, 'RefAttributes') || isReferenceTo(part, 'Attributes')) continue;
      const found = propsTypeFromTypeNode(part);
      if (found) return found;
    }
    return null;
  }
  if (ts.isTypeReferenceNode(node)) {
    const name = node.typeName.getText().split('.').pop();
    if (['ForwardRefExoticComponent', 'MemoExoticComponent', 'ExoticComponent', 'FunctionComponent', 'FC'].includes(name)) {
      return propsTypeFromTypeNode(node.typeArguments?.[0]);
    }
    return node;
  }
  return null;
}

function exportedValueDeclaration(symbol) {
  return symbol.declarations?.find((declaration) => (
    ts.isFunctionDeclaration(declaration)
    || ts.isVariableDeclaration(declaration)
    || ts.isClassDeclaration(declaration)
  )) ?? symbol.declarations?.[0];
}

function symbolDocumentation(declaration) {
  if (!declaration) return '';
  const owner = ts.isVariableDeclaration(declaration) ? declaration.parent.parent : declaration;
  return commentText(owner) || commentText(declaration);
}

function createExtractor(typeFile) {
  const fileName = resolve(typeFile);
  const program = ts.createProgram([fileName], PROGRAM_OPTIONS);
  const checker = program.getTypeChecker();
  const source = program.getSourceFile(fileName);
  if (!source) throw new Error(`berkas tipe tidak ditemukan: ${typeFile}`);
  const moduleSymbol = checker.getSymbolAtLocation(source);
  const exports = new Map((moduleSymbol ? checker.getExportsOfModule(moduleSymbol) : []).map((symbol) => [symbol.name, symbol]));

  const functionText = (text) => (text.includes('=>') ? `(${text})` : text);

  // Props berupa union (mis. Slider tunggal | rentang): gabungkan tipe semua anggota.
  function propertyRows(type) {
    if (!type?.isUnion()) return memberRows(type);
    const members = type.types.map(memberRows);
    const names = new Set(members.flat().map((row) => row.name));
    return [...names].map((name) => {
      const found = members.map((rows) => rows.find((row) => row.name === name)).filter(Boolean);
      const usable = found.filter((row) => row.type !== 'never');
      const types = [...new Set(usable.map((row) => row.type))];
      return {
        name,
        type: types.length > 1 ? types.map(functionText).join(' | ') : types[0] ?? 'never',
        required: usable.length === members.length && usable.every((row) => row.required),
        default: found.find((row) => row.default)?.default ?? '',
        description: [...new Set(found.map((row) => row.description).filter(Boolean))].join(' '),
      };
    });
  }

  function memberRows(type) {
    if (!type) return [];
    const rows = new Map();
    for (const property of checker.getPropertiesOfType(type)) {
      const declarations = (property.declarations ?? []).filter((declaration) => (
        declaration.getSourceFile().fileName === source.fileName
        && (ts.isPropertySignature(declaration) || ts.isMethodSignature(declaration))
      ));
      const declaration = declarations[0];
      if (!declaration) continue;
      const propertyType = checker.getTypeOfSymbolAtLocation(property, declaration);
      const callSignatures = ts.isMethodSignature(declaration) ? propertyType.getCallSignatures() : [];
      const typeText = callSignatures.length
        ? callSignatures.map((signature) => checker.signatureToString(signature, declaration, ts.TypeFormatFlags.NoTruncation)).join('\n')
        : declaration.type
          ? typeNodeText(declaration.type)
          : cleanTypeText(checker.typeToString(propertyType, declaration, ts.TypeFormatFlags.NoTruncation));
      rows.set(property.name, {
        name: property.name,
        type: typeText,
        required: !declaration.questionToken,
        default: defaultText(declaration),
        description: commentText(declaration),
      });
    }
    return [...rows.values()];
  }

  function nativeAttributeInfo(type) {
    const declarations = (type?.isUnion() ? type.types : [type]).flatMap((member) => member?.symbol?.declarations ?? []);
    let acceptsNative = false;
    let element = '';
    for (const declaration of declarations) {
      if (!ts.isInterfaceDeclaration(declaration) || !declaration.heritageClauses) continue;
      for (const clause of declaration.heritageClauses) {
        for (const heritage of clause.types) {
          const text = heritage.getText();
          const match = text.match(/React\.([A-Za-z]+)HTMLAttributes/);
          if (match) {
            acceptsNative = true;
            element = match[1].toLowerCase();
          }
        }
      }
    }
    return { acceptsNative, nativeElement: element };
  }

  function objectMetadata(type) {
    return {
      props: propertyRows(type),
      ...nativeAttributeInfo(type),
    };
  }

  function extractType(name) {
    const symbol = exports.get(name);
    const declaration = symbol?.declarations?.[0];
    if (!symbol || !declaration) return { name, missing: true, props: [], acceptsNative: false };
    if (ts.isInterfaceDeclaration(declaration)) {
      const type = checker.getTypeAtLocation(declaration);
      return {
        name,
        kind: 'interface',
        description: commentText(declaration),
        signatures: type.getCallSignatures().map((signature) => checker.signatureToString(signature, declaration, ts.TypeFormatFlags.NoTruncation)),
        ...objectMetadata(type),
      };
    }
    if (ts.isTypeAliasDeclaration(declaration)) {
      const type = checker.getTypeFromTypeNode(declaration.type);
      return {
        name,
        kind: 'type',
        description: commentText(declaration),
        type: typeNodeText(declaration.type),
        signatures: type.getCallSignatures().map((signature) => checker.signatureToString(signature, declaration, ts.TypeFormatFlags.NoTruncation)),
        ...objectMetadata(type),
      };
    }
    return {
      name,
      kind: 'declaration',
      description: commentText(declaration),
      type: cleanTypeText(declaration.getText(source)),
      props: [],
      acceptsNative: false,
    };
  }

  function extractSymbol(name) {
    const symbol = exports.get(name);
    const declaration = symbol && exportedValueDeclaration(symbol);
    if (!symbol || !declaration) return { name, missing: true, signatures: [], props: [], acceptsNative: false };

    const type = checker.getTypeOfSymbolAtLocation(symbol, declaration);
    const signatures = type.getCallSignatures().map((signature) => checker.signatureToString(
      signature,
      declaration,
      ts.TypeFormatFlags.NoTruncation,
    ));
    let propsNode = null;
    const isComponent = /^[A-Z]/.test(name); // parameter fungsi biasa bukan props
    if (ts.isFunctionDeclaration(declaration)) {
      propsNode = declaration.parameters[0]?.type ?? null;
    } else if (ts.isVariableDeclaration(declaration)) {
      propsNode = propsTypeFromTypeNode(declaration.type);
      if (!propsNode) {
        const signature = type.getCallSignatures()[0];
        propsNode = signature?.declaration?.parameters?.[0]?.type ?? null;
      }
    }

    let props = [];
    let acceptsNative = false;
    let nativeElement = '';
    if (propsNode && isComponent) {
      try {
        const propsType = checker.getTypeFromTypeNode(propsNode);
        const object = objectMetadata(propsType);
        props = object.props;
        acceptsNative = object.acceptsNative;
        nativeElement = object.nativeElement;
      } catch {
        props = [];
      }
    }

    const declaredType = ts.isVariableDeclaration(declaration) && declaration.type
      ? typeNodeText(declaration.type)
      : cleanTypeText(checker.typeToString(type, declaration, ts.TypeFormatFlags.NoTruncation));
    return {
      name,
      kind: props.length ? 'component' : signatures.length ? 'function' : 'value',
      description: symbolDocumentation(declaration),
      signatures,
      type: declaredType,
      props,
      acceptsNative,
      nativeElement,
    };
  }

  return { extractSymbol, extractType, exportNames: [...exports.keys()] };
}

// Deklarasi dicari berurutan: beberapa ekspor punya berkas .d.ts sendiri.
export function docsTypeFiles(root) {
  return ['index', 'grid-xlsx', 'grid-pdf'].map((name) => resolve(root, 'types', `${name}.d.ts`));
}

export function extractDocsTypes(typeFiles, symbols = [], types = []) {
  const extractors = [typeFiles].flat().map(createExtractor);
  const pick = (method, names) => Object.fromEntries([...new Set(names)].map((name) => {
    const extractor = extractors.find((item) => item.exportNames.includes(name)) ?? extractors[0];
    return [name, extractor[method](name)];
  }));
  return { symbols: pick('extractSymbol', symbols), types: pick('extractType', types) };
}
