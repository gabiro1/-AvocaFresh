import { useCallback, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Handshake } from 'lucide-react';
import { toast } from 'sonner';
import OperationalTablePage from '../../components/dashboard/OperationalTablePage';
import { Badge } from '../../components/ui/badge';
import { Button } from '../../components/ui/button';
import { partnershipService } from '../../services/partnershipService';
import { formatDate } from '../../lib/utils';
import { useAuth } from '../../hooks/useAuth';

const statuses=['PENDING','UNDER_REVIEW','APPROVED','REJECTED'];
const types=['DISTRIBUTOR','RETAILER','PROCESSOR','LOGISTICS','OTHER'];

function StatusAction({ row, onUpdated }) {
  const [pending,setPending]=useState(false); const [value,setValue]=useState(row.status);
  const update=async(next)=>{const previous=value;setValue(next);setPending(true);try{const response=await partnershipService.updateStatus(row.id,next);if(!response.success)throw new Error(response.error?.message||'Status update failed');toast.success('Partnership status updated');onUpdated()}catch(error){setValue(previous);toast.error(error.message||'Status update failed')}finally{setPending(false)}};
  return <select aria-label={`Update ${row.company} status`} value={value} disabled={pending} onChange={(event)=>update(event.target.value)} className="h-9 rounded-md border bg-background px-2 text-sm">{statuses.map(item=><option key={item} value={item}>{item.replace('_',' ')}</option>)}</select>;
}

export default function PartnershipsPage(){
  const {user}=useAuth(); const [version,setVersion]=useState(0); const canUpdate=['ADMIN','SALES'].includes(user?.role);
  const fetcher=useCallback((params)=>{void version;return partnershipService.getAll(params)},[version]);
  const columns=useMemo(()=>{const base=[
    {key:'company',label:'Company',render:(value,row)=><div><p className="font-medium">{value}</p><p className="text-xs text-muted-foreground">{row.contactName}</p></div>},
    {key:'email',label:'Email'},{key:'partnershipType',label:'Type',render:value=><Badge variant="secondary">{value}</Badge>},
    {key:'status',label:'Status',render:value=><Badge variant="secondary">{value.replace('_',' ')}</Badge>},{key:'createdAt',label:'Submitted',render:formatDate},
    {key:'view',label:'View',render:(_,row)=><Button asChild variant="outline" size="sm"><Link to={`/dashboard/partnerships/${row.id}`}>View</Link></Button>},
  ]; if(canUpdate)base.push({key:'actions',label:'Status action',render:(_,row)=><StatusAction row={row} onUpdated={()=>setVersion((current)=>current+1)}/>}); return base},[canUpdate]);
  return <OperationalTablePage title="Partnerships" description="Review distributor, retail, processing, and logistics inquiries." icon={Handshake} columns={columns} fetcher={fetcher} searchPlaceholder="Search company, contact, or email" filterDefinitions={[{key:'status',label:'statuses',options:statuses.map(value=>({value,label:value.replace('_',' ')}))},{key:'partnershipType',label:'partnership types',options:types.map(value=>({value,label:value}))}]}/>;
}
