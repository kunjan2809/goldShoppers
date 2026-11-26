import { Button, Col, Form, Input, Row, Select, Table, notification } from 'antd'
import { FC, useState, useEffect, useContext } from 'react'
import DetailsPanel from './components/DetailsPanel'
import SubPanels from './components/SubPanels'
import { DetailsPanelData } from '../../utils/types'
import SalesTable from './components/SalesTable'
import { DataTypeAmountTable, InvoiceData, SummeryDataProps } from './utils/type'
import { FullscreenExitOutlined, FullscreenOutlined } from '@ant-design/icons'
import { axiosRequest, stopArrowMovement } from '../../utils/functions'
import { SaleActionTypes, SaleStore } from '../../utils/saleStore'
import { Link, useNavigate } from 'react-router-dom'
import { DownArrow } from '../../assets/svgs/svgs'

import { SalesUrl } from '../../utils/network'
// import { DownArrow } from ''

interface OpenSelectBoxProps {
    adjustment: boolean
}

const Sale: FC = () => {
    const initialSummery: SummeryDataProps[] = [
        {
            title: 'ADD',
            paymentMethodGrwt: '',
            grwt: '',
            fine: '',
            lbr: '',
            total: ''
        },
        {
            title: 'LESS',
            paymentMethodGrwt: '',
            grwt: '',
            fine: '',
            lbr: '',
            total: ''
        },
        // {
        //     title: 'ROUND OFF',
        //     paymentMethodGrwt: '',
        //     grwt: '',
        //     fine: '',
        //     lbr: '',
        //     total: ''
        // },
    ]
    const columnOfInvoiceSummery = [
        {
            title: '',
            dataIndex: 'title',
            key: 'title',
        },
        {
            title: 'Pc',
            dataIndex: 'paymentMethodGrwt',
            key: 'paymentMethodGrwt',
        },
        {
            title: 'Gr. Wt.',
            dataIndex: 'grwt',
            key: 'grwt',
        },
        {
            title: 'Fine',
            dataIndex: 'fine',
            key: 'fine',
        },
        {
            title: 'Lbr',
            dataIndex: 'lbr',
            key: 'lbr',
        },
        {
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
        },
    ]
    const [detailsPanelForm] = Form.useForm();
    const [detailsPanelData, setDetailsPanelData] = useState<DetailsPanelData>({})
    const [invoiceData, setInvoiceData] = useState<InvoiceData>({
        previousBalance: {
            fine: '',
            amount: '',
        },
        subTotal: {
            fine: '',
            amount: '',
        },
        adjustment: {
            type: '',
            value: '',
            total: '',
        },
        total: '',
    });
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        adjustment: false,
    });
    const [adjustment, setAdjustment] = useState<{ type: string, value: string, total: string }>({ type: '', value: '', total: '0.00' });
    const [invoiceSummeryTableData, setInvoiceSummeryTableData] = useState<SummeryDataProps[]>(initialSummery)
    const dateFormat = 'YYYY-MM-DD';
    const navigate = useNavigate()

    //Store
    const { state, dispatch } = useContext(SaleStore)



    //options
    const adjustmentOptions = [
        {
            label: 'Rs',
            value: 'Rs',
        },
        {
            label: '%',
            value: '%',
        }
    ]

    //Functions
    const toggleScreen = () => {
        dispatch({ type: SaleActionTypes.TOGGLE_FULL_SCREEN_MODE })
    }
    const parseAmountTableData = (record: DataTypeAmountTable) => {
        let title = '', paymentMethodGrwt = '', grwt = '', fine = '', lbr = '', total = '';

        title = record.panels?.label.toUpperCase();
        fine = record.fine ? Number(record.fine) === 0 ? '' : record.fine : ''
        paymentMethodGrwt = record.amtGrwt ?? ''
        total = record.total ? record.total === '0.00' ? '' : record.total : ''

        if (record.panels.valueType === 'Payment') {
            paymentMethodGrwt = record.paymentMethodItem?.label.toUpperCase() ?? '';
            if (record.panels.value === 'Receipt') {
                let tmpTotal = (Number(total) * (-1)).toFixed(2)
                let tmpFine = (Number(fine) * (-1))

                if (tmpFine === 0) {
                    return [{
                        title: title,
                        paymentMethodGrwt: paymentMethodGrwt,
                        grwt: '',
                        fine: '',
                        lbr: '',
                        total: tmpTotal
                    }]
                }

                return [{
                    title: title,
                    paymentMethodGrwt: paymentMethodGrwt,
                    grwt: '',
                    fine: '',
                    lbr: '',
                    total: tmpTotal
                },
                {
                    title: 'S.GOLD BHAV',
                    paymentMethodGrwt: '',
                    grwt: '',
                    fine: tmpFine.toFixed(3),
                    lbr: '',
                    total: total
                }]
            }
            return [{
                title: title,
                paymentMethodGrwt: paymentMethodGrwt,
                grwt: '',
                fine: fine,
                lbr: '',
                total: total
            }]
        }

        if (record.panels.valueType === 'Metal Receipt') {
            if (record.panels.value === 'Metal Receipt') {
                total = (Number(total) * (-1)).toFixed(2)
                fine = record.fine ? Number(record.fine) === 0 ? '' : (Number(record.fine) * (-1)).toFixed(3) : ''
            }
            return [{
                title: title,
                paymentMethodGrwt: '',
                grwt: paymentMethodGrwt,
                fine: fine,
                lbr: '',
                total: total
            }]
        }

        if (record.panels.value === 'Gold Bhav') {
            if (record.paymentMethodItem?.value === 'Sale') {
                let saleFine = Number(record.fine ?? 0)
                return [{
                    title: 'S.GOLD BHAV',
                    paymentMethodGrwt: '',
                    grwt: paymentMethodGrwt,
                    fine: saleFine === 0 ? '' : (saleFine * -1).toFixed(3),
                    lbr: '',
                    total: total
                }]
            }
            else if (record.paymentMethodItem?.value === 'Purchase') {
                let purchaseTotal = Number(record.total ?? 0)
                return [{
                    title: 'P.GOLD BHAV',
                    paymentMethodGrwt: '',
                    grwt: paymentMethodGrwt,
                    fine: fine,
                    lbr: '',
                    total: purchaseTotal === 0 ? '' : (purchaseTotal * -1).toFixed(3),
                }]
            }

        }

        return [{
            title: title,
            paymentMethodGrwt: '',
            grwt: paymentMethodGrwt,
            fine: fine,
            lbr: '',
            total: total
        }]
    }
    const InvoiceSummeryTableData = () => {
        let rowData: DataTypeAmountTable[] = state.amountTableData ? [...state.amountTableData] : []
        let newParsedData: SummeryDataProps[] = []
        let data: SummeryDataProps[] = []
        let headerData: any[] = []

        rowData.forEach((rowDataItem, rowDataIndex) => {
            if (rowDataItem.panels?.value) {
                newParsedData = [...newParsedData, ...parseAmountTableData(rowDataItem)]
            }
        })
        data = [...initialSummery, ...newParsedData]

        if (data.length < 4) {
            Array.apply(null, Array(4 - data.length)).forEach(() => {
                data = [...data, {
                    title: '',
                    paymentMethodGrwt: '',
                    grwt: '',
                    fine: '',
                    lbr: '',
                    total: ''
                }]
            })
        }

        if (state.totalTableData.length >= 2) {
            headerData = [
                { ...state.totalTableData[0], paymentMethodGrwt: state.totalTableData[0].pc },
                { ...state.totalTableData[1], paymentMethodGrwt: state.totalTableData[1].pc },
                { ...state.totalTableData[2], paymentMethodGrwt: state.totalTableData[2].pc }
            ]
            data = [...headerData, ...data]
        }

        setInvoiceSummeryTableData(data)
    }
    const calculateInvoiceData = () => {
        // let saleTotal = state.totalTableData[2]?.total
        // let saleFine = state.totalTableData[2]?.fine;
        // saleFine = (Number(saleFine) - Number(state.customerData?.gold_fine_amount ?? 0)

        let summeryTotal = 0
        let summeryFine = 0
        invoiceSummeryTableData.forEach((item, index) => {
            if (index >= 2) {
                summeryTotal += Number(item.total)
                summeryFine += Number(item.fine)
            }
        })

        summeryFine -= Number(state.customerData?.gold_fine_amount ?? 0)

        let subTotal = summeryTotal === 0 ? '' : summeryTotal.toFixed(2)
        let fine = summeryFine === 0 ? '' : summeryFine.toFixed(3)
        let total = (Number(subTotal) - Number(adjustment.total)).toFixed(2)

        let data: InvoiceData = {
            previousBalance: {
                fine: state.customerData?.gold_fine_amount ?? "",
                amount: '',
            },
            subTotal: {
                fine: fine,
                amount: subTotal,
            },
            adjustment: adjustment,
            total,
        }
        setInvoiceData({ ...data })
    }
    const remoteSetDetailsPanelData = (key: string, value: any) => setDetailsPanelData((old) => ({ ...old, [key]: value }))

    const saveInvoice = async (submitType: string) => {

        const result = await detailsPanelForm.validateFields()
        if (result.errorFields)
            return
        let customerInfo = { ...result, date: result.date.format(dateFormat) }

        console.log('DATA', {
            customerData: customerInfo,
            salesData: state.saleTableData,
            totalData: state.totalTableData,
            amountData: state.amountTableData,
            summeryData: invoiceSummeryTableData,
            invoiceData: invoiceData,

        })


        let customerData = customerInfo;
        let salesData = state.saleTableData;
        let totalData = state.totalTableData;
        let amountData = state.amountTableData;
        let summeryData = invoiceSummeryTableData;
        let InvoiceData = invoiceData;


        const response = await axiosRequest({
            method: "post",
            url: SalesUrl,
            hasAuth: true,
            payload: { customerData, salesData, totalData, amountData, summeryData, InvoiceData }
        })


        if (response) {
            notification.success({
                message: "Operation Success",
                description: "Item Sale successfully"
            })

            detailsPanelForm.resetFields()
            navigate("/sales")
        }

    }

    //Handle select options
    const onSelectFocus = (id: keyof OpenSelectBoxProps) => {
        setOpenSelectBox(old => {
            return { ...old, [id]: true }
        })
    }
    const onSelectBlur = (e: any) => {
        e.target?.id && setOpenSelectBox(old => {
            return { ...old, [e.target.id]: false }
        })
    }
    const onAdjustmentChange = (value: string, type: string) => {
        let subTotal = Number(invoiceData.subTotal.amount)
        if (type === '%') {
            let total = ((subTotal) * Number(value) * 0.01).toFixed(2)
            setAdjustment((old) => ({ value, type, total }))
        }
        else if (type === 'Rs') {
            let total = (Number(value)).toFixed(2)
            setAdjustment((old) => ({ value, type, total }))
        }
        else {
            setAdjustment((old) => ({ ...old, value }))
        }
    }
    const onSelectKeyDown = (e: any, id: keyof OpenSelectBoxProps) => {
        let target: keyof OpenSelectBoxProps = e.target?.id;
        if ((e.key === "Enter" || e.key === "ArrowDown") && openSelectBox[`${target}`] === false) {
            onSelectFocus(id);
        }
    }

    //Effects
    useEffect(() => {
    }, [detailsPanelData])

    useEffect(() => {
        InvoiceSummeryTableData()
    }, [state.amountTableData, state.totalTableData])

    useEffect(() => {
        calculateInvoiceData()
    }, [state.totalTableData, state.customerData, invoiceSummeryTableData, adjustment])

    return (
        <>
            <div className='card'>
                <div className="cardHeader">
                    <div className="card-top">
                        <Link to="/sales"><Button className="backarrow" type='primary'><DownArrow /></Button></Link>
                        <h1 className="headContent">Sale</h1>
                    </div>

                    {state.fullScreenMode ? <FullscreenExitOutlined onClick={() => toggleScreen()} /> : <FullscreenOutlined onClick={() => toggleScreen()} />}
                </div>
                <div className='sale-card-body'>
                    <DetailsPanel form={detailsPanelForm} remoteSetDetailsPanelData={remoteSetDetailsPanelData} />
                    <SalesTable />
                    <Row gutter={10}>
                        <Col span={13}>
                            <SubPanels />
                        </Col>
                        <Col span={11}>
                            <Table
                                className='invoice-summery-table'
                                bordered
                                dataSource={invoiceSummeryTableData}
                                columns={columnOfInvoiceSummery}
                                pagination={false}
                                rowKey={(record) => (`${record.title}${Math.random()}`)}
                            />
                        </Col>
                    </Row>
                    <br />
                    <Row gutter={10}>
                        <Col span={13}></Col>
                        <Col span={11} className='total-invoice-card-col'>
                            <div className='total-invoice-card'>
                                <Row gutter={10}>
                                    <Col span={6}><span className='invoice-card-items'>Balance</span></Col>
                                    <Col span={6}>
                                        <Input
                                            className='sub-total-input'
                                            value={invoiceData.previousBalance.fine}
                                        />
                                    </Col>
                                    <Col span={6}>
                                        <Input
                                            className='sub-total-input'
                                            value={invoiceData.previousBalance.amount}
                                        />
                                    </Col>
                                    <Col span={2}></Col>
                                    <Col span={4}>-</Col>
                                </Row>
                                <Row gutter={10}>
                                    <Col span={6}><span className='invoice-card-items'>Sub-Total</span></Col>
                                    <Col span={6}>
                                        <Input
                                            className='sub-total-input'
                                            value={invoiceData.subTotal.fine}
                                        />
                                    </Col>
                                    <Col span={6}>
                                        <Input
                                            className='sub-total-input'
                                            value={invoiceData.subTotal.amount}
                                        />
                                    </Col>
                                    <Col span={2}></Col>
                                    <Col span={4}>{Number(invoiceData.subTotal.amount).toFixed(2)}</Col>
                                </Row>
                                <Row gutter={10}>
                                    <Col span={6}><span className='invoice-card-items'>Adjustment</span></Col>
                                    <Col span={6}>
                                        <Input
                                            className='adjustment-input'
                                            value={adjustment.value}
                                            onChange={(e: any) => {
                                                onAdjustmentChange(e.target?.value, adjustment.type)
                                            }}
                                            onKeyDown={stopArrowMovement}
                                            type='number'
                                        />
                                    </Col>
                                    <Col span={6}>
                                        <Select
                                            placeholder=""
                                            optionFilterProp="children"
                                            value={adjustment.type}
                                            onChange={(type) => onAdjustmentChange(adjustment.value, type)}
                                            options={adjustmentOptions}
                                            style={{ width: '100%' }}
                                        />
                                    </Col>
                                    <Col span={2}></Col>
                                    <Col span={4}>{adjustment.total}</Col>
                                </Row>
                                <Row className='total-box' gutter={10}>
                                    <Col span={7}><b><span className='invoice-card-items'>TOTAL($)</span></b></Col>
                                    <Col span={12}></Col>
                                    <Col span={1}></Col>
                                    <Col span={4}><b>{invoiceData.total}</b></Col>
                                </Row>
                            </div>
                        </Col>
                    </Row>
                    <Row>
                        <Col span={24}>
                            <div className='invoice-ctrl'>
                                <Button className='sale-panel-btn' onClick={() => saveInvoice("SAVE")}>Save</Button>
                                <Button type="primary" className='save-and-print' onClick={() => saveInvoice("SAVE_AND_PRINT")}>Save & Print</Button>
                                <Button className='sale-panel-btn' onClick={() => detailsPanelForm.resetFields()}>Cancel</Button>
                            </div>
                        </Col>
                    </Row>
                </div>
            </div>
        </>
    )
}

export default Sale