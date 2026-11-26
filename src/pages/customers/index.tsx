import { FC, useState, useContext, useEffect } from 'react'
import { axiosRequest, getCustomers, parseDateString } from '../../utils/functions';
import ContentLayout from '../../components/ContentLayout';
import { DataProps, CustomerProps, ModalDataCustomer, PermissionProps } from '../../utils/types';
import { useGetCustomers } from '../../utils/hooks';
import { CustomerUrl } from '../../utils/network';
import { notification } from 'antd';
import { Delete, Edit } from '../../assets/svgs/svgs';
import AddCustomerForm from './components/AddCustomerForm';
import { store } from '../../utils/store';
import ConfirmModalCustom from '../../components/ConfirmModalCustom';
import { useNavigate } from 'react-router-dom';

const Customer: FC = () => {

    // Customer data states
    const [customers, setCustomers] = useState<CustomerProps[]>([])
    const [fetching, setFetching] = useState(true)

    // Update/Add modal states
    const [modalState, setModalState] = useState(false)
    const [modalData, setModalData] = useState<ModalDataCustomer>({})
    const [modalType, setModalType] = useState<String>("ADD")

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
            if (item.customer)
                setPermission(item.customer)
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
        }
    ];

    if (isAdmin || permission?.delete || permission?.change) {
        columns = [...columns,
        {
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
        //     CustomerId: record.id,
        //     name: record.name,
        //     address: record.address,
        //     contactno: record.contactno,
        //     alternate_contact: record.alternate_contact,
        //     dob: record.dob ? moment(record.dob) : null,
        //     group_name: record.group_name,
        // })

        navigate('/add-customer', {

            state: {
                CustomerId: record.id,
                name: record.name,
                address: record.address,
                contactno: record.contactno,
                alternate_contact: record.alternate_contact,
                dob: record.dob,
                group_name: record.group_name,
                gold_fine_amount: record.gold_fine_amount,
                gold_fine_choice: record.gold_fine_choice,
                silver_fine_amount: record.silver_fine_amount,
                silver_fine_choice: record.silver_fine_choice,
                opening_balance_total_amount: record.opening_balance_total_amount,
                opening_balance_total_amount_choice: record.opening_balance_total_amount_choice,
            }
        }
        )
        setModalType("UPDATE");
        //setModalState(true);
    }

    const deleteData = async (id: number) => {
        setCurrentRecord(id)
        setModalTitle("Are you sure?");
        setModalMessage("Are you really want to delete a vendor?")
        setBtnTitle("Delete")
        setIsConfirmModalOpen(true)
    }

    //Confirmation modal functionalities
    const handleOkDeleteCustomer = async () => {
        setIsConfirmModalOpen(false)
        setFetching(true)
        const response = await axiosRequest({
            method: "delete",
            url: `${CustomerUrl}/${currentRecord}`,
            hasAuth: true
        })
        if (response) {
            notification.success({
                message: "Operation Success",
                description: "Customer deleted successfully"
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
    useGetCustomers(setCustomers, setFetching)

    const onDeleteCustomer = () => {
        setFetching(true)
        getCustomers(setCustomers, setFetching)
    }
    const onCreateCustomer = () => {
        setModalType("ADD")
        setModalState(false)
        setFetching(true)
        getCustomers(setCustomers, setFetching)
    }
    return (
        <>
            {(isAdmin || permission?.view) ? <>
                <ContentLayout
                    pageTitle="Customer"
                    addPage="/add-customer"
                    setModalState={setModalState}
                    dataSource={(customers as unknown) as DataProps[]}
                    columns={columns}
                    fetching={fetching}
                    disableAddButton={(permission?.add || isAdmin) ? false : true}
                >
                </ContentLayout>
                {/* <AddCustomerForm
                    initialData={modalData}
                    modalType={modalType}
                    onSuccessCallBack={onCreateCustomer}
                    isVisible={modalState}
                    onClose={() => {
                        setModalState(false);
                        setModalData({});
                        setModalType("ADD")
                    }}
                /> */}
                <ConfirmModalCustom
                    isConfirmModalOpen={isConfirmModalOpen}
                    handleOk={handleOkDeleteCustomer}
                    handleCancel={handleCancel}
                    modalTitle={modalTitle}
                    modalMessage={modalMessage}
                    btnTitle={btnTitle}
                /></> : <></>}
        </>
    )
}


export default Customer