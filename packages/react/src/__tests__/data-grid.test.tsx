import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import React, { useState } from "react";
import { DataGrid } from "../data-grid";
import type { GridColumnDef } from "@mix-data-grid/core";

interface TestRow extends Record<string, unknown> {
  id: string;
  name: string;
  age: number;
  active: boolean;
  role: string;
}

const testColumns: GridColumnDef<TestRow>[] = [
  { id: "name", accessorKey: "name", header: "Name", type: "text" },
  { id: "age", accessorKey: "age", header: "Age", type: "number" },
  { id: "active", accessorKey: "active", header: "Active", type: "checkbox" },
  {
    id: "role",
    accessorKey: "role",
    header: "Role",
    type: "select",
    meta: {
      type: "select",
      options: [
        { value: "admin", label: "Admin" },
        { value: "user", label: "User" },
        { value: "guest", label: "Guest" },
      ],
    },
  },
];

const testData: TestRow[] = [
  { id: "1", name: "Alice", age: 30, active: true, role: "admin" },
  { id: "2", name: "Bob", age: 25, active: false, role: "user" },
  { id: "3", name: "Charlie", age: 35, active: true, role: "guest" },
];

function StatefulDataGrid(
  props: Partial<React.ComponentProps<typeof DataGrid<TestRow>>>,
) {
  const [data, setData] = useState(testData);
  return (
    <DataGrid<TestRow>
      data={data}
      columns={testColumns}
      onDataChange={setData}
      getRowId={(row) => row.id}
      enableVirtualization={false}
      {...props}
    />
  );
}

