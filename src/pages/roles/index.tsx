import { FC, useState, useContext } from 'react'
import { axiosRequest, getRoles } from '../../utils/functions';
import ContentLayout from '../../components/ContentLayout';
import { DataProps, roleType } from '../../utils/types';
import { useGetRoles } from '../../utils/hooks';
import { RoleUrl } from '../../utils/network';
import { notification } from 'antd';
import { Delete, Edit } from '../../assets/svgs/svgs';
import { store } from '../../utils/store';
import ConfirmModalCustom from '../../components/ConfirmModalCustom';
// import AddRoleForm from './components/AddRoleForm';
import { useNavigate } from "react-router-dom";

const Roles: FC = () => {

    // Customer data states
    const [roles, setRoles] = useState<roleType[]>([])
    const [fetching, setFetching] = useState(true)

    // Update/Add modal states
    // const [modalState, setModalState] = useState(false)
    // const [modalData, setModalData] = useState<ModalDataRole>({})
    // const [modalType, setModalType] = useState<String>("ADD")

    //Confirmation modal states
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
    const [modalTitle, setModalTitle] = useState<string>("");
    const [modalMessage, setModalMessage] = useState<string>("");
    const [btnTitle, setBtnTitle] = useState<string>("");
    const [currentRecord, setCurrentRecord] = useState<number | null>(null);

    //Navigation
    const navigate = useNavigate()

    const { state: { user } } = useContext(store);
    const isAdmin = user?.is_superuser;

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
    ];

    if (isAdmin) {
        columns = [...columns,
        {
            title: 'Actions',
            dataIndex: 'actions',
            key: 'actions',
            render: (text: String, record: any) => {
                return (<>
                    <div className='action-ctrl'>
                        <div className='edit-btn' onClick={() => updateData(record)}><span><Edit /></span></div>
                        <div className='delete-btn'><span onClick={() => deleteData(record.id)}><Delete /></span></div>
                    </div>
                </>)
            }
        }]
    }

    const updateData = (record: any) => {

        //setModalData()
        navigate('/add-role', {
            state: {
                id: record.id,
                name: record.name,
                permissions: record.permissions
            }
        }
        )
        // setModalType("UPDATE");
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
            url: `${RoleUrl}/${currentRecord}`,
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
    useGetRoles(setRoles, setFetching)

    const onDeleteCustomer = () => {
        setFetching(true)
        getRoles(setRoles, setFetching)
    }


    return (
        <>
            {(isAdmin) ? <>
                <ContentLayout
                    pageTitle="Role"
                    addPage="/add-role"
                    // setModalState={setModalState}
                    dataSource={(roles as unknown) as DataProps[]}
                    columns={columns}
                    fetching={fetching}
                >
                </ContentLayout>
                {/* <AddRoleForm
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


export default Roles