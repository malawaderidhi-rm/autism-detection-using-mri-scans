export default function DataTable({ columns = [], data = [], emptyMessage = "No data available" }) {
  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-[#E6D5C3] bg-[#FFF9F0] shadow-2xs font-sans">
      <table className="w-full text-left text-xs border-collapse">
        <thead className="bg-[#F2E7D8]/70 text-[#6F3E2A] font-bold uppercase tracking-wider border-b border-[#E6D5C3]">
          <tr>
            {columns.map((col, idx) => (
              <th key={idx} className="px-4 py-3 font-semibold">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E6D5C3] text-[#43261B]">
          {data.length > 0 ? (
            data.map((row, rowIdx) => (
              <tr key={rowIdx} className="hover:bg-[#FBF7F0] transition-colors">
                {columns.map((col, colIdx) => (
                  <td key={colIdx} className="px-4 py-3 font-medium">
                    {col.cell ? col.cell(row) : row[col.accessor]}
                  </td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={columns.length} className="px-4 py-8 text-center text-[#806A5B]">
                {emptyMessage}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
