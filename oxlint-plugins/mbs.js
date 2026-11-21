const isTypePredicate = (returnType) => returnType.typeAnnotation?.type === "TSTypePredicate";

const reportExplicitReturnType = (context, node) => {
    const { returnType } = node;
    if (!returnType || !node.body || isTypePredicate(returnType)) return;
    context.report({
        node: returnType,
        messageId: "noExplicitReturnType",
        suggest: [
            {
                messageId: "removeReturnType",
                fix: (fixer) => fixer.remove(returnType),
            },
        ],
    });
};

const noExplicitReturnType = {
    meta: {
        type: "suggestion",
        hasSuggestions: true,
        messages: {
            noExplicitReturnType: "Remove the explicit return type and let TypeScript infer it.",
            removeReturnType: "Remove the return type.",
        },
        schema: [],
    },
    create: (context) => {
        return {
            FunctionDeclaration: (node) => reportExplicitReturnType(context, node),
            FunctionExpression: (node) => reportExplicitReturnType(context, node),
            ArrowFunctionExpression: (node) => reportExplicitReturnType(context, node),
        };
    },
};

const isInsideModuleDeclaration = (node) => {
    for (let current = node.parent; current; current = current.parent) {
        if (current.type === "TSModuleDeclaration") return true;
    }
    return false;
};

const preferTypeAlias = {
    meta: {
        type: "suggestion",
        messages: {
            preferTypeAlias: "Use a `type` alias instead of an `interface`.",
        },
        schema: [],
    },
    create: (context) => {
        return {
            TSInterfaceDeclaration: (node) => {
                if (isInsideModuleDeclaration(node)) return;
                context.report({ node: node.id, messageId: "preferTypeAlias" });
            },
        };
    },
};

const getMethodName = (node) =>
    node.type === "CallExpression" && node.callee.type === "MemberExpression" && !node.callee.computed
        ? node.callee.property.name
        : undefined;

const chainHasMethod = (node, name) => {
    let current = node.callee.object;
    while (current) {
        if (getMethodName(current) === name) return true;
        if (current.type === "CallExpression") current = current.callee;
        else if (current.type === "MemberExpression") current = current.object;
        else return false;
    }
    return false;
};

const noDefaultWithCatch = {
    meta: {
        type: "problem",
        messages: {
            noDefaultWithCatch: "Do not chain `.default()` with `.catch()`; `.catch()` already covers the fallback.",
        },
        schema: [],
    },
    create: (context) => {
        return {
            CallExpression: (node) => {
                const name = getMethodName(node);
                const other = name === "catch" ? "default" : name === "default" ? "catch" : undefined;
                if (other && chainHasMethod(node, other)) {
                    context.report({ node: node.callee.property, messageId: "noDefaultWithCatch" });
                }
            },
        };
    },
};

const FUNCTION_BOUNDARIES = new Set([
    "FunctionExpression",
    "FunctionDeclaration",
    "ClassDeclaration",
    "ClassExpression",
    "ClassBody",
]);

const isFunctionNode = (node) => node?.type === "FunctionExpression" || node?.type === "ArrowFunctionExpression";

const usesFunctionContext = (node) => {
    if (!node || typeof node.type !== "string") return false;
    if (node.type === "ThisExpression" || node.type === "Super") return true;
    if (node.type === "Identifier" && node.name === "arguments") return true;
    if (node.type === "MetaProperty" && node.meta.name === "new" && node.property.name === "target") return true;
    if (FUNCTION_BOUNDARIES.has(node.type)) return false;
    for (const key of Object.keys(node)) {
        if (key === "parent") continue;
        const child = node[key];
        if (Array.isArray(child)) {
            if (child.some((item) => usesFunctionContext(item))) return true;
        } else if (child && typeof child === "object" && usesFunctionContext(child)) {
            return true;
        }
    }
    return false;
};

const functionUsesContext = (fn) => [...fn.params, fn.body].some((child) => usesFunctionContext(child));

const getLineIndent = (text, index) => {
    const lineStart = text.lastIndexOf("\n", index - 1) + 1;
    return /^[ \t]*/.exec(text.slice(lineStart))[0];
};

const getArrowTokenEnd = (text, arrow) => {
    const searchStart = Math.max(
        arrow.range[0],
        arrow.typeParameters?.range[1] ?? 0,
        arrow.params.at(-1)?.range[1] ?? 0,
        arrow.returnType?.range[1] ?? 0,
    );
    return text.indexOf("=>", searchStart) + 2;
};

const PRINT_WIDTH = 120;

const fixConciseArrow = (context, property, arrow) => (fixer) => {
    const { sourceCode } = context;
    const text = sourceCode.text;
    const indent = getLineIndent(text, property.range[0]);
    const expression = sourceCode.getText(arrow.body);
    return fixer.replaceTextRange(
        [getArrowTokenEnd(text, arrow), arrow.range[1]],
        ` {\n${indent}    return ${expression};\n${indent}}`,
    );
};

const isOnlyWhitespace = (value) => value.trim() === "";

