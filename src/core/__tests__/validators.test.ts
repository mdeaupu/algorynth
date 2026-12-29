import { describe, expect, it } from "vitest";
import type {
  OperationName,
  OperationRequest,
  StructureType,
} from "../../models/types";
import {
  COMPLEXITY_BY_STRUCTURE,
  MAX_CAPACITY,
  OPERATIONS_BY_STRUCTURE,
  OPERATIONS_REQUIRING_VALUE,
  OPERATIONS_WITHOUT_VALUE,
  getComplexity,
  isOperationSupported,
  isValueRequired,
} from "../constants";
import { parseInputValue } from "../validators/input";
import {
  checkStructureNotEmpty,
  validateOperationRequest,
} from "../validators/request";

const ALL_STRUCTURES: readonly StructureType[] = [
  "stack",
  "queue",
  "linked-list",
  "bst",
];

const ALL_OPERATIONS: readonly OperationName[] = [
  "push",
  "pop",
  "peek",
  "enqueue",
  "dequeue",
  "peekFront",
  "insertHead",
  "insertTail",
  "delete",
  "search",
  "insert",
  "inOrder",
  "preOrder",
  "postOrder",
];

function expectValidValue(raw: unknown, expected: number): void {
  const result = parseInputValue(raw);
  expect(result.ok).toBe(true);

  if (result.ok) {
    expect(Object.is(result.value, expected)).toBe(true);
  }
}

function expectInvalidValue(raw: unknown): void {
  const result = parseInputValue(raw);
  expect(result.ok).toBe(false);

  if (!result.ok) {
    expect(result.errorCode).toBe("INVALID_VALUE");
    expect(result.message.length).toBeGreaterThan(0);
  }
}

function makeRequest(
  structure: StructureType,
  operation: OperationName,
): OperationRequest {
  return isValueRequired(operation)
    ? { structure, operation, value: 5 }
    : { structure, operation };
}

describe("constants", () => {
  it("mendefinisikan kapasitas maksimum sesuai business rules", () => {
    expect(MAX_CAPACITY).toEqual({
      stack: 12,
      queue: 12,
      "linked-list": 12,
      bst: 15,
    });
  });

  it("membagi daftar operasi wajib nilai dan tanpa nilai secara lengkap", () => {
    const combined = [
      ...OPERATIONS_REQUIRING_VALUE,
      ...OPERATIONS_WITHOUT_VALUE,
    ];

    expect(new Set(combined).size).toBe(ALL_OPERATIONS.length);
    expect([...combined].sort()).toEqual([...ALL_OPERATIONS].sort());

    for (const operation of ALL_OPERATIONS) {
      const required = isValueRequired(operation);
      expect(required).toBe(
        (OPERATIONS_REQUIRING_VALUE as readonly OperationName[]).includes(
          operation,
        ),
      );
      expect(
        (OPERATIONS_WITHOUT_VALUE as readonly OperationName[]).includes(
          operation,
        ),
      ).toBe(!required);
    }
  });
});

describe("parseInputValue", () => {
  it("menerima integer valid dari number dan string", () => {
    expectValidValue(-999, -999);
    expectValidValue(0, 0);
    expectValidValue(999, 999);
    expectValidValue(" 42 ", 42);
    expectValidValue("-12", -12);
    expectValidValue(-999, -999);
  });

  it("menormalisasi -0 menjadi 0", () => {
    expectValidValue("-0", 0);
    expectValidValue(-0, 0);
  });

  it("menolak input kosong, spasi, dan format tidak valid", () => {
    for (const raw of [
      "",
      "   ",
      "1.5",
      "1.0",
      "1e2",
      "12abc",
      "abc",
      "--1",
      "0x10",
      "Infinity",
      "NaN",
      null,
      undefined,
      {},
    ]) {
      expectInvalidValue(raw);
    }
  });

  it("menolak number non-integer dan non-finite", () => {
    for (const raw of [1.5, -2.25, NaN, Infinity, -Infinity]) {
      expectInvalidValue(raw);
    }
  });

  it("menolak nilai di luar rentang -999 sampai 999", () => {
    for (const raw of [-1000, 1000, "-1000", "1000", 1000000]) {
      expectInvalidValue(raw);
    }
  });

  it("membedakan pesan kosong, format, dan rentang", () => {
    const empty = parseInputValue("   ");
    const format = parseInputValue("1.5");
    const range = parseInputValue(1000);

    expect(empty.ok).toBe(false);
    expect(format.ok).toBe(false);
    expect(range.ok).toBe(false);

    if (!empty.ok && !format.ok && !range.ok) {
      expect(empty.message).not.toBe(format.message);
      expect(format.message).not.toBe(range.message);
    }
  });
});

