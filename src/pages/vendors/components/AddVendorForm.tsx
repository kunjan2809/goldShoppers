import { Form, Input, Button, notification, InputNumber } from "antd"
import Modal from "antd/lib/modal/Modal"
import { FC, useState, useEffect } from "react"
import { axiosRequest } from "../../../utils/functions"
import { DataProps, FormModalPropsVendors } from "../../../utils/types"
import { ShopUrl } from "../../../utils/network"
import TextArea from "antd/lib/input/TextArea"

const AddVendorsForm: FC<FormModalPropsVendors> = ({
    initialData,
    modalType,
    isVisible = false,
    onSuccessCallBack,
    onClose
}) => {

    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)

    const onSubmit = async (values: DataProps) => {
        setLoading(true)
        if (!values.email)
            values = { ...values, email: null }

        if (modalType === "ADD") {
            const response = await axiosRequest({
                method: "post",
                url: ShopUrl,
                hasAuth: true,
                payload: values
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Shop added successfully"
                })
                onSuccessCallBack()
                form.resetFields()
            }
        }

        else if (modalType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${ShopUrl}/${initialData?.userId}`,
                hasAuth: true,
                payload: values
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Shop edited successfully"
                })
                onSuccessCallBack()
                form.resetFields()
            }
        }
    }

    useEffect(() => {
        form.setFieldsValue(initialData)
    }, [initialData, form])

    return (
        <Modal
            title={modalType === "ADD" ? "Add Vendor" : "Edit Vendor"}
            open={isVisible}
            onCancel={() => {
                form.resetFields();
                onClose()
            }}
            footer={false}
            forceRender={true}
        >
            <Form layout="vertical" onFinish={onSubmit} form={form}>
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
                    label="Phone"
                    name="contactno"
                    rules={[{ required: true, message: "Please input your phone number!" },
                    {
                        pattern: /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/,
                        message: "Invalid phone number",
                    }]}
                >
                    <InputNumber placeholder="Phone number" style={{ width: "100%" }} />
                </Form.Item>

                <Form.Item
                    label="Email"
                    name="email"
                >
                    <Input placeholder="Email" type="email" />
                </Form.Item>

                <Form.Item
                    label="Address"
                    name="address"
                    rules={[{ required: true, message: "Please give your address" }]}
                >
                    <TextArea rows={3} placeholder="Enter your address" maxLength={200} />
                </Form.Item>

                <Form.Item className="form-control">
                    <Button className="cancel-btn" onClick={() => { form.resetFields(); onClose() }}>Cancel</Button>
                    <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default AddVendorsForm