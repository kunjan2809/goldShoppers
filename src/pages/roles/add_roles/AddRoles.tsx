import { Form, Input, Button, notification, Checkbox, Row, Col } from "antd"
import { FC, useState, useEffect } from "react"
import { Link, useLocation, useNavigate } from "react-router-dom"
import { DownArrow } from "../../../assets/svgs/svgs"
import { axiosRequest } from "../../../utils/functions"
import { RoleUrl } from "../../../utils/network"

const AddRole: FC = () => {

    const navigate = useNavigate()

    //Form states
    const [form] = Form.useForm();
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({});
    const [formType, setFormType] = useState<String>("ADD");

    //Initial data (while updating)
    const { state } = useLocation();

    // Options
    const selectOptions = [
        {
            value: "customer",
            label: "Customer"
        },
        {
            value: "inventory",
            label: "Items"
        },
        {
            value: "item_group",
            label: "Group(Items)"
        },
        {
            value: "shop",
            label: "Vendors"
        },
        {
            value: "group",
            label: "Group"
        },
        // {
        //     value: "invoice item",
        //     label: "Invoice Item"
        // },
        // {
        //     value: "invoice group",
        //     label: "Invoice Group"
        // },
        // {
        //     value: "invoice",
        //     label: "Invoice"
        // },
    ]

    const checkboxOptions = [
        {
            value: "view",
            label: "View"
        },
        {
            value: "add",
            label: "Add"
        },
        {
            value: "change",
            label: "Change"
        },
        {
            value: "delete",
            label: "Delete"
        },
    ]

    //Initial data
    const createCrudArr = (obj: any) => {
        let arr: Array<string> = []
        if (obj.add)
            arr.push("add")
        if (obj.change)
            arr.push("change")
        if (obj.view)
            arr.push("view")
        if (obj.delete)
            arr.push("delete")
        return arr
    }

    const getPermissionArray = (type: string) => {
        let tmpPermissions: Array<string> = []
        state?.permissions?.forEach((item: any) => {
            if (item[type])
                tmpPermissions = createCrudArr(item[type])
        })
        return tmpPermissions
    }

    useEffect(() => {
        if (state?.permissions?.length >= 0) {
            let data = {
                name: state.name,
                customer: getPermissionArray('customer'),
                inventory: getPermissionArray('inventory'),
                item_group: getPermissionArray('item_group'),
                shop: getPermissionArray('shop'),
                group: getPermissionArray('group')
                //invoice: getPermissionArray('invoice'),
                //"invoice item": state.permissions?.customer ? createCrudArr(state.permissions?.customer):[],
                //"invoice group": state.permissions?.customer ? createCrudArr(state.permissions?.customer):[],
            }
            setFormData(data)
            setFormType("UPDATE")
        }
    }, [state, form])

    useEffect(() => {
        form.setFieldsValue(formData)
    }, [formData])

    // Submit functionalities
    const onSubmit = async (values: any) => {
        const fetchCrudPermnissionObj = (arr: Array<string>) => {
            return {
                "add": arr.includes("add"),
                "change": arr.includes("change"),
                "delete": arr.includes("delete"),
                "view": arr.includes("view"),
            }
        }

        const fetchPermissions = () => {
            let permissions: any = {}
            selectOptions.forEach((item) => {
                permissions[item.value] = fetchCrudPermnissionObj(values?.[item.value] ? values?.[item.value] : [])
            })
            return permissions
        }

        const data = {
            name: values.name,
            permissions: fetchPermissions()
        }

        setLoading(true)

        if (formType === "ADD") {
            const response = await axiosRequest({
                method: "post",
                url: RoleUrl,
                hasAuth: true,
                payload: data
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Customer added successfully"
                })
                form.resetFields()
                navigate("/roles")
            }
        }
        else if (formType === "UPDATE") {
            const response = await axiosRequest({
                method: "patch",
                url: `${RoleUrl}/${state?.id}`,
                hasAuth: true,
                payload: data
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Role edited successfully"
                })
                form.resetFields()
                navigate("/roles")
            }
        }

    }

    return (
        <div className="card">
            <div className="card-top">
                <Link to="/roles"><Button className="backarrow" type='primary'><DownArrow /></Button></Link>
            </div>
            <div>
                <h3><b> {formType === "ADD" ? "Add Role" : "Edit Role"}</b></h3>
            </div>
            <Form layout="vertical" onFinish={onSubmit} form={form}>
                <Form.Item
                    label="Name"
                    name="name"
                    rules={[{
                        required: true,
                        message: 'Please enter a role name!'
                    }]}
                >
                    <Input placeholder="Name" type="text" />
                </Form.Item>

                <h3>Permissions</h3>
                <Row gutter={16}>

                    {selectOptions.map((item) => {
                        return <Col span={8} key={item.value}> < Form.Item
                            key={item.value}
                            label={item.label}
                            name={item.value}
                        >
                            <Checkbox.Group options={checkboxOptions} />
                        </Form.Item>
                        </Col>
                    })}

                </Row>

                <Form.Item className="form-control">
                    <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
                </Form.Item>
            </Form>
        </div>
    )
}


export default AddRole