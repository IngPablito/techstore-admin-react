import React from 'react';

export default function Table({ columns = [], data = [], renderRow, dark = false, tableClassName = '' }) {
  const tableClass = `table table-striped table-hover align-middle ${dark ? 'table-dark' : ''} ${tableClassName}`.trim();
  const theadClass = dark ? 'table-secondary' : 'table-light';
  return (
    <div className="table-responsive">
      <table className={tableClass}>
        <thead className={theadClass}>
          <tr>
            {columns.map((c) => (
              <th key={c.key} className="align-middle">{c.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row) =>
            renderRow ? (
              renderRow(row)
            ) : (
              <tr key={row.id || JSON.stringify(row)}>
                {columns.map((c) => (
                  <td key={c.key + (row.id || JSON.stringify(row))}>{row[c.key]}</td>
                ))}
              </tr>
            ),
          )}
        </tbody>
      </table>
    </div>
  );
}
