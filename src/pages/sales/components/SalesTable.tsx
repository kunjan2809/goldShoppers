import React, { useContext, createContext, useEffect, useRef, useState } from 'react';
import { Col, InputNumber, Row, Select } from 'antd';
import { Button, Form, Input, Table } from 'antd';
import type { FormInstance } from 'antd/es/form';
import { DataType, EditableCellProps, EditableRowProps } from '../utils/type';
import { InventoryProps, VlaueProps } from '../../../utils/types';
import { getInventories, stopArrowMovement } from '../../../utils/functions';
import { Cross } from '../../../assets/svgs/svgs';
import AddInventoryForm from '../../items/components/AddItemForm';
import { calculateFine, calculateNetwt, calculateTotal, calculateTotalFine, calculateTotalGrwt, calculateTotalLbr, calculateTotalLess, calculateTotalNetwt, calculateTotalOfTotalTable, calculateTotalPc, calculateTotalWstg } from '../utils/functionalities';
import { unitOptions, labourUponOptions, stampOptions, typeOptions } from '../utils/data'
import TypeSelectionModal from './TypeSelectionModal';
import { SaleActionTypes, SaleStore } from '../../../utils/saleStore';

type ColumnTypes = Exclude<EditableTableProps['columns'], undefined>;
type EditableTableProps = Parameters<typeof Table>[0];

interface ItemOptionsProps {
    value: string | number
    label: string
}

//Row and Cell 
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
    const [cellActiveClass, setCellActiveClass] = useState<boolean>(false);
    const inputRef = useRef<any>(null);
    const form = useContext(EditableContext)!;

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
            toggleEdit();
            handleSave({ ...record, ...values });
        } catch (errInfo) {
            console.log('Save failed:', errInfo);
        }
    };

    if (record?.lastRow) {
        return <td {...restProps}>{children}</td>;
    }

    let childNode = children;
    if (editable) {
        if (editing) {
            childNode = (
                <Form.Item
                    style={{ margin: 0 }}
                    name={dataIndex}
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
            if (title === 'Rate' || title === 'Lbr.') {
                placeHolder = '00.00'
                value = children?.toString().substring(1) ? Number(children?.toString().substring(1)).toFixed(2).toString() : undefined
            }
            else if (title === 'Pc' || title === 'Tunch') {
                placeHolder = '0'
                value = children?.toString().substring(1) ? Number(children?.toString().substring(1)).toFixed(0).toString() : undefined
            }
            childNode = (<>
                <Input
                    onClick={toggleEdit}
                    onFocus={toggleEdit}
                    placeholder={placeHolder}
                    value={value}
                    style={{ fontWeight: "normal" }} />
            </>)
        }
    }
    let customClass = cellActiveClass ? `${className} active-cell` : className;
    return <td className={customClass}  {...restProps}>{childNode}</td>;
};

const EditableContext = createContext<FormInstance<any> | null>(null);