describe("validateOperationRequest", () => {
  it("menerima seluruh kombinasi struktur dan operasi yang didukung", () => {
    for (const structure of ALL_STRUCTURES) {
      const supported = OPERATIONS_BY_STRUCTURE[structure] as readonly OperationName[];

      for (const operation of ALL_OPERATIONS) {
        const result = validateOperationRequest(
          makeRequest(structure, operation),
          1,
        );

        if (supported.includes(operation)) {
          expect(result.ok).toBe(true);
        } else {
          expect(result.ok).toBe(false);
          if (!result.ok) {
            expect(result.errorCode).toBe("UNSUPPORTED_OPERATION");
            expect(result.message.length).toBeGreaterThan(0);
          }
        }
      }
    }
  });

  it("memetakan operasi yang didukung per struktur dengan benar", () => {
    expect(OPERATIONS_BY_STRUCTURE).toEqual({
      stack: ["push", "pop", "peek"],
      queue: ["enqueue", "dequeue", "peekFront"],
      "linked-list": ["insertHead", "insertTail", "delete", "search"],
      bst: ["insert", "search", "delete", "inOrder", "preOrder", "postOrder"],
    });

    expect(isOperationSupported("stack", "push")).toBe(true);
    expect(isOperationSupported("stack", "enqueue")).toBe(false);
    expect(isOperationSupported("queue", "peekFront")).toBe(true);
    expect(isOperationSupported("linked-list", "inOrder")).toBe(false);
    expect(isOperationSupported("bst", "insertTail")).toBe(false);
  });

  it("menolak operasi yang tidak didukung dengan UNSUPPORTED_OPERATION", () => {
    const cases: Array<[StructureType, OperationName]> = [
      ["stack", "enqueue"],
      ["queue", "push"],
      ["linked-list", "inOrder"],
      ["bst", "peek"],
    ];

    for (const [structure, operation] of cases) {
      const result = validateOperationRequest(
        makeRequest(structure, operation),
        1,
      );

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errorCode).toBe("UNSUPPORTED_OPERATION");
        expect(result.message).toContain(operation);
      }
    }
  });

  it("menolak operasi yang membutuhkan nilai bila value tidak ada", () => {
    for (const structure of ALL_STRUCTURES) {
      for (const operation of OPERATIONS_BY_STRUCTURE[structure]) {
        if (!isValueRequired(operation)) {
          continue;
        }

        const result = validateOperationRequest(
          { structure, operation },
          1,
        );

        expect(result.ok).toBe(false);
        if (!result.ok) {
          expect(result.errorCode).toBe("INVALID_VALUE");
          expect(result.message).toContain(operation);
        }
      }
    }
  });

  it("menolak value tidak valid sesuai validator input", () => {
    const cases: OperationRequest[] = [
      { structure: "stack", operation: "push", value: 1.5 },
      { structure: "queue", operation: "enqueue", value: 1000 },
      { structure: "linked-list", operation: "insertHead", value: -1000 },
      { structure: "linked-list", operation: "search", value: NaN },
      { structure: "bst", operation: "insert", value: Infinity },
    ];

    for (const request of cases) {
      const result = validateOperationRequest(request, 1);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errorCode).toBe("INVALID_VALUE");
        expect(result.message.length).toBeGreaterThan(0);
      }
    }
  });

  it("menormalisasi -0 pada request menjadi 0", () => {
    const result = validateOperationRequest(
      { structure: "stack", operation: "push", value: -0 },
      0,
    );

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.request.value).toBeDefined();
      expect(Object.is(result.request.value, 0)).toBe(true);
    }
  });

  it("mengabaikan value pada operasi yang tidak membutuhkan nilai", () => {
    const result = validateOperationRequest(
      { structure: "stack", operation: "peek", value: 123 },
      1,
    );

    expect(result.ok).toBe(true);
  });

  it("menolak operasi penambahan saat kapasitas penuh", () => {
    const cases: Array<[StructureType, OperationName]> = [
      ["stack", "push"],
      ["queue", "enqueue"],
      ["linked-list", "insertHead"],
      ["linked-list", "insertTail"],
      ["bst", "insert"],
    ];

    for (const [structure, operation] of cases) {
      const capacity = MAX_CAPACITY[structure];

      const full = validateOperationRequest(
        makeRequest(structure, operation),
        capacity,
      );
      expect(full.ok).toBe(false);
      if (!full.ok) {
        expect(full.errorCode).toBe("CAPACITY_EXCEEDED");
        expect(full.message).toContain(operation);
      }

      const notFull = validateOperationRequest(
        makeRequest(structure, operation),
        capacity - 1,
      );
      expect(notFull.ok).toBe(true);
    }
  });

  it("mengizinkan operasi non-penambahan saat kapasitas penuh", () => {
    const allowedAtCapacity: Array<[StructureType, OperationName]> = [
      ["stack", "pop"],
      ["stack", "peek"],
      ["queue", "dequeue"],
      ["queue", "peekFront"],
      ["linked-list", "delete"],
      ["linked-list", "search"],
      ["bst", "search"],
      ["bst", "delete"],
      ["bst", "inOrder"],
      ["bst", "preOrder"],
      ["bst", "postOrder"],
    ];

    for (const [structure, operation] of allowedAtCapacity) {
      const result = validateOperationRequest(
        makeRequest(structure, operation),
        MAX_CAPACITY[structure],
      );

      expect(result.ok).toBe(true);
    }
  });

  it("memvalidasi value sebelum kapasitas", () => {
    const result = validateOperationRequest(
      { structure: "stack", operation: "push" },
      MAX_CAPACITY.stack,
    );

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.errorCode).toBe("INVALID_VALUE");
    }
  });
});

