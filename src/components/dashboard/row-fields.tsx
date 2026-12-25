"use client";

import { useId, useState } from "react";
import { TextField, useForm } from "@/components/form";
import { Plus, Trash } from "@/components/icons";

type Column = {
  name: string;
  label: string;
  placeholder: string;
  max: number;
  type?: "text" | "url";
  /** Offered while typing. */
  suggestions?: string[];
};

/** Repeatable rows of inputs, named `links.0.url`, `links.1.url` and so on. */
export function RowFields({
  group,
  noun,
  columns,
  initial,
  max,
}: {
  group: string;
  /** What one row is, e.g. "link". */
  noun: string;
  columns: [Column, Column];
  initial: Record<string, string>[];
  max: number;
}) {
  const { touch } = useForm();
  const listId = useId();
  const [rows, setRows] = useState(() =>
    (initial.length ? initial : [{}]).map(
      (values: Record<string, string>, key) => ({ key, values }),
    ),
  );
  const nextKey = Math.max(-1, ...rows.map((row) => row.key)) + 1;

  return (
    <div>
      <div className="grid gap-4">
        {rows.map((row, index) => (
          <div
            key={row.key}
            role="group"
            aria-label={`${noun} ${index + 1}`}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)_auto]"
          >
            {columns.map((column, i) => (
              <TextField
                key={column.name}
                name={`${group}.${index}.${column.name}`}
                label={column.label}
                hideLabel={index > 0}
                placeholder={column.placeholder}
                defaultValue={row.values[column.name]}
                maxLength={column.max}
                inputMode={column.type === "url" ? "url" : undefined}
                autoCapitalize={column.type === "url" ? "none" : undefined}
                list={column.suggestions && `${listId}-${column.name}`}
                className={
                  i === 0 ? "" : "max-sm:order-last max-sm:col-span-2"
                }
              />
            ))}
            <button
              type="button"
              aria-label={`Remove ${noun} ${index + 1}`}
              onClick={() => {
                setRows(rows.filter((other) => other.key !== row.key));
                touch(group);
              }}
              className={`btn btn-line px-3 ${index === 0 ? "mt-8" : ""}`}
            >
              <Trash aria-hidden className="size-5" />
            </button>
          </div>
        ))}
      </div>
      {columns.map(
        (column) =>
          column.suggestions && (
            <datalist key={column.name} id={`${listId}-${column.name}`}>
              {column.suggestions.map((suggestion) => (
                <option key={suggestion} value={suggestion} />
              ))}
            </datalist>
          ),
      )}
      {rows.length < max && (
        <button
          type="button"
          onClick={() => setRows([...rows, { key: nextKey, values: {} }])}
          className="btn btn-line mt-4"
        >
          <Plus aria-hidden weight="bold" />
          Add a {noun}
        </button>
      )}
    </div>
  );
}
