import { Form, Input, Button, notification } from "antd"
import Modal from "antd/lib/modal/Modal"
import { FC, useState, useEffect } from "react"
import { axiosRequest } from "../../../utils/functions"
import { DataProps, FormModalProps, GroupProps, ModalDataGroup } from "../../../utils/types"
import { GroupUrl } from "../../../utils/network"

// const { Option } = Select

interface AddGroupFormProps extends FormModalProps {
    groups?: GroupProps[]
    initialData?: ModalDataGroup
    modalType?: String
}

const AddGroupForm: FC<AddGroupFormProps> = ({
    initialData,
    modalType,
    isVisible = false,
    onSuccessCallBack,
    onClose,
}) => {

    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    // const [groups, setGroup] = useState<GroupProps[]>([])

    const onSubmit = async (values: DataProps) => {
        setLoading(true)

        if (modalType === "ADD") {
            const response = await axiosRequest({
                method: "post",
                url: GroupUrl,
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
                url: `${GroupUrl}/${initialData?.id}`,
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

    // useEffect(() => {
    //     getGroups(setGroup)
    // }, [isVisible])

    return (
        <Modal
            title={modalType === "ADD" ? "Add Group" : "Edit Group"}
            open={isVisible}
            onCancel={() => {
                form.resetFields();
                onClose()
            }}
            footer={false}
            maskClosable={false}
            forceRender={true}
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

export default AddGroupForm