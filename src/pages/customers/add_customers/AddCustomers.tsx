import { Form, Input, Button, notification, Select, Radio, DatePicker, InputNumber, Row, Col } from "antd"
import TextArea from "antd/lib/input/TextArea"
import moment from "moment"
import { FC, useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { DownArrow } from "../../../assets/svgs/svgs"
import { axiosRequest, getGroups, parseNumberHandler } from "../../../utils/functions"
import { CustomerUrl } from "../../../utils/network"
import { GroupOptions, GroupProps } from "../../../utils/types"


interface OpenSelectBoxProps {
    group_name: boolean
}

const AddCustomer: FC = () => {

    //Form states
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    const [groups, setGroup] = useState<GroupProps[]>([])
    const [groupOptions, setGroupOptions] = useState<GroupOptions[]>()
    const [formData, setFormData] = useState<any>({});
    const [formType, setFormType] = useState<String>("ADD");
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        group_name: false
    });

    //const [imageUrl, setImageUrl] = useState<string | null>()
    //const fileSelect = useRef<HTMLInputElement>(null)

    //Navigation and location data
    const navigate = useNavigate()
    const { state } = useLocation();
    const dateFormat = 'YYYY-MM-DD';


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
            let date = state.dob ? moment(state.dob) : null
            setFormData({ ...state, dob: date })
            setFormType("UPDATE")
        }
    }, [state, form])

    useEffect(() => {
        form.setFieldsValue(formData)
        getGroups(setGroup)
    }, [formData])


    // Submit functionalities
    const onSubmit = async (values: any) => {
        setLoading(true)

        //Parsing form values
        let formattedValues = { ...values }
        if (values.dob) {
            formattedValues = { ...formattedValues, dob: values.dob?.format(dateFormat) }
        }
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
                url: CustomerUrl,
                hasAuth: true,
                payload: formattedValues
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Inventory Item created successfully"
                })
                form.resetFields()
                navigate("/customers")
            }
        }
        else if (formType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${CustomerUrl}/${state?.CustomerId}`,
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
                navigate("/customers")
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
        let target: 'group_name' = e.target?.id;
        if ((e.key === "Enter" || e.key === "ArrowDown") && openSelectBox[`${target}`] === false) {
            onSelectFocus(e);
        }
    }


    return (
        <div className="card">
            <div className="card-top">
                <Link to="/customers"><Button className="backarrow" type='primary'><DownArrow /></Button></Link>
            </div>
            <div>
                <h3><b>{formType === "ADD" ? "Add Customer" : "Edit Customer"}</b></h3>
            </div>
            <Form
                layout="horizontal"
                onFinish={onSubmit}
                form={form}
                labelCol={{ span: 6 }}
                wrapperCol={{ span: 12 }}
            >
                <Row>
                    <Col span={12}>
                        <Form.Item
                            label="Group"
                            name="group_name"
                            rules={[{ required: true, message: "Please select your group" }]}
                        >
                            <Select
                                showSearch
                                filterOption={(input: any, option: any) =>
                                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                                }
                                placeholder="Select group"
                                optionFilterProp="children"
                                onChange={() => onSelectChange("group_name")}
                                onFocus={onSelectFocus}
                                onBlur={onSelectBlur}
                                onKeyDown={onSelectKeyDown}
                                open={openSelectBox.group_name}
                                options={groupOptions}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Name"
                            name="name"
                            rules={[{
                                required: true,
                                message: 'Please enter a shop name!'
                            }]}
                        >
                            <Input placeholder="Name" type="text" />
                        </Form.Item>

                        <Form.Item
                            label="Contact No."
                            name="contactno"
                            rules={[{ required: true, message: "Please input your contact number!" },
                            {
                                pattern: /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/,
                                message: "Invalid contact number",
                            }]}
                        >
                            <InputNumber
                                placeholder="Contact number"
                                style={{ width: "100%" }}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Alternate Contact No."
                            name="alternate_contact"
                            rules={[{
                                pattern: /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/,
                                message: "Invalid contact number",
                            }]}
                        >
                            <InputNumber placeholder="Alternate contact number" style={{ width: "100%" }} />
                        </Form.Item>

                        <Form.Item
                            label="Date of birth"
                            name="dob"
                        >
                            <DatePicker format={dateFormat} style={{ width: "100%" }} />
                        </Form.Item>

                        <Form.Item
                            label="Address"
                            name="address"
                            rules={[{ required: true, message: "Please give your address" }]}
                        >
                            <TextArea rows={3} placeholder="Enter your address" maxLength={200} />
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
                                    <Input placeholder="Gold Fine" type="number" onKeyPress={parseNumberHandler} />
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
                                    <Input placeholder="Silver Fine" type="number" onKeyPress={parseNumberHandler} />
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
                                    <Input type="number" placeholder="Amount" onKeyPress={parseNumberHandler} />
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

                        <Form.Item className="form-control">
                            <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>
        </div >
    )
}


export default AddCustomer