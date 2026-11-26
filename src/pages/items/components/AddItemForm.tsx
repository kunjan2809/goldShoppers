import { Form, Input, Select, Button, notification, Radio, Row, Col } from "antd"
import Modal from "antd/lib/modal/Modal"
import { FC, useState, useEffect } from "react"
import { axiosRequest, getItemGroups, parseNumberHandler } from "../../../utils/functions"
import { DataProps, FormModalProps, GroupOptions, GroupProps, ModalDataItem } from "../../../utils/types"
import { InventoryUrl } from "../../../utils/network"
// import ImageHolder from "../../../assets/imageHolder.png"

interface AddInventoryFormProps extends FormModalProps {
    groups?: GroupProps[]
    initialData?: ModalDataItem
    modalType?: String
}

interface OpenSelectBoxProps {
    group_id: boolean
    units: boolean
    labour_upon: boolean
    stock_method: boolean
}

const AddInventoryForm: FC<AddInventoryFormProps> = ({
    initialData,
    modalType,
    isVisible = false,
    onSuccessCallBack,
    onClose,
}) => {

    //Form data states
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    //const [imageUrl, setImageUrl] = useState<string | null>()
    const [groups, setGroup] = useState<GroupProps[]>([])
    //const fileSelect = useRef<HTMLInputElement>(null)
    const [groupOptions, setGroupOptions] = useState<GroupOptions[]>()
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        group_id: false,
        units: false,
        labour_upon: false,
        stock_method: false
    });

    //Functionalities
    const onSubmit = async (values: DataProps) => {

        setLoading(true)
        // if (imageUrl) {
        //     values = { ...values, photo: imageUrl }
        // }

        let formattedValues = { ...values }
        if (values.opening_balance_total_amount_choice == null) {
            formattedValues = { ...formattedValues, opening_balance_total_amount_choice: "null" }
        }
        if (values.silver_fine_choice == null) {
            formattedValues = { ...formattedValues, silver_fine_choice: "null" }
        }
        if (values.gold_fine_choice == null) {
            formattedValues = { ...formattedValues, gold_fine_choice: "null" }
        }


        if (modalType === "ADD") {
            const response = await axiosRequest({
                method: "post",
                url: InventoryUrl,
                hasAuth: true,
                payload: formattedValues
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Inventory Item created successfully"
                })
                onSuccessCallBack()
                form.resetFields()
                //setImageUrl(null)
            }
        }
        else if (modalType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${InventoryUrl}/${initialData?.id}`,
                hasAuth: true,
                payload: formattedValues
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Inventory Item edited successfully"
                })
                onSuccessCallBack()
                form.resetFields()
                //setImageUrl(null)
            }
        }
    }

    // const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    //     if (e.target.files) {
    //         const formItem = new FormData()
    //         formItem.append("file", e.target.files[0])
    //         formItem.append("upload_preset", "inventory_app")
    //         formItem.append("tags", "inventory_app")

    //         setLoading(true)

    //         const response = await axiosRequest<{ url: string }>({
    //             method: "post",
    //             url: CloudinaryUrl,
    //             payload: formItem
    //         })
    //         setLoading(false)
    //         if (response) {
    //             setImageUrl(response.data.url)
    //         }
    //     }
    // }

    //Select options - Unit, Labour upon
    const unitOptions = [
        {
            value: "Gm",
            label: "Gm"
        },
        {
            value: "Kg",
            label: "Kg"
        },
        {
            value: "Pc",
            label: "Pc"
        },
        {
            value: "Carat",
            label: "Carat"
        },
        {
            value: "Ratti",
            label: "Ratti"
        },
        {
            value: "Cent",
            label: "Cent"
        }
    ]

    const labourUponOptions = [
        {
            value: "Wt",
            label: "Wt"
        },
        {
            value: "Rs",
            label: "Rs"
        },
        {
            value: "%",
            label: "%"
        },
        {
            value: "M%",
            label: "M%"
        },
        {
            value: "Tot%",
            label: "Tot%"
        },
        {
            value: "Gm",
            label: "Gm"
        }
    ]

    const stockMethodOptions = [
        {
            value: "default",
            label: "Default"
        },
        {
            value: "itemwise",
            label: "Item Wise"
        }
    ]

    //Handle select options
    const onSelectFocus = (e: any) => {
        e.target?.id && setOpenSelectBox(old => {
            return { ...old, [e.target.id]: true }
        })
    }

    const onSelectBlur = (e: any) => {
        e.target?.id && setOpenSelectBox(old => {
            return { ...old, [e.target.id]: false }
        })
    }

    const onSelectChange = (type: string) => {
        setOpenSelectBox(old => {
            return { ...old, [type]: false }
        })
    }

    const onSelectKeyDown = (e: any) => {
        let target: 'group_id' | 'units' | 'labour_upon' | 'stock_method' = e.target?.id;
        if ((e.key === "Enter" || e.key === "ArrowDown") && openSelectBox[`${target}`] === false) {
            onSelectFocus(e);
        }
    }

    // Effects
    useEffect(() => {
        let opt: GroupOptions[] = groups.map((item, index) => {
            return {
                value: item.id,
                label: item.name
            }
        })
        setGroupOptions(opt)
    }, [groups])

    useEffect(() => {
        form.setFieldsValue(initialData)
    }, [initialData, form])

    useEffect(() => {
        getItemGroups(setGroup)
    }, [isVisible])

    return (
        <Modal
            title={modalType === "ADD" ? "Add Item" : "Edit Item"}
            open={isVisible}
            onCancel={() => {
                form.resetFields();
                onClose()
            }}
            footer={false}
            forceRender={true}
        >
            <Form
                layout="vertical"
                onFinish={onSubmit}
                form={form}
            // labelCol={{ span: 6 }}
            // wrapperCol={{ span: 12 }}
            >

                {/* <Form.Item
                    label="Item Photo"
                >
                    <div
                        className="imageView"
                        onClick={() => !loading && fileSelect.current?.click()}
                        style={{
                            backgroundImage: `url(${imageUrl ? imageUrl : ImageHolder})`
                        }}
                    />
                    <input
                        type="file"
                        style={{ display: "none" }}
                        ref={fileSelect}
                        onChange={handleFileChange} />
                </Form.Item> */}

                <Form.Item
                    label="Name"
                    name="name"
                    rules={[{
                        required: true,
                        message: 'Please input group name!'
                    }]}
                >
                    <Input placeholder="Item name" />
                </Form.Item>
                {/* </Col> */}
                {/* <Form.Item
                    label="Count"
                    name="total"
                    rules={[{
                        required: true,
                        message: 'Please input item count!'
                    }]}
                >
                    <Input placeholder="Item count" type="number" min={1} />
                </Form.Item> */}
                {/* <Col span={6}> */}
                <Form.Item
                    label="Group/Category"
                    name="group_id"
                    rules={[{
                        required: true,
                        message: 'Item group'
                    }]}
                >
                    <Select
                        showSearch
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        placeholder="Select group"
                        optionFilterProp="children"
                        onChange={() => onSelectChange("group_id")}
                        onFocus={onSelectFocus}
                        onBlur={onSelectBlur}
                        onKeyDown={onSelectKeyDown}
                        open={openSelectBox.group_id}
                        options={groupOptions}
                    />
                </Form.Item>

                <Form.Item
                    label="Prefix"
                    name="item_prefix_code"
                    rules={[{
                        required: true,
                        message: 'Please input Item prefix'
                    }]}
                >
                    <Input placeholder="Item prefix" />
                </Form.Item>

                <Form.Item
                    label="Unit"
                    name="units"
                    rules={[{
                        required: true,
                        message: 'Please select unit'
                    }]}
                >
                    <Select
                        showSearch
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        placeholder="Select unit"
                        optionFilterProp="children"
                        onChange={() => onSelectChange("units")}
                        onFocus={onSelectFocus}
                        onBlur={onSelectBlur}
                        onKeyDown={onSelectKeyDown}
                        open={openSelectBox.units}
                        options={unitOptions}
                    />
                </Form.Item>

                <Form.Item
                    label="Labour upon"
                    name="labour_upon"
                    rules={[{
                        required: true,
                        message: 'Please select Labour upon'
                    }]}
                >
                    <Select
                        showSearch
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        placeholder="Select Labour upon"
                        optionFilterProp="children"
                        onChange={() => onSelectChange("labour_upon")}
                        onFocus={onSelectFocus}
                        onBlur={onSelectBlur}
                        onKeyDown={onSelectKeyDown}
                        open={openSelectBox.labour_upon}
                        options={labourUponOptions}
                    />
                </Form.Item>

                <Form.Item
                    label="Stock method"
                    name="stock_method"
                    rules={[{
                        required: true,
                        message: 'Please select stock method'
                    }]}
                >
                    <Select
                        showSearch
                        filterOption={(input: any, option: any) =>
                            (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                        }
                        placeholder="Select stock method"
                        optionFilterProp="children"
                        onChange={() => onSelectChange("stock_method")}
                        onFocus={onSelectFocus}
                        onBlur={onSelectBlur}
                        onKeyDown={onSelectKeyDown}
                        open={openSelectBox.stock_method}
                        options={stockMethodOptions}
                    />
                </Form.Item>

                <Form.Item
                    label="Individual Price ($)"
                    name="price"
                >
                    <Input placeholder="Item price" type="number" />
                </Form.Item>

                <h3><b>OPENING BALANCE AMOUNT</b></h3>
                <Row>
                    <Col span={12}>
                        <Form.Item
                            label="Gold fine"
                            name="gold_fine_amount"
                        >
                            <Input
                                placeholder="Gold Fine"
                                type="number"
                                onKeyPress={parseNumberHandler}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label=" "
                            name="gold_fine_choice"
                        >
                            <Radio.Group className="radio-btn">
                                <Radio value="Dr">Dr</Radio>
                                <Radio value="Cr">Cr</Radio>
                            </Radio.Group>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="Silver fine"
                            name="silver_fine_amount"
                        >
                            <Input
                                placeholder="Silver Fine"
                                type="number"
                                onKeyPress={parseNumberHandler}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label=" "
                            name="silver_fine_choice"
                        >
                            <Radio.Group className="radio-btn">
                                <Radio value="Dr">Dr</Radio>
                                <Radio value="Cr">Cr</Radio>
                            </Radio.Group>
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label="Amount"
                            name="opening_balance_total_amount"
                        >
                            <Input
                                placeholder="Amount"
                                type="number"
                                onKeyPress={parseNumberHandler}
                            />
                        </Form.Item>
                    </Col>
                    <Col span={12}>
                        <Form.Item
                            label=" "
                            name="opening_balance_total_amount_choice"
                        >
                            <Radio.Group className="radio-btn">
                                <Radio value="Dr">Dr</Radio>
                                <Radio value="Cr">Cr</Radio>
                            </Radio.Group>
                        </Form.Item>
                    </Col>
                </Row>
                <Form.Item className="form-control">
                    <Button className="cancel-btn" onClick={() => { form.resetFields(); onClose() }}>Cancel</Button>
                    <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
                </Form.Item>

            </Form >
        </Modal>
    )
}

export default AddInventoryForm