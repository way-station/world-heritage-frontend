/** @jest-environment jsdom */

import { act, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { CriteriaDetailContainer } from "../criteria-detail-container";
import { fetchSearchHeritagesResult } from "@features/search/apis";
import type { ApiWorldHeritageDto, ListResult } from "../../../../../domain/types";

jest.mock("@shared/locale/LocaleHooks", () => ({
  __esModule: true,
  useLocale: () => ({ locale: "en", setLocale: jest.fn(), toggleLocale: jest.fn() }),
}));

// useHeritageSearchQuery はモックせず、API 層だけを差し替える。
jest.mock("@features/search/apis", () => ({
  fetchSearchHeritagesResult: jest.fn(),
}));

const RESPONSE_DELAY_MS = 20;
const OBSERVE_MS = 300;

const EMPTY_RESULT: ListResult<ApiWorldHeritageDto> = {
  items: [],
  pagination: { current_page: 1, per_page: 6, total: 0, last_page: 1 },
};

const fetchMock = fetchSearchHeritagesResult as jest.MockedFunction<
  typeof fetchSearchHeritagesResult
>;

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

describe("CriteriaDetailContainer (integration)", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(() => wait(RESPONSE_DELAY_MS).then(() => EMPTY_RESULT));
  });

  test("基準ページを開いても検索 API は 1 回しか呼ばれない", async () => {
    render(
      <MemoryRouter initialEntries={["/heritages/criteria/iii"]}>
        <Routes>
          <Route path="/heritages/criteria/:code" element={<CriteriaDetailContainer />} />
        </Routes>
      </MemoryRouter>,
    );

    await act(() => wait(OBSERVE_MS));

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock.mock.calls[0][0]).toMatchObject({ criteria: ["iii"], perPage: 6 });
    expect(screen.queryByRole("status", { name: "Loading" })).not.toBeInTheDocument();
  });
});
