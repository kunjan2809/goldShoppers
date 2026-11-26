import { Form, Input, Button, notification, InputNumber, DatePicker, Select, Col, Radio, Row } from "antd"
import Modal from "antd/lib/modal/Modal"
import { FC, useState, useEffect } from "react"
import { axiosRequest, getGroups, parseNumberHandler } from "../../../utils/functions"
import { FormModalPropsCustomers, GroupOptions, GroupProps } from "../../../utils/types"
import { CustomerUrl } from "../../../utils/network"
import TextArea from "antd/lib/input/TextArea"

interface OpenSelectBoxProps {
    group_name: boolean
}

const AddCustomerForm: FC<FormModalPropsCustomers> = ({
    initialData,
    modalType,
    isVisible = false,
    onSuccessCallBack,
    onClose
}) => {

    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [groups, setGroup] = useState<GroupProps[]>([])
    const [groupOptions, setGroupOptions] = useState<GroupOptions[]>()
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        group_name: false
    });

    const dateFormat = 'YYYY-MM-DD';

    const onSubmit = async (values: any) => {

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

        setLoading(true)

        if (modalType === "ADD") {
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
                    description: "Customer added successfully"
                })
                onSuccessCallBack()
                form.resetFields()
            }
        }

        else if (modalType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${CustomerUrl}/${initialData?.CustomerId}`,
                hasAuth: true,
                payload: formattedValues
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Customer data edited successfully"
                })
                onSuccessCallBack()
                form.resetFields()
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


    //Effects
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
        getGroups(setGroup)
    }, [isVisible])

    return (
        <Modal
            title={modalType === "ADD" ? "Add Customer" : "Edit Customer"}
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

                <h3><b>OPENING BALANCE AMOUNT</b></h3>
                <Row>
                    <Col span={12}>
                        <Form.Item
                            label="Gold fine"
                            name="gold_fine_amount"
                        >
                            <Input placeholder="Gold Fine" type="number" onKeyPress={parseNumberHandler} />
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
                            <Input placeholder="Silver Fine" type="number" onKeyPress={parseNumberHandler} />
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
                            <Input type="number" placeholder="Amount" onKeyPress={parseNumberHandler} />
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
        </Modal >
    )
}

export default AddCustomerForm