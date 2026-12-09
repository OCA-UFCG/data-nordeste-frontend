import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import {
  ProtoStackedBarList,
  type ProtoStackedBarListProps,
} from "@/components/ProtoPanel/ProtoStackedBarList";

const SERIES = [
  { key: "sem", label: "Sem instrução", color: "#943D0C", ink: "#FFFFFF" },
  { key: "sup", label: "Superior", color: "#5CC8E8", ink: "#1B1A1C" },
];

const renderList = (props: Partial<ProtoStackedBarListProps> = {}) =>
  render(
    <ProtoStackedBarList
      label="Municípios"
      series={SERIES}
      rows={[{ id: "2611606", label: "Recife (PE)", values: [60, 40] }]}
      valueLabel="Adultos"
      formatValue={String}
      {...props}
    />,
  );

const firstSegment = (container: HTMLElement) =>
  container.querySelector<HTMLElement>("i[data-series='0']");

describe("ProtoStackedBarList segment label", () => {
  it("centers the share inside each segment by default", () => {
    const { container } = renderList();

    expect(firstSegment(container)?.className).toContain("justify-center");
  });

  it('puts the share at the start of each segment with segmentAlign="start"', () => {
    const { container } = renderList({ segmentAlign: "start" });
    const segment = firstSegment(container);

    expect(segment?.className).toContain("justify-start");
    expect(segment?.className).not.toContain("justify-center");
    expect(segment?.textContent).toBe("60,0%");
  });
});
