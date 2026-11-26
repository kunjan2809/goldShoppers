import { FC, useState, useContext, useEffect } from 'react'
import { axiosRequest, getItemGroups, parseDateString } from '../../utils/functions';
import ContentLayout from '../../components/ContentLayout';
import { DataProps, GroupProps, ModalDataGroup, PermissionProps } from '../../utils/types';
import { useGetItemGroups } from '../../utils/hooks';
import { store } from '../../utils/store';
import { notification } from 'antd';
import { ItemGroupUrl } from '../../utils/network'
import { Delete, Edit } from '../../assets/svgs/svgs';
import ConfirmModalCustom from '../../components/ConfirmModalCustom';
import AddItemGroupForm from './components/AddItemGroupForm';

const ItemGroups: FC = () => {

  //Groups data states
  const [fetching, setFetching] = useState(true)
  const [groups, setGroups] = useState<GroupProps[]>([])

  // Update/Add modal states
  const [modalState, setModalState] = useState(false)
  const [modalData, setModalData] = useState<ModalDataGroup>({})
  const [modalType, setModalType] = useState<String>("ADD")

  //Confirmation modal states
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [modalMessage, setModalMessage] = useState<string>("");
  const [btnTitle, setBtnTitle] = useState<string>("");
  const [currentRecord, setCurrentRecord] = useState<number | null>(null);

  //Permissions states
  const { state: { user } } = useContext(store);
  const isAdmin = user?.is_superuser;
  const [permission, setPermission] = useState<PermissionProps>();
  useEffect(() => {
    user?.permissions?.forEach((item: any) => {
      if (item.item_group)
        setPermission(item.item_group)
    })
  }, [user])

  //Table data handling 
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
      title: 'Belongs To (Another Group)',
      dataIndex: 'belongsTo',
      key: 'belongsTo',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (text: String, record: any) => parseDateString(record.created_at)
    },
    // {
    //   title: 'Total Items',
    //   dataIndex: 'total_items',
    //   key: 'total_items',
    // },
  ];

  if (isAdmin || permission?.delete || permission?.change) {
    columns = [...columns, {
      title: 'Actions',
      dataIndex: 'actions',
      key: 'actions',
      render: (text: String, record: any) => {
        return (<>
          <div className='action-ctrl'>
            {(permission?.change || isAdmin) && <div className='edit-btn' onClick={() => updateData(record)}><span><Edit /></span></div>}
            {(permission?.delete || isAdmin) && <div className='delete-btn'><span onClick={() => deleteData(record.id)}><Delete /></span></div>}
          </div>
        </>)
      }
    }]
  }

  const updateData = (record: any) => {

    setModalData({
      id: record.id,
      name: record.name,
      belongs_to_id: record.belongs_to?.id ? record.belongs_to?.id : "",
    })
    setModalType("UPDATE");
    setModalState(true);
  }

  const deleteData = async (id: number) => {
    setCurrentRecord(id)
    setModalTitle("Are you sure?");
    setModalMessage("Are you really want to delete a group?")
    setBtnTitle("Delete")
    setIsConfirmModalOpen(true)
  }

  //Confirmation modal functionalities
  const handleOkDeleteCustomer = async () => {
    setIsConfirmModalOpen(false)
    setFetching(true)
    const response = await axiosRequest({
      method: "delete",
      url: `${ItemGroupUrl}/${currentRecord}`,
      hasAuth: true
    })
    if (response) {
      notification.success({
        message: "Operation Success",
        description: "Group deleted successfully"
      })
      onDeleteCustomer();
    }
    setCurrentRecord(null);
  }

  const handleCancel = () => {
    setIsConfirmModalOpen(false)
    setCurrentRecord(null);
  }

  //Data fetching and loading
  useGetItemGroups(setGroups, setFetching)

  const onDeleteCustomer = () => {
    setFetching(true)
    getItemGroups(setGroups, setFetching)
  }

  const onCreateGroup = () => {
    setModalState(false)
    setModalType("ADD")
    setFetching(true)
    getItemGroups(setGroups, setFetching)
  }

  return (
    <>
      {(isAdmin || permission?.view) ? <>
        <ContentLayout
          pageTitle="Item Group"
          setModalState={setModalState}
          dataSource={(groups as unknown) as DataProps[]}
          columns={columns}
          fetching={fetching}
          disableAddButton={(permission?.add || isAdmin) ? false : true}
        >
        </ContentLayout>
        <AddItemGroupForm
          initialData={modalData}
          modalType={modalType}
          onSuccessCallBack={onCreateGroup}
          isVisible={modalState}
          onClose={() => {
            setModalState(false)
            setModalData({})
            setModalType("ADD")
          }}
        />
        <ConfirmModalCustom
          isConfirmModalOpen={isConfirmModalOpen}
          handleOk={handleOkDeleteCustomer}
          handleCancel={handleCancel}
          modalTitle={modalTitle}
          modalMessage={modalMessage}
          btnTitle={btnTitle}
        />
      </> : <></>}
    </>
  )
}

export default ItemGroups