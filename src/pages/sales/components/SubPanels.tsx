import { Button, Col, Input, Radio, Row, Select, Table } from 'antd'
import React, { FC, useState } from 'react'
import { Form } from 'antd'
import AmountTable from './AmountTable'
import TextArea from 'antd/lib/input/TextArea'

interface OpenSelectBoxProps {
    sub_panels: boolean
}

type ColumnTypes = Exclude<EditableTableProps['columns'], undefined>;
type EditableTableProps = Parameters<typeof Table>[0];


const GoldBhav: FC<{ title: string }> = ({ title }) => {
    return (
        <>
            <form>
                <Row className='invoice-card-title'>
                    <Col span={12}><span>{title} BHAV</span></Col>
                    <Col span={12}>
                        <Radio.Group>
                            <Radio value={1}>Sale</Radio>
                            <Radio value={2}>Purchase</Radio>
                        </Radio.Group>
                    </Col>
                </Row>
                <Row gutter={5}>
                    <Col span={4}>
                        <Row>Weight</Row>
                        <Row>
                            <Form.Item
                            >
                                <Input
                                    value={"00"}
                                />
                            </Form.Item>
                        </Row>
                    </Col>
                    <Col span={4}>
                        <Row>Tunch</Row>
                        <Row>
                            <Form.Item
                            >
                                <Input
                                    value={"00"}
                                />
                            </Form.Item>
                        </Row>
                    </Col>
                    <Col span={4}>
                        <Row>Rate</Row>
                        <Row>
                            <Form.Item
                            >
                                <Input
                                    value={"00"}
                                />
                            </Form.Item>
                        </Row>
                    </Col>
                    <Col span={4}>
                        <Row>Tunch</Row>
                        <Row>
                            <Form.Item
                            >
                                <Input
                                    value={"00"}
                                />
                            </Form.Item>
                        </Row>
                    </Col>
                    <Col span={4}></Col>
                    <Col span={4}>
                        <Row>Value</Row>
                        <Row>
                            <Form.Item
                            >
                                <Input
                                    value={"00"}
                                />
                            </Form.Item>
                        </Row>
                    </Col>
                </Row>
                <Row>
                    <Col span={4}><span>Narration</span></Col>
                    <Col span={20}>
                        <Form.Item
                        >
                            <Input
                                value={"00"}
                            />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={20}>
                    <Col span={4}></Col>
                    <Col span={10}><Button className='invoice-sub-btn'>Save</Button></Col>
                    <Col span={10}><Button className='invoice-sub-btn'>Cancel</Button></Col>
                </Row>
            </form>

        </>
    )
}

//Receipt
const Receipt: FC<{ title: string }> = ({ title }) => {
    const receiptColumns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
        {
            title: 'Gross',
            dataIndex: 'grwt',
            key: 'grwt',
            width: '1',
            editable: true,
        },
        {
            title: 'Tunch',
            dataIndex: 'tunch',
            key: 'tunch',
            editable: true,
        },
        {
            title: 'Fine',
            dataIndex: 'fine',
            key: 'fine',
            render(value, record: any, index) {
                let grwt = Number(record?.grwt ?? 0)
                let less = Number(record?.less ?? 0)
                let netwt = grwt - less
                let tunch = Number(record?.tunch ?? 0)
                let wstg = Number(record?.wstg ?? 0)
                return <>
                    <span>{(netwt * ((tunch + wstg) * 0.01)).toFixed(3)}</span>
                </>
            },
        },
        {
            title: 'Price/Gram',
            dataIndex: 'pricepergram',
            key: 'rate',
            editable: true,
        },
        {
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
        }
    ];

    const paymentMethodOptions = [
        {
            value: 'Cash',
            label: 'Cash'
        },
        {
            value: 'Cheque',
            label: 'Cheque'
        },
        {
            value: 'Card',
            label: 'Card'
        },
        {
            value: 'Others',
            label: 'Others'
        },
    ]

    return (
        <>
            <Form>
                <Row className='invoice-card-title'>
                    <Col span={24}><span>{title}</span></Col>
                </Row>
                <Row gutter={5}>
                    <Col span={8}>
                        <Form.Item>
                            <Select
                                showSearch
                                filterOption={(input: any, option: any) =>
                                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                }
                                placeholder="Payment Methods"
                                optionFilterProp="children"
                                options={paymentMethodOptions}
                            />
                        </Form.Item>
                    </Col>
                    {/* <Col span={10}>
                        <Row>
                            <Form.Item
                            >
                                <Input
                                    value={"CASH"}
                                />
                            </Form.Item>
                        </Row>
                    </Col> */}
                    {/* <Col span={7}>
                        <Row>
                            <Form.Item
                            >
                                <Input
                                    type='number'
                                    placeholder='Amount'
                                />
                            </Form.Item>
                        </Row>
                    </Col> */}

                </Row>
                <Row>
                    <Col>
                        <AmountTable defaultColumns={receiptColumns} />
                    </Col>
                </Row><br />
                <Row>
                    <Col span={4}>
                        <span>Narration</span>
                    </Col>
                    <Col span={20}>
                        <Form.Item
                        >
                            <TextArea
                                placeholder="Narration"
                                autoSize={{ minRows: 2, maxRows: 5 }}
                            />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={20}>
                    <Col span={4}></Col>
                    <Col span={10}><Button className='invoice-sub-btn'>Save</Button></Col>
                    <Col span={10}><Button className='invoice-sub-btn'>Cancel</Button></Col>
                </Row>
            </Form>
        </>
    )
}

