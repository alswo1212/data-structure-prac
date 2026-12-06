class BSTNode<T> {
  constructor(
    public value: T,
    public left: BSTNode<T> | null = null,
    public right: BSTNode<T> | null = null,
  ) {}
}

type Compare<T> = (a: T, b: T) => number;
// 순회
const preorder = function* <T>(node: BSTNode<T> | null): Generator<T> {
  if (node === null) return;
  yield node.value;
  yield* preorder(node.left);
  yield* preorder(node.right);
};
const inorder = function* <T>(node: BSTNode<T> | null): Generator<T> {
  if (node === null) return;
  yield* inorder(node.left);
  yield node.value;
  yield* inorder(node.right);
};
const postorder = function* <T>(node: BSTNode<T> | null): Generator<T> {
  if (node === null) return;
  yield* postorder(node.left);
  yield* postorder(node.right);
  yield node.value;
};

// 탐색
const find = <T>(
  node: BSTNode<T> | null,
  value: T,
  compare: Compare<T>,
): BSTNode<T> | null => {
  let cur = node;
  while (cur) {
    const cmp = compare(value, cur.value);
    if (cmp === 0) return cur;
    cur = cmp < 0 ? cur.left : cur.right;
  }
  return null;
};
// 최솟값 / 최댓값
const findMin = <T>(node: BSTNode<T> | null): BSTNode<T> | null => {
  let cur = node;
  while (cur?.left) cur = cur.left;
  return cur;
};
const findMax = <T>(node: BSTNode<T> | null): BSTNode<T> | null => {
  let cur = node;
  while (cur?.right) cur = cur.right;
  return cur;
};

// 삽입
const insert = <T>(
  node: BSTNode<T> | null,
  value: T,
  compare: Compare<T>,
): BSTNode<T> => {
  if (node === null) return new BSTNode(value);

  const cmp = compare(value, node.value);
  if (cmp < 0) node.left = insert(node.left, value, compare);
  else node.right = insert(node.right, value, compare); // 중복 값은 오른쪽으로

  return node;
};

// 삭제
// node 서브트리에서 최솟값 노드를 떼어내고, 새 서브트리 루트를 반환
const deleteMin = <T>(node: BSTNode<T>): BSTNode<T> | null => {
  if (!node.left) return node.right;
  node.left = deleteMin(node.left);
  return node;
};

type RemoveResult<T> = {
  root: BSTNode<T> | null;
  removed: BSTNode<T> | null;
};
const remove = <T>(
  node: BSTNode<T> | null,
  value: T,
  compare: Compare<T>,
): RemoveResult<T> => {
  let removed = null as BSTNode<T> | null;

  const go = (node: BSTNode<T> | null): BSTNode<T> | null => {
    if (!node) return null;

    const cmp = compare(value, node.value);
    if (cmp < 0) node.left = go(node.left);
    else if (cmp > 0) node.right = go(node.right);
    else {
      removed = node;

      if (!node.left) return node.right;
      if (!node.right) return node.left;

      const successor = findMin(node.right)!;
      successor.right = deleteMin(node.right);
      successor.left = node.left;
      return successor;
    }

    return node;
  };
  const newRoot = go(node);

  if (removed) {
    removed.left = null;
    removed.right = null;
  }
  return { root: newRoot, removed };
};

// 후속자 / 선행자
// 부모 포인터가 없으므로 루트부터 내려가며 후보를 기억한다.
// value가 트리에 없어도 동작한다.

// value보다 엄격하게 큰 값 중 가장 작은 노드
const getSuccessor = <T>(
  root: BSTNode<T> | null,
  value: T,
  compare: Compare<T>,
): BSTNode<T> | null => {
  let cur = root;
  let candidate: BSTNode<T> | null = null;
  while (cur) {
    if (compare(value, cur.value) < 0) {
      candidate = cur; // cur가 후보, 더 작은 후보는 왼쪽에 있음
      cur = cur.left;
    } else cur = cur.right;
  }
  return candidate;
};
// value보다 엄격하게 작은 값 중 가장 큰 노드
const getPredecessor = <T>(
  root: BSTNode<T> | null,
  value: T,
  compare: Compare<T>,
): BSTNode<T> | null => {
  let cur = root;
  let candidate: BSTNode<T> | null = null;
  while (cur) {
    if (compare(value, cur.value) > 0) {
      candidate = cur; // cur가 후보, 더 큰 후보는 오른쪽에 있음
      cur = cur.right;
    } else cur = cur.left;
  }
  return candidate;
};
