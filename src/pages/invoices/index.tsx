import { FC, useEffect, useRef, useState, useContext } from 'react'
import ContentLayout from '../../components/ContentLayout';
import { DataProps, InvoiceCreationProps, invoiceType } from '../../utils/types';
import { useReactToPrint } from 'react-to-print';

import { useGetInvoice } from '../../utils/hooks';
import { Button } from 'antd';
import PrintOut from './components/printOut';
import { store } from '../../utils/store';
import { Link } from 'react-router-dom';
import { parseDateString } from '../../utils/functions';

const Invoice: FC = () => {

  const [fetching, setFetching] = useState(true)
  const [invoices, setInvoices] = useState<invoiceType[]>([])
  const [invoiceData, setInvoiceData] = useState<InvoiceCreationProps[]>([])
  const [canPrintOut, setCanPrintOut] = useState(false)

  const { state: { user } } = useContext(store);
  const isAdmin = user?.is_superuser;

  const printOutRef = useRef<any>()

  const columns:any = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Created By',
      dataIndex: 'created_by_email',
      key: 'created_by_email',
    },
    {
      title: 'Shop',
      dataIndex: 'shop_name',
      key: 'shop_name',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: String, record: any) => parseDateString(record.created_at)
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
    },
  ];

  useGetInvoice(setInvoices, setFetching)

  const handlePrint = useReactToPrint({
    content: () => printOutRef.current,
  });

  const printData = (i: InvoiceCreationProps[]) => {
    setInvoiceData(i)
    setCanPrintOut(true)
  }

  useEffect(() => {
    if (canPrintOut) {
      handlePrint()
      setCanPrintOut(false)
    }
  }, [canPrintOut,handlePrint])

  const pushActionToList = () => {
    return invoices.map(item => ({
      ...item,
      action: <Button onClick={() => printData(item.invoice_items)}>Print</Button>
    }))
  }

  return (
    <>
      {(isAdmin) ? <>
        <ContentLayout
          pageTitle="Invoice"
          dataSource={(pushActionToList() as unknown) as DataProps[]}
          columns={columns}
          fetching={fetching}
          extraButton={
            <Link to="/invoice-section">
              <Button className='btn-gold' type='primary'>New Invoice</Button>
            </Link>}
        />
        <div ref={printOutRef} className="print-btn">
          {canPrintOut && <PrintOut data={invoiceData} />}
        </div>
      </> : <></>}
    </>
  )
}

export default Invoice