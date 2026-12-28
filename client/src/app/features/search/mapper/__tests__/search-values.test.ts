import { describe, it, expect } from "@jest/globals";
import type { HeritageSearchParams, SearchValues } from "../../../../../domain/types.ts";
import { DEFAULT_HERITAGE_SEARCH_PARAMS } from "../search-heritage.types.ts";
import {
  parseHeritageSearchParams,
  serializeHeritageSearchParams,
} from "../search-heritages.params.ts";
import { mergeSearchValues, toHeritageSearchParams, toSearchValues } from "../search-values.ts";

const emptyValues: SearchValues = {
  region: "",
  category: "",
  keyword: "",
  yearInscribedFrom: "",
  yearInscribedTo: "",
  isEndangered: false,
  criteria: [],
};

const filledValues: SearchValues = {
  region: "Asia",
  category: "Cultural",
  keyword: "Kyoto",
  yearInscribedFrom: "1990",
  yearInscribedTo: "2000",
  isEndangered: true,
  criteria: ["ii", "iv"],
};

const filledParams: HeritageSearchParams = {
  ...DEFAULT_HERITAGE_SEARCH_PARAMS,
  search_query: "Kyoto",
  region: "Asia",
  category: "Cultural",
  year_inscribed_from: 1990,
  year_inscribed_to: 2000,
  is_endangered: true,
  criteria: ["ii", "iv"],
};

describe("mergeSearchValues", () => {
  it("keeps every current value when the patch is all undefined", () => {
    const patch: Partial<SearchValues> = {
      region: undefined,
      category: undefined,
      keyword: undefined,
      yearInscribedFrom: undefined,
      yearInscribedTo: undefined,
      isEndangered: undefined,
      criteria: undefined,
    };
    expect(mergeSearchValues(filledValues, patch)).toStrictEqual(filledValues);
  });

  it("overwrites every field given in the patch", () => {
    expect(mergeSearchValues(emptyValues, filledValues)).toStrictEqual(filledValues);
  });

  it("treats explicit empty values as changes", () => {
    expect(mergeSearchValues(filledValues, emptyValues)).toStrictEqual(emptyValues);
  });
});

describe("toSearchValues", () => {
  it("converts every field", () => {
    expect(toSearchValues(filledParams)).toStrictEqual(filledValues);
  });

  it("converts null params to empty form values", () => {
    expect(toSearchValues(DEFAULT_HERITAGE_SEARCH_PARAMS)).toStrictEqual(emptyValues);
  });
});

describe("toHeritageSearchParams", () => {
  it("converts every field", () => {
    expect(toHeritageSearchParams(filledValues)).toStrictEqual(filledParams);
  });

  it("converts empty form values to the default params", () => {
    expect(toHeritageSearchParams(emptyValues)).toStrictEqual(DEFAULT_HERITAGE_SEARCH_PARAMS);
  });

  it("trims the keyword and treats a blank one as null", () => {
    expect(toHeritageSearchParams({ ...emptyValues, keyword: " Paris " }).search_query).toBe(
      "Paris",
    );
    expect(toHeritageSearchParams({ ...emptyValues, keyword: "  " }).search_query).toBeNull();
  });

  it.each([
    ["1990", 1990],
    [" 1990 ", 1990],
    ["1990.9", 1990],
    ["", null],
    ["  ", null],
    ["abc", null],
    ["Infinity", null],
  ])("converts the year %p to %p", (input, expected) => {
    const params = toHeritageSearchParams({
      ...emptyValues,
      yearInscribedFrom: input,
      yearInscribedTo: input,
    });
    expect(params.year_inscribed_from).toBe(expected);
    expect(params.year_inscribed_to).toBe(expected);
  });

  it("carries over per_page and order when given", () => {
    const params = toHeritageSearchParams(emptyValues, { per_page: 50, order: "desc" });
    expect(params).toMatchObject({ per_page: 50, order: "desc", current_page: 1 });
  });
});

describe("round-trip", () => {
  it.each([
    ["filled", filledValues],
    ["empty", emptyValues],
  ])("preserves %s values through params and the URL", (_label, values) => {
    const params = toHeritageSearchParams(values);
    expect(toSearchValues(params)).toStrictEqual(values);
    const search = serializeHeritageSearchParams(params);
    expect(toSearchValues(parseHeritageSearchParams(search))).toStrictEqual(values);
  });
});
