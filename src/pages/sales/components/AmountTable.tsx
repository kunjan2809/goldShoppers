import React, { useContext, createContext, useEffect, useRef, useState, FC } from 'react';
import { Col, InputNumber, Row, Select } from 'antd';
import { Button, Form, Input, Table } from 'antd';
import type { FormInstance } from 'antd/es/form';
import { DataTypeAmountTable, EditableCellProps, EditableRowProps } from '../utils/type';
import { Cross } from '../../../assets/svgs/svgs';
import { SaleActionTypes, SaleStore } from '../../../utils/saleStore';
import { calculateAmountTableTotal, calculateBhavFine, calculateBhavTotal, calculateGrossFine, calculatePaymentAmountFine, calculatePaymentAmountTotal } from '../utils/functionalities';
import { stopArrowMovement } from '../../../utils/functions';

type ColumnTypes = Exclude<EditableTableProps['columns'], undefined>;
type EditableTableProps = Parameters<typeof Table>[0];

interface TableProps {
    defaultColumns?: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[]
}

const EditableContext = createContext<FormInstance<any> | null>(null);

const EditableRow: React.FC<EditableRowProps> = ({ index, ...props }) => {
    const [form] = Form.useForm();
    return (
        <Form form={form} component={false}>
            <EditableContext.Provider value={form}>
                <tr {...props} />
            </EditableContext.Provider>
        </Form>
    );
};

const EditableCell: React.FC<EditableCellProps> = ({
    title,
    editable,
    children,
    dataIndex,
    record,
    handleSave,
    className,
    ...restProps
}) => {
    const [editing, setEditing] = useState(false);
    const inputRef = useRef<any>(null);
    const form = useContext(EditableContext)!;
    const [cellActiveClass, setCellActiveClass] = useState<boolean>(false);

    useEffect(() => {
        if (editing) {
            inputRef.current!.focus();
        }
    }, [editing]);

    const toggleEdit = () => {
        setCellActiveClass(!cellActiveClass)
        setEditing(!editing);
        form.setFieldsValue({ [dataIndex]: record[dataIndex] });
    };

    const save = async () => {
        try {
            const values = await form.validateFields();
            console.log('values', values)
            toggleEdit();
            handleSave({ ...record, ...values });
        } catch (errInfo) {
            console.log('Save failed:', errInfo);
        }
    };

    if (record?.panels?.value !== 'Gold Bhav' && title === 'Total') {
        return <td className={className}  {...restProps}>{record?.total}</td>;
    }

    let childNode = children;
    if (editable) {
        if (editing) {
            childNode = (
                <Form.Item
                    style={{ margin: 0 }}
                    name={dataIndex}
                // rules={[
                //     {
                //         required: true,
                //         message: `${title} is required.`,
                //     },
                // ]}
                >
                    <InputNumber
                        ref={inputRef}
                        onPressEnter={save}
                        onBlur={save}
                        bordered={false}
                        onFocus={(e: any) => {
                            e.target?.select()
                        }}
                        type='number'
                        min={0}
                        onKeyDown={stopArrowMovement}
                    />
                </Form.Item>
            )
        }
        else {
            let placeHolder = '0.000', value: undefined | string = children?.toString().substring(1)
            if (title === 'Rate') {
                placeHolder = '00.00'
                value = children?.toString().substring(1) ? Number(children?.toString().substring(1)).toFixed(2).toString() : undefined
            } else if (title === 'Tunch') {
                placeHolder = '0'
            }
            childNode = (<>
                <Input
                    onClick={toggleEdit}
                    onFocus={toggleEdit}
                    placeholder={placeHolder}
                    value={value}
                    style={{ fontWeight: "normal", maxHeight: "22px" }} />
            </>)
        }
    }

    let customClass = cellActiveClass ? `${className} active-cell` : className;
    return <td className={customClass}  {...restProps}>{childNode}</td>;
};