//Metal Receipt
const MetalReceipt: FC = () => {
    const MetalReceiptColumns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
        {
            title: 'Item',
            dataIndex: 'item',
            key: 'item',
            editable: true,
        }, {
            title: 'Gross',
            dataIndex: 'grwt',
            key: 'grwt',
            editable: true,
        },
        {
            title: 'Tunch',
            dataIndex: 'tunch',
            key: 'tunch',
            editable: true,
        },
        {
            title: 'Fine',
            dataIndex: 'fine',
            key: 'fine',
            render(value, record: any, index) {
                let grwt = Number(record?.grwt ?? 0)
                let less = Number(record?.less ?? 0)
                let netwt = grwt - less
                let tunch = Number(record?.tunch ?? 0)
                let wstg = Number(record?.wstg ?? 0)
                return <>
                    <span>{(netwt * ((tunch + wstg) * 0.01)).toFixed(3)}</span>
                </>
            },
        },
        {
            title: 'Price/Gram',
            dataIndex: 'pricepergram',
            key: 'rate',
            editable: true,
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
        }
    ];
    return (
        <>
            <Form>
                <Row className='invoice-card-title'>
                    <Col span={12}><span>METAL RECEIPT</span></Col>
                    <Col span={12}>
                        <Radio.Group>
                            <Radio value={1}>Receipt</Radio>
                            <Radio value={2}>Payment</Radio>
                        </Radio.Group>
                    </Col>
                </Row>
                <Row>
                    <Col>
                        <AmountTable defaultColumns={MetalReceiptColumns} />
                    </Col>
                </Row>
                <Row>
                    <Row gutter={5}>
                        <Col span={4}><span>GOLD</span></Col>
                        <Col span={4}>
                            <Form.Item
                            >
                                <Input
                                    placeholder="0.000"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={4}>
                        </Col>
                        <Col span={4}>
                            <Form.Item
                            >
                                <Input
                                    placeholder="0.000"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={4}>
                        </Col>
                        <Col span={4}>
                            <Form.Item
                            >
                                <Input
                                    placeholder="0.000"
                                />
                            </Form.Item>
                        </Col>
                    </Row>
                    <Row gutter={5}>
                        <Col span={4}>SIlVER</Col>
                        <Col span={4}>
                            <Form.Item
                            >
                                <Input
                                    placeholder="0.000"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={4}>
                        </Col>
                        <Col span={4}>
                            <Form.Item
                            >
                                <Input
                                    placeholder="0.000"
                                />
                            </Form.Item>
                        </Col>
                        <Col span={4}>
                        </Col>
                        <Col span={4}>
                            <Form.Item
                            >
                                {/* <Input
                                 style={{opacity:"0"}}
                                    placeholder="0.000"
                                /> */}
                                <div style={{ minHeight: "32px", minWidth: "77px", display: 'block' }}></div>
                            </Form.Item>
                        </Col>
                    </Row>
                </Row>
                <br />
                <Row>
                    <Col span={4}>
                        <span>Narration</span>
                    </Col>
                    <Col span={20}>
                        <Form.Item
                        >
                            <TextArea
                                placeholder="Narration"
                                autoSize={{ minRows: 2, maxRows: 5 }}
                            />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={20}>
                    <Col span={4}></Col>
                    <Col span={10}><Button className='invoice-sub-btn'>Save</Button></Col>
                    <Col span={10}><Button className='invoice-sub-btn'>Cancel</Button></Col>
                </Row>
            </Form>
        </>
    )
}

//Metal Booking
const MetalBooking: FC = () => {
    const receiptColumns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
        {
            title: 'Gross',
            dataIndex: 'grwt',
            key: 'grwt',
            width: '1',
            editable: true,
        },
        {
            title: 'Tunch',
            dataIndex: 'tunch',
            key: 'tunch',
            editable: true,
        },
        {
            title: 'Fine',
            dataIndex: 'fine',
            key: 'fine',
            render(value, record: any, index) {
                let grwt = Number(record?.grwt ?? 0)
                let less = Number(record?.less ?? 0)
                let netwt = grwt - less
                let tunch = Number(record?.tunch ?? 0)
                let wstg = Number(record?.wstg ?? 0)
                return <>
                    <span>{(netwt * ((tunch + wstg) * 0.01)).toFixed(3)}</span>
                </>
            },
        },
        {
            title: 'Price/Gram',
            dataIndex: 'pricepergram',
            key: 'rate',
            editable: true,
        },
        {
            title: 'Amount',
            dataIndex: 'amount',
            key: 'amount',
        }
    ];
    return (
        <>
            <Form>
                <Row className='invoice-card-title'>
                    <Col span={24}><span>METAL BOOKING</span></Col>
                </Row>
                <Row>
                    <Col>
                        <AmountTable defaultColumns={receiptColumns} />
                    </Col>
                </Row><br />
                <Row>
                    <Col span={4}>
                        <span>Narration</span>
                    </Col>
                    <Col span={20}>
                        <Form.Item
                        >
                            <TextArea
                                placeholder="Narration"
                                autoSize={{ minRows: 2, maxRows: 5 }}
                            />
                        </Form.Item>
                    </Col>
                </Row>
                <Row gutter={20}>
                    <Col span={4}></Col>
                    <Col span={10}><Button className='invoice-sub-btn'>Save</Button></Col>
                    <Col span={10}><Button className='invoice-sub-btn'>Cancel</Button></Col>
                </Row>
            </Form>
        </>
    )
}



function SubPanels() {

    //States
    const [currentPanel, setCurrentPanel] = useState<string | null>(null)

    return (
        <>
            <Row gutter={5}>
                <Col span={24}>
                    <AmountTable />
                </Col>
            </Row>
        </>
    )
}

export default SubPanels