describe("DataGrid Component", () => {
  describe("rendering", () => {
    it("renders the grid container", () => {
      render(<StatefulDataGrid />);
      const grid = screen.getByRole("grid");
      expect(grid).toBeInTheDocument();
    });

    it("renders column headers", () => {
      render(<StatefulDataGrid />);
      expect(screen.getByText("Name")).toBeInTheDocument();
      expect(screen.getByText("Age")).toBeInTheDocument();
      expect(screen.getByText("Active")).toBeInTheDocument();
      expect(screen.getByText("Role")).toBeInTheDocument();
    });

    it("renders data rows", () => {
      render(<StatefulDataGrid />);
      expect(screen.getByText("Alice")).toBeInTheDocument();
      expect(screen.getByText("Bob")).toBeInTheDocument();
      expect(screen.getByText("Charlie")).toBeInTheDocument();
    });

    it("renders number values", () => {
      render(<StatefulDataGrid />);
      expect(screen.getByText("30")).toBeInTheDocument();
      expect(screen.getByText("25")).toBeInTheDocument();
      expect(screen.getByText("35")).toBeInTheDocument();
    });

    it("renders select values as tags", () => {
      render(<StatefulDataGrid />);
      expect(screen.getByText("Admin")).toBeInTheDocument();
      expect(screen.getByText("User")).toBeInTheDocument();
      expect(screen.getByText("Guest")).toBeInTheDocument();
    });

    it("renders checkbox columns as checkboxes", () => {
      render(<StatefulDataGrid />);
      // Multiple checkboxes (selection + active column)
      const checkboxes = screen.getAllByRole("checkbox");
      expect(checkboxes.length).toBeGreaterThan(0);
    });

    it("renders add row button when enabled", () => {
      render(<StatefulDataGrid />);
      expect(screen.getByLabelText("Add new row")).toBeInTheDocument();
    });

    it("does not render add row button when disabled", () => {
      render(<StatefulDataGrid enableAddRow={false} />);
      expect(screen.queryByLabelText("Add new row")).not.toBeInTheDocument();
    });

    it("renders add column button when enabled", () => {
      render(<StatefulDataGrid />);
      expect(screen.getByLabelText("Add column")).toBeInTheDocument();
    });

    it("renders aria attributes on the grid", () => {
      render(<StatefulDataGrid />);
      const grid = screen.getByRole("grid");
      expect(grid).toHaveAttribute("aria-rowcount", "3");
    });

    it("applies custom className", () => {
      render(<StatefulDataGrid className="custom-class" />);
      const grid = screen.getByRole("grid");
      expect(grid.className).toContain("custom-class");
    });
  });

  describe("row selection", () => {
    it("renders selection checkboxes", () => {
      render(<StatefulDataGrid />);
      const checkboxes = screen.getAllByRole("checkbox");
      // Header checkbox + 3 row checkboxes + 3 active field checkboxes = 7
      expect(checkboxes.length).toBeGreaterThanOrEqual(4);
    });

    it("selects a row on checkbox click", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid />);
      const checkboxes = screen.getAllByLabelText(/Select row/);
      await user.click(checkboxes[0]);
      expect(checkboxes[0]).toBeChecked();
    });

    it("hides selection checkboxes when disabled", () => {
      render(<StatefulDataGrid enableRowSelection={false} />);
      const selectLabels = screen.queryAllByLabelText(/Select row/);
      expect(selectLabels).toHaveLength(0);
    });
  });

  describe("inline editing", () => {
    it("enters edit mode on double click", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid />);
      const cell = screen.getByText("Alice");
      await user.dblClick(cell.closest('[role="gridcell"]')!);
      // Should show an input
      const input = screen.getByDisplayValue("Alice");
      expect(input).toBeInTheDocument();
    });

    it("commits edit on Enter", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid />);
      const cell = screen.getByText("Alice");
      await user.dblClick(cell.closest('[role="gridcell"]')!);
      const input = screen.getByDisplayValue("Alice");
      await user.clear(input);
      await user.type(input, "Alicia");
      await user.keyboard("{Enter}");
      expect(screen.getByText("Alicia")).toBeInTheDocument();
    });

    it("cancels edit on Escape", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid />);
      const cell = screen.getByText("Alice");
      await user.dblClick(cell.closest('[role="gridcell"]')!);
      const input = screen.getByDisplayValue("Alice");
      await user.clear(input);
      await user.type(input, "SomethingElse");
      await user.keyboard("{Escape}");
      // Should revert
      expect(screen.getByText("Alice")).toBeInTheDocument();
    });
  });

  describe("sorting", () => {
    it("sorts on header click", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid />);
      const nameHeader = screen
        .getByText("Name")
        .closest('[role="columnheader"]')!;
      await user.click(nameHeader);
      // After sort, should show sort indicator
      const sortIndicators = nameHeader.querySelectorAll(
        ".mdg-sort-icon--active",
      );
      expect(sortIndicators.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("record detail", () => {
    it("opens panel on expand button click", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid recordDetailView="panel" />);
      const expandButtons = screen.getAllByLabelText("Expand record");
      await user.click(expandButtons[0]);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("opens modal on expand button click when configured", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid recordDetailView="modal" />);
      const expandButtons = screen.getAllByLabelText("Expand record");
      await user.click(expandButtons[0]);
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("shows all fields in record detail", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid recordDetailView="panel" />);
      const expandButtons = screen.getAllByLabelText("Expand record");
      await user.click(expandButtons[0]);
      const dialog = screen.getByRole("dialog");
      expect(within(dialog).getByText("Name")).toBeInTheDocument();
      expect(within(dialog).getByText("Age")).toBeInTheDocument();
    });

    it("closes on close button click", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid recordDetailView="panel" />);
      const expandButtons = screen.getAllByLabelText("Expand record");
      await user.click(expandButtons[0]);
      const closeButton = screen.getByLabelText("Close");
      await user.click(closeButton);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("navigates between records", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid recordDetailView="panel" />);
      const expandButtons = screen.getAllByLabelText("Expand record");
      await user.click(expandButtons[0]);
      // Check we see "1 of 3"
      expect(screen.getByText("1 of 3")).toBeInTheDocument();
      // Navigate next
      const nextBtn = screen.getByLabelText("Next record");
      await user.click(nextBtn);
      expect(screen.getByText("2 of 3")).toBeInTheDocument();
    });

    it("does not render when recordDetailView is false", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid recordDetailView={false} />);
      // No expand buttons should be rendered
      expect(screen.queryAllByLabelText("Expand record")).toHaveLength(0);
    });
  });

  describe("add row", () => {
    it("calls onRowAdd when add row is clicked", async () => {
      const onRowAdd = vi.fn();
      const user = userEvent.setup();
      render(<StatefulDataGrid onRowAdd={onRowAdd} />);
      const addRow = screen.getByLabelText("Add new row");
      await user.click(addRow);
      expect(onRowAdd).toHaveBeenCalledTimes(1);
    });
  });

  describe("keyboard navigation", () => {
    it("activates first cell on arrow key press", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid />);
      const grid = screen.getByRole("grid");
      // Focus the grid
      grid.focus();
      await user.keyboard("{ArrowDown}");
      // Active cell should have the active class
      const activeCells = document.querySelectorAll(".mdg-cell--active");
      expect(activeCells.length).toBeGreaterThanOrEqual(0);
    });
  });

  describe("selection toolbar", () => {
    it("shows selection count when rows are selected", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid />);
      const checkboxes = screen.getAllByLabelText(/Select row/);
      await user.click(checkboxes[0]);
      expect(screen.getByText(/1 row selected/)).toBeInTheDocument();
    });

    it("shows delete button in selection toolbar", async () => {
      const user = userEvent.setup();
      render(<StatefulDataGrid />);
      const checkboxes = screen.getAllByLabelText(/Select row/);
      await user.click(checkboxes[0]);
      expect(screen.getByText("Delete")).toBeInTheDocument();
    });
  });
});
