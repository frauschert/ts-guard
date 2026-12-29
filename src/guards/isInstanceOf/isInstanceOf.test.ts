import { isInstanceOf } from "./isInstanceOf";

class TestClass {
  constructor(public value: string) {}
}

class AnotherClass {
  constructor(public num: number) {}
}

abstract class Shape {
  abstract area(): number;
}

class Circle extends Shape {
  constructor(public radius: number) {
    super();
  }

  area(): number {
    return Math.PI * this.radius * this.radius;
  }
}

describe("isInstanceOf", () => {
  it("should return true for matching instances", () => {
    const isTestClass = isInstanceOf(TestClass);
    expect(isTestClass(new TestClass("test"))).toBe(true);
  });

  it("should return false for non-matching instances", () => {
    const isTestClass = isInstanceOf(TestClass);
    expect(isTestClass(new AnotherClass(42))).toBe(false);
    expect(isTestClass({})).toBe(false);
    expect(isTestClass(null)).toBe(false);
    expect(isTestClass(undefined)).toBe(false);
  });

  it("should work with abstract base classes", () => {
    const isShape = isInstanceOf(Shape);
    const value: unknown = new Circle(5);

    expect(isShape(value)).toBe(true);
    if (isShape(value)) {
      const shape: Shape = value;
      expect(shape.area()).toBeCloseTo(Math.PI * 25);
    }

    expect(isShape(new TestClass("not a shape"))).toBe(false);
  });

  it("should work with built-in classes", () => {
    const isRegExp = isInstanceOf(RegExp);
    expect(isRegExp(/test/)).toBe(true);
    expect(isRegExp(new RegExp("test"))).toBe(true);
    expect(isRegExp({})).toBe(false);
  });
});
