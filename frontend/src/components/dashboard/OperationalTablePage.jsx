import { useMemo, useState } from 'react';
import { DashboardPageHeader } from '../ui/page-header';
import { DataTable } from '../ui/data-table';
import { DataTableToolbar } from '../ui/data-table-toolbar';
import { useCursorTable } from '../../hooks/useCursorTable';

export default function OperationalTablePage({ title, description, icon, columns, fetcher, searchPlaceholder, filterDefinitions=[] }){
  const [search,setSearch]=useState(''); const [filterValues,setFilterValues]=useState({});
  const filters=useMemo(()=>({search,...filterValues}),[search,filterValues]);
  const table=useCursorTable(fetcher,filters);
  const controls=filterDefinitions.map((definition)=>({...definition,value:filterValues[definition.key]||'',onChange:(value)=>setFilterValues((current)=>({...current,[definition.key]:value}))}));
  return <div><DashboardPageHeader title={title} description={description}/><div className="mt-6"><DataTable columns={columns} data={table.items} loading={table.loading} error={table.error} onRetry={table.retry} emptyMessage={`No ${title.toLowerCase()} match the current filters.`} emptyIcon={icon} hasMore={table.hasMore} loadingMore={table.loadingMore} onLoadMore={table.loadMore}><DataTableToolbar search={search} onSearchChange={setSearch} searchPlaceholder={searchPlaceholder} filters={controls} onClear={()=>{setSearch('');setFilterValues({})}}/></DataTable></div></div>;
}
