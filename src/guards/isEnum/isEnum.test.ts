import type { TypeOf } from "../types";
import { isEnum } from "./isEnum";

describe("isEnum", () => {
  it("should validate numeric enums and reject reverse-mapped keys", () => {
    enum Level {
      Info,
      Warning,
      Error,
    }

    const isLevel = isEnum(Level);

    expect(isLevel(0)).toBe(true);
    expect(isLevel(1)).toBe(true);
    expect(isLevel(2)).toBe(true);

    expect(isLevel("Info")).toBe(false);
    expect(isLevel("Warning")).toBe(false);
    expect(isLevel("Error")).toBe(false);
    expect(isLevel(3)).toBe(false);
    expect(isLevel(-1)).toBe(false);
    expect(isLevel(Number.NaN)).toBe(false);
    expect(isLevel("0")).toBe(false);
    expect(isLevel(null)).toBe(false);
    expect(isLevel(undefined)).toBe(false);
    expect(isLevel({})).toBe(false);
  });

  it("should reject reverse-mapped keys for negative and floating-point numeric enums", () => {
    enum Direction {
      Back = -1,
      Stay = 0,
      Forward = 1,
      Half = 1.5,
    }

    const isDirection = isEnum(Direction);

    expect(isDirection(-1)).toBe(true);
    expect(isDirection(0)).toBe(true);
    expect(isDirection(1)).toBe(true);
    expect(isDirection(1.5)).toBe(true);

    expect(isDirection("Back")).toBe(false);
    expect(isDirection("Stay")).toBe(false);
    expect(isDirection("Forward")).toBe(false);
    expect(isDirection("Half")).toBe(false);
    expect(isDirection("-1")).toBe(false);
    expect(isDirection("1.5")).toBe(false);
  });

  it("should validate string enums and reject key names", () => {
    enum Move {
      Up = "UP",
      Down = "DOWN",
    }

    const isMove = isEnum(Move);

    expect(isMove("UP")).toBe(true);
    expect(isMove("DOWN")).toBe(true);
    expect(isMove("Up")).toBe(false);
    expect(isMove("Down")).toBe(false);
    expect(isMove(0)).toBe(false);
  });

  it("should validate heterogeneous enums without dropping explicit string values", () => {
    enum Mixed {
      No = 0,
      Yes = "YES",
      Neg = -1,
      Alias = "No",
    }

    const isMixed = isEnum(Mixed);

    expect(isMixed(0)).toBe(true);
    expect(isMixed("YES")).toBe(true);
    expect(isMixed(-1)).toBe(true);
    expect(isMixed("No")).toBe(true);

    expect(isMixed("Neg")).toBe(false);
    expect(isMixed("Yes")).toBe(false);
    expect(isMixed("Alias")).toBe(false);
  });

  it("should support as const objects with full type inference", () => {
    const Status = { Active: "ACTIVE", Inactive: "INACTIVE" } as const;
    const isStatus = isEnum(Status);

    const active: TypeOf<typeof isStatus> = "ACTIVE";
    expect(isStatus(active)).toBe(true);
    expect(isStatus("INACTIVE")).toBe(true);
    expect(isStatus("Active")).toBe(false);

    const HttpStatus = { Ok: 200, NotFound: 404 } as const;
    const isHttpStatus = isEnum(HttpStatus);

    const ok: TypeOf<typeof isHttpStatus> = 200;
    expect(isHttpStatus(ok)).toBe(true);
    expect(isHttpStatus(404)).toBe(true);
    expect(isHttpStatus("Ok")).toBe(false);
    expect(isHttpStatus(500)).toBe(false);

    const Labels = { "0": "ZERO", "1": "ONE" } as const;
    const isLabel = isEnum(Labels);

    expect(isLabel("ZERO")).toBe(true);
    expect(isLabel("ONE")).toBe(true);
    expect(isLabel("0")).toBe(false);
    expect(isLabel(0)).toBe(false);

    // @ts-expect-error boolean values are not assignable to EnumLike
    expect(() => isEnum({ Bad: true } as const)).not.toThrow();
  });
});
