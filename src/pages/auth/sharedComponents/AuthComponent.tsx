import {FC} from 'react'
import {Form, Input, Button} from 'antd'
import {Link} from "react-router-dom"
import { DataProps } from '../../../utils/types'

interface AuthComponentProps {
    titleText?: string
    isPassword?: boolean
    bottonText?: string
    linkText?: string
    linkPath?: string
    onSubmit: (values: DataProps) => void
    loading?: boolean
    isUpdatePassword?: boolean
}

const AuthComponent: FC<AuthComponentProps> = ({
    titleText = "Sign In",
    isPassword = true,
    bottonText = "Login",
    linkText = "New User?",
    linkPath = "/check-user",
    onSubmit,
    loading = false,
    isUpdatePassword = false
}) => {

    return <div className="login">
        <div className="inner">
            <div className="header">
                <h3>{titleText}</h3>
            </div>

            <Form layout="vertical" onFinish={onSubmit}>
                {
                    !isUpdatePassword && <Form.Item 
                        label="Username"
                        name="fullname"
                        rules={[{ required: true, message: 'Please input your email!' }]}
                        >
                        <Input placeholder="Username" type="text" />
                    </Form.Item>
                }
                {isPassword && <Form.Item 
                    label="Password"
                    name="password"
                    rules={[{ required: true, message: 'Please input your password!' }]}
                    >
                    <Input placeholder="Password" type="password" />
                </Form.Item>}
                {isUpdatePassword && <Form.Item 
                    label="Confirm Password"
                    name="cpassword"
                    rules={[{ required: true, message: 'Please input your password confirmation!' }]}
                    >
                    <Input placeholder="Confirm Password" type="password" />
                </Form.Item>}
                <Form.Item>
                    <Button htmlType="submit" type="primary" block className="btn-gold-login" loading={loading}>{bottonText}</Button>
                </Form.Item>
            </Form>
            <Link className='new-user-link' to={linkPath}>{linkText}</Link>
        </div>
    </div>
}

export default AuthComponent