describe("checkStructureNotEmpty", () => {
  it("mengembalikan EMPTY_STRUCTURE untuk underflow pada struktur kosong", () => {
    const cases: Array<[StructureType, OperationName]> = [
      ["stack", "pop"],
      ["stack", "peek"],
      ["queue", "dequeue"],
      ["queue", "peekFront"],
    ];

    for (const [structure, operation] of cases) {
      const result = checkStructureNotEmpty(structure, operation, 0);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errorCode).toBe("EMPTY_STRUCTURE");
        expect(result.message).toContain(operation);
      }
    }
  });

  it("mengizinkan operasi underflow bila struktur berisi node", () => {
    expect(checkStructureNotEmpty("stack", "pop", 1).ok).toBe(true);
    expect(checkStructureNotEmpty("stack", "peek", 1).ok).toBe(true);
    expect(checkStructureNotEmpty("queue", "dequeue", 1).ok).toBe(true);
    expect(checkStructureNotEmpty("queue", "peekFront", 1).ok).toBe(true);
  });

  it("tidak menandai operasi non-underflow sebagai underflow", () => {
    expect(checkStructureNotEmpty("stack", "push", 0).ok).toBe(true);
    expect(checkStructureNotEmpty("queue", "enqueue", 0).ok).toBe(true);
    expect(checkStructureNotEmpty("bst", "inOrder", 0).ok).toBe(true);
  });

  it("dipakai validateOperationRequest untuk menolak underflow", () => {
    const cases: Array<[StructureType, OperationName]> = [
      ["stack", "pop"],
      ["stack", "peek"],
      ["queue", "dequeue"],
      ["queue", "peekFront"],
    ];

    for (const [structure, operation] of cases) {
      const result = validateOperationRequest({ structure, operation }, 0);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.errorCode).toBe("EMPTY_STRUCTURE");
      }
    }
  });
});

describe("COMPLEXITY_BY_STRUCTURE", () => {
  it("memuat ComplexityInfo lengkap untuk setiap operasi yang didukung", () => {
    for (const structure of ALL_STRUCTURES) {
      const expectedOperations = [
        ...OPERATIONS_BY_STRUCTURE[structure],
      ].sort();
      const actualOperations = Object.keys(
        COMPLEXITY_BY_STRUCTURE[structure],
      ).sort();

      expect(actualOperations).toEqual(expectedOperations);

      for (const operation of OPERATIONS_BY_STRUCTURE[structure]) {
        const info = getComplexity(structure, operation);

        expect(info).toBeDefined();
        if (info) {
          expect(info.operation).toBe(operation);
          for (const value of [
            info.timeBest,
            info.timeAverage,
            info.timeWorst,
            info.space,
          ]) {
            expect(value).toMatch(/^O\(.+\)$/);
          }
        }
      }
    }
  });

  it("mengembalikan undefined untuk operasi yang tidak didukung", () => {
    expect(getComplexity("stack", "insert")).toBeUndefined();
    expect(getComplexity("queue", "push")).toBeUndefined();
    expect(getComplexity("linked-list", "inOrder")).toBeUndefined();
    expect(getComplexity("bst", "enqueue")).toBeUndefined();
  });

  it("sesuai acuan Big-O teoretis pada business rules", () => {
    for (const operation of OPERATIONS_BY_STRUCTURE.stack) {
      expect(getComplexity("stack", operation)?.timeAverage).toBe("O(1)");
    }

    for (const operation of OPERATIONS_BY_STRUCTURE.queue) {
      expect(getComplexity("queue", operation)?.timeAverage).toBe("O(1)");
    }

    expect(getComplexity("linked-list", "insertHead")?.timeWorst).toBe("O(1)");
    expect(getComplexity("linked-list", "insertTail")?.timeWorst).toBe("O(1)");
    expect(getComplexity("linked-list", "delete")?.timeWorst).toBe("O(n)");
    expect(getComplexity("linked-list", "search")?.timeWorst).toBe("O(n)");

    for (const operation of ["insert", "search", "delete"] as const) {
      const info = getComplexity("bst", operation);
      expect(info?.timeAverage).toBe("O(log n)");
      expect(info?.timeWorst).toBe("O(n)");
    }

    for (const operation of ["inOrder", "preOrder", "postOrder"] as const) {
      const info = getComplexity("bst", operation);
      expect(info?.timeBest).toBe("O(n)");
      expect(info?.timeAverage).toBe("O(n)");
      expect(info?.timeWorst).toBe("O(n)");
    }
  });
});