const getSingleReturnArgument = (text, arrow) => {
    const { body } = arrow;
    if (body.type !== "BlockStatement" || body.body.length !== 1) return undefined;
    const [statement] = body.body;
    if (statement.type !== "ReturnStatement" || !statement.argument) return undefined;
    const { argument } = statement;
    const before = text.slice(body.range[0] + 1, statement.range[0]);
    const after = text.slice(statement.range[1], body.range[1] - 1);
    const lead = text.slice(statement.range[0] + "return".length, argument.range[0]);
    const tail = text.slice(argument.range[1], statement.range[1]);
    if (!isOnlyWhitespace(before) || !isOnlyWhitespace(after)) return undefined;
    if (lead.replace(/[\s(]/g, "") !== "" || tail.replace(/[\s);]/g, "") !== "") return undefined;
    return argument;
};

const needsParentheses = (expression) =>
    expression.type === "ObjectExpression" || expression.type === "SequenceExpression";

const getConciseBodyText = (context, argument) => {
    const expression = context.sourceCode.getText(argument);
    return needsParentheses(argument) ? `(${expression})` : expression;
};

const fitsOnOneLine = (context, property, arrow, argument) => {
    const text = context.sourceCode.text;
    const bodyText = getConciseBodyText(context, argument);
    if (bodyText.includes("\n")) return false;
    const header = text.slice(property.range[0], getArrowTokenEnd(text, arrow));
    if (header.includes("\n")) return false;
    const indent = getLineIndent(text, property.range[0]);
    return indent.length + header.length + 1 + bodyText.length + 1 <= PRINT_WIDTH;
};

const fixBlockArrow = (context, arrow, argument) => (fixer) => {
    const text = context.sourceCode.text;
    return fixer.replaceTextRange(
        [getArrowTokenEnd(text, arrow), arrow.range[1]],
        ` ${getConciseBodyText(context, argument)}`,
    );
};

const checkArrow = (context, property, arrow) => {
    if (arrow.expression) {
        if (!context.sourceCode.getText(arrow.body).includes("\n")) return;
        context.report({
            node: arrow,
            messageId: "multilineConciseArrow",
            fix: fixConciseArrow(context, property, arrow),
        });
        return;
    }
    const argument = getSingleReturnArgument(context.sourceCode.text, arrow);
    if (!argument || !fitsOnOneLine(context, property, arrow, argument)) return;
    context.report({
        node: arrow,
        messageId: "singleLineBlockArrow",
        fix: fixBlockArrow(context, arrow, argument),
    });
};

const getKeyEnd = (text, property) =>
    property.computed ? text.indexOf("]", property.key.range[1]) + 1 : property.key.range[1];

const getTypeParametersText = (context, fn) => {
    if (!fn.typeParameters) return "";
    const text = context.sourceCode.getText(fn.typeParameters);
    const [onlyParameter, ...rest] = fn.typeParameters.params;
    const needsTrailingComma =
        context.filename.endsWith(".tsx") && rest.length === 0 && !onlyParameter.constraint && !text.includes(",");
    return needsTrailingComma ? `${text.slice(0, -1)},>` : text;
};

const fixMethodShorthand = (context, property, fn) => (fixer) => {
    const { sourceCode } = context;
    const text = sourceCode.text;
    const keyText = text.slice(property.key.range[0] - (property.computed ? 1 : 0), getKeyEnd(text, property));
    const headerStart = fn.typeParameters ? fn.typeParameters.range[1] : getKeyEnd(text, property);
    const header = text.slice(headerStart, fn.body.range[0]).trim();
    const asyncPrefix = fn.async ? "async " : "";
    const body = sourceCode.getText(fn.body);
    return fixer.replaceText(
        property,
        `${keyText}: ${asyncPrefix}${getTypeParametersText(context, fn)}${header} => ${body}`,
    );
};

const objectArrowFunction = {
    meta: {
        type: "suggestion",
        fixable: "code",
        messages: {
            methodShorthand: "Use an arrow function instead of method shorthand.",
            functionExpression: "Use an arrow function instead of a function expression.",
            multilineConciseArrow:
                "Use a block body with an explicit `return` when the arrow body spans multiple lines.",
            singleLineBlockArrow: "Omit the block body and `return` when the arrow body fits on one line.",
        },
        schema: [],
    },
    create: (context) => {
        return {
            Property: (node) => {
                if (node.parent?.type !== "ObjectExpression" || node.kind !== "init") return;
                const fn = node.value;
                if (!isFunctionNode(fn) || fn.generator) return;
                if (fn.type === "ArrowFunctionExpression") {
                    checkArrow(context, node, fn);
                    return;
                }
                if (functionUsesContext(fn)) return;
                if (node.method) {
                    context.report({
                        node: node.key,
                        messageId: "methodShorthand",
                        fix: fixMethodShorthand(context, node, fn),
                    });
                    return;
                }
                context.report({ node: fn, messageId: "functionExpression" });
            },
        };
    },
};

export default {
    meta: { name: "mbs" },
    rules: {
        "prefer-type-alias": preferTypeAlias,
        "no-explicit-return-type": noExplicitReturnType,
        "no-default-with-catch": noDefaultWithCatch,
        "object-arrow-function": objectArrowFunction,
    },
};
