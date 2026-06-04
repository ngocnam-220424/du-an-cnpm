import TableCard from "@/components/table-management/TableCard";

export default function TableManagementGrid({ tables }) {
  if (!tables.length) {
    return (
      <div className="rounded-4xl border border-dashed border-coffee-200 bg-latte/50 p-10 text-center text-coffee-500">
        Không có bàn nào phù hợp với bộ lọc hiện tại.
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
      {tables.map((table) => (
        <TableCard key={table.id} table={table} />
      ))}
    </div>
  );
}
