'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

interface TableData {
  name: string;
  count: number;
  data: Record<string, unknown>[];
}

export default function AdminDashboard() {
  const [tables, setTables] = useState<TableData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedTable, setSelectedTable] = useState<string | null>(null);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get list of tables from public schema
      const { data: tablesData, error: tablesError } = await supabase
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public');

      if (tablesError) {
        // If information_schema is not accessible, try common table names
        const commonTables = ['users', 'profiles', 'posts', 'products', 'orders', 'categories'];
        const tableResults: TableData[] = [];

        for (const tableName of commonTables) {
          const { data, error, count } = await supabase
            .from(tableName)
            .select('*', { count: 'exact' })
            .limit(100);

          if (!error && data) {
            tableResults.push({
              name: tableName,
              count: count || data.length,
              data: data,
            });
          }
        }

        setTables(tableResults);
      } else {
        // Fetch data from each table
        const tableResults: TableData[] = [];

        for (const table of tablesData || []) {
          const { data, error, count } = await supabase
            .from(table.table_name)
            .select('*', { count: 'exact' })
            .limit(100);

          if (!error && data) {
            tableResults.push({
              name: table.table_name,
              count: count || data.length,
              data: data,
            });
          }
        }

        setTables(tableResults);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  const selectedTableData = tables.find((t) => t.name === selectedTable);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <header className="bg-white dark:bg-gray-800 shadow">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
            Admin Dashboard
          </h1>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
            Connected to: {process.env.NEXT_PUBLIC_SUPABASE_URL}
          </p>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"></div>
              <p className="mt-4 text-gray-600 dark:text-gray-400">Loading data...</p>
            </div>
          </div>
        ) : error ? (
          <div className="rounded-lg bg-red-50 dark:bg-red-900/20 p-4">
            <p className="text-red-800 dark:text-red-200">Error: {error}</p>
            <button
              onClick={fetchAllData}
              className="mt-4 rounded-md bg-red-600 px-4 py-2 text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        ) : (
          <>
            {/* Database Overview */}
            <div className="mb-8">
              <h2 className="mb-4 text-xl font-semibold text-gray-900 dark:text-white">
                Database Overview
              </h2>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {tables.map((table) => (
                  <div
                    key={table.name}
                    onClick={() => setSelectedTable(table.name)}
                    className={`cursor-pointer rounded-lg p-6 shadow transition-all hover:shadow-lg ${
                      selectedTable === table.name
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-gray-800 text-gray-900 dark:text-white'
                    }`}
                  >
                    <h3 className="text-sm font-medium opacity-80">
                      {table.name}
                    </h3>
                    <p className="mt-2 text-3xl font-bold">{table.count}</p>
                    <p className="mt-1 text-sm opacity-80">records</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Table Details */}
            {selectedTableData && (
              <div className="rounded-lg bg-white dark:bg-gray-800 shadow">
                <div className="border-b border-gray-200 dark:border-gray-700 px-6 py-4">
                  <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                    {selectedTableData.name} ({selectedTableData.count} records)
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-900">
                      <tr>
                        {selectedTableData.data.length > 0 &&
                          Object.keys(selectedTableData.data[0]).map((key) => (
                            <th
                              key={key}
                              className="px-6 py-3 text-left text-xs font-medium uppercase tracking-wider text-gray-500 dark:text-gray-400"
                            >
                              {key}
                            </th>
                          ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-800">
                      {selectedTableData.data.map((row, idx) => (
                        <tr key={idx} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                          {Object.values(row).map((value, cellIdx) => (
                            <td
                              key={cellIdx}
                              className="whitespace-nowrap px-6 py-4 text-sm text-gray-900 dark:text-gray-300"
                            >
                              {typeof value === 'object'
                                ? JSON.stringify(value)
                                : String(value)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {tables.length === 0 && (
              <div className="rounded-lg bg-yellow-50 dark:bg-yellow-900/20 p-6 text-center">
                <p className="text-yellow-800 dark:text-yellow-200">
                  No tables found or no data available in the database.
                </p>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
