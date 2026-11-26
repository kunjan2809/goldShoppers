import { Form, Input, Button, notification, Select, Radio, DatePicker, InputNumber, Row, Col } from "antd"
import TextArea from "antd/lib/input/TextArea"
import moment from "moment"
import { FC, useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { DownArrow } from "../../../assets/svgs/svgs"
import { axiosRequest, getGroups, getRoles, parseNumberHandler } from "../../../utils/functions"
import { CreateUserUrl, CustomerUrl, UsersUrl } from "../../../utils/network"
import { GroupOptions, GroupProps, roleType } from "../../../utils/types"


interface OpenSelectBoxProps {
    role: boolean
}

const AddUser: FC = () => {

    //Form states
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState<any>({});
    const [formType, setFormType] = useState<String>("ADD");
    const [roles, setRoles] = useState<roleType[]>([])
    const [openSelectBox, setOpenSelectBox] = useState<OpenSelectBoxProps>({
        role: false
    });

    //Navigation and location data
    const navigate = useNavigate()
    const { state } = useLocation();
    const dateFormat = 'YYYY-MM-DD';

    //Role options
    const roleOptions = roles.map((item) => {
        return {
            value: item.name,
            label: item.name
        }
    })

    // Effects
    useEffect(() => {
        if (state) {
            setFormData({ ...state })
            setFormType("UPDATE")
        }
    }, [state, form])

    useEffect(() => {
        form.setFieldsValue(formData)
        getRoles(setRoles)
    }, [formData])


    // Submit functionalities
    const onSubmit = async (values: any) => {
        setLoading(true)

        if (!values.email)
            values = { ...values, email: null }

        //API calls
        if (formType === "ADD") {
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
                form.resetFields()
                navigate("/users")
            }
        }
        else if (formType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${UsersUrl}/${state?.userId}`,
                hasAuth: true,
                payload: values
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "User edited successfully"
                })
                form.resetFields()
                navigate("/users")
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


    return (
        <div className="card">
            <div className="card-top">
                <Link to="/users"><Button className="backarrow" type='primary'><DownArrow /></Button></Link>
            </div>
            <div>
                <h3><b>{formType === "ADD" ? "Add User" : "Edit User"}</b></h3>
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
                    </Col>

                    <Col span={12}>
                        {formType === "ADD" &&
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

                    </Col>
                </Row>

                <Form.Item className="form-control">
                    <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
                </Form.Item>
            </Form>
        </div >
    )
}


export default AddUser