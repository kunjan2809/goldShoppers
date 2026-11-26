import { FC, useState, useEffect, useContext } from 'react'
import { axiosRequest, getInventories } from '../../utils/functions';
import ContentLayout from '../../components/ContentLayout';
import { DataProps, GroupProps, InventoryProps, ModalDataItem, PermissionProps } from '../../utils/types';
import { useGetGroups, useGetInventories } from '../../utils/hooks';
import AddItemForm from './components/AddItemForm';
import { Button, notification } from 'antd';
import AddInventoryFormCSV from './components/AddItemFormCSV';
import { store } from '../../utils/store';
import { Delete, Edit } from '../../assets/svgs/svgs';
import { InventoryUrl } from '../../utils/network';
import ConfirmModalCustom from '../../components/ConfirmModalCustom';
import { useNavigate } from 'react-router-dom';

enum ModalState {
  addItem,
  addItemCSV,
  off
}

export const formatInventoryPhoto = (inventories: InventoryProps[]) => {
  return inventories.map(item => (
    {
      ...item,
      photoInfo: <div
        className="imageView"
        style={{
          backgroundImage: `url(${item.photo})`,
          width: "50px",
          height: "50px"
        }}
      />
    }
  ))
}

const Items: FC = () => {

  const [fetching, setFetching] = useState(true)
  const [groups, setGroups] = useState<GroupProps[]>([])
  const [inventories, setInventories] = useState<InventoryProps[]>([])

  // Update/Add modal states
  const [modalState, setModalState] = useState<ModalState>(ModalState.off)
  // const [modalData, setModalData] = useState<ModalDataItem>({})
  // const [modalType, setModalType] = useState<String>("ADD")

  //Confirmation modal states
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
  const [modalTitle, setModalTitle] = useState<string>("");
  const [modalMessage, setModalMessage] = useState<string>("");
  const [btnTitle, setBtnTitle] = useState<string>("");
  const [currentRecord, setCurrentRecord] = useState<number | null>(null);

  //Navigation
  const navigate = useNavigate()

  //Permissions states
  const { state: { user } } = useContext(store);
  const isAdmin = user?.is_superuser;
  const [permission, setPermission] = useState<PermissionProps>();

  useEffect(() => {
    user?.permissions?.forEach((item: any) => {
      if (item.inventory)
        setPermission(item.inventory)
    })
  }, [user])


  //Table handling
  let columns: any = [
    // {
    //   title: 'Code',
    //   dataIndex: 'code',
    //   key: 'code',
    // },
    // {
    //   title: 'Photo',
    //   dataIndex: 'photoInfo',
    //   key: 'photoInfo',
    // },
    {
      title: 'Item Prefix Code',
      dataIndex: 'item_prefix_code',
      key: 'item_prefix_code',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Group',
      dataIndex: 'groupInfo',
      key: 'groupInfo',
    },
    {
      title: 'Unit',
      dataIndex: 'units',
      key: 'units',
    },
    {
      title: 'Labour Upon',
      dataIndex: 'labour_upon',
      key: 'labour_upon',
    },
    {
      title: 'Stock Method',
      dataIndex: 'stock_method',
      key: 'stock_method',
    },
    {
      title: 'Amount',
      dataIndex: 'price',
      key: 'price',
    },
    // {
    //   title: 'Remaining',
    //   dataIndex: 'remaining',
    //   key: 'remaining',
    // },
    // {
    //   title: 'Added On',
    //   dataIndex: 'created_at',
    //   key: 'created_at',
    //   render: (text: String, record: any) => parseDateString(record.created_at)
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
            {permission?.change && <div className='edit-btn' onClick={() => updateData(record)}><span><Edit /></span></div>}
            {permission?.delete && <div className='delete-btn'><span onClick={() => deleteData(record.id)}><Delete /></span></div>}
          </div>
        </>)
      }
    }]
  }

  const updateData = (record: any) => {

    // setModalData({
    //   id: record.id,
    //   name: record.name,
    //   price: record.price,
    //   total: record.total,
    //   group_id: record.group?.id,
    //   labour_upon: record.labour_upon,
    //   stock_method: record.stock_method,
    //   units: record.units,
    //   gold_fine_amount:record.gold_fine_amount,
    //   gold_fine_choice:record.gold_fine_choice,
    //   silver_fine_amount:record.silver_fine_amount,
    //   silver_fine_choice:record.silver_fine_choice,
    //   opening_balance_total_amount:record.opening_balance_total_amount,
    //   opening_balance_total_amount_choice:record.opening_balance_total_amount_choice,
    // })
    navigate('/add-item', {
      state: {
        id: record.id,
        name: record.name,
        price: record.price,
        total: record.total,
        group_id: record.group?.id,
        labour_upon: record.labour_upon,
        stock_method: record.stock_method,
        units: record.units,
        item_prefix_code: record.item_prefix_code,
        gold_fine_amount: record.gold_fine_amount,
        gold_fine_choice: record.gold_fine_choice,
        silver_fine_amount: record.silver_fine_amount,
        silver_fine_choice: record.silver_fine_choice,
        opening_balance_total_amount: record.opening_balance_total_amount,
        opening_balance_total_amount_choice: record.opening_balance_total_amount_choice,
      }
    }
    )
    // setModalType("UPDATE");
    //setModalState(ModalState.addItem);
  }

  const deleteData = async (id: number) => {
    setCurrentRecord(id)
    setModalTitle("Are you sure?");
    setModalMessage("Are you really want to delete a item?")
    setBtnTitle("Delete")
    setIsConfirmModalOpen(true)
  }

  //Confirmation modal functionalities
  const handleOkDeleteCustomer = async () => {
    setIsConfirmModalOpen(false)
    setFetching(true)
    const response = await axiosRequest({
      method: "delete",
      url: `${InventoryUrl}/${currentRecord}`,
      hasAuth: true
    })
    if (response) {
      notification.success({
        message: "Operation Success",
        description: "Item deleted successfully"
      })
      onDeleteCustomer();
    }
    setCurrentRecord(null);
  }

  const handleCancel = () => {
    setIsConfirmModalOpen(false)
    setCurrentRecord(null)
  }

  //Data fetching and loading
  useGetGroups(setGroups, () => null)
  useGetInventories(setInventories, setFetching)


  const onDeleteCustomer = () => {
    setFetching(true)
    getInventories(setInventories, setFetching)
  }

  const onCreateInventory = () => {
    // setModalType("ADD")
    setModalState(ModalState.off)
    setFetching(true)
    getInventories(setInventories, setFetching)
  }

  return (
    <>
      {(isAdmin || permission?.view) ? <>
        <ContentLayout
          pageTitle="Items"
          addPage="/add-item"
          setModalState={() => setModalState(ModalState.addItem)}
          dataSource={(formatInventoryPhoto(inventories) as unknown) as DataProps[]}
          columns={columns}
          fetching={fetching}
          customName="Items"
          disableAddButton={(permission?.add || isAdmin) ? false : true}
          extraButton={<Button className='btn-gold' type='primary' onClick={() => setModalState(ModalState.addItemCSV)}>Add items (CSV)</Button>}
        >
        </ContentLayout>

        {/* <AddItemForm
          initialData={modalData}
          modalType={modalType}
          onSuccessCallBack={onCreateInventory}
          isVisible={modalState === ModalState.addItem}
          onClose={() => {
            setModalState(ModalState.off)
            setModalData({})
            setModalType("ADD")
          }}
          groups={groups}
        /> */}

        <AddInventoryFormCSV
          onSuccessCallBack={onCreateInventory}
          isVisible={modalState === ModalState.addItemCSV}
          onClose={() => setModalState(ModalState.off)}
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


export default Items