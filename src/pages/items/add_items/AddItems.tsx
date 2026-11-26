import { Form, Input, Button, notification, Select, Radio, Row, Col } from "antd"
import { FC, useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { DownArrow } from "../../../assets/svgs/svgs"
import { axiosRequest, getItemGroups, parseNumberHandler } from "../../../utils/functions"
import { InventoryUrl } from "../../../utils/network"
import { GroupOptions, GroupProps } from "../../../utils/types"

interface OpenSelectBoxProps {
    group_id: boolean
    units: boolean
    labour_upon: boolean
    stock_method: boolean
}

const AddItem: FC = () => {

    //Form states
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    const [groups, setGroup] = useState<GroupProps[]>([])
    const [groupOptions, setGroupOptions] = useState<GroupOptions[]>()
    const [formData, setFormData] = useState({});
    const [formType, setFormType] = useState<String>("ADD");
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        group_id: false,
        units: false,
        labour_upon: false,
        stock_method: false
    });

    //const [imageUrl, setImageUrl] = useState<string | null>()
    //const fileSelect = useRef<HTMLInputElement>(null)

    //Navigation and location data
    const navigate = useNavigate()
    const { state } = useLocation();

    //Options - Unit, Labour upon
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

    //Calculate
    // const calculateTotal = () => {
    //     let gold = Number(form.getFieldValue("gold_fine_amount") ?? 0)
    //     let silver = Number(form.getFieldValue("silver_fine_amount") ?? 0)
    //     let total = gold + silver
    //     form.setFieldValue("opening_balance_total_amount", total)
    // }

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
        if (state) {
            let data = state
            setFormData(data)
            setFormType("UPDATE")
        }
    }, [state, form])

    useEffect(() => {
        form.setFieldsValue(formData)
        getItemGroups(setGroup)
    }, [formData])


    // Submit functionalities
    const onSubmit = async (values: any) => {
        setLoading(true)
        // if (imageUrl) {
        //     values = { ...values, photo: imageUrl }
        // }

        //Parsing form values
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

        //API calls
        if (formType === "ADD") {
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
                //setImageUrl(null)
                form.resetFields()
                navigate("/items")
            }
        }
        else if (formType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${InventoryUrl}/${state?.id}`,
                hasAuth: true,
                payload: formattedValues
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Inventory Item edited successfully"
                })
                //setImageUrl(null)
                form.resetFields()
                navigate("/items")
            }
        }
    }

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

    return (
        <div className="card">
            <div className="card-top">
                <Link to="/items"><Button className="backarrow" type='primary'><DownArrow /></Button></Link>
            </div>
            <div>
                <h3><b> {formType === "ADD" ? "Add Item" : "Edit Item"}</b></h3>
            </div>
            <Form
                layout="horizontal"
                onFinish={onSubmit}
                form={form}
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 12 }}
            >
                <Row gutter={16}>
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
                    <Col span={12}>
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
                    </Col>

                    <Col span={10}>
                        <Row gutter={16}>
                            <Col span={24}>
                                <h3><b>OPENING BALANCE AMOUNT</b></h3>
                            </Col>
                        </Row>

                        <Row gutter={13}>
                            <Col span={18}>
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
                            <Col span={6}>
                                <Form.Item
                                    name="gold_fine_choice"
                                >
                                    <Radio.Group className="radio-btn">
                                        <Radio value="Dr">Dr</Radio>
                                        <Radio value="Cr">Cr</Radio>
                                    </Radio.Group>
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={13}>
                            <Col span={18}>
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
                            <Col span={6}>
                                <Form.Item
                                    name="silver_fine_choice"
                                >
                                    <Radio.Group className="radio-btn">
                                        <Radio value="Dr">Dr</Radio>
                                        <Radio value="Cr">Cr</Radio>
                                    </Radio.Group>
                                </Form.Item>
                            </Col>
                        </Row>

                        <Row gutter={13}>
                            <Col span={18}>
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
                            <Col span={6}>
                                <Form.Item
                                    name="opening_balance_total_amount_choice"
                                >
                                    <Radio.Group className="radio-btn">
                                        <Radio value="Dr">Dr</Radio>
                                        <Radio value="Cr">Cr</Radio>
                                    </Radio.Group>
                                </Form.Item>
                            </Col>
                        </Row>

                        <Col span={24}>
                            <Form.Item className="form-control">
                                <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
                            </Form.Item>
                        </Col>
                    </Col>

                </Row>
            </Form >
        </div >
    )
}


export default AddItem