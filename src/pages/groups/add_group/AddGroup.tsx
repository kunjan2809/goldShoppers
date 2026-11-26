import { Form, Input, Button, notification } from "antd"
import moment from "moment"
import { FC, useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { DownArrow } from "../../../assets/svgs/svgs"
import { axiosRequest } from "../../../utils/functions"
import { GroupOptions, GroupProps } from "../../../utils/types"
import { GroupUrl } from "../../../utils/network"

const AddCustomer: FC = () => {

    //Form states
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false)
    const [groups, setGroup] = useState<GroupProps[]>([])
    const [groupOptions, setGroupOptions] = useState<GroupOptions[]>()
    const [formData, setFormData] = useState<any>({});
    const [formType, setFormType] = useState<String>("ADD");
    //const [imageUrl, setImageUrl] = useState<string | null>()
    //const fileSelect = useRef<HTMLInputElement>(null)
    // const dateFormat = 'YYYY-MM-DD';

    //Navigation and location data
    const navigate = useNavigate()
    const { state } = useLocation();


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
        // getGroups(setGroup)
    }, [formData])


    // Submit functionalities
    const onSubmit = async (values: any) => {
        setLoading(true)
        let formattedValues = { ...values }
        if (values.dob) {
            formattedValues = { ...values }
        }

        if (formType === "ADD") {
            const response = await axiosRequest({
                method: "post",
                url: GroupUrl,
                hasAuth: true,
                payload: formattedValues
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Group created successfully"
                })
                form.resetFields()
                navigate("/groups")
            }
        }
        else if (formType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${GroupUrl}/${state?.id}`,
                hasAuth: true,
                payload: formattedValues
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Group edited successfully"
                })
                //setImageUrl(null)
                form.resetFields()
                navigate("/groups")
            }
        }
    }

    return (
        <div className="card">
            <div className="card-top">
                <Link to="/groups"><Button className="backarrow" type='primary'><DownArrow /></Button></Link>
            </div>
            <div>
                <h3>{formType === "ADD" ? "Add Group" : "Edit Group"}</h3>
            </div>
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
                    <Button htmlType="submit" className="btn-gold" type="primary" loading={loading}>Submit</Button>
                </Form.Item>
            </Form>
        </div>
    )
}


export default AddCustomer