import { Form, Input, Select, Button, notification } from "antd"
import Modal from "antd/lib/modal/Modal"
import { FC, useState, useEffect } from "react"
import { axiosRequest, getItemGroups } from "../../../utils/functions"
import { DataProps, FormModalProps, ItemGroupProps, ModalDataGroup } from "../../../utils/types"
import { ItemGroupUrl } from "../../../utils/network"

const { Option } = Select

interface AddItemGroupFormProps extends FormModalProps {
    groups?: ItemGroupProps[]
    initialData?: ModalDataGroup
    modalType?: String
}

const AddItemGroupForm: FC<AddItemGroupFormProps> = ({
    initialData,
    modalType,
    isVisible = false,
    onSuccessCallBack,
    onClose,
}) => {

    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    const [groups, setGroup] = useState<ItemGroupProps[]>([])

    const onSubmit = async (values: DataProps) => {
        setLoading(true)

        if (modalType === "ADD") {
            const response = await axiosRequest({
                method: "post",
                url: ItemGroupUrl,
                hasAuth: true,
                payload: values
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Group created successfully"
                })
                onSuccessCallBack()
                form.resetFields()
            }
        }
        else if (modalType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${ItemGroupUrl}/${initialData?.id}`,
                hasAuth: true,
                payload: values
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Group edited successfully"
                })
                onSuccessCallBack()
                form.resetFields()
            }
        }
    }

    useEffect(() => {
        form.setFieldsValue(initialData)
    }, [initialData, form])

    useEffect(() => {
        getItemGroups(setGroup)
    }, [isVisible])

    return (
        <Modal
            forceRender={true}
            title={modalType === "ADD" ? "Add Group(Items)" : "Edit Group(Items)"}
            open={isVisible}
            onCancel={() => {
                form.resetFields();
                onClose()
            }}
            footer={false}
        >
            <Form layout="vertical" onFinish={onSubmit} form={form}>
                <Form.Item
                    label="Name"
                    name="name"
                    rules={[{
                        required: true,
                        message: 'Please input group name!'
                    }]}
                >
                    <Input placeholder="Group name" />
                </Form.Item>
                <Form.Item className="form-control">
                    <Button className="cancel-btn" onClick={() => { form.resetFields(); onClose() }}>Cancel</Button>
                    <Button htmlType="submit" className="btn-gold" type="primary" loading={loading}>Submit</Button>
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default AddItemGroupForm