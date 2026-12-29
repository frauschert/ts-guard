import type { Guard } from "../types";
import { isArrayOf } from "../isArrayOf/isArrayOf";
import { isObject } from "../isObject/isObject";
import { isString } from "../isString/isString";
import { isLazy } from "./isLazy";

interface TreeNode {
  label: string;
  children: TreeNode[];
}

describe("isLazy", () => {
  it("should validate recursive data structures", () => {
    const isTreeNode: Guard<TreeNode> = isLazy(() =>
      isObject({
        label: isString(),
        children: isArrayOf(isTreeNode),
      }),
    );

    const valid: unknown = {
      label: "root",
      children: [
        { label: "a", children: [] },
        { label: "b", children: [{ label: "b1", children: [] }] },
      ],
    };

    const invalid: unknown = {
      label: "root",
      children: [{ label: 123, children: [] }],
    };

    expect(isTreeNode(valid)).toBe(true);
    expect(isTreeNode(invalid)).toBe(false);
    expect(isTreeNode(null)).toBe(false);
  });

  it("should resolve and cache the inner guard lazily on first call", () => {
    const factory = jest.fn(() => isString());
    const guard = isLazy(factory);

    expect(factory).toHaveBeenCalledTimes(0);
    expect(guard("a")).toBe(true);
    expect(guard(42)).toBe(false);
    expect(factory).toHaveBeenCalledTimes(1);
  });
});
