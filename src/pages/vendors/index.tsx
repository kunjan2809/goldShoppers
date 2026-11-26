import { FC, useState, useContext, useEffect } from 'react'
import { axiosRequest, getShops, parseDateString } from '../../utils/functions';
import ContentLayout from '../../components/ContentLayout';
import { DataProps, ShopProps, ModalData, PermissionProps } from '../../utils/types';
import AddVendorsForm from './components/AddVendorForm';
import { useGetShops } from '../../utils/hooks';
import { ShopUrl } from '../../utils/network';
import { notification } from 'antd';
import { Delete, Edit } from '../../assets/svgs/svgs';
import { store } from '../../utils/store';
import ConfirmModalCustom from '../../components/ConfirmModalCustom';

const Shop: FC = () => {

  // Vendors/shop data states
  const [shops, setShops] = useState<ShopProps[]>([])
  const [fetching, setFetching] = useState(true)

  // Update/Add modal states
  const [modalState, setModalState] = useState(false)
  const [modalData, setModalData] = useState<ModalData>({})
  const [modalType, setModalType] = useState<String>("ADD")

  //Confirmation modal states
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [modalMessage, setModalMessage] = useState<string>("");
  const [btnTitle, setBtnTitle] = useState<string>("");
  const [currentRecord, setCurrentRecord] = useState<number | null>(null);

  const { state: { user } } = useContext(store);
  const isAdmin = user?.is_superuser;

  const [permission, setPermission] = useState<PermissionProps>();
  useEffect(() => {
    user?.permissions?.forEach((item: any) => {
      if (item.shop)
        setPermission(item.shop)
    })
  }, [user])
  


  //Table functionalities
  let columns: any = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Created By',
      dataIndex: 'created_by_email',
      key: 'created_by_email',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: String, record: any) => parseDateString(record.created_at)
    },
  ];

  if (isAdmin || permission?.delete || permission?.change) {
    columns = [...columns, {
      title: 'Actions',
      dataIndex: 'actions',
      key: 'actions',
      render: (text: String, record: any) => {
        return (<>
          <div className='action-ctrl'>
            {permission?.change && <div className='edit-btn' onClick={() => updateData(record)}><span><Edit /></span></div>}
            {permission?.delete && <div className='delete-btn'><span onClick={() => deleteData(record.id)}><Delete /></span></div>}
          </div>
        </>)
      }
    }]
  }

  const updateData = (record: any) => {
    setModalData({
      userId: record.id,
      name: record.name,
      address: record.address,
      contactno: record.contactno,
      email: record.email
    })
    setModalType("UPDATE");
    setModalState(true);
  }

  const deleteData = async (id: any) => {
    setCurrentRecord(id)
    setModalTitle("Are you sure?");
    setModalMessage("Are you really want to delete a vendor?")
    setBtnTitle("Delete")
    setIsConfirmModalOpen(true)
  }

  //Confirmation modal functionalities
  const handleOkDeleteVendor = async () => {
    setIsConfirmModalOpen(false)
    setFetching(true)
    const response = await axiosRequest({
      method: "delete",
      url: `${ShopUrl}/${currentRecord}`,
      hasAuth: true
    })

    if (response) {
      notification.success({
        message: "Operation Success",
        description: "Shop deleted successfully"
      })
      onDeleteUser();
    }
    setCurrentRecord(null);
  }

  const handleCancel = () => {
    setIsConfirmModalOpen(false)
    setCurrentRecord(null);
  }

  //Data loading and fetching
  useGetShops(setShops, setFetching)

  const onDeleteUser = () => {
    setFetching(true)
    getShops(setShops, setFetching)
  }
  const onCreateUser = () => {
    setModalType("ADD")
    setModalState(false)
    setFetching(true)
    getShops(setShops, setFetching)
  }

  return (
    <>
      {(isAdmin || permission?.view) ? <>
        <ContentLayout
          pageTitle="Vendor"
          setModalState={setModalState}
          dataSource={(shops as unknown) as DataProps[]}
          columns={columns}
          fetching={fetching}
          disableAddButton={(permission?.add || isAdmin) ? false : true}
        >
        </ContentLayout>
        <AddVendorsForm
          initialData={modalData}
          modalType={modalType}
          onSuccessCallBack={onCreateUser}
          isVisible={modalState}
          onClose={() => {
            setModalState(false);
            setModalData({});
            setModalType("ADD")
          }}
        />
        <ConfirmModalCustom
          isConfirmModalOpen={isConfirmModalOpen}
          handleOk={handleOkDeleteVendor}
          handleCancel={handleCancel}
          modalTitle={modalTitle}
          modalMessage={modalMessage}
          btnTitle={btnTitle}
        /></> : <></>}
    </>
  )
}


export default Shop