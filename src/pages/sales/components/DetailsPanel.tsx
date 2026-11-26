import { Checkbox, Col, DatePicker, Form, Input, Row, Select } from 'antd'
import moment from 'moment'
import React, { FC, useState, useEffect, useContext } from 'react'
import { getCustomers, getGroupByID } from '../../../utils/functions'
import { CustomerProps } from '../../../utils/types'
import AddCustomerForm from '../../customers/components/AddCustomerForm'
import { FormInstance } from 'antd/es/form'
import { SaleActionTypes, SaleStore } from '../../../utils/saleStore'

interface accountsOptionsProps {
    value: string | number
    label: string
}

interface OpenSelectBoxProps {
    account: boolean
}

interface DetailsPanelProps {
    form: FormInstance
    remoteSetDetailsPanelData: (kye: string, value: any) => void
}

const DetailsPanel: FC<DetailsPanelProps> = ({ form, remoteSetDetailsPanelData }) => {

    //States
    const [accountsOptions, setAccountsOptions] = useState<any>([])
    const [currentGroup, setCurrentGroup] = useState<any>({})
    const [accounts, setAccounts] = useState<CustomerProps[]>([])
    const [addAccountModal, setAddAccountModal] = useState<boolean>(false)
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        account: false,
    });
    const dateFormat = 'YYYY-MM-DD';
    const checkboxGroup = [
        {
            label: "Good's deliver",
            value: "GoodsDeliver"
        },
        {
            label: "Final Voucher",
            value: "FinalVoucher"
        }
    ]
    //Store
    const { dispatch } = useContext(SaleStore)

    //Add account 
    const addAccount = () => {
        setAddAccountModal(true)
    }

    //Handle select options
    const onSelectFocus = (id: string) => {
        id && setOpenSelectBox(old => {
            return { ...old, [id]: true }
        })
    }

    const onSelectBlur = (e: any) => {
        e.target?.id && setOpenSelectBox(old => {
            return { ...old, [e.target.id]: false }
        })
    }

    const setGroupOfCustomer = async (tmpAccount: any) => {
        const currGroup = await getGroupByID(tmpAccount.group_name)
        dispatch({ type: SaleActionTypes.SET_CUSTOMER_DATA, payload: tmpAccount })
        setCurrentGroup(currGroup)
    }

    const onSelectChange = async (value: number, type: string) => {
        if (value == -99) {
            addAccount()
        }
        else {
            const tmpAccount: any = accounts.filter((item) => {
                return item.id === value
            })[0]
            remoteSetDetailsPanelData('account', value.toString())
            setGroupOfCustomer(tmpAccount)
        }
        setOpenSelectBox(old => {
            return { ...old, [type]: false }
        })
    }

    const onSelectKeyDown = (e: any) => {
        let target: 'account' = e.target?.id;
        if ((e.key === "Enter" || e.key === "ArrowDown") && openSelectBox[`${target}`] === false) {
            onSelectFocus(target);
        }
    }

    //Effects
    useEffect(() => {
        getCustomers(setAccounts)
    }, [])

    useEffect(() => {
        let opt: accountsOptionsProps[] = accounts.map((item, index) => {
            return {
                value: item.id,
                label: item.name
            }
        })

        let options: any = [
            {
                label: "Accounts",
                options: opt
            },
            {
                label: "Add",
                options: [
                    {
                        label: 'Add Account',
                        value: '-99'
                    }
                ]
            }
        ]

        setAccountsOptions(options)
    }, [accounts])

    return (
        <>
            <br />
            <Form form={form} colon={false} initialValues={{ date: moment() }}>
                <Row gutter={20}>
                    <Col span={8}>
                        <Form.Item
                            label="Date"
                            name="date"
                            rules={[{
                                required: true,
                                message: 'Please select Date'
                            }]}
                        >
                            <DatePicker format={dateFormat} style={{ width: "100%" }} onChange={(date: any, dateString: string) => remoteSetDetailsPanelData('date', dateString)} />
                        </Form.Item>
                    </Col>

                    <Col span={8}>
                        <Form.Item
                            label="Bill No."
                        // name="billNo"
                        >
                            <Input placeholder="Bill No." type="text" value={25630} disabled />
                        </Form.Item>
                    </Col>

                    <Col span={8}>
                        <Form.Item
                            label="Group"
                        >
                            <Input
                                disabled
                                placeholder="Item Group"
                                value={currentGroup?.name}
                            />
                        </Form.Item>
                    </Col>

                    {/* <Col span={8}>
                        <Form.Item
                            label="Cash A/C"
                            name="cashac"
                            rules={[{
                                required: true,
                                message: 'Please enter Cash A/C'
                            }]}
                        >
                            <Input placeholder="Cash A/C" type="text" />
                        </Form.Item>

                    </Col>

                    <Col span={8}>
                        <Form.Item
                            label="Narration"
                            name="narration"
                            rules={[{
                                required: true,
                                message: 'Please enter narration!'
                            }]}
                        >
                            <Input placeholder="Narration" type="text" />
                        </Form.Item>

                    </Col> */}
                </Row>
                <Row gutter={20}>
                    <Col span={8}>
                        <Form.Item
                            label="Account"
                            name="account"
                            rules={[{
                                required: true,
                                message: 'Please select account'
                            }]}
                        >
                            <Select
                                showSearch
                                filterOption={(input: any, option: any) => {
                                    if (option?.value === '-99')
                                        return true
                                    else
                                        return (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                }
                                }
                                placeholder="Select account"
                                optionFilterProp="children"
                                onChange={(value: number) => onSelectChange(value, "account")}
                                onFocus={() => onSelectFocus("account")}
                                onClick={(e: any) => {
                                    if (e.target?.className !== 'ant-select-item-option-content' && e.target?.className !== 'ant-select-item ant-select-item-option ant-select-item-option-grouped ant-select-item-option-active') {
                                        onSelectFocus("account")
                                    }
                                }}
                                onBlur={onSelectBlur}
                                onKeyDown={onSelectKeyDown}
                                open={openSelectBox.account}
                                options={accountsOptions}
                            />
                        </Form.Item>
                    </Col>

                    <Col span={8}>
                        <Form.Item
                            label="Series"
                            name="series"
                            rules={[{
                                required: true,
                                message: 'Please enter series'
                            }]}
                        >
                            <Input placeholder="Series" type="text" onChange={(e: any) => remoteSetDetailsPanelData('series', e.target.value)} />
                        </Form.Item>
                    </Col>

                    <Col span={8}>
                        <Row gutter={15}>
                            <Form.Item
                                name='checkbox'
                            >
                                <Checkbox.Group options={checkboxGroup} onChange={(values) => { remoteSetDetailsPanelData('checkbox', values) }} />
                            </Form.Item>
                        </Row>
                    </Col>
                </Row>
            </Form>
            <br />

            <AddCustomerForm
                initialData={{}}
                modalType={"ADD"}
                onSuccessCallBack={() => {
                    setAddAccountModal(false);
                    getCustomers(setAccounts)
                }}
                isVisible={addAccountModal}
                onClose={() => {
                    setAddAccountModal(false)
                }}
            />
        </>
    )
}

export default DetailsPanel