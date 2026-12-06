import { describe, it, expect } from "vitest";
import { partitionFilter } from "../src/lib/tables.js";

describe("table queries", () => {
  // Azure Table Storage OData property names are case-sensitive. A lowercase
  // `partitionKey` filter silently matches nothing (this broke sandbox reset).
  it("uses the capitalized OData PartitionKey property", () => {
    expect(partitionFilter("SBX-STU01")).toBe("PartitionKey eq 'SBX-STU01'");
  });

  it("escapes single quotes", () => {
    expect(partitionFilter("O'Brien")).toBe("PartitionKey eq 'O''Brien'");
  });
});
