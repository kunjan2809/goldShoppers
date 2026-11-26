import { Form, Input, Button, notification, Checkbox } from "antd"
import Modal from "antd/lib/modal/Modal"
import { FC, useState, useEffect } from "react"
import { axiosRequest } from "../../../utils/functions"
import { RoleUrl } from "../../../utils/network"
import { FormModalPropsRole } from "../../../utils/types"

const AddRoleForm: FC<FormModalPropsRole> = ({
    initialData,
    modalType,
    isVisible = false,
    onSuccessCallBack,
    onClose
}) => {

    //Form states
    const [form] = Form.useForm();
    const [loading, setLoading] = useState<boolean>(false);
    const [formData, setFormData] = useState({});

    // Options
    const selectOptions = [
        {
            value: "customer",
            label: "Customer"
        },
        {
            value: "inventory",
            label: "Inventory"
        },
        {
            value: "invoice",
            label: "Invoice"
        },
        {
            value: "shop",
            label: "Shop"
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
        // }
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

    // Submit functionalities
    const onSubmit = async (values: any) => {

        setLoading(true)
        // if (modalType === "ADD") {
        //     const response = await axiosRequest({
        //         method: "post",
        //         url: RoleUrl,
        //         hasAuth: true,
        //         payload: values
        //     })
        //     setLoading(false)

        //     if (response) {
        //         notification.success({
        //             message: "Operation Success",
        //             description: "Customer added successfully"
        //         })
        //         onSuccessCallBack()
        //         form.resetFields()
        //     }
        // }

        if (modalType === "UPDATE") {
            //Parsing form data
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


            //API call
            const response = await axiosRequest({
                method: "patch",
                url: `${RoleUrl}/${initialData?.id}`,
                hasAuth: true,
                payload: data
            })
            setLoading(false)

            if (response) {
                notification.success({
                    message: "Operation Success",
                    description: "Role edited successfully"
                })
                onSuccessCallBack()
                form.resetFields()
            }
        }
    }

    //Initial data on form
    const createCrudArr = (obj:any) => {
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

    useEffect(() => {
        if(initialData?.permissions?.length){
            let data = {
                name: initialData.name,
                customer: initialData.permissions[0]?.customer ? createCrudArr(initialData.permissions[0]?.customer):[],
                inventory: initialData.permissions[1]?.inventory ? createCrudArr(initialData.permissions[1]?.inventory):[],
                invoice: initialData.permissions[2]?.invoice ? createCrudArr(initialData.permissions[2]?.invoice):[],
                shop: initialData.permissions[3]?.shop ? createCrudArr(initialData.permissions[3]?.shop):[],
                group: initialData.permissions[4]?.group ? createCrudArr(initialData.permissions[4]?.group):[],
                //"invoice item": initialData.permissions?.customer ? createCrudArr(initialData.permissions?.customer):[],
                //"invoice group": initialData.permissions?.customer ? createCrudArr(initialData.permissions?.customer):[],
    
            }
            setFormData(data)
        }
        
    }, [initialData, form])

    useEffect(() => {
        form.setFieldsValue(formData)
    }, [formData])

    return (
        <Modal
            title="Add Role"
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
                        message: 'Please enter a role name!'
                    }]}
                >
                    <Input placeholder="Name" type="text" />
                </Form.Item>

                <h3><b>Permissions</b></h3>
                {selectOptions.map((item) => {
                    return <Form.Item
                        key={item.value}
                        label={item.label}
                        name={item.value}
                    >
                        <Checkbox.Group options={checkboxOptions} />
                    </Form.Item>
                })}

                <Form.Item className="form-control">
                    <Button className="cancel-btn" onClick={() => { form.resetFields(); onClose()}}>Cancel</Button>
                    <Button htmlType="submit" type="primary" className="btn-gold" loading={loading}>Submit</Button>
                </Form.Item>
            </Form>
        </Modal >
    )
}

export default AddRoleForm