function SalesTable() {

    //States
    const [count, setCount] = useState(2);
    const [items, setItems] = useState<InventoryProps[]>([]);
    const [itemOptions, setItemOptions] = useState<any>([]);
    const [itemModal, setItemModal] = useState<any>(false);
    const [typeModalOpen, setTypeModalOpen] = useState<boolean>(false);
    const [typeModalData, setTypeModalData] = useState<{ value: VlaueProps, key: React.Key | null }>({ value: { value: "", label: "" }, key: null });
    const [openSelectBox, setOpenSelectBox] = useState<any>([
        {},
        {
            name_1: false,
            stamp_1: false,
            unit_1: false,
            lbr_1: false,
            type_1: false,
            on_1: false,
        },
    ]);
    const [totalTableData, setTotalTableData] = useState([
        {
            title: 'Total Sale',
            pc: '',
            grwt: '',
            fine: '',
            lbr: '',
            total: '',
            less: '',
            wstg: '',
            netwt: '',
        },
        {
            title: 'Return',
            pc: '',
            grwt: '',
            fine: '',
            lbr: '',
            total: '',
            less: '',
            wstg: '',
            netwt: '',
        },
        {
            title: 'Total',
            pc: '',
            grwt: '',
            fine: '',
            lbr: '',
            total: '',
            less: '',
            wstg: '',
            netwt: '',
        },
    ]);

    //Store
    const { dispatch } = useContext(SaleStore);

    //Coumn and Data
    const [dataSource, setDataSource] = useState<DataType[]>([
        {
            key: '1',
            type: {
                label: '',
                value: ''
            },
            name: {
                label: '',
                value: ''
            },
            stamp: {
                label: '',
                value: ''
            },
            unit: {
                label: '',
                value: ''
            },
            grwt: '',
            less: '',
            netwt: '0.000',
            tunch: '',
            wstg: '',
            rate: '',
            lbr: '',
            on: {
                label: '',
                value: ''
            },
            pc: '',
            fine: '0.000',
            total: '00.00',
        }
    ]);
    const defaultColumns: (ColumnTypes[number] & { editable?: boolean; dataIndex: string })[] = [
        {
            title: 'Item Name',
            dataIndex: 'name',
            key: 'name',
            render(value, record: any, index) {
                if (record?.lastRow) {
                    return <Button onClick={() => handleAdd()} type="primary" className='sale-table-btn btn-inside-sale-table' style={{ marginBottom: 16 }}>
                        Add a row
                    </Button>;
                }
                let styles = {}
                if (openSelectBox[record.key][`name_${record.key}`]) {
                    styles = { border: "1px solid #d5d5d5", background: "rgba(194, 157, 60, 0.1490196078)" }
                }
                return {
                    props: {
                        style: { ...styles }
                    },
                    children: <Select
                        className='item-select-box'
                        showSearch
                        placeholder="Item"
                        filterOption={(input: any, option: any) => {
                            if (option?.value === '-99')
                                return true
                            else
                                return (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        }
                        optionFilterProp="children"
                        onChange={(value: number, label: any) => onChangeHandler(value, label, record, "name", `name_${record.key}`)}
                        onFocus={() => { onSelectFocus(`name_${record.key}`, record.key) }}
                        onBlur={() => { onSelectBlur(`name_${record.key}`, record.key) }}
                        onKeyDown={(e: any) => { onSelectKeyDown(e, `name_${record.key}`, record.key) }}
                        onClick={(e: any) => { onSelectClick(e, `name_${record.key}`, record.key) }}
                        open={openSelectBox[record?.key][`name_${record?.key}`]}
                        options={itemOptions}
                    />
                }
            },
        },
        {
            title: 'Type',
            dataIndex: 'type',
            key: 'type',
            render(value, record: any, index) {
                if (record?.lastRow) {
                    return <span></span>;
                }
                let styles = {}
                if (openSelectBox[record.key][`type_${record.key}`]) {
                    styles = { border: "1px solid #d5d5d5", background: "rgba(194, 157, 60, 0.1490196078)" }
                }
                return {
                    props: {
                        style: { ...styles }
                    },
                    children: <>
                        {/* <Button className='type-modal-btn' onClick={() => onTypeClick(record.key, record.type)} >{`${record.type?.value} `}</Button> */}
                        <Select
                            // showSearch
                            placeholder=""
                            defaultValue={"S"}
                            filterOption={(input: any, option: any) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                            optionFilterProp="children"
                            onChange={(value: string, label: any) => onChangeHandler(value, label, record, "type", `type_${record.key}`)}
                            onFocus={() => { onSelectFocus(`type_${record.key}`, record.key) }}
                            onBlur={() => { onSelectBlur(`type_${record.key}`, record.key) }}
                            onKeyDown={(e: any) => { onSelectKeyDown(e, `type_${record.key}`, record.key) }}
                            onClick={(e: any) => { onSelectClick(e, `type_${record.key}`, record.key) }}
                            open={openSelectBox[record?.key][`type_${record?.key}`]}
                            options={typeOptions}
                        />
                    </>
                }
            },
        },
        {
            title: 'Stamp',
            dataIndex: 'stamp',
            key: 'stamp',
            render(value, record: any, index) {
                if (record?.lastRow) {
                    return <span></span>;
                }
                let styles = {}
                if (openSelectBox[record.key][`stamp_${record.key}`]) {
                    styles = { border: "1px solid #d5d5d5", background: "rgba(194, 157, 60, 0.1490196078)" }
                }
                return {
                    props: {
                        style: { ...styles }
                    },
                    children: <Select
                        showSearch
                        placeholder="Stamp"
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        value={getValueOfDropdown(record, 'stamp')}
                        optionFilterProp="children"
                        onChange={(value: number | string, label: any) => onChangeHandler(value, label, record, "stamp", `stamp_${record.key}`)}
                        onFocus={() => { onSelectFocus(`stamp_${record.key}`, record.key) }}
                        onBlur={() => { onSelectBlur(`stamp_${record.key}`, record.key) }}
                        onKeyDown={(e: any) => { onSelectKeyDown(e, `stamp_${record.key}`, record.key) }}
                        onClick={(e: any) => { onSelectClick(e, `stamp_${record.key}`, record.key) }}
                        open={openSelectBox[record?.key][`stamp_${record?.key}`]}
                        options={stampOptions}
                    />
                }
            },
        },
        {
            title: 'Unit',
            dataIndex: 'unit',
            key: 'unit',
            render(value, record: any, index) {
                if (record?.lastRow) {
                    return <span></span>;
                }
                let styles = {}
                if (openSelectBox[record.key][`unit_${record.key}`]) {
                    styles = { border: "1px solid #d5d5d5", background: "rgba(194, 157, 60, 0.1490196078)" }
                }
                return {
                    props: {
                        style: { ...styles }
                    },
                    children: <Select
                        showSearch
                        placeholder="Unit"
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        value={getValueOfDropdown(record, 'unit')}
                        optionFilterProp="children"
                        onChange={(value: string | number, label: any) => onChangeHandler(value, label, record, "unit", `unit_${record.key}`)}
                        onFocus={() => { onSelectFocus(`unit_${record.key}`, record.key) }}
                        onBlur={() => { onSelectBlur(`unit_${record.key}`, record.key) }}
                        onKeyDown={(e: any) => { onSelectKeyDown(e, `unit_${record.key}`, record.key) }}
                        onClick={(e: any) => { onSelectClick(e, `unit_${record.key}`, record.key) }}
                        open={openSelectBox[record?.key][`unit_${record?.key}`]}
                        options={unitOptions}
                    />
                }
            },
        },
        {
            title: 'Pc',
            dataIndex: 'pc',
            key: 'pc',
            editable: true,
        },
        {
            title: 'Gr. Wt.',
            dataIndex: 'grwt',
            key: 'grwt',
            editable: true,
        },
        {
            title: 'Less',
            dataIndex: 'less',
            key: 'less',
            editable: true,
        },
        {
            title: 'Net Wt',
            dataIndex: 'netwt',
            key: 'netwt',
            render(value, record: any, index) {
                if (record?.lastRow) {
                    return <span>{record.netwt}</span>;
                }
                let grwt = Number(record?.grwt ?? 0)
                let less = Number(record?.less ?? 0)
                if (less > grwt) {
                    return <>
                        <span style={{ color: 'red', fontSize: 'smaller' }}>Invalid less weight</span>
                    </>
                } else {
                    return <>
                        <span>{calculateNetwt(record)}</span>
                    </>
                }
            },
        },
        {
            title: 'Tunch',
            dataIndex: 'tunch',
            key: 'tunch',
            editable: true,
        },
        {
            title: 'Wstg',
            dataIndex: 'wstg',
            key: 'wstg',
            editable: true,
        },
        {
            title: 'Rate',
            dataIndex: 'rate',
            key: 'rate',
            editable: true,
        },
        {
            title: 'Lbr.',
            dataIndex: 'lbr',
            key: 'lbr',
            editable: true,
        },
        {
            title: 'On',
            dataIndex: 'on',
            key: 'on',
            render(value, record: any, index) {
                if (record?.lastRow) {
                    return <span></span>;
                }
                let styles = {}
                if (openSelectBox[record.key][`on_${record.key}`]) {
                    styles = { border: "1px solid #d5d5d5", background: "rgba(194, 157, 60, 0.1490196078)" }
                }
                return {
                    props: {
                        style: { ...styles }
                    },
                    children: <Select
                        // showSearch
                        placeholder="On"
                        filterOption={(input: any, option: any) => {
                            return (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        }
                        value={getValueOfDropdown(record, 'on')}
                        optionFilterProp="children"
                        onChange={(value: number | string, label: any) => { onChangeHandler(value, label, record, "on", `on_${record.key}`) }}
                        onFocus={() => { onSelectFocus(`on_${record.key}`, record.key) }}
                        onBlur={() => {
                            onSelectBlur(`on_${record.key}`, record.key)
                        }}
                        onKeyDown={(e: any) => {
                            onSelectKeyDown(e, `on_${record.key}`, record.key)
                        }}
                        onClick={(e: any) => { onSelectClick(e, `on_${record.key}`, record.key) }}
                        open={openSelectBox[record?.key][`on_${record?.key}`]}
                        options={labourUponOptions}
                    />
                }
            },
        },
        {
            title: 'Fine',
            dataIndex: 'fine',
            key: 'fine',
            render(value, record: any, index) {
                if (record?.rate !== '') {
                    return <span></span>
                }
                if (record?.lastRow) {
                    return <span>{record.fine}</span>;
                }
                return <>
                    <span>{record.fine}</span>
                </>
            },

        },
        {
            title: 'Total',
            dataIndex: 'total',
            key: 'total',
            render(value, record: any, index) {
                if (record?.lastRow) {
                    return <span>{record.total}</span>;
                }
                return <>
                    <span>{record.total}</span>
                </>
            },

        },
        {
            title: '',
            dataIndex: '',
            key: 'x',
            render(value, record: any, index) {
                if (record?.lastRow) {
                    return <span></span>;
                }
                return <span onClick={() => handleDelete(record.key)} className='delete-row'> <Cross /> </span>
            },
        },
    ];

    //Table ctrl
    const handleDelete = (key: React.Key) => {
        const newData = dataSource.filter((item) => item.key !== key);
        setDataSource(newData);
    };

    const handleAdd = () => {
        const lastElem = dataSource.length - 1
        let newData: DataType = {
            key: count.toString(),
            type: {
                label: '',
                value: ''
            },
            name: {
                label: "",
                value: ""
            },
            stamp: {
                label: "",
                value: ""
            },
            unit: {
                label: "",
                value: ""
            },
            grwt: "",
            less: "",
            netwt: "0.000",
            tunch: "",
            wstg: "",
            rate: "",
            lbr: "",
            pc: "",
            on: {
                label: '',
                value: ''
            },
            fine: "0.000",
            total: "00.00"
        };

        if (dataSource[lastElem]) {
            newData = {
                key: count.toString(),
                type: dataSource[lastElem]?.type ?? {
                    label: "",
                    value: ""
                },
                name: {
                    label: "",
                    value: ""
                },
                stamp: dataSource[lastElem]?.stamp ?? {
                    label: "",
                    value: ""
                },
                unit: dataSource[lastElem]?.unit ?? {
                    label: "",
                    value: ""
                },
                grwt: "",
                less: "",
                netwt: "0.000",
                tunch: dataSource[lastElem]?.tunch ?? "",
                wstg: "",
                rate: dataSource[lastElem]?.rate ?? "",
                lbr: "",
                pc: "",
                on: dataSource[lastElem]?.on ?? {
                    label: '',
                    value: ''
                },
                fine: "0.000",
                total: "00.00"
            };
        }

        setDataSource([...dataSource, newData]);
        setCount(count + 1);

        setOpenSelectBox((old: any) => {
            let name = `name_${count}`
            let stamp = `stamp_${count}`
            let unit = `unit_${count}`
            let lbr = `lbr_${count}`
            let on = `on_${count}`
            return ([...old, {
                [name]: false,
                [stamp]: false,
                [unit]: false,
                [lbr]: false,
                [on]: false
            }])
        })

    };

    const handleSave = (row: DataType) => {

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

        row = {
            ...row,
            grwt: row.grwt ? parseNumber(row.grwt ?? 0) : "",
            less: row.less ? parseNumber(row.less ?? 0) : "",
            tunch: tunch,
            wstg: row.wstg ? parseNumber(row.wstg ?? 0) : "",
            pc: row.pc ? parseNumber(row.pc ?? 0, 0) : "",
            lbr: row.lbr ? parseNumber(row.lbr ?? 0, 2) : "",
            rate: row.rate ? parseNumber(row.rate ?? 0, 2) : "",
            netwt: calculateNetwt(row),
            fine: calculateFine(row),
            total: calculateTotal(row)
        }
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

    const columns = defaultColumns.map((col) => {
        if (!col.editable) {
            return col;
        }
        return {
            ...col,
            onCell: (record: DataType) => ({
                record,
                editable: col.editable,
                dataIndex: col.dataIndex,
                title: col.title,
                handleSave,
            }),
        };
    });

    //Functionality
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

    const onChangeHandler = (value: number | string, label: any, record: any, key: string, id: string) => {

        if (value == -99) {
            addItem()
        }
        let tmpData = [...dataSource]
        let index = tmpData.findIndex((item) => item.key === record.key)
        let data = tmpData[index]
        if (key === 'name') {
            let lbr = label.unit === 'Gm' ? 'Wt' : label.unit === 'Pc' ? 'Pc' : ''
            tmpData.splice(index, 1, {
                ...data, [key]: label, unit: { value: label.unit, label: label.unit }, on: { value: lbr, label: lbr }
            });
        } else {
            tmpData.splice(index, 1, {
                ...data, [key]: label
            });
        }

        setDataSource(tmpData);
        onSelectChange(id, record.key);
        handleSave(tmpData[index]);
    }

    const addItem = () => {
        setItemModal(true)
    }

    const setAddOption = () => {
        let opt: ItemOptionsProps[] = items.map((item, index) => {
            return {
                value: item.id,
                label: `${item.name} (${item.units})`,
                unit: item.units
            }
        })

        let options: any = [
            {
                label: "Items",
                options: opt
            },
            {
                label: "Add",
                options: [
                    {
                        label: 'Add Item',
                        value: '-99'
                    }
                ]
            }
        ]

        setItemOptions(options)
    }

    const getValueOfDropdown = (record: any, key: keyof DataType) => {
        let index = dataSource.findIndex((data) => data.key === record.key)
        let data: any = dataSource[index][key]
        let value = data ? data.value === "" ? null : data.value : null
        return value
    }

    //Type modal functions
    // const onTypeClick = (key: React.Key, value: VlaueProps) => {
    //     setTypeModalData({
    //         value,
    //         key
    //     })
    //     setTypeModalOpen(true)
    // }

    const typeModalSuccessCallback = (value: VlaueProps) => {
        setTypeModalData({ value: { label: "", value: "" }, key: null })
        setTypeModalOpen(false)

        const newData = [...dataSource];
        const index = newData.findIndex((item) => typeModalData.key === item.key);
        const item = newData[index];
        newData.splice(index, 1, {
            ...item,
            type: value
        });
        setDataSource(newData);
    }

    const typeModalCancelCallback = () => {
        setTypeModalData({ value: { label: "", value: "" }, key: null })
        setTypeModalOpen(false)
    }

    //Total table data

    // const columnOfTotal = [
    //     {
    //         title: 'Type',
    //         dataIndex: 'type',
    //         key: 'type',
    //     },
    //     {
    //         title: 'Pc',
    //         dataIndex: 'pc',
    //         key: 'pc',
    //     },
    //     {
    //         title: 'Gr. Wt.',
    //         dataIndex: 'grwt',
    //         key: 'grwt',
    //     },
    //     {
    //         title: 'Fine',
    //         dataIndex: 'fine',
    //         key: 'fine',
    //     },
    //     {
    //         title: 'Lbr',
    //         dataIndex: 'lbr',
    //         key: 'lbr',
    //     },
    //     {
    //         title: 'Total',
    //         dataIndex: 'total',
    //         key: 'total',
    //     },
    // ]

    const calculateTotalTableData = () => {
        const pc = calculateTotalPc(dataSource)
        const grwt = calculateTotalGrwt(dataSource)
        const fine = calculateTotalFine(dataSource)
        const lbr = calculateTotalLbr(dataSource)
        const total = calculateTotalOfTotalTable(dataSource)

        const less = calculateTotalLess(dataSource)
        const netwt = calculateTotalNetwt(dataSource)
        const wstg = calculateTotalWstg(dataSource)

        let data: any = [
            {
                ...totalTableData[0],
                pc: pc.sale === 0 ? "" : pc.sale,
                grwt: grwt.sale === 0 ? "" : grwt.sale.toFixed(3),
                fine: fine.sale === 0 ? "" : fine.sale.toFixed(3),
                lbr: lbr.sale === 0 ? "" : lbr.sale.toFixed(3),
                total: total.sale === 0 ? "" : total.sale.toFixed(2),
                less: less.sale === 0 ? "" : less.sale.toFixed(3),
                netwt: netwt.sale === 0 ? "" : netwt.sale.toFixed(3),
                wstg: wstg.sale === 0 ? "" : wstg.sale.toFixed(3),
            },
            {
                ...totalTableData[1],
                pc: pc.receiveAndPurchase === 0 ? "" : pc.receiveAndPurchase,
                grwt: grwt.receiveAndPurchase === 0 ? "" : grwt.receiveAndPurchase.toFixed(3),
                fine: fine.receiveAndPurchase === 0 ? "" : fine.receiveAndPurchase.toFixed(3),
                lbr: lbr.receiveAndPurchase === 0 ? "" : lbr.receiveAndPurchase.toFixed(3),
                total: total.receiveAndPurchase === 0 ? "" : total.receiveAndPurchase.toFixed(2),
                less: less.receiveAndPurchase === 0 ? "" : less.receiveAndPurchase.toFixed(3),
                netwt: netwt.receiveAndPurchase === 0 ? "" : netwt.receiveAndPurchase.toFixed(3),
                wstg: wstg.receiveAndPurchase === 0 ? "" : wstg.receiveAndPurchase.toFixed(3),
            },
            {
                ...totalTableData[2],
                pc: pc.total === 0 ? "" : pc.total,
                grwt: grwt.total === 0 ? "" : grwt.total.toFixed(3),
                fine: fine.total === 0 ? "" : fine.total.toFixed(3),
                lbr: lbr.total === 0 ? "" : lbr.total.toFixed(3),
                total: total.total === 0 ? "" : total.total.toFixed(2),
                less: less.total === 0 ? "" : less.total.toFixed(3),
                netwt: netwt.total === 0 ? "" : netwt.total.toFixed(3),
                wstg: wstg.total === 0 ? "" : wstg.total.toFixed(3),
            }
        ]

        setTotalTableData([...data])
    }


    //Effects
    useEffect(() => {
        getInventories(setItems)
    }, [])

    useEffect(() => {
        setAddOption()
    }, [items])

    useEffect(() => {
        calculateTotalTableData()
        dispatch({ type: SaleActionTypes.SET_SALE_TABLE_DATA, payload: dataSource })
    }, [dataSource])

    useEffect(() => {
        dispatch({ type: SaleActionTypes.SET_TOTAL_TABLE_DATA, payload: totalTableData })
    }, [totalTableData])

    // useEffect(() => {
    //     console.log("DATA SOURCE", dataSource);
    // }, [dataSource])

    return (
        <>
            <Row>
                <Col span={24}>
                    <Row>
                        <Col span={24}>
                            <Table
                                className='sale-custom-table'
                                components={components}
                                bordered
                                size="small"
                                columns={columns as ColumnTypes}
                                pagination={false}
                                rowClassName={(record: any) => {
                                    if (record.type?.value === 'SR')
                                        return 'editable-row row-red'
                                    else if (record?.lastRow) {
                                        return 'editable-row sale-table-last-row'
                                    }
                                    return 'editable-row'
                                }}
                                dataSource={[...dataSource, {
                                    key: '9999',
                                    lastRow: 'true',
                                    type: {
                                        label: '',
                                        value: ''
                                    },
                                    name: {
                                        label: "",
                                        value: ""
                                    },
                                    stamp: {
                                        label: "",
                                        value: ""
                                    },
                                    unit: {
                                        label: "",
                                        value: ""
                                    },
                                    grwt: totalTableData[2].grwt,
                                    less: totalTableData[2].less,
                                    netwt: totalTableData[2].netwt,
                                    tunch: "",
                                    wstg: totalTableData[2].wstg,
                                    rate: "",
                                    lbr: totalTableData[2].lbr,
                                    pc: totalTableData[2].pc,
                                    on: {
                                        label: '',
                                        value: ''
                                    },
                                    fine: totalTableData[2].fine,
                                    total: totalTableData[2].total
                                }]}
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
                        </Col>

                        {/* <Col span={24}>
                            <table className='sale-table-total'>
                                <tbody>
                                    <tr>
                                        <td className={`add-row-btn-cell ${state.sidebarCollapse === true ? 'reduce-width' : ""}`}>
                                            <Button onClick={() => handleAdd()} type="primary" className='sale-table-btn' style={{ marginBottom: 16 }}>
                                                Add a row
                                            </Button>
                                        </td>
                                        <td className='type'></td>
                                        <td className='stamp'></td>
                                        <td className='unit'></td>
                                        <td className='pc'>{totalTableData[2].pc}</td>
                                        <td className='grwt'>{totalTableData[2].grwt}</td>
                                        <td className='less'>{totalTableData[2].less}</td>
                                        <td className='netwt'>{totalTableData[2].netwt}</td>
                                        <td className='tunch'></td>
                                        <td className='wstg'>{totalTableData[2].wstg}</td>
                                        <td className='rate'></td>
                                        <td className='lbr'>{totalTableData[2].lbr}</td>
                                        <td className='on'></td>
                                        <td className='fine'>{totalTableData[2].fine}</td>
                                        <td className='total'>{totalTableData[2].total}</td>
                                        <td className='actions'></td>
                                    </tr>
                                </tbody>
                            </table>
                        </Col> */}
                    </Row>
                    <br />
                    <br />
                    {/* <Row gutter={10}>
                        <Col span={13}></Col>
                        <Col span={11}>
                            <Table
                                className='sale-data-table'
                                bordered
                                dataSource={[{...totalTableData[0]},{...totalTableData[1]}]}
                                columns={columnOfTotal}
                                pagination={false}
                                showHeader={false}
                            />
                        </Col>
                    </Row> */}
                </Col>
            </Row>

            <AddInventoryForm
                onSuccessCallBack={() => {
                    setItemModal(false)
                    getInventories(setItems)
                }}
                modalType={"ADD"}
                isVisible={itemModal}
                onClose={() => setItemModal(false)}
                groups={[]}
            />

            <TypeSelectionModal
                open={typeModalOpen}
                initialData={typeModalData.value}
                successCallback={typeModalSuccessCallback}
                cancelCallback={typeModalCancelCallback}
            />

        </>
    )
}

export default SalesTable