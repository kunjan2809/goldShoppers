import { Form, Input, Select, Button, notification, InputNumber } from "antd"
import Modal from "antd/lib/modal/Modal"
import { FC, useState, useEffect } from "react"
import { axiosRequest, getRoles } from "../../../utils/functions"
import { DataProps, FormModalPropsUsers, roleType } from "../../../utils/types"
import { CreateUserUrl, UsersUrl } from "../../../utils/network"
import TextArea from "antd/lib/input/TextArea"


interface OpenSelectBoxProps {
    role: boolean
}

const AddUserForm: FC<FormModalPropsUsers> = ({
    initialData,
    modalType,
    isVisible = false,
    onSuccessCallBack,
    onClose
}) => {

    //States
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    const [roles, setRoles] = useState<roleType[]>([])
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        role: false
    });


    const roleOptions = roles.map((item) => {
        return {
            value: item.name,
            label: item.name
        }
    })

    // Submit functionalities
    const onSubmit = async (values: DataProps) => {
        setLoading(true)
        if (!values.email)
            values = { ...values, email: null }
        if (modalType === "ADD") {
            const response = await axiosRequest({
                method: "post",
                url: CreateUserUrl,
                hasAuth: true,
                payload: values
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "User added successfully"
                })
                onSuccessCallBack()
                form.resetFields()
            }
        }

        else if (modalType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${UsersUrl}/${initialData?.userId}`,
                hasAuth: true,
                payload: values
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "User edited successfully"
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
        let target: 'role' = e.target?.id;
        if ((e.key === "Enter" || e.key === "ArrowDown") && openSelectBox[`${target}`] === false) {
            onSelectFocus(e);
        }
    }

    useEffect(() => {
        form.setFieldsValue(initialData)
        getRoles(setRoles)
    }, [initialData, form])

    return (
        <>
            <Modal
                title={modalType === "ADD" ? "Add User" : "Edit User"}
                open={isVisible}
                onCancel={() => {
                    form.resetFields();
                    setRoles([])
                    onClose()
                }}
                footer={false}
            >
                <Form layout="vertical" onFinish={onSubmit} form={form}>

                    <Form.Item
                        label="Name"
                        name="fullname"
                        rules={[{
                            required: true,
                            message: 'Please input your name!'
                        }]}
                    >
                        <Input placeholder="Name" type="text" />
                    </Form.Item>

                    <Form.Item
                        label="Contact No."
                        name="contact_no"
                        rules={[{ required: true, message: "Please input your contact number!" },
                        {
                            pattern: /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/,
                            message: "Invalid contact number",
                        }]}
                    >
                        <InputNumber placeholder="Contact number" style={{ width: "100%" }} />
                    </Form.Item>

                    <Form.Item
                        label="Email"
                        name="email"
                    >
                        <Input placeholder="Email" type="email" />
                    </Form.Item>
                    <Form.Item
                        label="Role"
                        name="role"
                        rules={[{ required: true, message: "Please select your role" }]}
                    >
                        <Select
                            style={{ width: "100%" }}
                            showSearch
                            filterOption={(input: any, option: any) =>
                                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                            }
                            placeholder="Select role"
                            optionFilterProp="children"
                            onChange={() => onSelectChange("role")}
                            onFocus={onSelectFocus}
                            onBlur={onSelectBlur}
                            onKeyDown={onSelectKeyDown}
                            open={openSelectBox.role}
                            options={roleOptions}
                        />
                    </Form.Item>

                    {modalType === "ADD" &&
                        <><Form.Item
                            label="Password"
                            name="password"
                            rules={[{ required: true, message: 'Please input your password!' }]}
                        >
                            <Input placeholder="Password" type="password" />
                        </Form.Item>

                            <Form.Item
                                label="Confirm Password"
                                name="cpassword"
                                dependencies={['password']}
                                rules={[{ required: true, message: 'Please input your password confirmation!' },
                                ({ getFieldValue }) => ({
                                    validator(_, value) {
                                        if (!value || getFieldValue('password') === value) {
                                            return Promise.resolve();
                                        }
                                        return Promise.reject(new Error('The two passwords that you entered do not match!'));
                                    },
                                })]}
                            >
                                <Input placeholder="Confirm Password" type="password" />
                            </Form.Item></>
                    }

                    <Form.Item
                        label="Decription"
                        name="description"
                        rules={[{ required: true, message: "Please give your role description" }]}
                    >
                        <TextArea rows={3} placeholder="Enter your role description" maxLength={200} />
                    </Form.Item>

                    <Form.Item className="form-control">
                        <Button className="cancel-btn" onClick={() => { form.resetFields(); onClose() }}>Cancel</Button>
                        <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
                    </Form.Item>
                </Form>
            </Modal>

        </>
    )
}

export default AddUserForm