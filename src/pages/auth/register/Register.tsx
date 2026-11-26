import { FC, useState } from "react";
import { DataProps } from "../../../utils/types";
import { LoginUrl } from "../../../utils/network";
import { useNavigate } from "react-router-dom";
import { axiosRequest } from "../../../utils/functions";
import { Form, Input, Button, InputNumber, Select } from "antd";
import { Link } from "react-router-dom";
import TextArea from "antd/lib/input/TextArea";

interface LoginDataProps {
    access: string;
}

const Register: FC = () => {
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate()

    const onSubmit = async (values: DataProps) => {
        console.log(values);

        //setLoading(true);
        const response = await axiosRequest<LoginDataProps>({
            method: "post",
            url: LoginUrl,
            payload: values,
            errorObject: {
                message: "Register Error",
            },
        });
        if (response) {
            navigate("/")
        }
        setLoading(false);
    };

    return (
        <>
            <div className="login">
                <div className="inner">
                    <div className="header">
                        <h3>Register</h3>
                    </div>
                    <Form layout="vertical" onFinish={onSubmit}>
                        <Form.Item
                            label="Name"
                            name="name"
                            rules={[{ required: true, message: "Please input your name!" }]}
                        >
                            <Input placeholder="Name" type="text" />
                        </Form.Item>

                        <Form.Item
                            label="Email"
                            name="email"
                            rules={[{ required: true, message: "Please input your email!" }]}
                        >
                            <Input placeholder="Email" type="email" />
                        </Form.Item>

                        <Form.Item
                            label="Phone"
                            name="phone"
                            rules={[{ required: true, message: "Please input your phone number!" },
                            {
                                pattern: /^\(?([0-9]{3})\)?[-. ]?([0-9]{3})[-. ]?([0-9]{4})$/,
                                message: "Invalid phone number",
                            }]}
                        >
                            <InputNumber placeholder="Phone number" style={{ width: "100%" }} />
                        </Form.Item>

                        <Form.Item
                            label="Role"
                            name="role"
                            rules={[{ required: true, message: "Please select your role" }]}
                        >
                            <Select
                                placeholder="Select role"
                                style={{ width: "100%" }}
                                options={[
                                    { value: 'admin', label: 'Admin' },
                                    { value: 'manager', label: 'Manager' },
                                    { value: 'account', label: 'Account' },
                                    { value: 'billing', label: 'Billing' },
                                    { value: 'sales', label: 'Sales' },
                                ]}
                            />
                        </Form.Item>

                        <Form.Item
                            label="Description"
                            name="description"
                            rules={[{ required: true, message: "Please describe your role" }]}
                        >
                            <TextArea rows={3} placeholder="Describe your role" maxLength={200} />
                        </Form.Item>

                        <Form.Item>
                            <Button className="btn-gold" htmlType="submit" type="primary" block loading={loading}>
                                Register
                            </Button>
                        </Form.Item>
                    </Form>
                    <Link className='new-user-link' to='/login'>Already registered?</Link>
                </div>
            </div>
        </>
    );
};

export default Register;
