import { FC, useState, useEffect, useContext } from 'react'
import { axiosRequest, getInventories, getSales } from '../../utils/functions';
import ContentLayout from '../../components/ContentLayout';
import { DataProps, GroupProps, InventoryProps, ModalDataItem, PermissionProps, SalesProps } from '../../utils/types';
import { useGetGroups, useGetSales } from '../../utils/hooks';

import { Button, Input, Table, notification } from 'antd';
// import AddInventoryFormCSV from './components/AddItemFormCSV';
import { store } from '../../utils/store';
import { Delete, Edit } from '../../assets/svgs/svgs';
import { InventoryUrl, SalesUrl } from '../../utils/network';
import ConfirmModalCustom from '../../components/ConfirmModalCustom';
import { useNavigate } from 'react-router-dom';
import { SaleActionTypes, SaleStore } from '../../utils/saleStore';
import { Link } from 'react-router-dom';
import moment from 'moment';
import { log } from 'console';
import { render } from '@testing-library/react';

enum ModalState {
    addItem,
    addItemCSV,
    off
}

const Sales: FC = () => {

    const [fetching, setFetching] = useState(true)
    const [allSales, setAllSales] = useState<SalesProps[]>([])
    const { Search } = Input;

    //Confirmation modal states
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState<boolean>(false);
    const [modalTitle, setModalTitle] = useState<string>("");
    const [modalMessage, setModalMessage] = useState<string>("");
    const [btnTitle, setBtnTitle] = useState<string>("");
    const [currentRecord, setCurrentRecord] = useState<number | null>(null);

    //Navigation
    const navigate = useNavigate()

    //store
    const { state, dispatch } = useContext(SaleStore)

    //Permissions states
    const { state: { user } } = useContext(store);
    const isAdmin = user?.is_superuser;
    const [permission, setPermission] = useState<PermissionProps>();


    console.log("data", allSales)
    allSales.map((item) =>
        console.log("iii", item)
    )
    //Table handling
    let columns: any = [
        {
            title: 'Date',
            dataIndex: 'date',
            key: 'date',
        },
        {
            title: 'Bill No.',
            dataIndex: '',
            key: '',
        },
        {
            title: 'Party Name',
            dataIndex: 'salesData_itemName',
            key: 'salesData_itemName',
        },
        {
            title: 'Sale Amount',
            dataIndex: 'total',
            key: "sales_data",

        },
        {
            title: 'Bill Amount',
            dataIndex: 'salesData_total',
            key: 'salesData_total',
        },
        {
            title: 'Cash',
            dataIndex: 'salesData_total',
            key: 'salesData_total',
        },
        {
            title: 'Card',
            dataIndex: 'salesData_total',
            key: 'salesData_total',
        },
        {
            title: 'Adjust.',
            dataIndex: 'customerData_account',
            key: 'customerData_account',
        },
        {
            title: 'Balance',
            dataIndex: 'customerData_account',
            key: 'customerData_account',
        },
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
        }

    ];

    const updateData = (record: any) => {

        dispatch({ type: SaleActionTypes.SET_INITIAL_DATA, payload: null })
        navigate('/sale')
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
            url: `${SalesUrl}/${currentRecord}`,
            hasAuth: true
        })
        if (response) {
            notification.success({
                message: "Operation Success",
                description: "Record deleted successfully"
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
    useGetSales(setAllSales, setFetching)

    const onDeleteCustomer = () => {
        setFetching(true)
        getSales(setAllSales, setFetching)
    }

    //Handle Search
    const onSearch = (searchString: string) => {
        // let filteredArr = dataSource.filter((record: any) => {
        //     let target: string = record.name ? record.name : record.shop_name ? record.shop_name : record.fullname
        //     return target.toLowerCase().includes(searchString.toLowerCase())
        // })
        // setData(filteredArr)
    }

    const tableData: {
        date: string;
        billNo: number;
        partyName: string;
        saleAmount: number;
        billAmount: string;
        cash: string;
        card: string;
        adjust: string;
        balance: string;
    }[] = allSales?.length !== 0 ? allSales.map(item => ({
        date: moment(item.created_at).format("YYYY-MM-DD"),
        billNo: 235,
        partyName: "Harry",
        saleAmount: 300,
        billAmount: "500",
        cash: "cash",
        card: "card",
        adjust: "adjust",
        balance: "2000"
    })) : [];

    //Effects
    useEffect(() => {
        user?.permissions?.forEach((item: any) => {
            if (item.inventory)
                setPermission(item.inventory)
        })
    }, [user])

    return (
        <>
            <div className="card">
                <div className="cardHeader">
                    <h1 className="headContent">{`Sales`}</h1>
                    <div className="rightContent">
                        <div className="searchInput">
                            <Search className="search-box" placeholder="input search text" allowClear onSearch={onSearch} enterButton />
                        </div>
                        <Link to={`/sale`} >
                            <Button className="btn-gold" type='primary'> Add Sale</Button>
                        </Link>
                    </div>
                </div>

                <br />

                <Table
                    rowKey={"id"}
                    dataSource={tableData}
                    columns={columns}
                    loading={fetching}
                    onRow={(record, rowIndex) => {
                        return {
                            onDoubleClick: (event) => {
                                console.log('event', record)
                            },
                        };
                    }}
                />
            </div>


            <ConfirmModalCustom
                isConfirmModalOpen={isConfirmModalOpen}
                handleOk={handleOkDeleteCustomer}
                handleCancel={handleCancel}
                modalTitle={modalTitle}
                modalMessage={modalMessage}
                btnTitle={btnTitle}
            />
        </>
    )
}


export default Sales