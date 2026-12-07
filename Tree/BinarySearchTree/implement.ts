class BSTNode<T> {
  constructor(
    // 노드를 옮겨 붙이는 방식이라 값은 바뀔 일이 없다. 바꾸면 BST 성질이 깨진다.
    public readonly value: T,
    public left: BSTLink<T> = null,
    public right: BSTLink<T> = null,
  ) {}
}
// 자식 링크 / 서브트리 (비어 있으면 null)
type BSTLink<T> = BSTNode<T> | null;
type Compare<T> = (a: T, b: T) => number;

// ─── 순회 ───────────────────────────────────────────────
// 모두 명시적 스택을 쓴다. 재귀 + yield*는 값 하나가 깊이만큼의 제너레이터를 거쳐 O(n·h)가 되고,
// 치우친 트리에서 스택이 넘친다.

const preorder = function* <T>(root: BSTLink<T>): Generator<T> {
  const stack = root ? [root] : [];
  while (stack.length) {
    const node = stack.pop()!;
    yield node.value;
    // 왼쪽이 먼저 나오도록 오른쪽을 먼저 넣는다
    if (node.right) stack.push(node.right);
    if (node.left) stack.push(node.left);
  }
};

const inorder = function* <T>(root: BSTLink<T>): Generator<T> {
  const stack: BSTNode<T>[] = [];
  let cur = root;
  while (cur || stack.length) {
    // 왼쪽 끝까지 내려가며 쌓는다
    while (cur) {
      stack.push(cur);
      cur = cur.left;
    }
    const node = stack.pop()!;
    yield node.value;
    cur = node.right;
  }
};

const postorder = function* <T>(root: BSTLink<T>): Generator<T> {
  const stack: BSTNode<T>[] = [];
  let cur = root;
  let lastVisited: BSTLink<T> = null;
  while (cur || stack.length) {
    // 왼쪽 끝까지 내려가며 쌓는다
    while (cur) {
      stack.push(cur);
      cur = cur.left;
    }
    const top = stack[stack.length - 1];
    // 오른쪽 서브트리가 남아 있으면 먼저 처리하고, 끝났으면 자신을 방문한다
    if (top.right && top.right !== lastVisited) {
      cur = top.right;
    } else {
      yield top.value;
      lastVisited = stack.pop()!;
    }
  }
};

// ─── 탐색 ───────────────────────────────────────────────

// 중복이 있으면 루트에 가장 가까운 노드를 반환
const find = <T>(
  root: BSTLink<T>,
  value: T,
  compare: Compare<T>,
): BSTLink<T> => {
  let cur = root;
  while (cur) {
    const cmp = compare(value, cur.value);
    if (cmp === 0) return cur;
    cur = cmp < 0 ? cur.left : cur.right;
  }
  return null;
};

const findMin = <T>(root: BSTLink<T>): BSTLink<T> => {
  let cur = root;
  while (cur?.left) cur = cur.left;
  return cur;
};

const findMax = <T>(root: BSTLink<T>): BSTLink<T> => {
  let cur = root;
  while (cur?.right) cur = cur.right;
  return cur;
};

// ─── 삽입 ───────────────────────────────────────────────

// 새 루트를 반환 (빈 트리일 때만 바뀐다)
const insert = <T>(
  root: BSTLink<T>,
  value: T,
  compare: Compare<T>,
): BSTNode<T> => {
  const node = new BSTNode(value);
  if (!root) return node;

  // 붙일 자리의 부모까지 내려간다. 중복 값은 오른쪽으로.
  let parent = root;
  while (true) {
    const goLeft = compare(value, parent.value) < 0;
    const next = goLeft ? parent.left : parent.right;
    if (!next) {
      if (goLeft) parent.left = node;
      else parent.right = node;
      return root;
    }
    parent = next;
  }
};

// ─── 삭제 ───────────────────────────────────────────────
// 떼어낸 노드는 자식 링크를 끊어 트리를 가리키지 않게 한다

type RemoveResult<T> = { root: BSTLink<T>; removed: BSTLink<T> };

// root 서브트리에서 최솟값 노드를 떼어낸다
const deleteMin = <T>(
  root: BSTNode<T>,
): { root: BSTLink<T>; removed: BSTNode<T> } => {
  if (!root.left) {
    const rest = root.right;
    root.right = null;
    return { root: rest, removed: root };
  }

  let parent = root;
  let min = root.left;
  while (min.left) {
    parent = min;
    min = min.left;
  }
  parent.left = min.right;
  min.right = null;
  return { root, removed: min };
};

// node를 지웠을 때 그 자리에 들어갈 서브트리
const mergeChildren = <T>(node: BSTNode<T>): BSTLink<T> => {
  if (!node.left) return node.right;
  if (!node.right) return node.left;

  // 자식이 둘이면 오른쪽 서브트리의 최솟값(후속자)을 떼어내 그 자리로 올린다
  const { root: rest, removed: successor } = deleteMin(node.right);
  successor.left = node.left;
  successor.right = rest;
  return successor;
};

// 중복이 있으면 루트에 가장 가까운 노드 하나만 지운다
const remove = <T>(
  root: BSTLink<T>,
  value: T,
  compare: Compare<T>,
): RemoveResult<T> => {
  // 1. 지울 노드와 그 부모를 찾는다
  let parent: BSTLink<T> = null;
  let target = root;
  while (target) {
    const cmp = compare(value, target.value);
    if (cmp === 0) break;
    parent = target;
    target = cmp < 0 ? target.left : target.right;
  }
  if (!target) return { root, removed: null };

  // 2. target 자리를 대체 서브트리로 바꿔 끼운다
  const replacement = mergeChildren(target);
  if (!parent) root = replacement;
  else if (parent.left === target) parent.left = replacement;
  else parent.right = replacement;

  target.left = null;
  target.right = null;
  return { root, removed: target };
};

// ─── 후속자 / 선행자 ────────────────────────────────────
// 부모 포인터가 없으므로 루트부터 내려가며 후보를 기억한다.
// value가 트리에 없어도 동작한다.

// value보다 엄격하게 큰 값 중 가장 작은 노드
const getSuccessor = <T>(
  root: BSTLink<T>,
  value: T,
  compare: Compare<T>,
): BSTLink<T> => {
  let cur = root;
  let candidate: BSTLink<T> = null;
  while (cur) {
    if (compare(value, cur.value) < 0) {
      candidate = cur; // cur가 후보, 더 작은 후보는 왼쪽에 있음
      cur = cur.left;
    } else {
      cur = cur.right;
    }
  }
  return candidate;
};

// value보다 엄격하게 작은 값 중 가장 큰 노드
const getPredecessor = <T>(
  root: BSTLink<T>,
  value: T,
  compare: Compare<T>,
): BSTLink<T> => {
  let cur = root;
  let candidate: BSTLink<T> = null;
  while (cur) {
    if (compare(value, cur.value) > 0) {
      candidate = cur; // cur가 후보, 더 큰 후보는 오른쪽에 있음
      cur = cur.right;
    } else {
      cur = cur.left;
    }
  }
  return candidate;
};