const AmountTable: FC<TableProps> = () => {

    //Store
    const { state, dispatch } = useContext(SaleStore)

    //States
    const [count, setCount] = useState(2);
    const [openSelectBox, setOpenSelectBox] = useState<any>([
        {},
        {
            paymentMethodItem_1: false,
            panels_1: false,
        },
    ]);
    const [column2Name, setColumn2Name] = useState<string | number>();

    let defaultColumn: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
        {
            title: 'Panels',
            dataIndex: 'panels',
            key: 'panels',
            render(value, record: any, index) {
                let styles = {}
                if (openSelectBox[record.key][`panels_${record.key}`]) {
                    styles = { border: "1px solid #d5d5d5", background: "rgba(194, 157, 60, 0.1490196078)" }
                }
                return {
                    props: {
                        style: { ...styles }
                    },
                    children: <Select
                        showSearch
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        value={getValueOfDropdown(record, 'panels')}
                        placeholder="Select Panel"
                        optionFilterProp="children"
                        onChange={(value: number | string, label: any) => {
                            onChangeHandler(value, label, record, "panels", `panels_${record.key}`);
                        }}
                        onFocus={() => { onSelectFocus(`panels_${record.key}`, record.key) }}
                        onBlur={() => { onSelectBlur(`panels_${record.key}`, record.key) }}
                        onKeyDown={(e: any) => { onSelectKeyDown(e, `panels_${record.key}`, record.key) }}
                        open={openSelectBox[record?.key][`panels_${record?.key}`]}
                        onClick={(e: any) => { onSelectClick(e, `panels_${record.key}`, record.key) }}
                        options={subPanelOptions}
                    />
                }
            },
        },
        {
            title: "Method",
            dataIndex: 'paymentMethodItem',
            key: 'paymentMethodItem',
            render(value, record: any, index) {
                let styles = {}
                if (openSelectBox[record.key][`paymentMethodItem_${record.key}`]) {
                    styles = { border: "1px solid #d5d5d5", background: "rgba(194, 157, 60, 0.1490196078)" }
                }
                if (record.panels?.valueType === "Payment") {
                    return {
                        props: {
                            style: { ...styles }
                        },
                        children: <Select
                            showSearch
                            filterOption={(input: any, option: any) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                            placeholder="Method"
                            optionFilterProp="children"
                            popupClassName="dropdown-with-setting"
                            onChange={(value: number, label: any) => onChangeHandler(value, label, record, "paymentMethodItem", `paymentMethodItem_${record.key}`)}
                            onFocus={() => { onSelectFocus(`paymentMethodItem_${record.key}`, record.key) }}
                            onBlur={() => { onSelectBlur(`paymentMethodItem_${record.key}`, record.key) }}
                            onKeyDown={(e: any) => { onSelectKeyDown(e, `paymentMethodItem_${record.key}`, record.key) }}
                            open={openSelectBox[record?.key][`paymentMethodItem_${record?.key}`]}
                            onClick={(e: any) => { onSelectClick(e, `paymentMethodItem_${record.key}`, record.key) }}
                            options={paymentMethodOptions}
                        />
                    }
                }
                else if (record.panels?.valueType === "Metal Receipt") {
                    return {
                        props: {
                            style: { ...styles }
                        },
                        children: <Select
                            showSearch
                            filterOption={(input: any, option: any) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                            placeholder="Type"
                            optionFilterProp="children"
                            popupClassName="dropdown-with-setting"
                            value={getValueOfDropdown(record, 'paymentMethodItem')}
                            onChange={(value: any, label: any) => onChangeHandler(value, label, record, "paymentMethodItem", `paymentMethodItem_${record.key}`)}
                            onFocus={() => { onSelectFocus(`paymentMethodItem_${record.key}`, record.key) }}
                            onBlur={() => { onSelectBlur(`paymentMethodItem_${record.key}`, record.key) }}
                            onKeyDown={(e: any) => { onSelectKeyDown(e, `paymentMethodItem_${record.key}`, record.key) }}
                            open={openSelectBox[record?.key][`paymentMethodItem_${record?.key}`]}
                            onClick={(e: any) => { onSelectClick(e, `paymentMethodItem_${record.key}`, record.key) }}
                            options={metalOptions}
                        />
                    }
                } else if (record.panels?.value === "Gold Bhav") {
                    return {
                        props: {
                            style: { ...styles }
                        },
                        children: <Select
                            showSearch
                            filterOption={(input: any, option: any) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                            placeholder="Type"
                            optionFilterProp="children"
                            popupClassName="dropdown-with-setting"
                            value={getValueOfDropdown(record, 'paymentMethodItem')}
                            onChange={(value: any, label: any) => onChangeHandler(value, label, record, "paymentMethodItem", `paymentMethodItem_${record.key}`)}
                            onFocus={() => { onSelectFocus(`paymentMethodItem_${record.key}`, record.key) }}
                            onBlur={() => { onSelectBlur(`paymentMethodItem_${record.key}`, record.key) }}
                            onKeyDown={(e: any) => { onSelectKeyDown(e, `paymentMethodItem_${record.key}`, record.key) }}
                            open={openSelectBox[record?.key][`paymentMethodItem_${record?.key}`]}
                            onClick={(e: any) => { onSelectClick(e, `paymentMethodItem_${record.key}`, record.key) }}
                            options={saleOptions}
                        />
                    }
                }
                else
                    return <></>
            },
        },
        {
            title: 'Amt./Gr.Wt.',
            dataIndex: 'amtGrwt',
            key: 'amtGrwt',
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
        },
        {
            title: 'Rate',
            dataIndex: 'rate',
            key: 'rate',
            editable: true,
        },
        {
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
            editable: true,
        },
        {
            title: ' ',
            dataIndex: '',
            key: 'x',
            render(value, record: any, index) {
                return <span onClick={() => handleDelete(record.key)} className='delete-row'> <Cross /> </span>
            },
        }
    ]

    //Data
    const [dataSource, setDataSource] = useState<DataTypeAmountTable[]>([
        {
            key: '1',
            panels: {
                label: '',
                value: ''
            },
            paymentMethodItem: {
                label: '',
                value: ''
            },
            amtGrwt: '',
            tunch: '',
            fine: '0.000',
            rate: '',
            total: '0.00'
        }
    ]);

    //Options
    const subPanelOptions = [
        {
            label: "Receipt",
            value: "Receipt",
            valueType: "Payment"
        },
        {
            label: "Payment",
            value: "Payment",
            valueType: "Payment"
        },
        {
            label: "Gold Bhav",
            value: "Gold Bhav"
        },
        {
            label: "Metal Receipt",
            value: "Metal Receipt",
            valueType: "Metal Receipt"
        },
        {
            label: "Metal Paid",
            value: "Metal Paid",
            valueType: "Metal Receipt"
        },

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

    const metalOptions = [
        {
            value: 'Receipt',
            label: 'Receipt'
        },
        {
            value: 'Payment',
            label: 'Payment'
        },
    ]

    const saleOptions = [
        {
            value: 'Sale',
            label: 'Sale'
        },
        {
            value: 'Purchase',
            label: 'Purchase'
        },
    ]

    //Table ctrl
    const handleDelete = (key: React.Key) => {
        const newData = dataSource.filter((item) => item.key !== key);
        setDataSource(newData);
    };

    const handleAdd = () => {

        const newData: DataTypeAmountTable = {
            key: count.toString(),
            panels: {
                label: '',
                value: ''
            },
            paymentMethodItem: {
                label: '',
                value: ''
            },
            amtGrwt: '',
            tunch: '',
            fine: '0.000',
            rate: '',
            total: '0.00'
        }
        setDataSource([...dataSource, newData]);
        setCount(count + 1);

        setOpenSelectBox((old: any) => {
            let paymentMethodItem = `paymentMethodItem_${count}`
            let panels = `panels_${count}`
            return ([...old, {
                [paymentMethodItem]: false,
                [panels]: false,
            }])
        })

    };

    const handleSave = (row: DataTypeAmountTable) => {
        const parseNumber = (numValue: string | number, digit = 3) => {
            let num: number | string = Number(numValue);
            if (isNaN(num))
                num = 0
            num = num.toFixed(digit)
            return num
        }

        let tunch = ''
        if (row.tunch) {
            let tmpTunch = Number(parseNumber(row.tunch ?? 0, 0))
            if (tmpTunch > 100 || tmpTunch < 0)
                tunch = '0'
            else
                tunch = tmpTunch.toString()
        }
        let fine = calculateGrossFine(row)
        let total = calculateAmountTableTotal(row)

        if (row.panels?.valueType === "Payment") {
            fine = calculatePaymentAmountFine(row)
            total = calculatePaymentAmountTotal(row)
        }

        if (row.panels?.value === "Gold Bhav") {
            console.log("adsf");

            fine = calculateBhavFine(row)
            total = calculateBhavTotal(row)
        }

        row = {
            ...row,
            amtGrwt: row.amtGrwt ? parseNumber(row.amtGrwt ?? 0) : "",
            tunch: tunch,
            rate: row.rate ? parseNumber(row.rate ?? 0, 2) : "",
            fine: fine,
            total: total
        }
        console.log('row', row)
        const newData = [...dataSource];
        const index = newData.findIndex((item) => row.key === item.key);
        const item = newData[index];
        newData.splice(index, 1, {
            ...item,
            ...row,
        });
        setDataSource(newData);
    };

    const components = {
        body: {
            row: EditableRow,
            cell: EditableCell,
        },
    };

    const columns = defaultColumn.map((col) => {
        if (!col.editable) {
            return col;
        }
        return {
            ...col,
            onCell: (record: DataTypeAmountTable) => ({
                record,
                editable: col.editable,
                dataIndex: col.dataIndex,
                title: col.title,
                handleSave,
            }),
        };
    });

    //Functionalities
    const onSelectFocus = (id: string, key: any) => {
        setOpenSelectBox((old: any) => {
            let tmpState = [...old]
            tmpState[key][id] = true
            return [...tmpState]
        })
    }

    const onSelectBlur = (id: string, key: any) => {
        setOpenSelectBox((old: any) => {
            let tmpState = [...old]
            tmpState[key][id] = false
            return [...tmpState]
        })
    }

    const onSelectChange = async (id: string, key: any) => {
        setOpenSelectBox((old: any) => {
            let tmpState = [...old]
            tmpState[key][id] = false
            return [...tmpState]
        })
    }

    const onSelectKeyDown = (e: any, id: string, key: any) => {
        let target: 'account' = e.target?.id;
        if ((e.key === "Enter" || e.key === "ArrowDown") && openSelectBox[key][id] === false) {
            onSelectFocus(id, key);
        }
        if ((e.key === "Enter") && openSelectBox[key][id] === true) {
            onSelectBlur(id, key);
        }
    }

    const onSelectClick = (e: any, id: string, key: any) => {
        e.stopPropagation()
        if (e.target?.className === 'ant-select-selection-item')
            onSelectFocus(id, key);
    }

    const getValueOfDropdown = (record: any, key: keyof DataTypeAmountTable) => {
        let index = dataSource.findIndex((data) => data.key === record.key)
        let data: any = dataSource[index][key]
        let value = data ? data.value === "" ? null : data.value : null
        return value
    }


    const onChangeHandler = (value: number | string, label: any, record: any, key: string, id: string) => {

        let tmpData = [...dataSource]
        let index = tmpData.findIndex((item) => item.key === record.key)
        let data = tmpData[index]

        if (key === 'panels') {
            if (label?.value === 'Metal Receipt') {
                tmpData.splice(index, 1, {
                    ...data, [key]: label, paymentMethodItem: { label: 'Receipt', value: 'Receipt' }
                });
            }
            else if (label?.value === 'Metal Paid') {
                tmpData.splice(index, 1, {
                    ...data, [key]: label, paymentMethodItem: { label: 'Payment', value: 'Payment' }
                });
            }
            else {
                tmpData.splice(index, 1, {
                    ...data, [key]: label
                });
            }
        }
        else if (key === 'paymentMethodItem') {
            if (label?.value === 'Receipt') {
                tmpData.splice(index, 1, {
                    ...data, [key]: label, panels: {
                        label: "Metal Receipt",
                        value: "Metal Receipt",
                        valueType: "Metal Receipt"
                    }
                });
            }
            else if (label?.value === 'Payment') {
                tmpData.splice(index, 1, {
                    ...data, [key]: label, panels: {
                        label: "Metal Paid",
                        value: "Metal Paid",
                        valueType: "Metal Receipt"
                    }
                });
            } else {
                tmpData.splice(index, 1, {
                    ...data, [key]: label
                });
            }
        }
        else {
            tmpData.splice(index, 1, {
                ...data, [key]: label
            });
        }

        setDataSource(tmpData);
        handleSave(tmpData[index])
        onSelectChange(id, record.key);
    }

    const saveData = (record: DataTypeAmountTable, dataKey: string, data: any) => {
        let newData = [...dataSource];
        const index = newData.findIndex((item) => record.key === item.key);
        let item = newData[index];
        newData.splice(index, 1, {
            ...item, [dataKey]: data
        });
        // setDataSource(newData);
    }

    //Effects

    // useEffect(() => {
    //     getInventories(setItems)
    // }, [])

    useEffect(() => {
        dispatch({ type: SaleActionTypes.SET_AMOUNT_TABLE_DATA, payload: dataSource })
    }, [dataSource])


    return (
        <>
            <Row>
                <Col span={24}>
                    <Table
                        className='sale-custom-table amount-table'
                        components={components}
                        bordered
                        size='small'
                        rowClassName={() => 'editable-row'}
                        dataSource={dataSource}
                        columns={columns as ColumnTypes}
                        pagination={false}
                        onRow={(record: any, rowIndex) => {
                            return {
                                onKeyDown: (event: any) => {
                                    if (event.shiftKey === true && (event.key === 'n' || event.key === 'N')) {
                                        handleAdd()
                                    }
                                }
                            };
                        }}
                    />
                    <Button onClick={handleAdd} type="primary" className='sale-table-btn' style={{ marginBottom: 16 }}>
                        Add a row
                    </Button>
                </Col>
            </Row>
        </>
    )
}

export default AmountTable