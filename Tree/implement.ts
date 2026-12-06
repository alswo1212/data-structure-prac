class TreeNode<T>{
  constructor(
    public value: T,
    public children: TreeNode<T>[] = [],
  ) {}
}

// 순회 - 전위 순회
function* preorder<T>(node: TreeNode<T>): Generator<TreeNode<T>>{
  yield node;
  for (const child of node.children) yield* preorder(child);
}
// 자식이 여러개 있을 수 있어서 중위 순회는 제외
// 순회 - 후위 순회
function* postorder<T>(node: TreeNode<T>): Generator<TreeNode<T>>{
  for (const child of node.children) yield* postorder(child);
  yield node;
}

// 탐색
function find<T>(
  root: TreeNode<T>, 
  predicate: (node: TreeNode<T>) => boolean
): TreeNode<T> | null{
  for (const node of preorder(root)) if (predicate(node)) return node;
  return null;
}

// 삽입
function addChild<T>(
  parent: TreeNode<T>,
  value: TreeNode<T>,
) {
  parent.children.push(value)
}

// 삭제 - 서브트리째 삭제
function detach<T>(
  root: TreeNode<T>,
  target: TreeNode<T>,
): boolean{
  const parent = find(root, (node) => node.children.includes(target));
  if (!parent) return false
  parent.children.splice(parent.children.indexOf(target), 1)
  return true;
}